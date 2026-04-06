# Astacut - Faktencheck-Tool

⚡ **Input:** Text, Bild, Link  
✅ **Output:** Vertrauens-Score (0-100%) + Begründung + Quellen

---

## 🚀 Live Demo

### Telegram Bot
**[@astacutbot](https://t.me/astacutbot)** ← Jetzt testen!

Schicke dem Bot:
- Text → `"Die Erde ist eine Kugel"`
- Link → `https://example.com`
- Bild → Analyse + Manipulation-Check

---

## 🏗️ Architektur

```
┌─────────────────────────────────────────────┐
│           FRONTENDS (Plattformen)           │
├────────────┬────────────┬───────────────────┤
│   Mobile   │  Browser   │     Telegram      │
│  (Expo)    │ Extension  │      Bot          │
└─────┬──────┴─────┬──────┴─────────┬─────────┘
      │            │                │
      └────────────┼────────────────┘
                   │
           ┌───────▼───────┐
           │   API Layer   │
           │ Cloudflare    │
           │ Worker        │
           └───────┬───────┘
                   │
           ┌───────▼───────┐
           │   Business    │
           │   Logic       │
           └───────┬───────┘
                   │
           ┌───────▼───────┐
           │  Data Layer   │
           │  Supabase/DB  │
           └───────────────┘
```

---

## 📦 Packages

| Package | Description | Status |
|---------|-------------|--------|
| `@astacut/shared` | Types, Utils, Scoring | ✅ |
| `@astacut/api` | API Client + Cache | ✅ |
| `@astacut/ui` | React Components | ✅ |
| `@astacut/mobile` | React Native App | ✅ |
| `@astacut/extension` | Browser Extension | ✅ |
| `@astacut/bot` | Telegram Bot | ✅ ✅ LIVE |
| `@astacut/worker` | Cloudflare Worker | ✅ Ready |

---

## 🧪 Test Results

```bash
# E2E Tests - ALL PASSING ✅
✅ Health Check:     {"status":"ok"}
✅ Text (True):       {"score":98,"status":"verified"}
✅ Text (False):      {"score":29,"status":"false"}
✅ Link (Trusted):    {"score":92,"warning":false}
✅ Link (Suspicious): {"score":0,"warning":true}

# Unit Tests
✅ 28 tests passing
```

---

## 🛠️ Tech Stack

- **Monorepo:** Turborepo + pnpm
- **Frontend:** React Native (Expo), React
- **Backend:** Cloudflare Workers, Express
- **Database:** PostgreSQL (Supabase)
- **Testing:** Vitest
- **Build:** tsup, esbuild

---

## 📱 Features

### Phase 1 (MVP) - ✅ Complete
- [x] Text-Check API
- [x] Link-Check API
- [x] Scoring-Algorithmus
- [x] Mobile App Structure
- [x] Unit Tests

### Phase 2 - ✅ Complete
- [x] Browser Extension (Hover tooltips)
- [x] Telegram Bot (@astacutbot)
- [x] Reverse Image Search
- [x] E2E Tests

### Phase 3 - 📋 Roadmap
- [ ] Cloudflare Deploy
- [ ] WhatsApp Integration
- [ ] Offline Cache
- [ ] i18n (Multi-language)

---

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/iamthamanic/astacut.git

# Install
pnpm install

# Dev
pnpm dev

# Test
pnpm test
```

## 🐳 Docker

```bash
# Core stack
cp .env.docker.example .env
docker compose up --build -d postgres api

# API health
curl http://localhost:3333/health
```

Optionale Profile:
- `docker compose --profile bot up -d bot`
- `docker compose --profile clients up mobile-web extension-build`
- `docker compose --profile ai up -d ollama`

Hinweis:
- `postgres` + `api` sind echte Runtime-Container.
- `mobile-web` ist eine Expo-Web-Vorschau.
- `extension-build` erzeugt das Browser-Extension-Artefakt im Docker-Workflow.
- `ollama` läuft optional lokal im gleichen Docker-Stack, ist aber im Repo derzeit noch nicht an die Analysepipeline verdrahtet.

---

## 📄 Documentation

- [Deployment Guide](./docs/DEPLOY.md)
- [API Documentation](./docs/API.md) (TODO)
- [Contributing](./CONTRIBUTING.md) (TODO)

---

## 📝 License

MIT © 2026 Astacut Team

---

**🤖 Try the Bot:** https://t.me/astacutbot
