from __future__ import annotations

from django.conf import settings
from django.http import HttpRequest


class CookieAuth:
    """Access-токен JWT из httpOnly cookie. Заголовок Bearer оставлен как запасной вариант."""

    def __call__(self, request: HttpRequest):
        token = request.COOKIES.get(settings.JWT_ACCESS_COOKIE) or ""
        header = request.META.get("HTTP_AUTHORIZATION") or ""
        if header.lower().startswith("bearer "):
            token = header.split(" ", 1)[1].strip()
        if not token:
            return None
        from apps.accounts.tokens import user_from_access

        return user_from_access(token)


auth = CookieAuth()


class OptionalCookieAuth(CookieAuth):
    def __call__(self, request: HttpRequest):
        return super().__call__(request)
