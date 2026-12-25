from django.contrib import admin

from apps.orders.models import CallbackRequest, Cart, CartItem, FeedbackMessage, Order, OrderItem


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "created_at")
    inlines = [CartItemInline]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "name", "vendor_code", "slug", "quantity")
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("number", "status", "full_name", "email", "phone", "created_at")
    list_filter = ("status",)
    search_fields = ("number", "email", "phone", "full_name", "company")
    readonly_fields = (
        "number",
        "user",
        "full_name",
        "phone",
        "email",
        "company",
        "address",
        "comment",
        "idempotency_key",
        "created_at",
    )
    inlines = [OrderItemInline]


@admin.register(FeedbackMessage)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone", "created_at")
    search_fields = ("name", "email", "message")
    readonly_fields = ("name", "email", "phone", "message", "created_at")

    def has_add_permission(self, request):
        return False


@admin.register(CallbackRequest)
class CallbackAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "created_at")
    search_fields = ("name", "phone", "comment")
    readonly_fields = ("name", "phone", "comment", "created_at")

    def has_add_permission(self, request):
        return False
