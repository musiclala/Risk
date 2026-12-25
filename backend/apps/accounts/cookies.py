from __future__ import annotations

from django.conf import settings
from django.http import HttpResponse


def _cookie_kwargs() -> dict:
    return {
        "httponly": settings.JWT_COOKIE_HTTPONLY,
        "secure": settings.JWT_COOKIE_SECURE,
        "samesite": settings.JWT_COOKIE_SAMESITE,
        "path": "/",
    }


def set_auth_cookies(response: HttpResponse, access: str, refresh: str) -> None:
    kwargs = _cookie_kwargs()
    response.set_cookie(settings.JWT_ACCESS_COOKIE, access, max_age=settings.JWT_ACCESS_TTL, **kwargs)
    response.set_cookie(settings.JWT_REFRESH_COOKIE, refresh, max_age=settings.JWT_REFRESH_TTL, **kwargs)


def clear_auth_cookies(response: HttpResponse) -> None:
    kwargs = _cookie_kwargs()
    response.delete_cookie(settings.JWT_ACCESS_COOKIE, path=kwargs["path"], samesite=kwargs["samesite"])
    response.delete_cookie(settings.JWT_REFRESH_COOKIE, path=kwargs["path"], samesite=kwargs["samesite"])
