from __future__ import annotations

import base64
import hashlib
import re

MAX_IMAGE_BYTES = 5 * 1024 * 1024
_JPEG = b"\xff\xd8\xff"
_PNG = b"\x89PNG\r\n\x1a\n"


class ImageRejected(ValueError):
    pass


def decode_product_image(raw: str | None) -> tuple[bytes, str]:
    if not raw or not str(raw).strip():
        raise ImageRejected("пустое изображение")
    value = str(raw).strip()
    if value.startswith(("http://", "https://")):
        raise ImageRejected("ожидался файл изображения, а не ссылка")
    if value.startswith("data:") and "," in value:
        value = value.split(",", 1)[1]
    value = re.sub(r"\s+", "", value)
    try:
        data = base64.b64decode(value, validate=False)
    except Exception as exc:
        raise ImageRejected("некорректный base64") from exc
    if len(data) < 24:
        raise ImageRejected("слишком маленький файл")
    if len(data) > MAX_IMAGE_BYTES:
        raise ImageRejected("файл больше 5 МБ")
    if data.startswith(_JPEG):
        return data, "jpg"
    if data.startswith(_PNG):
        return data, "png"
    raise ImageRejected("разрешены только JPEG и PNG")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()
