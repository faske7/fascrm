import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";

export async function createService(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();
  const name = String(formData.get("name") ?? "").trim();
  const durationMinutesRaw = String(formData.get("duration_minutes") ?? "").trim();
  const priceAmountRaw = String(formData.get("price_amount") ?? "").trim();
  const currency = String(formData.get("currency") ?? "RUB").trim() || "RUB";

  if (!name) throw new Error("name is required");
  const duration_minutes = Number.parseInt(durationMinutesRaw || "60", 10);
  const price_amount = Number.parseInt(priceAmountRaw || "0", 10);
  if (!Number.isFinite(duration_minutes) || duration_minutes <= 0)
    throw new Error("invalid duration_minutes");
  if (!Number.isFinite(price_amount) || price_amount < 0)
    throw new Error("invalid price_amount");

  await apiFetch("/api/services/", {
    method: "POST",
    org,
    json: { name, duration_minutes, price_amount, currency },
  });

  revalidatePath("/dashboard/services");
  redirect("/dashboard/services");
}

export async function deleteService(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("id is required");

  await apiFetch(`/api/services/${encodeURIComponent(id)}/`, {
    method: "DELETE",
    org,
  });

  revalidatePath("/dashboard/services");
  redirect("/dashboard/services");
}
