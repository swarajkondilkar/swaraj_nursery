from django.contrib import admin

from .models import Delivery, DeliverySetting, Holiday


@admin.register(Holiday)
class HolidayAdmin(admin.ModelAdmin):
    list_display = ("date", "name", "is_active")
    list_editable = ("is_active",)
    date_hierarchy = "date"


@admin.register(DeliverySetting)
class DeliverySettingAdmin(admin.ModelAdmin):
    list_display = ("__str__", "processing_days", "transit_days", "order_cutoff_time", "weekly_off_day", "delivery_charge", "free_delivery_above")

    def has_add_permission(self, request):
        return not DeliverySetting.objects.exists()     # only one settings row allowed

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Delivery)
class DeliveryAdmin(admin.ModelAdmin):
    list_display = ("order", "courier_name", "tracking_number", "expected_date", "shipped_at", "delivered_at")
    search_fields = ("order__order_number", "tracking_number", "courier_name")
