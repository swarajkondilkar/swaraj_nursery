from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.common.models import TimeStampedModel


class Cart(TimeStampedModel):
    # OneToOne = exactly one cart per user
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="cart")

    def __str__(self):
        return f"Cart of {self.user}"


class CartItem(TimeStampedModel):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    plant = models.ForeignKey("plants.Plant", on_delete=models.CASCADE, related_name="cart_items")
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["cart", "plant"], name="uniq_cart_plant"),   # same plant = one row
            models.CheckConstraint(condition=Q(quantity__gte=1), name="cartitem_qty_min_1"),
        ]

    @property
    def line_total(self):
        return self.plant.current_price * self.quantity

    def __str__(self):
        return f"{self.quantity} x {self.plant}"
