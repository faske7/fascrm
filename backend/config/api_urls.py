from django.urls import include, path
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter

from apps.bookings.api import BookingViewSet, ClientViewSet
from apps.organizations.api import OrganizationViewSet
from apps.payments.api import PaymentViewSet
from apps.services.api import ServiceViewSet
from common.utils.tenant import require_organization


@api_view(["GET"])
def health(_request):
    return Response({"ok": True})


@api_view(["GET"])
def dashboard_metrics(request):
    org = require_organization(request)
    from apps.bookings.models import Booking, Client
    from apps.payments.models import Payment
    from apps.services.models import Service

    return Response(
        {
            "organization": {"id": str(org.id), "slug": org.slug, "name": org.name},
            "counts": {
                "services": Service.objects.filter(organization=org).count(),
                "clients": Client.objects.filter(organization=org).count(),
                "bookings": Booking.objects.filter(organization=org).count(),
                "payments_pending": Payment.objects.filter(
                    organization=org, status=Payment.Status.PENDING
                ).count(),
            },
        }
    )


router = DefaultRouter()
router.register(r"organizations", OrganizationViewSet, basename="organizations")
router.register(r"services", ServiceViewSet, basename="services")
router.register(r"clients", ClientViewSet, basename="clients")
router.register(r"bookings", BookingViewSet, basename="bookings")
router.register(r"payments", PaymentViewSet, basename="payments")

urlpatterns = [
    path("health/", health),
    path("dashboard/metrics/", dashboard_metrics),
    path("", include(router.urls)),
]

