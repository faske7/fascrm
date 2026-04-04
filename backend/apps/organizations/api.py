from rest_framework import mixins, viewsets

from .models import Organization
from .serializers import OrganizationSerializer


class OrganizationViewSet(
    mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet
):
    queryset = Organization.objects.all().order_by("-created_at")
    serializer_class = OrganizationSerializer

