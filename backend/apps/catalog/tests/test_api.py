from __future__ import annotations

from uuid import uuid4

import pytest

from apps.catalog.models import Category, Product


def _category(**kwargs) -> Category:
    guid = kwargs.pop("guid", uuid4())
    slug = kwargs.pop("slug", f"cat-{guid.hex[:8]}")
    return Category.objects.create(guid=guid, slug=slug, name=kwargs.pop("name", "Кат"), **kwargs)


def _product(*, categories=None, **kwargs) -> Product:
    guid = kwargs.pop("guid", uuid4())
    slug = kwargs.pop("slug", f"prod-{guid.hex[:8]}")
    product = Product.objects.create(
        guid=guid,
        slug=slug,
        name=kwargs.pop("name", "Товар"),
        vendor_code=kwargs.pop("vendor_code", "A-1"),
        manufacturer=kwargs.pop("manufacturer", ""),
        barcode=kwargs.pop("barcode", ""),
        is_active=kwargs.pop("is_active", True),
        description=kwargs.pop("description", "Текст"),
    )
    if categories:
        product.categories.set(categories)
    return product


@pytest.mark.django_db
def test_categories_hide_invisible(client):
    _category(name="Видимая", slug="visible", is_visible=True)
    _category(name="Скрытая", slug="hidden", is_visible=False)
    response = client.get("/api/v1/categories")
    assert response.status_code == 200
    slugs = [row["slug"] for row in response.json()]
    assert slugs == ["visible"]


@pytest.mark.django_db
def test_hidden_category_detail_404(client):
    _category(name="Скрытая", slug="hidden", is_visible=False)
    assert client.get("/api/v1/categories/hidden").status_code == 404
    assert client.get("/api/v1/products?category=hidden").status_code == 404


@pytest.mark.django_db
def test_products_filter_by_several_sections_keeps_section_facets(client):
    pens = _category(name="Ручки", slug="pens")
    paper = _category(name="Бумага", slug="paper")
    glue = _category(name="Клей", slug="glue")
    _product(name="Ручка", vendor_code="1", manufacturer="Brauberg", categories=[pens])
    _product(name="Бумага", vendor_code="2", manufacturer="Svetocopy", categories=[paper])
    _product(name="Клей", vendor_code="3", manufacturer="Erich", categories=[glue])

    body = client.get("/api/v1/products?sections=pens,paper,unknown").json()
    assert body["count"] == 2
    assert {row["value"] for row in body["facets"]["manufacturers"]} == {"Brauberg", "Svetocopy"}
    counts = {row["slug"]: row["count"] for row in body["facets"]["categories"]}
    assert counts == {"pens": 1, "paper": 1, "glue": 1}

    branded = client.get("/api/v1/products?sections=pens&manufacturer=Svetocopy").json()
    assert branded["count"] == 0
    assert {row["slug"]: row["count"] for row in branded["facets"]["categories"]} == {"paper": 1}


@pytest.mark.django_db
def test_products_filter_search_sort_and_pagination(client):
    cat = _category(name="Ручки", slug="pens")
    other = _category(name="Бумага", slug="paper")
    _product(name="Ручка Brauberg синяя", vendor_code="100", manufacturer="Brauberg", categories=[cat])
    _product(name="Ручка Attache", vendor_code="200", manufacturer="Attache", categories=[cat])
    _product(name="Бумага A4", vendor_code="300", manufacturer="SvetoCopy", categories=[other])
    _product(name="Скрытый", vendor_code="400", is_active=False, categories=[cat])

    listed = client.get("/api/v1/products?category=pens&sort=name")
    assert listed.status_code == 200
    body = listed.json()
    assert body["count"] == 2
    assert [item["name"] for item in body["items"]] == ["Ручка Attache", "Ручка Brauberg синяя"]
    assert body["items"][0]["price_on_request"] is True
    brands = {row["value"] for row in body["facets"]["manufacturers"]}
    assert brands == {"Attache", "Brauberg"}

    filtered = client.get("/api/v1/products?category=pens&manufacturer=Brauberg")
    assert filtered.json()["count"] == 1
    assert filtered.json()["items"][0]["vendor_code"] == "100"

    search = client.get("/api/v1/products?q=200")
    assert search.json()["count"] == 1
    assert search.json()["items"][0]["name"] == "Ручка Attache"

    page = client.get("/api/v1/products?category=pens&page_size=1&page=2&sort=name")
    assert page.json()["page"] == 2
    assert page.json()["pages"] == 2
    assert len(page.json()["items"]) == 1


@pytest.mark.django_db
def test_product_detail_and_404(client):
    cat = _category(name="Ручки", slug="pens")
    product = _product(name="Ручка", slug="ruchka", description="Ок", categories=[cat])
    _product(name="Выключен", slug="off", is_active=False, categories=[cat])
    ok = client.get("/api/v1/products/ruchka")
    assert ok.status_code == 200
    assert ok.json()["description"] == "Ок"
    assert ok.json()["categories"][0]["slug"] == "pens"
    assert client.get("/api/v1/products/off").status_code == 404
    assert client.get("/api/v1/products/missing").status_code == 404
    assert product.slug == "ruchka"


@pytest.mark.django_db
def test_search_endpoint(client):
    cat = _category(name="Клей", slug="glue")
    _product(name="Клей ПВА", vendor_code="GL-1", categories=[cat])
    response = client.get("/api/v1/search?q=ПВА")
    assert response.status_code == 200
    assert response.json()["count"] == 1


@pytest.mark.django_db
def test_search_matches_words_sku_yo_and_suggests(client):
    _product(name="Ёмкость для воды Brauberg", vendor_code="GL-1", barcode="4600000000011", manufacturer="Brauberg")
    _product(name="Ручка шариковая", vendor_code="229075", manufacturer="Attache")
    assert client.get("/api/v1/search?q=емкость").json()["count"] == 1
    assert client.get("/api/v1/search?q=gl1").json()["items"][0]["vendor_code"] == "GL-1"
    assert client.get("/api/v1/search?q=ручки brauberg").json()["count"] == 0
    found = client.get("/api/v1/search?q=ручка attache")
    assert found.json()["count"] == 1
    assert found.json()["items"][0]["name"].startswith("Ручка")
    assert client.get("/api/v1/search?q=4600000000011").json()["count"] == 1

    assert client.get("/api/v1/search/suggest?q=а").json() == []
    assert client.get("/api/v1/search/suggest?q=").json() == []
    suggest = client.get("/api/v1/search/suggest?q=<script>")
    assert suggest.status_code == 200
    assert suggest.json() == []
    tips = client.get("/api/v1/search/suggest?q=GL-1").json()
    assert tips[0]["vendor_code"] == "GL-1"
    assert "<script>" not in tips[0]["name"]


@pytest.mark.django_db
def test_pen_query_ranks_pens_before_handles_and_skips_category_only(client):
    group = _category(name="Ручки, карандаши, маркеры", slug="pens")
    pencil = _product(name="Карандаш черный", slug="pencil", categories=[group])
    pencil.save()
    _product(name="Веник, ручка в пленке", slug="broom")
    _product(name="Кисть синтетика длинная ручка", slug="brush")
    _product(name="Ручка шариковая синяя", slug="pen")
    _product(name="Корректирующая ручка Attache", slug="corrector")

    found = client.get("/api/v1/search?q=ручка").json()
    names = [item["name"] for item in found["items"]]
    assert "Карандаш черный" not in names
    assert names[0] == "Ручка шариковая синяя"
    assert names.index("Ручка шариковая синяя") < names.index("Кисть синтетика длинная ручка")
    assert names.index("Ручка шариковая синяя") < names.index("Веник, ручка в пленке")
    tips = [row["name"] for row in client.get("/api/v1/search/suggest?q=ручка").json()]
    assert tips[0] == "Ручка шариковая синяя"


@pytest.mark.django_db
def test_empty_catalog(client):
    response = client.get("/api/v1/products")
    assert response.status_code == 200
    assert response.json()["items"] == []
    assert response.json()["count"] == 0


@pytest.mark.django_db
def test_unicode_slugs(client):
    from urllib.parse import quote

    cat = _category(name="Штрих", slug="штрих-корректор-ручка")
    product = _product(
        name="Ручка",
        slug="корректирующая-ручка-attache",
        categories=[cat],
    )
    assert client.get(f"/api/v1/categories/{cat.slug}").status_code == 200
    assert client.get(f"/api/v1/products/{product.slug}").status_code == 200
    encoded_cat = quote(cat.slug)
    assert client.get(f"/api/v1/categories/{encoded_cat}").status_code == 200
    assert client.get(f"/api/v1/categories/{quote(encoded_cat)}").status_code == 200


@pytest.mark.django_db
def test_sitemap_skips_hidden_categories_and_inactive_products(client):
    visible = _category(name="Видимая", slug="visible", is_visible=True)
    hidden = _category(name="Скрытая", slug="hidden", is_visible=False)
    shown = _product(name="На витрине", slug="shown", categories=[visible])
    _product(name="Только скрытый раздел", slug="buried", categories=[hidden])
    _product(name="Выключен", slug="off", categories=[visible], is_active=False)
    both = _product(name="В обоих", slug="both", categories=[visible, hidden])

    payload = client.get("/api/v1/seo/urls").json()
    assert payload["categories"] == ["visible"]
    assert set(payload["products"]) == {shown.slug, both.slug}
