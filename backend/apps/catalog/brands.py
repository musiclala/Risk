from __future__ import annotations

# Фрагмент названия в нижнем регистре и отображаемое имя бренда.
KNOWN_BRANDS: tuple[tuple[str, str], ...] = (
    ("koh-i-noor", "Koh-i-Noor"),
    ("erich krause", "Erich Krause"),
    ("faber-castell", "Faber-Castell"),
    ("officespace", "OfficeSpace"),
    ("проф-пресс", "Проф-Пресс"),
    ("brauberg", "Brauberg"),
    ("berlingo", "Berlingo"),
    ("attache", "Attache"),
    ("stabilo", "Stabilo"),
    ("hatber", "Hatber"),
    ("kores", "Kores"),
    ("pilot", "Pilot"),
    ("staff", "Staff"),
    ("стамм", "Стамм"),
    ("bic", "BIC"),
)


def infer_manufacturer(name: str, explicit: str = "") -> str:
    if explicit and explicit.strip():
        return explicit.strip()
    lowered = name.lower()
    for fragment, label in sorted(KNOWN_BRANDS, key=lambda item: len(item[0]), reverse=True):
        if fragment in lowered:
            return label
    return ""
