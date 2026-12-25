from __future__ import annotations

from ninja import Schema


class CategoryNodeOut(Schema):
    slug: str
    name: str
    children: list["CategoryNodeOut"] = []


class CategoryRefOut(Schema):
    slug: str
    name: str


class CategoryDetailOut(Schema):
    slug: str
    name: str
    breadcrumbs: list[CategoryRefOut]
    children: list[CategoryRefOut]


class FacetValueOut(Schema):
    value: str
    slug: str | None = None
    count: int


class FacetsOut(Schema):
    manufacturers: list[FacetValueOut]
    categories: list[FacetValueOut]


class ProductCardOut(Schema):
    slug: str
    name: str
    vendor_code: str
    manufacturer: str
    image_url: str | None
    price_on_request: bool = True


class ProductPropertyOut(Schema):
    name: str
    value: str


class ProductDetailOut(ProductCardOut):
    description: str
    unit_code: str
    barcode: str
    categories: list[CategoryRefOut]
    properties: list[ProductPropertyOut]


class SuggestOut(Schema):
    slug: str
    name: str
    vendor_code: str
    manufacturer: str


class ProductListOut(Schema):
    items: list[ProductCardOut]
    count: int
    page: int
    page_size: int
    pages: int
    facets: FacetsOut


CategoryNodeOut.model_rebuild()
