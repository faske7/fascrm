import "server-only";

import { cookies } from "next/headers";

export type ApiFetchOptions = Omit<RequestInit, "body" | "headers"> & {
  headers?: HeadersInit;
  json?: unknown;
  org?: string;
};

function getApiBaseUrl() {
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8000"
  );
}

async function refreshAccessToken(refresh: string) {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(new URL("/api/auth/token/refresh/", baseUrl), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refresh }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as { access?: string } | null;
  if (!data?.access) return null;
  return data.access;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}) {
  const url = new URL(path, getApiBaseUrl());

  const headers = new Headers(options.headers);
  if (options.org) headers.set("X-Organization", options.org);
  if (options.json !== undefined) headers.set("content-type", "application/json");

  const cookieStore = await cookies();
  const accessCookie = cookieStore.get("access")?.value || null;
  const refreshCookie = cookieStore.get("refresh")?.value || null;

  let accessToken = accessCookie;
  if (!accessToken && refreshCookie && !path.startsWith("/api/auth/")) {
    accessToken = await refreshAccessToken(refreshCookie);
  }
  if (accessToken) headers.set("authorization", `Bearer ${accessToken}`);

  let res = await fetch(url, {
    ...options,
    headers,
    body: options.json !== undefined ? JSON.stringify(options.json) : undefined,
    cache: options.cache ?? "no-store",
  });

  if (
    res.status === 401 &&
    refreshCookie &&
    !path.startsWith("/api/auth/") &&
    refreshCookie.length > 0
  ) {
    const refreshed = await refreshAccessToken(refreshCookie);
    if (refreshed) {
      headers.set("authorization", `Bearer ${refreshed}`);
      res = await fetch(url, {
        ...options,
        headers,
        body: options.json !== undefined ? JSON.stringify(options.json) : undefined,
        cache: options.cache ?? "no-store",
      });
    }
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${res.statusText}${text ? `: ${text}` : ""}`);
  }

  if (res.status === 204) return null as T;

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) return (await res.json()) as T;

  return (await res.text()) as unknown as T;
}
