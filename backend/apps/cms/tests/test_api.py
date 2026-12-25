from __future__ import annotations

import pytest

from apps.cms.models import PAGE_SLUGS, Page, SiteSettings, staff_inbox


@pytest.fixture
def pages(db):
    for slug, title in PAGE_SLUGS:
        Page.objects.get_or_create(slug=slug, defaults={"title": title})


@pytest.mark.django_db
def test_empty_about_and_privacy_have_no_body(client, pages):
    about = client.get("/api/v1/pages/about")
    privacy = client.get("/api/v1/pages/privacy")
    assert about.status_code == 200
    assert about.json()["title"] == "О компании"
    assert about.json()["body"] == ""
    assert privacy.status_code == 200
    assert privacy.json()["body"] == ""


@pytest.mark.django_db
def test_page_html_strips_script_and_javascript_links(client):
    Page.objects.update_or_create(
        slug="about",
        defaults={
            "title": "О компании",
            "body": '<p>Текст</p><script>alert(1)</script><a href="javascript:alert(1)">плохо</a><a href="https://risk.example">сайт</a>',
        },
    )
    body = client.get("/api/v1/pages/about").json()["body"]
    assert "<script" not in body
    assert "alert" not in body
    assert "javascript:" not in body
    assert "https://risk.example" in body
    assert "Текст" in body


@pytest.mark.django_db
def test_unknown_page_is_404(client):
    assert client.get("/api/v1/pages/missing").status_code == 404


@pytest.mark.django_db
def test_settings_stay_empty_until_filled(client, settings):
    payload = client.get("/api/v1/settings").json()
    assert payload == {
        "phone": "",
        "email": "",
        "whatsapp_url": "",
        "telegram_url": "",
        "metrika_id": "",
        "metrika_enabled": False,
    }
    SiteSettings.objects.filter(pk=1).update(
        phone=" +7 900 000-00-00 ",
        email="shop@risk.example",
        order_email="inbox@risk.example",
        whatsapp_url="javascript:alert(1)",
        telegram_url="https://t.me/risk",
        metrika_id="12345678",
        metrika_enabled=False,
    )
    hidden = client.get("/api/v1/settings").json()
    assert hidden["phone"] == "+7 900 000-00-00"
    assert hidden["email"] == "shop@risk.example"
    assert hidden["whatsapp_url"] == ""
    assert hidden["telegram_url"] == "https://t.me/risk"
    assert hidden["metrika_enabled"] is False
    assert hidden["metrika_id"] == ""
    assert "order_email" not in hidden
    assert staff_inbox() == "inbox@risk.example"

    SiteSettings.objects.filter(pk=1).update(order_email="", metrika_enabled=True, metrika_id="not-a-counter")
    assert staff_inbox() == settings.STAFF_ORDER_EMAIL
    still_off = client.get("/api/v1/settings").json()
    assert still_off["metrika_enabled"] is False
