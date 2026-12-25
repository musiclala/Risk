from django.contrib import admin
from django.shortcuts import redirect

from apps.cms.models import Page, SiteSettings


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "updated_at")
    search_fields = ("title", "slug", "body")
    readonly_fields = ("updated_at",)

    def get_readonly_fields(self, request, obj=None):
        if obj:
            return ("slug", "updated_at")
        return ("updated_at",)


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    fields = ("phone", "email", "order_email", "whatsapp_url", "telegram_url", "metrika_id", "metrika_enabled")

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        row = SiteSettings.load()
        return redirect(f"../sitesettings/{row.pk}/change/")
