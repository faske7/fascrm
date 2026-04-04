export type Service = {
  id: number;
  name: string;
  duration_minutes: number;
  price_amount: number;
  currency: string;
};

export type ApiFetchOptions = Omit<RequestInit, "body" | "headers"> & {
  headers?: HeadersInit;
  json?: unknown;
  org?: string;
};

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}) {
  const url = new URL(path, getApiBaseUrl());

  const headers = new Headers(options.headers);
  if (options.org) headers.set("X-Organization", options.org);
  if (options.json !== undefined) headers.set("content-type", "application/json");

  const res = await fetch(url, {
    ...options,
    headers,
    body: options.json !== undefined ? JSON.stringify(options.json) : undefined,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${res.statusText}${text ? `: ${text}` : ""}`);
  }

  if (res.status === 204) return null as T;

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) return (await res.json()) as T;
  return (await res.text()) as unknown as T;
}

