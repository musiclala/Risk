from __future__ import annotations

from collections import defaultdict
from urllib.parse import unquote

from django.db.models import Count, QuerySet
from django.http import HttpRequest

from apps.catalog.models import Category, Product
from apps.catalog.search import rank_products, search_products

SORT_MAP = {
    "name": "name",
    "-name": "-name",
    "new": "-synced_at",
    "relevance": "relevance",
}


def visible_categories() -> QuerySet[Category]:
    return Category.objects.filter(is_visible=True)


def normalize_slug(slug: str) -> str:
    current = slug
    for _ in range(2):
        decoded = unquote(current)
        if decoded == current:
            break
        current = decoded
    return current


def get_visible_category(slug: str) -> Category | None:
    return visible_categories().filter(slug=normalize_slug(slug)).first()


def category_ids_with_descendants(category: Category) -> list[int]:
    ids = [category.id]
    queue = list(visible_categories().filter(parent=category).values_list("id", flat=True))
    while queue:
        current = queue.pop()
        ids.append(current)
        queue.extend(visible_categories().filter(parent_id=current).values_list("id", flat=True))
    return ids


def breadcrumbs(category: Category) -> list[Category]:
    chain: list[Category] = []
    current: Category | None = category
    seen: set[int] = set()
    while current is not None and current.id not in seen:
        chain.append(current)
        seen.add(current.id)
        current = current.parent
    chain.reverse()
    return chain


def category_tree() -> list[dict]:
    categories = list(visible_categories().order_by("name"))
    children: dict[int | None, list[Category]] = defaultdict(list)
    for category in categories:
        children[category.parent_id].append(category)

    def walk(parent_id: int | None) -> list[dict]:
        return [
            {"slug": node.slug, "name": node.name, "children": walk(node.id)}
            for node in children.get(parent_id, [])
        ]

    return walk(None)


def product_queryset() -> QuerySet[Product]:
    return Product.objects.filter(is_active=True).prefetch_related(
        "categories",
        "properties",
        "images",
    )


def get_visible_sections(raw: str) -> list[Category]:
    slugs = {normalize_slug(part.strip()) for part in (raw or "").split(",") if part.strip()}
    if not slugs:
        return []
    return list(visible_categories().filter(slug__in=slugs))


def filter_products(
    *,
    category: Category | None = None,
    sections: list[Category] | None = None,
    q: str = "",
    manufacturer: str = "",
) -> QuerySet[Product]:
    qs = product_queryset()
    if category is not None:
        qs = qs.filter(categories__in=category_ids_with_descendants(category))
    if sections:
        ids = [item for section in sections for item in category_ids_with_descendants(section)]
        qs = qs.filter(categories__in=ids)
    query = (q or "").strip()
    if query:
        qs = search_products(qs, query)
    if manufacturer:
        qs = qs.filter(manufacturer=manufacturer)
    return qs.distinct()


def apply_sort(qs: QuerySet[Product], sort: str, q: str = "") -> QuerySet[Product]:
    if sort == "relevance":
        return rank_products(qs, q)
    order = SORT_MAP.get(sort, "name")
    if order == "relevance":
        return rank_products(qs, q)
    return qs.order_by(order, "id")


def facets_for(
    qs_without_manufacturer: QuerySet[Product],
    qs_for_categories: QuerySet[Product] | None = None,
) -> dict:
    """Счётчики разделов считаются без фильтра по разделам, чтобы выбор не скрывал соседние пункты."""
    category_scope = qs_without_manufacturer if qs_for_categories is None else qs_for_categories
    manufacturers = [
        {"value": row["manufacturer"], "slug": None, "count": row["count"]}
        for row in qs_without_manufacturer.exclude(manufacturer="")
        .values("manufacturer")
        .annotate(count=Count("id", distinct=True))
        .order_by("manufacturer")
    ]
    category_rows = []
    for row in (
        category_scope.filter(categories__is_visible=True)
        .values("categories__slug", "categories__name")
        .annotate(count=Count("id", distinct=True))
        .order_by("-count", "categories__name")
    ):
        if not row["categories__slug"]:
            continue
        category_rows.append(
            {
                "value": row["categories__name"],
                "slug": row["categories__slug"],
                "count": row["count"],
            }
        )
    return {"manufacturers": manufacturers, "categories": category_rows}


def primary_image_url(request: HttpRequest, product: Product) -> str | None:
    image = next((img for img in product.images.all() if img.is_primary), None)
    if image is None:
        image = next(iter(product.images.all()), None)
    if image is None or not image.file:
        return None
    return request.build_absolute_uri(image.file.url)


def serialize_card(request: HttpRequest, product: Product) -> dict:
    return {
        "slug": product.slug,
        "name": product.name,
        "vendor_code": product.vendor_code,
        "manufacturer": product.manufacturer,
        "image_url": primary_image_url(request, product),
        "price_on_request": True,
    }


def serialize_detail(request: HttpRequest, product: Product) -> dict:
    card = serialize_card(request, product)
    card.update(
        {
            "description": product.description,
            "unit_code": product.unit_code,
            "barcode": product.barcode,
            "categories": [
                {"slug": cat.slug, "name": cat.name}
                for cat in product.categories.all()
                if cat.is_visible
            ],
            "properties": [
                {"name": prop.name or str(prop.property_guid or ""), "value": prop.value}
                for prop in product.properties.all()
                if prop.value
            ],
        }
    )
    return card
