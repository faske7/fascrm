"use client";

import { useEffect, useMemo, useState } from "react";

import { apiFetch, type Service } from "@/lib/api";

function parseDateTimeLocal(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error("invalid datetime");
  return d;
}

export default function EmbedPage() {
  const [org, setOrg] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orgSlug = (params.get("org") || "").trim();
    const serviceRaw = (params.get("service") || "").trim();
    setOrg(orgSlug || null);
    const service = serviceRaw ? Number.parseInt(serviceRaw, 10) : null;
    setServiceId(Number.isFinite(service ?? NaN) ? service : null);
  }, []);

  useEffect(() => {
    if (!org) return;
    setStatus("loading");
    setError(null);
    apiFetch<Service[]>("/api/services/", { org })
      .then((list) => {
        setServices(list);
        if (!serviceId && list[0]?.id) setServiceId(list[0].id);
        setStatus("idle");
      })
      .catch((e) => {
        setStatus("error");
        setError(e instanceof Error ? e.message : "Ошибка загрузки");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [org]);

  const canSubmit = useMemo(() => {
    return Boolean(
      org &&
        serviceId &&
        clientName.trim().length > 0 &&
        startsAt.trim().length > 0 &&
        status !== "loading"
    );
  }, [org, serviceId, clientName, startsAt, status]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!org) return;
    if (!serviceId) {
      setError("Выберите услугу");
      return;
    }
    if (!clientName.trim()) {
      setError("Введите имя");
      return;
    }
    if (!startsAt.trim()) {
      setError("Выберите дату/время");
      return;
    }

    setStatus("loading");
    try {
      const startsAtIso = parseDateTimeLocal(startsAt).toISOString();
      await apiFetch("/api/bookings/", {
        method: "POST",
        org,
        json: {
          service_id: serviceId,
          client_name: clientName.trim(),
          client_phone: clientPhone.trim() || undefined,
          client_email: clientEmail.trim() || undefined,
          starts_at: startsAtIso,
          notes: notes.trim() || undefined,
        },
      });
      setStatus("done");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Ошибка");
    }
  }

  if (!org) {
    return (
      <div className="min-h-full bg-zinc-50 dark:bg-black p-6">
        <div className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-4 text-sm text-black/60 dark:text-white/60">
          Не указан tenant. Добавьте параметр <span className="font-mono">?org=demo</span>.
        </div>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="min-h-full bg-zinc-50 dark:bg-black p-6">
        <div className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-6">
          <div className="text-lg font-semibold tracking-tight">Готово</div>
          <div className="mt-1 text-sm text-black/60 dark:text-white/60">
            Мы получили вашу заявку на бронирование.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-black p-6">
      <div className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black overflow-hidden">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145]">
          <div className="font-medium">Запись</div>
          <div className="mt-1 text-xs text-black/60 dark:text-white/60">
            Org: <span className="font-mono">{org}</span>
          </div>
        </div>

        <form onSubmit={onSubmit} className="p-4 grid gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="serviceId">
              Услуга
            </label>
            <select
              id="serviceId"
              value={serviceId ?? ""}
              onChange={(e) => setServiceId(Number.parseInt(e.target.value, 10))}
              className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              disabled={status === "loading"}
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="clientName">
              Имя
            </label>
            <input
              id="clientName"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              placeholder="Иван"
              disabled={status === "loading"}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="clientPhone">
                Телефон (опц.)
              </label>
              <input
                id="clientPhone"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="+7 …"
                disabled={status === "loading"}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="clientEmail">
                Email (опц.)
              </label>
              <input
                id="clientEmail"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="name@company.com"
                disabled={status === "loading"}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="startsAt">
              Дата и время
            </label>
            <input
              id="startsAt"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              disabled={status === "loading"}
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="notes">
              Комментарий (опц.)
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="rounded-md border border-black/[.08] bg-transparent px-3 py-2 text-sm dark:border-white/[.145]"
              disabled={status === "loading"}
            />
          </div>

          {error ? (
            <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-10 items-center justify-center rounded-md bg-foreground px-4 text-sm font-medium text-background hover:bg-[#383838] disabled:opacity-60 dark:hover:bg-[#ccc]"
          >
            {status === "loading" ? "..." : "Записаться"}
          </button>
        </form>
      </div>
    </div>
  );
}

