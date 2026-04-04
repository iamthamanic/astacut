# Deployment Guide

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
export TELEGRAM_BOT_TOKEN=8753336783:AAGBUlwjEyTzcKigYLCFOk5HYe5cNUyb3P0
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

## Supabase Database (Optional)

### Setup
1. https://supabase.com → New Project
2. SQL Editor → Paste: `infra/supabase/migrations/001_initial_schema.sql`
3. Connection String kopieren
4. In Wrangler secrets setzen

---

## Status

- ✅ Phase 1: MVP Complete
- ✅ Phase 2: Extension + Bot + Image Search
- ⏳ Phase 3: Cloudflare Deploy + Production API

**Letzter Commit:** `42d19a35` auf GitHub
