from __future__ import annotations

from django.contrib.auth.models import User
from django.db import models

from apps.catalog.models import Product


class Cart(models.Model):
    token = models.CharField(max_length=64, unique=True)
    user = models.OneToOneField(
        User,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="cart",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Корзина"
        verbose_name_plural = "Корзины"

    def __str__(self) -> str:
        return self.user.email if self.user_id else self.token[:8]


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField("Количество", default=1)

    class Meta:
        verbose_name = "Позиция корзины"
        verbose_name_plural = "Позиции корзины"
        constraints = [
            models.UniqueConstraint(fields=["cart", "product"], name="unique_cart_product"),
        ]

    def __str__(self) -> str:
        return f"{self.product_id} × {self.quantity}"


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "Новая"
        IN_PROGRESS = "in_progress", "В работе"
        CLOSED = "closed", "Закрыта"

    number = models.CharField("Номер", max_length=20, unique=True)
    user = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="orders",
    )
    status = models.CharField(
        "Статус",
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
    )
    full_name = models.CharField("ФИО", max_length=150)
    phone = models.CharField("Телефон", max_length=32)
    email = models.EmailField("Email")
    company = models.CharField("Компания", max_length=200, blank=True)
    address = models.CharField("Адрес", max_length=250, blank=True)
    comment = models.TextField("Комментарий", blank=True)
    idempotency_key = models.CharField(max_length=64, unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Заявка"
        verbose_name_plural = "Заявки"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.number


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, null=True, blank=True, on_delete=models.SET_NULL)
    name = models.CharField("Название", max_length=500)
    vendor_code = models.CharField("Артикул", max_length=120, blank=True)
    slug = models.CharField("Slug", max_length=180, blank=True)
    quantity = models.PositiveIntegerField("Количество")

    class Meta:
        verbose_name = "Позиция заявки"
        verbose_name_plural = "Позиции заявки"

    def __str__(self) -> str:
        return f"{self.name} × {self.quantity}"


class FeedbackMessage(models.Model):
    name = models.CharField("Имя", max_length=150)
    email = models.EmailField("Email")
    phone = models.CharField("Телефон", max_length=32, blank=True)
    message = models.TextField("Сообщение")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Обратная связь"
        verbose_name_plural = "Обратная связь"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.name} — {self.email}"


class CallbackRequest(models.Model):
    name = models.CharField("Имя", max_length=150)
    phone = models.CharField("Телефон", max_length=32)
    comment = models.TextField("Комментарий", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Заказ звонка"
        verbose_name_plural = "Заказы звонка"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.name} — {self.phone}"
