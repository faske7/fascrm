import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";

export async function createClient(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim() || null;
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name) throw new Error("name is required");

  await apiFetch("/api/clients/", {
    method: "POST",
    org,
    json: { name, email, phone, notes },
  });

  revalidatePath("/dashboard/clients");
  redirect("/dashboard/clients");
}

export async function deleteClient(formData: FormData) {
  "use server";

  const org = await requireTenantSlug();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("id is required");

  await apiFetch(`/api/clients/${encodeURIComponent(id)}/`, {
    method: "DELETE",
    org,
  });

  revalidatePath("/dashboard/clients");
  redirect("/dashboard/clients");
}
