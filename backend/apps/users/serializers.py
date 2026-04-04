from django.contrib.auth import get_user_model
from rest_framework import serializers

from apps.organizations.models import Organization, OrganizationMembership
from apps.organizations.serializers import OrganizationSerializer


User = get_user_model()


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)

    organization_slug = serializers.SlugField()
    organization_name = serializers.CharField(required=False, allow_blank=True)

    def validate_email(self, value: str):
        email = value.strip().lower()
        if User.objects.filter(username=email).exists():
            raise serializers.ValidationError("User already exists")
        return email

    def validate_organization_slug(self, value: str):
        slug = value.strip().lower()
        if Organization.objects.filter(slug=slug).exists():
            raise serializers.ValidationError("Organization already exists")
        return slug

    def create(self, validated_data):
        email = validated_data["email"]
        password = validated_data["password"]
        first_name = (validated_data.get("first_name") or "").strip()
        last_name = (validated_data.get("last_name") or "").strip()

        org_slug = validated_data["organization_slug"]
        org_name = (validated_data.get("organization_name") or "").strip() or org_slug

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
        )

        org = Organization.objects.create(name=org_name, slug=org_slug)
        OrganizationMembership.objects.create(
            organization=org, user=user, role=OrganizationMembership.Role.OWNER
        )

        return {
            "user": {"id": user.id, "username": user.username, "email": user.email},
            "organization": OrganizationSerializer(org).data,
        }

