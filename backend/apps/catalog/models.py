from __future__ import annotations

from decimal import Decimal, InvalidOperation
from uuid import UUID

from django.db import models
from django.utils.text import slugify

ZERO_GUID = UUID("00000000-0000-0000-0000-000000000000")


def unique_slug(name: str, guid: UUID, exists) -> str:
    base = slugify(name, allow_unicode=True) or "item"
    slug = base
    suffix = str(guid).split("-")[0]
    n = 0
    while exists(slug):
        n += 1
        slug = f"{base}-{suffix}" if n == 1 else f"{base}-{suffix}-{n}"
    return slug[:180]


class Category(models.Model):
    guid = models.UUIDField("GUID 1С", unique=True, db_index=True)
    name = models.CharField("Название", max_length=255)
    slug = models.SlugField("Slug", max_length=180, unique=True, allow_unicode=True)
    parent = models.ForeignKey(
        "self",
        verbose_name="Родитель",
        null=True,
        blank=True,
        related_name="children",
        on_delete=models.SET_NULL,
    )
    is_visible = models.BooleanField("Видна на сайте", default=True)
    skip_sync = models.BooleanField("Не выгружать товары", default=False)
    synced_at = models.DateTimeField("Синхронизирована", null=True, blank=True)

    class Meta:
        verbose_name = "Категория"
        verbose_name_plural = "Категории"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Product(models.Model):
    guid = models.UUIDField("GUID 1С", unique=True, db_index=True)
    name = models.CharField("Название", max_length=500)
    slug = models.SlugField("Slug", max_length=180, unique=True, allow_unicode=True)
    vendor_code = models.CharField("Артикул", max_length=120, blank=True, db_index=True)
    barcode = models.CharField("Штрихкод", max_length=64, blank=True)
    description = models.TextField("Описание", blank=True)
    unit_code = models.CharField("Единица", max_length=32, blank=True)
    manufacturer = models.CharField("Производитель", max_length=255, blank=True, db_index=True)
    weight = models.DecimalField("Вес", max_digits=12, decimal_places=3, default=Decimal("0"))
    width = models.DecimalField("Ширина", max_digits=12, decimal_places=3, default=Decimal("0"))
    length = models.DecimalField("Длина", max_digits=12, decimal_places=3, default=Decimal("0"))
    height = models.DecimalField("Высота", max_digits=12, decimal_places=3, default=Decimal("0"))
    categories = models.ManyToManyField(Category, related_name="products", blank=True)
    is_active = models.BooleanField("Активен", default=True)
    synced_at = models.DateTimeField("Синхронизирован", null=True, blank=True)
    search_text = models.TextField("Поиск", blank=True, default="", editable=False)

    class Meta:
        verbose_name = "Товар"
        verbose_name_plural = "Товары"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs):
        from apps.catalog.search import build_search_text

        self.search_text = build_search_text(
            self.name,
            self.vendor_code,
            self.barcode,
            self.manufacturer,
        )
        update_fields = kwargs.get("update_fields")
        if update_fields is not None and "search_text" not in update_fields:
            kwargs["update_fields"] = [*update_fields, "search_text"]
        super().save(*args, **kwargs)


class ProductImage(models.Model):
    product = models.ForeignKey(Product, related_name="images", on_delete=models.CASCADE)
    file = models.ImageField("Файл", upload_to="products/%Y/%m/")
    checksum = models.CharField("SHA-256", max_length=64, db_index=True)
    is_primary = models.BooleanField("Основное", default=True)

    class Meta:
        verbose_name = "Изображение"
        verbose_name_plural = "Изображения"
        unique_together = [("product", "checksum")]


class ProductProperty(models.Model):
    product = models.ForeignKey(Product, related_name="properties", on_delete=models.CASCADE)
    property_guid = models.UUIDField("GUID свойства", null=True, blank=True)
    name = models.CharField("Имя", max_length=255, blank=True)
    value = models.CharField("Значение", max_length=500)

    class Meta:
        verbose_name = "Свойство"
        verbose_name_plural = "Свойства"


class Offer(models.Model):
    class Source(models.TextChoices):
        OWN = "own", "Свой склад"
        PARTNER = "partner", "Партнёр"

    product = models.ForeignKey(Product, related_name="offers", on_delete=models.CASCADE)
    source = models.CharField("Источник", max_length=16, choices=Source.choices, default=Source.OWN)
    price = models.DecimalField("Цена", max_digits=12, decimal_places=2, null=True, blank=True)
    quantity = models.DecimalField("Остаток", max_digits=12, decimal_places=3, default=Decimal("0"))
    unit = models.CharField("Единица", max_length=32, blank=True)
    partner_name = models.CharField("Партнёр", max_length=255, blank=True)

    class Meta:
        verbose_name = "Предложение"
        verbose_name_plural = "Предложения"
        unique_together = [("product", "source", "partner_name")]


class SyncRun(models.Model):
    class Status(models.TextChoices):
        RUNNING = "running", "Идёт"
        OK = "ok", "Успех"
        PARTIAL = "partial", "Частично"
        FAILED = "failed", "Ошибка"

    started_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.RUNNING)
    categories_ok = models.PositiveIntegerField(default=0)
    categories_failed = models.PositiveIntegerField(default=0)
    products_upserted = models.PositiveIntegerField(default=0)
    log = models.TextField(blank=True)

    class Meta:
        verbose_name = "Прогон синка"
        verbose_name_plural = "Прогоны синка"
        ordering = ["-started_at"]

    def __str__(self) -> str:
        return f"{self.started_at:%Y-%m-%d %H:%M} {self.status}"


def parse_decimal(value: object) -> Decimal:
    if value in (None, "", "null"):
        return Decimal("0")
    try:
        return Decimal(str(value).replace(",", ".").strip() or "0")
    except (InvalidOperation, ValueError):
        return Decimal("0")
