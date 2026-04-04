from rest_framework import mixins, status, viewsets
from rest_framework.response import Response

from common.utils.tenant import require_organization

from .models import Booking, Client
from .serializers import (
    BookingCreateSerializer,
    BookingSerializer,
    ClientSerializer,
)


class ClientViewSet(viewsets.ModelViewSet):
    serializer_class = ClientSerializer

    def get_queryset(self):
        org = require_organization(self.request)
        return Client.objects.filter(organization=org).order_by("-created_at")

    def perform_create(self, serializer):
        org = require_organization(self.request)
        serializer.save(organization=org)


class BookingViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    def get_queryset(self):
        org = require_organization(self.request)
        return (
            Booking.objects.filter(organization=org)
            .select_related("service", "client")
            .order_by("-starts_at")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return BookingCreateSerializer
        return BookingSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = serializer.save()
        out = BookingSerializer(booking, context={"request": request})
        return Response(out.data, status=status.HTTP_201_CREATED)

