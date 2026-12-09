from django.db import models
from django.db.models import F, Q

from apps.common.models import TimeStampedModel


class Category(TimeStampedModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=110, unique=True)    # used in URLs, e.g. /plants/?cat=low-light
    description = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "categories"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Plant(TimeStampedModel):
    class Light(models.TextChoices):
        LOW = "LOW", "Low"
        MEDIUM = "MEDIUM", "Medium"
        BRIGHT = "BRIGHT", "Bright"

    class Water(models.TextChoices):
        LOW = "LOW", "Low"
        MODERATE = "MODERATE", "Moderate"
        HIGH = "HIGH", "High"

    # PROTECT: a category that still has plants cannot be deleted by accident
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="plants")
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True)
    description = models.TextField()
    care_instructions = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)          # money is always Decimal, never float
    sale_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    light_need = models.CharField(max_length=10, choices=Light.choices, default=Light.MEDIUM)
    water_need = models.CharField(max_length=10, choices=Water.choices, default=Water.MODERATE)
    pet_safe = models.BooleanField(default=False)
    size_label = models.CharField(max_length=50, blank=True)              # e.g. "Medium, 45 cm"
    stock_quantity = models.PositiveIntegerField(default=0)               # unsigned: the database refuses negatives
    is_active = models.BooleanField(default=True)                         # hide a plant without deleting it

    class Meta:
        ordering = ["name"]
        indexes = [
            models.Index(fields=["category", "is_active"], name="plant_cat_active_idx"),
            models.Index(fields=["is_active", "price"], name="plant_active_price_idx"),
            models.Index(fields=["name"], name="plant_name_idx"),
        ]
        constraints = [
            models.CheckConstraint(condition=Q(price__gte=0), name="plant_price_not_negative"),
            models.CheckConstraint(
                condition=Q(sale_price__isnull=True) | (Q(sale_price__gte=0) & Q(sale_price__lt=F("price"))),
                name="plant_sale_below_price"),
        ]

    @property
    def current_price(self):
        return self.sale_price if self.sale_price is not None else self.price

    @property
    def in_stock(self):
        return self.stock_quantity > 0

    def __str__(self):
        return self.name


class PlantImage(TimeStampedModel):
    plant = models.ForeignKey(Plant, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="plants/%Y/%m/")
    alt_text = models.CharField(max_length=150, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        indexes = [models.Index(fields=["plant", "is_primary"], name="img_plant_primary_idx")]

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_primary:   # only one primary image per plant (enforced here because MySQL can't)
            PlantImage.objects.filter(plant=self.plant).exclude(pk=self.pk).update(is_primary=False)

    def __str__(self):
        return f"Image of {self.plant.name}"
