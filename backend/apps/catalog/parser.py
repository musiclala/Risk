from __future__ import annotations

import json
from typing import Any
from uuid import UUID

from apps.catalog.models import ZERO_GUID


class PayloadError(ValueError):
    pass


def parse_products_payload(raw: bytes | str) -> list[dict[str, Any]]:
    """1С отдаёт JSON-массив строк, каждая из которых сама является JSON."""
    if isinstance(raw, bytes):
        text = raw.decode("utf-8")
    else:
        text = raw
    text = text.strip()
    if not text:
        return []
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError as exc:
        raise PayloadError("Ответ 1С не является JSON") from exc
    if parsed == "Массив" or parsed is None:
        return []
    if not isinstance(parsed, list):
        raise PayloadError("Ожидался JSON-массив товаров")
    items: list[dict[str, Any]] = []
    for entry in parsed:
        if isinstance(entry, str):
            try:
                obj = json.loads(entry)
            except json.JSONDecodeError as exc:
                raise PayloadError("Элемент массива не разобрался как JSON") from exc
        elif isinstance(entry, dict):
            obj = entry
        else:
            raise PayloadError(f"Неожиданный тип элемента: {type(entry).__name__}")
        if not isinstance(obj, dict):
            raise PayloadError("Товар должен быть объектом")
        items.append(obj)
    return items


def parse_guid(value: object) -> UUID | None:
    if not value:
        return None
    try:
        guid = UUID(str(value).strip())
    except (ValueError, AttributeError, TypeError):
        return None
    if guid == ZERO_GUID:
        return None
    return guid
