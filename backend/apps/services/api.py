from rest_framework import viewsets

from common.utils.tenant import require_organization

from .models import Service
from .serializers import ServiceSerializer


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer

    def get_queryset(self):
        org = require_organization(self.request)
        return Service.objects.filter(organization=org).order_by("-created_at")

    def perform_create(self, serializer):
        org = require_organization(self.request)
        serializer.save(organization=org)

