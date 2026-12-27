# Food Delivery SaaS

Vollständige Fullstack Food-Delivery-Anwendung. Kunden bestellen bei Restaurants, Restaurants verwalten ihr Menü, Admins steuern Freigaben und Bestellungen.

**Live URL:** https://food-delivery-plantone.vercel.app  
**GitHub:** https://github.com/Gigi1984P/food-delivery

---

## Inhaltsverzeichnis

- [Stack](#stack)
- [Projektstruktur](#projektstruktur)
- [Features](#features)
- [Rollen & Berechtigungen](#rollen--berechtigungen)
- [Schnellstart](#schnellstart)
- [Umgebungsvariablen](#umgebungsvariablen)
- [Datenbank-Schema](#datenbank-schema)
- [API-Endpunkte](#api-endpunkte)
- [Deployment](#deployment)
- [Demo-Daten](#demo-daten)
- [Troubleshooting](#troubleshooting)

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Backend API | Next.js API Routes (Route Handlers) |
| Datenbank | PostgreSQL (extern: n8p6.your-database.de), Drizzle ORM |
| Auth | JWT (jose, HS256, 7 Tage), bcryptjs (Salt Rounds 12) |
| Payments | Stripe (Test-Modus) – Checkout Sessions + Webhooks |
| E-Mail | Resend (onboarding@resend.dev) |
| Bild-Upload | UploadThing |
| Tabellen | TabulatorJS |
| Monorepo | npm workspaces |
| Hosting | Vercel |

---

## Projektstruktur

```
food-delivery/
├── frontend/
│   ├── src/app/
│   │   ├── api/                    # API Routes (alle Endpunkte)
│   │   ├── (routes)/               # Seiten (page.tsx)
│   │   ├── components/             # React Komponenten
│   │   ├── auth/                   # AuthContext
│   │   └── globals.css
│   ├── public/                     # Statische Assets (Icons, SVGs)
│   └── package.json
├── packages/
│   ├── database/                   # Drizzle Schema, Migrations, DB-Client
│   │   ├── src/schema.ts
│   │   └── src/db.ts
│   └── stripe/                     # Lazy Stripe Client
│       └── src/index.ts
├── infra/                          # Deployment Scripts
├── README.md
├── package.json                    # Workspace Root
└── package-lock.json
```

---

## Features

### Kunden (Customer)
- ✅ PLZ-basierte Restaurants-Suche auf der Landingpage
- ✅ Restaurants durchstöbern mit Sortierung (Name, Bewertung)
- ✅ Restaurant-Detailseite mit Menü, Öffnungszeiten, Lieferzeit, Bewertungen
- ✅ Warenkorb mit Artikelzähler
- ✅ Checkout mit Stripe (Test-Modus)
- ✅ Adress-Auswahl aus gespeicherten Adressen
- ✅ Gutschein-Codes anwenden
- ✅ Bestellhistorie mit Tracking-Fortschrittsbalken
- ✅ Bestelldetail-Seite
- ✅ Bestellungen stornieren (sofern noch nicht in Zubereitung)
- ✅ Bewertungen abgeben
- ✅ Favoriten speichern
- ✅ Dark Mode Toggle
- ✅ Passwort-Reset via E-Mail

### Restaurants (Restaurant Owner)
- ✅ Einheitliches Login (kein separater Link)
- ✅ Restaurant-Dashboard: Nur eigene Bestellungen
- ✅ Bestellstatus aktualisieren (Empfangen → Zubereitung → Unterwegs → Geliefert)
- ✅ **Menü-Verwaltung** auf separater Seite `/restaurant-menu`
  - TabulatorJS-Tabelle mit Sortierung, Pagination, Spalten-Verschiebung
  - **Inline-Bearbeitung**: Name, Beschreibung, Kategorie, Preis direkt in der Zelle
  - Gerichte hinzufügen (mit Bild-Upload)
  - Verfügbarkeit toggeln
- ✅ **Einstellungen** auf `/profile`:
  - Logo (Quadratisch) hochladen
  - Banner (Breit) hochladen
  - Restaurant-Details bearbeiten (Name, Beschreibung, Adresse, Telefon, Lieferzeit)
  - Öffnungszeiten für alle 7 Tage editierbar
- ✅ Sidebar-Navigation nach Login (rollenbasiert)

### Admin
- ✅ Einheitliches Login
- ✅ Dashboard mit Statistiken (Umsatz, Bestellungen, Restaurants, Nutzer)
- ✅ Bestellungsverwaltung mit Pagination
- ✅ Restaurant-Freigabe (`isApproved`)
- ✅ Benutzerverwaltung mit Pagination
- ✅ Coupons erstellen/verwalten
- ✅ Notifications (SSE Badge + Tab)
- ✅ Umsatzstatistiken / Charts

### Allgemein
- ✅ Responsive Design
- ✅ Rate Limiting (100 req/min pro IP)
- ✅ PWA Manifest (SVG Icons)
- ✅ Custom 404 Seite
- ✅ Impressum & Datenschutz
- ✅ Server-Sent Events (SSE) für Echtzeit-Updates
- ✅ E-Mail-Benachrichtigungen (Bestellbestätigung, Status-Updates, Passwort-Reset)

---

## Rollen & Berechtigungen

| Route | Gast | Customer | Restaurant | Admin |
|-------|------|----------|------------|-------|
| `/` (Landingpage) | ✅ | ✅ | ✅ | ✅ |
| `/restaurants` | ✅ | ✅ | ✅ | ✅ |
| `/restaurants/[id]` | ✅ | ✅ | ✅ | ✅ |
| `/cart`, `/checkout` | ✅ | ✅ | ✅ | ✅ |
| `/login`, `/register` | ✅ | ✅ | ✅ | ✅ |
| `/orders` | ❌ | ✅ (eigene) | ✅ (eigene) | ✅ (alle) |
| `/orders/[id]` | ❌ | ✅ (eigene) | ❌ | ✅ |
| `/profile` | ❌ | ✅ (Adressen) | ✅ (Adressen + Restaurant) | ✅ (Adressen) |
| `/restaurant-dashboard` | ❌ | ❌ | ✅ | ❌ |
| `/restaurant-menu` | ❌ | ❌ | ✅ | ❌ |
| `/admin` | ❌ | ❌ | ❌ | ✅ |
| `/forgot-password`, `/reset-password` | ✅ | ✅ | ✅ | ✅ |
| `/impressum`, `/datenschutz` | ✅ | ✅ | ✅ | ✅ |

---

## Schnellstart

### Voraussetzungen
- Node.js 20+
- PostgreSQL Datenbank (extern oder lokal)

### Installation

```bash
# 1. Repository klonen
git clone https://github.com/Gigi1984P/food-delivery.git
cd food-delivery

# 2. Abhängigkeiten installieren
npm install

# 3. Umgebungsvariablen konfigurieren (siehe Abschnitt unten)
cp frontend/.env.example frontend/.env
# .env Datei mit den Werten füllen

# 4. Datenbank-Schema pushen
npm run db:push

# 5. Dev Server starten
npm run dev
# Öffnet http://localhost:3000
```

---

## Umgebungsvariablen

Erstelle `frontend/.env` (und `.env` im Root für DB-Push):

```bash
# Datenbank
DATABASE_URL=postgresql://USER:PASS@HOST:PORT/DB_NAME

# Auth
JWT_SECRET=dein-jwt-secret-mindestens-32-zeichen

# Stripe (Test-Modus)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend (E-Mail)
RESEND_API_KEY=re_...

# UploadThing (Bild-Upload)
UPLOADTHING_TOKEN=sk_live_...

# API
NEXT_PUBLIC_API_URL=https://food-delivery-plantone.vercel.app
```

> **Hinweis:** Produktions-Credentials liegen im 1Password Vault `hermes_01`.

---

## Datenbank-Schema

### Tabellen

| Tabelle | Beschreibung |
|---------|--------------|
| `users` | Alle Benutzer (Customer, Restaurant, Admin). Rollen: `customer`, `restaurant`, `admin` |
| `restaurants` | Restaurant-Profile mit Owner-Referenz, Adresse, Koordinaten, Öffnungszeiten, Freigabe-Status |
| `menuItems` | Gerichte mit Name, Beschreibung, Preis, Kategorie, Bild, Verfügbarkeit |
| `orders` | Bestellungen mit Kunde, Restaurant, Gesamtbetrag, Status, Zahlungsstatus |
| `orderItems` | Einzelpositionen pro Bestellung (Gericht, Menge, Preis) |
| `reviews` | Bewertungen von Kunden für Restaurants |
| `userAddresses` | Gespeicherte Lieferadressen der Kunden |
| `openingHours` | Öffnungszeiten pro Restaurant und Wochentag |
| `favorites` | Favorisierte Restaurants pro Nutzer |
| `coupons` | Gutschein-Codes mit Wert, Typ (fixed/percent), Ablaufdatum, Nutzungslimit |
| `couponUsages` | Verwendete Gutscheine pro Bestellung |
| `notifications` | Admin-Notifications (z.B. neue Restaurant-Registrierung) |
| `passwordResets` | Passwort-Reset Tokens mit Ablaufzeit |
| `emailLogs` | Protokoll versandter E-Mails |

### Enums

| Enum | Werte |
|------|-------|
| `userRoleEnum` | `customer`, `restaurant`, `admin` |
| `orderStatusEnum` | `received`, `preparing`, `out_for_delivery`, `delivered`, `cancelled`, `archived` |
| `paymentStatusEnum` | `paid`, `pending`, `failed`, `refunded` |

---

## API-Endpunkte

### Authentifizierung

| Route | Methode | Beschreibung |
|-------|---------|--------------|
| `/api/auth/register` | POST | Registrierung (Customer oder Restaurant) |
| `/api/auth/login` | POST | Login für alle Rollen |
| `/api/auth/me` | GET | Aktueller Nutzer |
| `/api/auth/forgot-password` | POST | Passwort-Reset E-Mail senden |
| `/api/auth/reset-password` | POST | Passwort mit Token zurücksetzen |

### Restaurants

| Route | Methode | Beschreibung |
|-------|---------|--------------|
| `/api/restaurants` | GET | Alle Restaurants (mit PLZ-Filter, Sortierung) |
| `/api/restaurants` | POST | Neues Restaurant erstellen |
| `/api/restaurants/search?q=...` | GET | Restaurantsuche nach Name/Kategorie |
| `/api/restaurants/[id]` | GET | Restaurant-Details |
| `/api/restaurants/[id]/menu` | GET | Menü des Restaurants |
| `/api/restaurants/[id]/menu` | POST | Gericht hinzufügen |
| `/api/restaurants/[id]/menu/[menuItemId]` | PATCH | Gericht bearbeiten (Inline-Editing) |
| `/api/restaurants/[id]/hours` | GET/PATCH | Öffnungszeiten |
| `/api/restaurants/[id]/settings` | PATCH | Restaurant-Details aktualisieren |
| `/api/restaurants/[id]/image` | PATCH | Logo/Banner hochladen |
| `/api/restaurants/[id]/reviews` | GET | Bewertungen |

### Bestellungen

| Route | Methode | Beschreibung |
|-------|---------|--------------|
| `/api/orders` | GET | Bestellungen (rolleabhängig gefiltert) |
| `/api/orders` | POST | Neue Bestellung |
| `/api/orders/[id]` | GET | Bestelldetails |
| `/api/orders/[id]/status` | PATCH | Status aktualisieren |
| `/api/orders/[id]/cancel` | POST | Bestellung stornieren |

### Kunde

| Route | Methode | Beschreibung |
|-------|---------|--------------|
| `/api/me/addresses` | GET/POST | Adressen verwalten |
| `/api/me/phone` | PATCH | Telefonnummer aktualisieren |
| `/api/favorites` | GET/POST | Favoriten verwalten |
| `/api/reviews` | POST | Bewertung abgeben |

### Admin

| Route | Methode | Beschreibung |
|-------|---------|--------------|
| `/api/admin/stats` | GET | Dashboard-Statistiken |
| `/api/admin/orders` | GET | Alle Bestellungen (mit Pagination) |
| `/api/admin/users` | GET | Alle Nutzer (mit Pagination) |
| `/api/admin/coupons` | GET/POST | Coupons verwalten |
| `/api/admin/restaurants` | GET | Restaurants mit Freigabe-Status |

### Sonstige

| Route | Methode | Beschreibung |
|-------|---------|--------------|
| `/api/checkout` | POST | Stripe Checkout Session erstellen |
| `/api/webhooks/stripe` | POST | Stripe Webhook (checkout.session.completed) |
| `/api/sse` | GET | Server-Sent Events |
| `/api/notifications` | GET/PATCH | Admin-Notifications |
| `/api/uploadthing` | POST | Bild-Upload via UploadThing |
| `/api/coupons/validate` | POST | Gutschein validieren |
| `/api/my-restaurant` | GET | Eigene Restaurant-Daten inkl. Menü |

---

## Deployment

### Vercel

```bash
# Push auf master triggert automatisches Deployment
GIT_SSH_COMMAND="ssh -o IdentitiesOnly=yes -i /opt/data/.ssh/fooddelivery_deploy_key" git push origin master
```

**Vercel Projekt-ID:** `prj_Bmmao2Tb245j33esQKQxvHPCs6W0`

**Wichtige Vercel Env-Vars:**
- `DATABASE_URL`
- `JWT_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `UPLOADTHING_TOKEN`
- `NEXT_PUBLIC_API_URL`

### Datenbank-Schema aktualisieren

```bash
npm run db:push
```

---

## Demo-Daten

### Demo-Restaurants (Napoli)

| Ristorante | Login E-Mail | Passwort |
|-----------|-------------|----------|
| L'Antica Pizzeria da Michele | `owner-michele-napoli@fooddelivery.test` | `Demo123!` |
| Sorbillo | `owner-sorbillo-napoli@fooddelivery.test` | `Demo123!` |
| Pizzeria Starita | `owner-starita-napoli@fooddelivery.test` | `Demo123!` |
| Trattoria Nennella | `owner-nennella-napoli@fooddelivery.test` | `Demo123!` |
| Osteria Il Bellini | `owner-bellini-napoli@fooddelivery.test` | `Demo123!` |
| Antica Pizzeria Port'Alba | `owner-portalba-napoli@fooddelivery.test` | `Demo123!` |

### Demo-Clienti

| Cliente | Login E-Mail | Passwort |
|---------|-------------|----------|
| Marco Rossi | `demo-marco-napoli@fooddelivery.test` | `Demo123!` |
| Giulia Bianchi | `demo-giulia-napoli@fooddelivery.test` | `Demo123!` |

### Admin-Zugang

| Admin | Login E-Mail | Passwort |
|-------|-------------|----------|
| Admin Napoli | `admin-napoli@fooddelivery.test` | `Demo123!` |

> **Hinweis:** Alle Demo-Daten liegen in Napoli mit echten CAP (80121–80147).

---

## Troubleshooting

| Problem | Lösung |
|---------|--------|
| `module_not_found` bei Build | `npm install` aus Root ausführen; Lockfile committen |
| Build Timeout auf Vercel | Betroffene Page zu Client Component (`'use client'`) umwandeln |
| Stripe Build-Crash | `getStripe()` Lazy-Init verwenden, keine globale Instanz |
| Sidebar sichtbar ohne Login | AuthContext `isLoading` State prüfen; erst rendern wenn Token gelesen |
| UploadThing 404 | `UPLOADTHING_TOKEN` Env-Var prüfen (muss mit `sk_live_` beginnen) |
| Resend E-Mail nicht ankommen | Test-Empfänger auf `@resend.dev` Domain verwenden oder eigene Domain verifizieren |
| TabulatorJS unformatiert | CSS muss global importiert sein (`globals.css` oder `<link>`) |
| GitHub Push 403 | SSH Deploy Key verwenden statt HTTPS Token |

---

## Architektur-Entscheidungen

1. **Kein Express-Backend** – Next.js API Routes ersetzen Express, single deployment auf Vercel.
2. **Einheitliches Login** – Alle Rollen nutzen `/login`, rollenbasierte Weiterleitung nach Auth.
3. **Client Components für DB-Zugriff** – Server Components mit direktem DB-Fetch verursachen Vercel-Timeouts (>60s).
4. **Lazy Stripe Initialisierung** – `getStripe()` Factory statt globaler Instanz verhindert Build-Crash ohne Env-Vars.
5. **UploadThing statt Vercel Blob** – Vercel Blob REST API returned 404 (Plan-Beschränkung).
6. **SVG Icons statt PNG** – Skalierbar, keine externen Bilder nötig, keine Download-Errors im PWA Manifest.
7. **TabulatorJS statt Custom-Tabelle** – Inline-Editing, Sortierung, Pagination, Spalten-Verschiebung out-of-the-box.

---

## Maintainer

**Gianluigi Plantone**
- E-Mail: info@gianluigi-plantone.de
- GitHub: [Gigi1984P](https://github.com/Gigi1984P)

---

## Lizenz

MIT
