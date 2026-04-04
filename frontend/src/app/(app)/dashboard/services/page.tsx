import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";
import { createService, deleteService } from "./actions";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const org = await requireTenantSlug();
  const services = await apiFetch<
    Array<{
      id: number;
      name: string;
      duration_minutes: number;
      price_amount: number;
      currency: string;
      created_at: string;
    }>
  >("/api/services/", { org });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Услуги</h1>
        <div className="text-sm text-black/60 dark:text-white/60">
          {services.length} шт.
        </div>
      </div>

      <section className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145]">
          <h2 className="font-medium">Новая услуга</h2>
        </div>
        <form action={createService} className="p-4 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="name">
                Название
              </label>
              <input
                id="name"
                name="name"
                required
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="Консультация / Запись / Замер"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="duration_minutes">
                Длительность (мин)
              </label>
              <input
                id="duration_minutes"
                name="duration_minutes"
                inputMode="numeric"
                defaultValue={60}
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="price_amount">
                Цена
              </label>
              <input
                id="price_amount"
                name="price_amount"
                inputMode="numeric"
                defaultValue={0}
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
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
          <h2 className="font-medium">Список</h2>
        </div>

        {services.length === 0 ? (
          <div className="p-4 text-sm text-black/60 dark:text-white/60">
            Услуг пока нет.
          </div>
        ) : (
          <div className="divide-y divide-black/[.08] dark:divide-white/[.145]">
            {services.map((s) => (
              <div
                key={s.id}
                className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{s.name}</div>
                  <div className="mt-1 text-sm text-black/60 dark:text-white/60">
                    {s.duration_minutes} мин · {s.price_amount} {s.currency}
                  </div>
                </div>

                <form action={deleteService}>
                  <input type="hidden" name="id" value={s.id} />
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
