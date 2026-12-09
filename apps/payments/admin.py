from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Payments are written only by our backend. The admin can look, not change."""
    list_display = ("id", "order", "method", "amount", "status", "razorpay_payment_id", "paid_at", "created_at")
    list_filter = ("status", "method")
    search_fields = ("order__order_number", "razorpay_order_id", "razorpay_payment_id")
    date_hierarchy = "created_at"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
