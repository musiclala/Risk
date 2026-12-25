from io import BytesIO

import pytest
from PIL import Image

from apps.catalog.images import ImageRejected, decode_product_image, sha256_bytes


def jpeg_bytes(color=(255, 0, 0)) -> bytes:
    buf = BytesIO()
    Image.new("RGB", (8, 8), color).save(buf, format="JPEG")
    return buf.getvalue()


def test_decode_jpeg_base64():
    import base64

    raw = jpeg_bytes()
    encoded = base64.b64encode(raw).decode()
    data, ext = decode_product_image(encoded)
    assert ext == "jpg"
    assert data[:3] == b"\xff\xd8\xff"
    assert sha256_bytes(data) == sha256_bytes(raw)


def test_decode_rejects_garbage():
    with pytest.raises(ImageRejected):
        decode_product_image("%%%not-base64%%%")


def test_decode_rejects_empty():
    with pytest.raises(ImageRejected):
        decode_product_image("")


def test_decode_rejects_http_url():
    with pytest.raises(ImageRejected):
        decode_product_image("https://example.com/a.jpg")


def test_decode_rejects_too_small():
    import base64

    with pytest.raises(ImageRejected):
        decode_product_image(base64.b64encode(b"tiny").decode())
