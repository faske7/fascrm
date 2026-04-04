import { loginAction, registerAction } from "./actions";

function getFirstString(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const mode = getFirstString(params.mode) || "login";
  const error = getFirstString(params.error) || null;

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 dark:bg-black px-6 py-16">
      <div className="w-full max-w-5xl">
        <h1 className="text-2xl font-semibold tracking-tight">fascrm</h1>
        <p className="mt-2 text-sm text-black/60 dark:text-white/60">
          Вход по JWT (Django) + tenant через cookie <span className="font-mono">org</span>.
        </p>

        {error ? (
          <div className="mt-6 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section
            className={[
              "rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-6",
              mode === "login" ? "ring-1 ring-black/10 dark:ring-white/20" : "",
            ].join(" ")}
          >
            <h2 className="text-lg font-semibold tracking-tight">Вход</h2>
            <p className="mt-1 text-sm text-black/60 dark:text-white/60">
              Укажи email и пароль. Если не укажешь <span className="font-mono">org slug</span>, выберем
              первую доступную организацию.
            </p>

            <form action={loginAction} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="loginEmail">
                  Email
                </label>
                <input
                  id="loginEmail"
                  name="email"
                  type="email"
                  required
                  className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                  placeholder="name@company.com"
                  autoComplete="email"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="loginPassword">
                  Пароль
                </label>
                <input
                  id="loginPassword"
                  name="password"
                  type="password"
                  required
                  className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                  autoComplete="current-password"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="loginOrgSlug">
                  Org slug (опц.)
                </label>
                <input
                  id="loginOrgSlug"
                  name="org_slug"
                  className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                  placeholder="demo"
                  autoComplete="off"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-md bg-foreground px-4 text-sm font-medium text-background hover:bg-[#383838] dark:hover:bg-[#ccc]"
              >
                Войти
              </button>
            </form>
          </section>

          <section
            className={[
              "rounded-lg border border-black/[.08] dark:border-white/[.145] bg-white dark:bg-black p-6",
              mode === "register" ? "ring-1 ring-black/10 dark:ring-white/20" : "",
            ].join(" ")}
          >
            <h2 className="text-lg font-semibold tracking-tight">Регистрация</h2>
            <p className="mt-1 text-sm text-black/60 dark:text-white/60">
              Создаст пользователя + организацию и выдаст роль <span className="font-mono">owner</span>.
            </p>

            <form action={registerAction} className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="regEmail">
                  Email
                </label>
                <input
                  id="regEmail"
                  name="email"
                  type="email"
                  required
                  className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                  placeholder="name@company.com"
                  autoComplete="email"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="regPassword">
                  Пароль
                </label>
                <input
                  id="regPassword"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                  autoComplete="new-password"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="regFirstName">
                    Имя (опц.)
                  </label>
                  <input
                    id="regFirstName"
                    name="first_name"
                    className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                    placeholder="Иван"
                    autoComplete="given-name"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="regLastName">
                    Фамилия (опц.)
                  </label>
                  <input
                    id="regLastName"
                    name="last_name"
                    className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                    placeholder="Иванов"
                    autoComplete="family-name"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="regOrgSlug">
                    Org slug
                  </label>
                  <input
                    id="regOrgSlug"
                    name="org_slug"
                    required
                    className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                    placeholder="demo"
                    autoComplete="off"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium" htmlFor="regOrgName">
                    Org name (опц.)
                  </label>
                  <input
                    id="regOrgName"
                    name="org_name"
                    className="h-10 rounded-md border border-black/[.08] bg-transparent px-3 text-sm dark:border-white/[.145]"
                    placeholder="Demo Org"
                    autoComplete="organization"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-md border border-black/[.08] px-4 text-sm font-medium hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.06]"
              >
                Зарегистрироваться
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
