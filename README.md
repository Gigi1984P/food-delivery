# Food Delivery

Fullstack SaaS für Food Delivery.

## Stack

| Layer        | Tech                                   |
|--------------|----------------------------------------|
| Frontend     | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Backend API  | Express.js 4, TypeScript               |
| Datenbank    | PostgreSQL 16, Drizzle ORM             |
| Payments     | Stripe                                 |
| Monorepo     | npm workspaces                         |

## Ordnerstruktur

```
food-delivery/
├── docker-compose.yml      # PostgreSQL + pgAdmin
├── frontend/               # Next.js App
├── backend/                # Express API
├── packages/
│   ├── database/           # Drizzle Schema & Migrations
│   └── stripe/             # Shared Stripe Client & Webhooks
└── infra/                  # Deployment Scripts
```

## Schnellstart

```bash
# 1. Datenbank starten
docker compose up -d

# 2. Abhängigkeiten installieren
npm install

# 3. DB Schema pushen
cd packages/database && npx drizzle-kit push

# 4. Backend starten (Port 3001)
cd backend && npm run dev

# 5. Frontend starten (Port 3000)
cd frontend && npm run dev
```

## Umgebungsvariablen

Kopiere `.env.example` nach `.env` in `frontend/`, `backend/` und Root.
