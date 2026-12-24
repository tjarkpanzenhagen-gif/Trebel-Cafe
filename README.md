# Trebel Café

Website of the Trebel Café in Tribsees with menu, table reservations, two holiday apartments and an admin area for the owner. Next.js (App Router), TypeScript, Tailwind CSS, hosted on Vercel.

## Development

```bash
pnpm install
pnpm dev
```

Checks before every commit: `pnpm lint`, `pnpm test`, `pnpm build`.

Without KV credentials the app reads and writes `data/*.json`. The seasonal theme follows the date, `?theme=winter`, `?theme=herbst` and `?theme=auto` override it for a preview.

## Where things live

- `src/lib/content.ts`: contact details, opening hours, closures, buffet dates, partners
- `src/lib/menu-store.ts`: built-in menu, merged with what the owner saves in `/admin`
- `data/fewo.json`: apartments, their defaults and photos
- `src/lib/store.ts`: storage (Vercel KV or local files)

Public pages are prerendered. They refresh after every change in the admin area and once an hour.

## Environment variables

| Name | Purpose |
| --- | --- |
| `trebelcafe_KV_REST_API_URL`, `trebelcafe_KV_REST_API_TOKEN` | Vercel KV |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` | admin login |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | mail delivery |
| `NOTIFY_EMAIL` | recipient of notifications, defaults to `SMTP_USER` |
