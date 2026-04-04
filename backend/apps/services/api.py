from rest_framework import mixins, viewsets
from rest_framework.permissions import AllowAny

from common.utils.tenant import require_membership, require_organization

from .models import Service
from .serializers import ServiceSerializer


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer

    def get_queryset(self):
        membership = require_membership(self.request)
        org = membership.organization
        return Service.objects.filter(organization=org).order_by("-created_at")

    def perform_create(self, serializer):
        membership = require_membership(self.request, roles={"owner", "admin"})
        serializer.save(organization=membership.organization)

    def perform_update(self, serializer):
        membership = require_membership(self.request, roles={"owner", "admin"})
        serializer.save(organization=membership.organization)

    def perform_destroy(self, instance):
        require_membership(self.request, roles={"owner", "admin"})
        return super().perform_destroy(instance)


class PublicServiceViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    permission_classes = [AllowAny]
    serializer_class = ServiceSerializer

    def get_queryset(self):
        org = require_organization(self.request)
        return Service.objects.filter(organization=org).order_by("name")
