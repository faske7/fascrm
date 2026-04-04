from django.contrib import admin

from .models import Booking, Client


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ("name", "organization", "email", "phone", "created_at")
    search_fields = ("name", "email", "phone")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("service", "client", "organization", "starts_at", "status")
    list_filter = ("status",)

