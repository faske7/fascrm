from django.contrib.auth import get_user_model
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.organizations.models import Organization
from apps.organizations.serializers import OrganizationSerializer

from .serializers import RegisterSerializer


User = get_user_model()


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.save()
        return Response(payload, status=201)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        orgs = (
            Organization.objects.filter(organizationmembership__user=user)
            .distinct()
            .order_by("-created_at")
        )
        return Response(
            {
                "user": {"id": user.id, "username": user.username, "email": user.email},
                "organizations": OrganizationSerializer(orgs, many=True).data,
            }
        )

