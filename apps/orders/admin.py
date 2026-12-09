from django.contrib import admin

from .models import Order, OrderItem, OrderStatusHistory


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = ("plant", "plant_name", "unit_price", "quantity")   # an order's items must not be edited

    def has_add_permission(self, request, obj=None):
        return False


class StatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    readonly_fields = ("created_at",)
    fields = ("status", "note", "changed_by", "created_at")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "user", "total", "payment_method", "payment_status", "order_status", "expected_delivery_date", "created_at")
    list_filter = ("order_status", "payment_status", "payment_method")
    search_fields = ("order_number", "user__email", "ship_name", "ship_phone")
    date_hierarchy = "created_at"
    readonly_fields = ("order_number", "user", "subtotal", "delivery_charge", "total", "payment_method", "created_at", "updated_at")
    inlines = [OrderItemInline, StatusHistoryInline]

    def save_formset(self, request, form, formset, change):
        # Record who made each status change
        for obj in formset.save(commit=False):
            if isinstance(obj, OrderStatusHistory) and obj.changed_by_id is None:
                obj.changed_by = request.user
            obj.save()
        formset.save_m2m()
        for obj in formset.deleted_objects:
            obj.delete()
