import secrets

from django.conf import settings
from django.db import models
from django.db.models import F, Q
from django.utils import timezone

from apps.accounts.models import phone_validator, pincode_validator
from apps.common.models import TimeStampedModel


def generate_order_number():
    """Example: SN261208A1B2C3 (SN + date + 6 random hex characters)."""
    return "SN" + timezone.localdate().strftime("%y%m%d") + secrets.token_hex(3).upper()


class Order(TimeStampedModel):
    class PaymentMethod(models.TextChoices):
        ONLINE = "ONLINE", "Online (Razorpay)"
        COD = "COD", "Cash on delivery"

    class PaymentStatus(models.TextChoices):
        PENDING = "PENDING", "Pending"
        PAID = "PAID", "Paid"
        FAILED = "FAILED", "Failed"
        REFUNDED = "REFUNDED", "Refunded"

    class Status(models.TextChoices):
        PLACED = "PLACED", "Order placed"
        CONFIRMED = "CONFIRMED", "Confirmed"
        PACKED = "PACKED", "Packed"
        SHIPPED = "SHIPPED", "Shipped"
        OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY", "Out for delivery"
        DELIVERED = "DELIVERED", "Delivered"
        CANCELLED = "CANCELLED", "Cancelled"

    order_number = models.CharField(max_length=20, unique=True, editable=False)
    # PROTECT: a customer with orders cannot be deleted (keeps accounting records safe)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="orders")

    # Address SNAPSHOT: copied at checkout so editing a saved address never changes an old order
    ship_name = models.CharField(max_length=150)
    ship_phone = models.CharField(max_length=10, validators=[phone_validator])
    ship_line1 = models.CharField(max_length=255)
    ship_line2 = models.CharField(max_length=255, blank=True)
    ship_city = models.CharField(max_length=100)
    ship_state = models.CharField(max_length=100)
    ship_pincode = models.CharField(max_length=6, validators=[pincode_validator])

    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_charge = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2)

    payment_method = models.CharField(max_length=10, choices=PaymentMethod.choices)
    payment_status = models.CharField(max_length=10, choices=PaymentStatus.choices, default=PaymentStatus.PENDING)
    order_status = models.CharField(max_length=20, choices=Status.choices, default=Status.PLACED)
    expected_delivery_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"], name="order_user_created_idx"),     # "my orders" page
            models.Index(fields=["order_status", "created_at"], name="order_status_created_idx"),  # admin filters
            models.Index(fields=["payment_status"], name="order_paystatus_idx"),
        ]
        constraints = [
            models.CheckConstraint(condition=Q(subtotal__gte=0) & Q(delivery_charge__gte=0), name="order_amounts_not_negative"),
            models.CheckConstraint(condition=Q(total=F("subtotal") + F("delivery_charge")), name="order_total_matches"),
        ]

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = generate_order_number()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.order_number


class OrderItem(TimeStampedModel):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    plant = models.ForeignKey("plants.Plant", on_delete=models.PROTECT, related_name="order_items")
    plant_name = models.CharField(max_length=150)                          # snapshot of the name at purchase time
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)      # snapshot of the price at purchase time
    quantity = models.PositiveIntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["order", "plant"], name="uniq_order_plant"),
            models.CheckConstraint(condition=Q(quantity__gte=1), name="orderitem_qty_min_1"),
            models.CheckConstraint(condition=Q(unit_price__gte=0), name="orderitem_price_not_negative"),
        ]

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.quantity} x {self.plant_name}"


class OrderStatusHistory(TimeStampedModel):
    """One row per status change. This table is the customer's tracking timeline."""
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="status_history")
    status = models.CharField(max_length=20, choices=Order.Status.choices)
    note = models.CharField(max_length=255, blank=True)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                                   on_delete=models.SET_NULL, related_name="+")

    class Meta:
        verbose_name_plural = "order status history"
        ordering = ["created_at", "id"]
        indexes = [models.Index(fields=["order", "created_at"], name="osh_order_created_idx")]

    def __str__(self):
        return f"{self.order} - {self.status}"
