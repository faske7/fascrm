from apps.organizations.models import OrganizationMembership
from rest_framework.exceptions import NotAuthenticated, NotFound, PermissionDenied


def require_organization(request):
    org = getattr(request, "organization", None)
    if not org:
        slug = getattr(request, "organization_slug", None)
        hint = "Send X-Organization header." if not slug else f"Unknown org '{slug}'."
        raise NotFound(f"Organization not resolved. {hint}")
    return org


def require_membership(request, roles: set[str] | None = None):
    org = require_organization(request)
    user = getattr(request, "user", None)
    if not user or not user.is_authenticated:
        raise NotAuthenticated("Authentication required.")

    membership = (
        OrganizationMembership.objects.select_related("organization")
        .filter(organization=org, user=user)
        .first()
    )
    if not membership:
        raise PermissionDenied("Not a member of this organization.")

    if roles and membership.role not in roles:
        raise PermissionDenied("Insufficient role for this action.")

    request.organization_membership = membership
    return membership
