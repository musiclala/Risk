from __future__ import annotations

from django.contrib.auth.models import User
from ninja import Router
from ninja.errors import HttpError
from ninja.responses import Response

from apps.accounts.auth import auth
from apps.accounts.throttling import rate_limit
from apps.orders.cookies import clear_cart_cookie, set_cart_cookie
from apps.orders.schemas import (
    CallbackIn,
    CartAddIn,
    CartOut,
    CartQtyIn,
    FeedbackIn,
    MessageOut,
    OrderIn,
    OrderOut,
)
from apps.orders.services import (
    add_to_cart,
    ensure_cart,
    own_order,
    place_order,
    remove_item,
    repeat_order,
    request_user,
    save_callback,
    save_feedback,
    serialize_cart,
    serialize_order,
    set_quantity,
)

router = Router(tags=["orders"])


def _cart_response(request, cart, *, set_cookie: bool):
    response = Response(serialize_cart(request, cart))
    if set_cookie and request_user(request) is None:
        set_cart_cookie(response, cart.token)
    return response


def _require_user(request) -> User:
    user = request_user(request)
    if user is None:
        raise HttpError(401, "Нужна авторизация")
    return user


@router.get("/cart", response=CartOut)
def get_cart(request):
    cart, created = ensure_cart(request)
    return _cart_response(request, cart, set_cookie=created or request_user(request) is None)


@router.post("/cart", response=CartOut)
def post_cart(request, payload: CartAddIn):
    cart, created = ensure_cart(request)
    add_to_cart(cart, payload.slug, payload.quantity)
    return _cart_response(request, cart, set_cookie=True)


@router.post("/cart/merge", response=CartOut, auth=auth)
def merge_cart(request):
    from apps.orders.services import merge_guest_into_user

    user = _require_user(request)
    merge_guest_into_user(request, user)
    cart, _ = ensure_cart(request)
    response = _cart_response(request, cart, set_cookie=False)
    clear_cart_cookie(response)
    return response


@router.patch("/cart/items/{item_id}", response=CartOut)
def patch_item(request, item_id: int, payload: CartQtyIn):
    cart, _ = ensure_cart(request)
    set_quantity(cart, item_id, payload.quantity)
    return _cart_response(request, cart, set_cookie=request_user(request) is None)


@router.delete("/cart/items/{item_id}", response=CartOut)
def delete_item(request, item_id: int):
    cart, _ = ensure_cart(request)
    remove_item(cart, item_id)
    return _cart_response(request, cart, set_cookie=request_user(request) is None)


@router.post("/orders", response=OrderOut)
def create_order(request, payload: OrderIn):
    rate_limit(request, "order", limit=10, window=3600)
    order = place_order(request, payload)
    return serialize_order(order)


@router.get("/orders", response=list[OrderOut], auth=auth)
def list_orders(request):
    user = _require_user(request)
    from apps.orders.models import Order

    return [serialize_order(order) for order in Order.objects.filter(user=user).prefetch_related("items")]


@router.post("/orders/{order_id}/repeat", response=CartOut, auth=auth)
def repeat(request, order_id: int):
    user = _require_user(request)
    order = own_order(user, order_id)
    cart = repeat_order(request, order)
    return serialize_cart(request, cart)


@router.get("/orders/{order_id}", response=OrderOut, auth=auth)
def order_detail(request, order_id: int):
    user = _require_user(request)
    return serialize_order(own_order(user, order_id))


@router.post("/feedback", response=MessageOut)
def feedback(request, payload: FeedbackIn):
    rate_limit(request, "feedback", limit=5, window=3600)
    save_feedback(payload)
    return {"detail": "Сообщение отправлено"}


@router.post("/callback", response=MessageOut)
def callback(request, payload: CallbackIn):
    rate_limit(request, "callback", limit=5, window=3600)
    save_callback(payload)
    return {"detail": "Мы перезвоним"}
