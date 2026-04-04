import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";
import { createPayment, deletePayment } from "./actions";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const org = await requireTenantSlug();

  const [bookings, payments] = await Promise.all([
    apiFetch<
      Array<{
        id: number;
        service_name: string;
        client_name: string;
        starts_at: string;
      }>
    >("/api/bookings/", { org }),
    apiFetch<
      Array<{
        id: number;
        booking: number | null;
        provider: string;
        status: string;
        amount: number;
        currency: string;
        external_id: string | null;
        created_at: string;
      }>
    >("/api/payments/", { org }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Оплаты</h1>
        <div className="text-sm text-black/60 dark:text-white/60">
          {payments.length} шт.
        </div>
      </div>

      <section className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145]">
          <h2 className="font-medium">Новая оплата (ручная)</h2>
        </div>
        <form action={createPayment} className="p-4 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="amount">
                Сумма
              </label>
              <input
                id="amount"
                name="amount"
                required
                inputMode="numeric"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="10000"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="currency">
                Валюта
              </label>
              <input
                id="currency"
                name="currency"
                defaultValue="RUB"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="status">
                Статус
              </label>
              <select
                id="status"
                name="status"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                defaultValue="pending"
              >
                <option value="pending">pending</option>
                <option value="succeeded">succeeded</option>
                <option value="failed">failed</option>
                <option value="canceled">canceled</option>
              </select>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="booking">
                Бронь (опционально)
              </label>
              <select
                id="booking"
                name="booking"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                defaultValue=""
              >
                <option value="">—</option>
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.service_name} · {b.client_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="external_id">
              External ID (опционально)
            </label>
            <input
              id="external_id"
              name="external_id"
              className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              placeholder="robokassa:123 / order_456"
            />
          </div>

          <div>
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-md bg-foreground px-4 text-sm font-medium text-background hover:bg-[#383838] dark:hover:bg-[#ccc]"
            >
              Создать
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black overflow-hidden">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145]">
          <h2 className="font-medium">История</h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-4 text-sm text-black/60 dark:text-white/60">
            Оплат пока нет.
          </div>
        ) : (
          <div className="divide-y divide-black/[.08] dark:divide-white/[.145]">
            {payments.map((p) => (
              <div
                key={p.id}
                className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-medium">
                    {p.amount} {p.currency} · {p.status}
                  </div>
                  <div className="mt-1 text-sm text-black/60 dark:text-white/60 truncate">
                    {p.provider}
                    {p.external_id ? ` · ${p.external_id}` : null}
                    {p.booking ? ` · booking#${p.booking}` : null}
                  </div>
                  <div className="mt-1 text-xs text-black/60 dark:text-white/60">
                    {new Intl.DateTimeFormat("ru-RU", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(p.created_at))}
                  </div>
                </div>

                <form action={deletePayment}>
                  <input type="hidden" name="id" value={p.id} />
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center rounded-md border border-black/[.08] px-3 text-sm font-medium hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.06]"
                  >
                    Удалить
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
