from rest_framework import serializers

from apps.services.models import Service
from common.utils.tenant import require_membership, require_organization

from .models import Booking, Client


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = ["id", "name", "email", "phone", "notes", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class BookingSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source="service.name", read_only=True)
    client_name = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "service",
            "service_name",
            "client",
            "client_name",
            "starts_at",
            "ends_at",
            "status",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "service_name", "client_name"]


class BookingCreateSerializer(serializers.Serializer):
    service_id = serializers.IntegerField()
    client_id = serializers.IntegerField(required=False)
    client_name = serializers.CharField(required=False, allow_blank=False)
    client_email = serializers.EmailField(required=False, allow_blank=True)
    client_phone = serializers.CharField(required=False, allow_blank=True)

    starts_at = serializers.DateTimeField()
    ends_at = serializers.DateTimeField(required=False)
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        if not attrs.get("client_id") and not attrs.get("client_name"):
            raise serializers.ValidationError("client_id or client_name required")
        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        membership = require_membership(request)
        org = membership.organization

        try:
            service = Service.objects.get(id=validated_data["service_id"], organization=org)
        except Service.DoesNotExist as e:
            raise serializers.ValidationError({"service_id": "Service not found"}) from e

        client = None
        if validated_data.get("client_id"):
            try:
                client = Client.objects.get(id=validated_data["client_id"], organization=org)
            except Client.DoesNotExist as e:
                raise serializers.ValidationError({"client_id": "Client not found"}) from e
        else:
            client = Client.objects.create(
                organization=org,
                name=validated_data["client_name"],
                email=validated_data.get("client_email") or None,
                phone=validated_data.get("client_phone") or None,
            )

        starts_at = validated_data["starts_at"]
        ends_at = validated_data.get("ends_at")
        if ends_at is None:
            from datetime import timedelta

            ends_at = starts_at + timedelta(minutes=service.duration_minutes)
        if ends_at <= starts_at:
            raise serializers.ValidationError("ends_at must be after starts_at")

        booking = Booking.objects.create(
            organization=org,
            service=service,
            client=client,
            starts_at=starts_at,
            ends_at=ends_at,
            notes=(validated_data.get("notes") or "").strip() or None,
        )
        return booking


class PublicBookingCreateSerializer(serializers.Serializer):
    service_id = serializers.IntegerField()
    client_name = serializers.CharField(required=True, allow_blank=False)
    client_email = serializers.EmailField(required=False, allow_blank=True)
    client_phone = serializers.CharField(required=False, allow_blank=True)

    starts_at = serializers.DateTimeField()
    ends_at = serializers.DateTimeField(required=False)
    notes = serializers.CharField(required=False, allow_blank=True)

    def create(self, validated_data):
        request = self.context["request"]
        org = require_organization(request)

        try:
            service = Service.objects.get(id=validated_data["service_id"], organization=org)
        except Service.DoesNotExist as e:
            raise serializers.ValidationError({"service_id": "Service not found"}) from e

        client = Client.objects.create(
            organization=org,
            name=validated_data["client_name"],
            email=validated_data.get("client_email") or None,
            phone=validated_data.get("client_phone") or None,
        )

        starts_at = validated_data["starts_at"]
        ends_at = validated_data.get("ends_at")
        if ends_at is None:
            from datetime import timedelta

            ends_at = starts_at + timedelta(minutes=service.duration_minutes)
        if ends_at <= starts_at:
            raise serializers.ValidationError("ends_at must be after starts_at")

        return Booking.objects.create(
            organization=org,
            service=service,
            client=client,
            starts_at=starts_at,
            ends_at=ends_at,
            notes=(validated_data.get("notes") or "").strip() or None,
        )
