import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { logoutAction } from "@/app/auth/login/actions";

const navItems: Array<{ href: string; label: string }> = [
  { href: "/dashboard", label: "Дашборд" },
  { href: "/dashboard/bookings", label: "Бронирования" },
  { href: "/dashboard/clients", label: "Клиенты" },
  { href: "/dashboard/services", label: "Услуги" },
  { href: "/dashboard/payments", label: "Оплаты" },
];

export default async function AppLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const org = cookieStore.get("org")?.value;
  const refresh = cookieStore.get("refresh")?.value;
  if (!org || !refresh) redirect("/auth/login");

  return (
    <div className="flex flex-1 min-h-full">
      <aside className="w-64 border-r border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black">
        <div className="h-14 px-4 flex items-center border-b border-black/[.08] dark:border-white/[.145]">
          <Link href="/dashboard" className="font-semibold tracking-tight">
            fascrm
          </Link>
        </div>
        <nav className="p-2 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-3 py-2 text-sm hover:bg-black/[.04] dark:hover:bg-white/[.06]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 px-6 flex items-center justify-between border-b border-black/[.08] dark:border-white/[.145] bg-white/70 dark:bg-black/70 backdrop-blur">
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-sm text-black/60 dark:text-white/60 truncate">
              Org: <span className="font-medium text-black dark:text-white">{org}</span>
            </div>
            <Link
              href="/auth/login"
              className="text-sm text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
            >
              сменить
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/bookings"
              className="inline-flex h-9 items-center rounded-md bg-foreground px-3 text-sm font-medium text-background hover:bg-[#383838] dark:hover:bg-[#ccc]"
            >
              + Бронь
            </Link>
            <Link
              href="/dashboard/services"
              className="inline-flex h-9 items-center rounded-md border border-black/[.08] px-3 text-sm font-medium hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.06]"
            >
              + Услуга
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-9 items-center rounded-md border border-black/[.08] px-3 text-sm font-medium hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.06]"
              >
                Выйти
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-6 bg-zinc-50 dark:bg-black">
          <div className="max-w-6xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
