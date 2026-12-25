from __future__ import annotations

from django.conf import settings
from django.contrib.auth import authenticate, password_validation
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError
from django.middleware.csrf import get_token
from django.utils import timezone
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from ninja import Router
from ninja.errors import HttpError
from ninja.responses import Response

from apps.accounts.auth import auth
from apps.accounts.cookies import clear_auth_cookies, set_auth_cookies
from apps.accounts.models import Address, Profile
from apps.accounts.schemas import (
    AddressIn,
    AddressOut,
    CsrfOut,
    EmailConfirmIn,
    LoginIn,
    MeOut,
    MePatchIn,
    MessageOut,
    PasswordChangeIn,
    PasswordResetConfirmIn,
    PasswordResetIn,
    RegisterIn,
)
from apps.accounts.services import (
    normalize_email,
    send_confirm_email,
    send_reset_email,
    serialize_address,
    serialize_me,
    validate_inn,
    validate_phone,
)
from apps.accounts.throttling import rate_limit
from apps.accounts.tokens import issue_access, issue_refresh, revoke_refresh, rotate_refresh

router = Router(tags=["accounts"])


def _user(request) -> User:
    user = getattr(request, "auth", None)
    if not isinstance(user, User):
        raise HttpError(401, "Нужна авторизация")
    return user


def _auth_response(user: User, status: int = 200, request=None):
    payload = serialize_me(user)
    response = Response(payload, status=status)
    set_auth_cookies(response, issue_access(user), issue_refresh(user))
    if request is not None:
        from apps.orders.cookies import clear_cart_cookie
        from apps.orders.services import merge_guest_into_user

        merge_guest_into_user(request, user)
        clear_cart_cookie(response)
    return response


@router.get("/auth/csrf", response=CsrfOut)
def csrf_token(request):
    return {"csrfToken": get_token(request)}


@router.post("/auth/register", response={201: MeOut})
def register(request, payload: RegisterIn):
    rate_limit(request, "register", limit=8, window=3600)
    if not payload.consent:
        raise HttpError(400, "Нужно согласие на обработку персональных данных")
    email = normalize_email(payload.email)
    if not email or "@" not in email:
        raise HttpError(400, "Укажите корректный email")
    try:
        phone = validate_phone(payload.phone)
        password_validation.validate_password(payload.password)
    except ValueError as exc:
        raise HttpError(400, str(exc)) from exc
    except ValidationError as exc:
        raise HttpError(400, " ".join(exc.messages)) from exc
    if User.objects.filter(email__iexact=email).exists() or User.objects.filter(username__iexact=email).exists():
        raise HttpError(409, "Пользователь с таким email уже есть")
    user = User.objects.create_user(username=email, email=email, password=payload.password, is_active=False)
    profile, _ = Profile.objects.get_or_create(user=user)
    profile.full_name = payload.full_name.strip()
    profile.phone = phone
    profile.pdn_consent_at = timezone.now()
    profile.save()
    send_confirm_email(user)
    return 201, serialize_me(user)


@router.post("/auth/login", response=MeOut)
def login(request, payload: LoginIn):
    rate_limit(request, "login", limit=12, window=900)
    email = normalize_email(payload.email)
    user = User.objects.filter(email__iexact=email).first()
    if user is None:
        raise HttpError(401, "Неверный email или пароль")
    if not user.is_active:
        raise HttpError(403, "Подтвердите email — ссылка в письме")
    authed = authenticate(request, username=user.username, password=payload.password)
    if authed is None:
        raise HttpError(401, "Неверный email или пароль")
    return _auth_response(authed, request=request)


@router.post("/auth/logout", response=MessageOut)
def logout(request):
    refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE)
    if refresh:
        revoke_refresh(refresh)
    response = Response({"detail": "Вы вышли"})
    clear_auth_cookies(response)
    return response


@router.post("/auth/refresh", response=MeOut)
def refresh(request):
    token = request.COOKIES.get(settings.JWT_REFRESH_COOKIE)
    if not token:
        raise HttpError(401, "Нет сессии")
    rotated = rotate_refresh(token)
    if rotated is None:
        raise HttpError(401, "Сессия истекла")
    user, new_refresh = rotated
    response = Response(serialize_me(user))
    set_auth_cookies(response, issue_access(user), new_refresh)
    return response


@router.post("/auth/email/confirm", response=MeOut)
def confirm_email(request, payload: EmailConfirmIn):
    user = _user_from_uid_token(payload.uid, payload.token)
    user.is_active = True
    user.save(update_fields=["is_active"])
    profile, _ = Profile.objects.get_or_create(user=user)
    profile.email_confirmed = True
    profile.save(update_fields=["email_confirmed"])
    return _auth_response(user, request=request)


@router.post("/auth/password/reset", response=MessageOut)
def password_reset(request, payload: PasswordResetIn):
    rate_limit(request, "reset", limit=6, window=3600)
    email = normalize_email(payload.email)
    user = User.objects.filter(email__iexact=email).first()
    if user is not None:
        send_reset_email(user)
    return {"detail": "Если такой email есть, мы отправили ссылку для сброса пароля"}


@router.post("/auth/password/reset/confirm", response=MessageOut)
def password_reset_confirm(request, payload: PasswordResetConfirmIn):
    user = _user_from_uid_token(payload.uid, payload.token)
    try:
        password_validation.validate_password(payload.password, user)
    except ValidationError as exc:
        raise HttpError(400, " ".join(exc.messages)) from exc
    user.set_password(payload.password)
    user.is_active = True
    user.save(update_fields=["password", "is_active"])
    Profile.objects.filter(user=user).update(email_confirmed=True)
    return {"detail": "Пароль обновлён. Можно войти."}


@router.get("/me", response=MeOut, auth=auth)
def me(request):
    return serialize_me(_user(request))


@router.patch("/me", response=MeOut, auth=auth)
def patch_me(request, payload: MePatchIn):
    user = _user(request)
    profile, _ = Profile.objects.get_or_create(user=user)
    if payload.full_name is not None:
        profile.full_name = payload.full_name.strip()
    try:
        if payload.phone is not None:
            profile.phone = validate_phone(payload.phone)
        if payload.inn is not None:
            profile.inn = validate_inn(payload.inn)
    except ValueError as exc:
        raise HttpError(400, str(exc)) from exc
    if payload.company is not None:
        profile.company = payload.company.strip()[:200]
    if payload.position is not None:
        profile.position = payload.position.strip()[:120]
    profile.save()
    return serialize_me(user)


@router.post("/me/password", response=MessageOut, auth=auth)
def change_password(request, payload: PasswordChangeIn):
    user = _user(request)
    if not user.check_password(payload.current_password):
        raise HttpError(400, "Текущий пароль неверный")
    try:
        password_validation.validate_password(payload.new_password, user)
    except ValidationError as exc:
        raise HttpError(400, " ".join(exc.messages)) from exc
    user.set_password(payload.new_password)
    user.save(update_fields=["password"])
    return {"detail": "Пароль изменён"}


@router.get("/me/addresses", response=list[AddressOut], auth=auth)
def list_addresses(request):
    return [serialize_address(item) for item in Address.objects.filter(user=_user(request))]


@router.post("/me/addresses", response={201: AddressOut}, auth=auth)
def create_address(request, payload: AddressIn):
    user = _user(request)
    if Address.objects.filter(user=user).count() >= 20:
        raise HttpError(400, "Слишком много адресов")
    city = payload.city.strip()
    line = payload.line.strip()
    if not city or not line:
        raise HttpError(400, "Укажите город и адрес")
    if payload.is_default:
        Address.objects.filter(user=user).update(is_default=False)
    address = Address.objects.create(
        user=user,
        title=payload.title.strip()[:80],
        city=city[:80],
        line=line[:250],
        postal_code=payload.postal_code.strip()[:16],
        is_default=payload.is_default or not Address.objects.filter(user=user).exists(),
    )
    return 201, serialize_address(address)


@router.patch("/me/addresses/{address_id}", response=AddressOut, auth=auth)
def patch_address(request, address_id: int, payload: AddressIn):
    address = _own_address(_user(request), address_id)
    address.title = payload.title.strip()[:80]
    address.city = payload.city.strip()[:80]
    address.line = payload.line.strip()[:250]
    address.postal_code = payload.postal_code.strip()[:16]
    if payload.is_default:
        Address.objects.filter(user=address.user).update(is_default=False)
        address.is_default = True
    address.save()
    return serialize_address(address)


@router.delete("/me/addresses/{address_id}", response=MessageOut, auth=auth)
def delete_address(request, address_id: int):
    address = _own_address(_user(request), address_id)
    address.delete()
    return {"detail": "Адрес удалён"}


def _own_address(user: User, address_id: int) -> Address:
    address = Address.objects.filter(user=user, pk=address_id).first()
    if address is None:
        raise HttpError(404, "Адрес не найден")
    return address


def _user_from_uid_token(uid: str, token: str) -> User:
    try:
        pk = force_str(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=pk)
    except (ValueError, OverflowError, User.DoesNotExist, TypeError):
        raise HttpError(400, "Ссылка недействительна")
    if not default_token_generator.check_token(user, token):
        raise HttpError(400, "Ссылка устарела или уже использована")
    return user
