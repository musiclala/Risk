from django.contrib import admin

from apps.catalog.models import Category, Offer, Product, ProductImage, ProductProperty, SyncRun


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "is_visible", "skip_sync", "parent", "synced_at")
    list_filter = ("is_visible", "skip_sync")
    search_fields = ("name", "guid", "slug")
    raw_id_fields = ("parent",)


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


class OfferInline(admin.TabularInline):
    model = Offer
    extra = 0


class ProductPropertyInline(admin.TabularInline):
    model = ProductProperty
    extra = 0


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "vendor_code", "manufacturer", "is_active", "synced_at")
    list_filter = ("is_active", "manufacturer")
    search_fields = ("name", "vendor_code", "guid", "barcode")
    filter_horizontal = ("categories",)
    inlines = [ProductImageInline, OfferInline, ProductPropertyInline]


@admin.register(SyncRun)
class SyncRunAdmin(admin.ModelAdmin):
    list_display = (
        "started_at",
        "status",
        "categories_ok",
        "categories_failed",
        "products_upserted",
    )
    readonly_fields = (
        "started_at",
        "finished_at",
        "status",
        "categories_ok",
        "categories_failed",
        "products_upserted",
        "log",
    )

    def has_add_permission(self, request):
        return False
