from __future__ import annotations

from datetime import timedelta
from uuid import uuid4

import jwt
from django.conf import settings
from django.contrib.auth.models import User
from django.utils import timezone

from apps.accounts.models import RefreshSession

ALGORITHM = "HS256"


def _encode(payload: dict, ttl: int) -> str:
    now = timezone.now()
    body = {**payload, "iat": int(now.timestamp()), "exp": int((now + timedelta(seconds=ttl)).timestamp())}
    return jwt.encode(body, settings.SECRET_KEY, algorithm=ALGORITHM)


def issue_access(user: User) -> str:
    return _encode({"sub": str(user.pk), "typ": "access"}, settings.JWT_ACCESS_TTL)


def issue_refresh(user: User) -> str:
    jti = uuid4().hex
    expires = timezone.now() + timedelta(seconds=settings.JWT_REFRESH_TTL)
    RefreshSession.objects.create(user=user, jti=jti, expires_at=expires)
    return _encode({"sub": str(user.pk), "typ": "refresh", "jti": jti}, settings.JWT_REFRESH_TTL)


def decode_token(token: str, expected_typ: str) -> dict:
    payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
    if payload.get("typ") != expected_typ:
        raise jwt.InvalidTokenError("wrong token type")
    return payload


def user_from_access(token: str) -> User | None:
    try:
        payload = decode_token(token, "access")
        user = User.objects.filter(pk=int(payload["sub"]), is_active=True).first()
    except (jwt.PyJWTError, KeyError, ValueError, TypeError):
        return None
    return user


def rotate_refresh(token: str) -> tuple[User, str] | None:
    try:
        payload = decode_token(token, "refresh")
        jti = payload["jti"]
        session = RefreshSession.objects.select_related("user").filter(jti=jti).first()
    except (jwt.PyJWTError, KeyError, TypeError):
        return None
    if session is None or session.revoked_at or session.expires_at <= timezone.now():
        return None
    if not session.user.is_active:
        return None
    session.revoked_at = timezone.now()
    session.save(update_fields=["revoked_at"])
    return session.user, issue_refresh(session.user)


def revoke_refresh(token: str) -> None:
    try:
        payload = decode_token(token, "refresh")
        RefreshSession.objects.filter(jti=payload.get("jti"), revoked_at__isnull=True).update(
            revoked_at=timezone.now()
        )
    except jwt.PyJWTError:
        return
