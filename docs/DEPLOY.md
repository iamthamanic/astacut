# Deployment Guide

## Docker Compose

### 1. Environment vorbereiten
```bash
cp .env.docker.example .env
```

### 2. Core-Stack starten
```bash
docker compose up --build -d postgres api
```

### 3. Health pruefen
```bash
curl http://localhost:3333/health
```

### 4. Optionale Services
```bash
# Telegram Bot
docker compose --profile bot up -d bot

# Expo Web Preview + Extension Build
docker compose --profile clients up mobile-web extension-build

# Lokales Ollama
docker compose --profile ai up -d ollama
```

Hinweis:
- `postgres` initialisiert sich automatisch mit `infra/supabase/migrations/*.sql`
- der API-Container nutzt `POSTGRES_URL` innerhalb des Compose-Netzwerks
- der Bot startet nur, wenn `TELEGRAM_BOT_TOKEN` gesetzt ist
- `ollama` ist optional und aktuell noch nicht an Worker oder Mobile angebunden

## Cloudflare Worker Deploy

### 1. Token erstellen
Gehe zu https://dash.cloudflare.com/profile/api-tokens
- Create Token
- Template: "Edit Cloudflare Workers"
- Copy Token

### 2. Deploy
```bash
cd services/worker
export CLOUDFLARE_API_TOKEN=dein_token_hier
pnpm exec wrangler deploy --env production
```

### 3. URL erhalten
Output zeigt: `https://astacut-api.dein-account.workers.dev`

### 4. API testen
```bash
curl https://astacut-api.dein-account.workers.dev/health
```

---

## Telegram Bot

### Bot läuft bereits! 🤖
**Link:** https://t.me/astacutbot

### Lokal starten (falls nötig)
```bash
cd services/bot
export TELEGRAM_BOT_TOKEN=dein_token_hier
export ASTACUT_API_URL=http://localhost:3333
pnpm dev
```

### Webhook Mode (für Cloudflare)
```bash
# In Worker setzen
export WEBHOOK_URL=https://astacut-api.../webhook
```

---

## Mobile App

### Build
```bash
cd apps/mobile
export EXPO_PUBLIC_API_URL=https://deine-api-url
npx expo build:android
```

### Oder Preview
```bash
npx expo start
```

---

## Browser Extension

### Build
```bash
cd apps/extension
pnpm build
```

### Installieren
- Chrome öffnen
- `chrome://extensions/`
- Developer Mode an
- "Load unpacked" → `apps/extension/dist` Ordner

---

## PostgreSQL Persistence

### Lokal mit PostgreSQL
1. PostgreSQL bereitstellen
2. Migrationen aus `infra/supabase/migrations/*.sql` anwenden
3. `POSTGRES_URL` fuer den lokalen API-Server setzen

```bash
cd services/worker
export POSTGRES_URL=postgresql://user:password@localhost:5432/astacut
pnpm dev
```

### Cloudflare Worker mit PostgreSQL
Cloudflare dokumentiert fuer Workers aktuell `Hyperdrive + pg` als empfohlenen Pfad fuer PostgreSQL.

1. PostgreSQL bereitstellen
2. Migrationen aus `infra/supabase/migrations/*.sql` anwenden
3. Hyperdrive an die Datenbank binden
4. Im Worker steht dann `env.HYPERDRIVE.connectionString` zur Verfuegung

Hinweis:
- lokaler Node-Server nutzt `POSTGRES_URL`
- Worker-Deploy nutzt `HYPERDRIVE`

---

## Status

- ✅ Phase 1: MVP Complete
- ✅ Phase 2: Extension + Bot + Image Search
- ⏳ Phase 3: Cloudflare Deploy + Production API

**Letzter Commit:** `4ed7a745` auf GitHub
