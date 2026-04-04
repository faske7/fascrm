from django.contrib.auth import get_user_model
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from .models import Organization, OrganizationMembership
from .serializers import OrganizationMembershipSerializer, OrganizationSerializer


class OrganizationViewSet(
    mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet
):
    serializer_class = OrganizationSerializer

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return Organization.objects.none()
        return (
            Organization.objects.filter(organizationmembership__user=user)
            .distinct()
            .order_by("-created_at")
        )

    def perform_create(self, serializer):
        org = serializer.save()
        OrganizationMembership.objects.get_or_create(
            organization=org,
            user=self.request.user,
            defaults={"role": OrganizationMembership.Role.OWNER},
        )

    def _require_org_admin(self, org: Organization):
        membership = OrganizationMembership.objects.filter(
            organization=org, user=self.request.user
        ).first()
        if not membership:
            raise PermissionDenied("Not a member of this organization.")
        if membership.role not in {
            OrganizationMembership.Role.OWNER,
            OrganizationMembership.Role.ADMIN,
        }:
            raise PermissionDenied("Requires admin role in this organization.")
        return membership

    @action(detail=True, methods=["GET", "POST"], url_path="members")
    def members(self, request, pk=None):
        org = self.get_object()
        self._require_org_admin(org)

        if request.method == "GET":
            memberships = (
                OrganizationMembership.objects.filter(organization=org)
                .select_related("user")
                .order_by("created_at")
            )
            return Response(OrganizationMembershipSerializer(memberships, many=True).data)

        data = request.data or {}
        identifier = str(data.get("username") or data.get("email") or "").strip()
        if not identifier:
            raise ValidationError("username or email is required")

        role = str(data.get("role") or OrganizationMembership.Role.MEMBER).strip()
        allowed_roles = {r for r, _ in OrganizationMembership.Role.choices}
        if role not in allowed_roles:
            raise ValidationError(f"Invalid role '{role}'")

        User = get_user_model()
        user = User.objects.filter(username=identifier).first() or User.objects.filter(
            email=identifier
        ).first()
        if not user:
            raise ValidationError("User not found")

        membership, created = OrganizationMembership.objects.update_or_create(
            organization=org, user=user, defaults={"role": role}
        )
        payload = OrganizationMembershipSerializer(membership).data
        return Response(payload, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
