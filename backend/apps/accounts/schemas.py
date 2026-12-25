from ninja import Schema


class RegisterIn(Schema):
    email: str
    password: str
    full_name: str
    phone: str
    consent: bool


class LoginIn(Schema):
    email: str
    password: str


class PasswordResetIn(Schema):
    email: str


class PasswordResetConfirmIn(Schema):
    uid: str
    token: str
    password: str


class EmailConfirmIn(Schema):
    uid: str
    token: str


class MeOut(Schema):
    id: int
    email: str
    full_name: str
    phone: str
    company: str
    inn: str
    position: str
    email_confirmed: bool


class MePatchIn(Schema):
    full_name: str | None = None
    phone: str | None = None
    company: str | None = None
    inn: str | None = None
    position: str | None = None


class PasswordChangeIn(Schema):
    current_password: str
    new_password: str


class AddressIn(Schema):
    title: str = ""
    city: str
    line: str
    postal_code: str = ""
    is_default: bool = False


class AddressOut(Schema):
    id: int
    title: str
    city: str
    line: str
    postal_code: str
    is_default: bool


class MessageOut(Schema):
    detail: str


class CsrfOut(Schema):
    csrfToken: str
