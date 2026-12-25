from __future__ import annotations

import secrets

from django.conf import settings
from django.core.signing import BadSignature, Signer
from django.http import HttpResponse

CART_COOKIE = "risk_cart"
CART_SALT = "risk.cart"
CART_MAX_AGE = 60 * 60 * 24 * 60

_signer = Signer(salt=CART_SALT)


def new_token() -> str:
    return secrets.token_urlsafe(32)[:64]


def sign_token(token: str) -> str:
    return _signer.sign(token)


def unsign_token(value: str) -> str | None:
    try:
        return _signer.unsign(value)
    except BadSignature:
        return None


def set_cart_cookie(response: HttpResponse, token: str) -> None:
    response.set_cookie(
        CART_COOKIE,
        sign_token(token),
        max_age=CART_MAX_AGE,
        httponly=True,
        secure=settings.JWT_COOKIE_SECURE,
        samesite=settings.JWT_COOKIE_SAMESITE,
        path="/",
    )


def clear_cart_cookie(response: HttpResponse) -> None:
    response.delete_cookie(CART_COOKIE, path="/", samesite=settings.JWT_COOKIE_SAMESITE)
