# TechnoLux Nukus

Multilingual electronics storefront and admin console for **TechnoLux Nukus** (laptops, desktops, gaming PCs, printers/MFPs, monitors, accessories, repair services, and consumables in Nukus, Karakalpakstan).

## Features

- **Storefront**
  - Responsive light/dark storefront built with React 19, Vite, and Tailwind CSS v4.
  - 4 storefront languages: Karakalpak Latin (`kaa`), Karakalpak Cyrillic (`kaa-cyrl`), Russian (`ru`), and Uzbek (`uz`).
  - Dynamic USD → UZS pricing calculated from a single global exchange rate (`usd_to_uzs`), rounded to the nearest `1,000`.
  - Filterable catalog (categories, brands, availability, search, URL-synced filters) with Quick View drawer and installment details.
  - Cart drawer with free-delivery threshold (`1,000,000` UZS), validation, order submission to both Firestore and `/api/lead`, and direct Telegram contact links (`@technolux_admin`).
- **SEO & Geo-SEO**
  - Localized Geo-SEO landing pages across all 4 languages (laptops, computers, gaming PCs, accessories, printers/office equipment, repair, toner/consumables).
  - Dynamic `<title>`, meta description, canonical links, OpenGraph/Twitter tags, and JSON-LD structured data (`Store`, `WebSite`, `BreadcrumbList`, `FAQPage`).
  - `public/robots.txt` and `public/sitemap.xml` (32 indexed URLs; `/admin` disallowed).
- **Admin Console (`/admin`)**
  - Google Sign-In restricted to verified allowlisted admin accounts across the client, Express server, and Firestore security rules.
  - Inventory management (create/edit/delete products, stock & featured toggles, photo uploads via Firebase Storage with server `/uploads` fallback).
  - Global store settings (`usd_to_uzs`, Telegram contact handle, showroom phone).
  - Analytics KPI summary (first-time newcomers vs returning visitors with automatic owner exclusion, total customers, conversion rate, pipeline GMV).
  - Leads/orders management (status filters, search, status updates, deletion).
  - Diagnostics tab (auth session, Firestore health, API readiness, and one-click missing-seed recovery).
- **Telegram Notifications**
  - Server-side `POST /api/lead` forwards incoming orders to the configured Telegram channel/group (`TELEGRAM_CHAT_ID`, auto-prefixed with `@` for public usernames).
  - Notification headline: `Klient bar. Admin Panelge kir!`.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Backend:** Express 4 (`server.ts`), Zod validation, Compression
- **Firebase:** Firestore, Authentication (Google Sign-In), Storage
- **Validation & Testing:** TypeScript (`tsc`), Node test runner (`tsx --test`), `@firebase/eslint-plugin-security-rules`

## Project Structure

```text
├── server.ts                  # Express server (API routes + Vite dev middleware / static prod server)
├── firestore.rules            # Hardened Firestore security rules
├── firebase-blueprint.json    # Firestore data schema blueprint
├── eslint.config.mjs          # ESLint config for Firestore security rules
├── public/
│   ├── robots.txt
│   └── sitemap.xml
└── src/
    ├── App.tsx                # Storefront router, catalog state, cart, and Geo-SEO views
    ├── components/            # Storefront and Admin UI components
    ├── lib/                   # Pricing, filters, SEO, Telegram, i18n, analytics, Firestore repo
    └── types/                 # Shared TypeScript interfaces
```

## Getting Started

### Prerequisites

- **Node.js 22.18+** recommended (needed if running `npm start` directly with `node server.ts`). On Node 18/20, use `npm run dev` or `npx tsx server.ts`.
- A Firebase project configured in `firebase-applet-config.json` (with Google Sign-In enabled).

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

```bash
cp .env.example .env
```

| Variable | Description |
| :--- | :--- |
| `TELEGRAM_BOT_TOKEN` | Server-side bot token from `@BotFather` for order notifications. |
| `TELEGRAM_CHAT_ID` | Target channel/group username (e.g. `@technolux_chat`, bot must be admin) or numeric chat ID. |
| `TELEGRAM_STORE_USERNAME` | Public Telegram handle without `@` for direct customer contact links (defaults to `technolux_admin`). |
| `UPLOADS_DIR` | Optional persistent directory for fallback local image uploads. |
| `APP_URL` | Hosted public URL of the app. |
| `GEMINI_API_KEY` | Optional (unused by default storefront). |

### Local Development

```bash
npm run dev
```

The server starts on `http://localhost:3000`.

### Production Build & Run

```bash
npm run build
NODE_ENV=production npm start
```

> **Note:** On Node versions earlier than 22.18, start the production server with `NODE_ENV=production npx tsx server.ts`.

## Verification Commands

```bash
# Type-check
npm run lint

# Build production bundle
npm run build

# Run unit tests
npx tsx --test src/lib/analytics.test.ts src/lib/core.test.ts src/lib/repair.test.ts

# Lint Firestore security rules
npx eslint firestore.rules
```

## Deployment Notes

- **Authorized Domains:** Add `localhost` and your production domain under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on `/admin`.
- **Full-Stack Hosting:** Because `/api/lead` and `/api/upload-image` run inside Express (`server.ts`), deploy to a Node-capable host (Render, Railway, Fly.io, VPS, etc.) to enable server-side Telegram notifications and upload fallback. Static SPA hosting (`vercel.json`) serves the storefront and browser-side Firestore integration only.
- **Security:** Keep bot tokens and secrets strictly in your host's environment variables. Rotate any token that was ever shared outside your secrets manager.
