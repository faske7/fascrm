from rest_framework.exceptions import NotFound


def require_organization(request):
    org = getattr(request, "organization", None)
    if not org:
        slug = getattr(request, "organization_slug", None)
        hint = "Send X-Organization header." if not slug else f"Unknown org '{slug}'."
        raise NotFound(f"Organization not resolved. {hint}")
    return org

