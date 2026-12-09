from django.contrib import admin

from .models import Category, Plant, PlantImage


class PlantImageInline(admin.TabularInline):
    model = PlantImage
    extra = 1


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active")
    list_editable = ("is_active",)
    prepopulated_fields = {"slug": ("name",)}     # slug fills itself while you type the name
    search_fields = ("name",)


@admin.register(Plant)
class PlantAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "sale_price", "stock_quantity", "pet_safe", "is_active")
    list_editable = ("price", "sale_price", "stock_quantity", "is_active")   # edit stock straight from the list
    list_filter = ("category", "light_need", "water_need", "pet_safe", "is_active")
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [PlantImageInline]
    list_per_page = 25
