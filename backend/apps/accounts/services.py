from __future__ import annotations

import re

from django.conf import settings
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from apps.accounts.models import Profile

PHONE_RE = re.compile(r"^\+?\d[\d\s\-()]{8,}$")
INN_RE = re.compile(r"^(\d{10}|\d{12})$")


def normalize_email(email: str) -> str:
    return email.strip().lower()


def validate_phone(phone: str) -> str:
    value = phone.strip()
    if not value:
        return ""
    if not PHONE_RE.match(value):
        raise ValueError("Укажите телефон в формате +7 900 000-00-00")
    return value


def validate_inn(inn: str) -> str:
    value = inn.strip()
    if not value:
        return ""
    if not INN_RE.match(value):
        raise ValueError("ИНН — 10 или 12 цифр")
    return value


def display_name(user: User) -> str:
    profile = getattr(user, "profile", None)
    if profile and profile.full_name:
        return profile.full_name
    return user.email


def send_confirm_email(user: User) -> None:
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    link = f"{settings.FRONTEND_ORIGIN}/confirm-email?uid={uid}&token={token}"
    send_mail(
        "Подтвердите email — Риск",
        f"Здравствуйте!\n\nЧтобы активировать аккаунт, откройте ссылку:\n{link}\n\nЕсли вы не регистрировались, проигнорируйте письмо.",
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )


def send_reset_email(user: User) -> None:
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    link = f"{settings.FRONTEND_ORIGIN}/reset-password?uid={uid}&token={token}"
    send_mail(
        "Сброс пароля — Риск",
        f"Чтобы задать новый пароль, откройте ссылку:\n{link}\n\nСсылка одноразовая. Если запрос отправили не вы, ничего не делайте.",
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )


def serialize_me(user: User) -> dict:
    profile, _ = Profile.objects.get_or_create(user=user)
    return {
        "id": user.pk,
        "email": user.email,
        "full_name": profile.full_name,
        "phone": profile.phone,
        "company": profile.company,
        "inn": profile.inn,
        "position": profile.position,
        "email_confirmed": profile.email_confirmed,
    }


def serialize_address(address) -> dict:
    return {
        "id": address.id,
        "title": address.title,
        "city": address.city,
        "line": address.line,
        "postal_code": address.postal_code,
        "is_default": address.is_default,
    }
