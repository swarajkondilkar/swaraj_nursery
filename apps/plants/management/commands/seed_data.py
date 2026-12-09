"""
Fills the database with starter data: categories, 12 plants,
delivery settings and holidays. Safe to run many times (it updates, never duplicates).

Run:  python manage.py seed_data
"""
import datetime

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils.text import slugify

from apps.deliveries.models import DeliverySetting, Holiday
from apps.plants.models import Category, Plant

CATEGORIES = [
    ("Air Purifying", "Fresher air for bedrooms and studies"),
    ("Low Light", "Thrive in dim corners and offices"),
    ("Succulents", "Sun lovers that need little water"),
    ("Flowering", "Blooms that brighten any room"),
    ("Hanging", "Trailing plants for shelves and baskets"),
]

# name, category, price, sale_price, light, water, pet_safe, size, stock, description, care
PLANTS = [
    ("Snake Plant", "Air Purifying", "499", "399", "LOW", "LOW", False, "Medium, 45 cm", 25,
     "A tough, upright plant with sword-shaped leaves that tolerates missed waterings and dim corners.",
     "Water every 2 to 3 weeks and let the soil dry fully in between. Keep away from direct afternoon sun."),
    ("Golden Pothos (Money Plant)", "Hanging", "299", None, "MEDIUM", "MODERATE", False, "Small, 30 cm", 40,
     "Heart-shaped leaves with golden marbling that trail from shelves and hanging pots.",
     "Water when the top 3 cm of soil is dry. Bright indirect light keeps the golden pattern strong."),
    ("Peace Lily", "Flowering", "549", None, "LOW", "MODERATE", False, "Medium, 40 cm", 12,
     "Glossy dark leaves with elegant white blooms. It droops when thirsty, so it tells you when to water.",
     "Keep soil lightly moist, never soggy. Place in bright shade and remove faded flowers."),
    ("ZZ Plant", "Low Light", "699", "599", "LOW", "LOW", False, "Medium, 50 cm", 18,
     "Shiny, wax-like leaves on arching stems. One of the most resilient indoor plants.",
     "Water once the soil is completely dry, usually every 2 to 3 weeks."),
    ("Aloe Vera", "Succulents", "249", None, "BRIGHT", "LOW", False, "Small, 25 cm", 50,
     "A sun-loving succulent whose gel soothes minor skin irritation.",
     "Give 4 or more hours of bright light. Water deeply but rarely. Use gritty, fast-draining soil."),
    ("Jade Plant", "Succulents", "349", None, "BRIGHT", "LOW", False, "Small, 28 cm", 0,
     "Thick, rounded leaves on woody stems that look like a tiny tree.",
     "Bright light and sparing water. Let the soil dry fully, and water less in winter."),
    ("Spider Plant", "Hanging", "329", "279", "MEDIUM", "MODERATE", True, "Small, 30 cm", 30,
     "Arching green-and-cream leaves with little baby plants on long stems. Safe for cats and dogs.",
     "Bright indirect light, water when the top soil dries. Use filtered water if tips turn brown."),
    ("Areca Palm", "Air Purifying", "899", "749", "BRIGHT", "MODERATE", True, "Large, 80 cm", 9,
     "Feathery golden-green fronds that bring a tropical feel to living rooms. Pet safe.",
     "Bright indirect light, evenly moist soil, and a quarter turn every week."),
    ("Rubber Plant", "Low Light", "799", None, "MEDIUM", "MODERATE", False, "Large, 70 cm", 14,
     "Large, deep green glossy leaves that make a bold statement in a corner.",
     "Water when the top 4 cm of soil is dry. Wipe the leaves to keep them shiny."),
    ("Boston Fern", "Hanging", "449", None, "MEDIUM", "HIGH", True, "Medium, 40 cm", 20,
     "Lush, arching fronds that look wonderful in a hanging basket. Loves humidity and is pet safe.",
     "Keep the soil consistently moist and mist often. Avoid heaters and strong sun."),
    ("Calathea Orbifolia", "Low Light", "649", None, "LOW", "HIGH", True, "Medium, 40 cm", 7,
     "Broad, silver-striped leaves that gently fold at night. Pet safe.",
     "Use filtered water, keep soil damp and humidity high. Keep out of direct sun."),
    ("Echeveria", "Succulents", "199", None, "BRIGHT", "LOW", True, "Mini, 12 cm", 60,
     "A soft blue-green rosette that looks like a living flower. Perfect for desks and sunny windowsills.",
     "Full sun to bright light, water only when soil is bone dry. Never let water sit in the rosette."),
]

# Owner: edit or add holidays in the admin. Dates here are only a starting point.
HOLIDAYS = [
    ("2026-12-25", "Christmas"), ("2027-01-01", "New Year's Day"), ("2027-01-26", "Republic Day"),
    ("2027-08-15", "Independence Day"), ("2027-10-02", "Gandhi Jayanti"),
]


class Command(BaseCommand):
    help = "Load starter categories, plants, delivery settings and holidays."

    @transaction.atomic
    def handle(self, *args, **options):
        cats = {}
        for name, blurb in CATEGORIES:
            cats[name], _ = Category.objects.update_or_create(
                slug=slugify(name), defaults={"name": name, "description": blurb, "is_active": True})

        for name, cat, price, sale, light, water, pet, size, stock, desc, care in PLANTS:
            Plant.objects.update_or_create(slug=slugify(name), defaults={
                "category": cats[cat], "name": name, "price": price, "sale_price": sale,
                "light_need": light, "water_need": water, "pet_safe": pet, "size_label": size,
                "stock_quantity": stock, "description": desc, "care_instructions": care, "is_active": True})

        DeliverySetting.load()
        for day, name in HOLIDAYS:
            Holiday.objects.update_or_create(date=datetime.date.fromisoformat(day), defaults={"name": name, "is_active": True})

        self.stdout.write(self.style.SUCCESS(
            f"Done: {Category.objects.count()} categories, {Plant.objects.count()} plants, {Holiday.objects.count()} holidays."))
