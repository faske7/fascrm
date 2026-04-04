from rest_framework import mixins, status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from common.utils.tenant import require_membership

from .models import Booking, Client
from .serializers import (
    BookingCreateSerializer,
    BookingSerializer,
    ClientSerializer,
    PublicBookingCreateSerializer,
)


class ClientViewSet(viewsets.ModelViewSet):
    serializer_class = ClientSerializer

    def get_queryset(self):
        membership = require_membership(self.request)
        org = membership.organization
        return Client.objects.filter(organization=org).order_by("-created_at")

    def perform_create(self, serializer):
        membership = require_membership(self.request)
        serializer.save(organization=membership.organization)

    def perform_update(self, serializer):
        membership = require_membership(self.request)
        serializer.save(organization=membership.organization)

    def perform_destroy(self, instance):
        require_membership(self.request)
        return super().perform_destroy(instance)


class BookingViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    def get_queryset(self):
        membership = require_membership(self.request)
        org = membership.organization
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


class PublicBookingViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    permission_classes = [AllowAny]
    serializer_class = PublicBookingCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = serializer.save()
        out = BookingSerializer(booking, context={"request": request})
        return Response(out.data, status=status.HTTP_201_CREATED)
