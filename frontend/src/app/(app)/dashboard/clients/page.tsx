import { apiFetch } from "@/lib/api";
import { requireTenantSlug } from "@/lib/tenant";
import { createClient, deleteClient } from "./actions";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const org = await requireTenantSlug();
  const clients = await apiFetch<
    Array<{
      id: number;
      name: string;
      email: string | null;
      phone: string | null;
      notes: string | null;
      created_at: string;
    }>
  >("/api/clients/", { org });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Клиенты</h1>
        <div className="text-sm text-black/60 dark:text-white/60">
          {clients.length} шт.
        </div>
      </div>

      <section className="rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black">
        <div className="px-4 py-3 border-b border-black/[.08] dark:border-white/[.145]">
          <h2 className="font-medium">Новый клиент</h2>
        </div>
        <form action={createClient} className="p-4 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="name">
                Имя
              </label>
              <input
                id="name"
                name="name"
                required
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="Иван Иванов"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="phone">
                Телефон (опционально)
              </label>
              <input
                id="phone"
                name="phone"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="+7 …"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="email">
                Email (опционально)
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="name@company.com"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium" htmlFor="notes">
                Заметки (опционально)
              </label>
              <input
                id="notes"
                name="notes"
                className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                placeholder="История, договоренности…"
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

        {clients.length === 0 ? (
          <div className="p-4 text-sm text-black/60 dark:text-white/60">
            Клиентов пока нет.
          </div>
        ) : (
          <div className="divide-y divide-black/[.08] dark:divide-white/[.145]">
            {clients.map((c) => (
              <div
                key={c.id}
                className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{c.name}</div>
                  <div className="mt-1 text-sm text-black/60 dark:text-white/60 truncate">
                    {c.email ? c.email : "—"}
                    {c.phone ? ` · ${c.phone}` : null}
                  </div>
                  {c.notes ? (
                    <div className="mt-1 text-xs text-black/60 dark:text-white/60 truncate">
                      {c.notes}
                    </div>
                  ) : null}
                </div>

                <form action={deleteClient}>
                  <input type="hidden" name="id" value={c.id} />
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
