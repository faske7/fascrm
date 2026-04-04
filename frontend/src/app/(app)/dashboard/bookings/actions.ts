import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";

function parseDateTimeLocal(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error("invalid datetime");
  return d;
}

export async function createBooking(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();

  const serviceIdRaw = String(formData.get("service_id") ?? "").trim();
  const clientIdRaw = String(formData.get("client_id") ?? "").trim();
  const startsAtRaw = String(formData.get("starts_at") ?? "").trim();
  const endsAtRaw = String(formData.get("ends_at") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || undefined;

  const service_id = Number.parseInt(serviceIdRaw, 10);
  const client_id = Number.parseInt(clientIdRaw, 10);
  if (!Number.isFinite(service_id) || service_id <= 0)
    throw new Error("invalid service_id");
  if (!Number.isFinite(client_id) || client_id <= 0)
    throw new Error("invalid client_id");

  const startsAt = parseDateTimeLocal(startsAtRaw);
  const endsAt = endsAtRaw ? parseDateTimeLocal(endsAtRaw) : undefined;

  await apiFetch("/api/bookings/", {
    method: "POST",
    org,
    json: {
      service_id,
      client_id,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt ? endsAt.toISOString() : undefined,
      notes,
    },
  });

  revalidatePath("/dashboard/bookings");
  redirect("/dashboard/bookings");
}

export async function deleteBooking(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("id is required");

  await apiFetch(`/api/bookings/${encodeURIComponent(id)}/`, {
    method: "DELETE",
    org,
  });

  revalidatePath("/dashboard/bookings");
  redirect("/dashboard/bookings");
}
