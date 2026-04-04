import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";

const allowedStatuses = new Set(["pending", "succeeded", "failed", "canceled"] as const);

function parseStatus(value: unknown) {
  const status = String(value ?? "").trim();
  if (!allowedStatuses.has(status as never)) throw new Error("invalid status");
  return status as "pending" | "succeeded" | "failed" | "canceled";
}

export async function createPayment(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();

  const amountRaw = String(formData.get("amount") ?? "").trim();
  const currency = String(formData.get("currency") ?? "").trim() || "RUB";
  const status = parseStatus(formData.get("status"));
  const external_id = String(formData.get("external_id") ?? "").trim() || null;
  const bookingRaw = String(formData.get("booking") ?? "").trim();
  const booking = bookingRaw ? Number.parseInt(bookingRaw, 10) : null;

  const amount = Number.parseInt(amountRaw, 10);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("invalid amount");

  await apiFetch("/api/payments/", {
    method: "POST",
    org,
    json: {
      amount,
      currency,
      status,
      external_id,
      booking,
      provider: "manual",
    },
  });

  revalidatePath("/dashboard/payments");
  redirect("/dashboard/payments");
}

export async function deletePayment(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("id is required");

  await apiFetch(`/api/payments/${encodeURIComponent(id)}/`, {
    method: "DELETE",
    org,
  });

  revalidatePath("/dashboard/payments");
  redirect("/dashboard/payments");
}
