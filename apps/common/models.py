from django.db import models


class TimeStampedModel(models.Model):
    """Abstract base: adds created_at and updated_at to every model that inherits it.
    'Abstract' means it has no table of its own; its fields are copied into the child tables."""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
