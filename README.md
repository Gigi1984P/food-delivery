# Food Delivery

Fullstack SaaS für Food Delivery.

## Stack

| Layer        | Tech                                   |
|--------------|----------------------------------------|
| Frontend     | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Backend API  | Express.js 4, TypeScript               |
| Datenbank    | PostgreSQL (extern: n8p6.your-database.de), Drizzle ORM |
| Payments     | Stripe                                 |
| Monorepo     | npm workspaces                         |

## Ordnerstruktur

```
food-delivery/
├── frontend/               # Next.js App
├── backend/                # Express API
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

# 3. Backend starten (Port 3001)
npm run dev -w backend

# 4. Frontend starten (Port 3000)
npm run dev -w frontend
```

## Umgebungsvariablen

Kopiere `.env.example` nach `.env` in Root, `frontend/` und `backend/`.

Datenbank-Zugang liegt in 1Password unter **"Food-Delivery Postgres"**.
