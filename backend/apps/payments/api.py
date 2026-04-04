from rest_framework import viewsets

from common.utils.tenant import require_organization

from .models import Payment
from .serializers import PaymentSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer

    def get_queryset(self):
        org = require_organization(self.request)
        return Payment.objects.filter(organization=org).order_by("-created_at")

    def perform_create(self, serializer):
        org = require_organization(self.request)
        serializer.save(organization=org)

