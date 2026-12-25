from __future__ import annotations

from pathlib import Path
from uuid import UUID

SKIP_SYNC_NAMES = frozenset(
    {
        "не нужное",
        "основной ассортимент",
        "услуги ( наши )",
        "услуги (наши)",
        "остатки прошлых лет",
    }
)

TOP_LEVEL_NAMES = frozenset(
    {
        "компьютерная периферия",
        "папки, файлы, архивация",
        "товары для творчества",
        "тетради, блокноты, книжки",
        "бумага и бумажная продукция",
        "ручки, карандаши, маркеры, текстовыделители",
        "школьные товары",
        "хозяйственные товары",
        "товары для офиса",
        "праздничная и поздравительная продукция",
        "з/части и картриджи",
    }
)

CATEGORIES_FILE = Path(__file__).resolve().parent / "data" / "categories.txt"


def normalize_name(name: str) -> str:
    return " ".join(name.strip().lower().split())


def should_skip_sync(name: str) -> bool:
    return normalize_name(name) in SKIP_SYNC_NAMES


def is_top_level(name: str) -> bool:
    return normalize_name(name) in TOP_LEVEL_NAMES


def parse_categories_file(path: Path | None = None) -> list[tuple[str, UUID]]:
    source = path or CATEGORIES_FILE
    rows: list[tuple[str, UUID]] = []
    text = source.read_text(encoding="utf-8-sig")
    for raw in text.splitlines():
        line = raw.strip()
        if not line or "," not in line:
            continue
        name, guid_raw = line.rsplit(",", 1)
        name = name.strip()
        guid_raw = guid_raw.strip()
        rows.append((name, UUID(guid_raw)))
    return rows
