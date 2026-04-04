from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("organization", "amount", "currency", "status", "provider", "created_at")
    list_filter = ("status", "provider", "currency")

