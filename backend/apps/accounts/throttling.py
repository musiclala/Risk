from __future__ import annotations

from django.core.cache import cache
from django.http import HttpRequest
from ninja.errors import HttpError


def client_ip(request: HttpRequest) -> str:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    if forwarded:
        return forwarded.split(",")[0].strip()[:64]
    return (request.META.get("REMOTE_ADDR") or "unknown")[:64]


def rate_limit(request: HttpRequest, scope: str, limit: int, window: int) -> None:
    key = f"rl:{scope}:{client_ip(request)}"
    count = cache.get(key, 0)
    if count >= limit:
        raise HttpError(429, "Слишком много попыток. Подождите и повторите.")
    cache.set(key, count + 1, window)
