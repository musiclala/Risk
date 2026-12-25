from __future__ import annotations

import json

import pytest
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.core import mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from apps.accounts.models import Address, Profile


def post(client, path, payload):
    return client.post(path, data=json.dumps(payload), content_type="application/json")


def patch(client, path, payload):
    return client.patch(path, data=json.dumps(payload), content_type="application/json")


def register_payload(**overrides):
    data = {
        "email": "buyer@example.com",
        "password": "CorrectHorse-1",
        "full_name": "Иван Иванов",
        "phone": "89001234567",
        "consent": True,
    }
    data.update(overrides)
    return data


@pytest.mark.django_db
def test_register_sends_email_and_blocks_login_until_confirm(client):
    response = post(client, "/api/v1/auth/register", register_payload())
    assert response.status_code == 201
    user = User.objects.get(email="buyer@example.com")
    assert user.is_active is False
    assert Profile.objects.filter(user=user, full_name="Иван Иванов").exists()
    assert len(mail.outbox) == 1
    denied = post(client, "/api/v1/auth/login", {"email": "buyer@example.com", "password": "CorrectHorse-1"})
    assert denied.status_code == 403
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    confirmed = post(client, "/api/v1/auth/email/confirm", {"uid": uid, "token": token})
    assert confirmed.status_code == 200
    assert confirmed.json()["email_confirmed"] is True
    assert "risk_access" in confirmed.cookies


@pytest.mark.django_db
def test_register_requires_consent_and_unique_email(client):
    assert post(client, "/api/v1/auth/register", register_payload(consent=False)).status_code == 400
    assert post(client, "/api/v1/auth/register", register_payload()).status_code == 201
    again = post(client, "/api/v1/auth/register", register_payload())
    assert again.status_code == 409


@pytest.mark.django_db
def test_login_logout_me_and_password_change(client):
    user = User.objects.create_user(
        username="buyer@example.com", email="buyer@example.com", password="CorrectHorse-1"
    )
    Profile.objects.filter(user=user).update(full_name="Иван")
    wrong = post(client, "/api/v1/auth/login", {"email": "buyer@example.com", "password": "nope-nope-1"})
    assert wrong.status_code == 401
    login = post(client, "/api/v1/auth/login", {"email": "buyer@example.com", "password": "CorrectHorse-1"})
    assert login.status_code == 200
    me = client.get("/api/v1/me")
    assert me.status_code == 200
    assert me.json()["full_name"] == "Иван"
    changed = post(
        client,
        "/api/v1/me/password",
        {"current_password": "CorrectHorse-1", "new_password": "CorrectHorse-2"},
    )
    assert changed.status_code == 200
    client.post("/api/v1/auth/logout")
    assert client.get("/api/v1/me").status_code == 401
    again = post(client, "/api/v1/auth/login", {"email": "buyer@example.com", "password": "CorrectHorse-2"})
    assert again.status_code == 200


@pytest.mark.django_db
def test_password_reset_does_not_leak_users(client):
    User.objects.create_user(username="a@example.com", email="a@example.com", password="CorrectHorse-1")
    missing = post(client, "/api/v1/auth/password/reset", {"email": "ghost@example.com"})
    existing = post(client, "/api/v1/auth/password/reset", {"email": "a@example.com"})
    assert missing.status_code == 200
    assert existing.status_code == 200
    assert missing.json()["detail"] == existing.json()["detail"]
    assert len(mail.outbox) == 1
    user = User.objects.get(email="a@example.com")
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    confirm = post(
        client,
        "/api/v1/auth/password/reset/confirm",
        {"uid": uid, "token": token, "password": "CorrectHorse-9"},
    )
    assert confirm.status_code == 200
    assert post(client, "/api/v1/auth/login", {"email": "a@example.com", "password": "CorrectHorse-9"}).status_code == 200


@pytest.mark.django_db
def test_addresses_are_isolated(client):
    owner = User.objects.create_user(username="a@example.com", email="a@example.com", password="CorrectHorse-1")
    other = User.objects.create_user(username="b@example.com", email="b@example.com", password="CorrectHorse-1")
    foreign = Address.objects.create(user=other, city="Казань", line="Ленина 1")
    post(client, "/api/v1/auth/login", {"email": "a@example.com", "password": "CorrectHorse-1"})
    created = post(
        client,
        "/api/v1/me/addresses",
        {"title": "Офис", "city": "Москва", "line": "Тверская 1", "postal_code": "101000", "is_default": True},
    )
    assert created.status_code == 201
    listed = client.get("/api/v1/me/addresses")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert client.delete(f"/api/v1/me/addresses/{foreign.id}").status_code == 404
    patched = patch(client, f"/api/v1/me/addresses/{created.json()['id']}", {"city": "Москва", "line": "Арбат 2"})
    assert patched.status_code == 200
    assert patched.json()["line"] == "Арбат 2"
    assert owner.addresses.count() == 1


@pytest.mark.django_db
def test_unauthenticated_me_is_401(client):
    assert client.get("/api/v1/me").status_code == 401
    assert client.get("/api/v1/orders").status_code == 401


@pytest.mark.django_db
def test_csrf_endpoint(client):
    response = client.get("/api/v1/auth/csrf")
    assert response.status_code == 200
    assert response.json()["csrfToken"]
