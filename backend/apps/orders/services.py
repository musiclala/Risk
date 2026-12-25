from __future__ import annotations

import logging
import secrets

from django.conf import settings
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.http import HttpRequest
from ninja.errors import HttpError

from apps.accounts.auth import auth
from apps.accounts.services import normalize_email, validate_phone
from apps.catalog.models import Product
from apps.cms.models import staff_inbox as _staff_inbox
from apps.catalog.queries import primary_image_url
from apps.orders.cookies import CART_COOKIE, new_token, unsign_token
from apps.orders.models import CallbackRequest, Cart, CartItem, FeedbackMessage, Order, OrderItem

logger = logging.getLogger(__name__)

MAX_QTY = 999


def request_user(request: HttpRequest) -> User | None:
    user = auth(request)
    if isinstance(user, User) and user.is_active:
        return user
    return None


def guest_cart(request: HttpRequest) -> Cart | None:
    raw = request.COOKIES.get(CART_COOKIE) or ""
    token = unsign_token(raw) if raw else None
    if not token:
        return None
    return Cart.objects.filter(token=token, user__isnull=True).first()


def ensure_cart(request: HttpRequest) -> tuple[Cart, bool]:
    user = request_user(request)
    if user is not None:
        cart = Cart.objects.filter(user=user).first()
        if cart is None:
            cart = Cart.objects.create(user=user, token=new_token())
            return cart, False
        return cart, False
    existing = guest_cart(request)
    if existing is not None:
        return existing, False
    return Cart.objects.create(token=new_token()), True


def merge_guest_into_user(request: HttpRequest, user: User) -> None:
    guest = guest_cart(request)
    if guest is None:
        return
    user_cart, _ = Cart.objects.get_or_create(user=user, defaults={"token": new_token()})
    if guest.pk == user_cart.pk:
        return
    for item in guest.items.select_related("product"):
        _add_quantity(user_cart, item.product, item.quantity)
    guest.delete()


def serialize_cart(request: HttpRequest, cart: Cart) -> dict:
    items = []
    count = 0
    for item in cart.items.select_related("product").prefetch_related("product__images").order_by("id"):
        product = item.product
        count += item.quantity
        items.append(
            {
                "id": item.pk,
                "slug": product.slug,
                "name": product.name,
                "vendor_code": product.vendor_code,
                "quantity": item.quantity,
                "price_on_request": True,
                "image_url": primary_image_url(request, product),
            }
        )
    return {"count": count, "items": items}


def add_to_cart(cart: Cart, slug: str, quantity: int) -> None:
    qty = _clean_qty(quantity, allow_zero=False)
    product = Product.objects.filter(slug=slug, is_active=True).first()
    if product is None:
        raise HttpError(404, "Товар не найден")
    _add_quantity(cart, product, qty)


def set_quantity(cart: Cart, item_id: int, quantity: int) -> None:
    item = cart.items.filter(pk=item_id).first()
    if item is None:
        raise HttpError(404, "Позиция не найдена")
    if quantity == 0:
        item.delete()
        return
    item.quantity = _clean_qty(quantity, allow_zero=False)
    item.save(update_fields=["quantity"])


def remove_item(cart: Cart, item_id: int) -> None:
    deleted, _ = cart.items.filter(pk=item_id).delete()
    if not deleted:
        raise HttpError(404, "Позиция не найдена")


def place_order(request: HttpRequest, payload) -> Order:
    if not payload.consent:
        raise HttpError(400, "Нужно согласие на обработку персональных данных")
    full_name = payload.full_name.strip()
    if len(full_name) < 2 or len(full_name) > 150:
        raise HttpError(400, "Укажите ФИО")
    try:
        phone = validate_phone(payload.phone)
        email = normalize_email(payload.email)
        validate_email(email)
    except (ValueError, ValidationError) as exc:
        message = str(exc) if isinstance(exc, ValueError) else "Укажите корректный email"
        raise HttpError(400, message) from exc
    if not phone:
        raise HttpError(400, "Укажите телефон")
    company = payload.company.strip()[:200]
    address = payload.address.strip()[:250]
    comment = payload.comment.strip()[:2000]
    user = request_user(request)
    key = (request.headers.get("Idempotency-Key") or "").strip()[:64] or None
    if key:
        existing = Order.objects.filter(idempotency_key=key).first()
        if existing is not None:
            return _same_order_or_conflict(existing, user, email)

    cart, _ = ensure_cart(request)
    try:
        order = _create_order(
            cart,
            user=user,
            full_name=full_name,
            phone=phone,
            email=email,
            company=company,
            address=address,
            comment=comment,
            key=key,
        )
    except IntegrityError:
        if not key:
            raise
        existing = Order.objects.filter(idempotency_key=key).first()
        if existing is None:
            raise
        return _same_order_or_conflict(existing, user, email)
    _send_order_mail(order)
    return order


def serialize_order(order: Order) -> dict:
    return {
        "id": order.pk,
        "number": order.number,
        "status": order.status,
        "status_label": order.get_status_display(),
        "full_name": order.full_name,
        "phone": order.phone,
        "email": order.email,
        "company": order.company,
        "address": order.address,
        "comment": order.comment,
        "created_at": order.created_at,
        "items": [
            {
                "name": item.name,
                "vendor_code": item.vendor_code,
                "slug": item.slug,
                "quantity": item.quantity,
                "price_on_request": True,
            }
            for item in order.items.all()
        ],
    }


def own_order(user: User, order_id: int) -> Order:
    order = Order.objects.filter(pk=order_id, user=user).first()
    if order is None:
        raise HttpError(404, "Заявка не найдена")
    return order


def repeat_order(request: HttpRequest, order: Order) -> Cart:
    cart, _ = ensure_cart(request)
    for item in order.items.select_related("product"):
        product = item.product
        if product is None or not product.is_active:
            continue
        _add_quantity(cart, product, item.quantity)
    return cart


def save_feedback(payload) -> bool:
    if (payload.website or "").strip():
        return False
    if not payload.consent:
        raise HttpError(400, "Нужно согласие на обработку персональных данных")
    name = payload.name.strip()
    message = payload.message.strip()
    if len(name) < 2 or len(message) < 5:
        raise HttpError(400, "Напишите имя и сообщение")
    try:
        email = normalize_email(payload.email)
        validate_email(email)
        phone = validate_phone(payload.phone) if payload.phone.strip() else ""
    except (ValueError, ValidationError) as exc:
        message_text = str(exc) if isinstance(exc, ValueError) else "Укажите корректный email"
        raise HttpError(400, message_text) from exc
    FeedbackMessage.objects.create(name=name[:150], email=email, phone=phone, message=message[:4000])
    send_mail(
        "Обратная связь — Риск",
        f"{name}\n{email}\n{phone}\n\n{message[:4000]}",
        settings.DEFAULT_FROM_EMAIL,
        [_staff_inbox()],
        fail_silently=False,
    )
    return True


def save_callback(payload) -> bool:
    if (payload.website or "").strip():
        return False
    if not payload.consent:
        raise HttpError(400, "Нужно согласие на обработку персональных данных")
    name = payload.name.strip()
    if len(name) < 2:
        raise HttpError(400, "Укажите имя")
    try:
        phone = validate_phone(payload.phone)
    except ValueError as exc:
        raise HttpError(400, str(exc)) from exc
    if not phone:
        raise HttpError(400, "Укажите телефон")
    comment = payload.comment.strip()[:2000]
    CallbackRequest.objects.create(name=name[:150], phone=phone, comment=comment)
    send_mail(
        "Заказ звонка — Риск",
        f"{name}\n{phone}\n\n{comment}",
        settings.DEFAULT_FROM_EMAIL,
        [_staff_inbox()],
        fail_silently=False,
    )
    return True


def _clean_qty(quantity: int, *, allow_zero: bool) -> int:
    if quantity < 0 or (quantity == 0 and not allow_zero) or quantity > MAX_QTY:
        raise HttpError(400, "Количество от 1 до 999")
    return quantity


def _add_quantity(cart: Cart, product: Product, quantity: int) -> None:
    item, _ = CartItem.objects.get_or_create(cart=cart, product=product, defaults={"quantity": 0})
    item.quantity = min(item.quantity + quantity, MAX_QTY)
    item.save(update_fields=["quantity"])


def _same_order_or_conflict(existing: Order, user: User | None, email: str) -> Order:
    same_user = user is not None and existing.user_id == user.pk
    same_guest = user is None and existing.user_id is None and existing.email == email
    if same_user or same_guest:
        return existing
    raise HttpError(409, "Ключ уже использован")


@transaction.atomic
def _create_order(cart, *, user, full_name, phone, email, company, address, comment, key) -> Order:
    rows = list(CartItem.objects.select_for_update().filter(cart=cart).select_related("product"))
    if not rows:
        raise HttpError(400, "Корзина пуста")
    order = Order.objects.create(
        number=_new_number(),
        user=user,
        full_name=full_name,
        phone=phone,
        email=email,
        company=company,
        address=address,
        comment=comment,
        idempotency_key=key,
    )
    OrderItem.objects.bulk_create(
        [
            OrderItem(
                order=order,
                product=row.product,
                name=row.product.name,
                vendor_code=row.product.vendor_code,
                slug=row.product.slug,
                quantity=row.quantity,
            )
            for row in rows
        ]
    )
    CartItem.objects.filter(cart=cart).delete()
    return order


def _new_number() -> str:
    return f"R-{secrets.token_hex(4).upper()}"


def _send_order_mail(order: Order) -> None:
    lines = [f"Заявка {order.number}", order.full_name, order.phone, order.email]
    if order.company:
        lines.append(order.company)
    if order.address:
        lines.append(order.address)
    if order.comment:
        lines.append(order.comment)
    lines.append("")
    for item in order.items.all():
        lines.append(f"- {item.name} ({item.vendor_code}) × {item.quantity}")
    lines.append("")
    lines.append("Оплаты на сайте нет.")
    body = "\n".join(lines)
    inbox = _staff_inbox()
    send_mail(
        f"Заявка {order.number} — Риск",
        body,
        settings.DEFAULT_FROM_EMAIL,
        [inbox],
        fail_silently=False,
    )
    if order.email.lower() != inbox.lower():
        send_mail(
            f"Заявка {order.number} принята — Риск",
            body,
            settings.DEFAULT_FROM_EMAIL,
            [order.email],
            fail_silently=False,
        )
    logger.info("order created id=%s", order.pk)
