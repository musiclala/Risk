from __future__ import annotations

import json
from uuid import uuid4

import pytest
from django.contrib.auth.models import User
from django.core import mail

from apps.accounts.models import Profile
from apps.catalog.models import Product
from apps.orders.cookies import sign_token
from apps.orders.models import CallbackRequest, Cart, FeedbackMessage, Order


def post(client, path, payload, **extra):
    return client.post(path, data=json.dumps(payload), content_type="application/json", **extra)


def patch(client, path, payload):
    return client.patch(path, data=json.dumps(payload), content_type="application/json")


def product(**kwargs) -> Product:
    guid = uuid4()
    return Product.objects.create(
        guid=guid,
        slug=kwargs.get("slug", f"pen-{guid.hex[:8]}"),
        name=kwargs.get("name", "Ручка"),
        vendor_code=kwargs.get("vendor_code", "229075"),
        is_active=kwargs.get("is_active", True),
    )


def order_payload(**overrides):
    data = {
        "full_name": "Иван Иванов",
        "phone": "89001234567",
        "email": "buyer@example.com",
        "company": "ООО Ромашка",
        "address": "Москва, ул. Пример, 1",
        "comment": "Позвоните",
        "consent": True,
    }
    data.update(overrides)
    return data


@pytest.mark.django_db
def test_guest_cart_add_update_and_rejects_bad_qty(client):
    item = product(slug="ruchka")
    created = post(client, "/api/v1/cart", {"slug": "ruchka", "quantity": 2})
    assert created.status_code == 200
    assert "risk_cart" in created.cookies
    body = created.json()
    assert body["count"] == 2
    assert body["items"][0]["price_on_request"] is True
    item_id = body["items"][0]["id"]

    updated = patch(client, f"/api/v1/cart/items/{item_id}", {"quantity": 3})
    assert updated.json()["count"] == 3
    assert patch(client, f"/api/v1/cart/items/{item_id}", {"quantity": -1}).status_code == 400
    assert post(client, "/api/v1/cart", {"slug": "missing", "quantity": 1}).status_code == 404
    hidden = product(slug="hidden", is_active=False)
    assert post(client, "/api/v1/cart", {"slug": hidden.slug, "quantity": 1}).status_code == 404
    removed = client.delete(f"/api/v1/cart/items/{item_id}")
    assert removed.json()["count"] == 0
    assert item.slug == "ruchka"


@pytest.mark.django_db
def test_tampered_cookie_and_foreign_user_cart_are_ignored(client):
    owner = User.objects.create_user(username="owner@example.com", email="owner@example.com", password="CorrectHorse-1")
    pen = product(slug="shared")
    user_cart = Cart.objects.create(token="user-token-secret", user=owner)
    user_cart.items.create(product=pen, quantity=4)
    client.cookies["risk_cart"] = sign_token(user_cart.token)
    stolen = client.get("/api/v1/cart")
    assert stolen.json()["count"] == 0
    client.cookies["risk_cart"] = "not-a-valid-signature"
    response = client.get("/api/v1/cart")
    assert response.status_code == 200
    assert response.json()["count"] == 0
    assert Cart.objects.filter(user=owner).get().items.get().quantity == 4


@pytest.mark.django_db
def test_login_merges_guest_cart_and_other_user_cannot_read_it(client):
    product(slug="ruchka")
    post(client, "/api/v1/cart", {"slug": "ruchka", "quantity": 2})
    user = User.objects.create_user(
        username="buyer@example.com", email="buyer@example.com", password="CorrectHorse-1", is_active=True
    )
    Profile.objects.filter(user=user).update(full_name="Иван")
    login = post(client, "/api/v1/auth/login", {"email": "buyer@example.com", "password": "CorrectHorse-1"})
    assert login.status_code == 200
    cart = client.get("/api/v1/cart")
    assert cart.json()["count"] == 2
    assert Cart.objects.filter(user__isnull=True).count() == 0

    other = User.objects.create_user(
        username="other@example.com", email="other@example.com", password="CorrectHorse-1", is_active=True
    )
    other_client = client.__class__()
    post(other_client, "/api/v1/auth/login", {"email": "other@example.com", "password": "CorrectHorse-1"})
    assert other_client.get("/api/v1/cart").json()["count"] == 0
    assert other.email


@pytest.mark.django_db
def test_guest_order_emails_and_does_not_attach_to_same_email_user(client):
    product(slug="ruchka", name="Ручка Brauberg")
    post(client, "/api/v1/cart", {"slug": "ruchka", "quantity": 2})
    User.objects.create_user(
        username="buyer@example.com", email="buyer@example.com", password="CorrectHorse-1", is_active=True
    )
    empty = post(client, "/api/v1/orders", order_payload())
    assert empty.status_code == 200
    order = empty.json()
    assert order["number"].startswith("R-")
    assert order["status_label"] == "Новая"
    assert len(mail.outbox) == 2
    assert "Оплаты на сайте нет" in mail.outbox[0].body
    assert client.get("/api/v1/cart").json()["count"] == 0
    assert Order.objects.get().user_id is None
    assert client.get("/api/v1/orders").status_code == 401


@pytest.mark.django_db
def test_user_order_is_private_and_idempotent(client):
    product(slug="ruchka")
    user = User.objects.create_user(
        username="buyer@example.com", email="buyer@example.com", password="CorrectHorse-1", is_active=True
    )
    post(client, "/api/v1/auth/login", {"email": user.email, "password": "CorrectHorse-1"})
    post(client, "/api/v1/cart", {"slug": "ruchka", "quantity": 1})
    assert post(client, "/api/v1/orders", order_payload(consent=False)).status_code == 400
    created = post(
        client,
        "/api/v1/orders",
        order_payload(),
        HTTP_IDEMPOTENCY_KEY="same-key",
    )
    assert created.status_code == 200
    again = post(
        client,
        "/api/v1/orders",
        order_payload(),
        HTTP_IDEMPOTENCY_KEY="same-key",
    )
    assert again.json()["id"] == created.json()["id"]
    assert Order.objects.count() == 1
    assert len(mail.outbox) == 2

    other = User.objects.create_user(
        username="other@example.com", email="other@example.com", password="CorrectHorse-1", is_active=True
    )
    other_client = client.__class__()
    post(other_client, "/api/v1/auth/login", {"email": other.email, "password": "CorrectHorse-1"})
    assert other_client.get(f"/api/v1/orders/{created.json()['id']}").status_code == 404
    assert other_client.get("/api/v1/orders").json() == []


@pytest.mark.django_db
def test_empty_cart_and_repeat(client):
    product(slug="ruchka")
    user = User.objects.create_user(
        username="buyer@example.com", email="buyer@example.com", password="CorrectHorse-1", is_active=True
    )
    post(client, "/api/v1/auth/login", {"email": user.email, "password": "CorrectHorse-1"})
    assert post(client, "/api/v1/orders", order_payload()).status_code == 400
    post(client, "/api/v1/cart", {"slug": "ruchka", "quantity": 2})
    created = post(client, "/api/v1/orders", order_payload())
    repeated = post(client, f"/api/v1/orders/{created.json()['id']}/repeat", {})
    assert repeated.status_code == 200
    assert repeated.json()["count"] == 2


@pytest.mark.django_db
def test_feedback_and_callback_validation(client):
    honeypot = post(
        client,
        "/api/v1/feedback",
        {
            "name": "Бот",
            "email": "bot@example.com",
            "message": "Спам-сообщение",
            "consent": True,
            "website": "http://spam.example",
        },
    )
    assert honeypot.status_code == 200
    assert FeedbackMessage.objects.count() == 0
    assert (
        post(
            client,
            "/api/v1/feedback",
            {"name": "Анна", "email": "anna@example.com", "message": "Нужен прайс", "consent": False},
        ).status_code
        == 400
    )
    ok = post(
        client,
        "/api/v1/feedback",
        {"name": "Анна", "email": "anna@example.com", "message": "Нужен прайс", "consent": True},
    )
    assert ok.status_code == 200
    assert FeedbackMessage.objects.count() == 1
    assert len(mail.outbox) == 1

    assert post(client, "/api/v1/callback", {"name": "Анна", "phone": "", "consent": True}).status_code == 400
    assert (
        post(client, "/api/v1/callback", {"name": "Анна", "phone": "89001234567", "consent": False}).status_code
        == 400
    )
    called = post(
        client,
        "/api/v1/callback",
        {"name": "Анна", "phone": "89001234567", "comment": "После 18", "consent": True},
    )
    assert called.status_code == 200
    assert CallbackRequest.objects.count() == 1
