from django.db import models

from apps.organizations.models import Organization


class Service(models.Model):
    id = models.BigAutoField(primary_key=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    name = models.CharField(max_length=255)

    duration_minutes = models.PositiveIntegerField(default=60)
    price_amount = models.PositiveIntegerField(default=0)
    currency = models.CharField(max_length=8, default="RUB")

    class Meta:
        indexes = [
            models.Index(fields=["organization", "created_at"]),
            models.Index(fields=["organization", "name"]),
        ]

    def __str__(self) -> str:
        return self.name

