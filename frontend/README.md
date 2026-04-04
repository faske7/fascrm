# fascrm (web)

## Getting Started

Install deps, set env, run dev server:

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

This UI expects Django API at `API_URL` (default `http://localhost:8000`) and a tenant cookie `org`.

Main routes: `/auth/login`, `/dashboard`, `/dashboard/bookings`, `/dashboard/clients`, `/dashboard/services`, `/dashboard/payments`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
