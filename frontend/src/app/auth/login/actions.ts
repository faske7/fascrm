"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type TokenPair = { access: string; refresh: string };

function getApiBaseUrl() {
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8000"
  );
}

function normalizeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function readErrorMessage(res: Response) {
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const data = (await res.json().catch(() => null)) as
      | Record<string, unknown>
      | null;
    if (data && typeof data.detail === "string") return data.detail;
    if (data && typeof data.error === "string") return data.error;
    if (data) return JSON.stringify(data);
  }
  return (await res.text().catch(() => "")) || res.statusText;
}

async function obtainTokenPair(email: string, password: string): Promise<TokenPair> {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(new URL("/api/auth/token/", baseUrl), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: email, password }),
    cache: "no-store",
  });
  if (!res.ok) {
    const msg = await readErrorMessage(res);
    throw new Error(msg || "Invalid credentials");
  }
  return (await res.json()) as TokenPair;
}

async function fetchMyOrganizations(access: string) {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(new URL("/api/auth/me/", baseUrl), {
    headers: { authorization: `Bearer ${access}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as {
    organizations?: Array<{ id: string; slug: string; name: string }>;
  };
  return data.organizations ?? [];
}

async function setSessionCookies(tokens: TokenPair, orgSlug: string) {
  const secure = process.env.NODE_ENV === "production";
  const cookieStore = await cookies();
  cookieStore.set({
    name: "access",
    value: tokens.access,
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
  });
  cookieStore.set({
    name: "refresh",
    value: tokens.refresh,
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
  });
  cookieStore.set({
    name: "org",
    value: orgSlug,
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
  });
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "").trim();
  const orgSlugInput = String(formData.get("org_slug") ?? "");
  const orgSlug = normalizeSlug(orgSlugInput);

  try {
    if (!email) throw new Error("Укажи email");
    if (!password) throw new Error("Укажи пароль");

    const tokens = await obtainTokenPair(email, password);
    const orgs = await fetchMyOrganizations(tokens.access);

    const resolvedSlug =
      orgSlug || (orgs[0]?.slug ? normalizeSlug(orgs[0].slug) : "");
    if (!resolvedSlug) {
      throw new Error("Не удалось определить организацию (tenant)");
    }
    if (orgs.length > 0 && !orgs.some((o) => normalizeSlug(o.slug) === resolvedSlug)) {
      throw new Error(`Нет доступа к организации '${resolvedSlug}'`);
    }

    await setSessionCookies(tokens, resolvedSlug);
    redirect("/dashboard");
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка входа";
    redirect(`/auth/login?mode=login&error=${encodeURIComponent(msg)}`);
  }
}

export async function registerAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "").trim();
  const first_name = String(formData.get("first_name") ?? "").trim();
  const last_name = String(formData.get("last_name") ?? "").trim();
  const orgSlugInput = String(formData.get("org_slug") ?? "");
  const organization_slug = normalizeSlug(orgSlugInput);
  const organization_name = String(formData.get("org_name") ?? "").trim();

  try {
    if (!email) throw new Error("Укажи email");
    if (!password) throw new Error("Укажи пароль");
    if (!organization_slug) throw new Error("Укажи org slug (например: demo)");

    const baseUrl = getApiBaseUrl();
    const res = await fetch(new URL("/api/auth/register/", baseUrl), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        first_name,
        last_name,
        organization_slug,
        organization_name: organization_name || organization_slug,
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(await readErrorMessage(res));

    const tokens = await obtainTokenPair(email, password);
    await setSessionCookies(tokens, organization_slug);
    redirect("/dashboard");
  } catch (e: any) {
    if (e?.digest?.includes("NEXT_REDIRECT")) {
      throw e;
    }
    const msg = e instanceof Error ? e.message : "Ошибка регистрации";
    redirect(`/auth/login?mode=register&error=${encodeURIComponent(msg)}`);
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("access");
  cookieStore.delete("refresh");
  cookieStore.delete("org");
  redirect("/auth/login");
}
