from __future__ import annotations

import logging
from pathlib import Path
from uuid import UUID

from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone

from apps.catalog.brands import infer_manufacturer
from apps.catalog.client import OneCClient, OneCError
from apps.catalog.constants import parse_categories_file, should_skip_sync
from apps.catalog.images import ImageRejected, decode_product_image, sha256_bytes
from apps.catalog.models import (
    Category,
    Offer,
    Product,
    ProductImage,
    ProductProperty,
    SyncRun,
    parse_decimal,
    unique_slug,
)
from apps.catalog.parser import parse_guid

logger = logging.getLogger(__name__)


def import_categories(path: Path | None = None) -> tuple[int, int]:
    created = 0
    updated = 0
    for name, guid in parse_categories_file(path):
        skip = should_skip_sync(name)
        existing = Category.objects.filter(guid=guid).first()
        if existing is None:
            slug = unique_slug(name, guid, lambda s: Category.objects.filter(slug=s).exists())
            Category.objects.create(
                guid=guid,
                name=name,
                slug=slug,
                is_visible=not skip,
                skip_sync=skip,
            )
            created += 1
            continue
        existing.name = name
        existing.skip_sync = skip
        if skip:
            existing.is_visible = False
        existing.save(update_fields=["name", "skip_sync", "is_visible"])
        updated += 1
    return created, updated


def upsert_product(payload: dict, category: Category | None) -> Product:
    guid = parse_guid(payload.get("id"))
    if guid is None:
        raise ValueError("у товара нет GUID")
    name = str(payload.get("name") or "").strip() or f"Товар {guid}"
    now = timezone.now()
    product = Product.objects.filter(guid=guid).first()
    manufacturer = infer_manufacturer(name, str(payload.get("manufacturer") or ""))
    fields = {
        "name": name,
        "vendor_code": str(payload.get("vendor_code") or "").strip(),
        "barcode": str(payload.get("barcode") or "").strip(),
        "description": str(payload.get("description") or "").strip(),
        "unit_code": str(payload.get("unit_code") or "").strip(),
        "manufacturer": manufacturer,
        "weight": parse_decimal(payload.get("weight")),
        "width": parse_decimal(payload.get("width")),
        "length": parse_decimal(payload.get("length")),
        "height": parse_decimal(payload.get("height")),
        "is_active": True,
        "synced_at": now,
    }
    if product is None:
        product = Product(guid=guid, slug=unique_slug(name, guid, lambda s: Product.objects.filter(slug=s).exists()), **fields)
        product.save()
    else:
        for key, value in fields.items():
            setattr(product, key, value)
        product.save(update_fields=[*fields.keys()])

    if category:
        product.categories.add(category)
    extra_cat = parse_guid(payload.get("category_id"))
    if extra_cat:
        extra = Category.objects.filter(guid=extra_cat).first()
        if extra:
            product.categories.add(extra)

    _upsert_properties(product, payload.get("properties"))
    Offer.objects.get_or_create(
        product=product,
        source=Offer.Source.OWN,
        partner_name="",
        defaults={"unit": product.unit_code, "price": None, "quantity": 0},
    )
    _upsert_image(product, payload.get("image_url"))
    product.save(update_fields=["search_text"])
    return product


def _upsert_properties(product: Product, properties: object) -> None:
    if not properties or not isinstance(properties, dict):
        return
    ProductProperty.objects.filter(product=product).delete()
    for key, value in properties.items():
        guid = parse_guid(key)
        ProductProperty.objects.create(
            product=product,
            property_guid=guid,
            name="",
            value=str(value)[:500],
        )


def _upsert_image(product: Product, image_url: object) -> None:
    if not image_url:
        return
    try:
        data, ext = decode_product_image(str(image_url))
    except ImageRejected as exc:
        logger.info("Skip image for %s: %s", product.guid, exc)
        return
    checksum = sha256_bytes(data)
    existing = ProductImage.objects.filter(product=product, checksum=checksum).first()
    if existing:
        return
    ProductImage.objects.filter(product=product, is_primary=True).update(is_primary=False)
    image = ProductImage(product=product, checksum=checksum, is_primary=True)
    image.file.save(f"{product.guid}.{ext}", ContentFile(data), save=True)


def sync_category(category: Category, client: OneCClient | None = None) -> int:
    client = client or OneCClient()
    payloads = client.fetch_products(category.guid)
    count = 0
    for payload in payloads:
        with transaction.atomic():
            upsert_product(payload, category)
            count += 1
    category.synced_at = timezone.now()
    category.save(update_fields=["synced_at"])
    return count


def sync_categories(
    *,
    guids: list[UUID] | None = None,
    limit: int | None = None,
    client: OneCClient | None = None,
) -> SyncRun:
    run = SyncRun.objects.create()
    qs = Category.objects.filter(skip_sync=False)
    if guids:
        qs = qs.filter(guid__in=guids)
    qs = qs.order_by("name")
    if limit is not None:
        qs = qs[:limit]
    client = client or OneCClient()
    lines: list[str] = []
    for category in qs:
        try:
            n = sync_category(category, client=client)
            run.categories_ok += 1
            run.products_upserted += n
            lines.append(f"OK {category.name}: {n} товаров")
        except OneCError as exc:
            run.categories_failed += 1
            lines.append(f"FAIL {category.name}: {exc}")
            logger.exception("Sync failed for %s", category.guid)
        except Exception as exc:
            run.categories_failed += 1
            lines.append(f"FAIL {category.name}: {exc}")
            logger.exception("Sync failed for %s", category.guid)
    if run.categories_failed and run.categories_ok:
        run.status = SyncRun.Status.PARTIAL
    elif run.categories_failed:
        run.status = SyncRun.Status.FAILED
    else:
        run.status = SyncRun.Status.OK
    run.log = "\n".join(lines)
    run.finished_at = timezone.now()
    run.save()
    return run
