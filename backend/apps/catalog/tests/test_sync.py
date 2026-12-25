from __future__ import annotations

import base64
from io import BytesIO
from uuid import UUID, uuid4

import pytest
from PIL import Image

from apps.catalog.client import OneCClientError
from apps.catalog.models import Category, Offer, Product, ProductImage, SyncRun
from apps.catalog.sync import import_categories, sync_categories, upsert_product


GUID_CAT = UUID("70bb3ba1-5665-11e7-a6d4-001fd01611fd")
GUID_PROD = UUID("23a0c64e-7971-11ef-b2ab-c46e1f008c6b")


@pytest.fixture(autouse=True)
def media(tmp_path, settings):
    settings.MEDIA_ROOT = tmp_path / "media"
    settings.STORAGES["default"]["BACKEND"] = "django.core.files.storage.FileSystemStorage"


def jpeg_b64(color=(10, 20, 30)) -> str:
    buf = BytesIO()
    Image.new("RGB", (12, 12), color).save(buf, format="JPEG")
    return base64.b64encode(buf.getvalue()).decode()


def product_payload(**overrides) -> dict:
    data = {
        "id": str(GUID_PROD),
        "name": "Штрих-корректор ручка 9 мл BRAUBERG MIX",
        "vendor_code": "229075",
        "barcode": "",
        "description": "Описание",
        "unit_code": "796 ",
        "manufacturer": "",
        "properties": None,
        "category_id": "00000000-0000-0000-0000-000000000000",
        "image_url": jpeg_b64(),
        "weight": "0",
        "width": "0",
        "length": "0",
        "height": "0",
    }
    data.update(overrides)
    return data


@pytest.mark.django_db
def test_import_categories_marks_skip():
    created, updated = import_categories()
    assert created == 277
    assert updated == 0
    skipped = Category.objects.filter(skip_sync=True)
    assert skipped.count() == 4
    assert not Category.objects.get(name="Не нужное").is_visible
    pen = Category.objects.get(guid=GUID_CAT)
    assert pen.name == "Штрих-корректор ручка"
    assert pen.skip_sync is False
    created2, updated2 = import_categories()
    assert created2 == 0
    assert updated2 == 277
    assert Category.objects.count() == 277


@pytest.mark.django_db
def test_upsert_product_idempotent_and_image_hash():
    category = Category.objects.create(
        guid=GUID_CAT, name="Штрих", slug="shtrih", skip_sync=False, is_visible=True
    )
    payload = product_payload()
    first = upsert_product(payload, category)
    second = upsert_product(payload, category)
    assert first.pk == second.pk
    assert Product.objects.count() == 1
    assert first.categories.filter(pk=category.pk).exists()
    assert first.manufacturer == "Brauberg"
    assert ProductImage.objects.filter(product=first).count() == 1
    assert Offer.objects.filter(product=first, source=Offer.Source.OWN).count() == 1
    upsert_product(payload, category)
    assert ProductImage.objects.filter(product=first).count() == 1


@pytest.mark.django_db
def test_upsert_replaces_image_when_hash_changes():
    category = Category.objects.create(
        guid=GUID_CAT, name="Штрих", slug="shtrih", skip_sync=False, is_visible=True
    )
    upsert_product(product_payload(), category)
    upsert_product(product_payload(image_url=jpeg_b64((1, 2, 3))), category)
    product = Product.objects.get()
    assert ProductImage.objects.filter(product=product).count() == 2
    assert ProductImage.objects.filter(product=product, is_primary=True).count() == 1


@pytest.mark.django_db
def test_sync_skips_skip_sync_categories():
    Category.objects.create(
        guid=uuid4(), name="Мусор", slug="trash", skip_sync=True, is_visible=False
    )
    visible = Category.objects.create(
        guid=GUID_CAT, name="Штрих", slug="shtrih", skip_sync=False, is_visible=True
    )

    class FakeClient:
        def fetch_products(self, guid):
            assert guid == visible.guid
            return [product_payload()]

    run = sync_categories(client=FakeClient())
    assert run.status == SyncRun.Status.OK
    assert run.categories_ok == 1
    assert run.categories_failed == 0
    assert run.products_upserted == 1


@pytest.mark.django_db
def test_sync_records_404_as_failure():
    Category.objects.create(
        guid=GUID_CAT, name="Штрих", slug="shtrih", skip_sync=False, is_visible=True
    )

    class FakeClient:
        def fetch_products(self, guid):
            raise OneCClientError(404, "HTTP 404")

    run = sync_categories(client=FakeClient())
    assert run.status == SyncRun.Status.FAILED
    assert run.categories_failed == 1
    assert "FAIL" in run.log


@pytest.mark.django_db
def test_sync_limit_and_guid_filter():
    a = Category.objects.create(guid=uuid4(), name="A", slug="a", skip_sync=False)
    Category.objects.create(guid=uuid4(), name="B", slug="b", skip_sync=False)
    seen: list = []

    class FakeClient:
        def fetch_products(self, guid):
            seen.append(guid)
            return []

    run = sync_categories(guids=[a.guid], client=FakeClient())
    assert seen == [a.guid]
    assert run.categories_ok == 1
    seen.clear()
    sync_categories(limit=1, client=FakeClient())
    assert len(seen) == 1
