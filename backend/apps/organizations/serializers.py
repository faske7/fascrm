from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Organization, OrganizationMembership


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ["id", "name", "slug", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


User = get_user_model()


class OrganizationMembershipSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()

    class Meta:
        model = OrganizationMembership
        fields = ["id", "user", "role", "created_at"]
        read_only_fields = ["id", "created_at", "user"]

    def get_user(self, obj):
        user = obj.user
        return {"id": user.id, "username": user.username, "email": user.email}
