import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-4 hover:bg-black/[.02] dark:hover:bg-white/[.04]"
    >
      <div className="text-sm text-black/60 dark:text-white/60">{label}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
    </Link>
  );
}

export default async function DashboardPage() {
  const org = await requireTenantSlug();
  const now = new Date();

  const [metrics, bookings] = await Promise.all([
    apiFetch<{
      organization: { id: string; slug: string; name: string };
      counts: {
        services: number;
        clients: number;
        bookings: number;
        payments_pending: number;
      };
    }>("/api/dashboard/metrics/", { org }),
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

  const upcomingBookings = bookings
    .filter((b) => new Date(b.starts_at) >= now)
    .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Дашборд</h1>
        <div className="text-sm text-black/60 dark:text-white/60">
          {metrics.organization.name}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Услуги"
          value={metrics.counts.services}
          href="/dashboard/services"
        />
        <StatCard
          label="Клиенты"
          value={metrics.counts.clients}
          href="/dashboard/clients"
        />
        <StatCard
          label="Бронирования"
          value={metrics.counts.bookings}
          href="/dashboard/bookings"
        />
        <StatCard
          label="Ожидают оплаты"
          value={metrics.counts.payments_pending}
          href="/dashboard/payments"
        />
      </div>

      <section className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black overflow-hidden">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145] flex items-center justify-between">
          <h2 className="font-medium">Ближайшие бронирования</h2>
          <Link
            href="/dashboard/bookings"
            className="text-sm text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
          >
            Открыть →
          </Link>
        </div>
        <div className="divide-y divide-black/[.08] dark:divide-white/[.145]">
          {upcomingBookings.length === 0 ? (
            <div className="p-4 text-sm text-black/60 dark:text-white/60">
              Пока пусто. Создайте первую бронь.
            </div>
          ) : (
            upcomingBookings.map((b) => (
              <div key={b.id} className="p-4 flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">{b.service_name}</div>
                  <div className="mt-1 text-sm text-black/60 dark:text-white/60 truncate">
                    {new Intl.DateTimeFormat("ru-RU", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(b.starts_at))}
                    {` · ${b.client_name}`}
                  </div>
                </div>
                <div className="text-xs rounded-full px-2 py-1 border border-black/[.08] dark:border-white/[.145] text-black/70 dark:text-white/70">
                  {b.status}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
