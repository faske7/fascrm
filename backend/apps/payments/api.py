from rest_framework import viewsets

from common.utils.tenant import require_membership

from .models import Payment
from .serializers import PaymentSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer

    def get_queryset(self):
        membership = require_membership(self.request)
        org = membership.organization
        return Payment.objects.filter(organization=org).order_by("-created_at")

    def perform_create(self, serializer):
        membership = require_membership(self.request, roles={"owner", "admin"})
        serializer.save(organization=membership.organization)

    def perform_update(self, serializer):
        membership = require_membership(self.request, roles={"owner", "admin"})
        serializer.save(organization=membership.organization)

    def perform_destroy(self, instance):
        require_membership(self.request, roles={"owner", "admin"})
        return super().perform_destroy(instance)
