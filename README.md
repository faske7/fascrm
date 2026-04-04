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

- Админка: `http://localhost/auth/login`
- Виджет: `http://localhost/widget/embed?org=demo`
- SDK: `http://localhost/widget/widget.js`

## Tenant (как работает)

- Backend определяет организацию через `X-Organization` или `?org`.
- Frontend после “логина” устанавливает cookie `org`, дальше серверные страницы добавляют `X-Organization` в запросы к API.
