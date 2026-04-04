# fascrm widget

Embeddable booking widget (iframe) + `public/widget.js` SDK.

## Getting Started

```bash
cp .env.example .env
npm run dev
```

Open `http://localhost:3001/embed?org=demo`.

## SDK (пример)

Подключить на сайте:

```html
<div id="fascrm-widget"></div>
<script
  src="http://localhost:3001/widget.js"
  data-org="demo"
  data-target="#fascrm-widget"
  data-height="640"
></script>
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
