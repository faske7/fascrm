import Link from "next/link";

import { apiFetch } from "@/lib/api";
import { formatDateTimeLocalValue } from "@/lib/datetime";
import { requireTenantSlug } from "@/lib/tenant";

import { createBooking, deleteBooking } from "./actions";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const org = await requireTenantSlug();
  const now = new Date();

  const [services, clients, bookings] = await Promise.all([
    apiFetch<Array<{ id: number; name: string; duration_minutes: number }>>(
      "/api/services/",
      { org }
    ),
    apiFetch<Array<{ id: number; name: string }>>("/api/clients/", { org }),
    apiFetch<
      Array<{
        id: number;
        service_name: string;
        client_name: string;
        starts_at: string;
        ends_at: string;
        status: string;
      }>
    >("/api/bookings/", { org }),
  ]);

  const startsAtDefault = formatDateTimeLocalValue(now);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Бронирования</h1>
        <div className="text-sm text-black/60 dark:text-white/60">
          {bookings.length} шт.
        </div>
      </div>

      {services.length === 0 ? (
        <div className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-4 text-sm text-black/60 dark:text-white/60">
          Сначала создайте услугу в{" "}
          <Link href="/dashboard/services" className="underline underline-offset-2">
            /dashboard/services
          </Link>
          .
        </div>
      ) : null}

      {clients.length === 0 ? (
        <div className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-4 text-sm text-black/60 dark:text-white/60">
          Сначала создайте клиента в{" "}
          <Link href="/dashboard/clients" className="underline underline-offset-2">
            /dashboard/clients
          </Link>
          .
        </div>
      ) : null}

      <section className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145]">
          <h2 className="font-medium">Новая бронь</h2>
        </div>
        <form action={createBooking} className="p-4 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="service_id">
                Услуга
              </label>
              <select
                id="service_id"
                name="service_id"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                defaultValue={services[0]?.id}
                disabled={services.length === 0}
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {s.duration_minutes} мин
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="client_id">
                Клиент
              </label>
              <select
                id="client_id"
                name="client_id"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                defaultValue={clients[0]?.id}
                disabled={clients.length === 0}
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="starts_at">
                Начало
              </label>
              <input
                id="starts_at"
                name="starts_at"
                type="datetime-local"
                required
                defaultValue={startsAtDefault}
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="ends_at">
                Конец (опционально)
              </label>
              <input
                id="ends_at"
                name="ends_at"
                type="datetime-local"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              />
              <div className="text-xs text-black/60 dark:text-white/60">
                Если пусто — backend добавит длительность услуги.
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="notes">
              Заметки (опционально)
            </label>
            <input
              id="notes"
              name="notes"
              className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              placeholder="Контекст, комментарии…"
            />
          </div>

          <div>
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-md bg-foreground px-4 text-sm font-medium text-background hover:bg-[#383838] dark:hover:bg-[#ccc] disabled:opacity-60"
              disabled={services.length === 0 || clients.length === 0}
            >
              Создать
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black overflow-hidden">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145] flex items-center justify-between gap-4">
          <h2 className="font-medium">Список</h2>
          <div className="text-sm text-black/60 dark:text-white/60">
            сортировка: новые сверху
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="p-4 text-sm text-black/60 dark:text-white/60">
            Бронирований пока нет.
          </div>
        ) : (
          <div className="divide-y divide-black/[.08] dark:divide-white/[.145]">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">
                    {b.service_name} · {b.client_name}
                  </div>
                  <div className="mt-1 text-sm text-black/60 dark:text-white/60">
                    {new Intl.DateTimeFormat("ru-RU", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(b.starts_at))}
                    {" — "}
                    {new Intl.DateTimeFormat("ru-RU", {
                      timeStyle: "short",
                    }).format(new Date(b.ends_at))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-xs rounded-full px-2 py-1 border border-black/[.08] dark:border-white/[.145] text-black/70 dark:text-white/70">
                    {b.status}
                  </div>
                  <form action={deleteBooking}>
                    <input type="hidden" name="id" value={b.id} />
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center rounded-md border border-black/[.08] px-3 text-sm font-medium hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.06]"
                    >
                      Удалить
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
