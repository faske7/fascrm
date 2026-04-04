from django.db import models

from apps.bookings.models import Booking
from apps.organizations.models import Organization


class Payment(models.Model):
    class Provider(models.TextChoices):
        MANUAL = "manual"
        ROBOKASSA = "robokassa"

    class Status(models.TextChoices):
        PENDING = "pending"
        SUCCEEDED = "succeeded"
        FAILED = "failed"
        CANCELED = "canceled"

    id = models.BigAutoField(primary_key=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    booking = models.ForeignKey(Booking, on_delete=models.SET_NULL, null=True, blank=True)

    provider = models.CharField(max_length=16, choices=Provider.choices, default=Provider.MANUAL)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)

    amount = models.PositiveIntegerField()
    currency = models.CharField(max_length=8, default="RUB")
    external_id = models.CharField(max_length=128, null=True, blank=True, unique=True)
    metadata = models.JSONField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["organization", "created_at"]),
            models.Index(fields=["organization", "status"]),
        ]

