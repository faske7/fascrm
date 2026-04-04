from __future__ import annotations

from django.utils.deprecation import MiddlewareMixin

from apps.organizations.models import Organization


class TenantMiddleware(MiddlewareMixin):
    """
    Very small multi-tenant resolver.

    Resolution order:
      1) Header `X-Organization: <org-slug>`
      2) Query param `?org=<org-slug>` (useful for widget/embeds)
      3) Subdomain `<org>.example.com` (best effort, skipped for localhost)
    """

    header_name = "X-Organization"

    def process_request(self, request):
        slug = (request.headers.get(self.header_name) or "").strip()
        if not slug:
            slug = (request.GET.get("org") or "").strip()
        if not slug:
            host = (request.get_host() or "").split(":")[0]
            parts = host.split(".")
            if host not in {"localhost", "127.0.0.1"} and len(parts) >= 3:
                slug = parts[0].strip()

        request.organization = None
        request.organization_slug = slug or None

        if not slug:
            return

        try:
            request.organization = Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            request.organization = None

