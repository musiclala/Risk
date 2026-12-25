from __future__ import annotations

from math import ceil

from django.db.models import Q
from ninja import Query, Router, Schema
from ninja.errors import HttpError

from apps.catalog.models import Product
from apps.catalog.search import fold
from apps.catalog.queries import (
    apply_sort,
    breadcrumbs,
    category_tree,
    facets_for,
    filter_products,
    get_visible_category,
    get_visible_sections,
    normalize_slug,
    product_queryset,
    serialize_card,
    serialize_detail,
    visible_categories,
)
from apps.catalog.schemas import (
    CategoryDetailOut,
    CategoryNodeOut,
    ProductDetailOut,
    ProductListOut,
    SuggestOut,
)

router = Router(tags=["catalog"])


class SeoUrlsOut(Schema):
    categories: list[str]
    products: list[str]


@router.get("/seo/urls", response=SeoUrlsOut)
def seo_urls(request):
    categories = list(visible_categories().order_by("slug").values_list("slug", flat=True))
    products = list(
        Product.objects.filter(is_active=True)
        .filter(Q(categories__isnull=True) | Q(categories__is_visible=True))
        .order_by("slug")
        .distinct()
        .values_list("slug", flat=True)
    )
    return {"categories": categories, "products": products}


def _paginate(request, qs, page: int, page_size: int, facets: dict) -> dict:
    page = max(page, 1)
    page_size = min(max(page_size, 1), 48)
    count = qs.count()
    pages = max(ceil(count / page_size), 1) if count else 0
    start = (page - 1) * page_size
    items = [serialize_card(request, product) for product in qs[start : start + page_size]]
    return {
        "items": items,
        "count": count,
        "page": page,
        "page_size": page_size,
        "pages": pages,
        "facets": facets,
    }


@router.get("/categories", response=list[CategoryNodeOut])
def list_categories(request):
    return category_tree()


@router.get("/categories/{slug}", response=CategoryDetailOut)
def category_detail(request, slug: str):
    category = get_visible_category(slug)
    if category is None:
        raise HttpError(404, "Категория не найдена")
    children = visible_categories().filter(parent=category).order_by("name")
    return {
        "slug": category.slug,
        "name": category.name,
        "breadcrumbs": [{"slug": item.slug, "name": item.name} for item in breadcrumbs(category)],
        "children": [{"slug": child.slug, "name": child.name} for child in children],
    }


@router.get("/products", response=ProductListOut)
def list_products(
    request,
    category: str | None = Query(None),
    sections: str = Query("", description="Слаги разделов через запятую"),
    q: str = Query(""),
    manufacturer: str = Query(""),
    sort: str = Query("name"),
    page: int = Query(1),
    page_size: int = Query(24),
):
    selected = None
    if category:
        selected = get_visible_category(category)
        if selected is None:
            raise HttpError(404, "Категория не найдена")
    picked = get_visible_sections(sections)
    without_brand = filter_products(category=selected, sections=picked, q=q, manufacturer="")
    without_sections = filter_products(category=selected, q=q, manufacturer=manufacturer)
    qs = filter_products(category=selected, sections=picked, q=q, manufacturer=manufacturer)
    qs = apply_sort(qs, sort or "name", q)
    return _paginate(request, qs, page, page_size, facets_for(without_brand, without_sections))


@router.get("/products/{slug}", response=ProductDetailOut)
def product_detail(request, slug: str):
    product = product_queryset().filter(slug=normalize_slug(slug)).first()
    if product is None:
        raise HttpError(404, "Товар не найден")
    return serialize_detail(request, product)


@router.get("/search", response=ProductListOut)
def search_products(
    request,
    q: str = Query(""),
    category: str | None = Query(None),
    manufacturer: str = Query(""),
    sort: str = Query("relevance"),
    page: int = Query(1),
    page_size: int = Query(24),
):
    selected = None
    if category:
        selected = get_visible_category(category)
        if selected is None:
            raise HttpError(404, "Категория не найдена")
    without_brand = filter_products(category=selected, q=q, manufacturer="")
    qs = apply_sort(filter_products(category=selected, q=q, manufacturer=manufacturer), sort or "relevance", q)
    return _paginate(request, qs, page, page_size, facets_for(without_brand))


@router.get("/search/suggest", response=list[SuggestOut])
def search_suggest(request, q: str = Query("")):
    if len(fold(q).strip()) < 2:
        return []
    qs = apply_sort(filter_products(q=q), "relevance", q)[:8]
    return [
        {
            "slug": product.slug,
            "name": product.name,
            "vendor_code": product.vendor_code,
            "manufacturer": product.manufacturer,
        }
        for product in qs
    ]
