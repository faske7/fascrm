import { cookies } from "next/headers";

export async function getTenantSlug() {
  return (await cookies()).get("org")?.value ?? null;
}

export async function requireTenantSlug() {
  const slug = await getTenantSlug();
  if (!slug) throw new Error("Tenant not selected");
  return slug;
}
