# fascrm

Your custom OS for Business.

## Архитектура (multi-tenant SaaS)

- `backend/` — Django (только API + бизнес-логика), multi-tenant через `X-Organization: <slug>` / `?org=<slug>`.
- `frontend/` — Next.js админка (UI), хранит выбранный tenant в cookie `org`.
- `widget/` — Next.js виджет бронирования (iframe) + `widget/public/widget.js` SDK.
- `infra/` — Dockerfiles + nginx.

## Быстрый старт (Docker)

```bash
docker compose up --build
```

- Админка (регистрация/вход): `http://localhost/auth/login`
- Виджет (публичная форма записи): `http://localhost/widget/embed?org=demo`
- SDK: `http://localhost/widget/widget.js`

## Tenant (как работает)

- Backend определяет организацию через `X-Organization` или `?org`.
- Frontend после входа устанавливает cookie `org` (tenant) + JWT cookies (`access`/`refresh`), дальше серверные страницы добавляют `X-Organization` и `Authorization: Bearer ...` в запросы к API.

## Auth (JWT)

- Регистрация: `POST /api/auth/register/` (создаёт пользователя + организацию + membership `owner`)
- Вход: `POST /api/auth/token/` → `{ access, refresh }`
- Текущий пользователь + список org: `GET /api/auth/me/`

### Публичные API (для виджета)

- `GET /api/public/services/` (нужен tenant через `X-Organization` или `?org`)
- `POST /api/public/bookings/` (нужен tenant через `X-Organization` или `?org`)
