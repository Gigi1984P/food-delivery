# Food Delivery

Fullstack SaaS für Food Delivery. Backend via Next.js API Routes.

## Stack

| Layer        | Tech                                   |
|--------------|----------------------------------------|
| Frontend     | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Backend API  | Next.js API Routes (Route Handlers)    |
| Datenbank    | PostgreSQL (extern: n8p6.your-database.de), Drizzle ORM |
| Payments     | Stripe                                 |
| Monorepo     | npm workspaces                         |

## Ordnerstruktur

```
food-delivery/
├── frontend/               # Next.js App (Frontend + API Routes)
│   ├── src/app/api/        # API Routes (health, orders, webhooks)
│   └── ...
├── packages/
│   ├── database/           # Drizzle Schema & Migrations
│   └── stripe/             # Shared Stripe Client & Webhooks
└── infra/                  # Deployment Scripts
```

## Schnellstart

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. DB Schema pushen (erfordert .env mit DATABASE_URL)
npm run db:push

# 3. Dev Server starten (Port 3000)
npm run dev
```

## API Routes

| Route | Methode | Beschreibung |
|-------|---------|--------------|
| `/api/health` | GET | Health Check |
| `/api/orders` | GET | Alle Bestellungen |
| `/api/orders` | POST | Neue Bestellung |
| `/api/webhooks/stripe` | POST | Stripe Webhooks |

## Umgebungsvariablen

Kopiere `.env.example` nach `.env` in Root und `frontend/`.

Datenbank-Zugang liegt in 1Password unter **"Food-Delivery Postgres"**.
