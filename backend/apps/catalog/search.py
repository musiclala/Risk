from __future__ import annotations

import re

from django.db.models import Case, IntegerField, Q, QuerySet, Value, When
from django.db.models.functions import StrIndex

_FOLD = str.maketrans({"ё": "е", "Ё": "е", "х": "x", "Х": "x"})
_SPLIT = re.compile(r"\s+")
_COMPACT = re.compile(r"[^0-9a-zа-я]+")
_WORD = re.compile(r"[0-9a-zа-я]+")
_TRAIL = re.compile(r"[аеиоуыэюяь]+$")


def fold(value: str) -> str:
    return (value or "").translate(_FOLD).lower()


def compact(value: str) -> str:
    return _COMPACT.sub("", fold(value))


def stem_ru(word: str) -> str:
    if len(word) < 5 or not re.search(r"[а-я]", word):
        return word
    stemmed = _TRAIL.sub("", word)
    return stemmed if len(stemmed) >= 4 else word


def query_tokens(raw: str) -> list[str]:
    folded = fold(raw).strip()
    if len(folded) < 2:
        return []
    return [part for part in _SPLIT.split(folded) if part][:6]


def build_search_text(*parts: str) -> str:
    bits: list[str] = []
    for part in parts:
        folded = fold(part)
        if not folded:
            continue
        bits.append(folded)
        squeezed = compact(folded)
        if squeezed and squeezed not in bits:
            bits.append(squeezed)
        for word in _WORD.findall(folded):
            stemmed = stem_ru(word)
            if stemmed != word:
                bits.append(stemmed)
    return " " + " ".join(dict.fromkeys(bits)) + " "


def search_products(qs: QuerySet, raw: str) -> QuerySet:
    tokens = query_tokens(raw)
    if not tokens:
        return qs.none() if fold(raw).strip() else qs
    for token in tokens:
        needles = {token}
        squeezed = compact(token)
        if squeezed:
            needles.add(squeezed)
        stemmed = stem_ru(squeezed or token)
        if len(stemmed) >= 4:
            needles.add(stemmed)
        condition = Q()
        for needle in needles:
            condition |= Q(search_text__contains=f" {needle}")
        qs = qs.filter(condition)
    return qs


def rank_products(qs: QuerySet, raw: str) -> QuerySet:
    """Чем раньше совпадение в названии, тем выше товар. «Ручка шариковая» выше, чем «кисть … длинная ручка»."""
    tokens = query_tokens(raw)
    if not tokens:
        return qs.order_by("name", "id")
    token = compact(tokens[0]) or tokens[0]
    stemmed = stem_ru(token)
    needle = stemmed if len(stemmed) >= 4 else token
    return qs.annotate(hit=StrIndex("search_text", Value(f" {needle}"))).order_by(
        Case(When(hit=0, then=Value(1)), default=Value(0), output_field=IntegerField()),
        "hit",
        "name",
        "id",
    )
