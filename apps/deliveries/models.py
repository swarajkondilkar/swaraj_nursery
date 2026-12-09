import datetime

from django.db import models

from apps.common.models import TimeStampedModel


class Holiday(TimeStampedModel):
    """A date with no deliveries (Sundays are handled by DeliverySetting, not stored here)."""
    date = models.DateField(unique=True)
    name = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["date"]

    def __str__(self):
        return f"{self.date} {self.name}"


class DeliverySetting(TimeStampedModel):
    """Delivery rules. Only ONE row exists (always id=1), edited from the admin."""

    class Weekday(models.IntegerChoices):    # same numbers as Python's date.weekday()
        MONDAY = 0, "Monday"
        TUESDAY = 1, "Tuesday"
        WEDNESDAY = 2, "Wednesday"
        THURSDAY = 3, "Thursday"
        FRIDAY = 4, "Friday"
        SATURDAY = 5, "Saturday"
        SUNDAY = 6, "Sunday"

    processing_days = models.PositiveSmallIntegerField(default=1, help_text="Working days to pack the order")
    transit_days = models.PositiveSmallIntegerField(default=3, help_text="Working days for the courier")
    order_cutoff_time = models.TimeField(default=datetime.time(16, 0), help_text="Orders after this time count from the next day")
    weekly_off_day = models.PositiveSmallIntegerField(choices=Weekday.choices, default=Weekday.SUNDAY)
    delivery_charge = models.DecimalField(max_digits=8, decimal_places=2, default=79)
    free_delivery_above = models.DecimalField(max_digits=10, decimal_places=2, default=999)

    def save(self, *args, **kwargs):
        self.pk = 1                           # force the single-row rule
        existing = DeliverySetting.objects.filter(pk=1).first()
        if existing and self._state.adding:   # a "new" object replaces the one row, so keep its creation time
            self.created_at = existing.created_at
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return "Delivery settings"


class Delivery(TimeStampedModel):
    """Courier details for one order (the order's status itself lives on Order)."""
    order = models.OneToOneField("orders.Order", on_delete=models.CASCADE, related_name="delivery")
    courier_name = models.CharField(max_length=100, blank=True)
    tracking_number = models.CharField(max_length=100, blank=True)
    expected_date = models.DateField(null=True, blank=True)
    shipped_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    notes = models.CharField(max_length=255, blank=True)

    class Meta:
        verbose_name_plural = "deliveries"
        indexes = [models.Index(fields=["tracking_number"], name="delivery_tracking_idx")]

    def __str__(self):
        return f"Delivery for {self.order}"
