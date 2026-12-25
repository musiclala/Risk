from __future__ import annotations

import re
from urllib.parse import urlparse

import bleach
from django.conf import settings
from django.db import models

_DROP_BLOCKS = re.compile(
    r"<(script|style|iframe|object|embed)\b[^>]*>.*?</\1>",
    re.IGNORECASE | re.DOTALL,
)
_DROP_OPEN = re.compile(r"<(script|style|iframe|object|embed)\b[^>]*>.*", re.IGNORECASE | re.DOTALL)

ALLOWED_TAGS = ["p", "br", "strong", "em", "b", "i", "ul", "ol", "li", "a", "h2", "h3", "blockquote"]
ALLOWED_ATTRIBUTES = {"a": ["href"]}
ALLOWED_PROTOCOLS = ["http", "https", "mailto"]

PAGE_SLUGS = (
    ("about", "О компании"),
    ("delivery", "Доставка"),
    ("contacts", "Контакты"),
    ("privacy", "Политика обработки персональных данных"),
    ("consent", "Согласие на обработку персональных данных"),
    ("requisites", "Реквизиты"),
)


def sanitize_html(value: str) -> str:
    raw = _DROP_OPEN.sub("", _DROP_BLOCKS.sub("", value or ""))
    cleaned = bleach.clean(
        raw,
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRIBUTES,
        protocols=ALLOWED_PROTOCOLS,
        strip=True,
    )
    return cleaned.strip()


class Page(models.Model):
    slug = models.SlugField("Адрес", max_length=64, unique=True)
    title = models.CharField("Заголовок", max_length=200)
    body = models.TextField("Текст", blank=True, help_text="HTML: абзацы, списки, ссылки. Скрипты вырезаются.")
    seo_title = models.CharField("SEO title", max_length=200, blank=True)
    seo_description = models.CharField("SEO description", max_length=300, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Страница"
        verbose_name_plural = "Страницы"
        ordering = ["title"]

    def __str__(self) -> str:
        return self.title

    def save(self, *args, **kwargs):
        self.body = sanitize_html(self.body)
        super().save(*args, **kwargs)

    def public(self) -> dict:
        return {
            "slug": self.slug,
            "title": self.title,
            "body": sanitize_html(self.body),
            "seo_title": self.seo_title,
            "seo_description": self.seo_description,
        }


def http_url(value: str) -> str:
    raw = (value or "").strip()
    parsed = urlparse(raw)
    if parsed.scheme in ("http", "https") and parsed.netloc:
        return raw
    return ""


class SiteSettings(models.Model):
    phone = models.CharField("Телефон", max_length=32, blank=True)
    email = models.EmailField(
        "Публичная почта",
        blank=True,
        help_text="Показывается в подвале, только если заполнена.",
    )
    order_email = models.EmailField(
        "Почта для заявок",
        blank=True,
        help_text="Письма о заявках, звонках и обратной связи. Если пусто — адрес из окружения.",
    )
    whatsapp_url = models.URLField("WhatsApp", blank=True)
    telegram_url = models.URLField("Telegram", blank=True)
    metrika_id = models.CharField("ID Яндекс.Метрики", max_length=20, blank=True)
    metrika_enabled = models.BooleanField("Включить Метрику", default=False)

    class Meta:
        verbose_name = "Настройки сайта"
        verbose_name_plural = "Настройки сайта"

    def __str__(self) -> str:
        return "Настройки сайта"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls) -> SiteSettings:
        row, _ = cls.objects.get_or_create(pk=1)
        return row

    def public(self) -> dict:
        metrika = self.metrika_id.strip()
        enabled = bool(self.metrika_enabled and metrika.isdigit())
        return {
            "phone": self.phone.strip(),
            "email": self.email.strip(),
            "whatsapp_url": http_url(self.whatsapp_url),
            "telegram_url": http_url(self.telegram_url),
            "metrika_id": metrika if enabled else "",
            "metrika_enabled": enabled,
        }


def staff_inbox() -> str:
    row = SiteSettings.objects.filter(pk=1).first()
    email = (row.order_email or "").strip() if row else ""
    return email or settings.STAFF_ORDER_EMAIL
