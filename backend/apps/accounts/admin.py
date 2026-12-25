from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.contrib.auth.models import User

from apps.accounts.models import Address, Profile, RefreshSession


class ProfileInline(admin.StackedInline):
    model = Profile
    extra = 0


class AddressInline(admin.TabularInline):
    model = Address
    extra = 0


admin.site.unregister(User)


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    inlines = [ProfileInline, AddressInline]


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "full_name", "phone", "company", "email_confirmed")
    search_fields = ("full_name", "phone", "company", "inn", "user__email")


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ("user", "city", "line", "is_default")
    search_fields = ("city", "line", "user__email")


@admin.register(RefreshSession)
class RefreshSessionAdmin(admin.ModelAdmin):
    list_display = ("user", "jti", "expires_at", "revoked_at")
    readonly_fields = ("user", "jti", "expires_at", "revoked_at", "created_at")

    def has_add_permission(self, request):
        return False
