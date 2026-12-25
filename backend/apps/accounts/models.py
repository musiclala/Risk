from __future__ import annotations

from django.contrib.auth.models import User
from django.db import models


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    full_name = models.CharField("ФИО", max_length=150, blank=True)
    phone = models.CharField("Телефон", max_length=32, blank=True)
    company = models.CharField("Компания", max_length=200, blank=True)
    inn = models.CharField("ИНН", max_length=12, blank=True)
    position = models.CharField("Должность", max_length=120, blank=True)
    email_confirmed = models.BooleanField("Email подтверждён", default=False)
    pdn_consent_at = models.DateTimeField("Согласие на ПДн", null=True, blank=True)

    class Meta:
        verbose_name = "Профиль"
        verbose_name_plural = "Профили"

    def __str__(self) -> str:
        return self.full_name or self.user.email


class Address(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="addresses")
    title = models.CharField("Название", max_length=80, blank=True)
    city = models.CharField("Город", max_length=80)
    line = models.CharField("Адрес", max_length=250)
    postal_code = models.CharField("Индекс", max_length=16, blank=True)
    is_default = models.BooleanField("Основной", default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Адрес"
        verbose_name_plural = "Адреса"
        ordering = ["-is_default", "-id"]

    def __str__(self) -> str:
        return f"{self.city}, {self.line}"


class RefreshSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="refresh_sessions")
    jti = models.CharField(max_length=64, unique=True, db_index=True)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Сессия обновления"
        verbose_name_plural = "Сессии обновления"

    def __str__(self) -> str:
        return self.jti
