from datetime import datetime

from ninja import Schema


class CartAddIn(Schema):
    slug: str
    quantity: int = 1


class CartQtyIn(Schema):
    quantity: int


class CartItemOut(Schema):
    id: int
    slug: str
    name: str
    vendor_code: str
    quantity: int
    price_on_request: bool
    image_url: str | None


class CartOut(Schema):
    count: int
    items: list[CartItemOut]


class OrderIn(Schema):
    full_name: str
    phone: str
    email: str
    company: str = ""
    address: str = ""
    comment: str = ""
    consent: bool


class OrderItemOut(Schema):
    name: str
    vendor_code: str
    slug: str
    quantity: int
    price_on_request: bool


class OrderOut(Schema):
    id: int
    number: str
    status: str
    status_label: str
    full_name: str
    phone: str
    email: str
    company: str
    address: str
    comment: str
    created_at: datetime
    items: list[OrderItemOut]


class FeedbackIn(Schema):
    name: str
    email: str
    phone: str = ""
    message: str
    consent: bool
    website: str = ""


class CallbackIn(Schema):
    name: str
    phone: str
    comment: str = ""
    consent: bool
    website: str = ""


class MessageOut(Schema):
    detail: str
