"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function normalizeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function LoginPage() {
  const router = useRouter();
  const [orgName, setOrgName] = useState("");
  const [orgSlugRaw, setOrgSlugRaw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const orgSlug = useMemo(() => normalizeSlug(orgSlugRaw), [orgSlugRaw]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!orgSlug) {
      setError("Укажи org slug (например: demo)");
      return;
    }

    setIsSubmitting(true);
    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      await fetch(new URL("/api/organizations/", baseUrl), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: orgName?.trim() || orgSlug,
          slug: orgSlug,
        }),
      }).catch(() => null);

      document.cookie = `org=${encodeURIComponent(orgSlug)}; Path=/; SameSite=Lax`;
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 dark:bg-black px-6 py-16">
      <div className="w-full max-w-md rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-6">
        <h1 className="text-xl font-semibold tracking-tight">Вход</h1>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Пока без авторизации: выбираем организацию (tenant) по slug.
        </p>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="orgSlug">
              Org slug
            </label>
            <input
              id="orgSlug"
              value={orgSlugRaw}
              onChange={(e) => setOrgSlugRaw(e.target.value)}
              className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              placeholder="demo"
              autoComplete="off"
              inputMode="text"
            />
            <div className="text-xs text-black/60 dark:text-white/60">
              Будет использовано:{" "}
              <span className="font-mono">{orgSlug || "—"}</span>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="orgName">
              Org name (опционально)
            </label>
            <input
              id="orgName"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              placeholder="Demo Org"
              autoComplete="off"
            />
          </div>

          {error ? (
            <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 items-center justify-center rounded-md bg-foreground px-4 text-sm font-medium text-background hover:bg-[#383838] disabled:opacity-60 dark:hover:bg-[#ccc]"
          >
            {isSubmitting ? "..." : "Продолжить"}
          </button>
        </form>
      </div>
    </div>
  );
}

