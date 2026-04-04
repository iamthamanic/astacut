# Astacut MVP

Faktencheck-Tool gegen Falschinformationen - MVP Version 1.0.0

## Was ist Astacut?

Astacut ist ein universelles Faktencheck-Tool, das auf jeder Plattform funktioniert:
- **Input:** Text, Bild, Link
- **Output:** Vertrauens-Score (0-100%) + Begründung + Quellen

## Architektur

```
astacut/
├── packages/
│   ├── shared/      # Business Logic (Types, Utils, Scoring)
│   ├── api/         # API Client + Cache
│   └── ui/          # Shared React Components
├── apps/
│   └── mobile/      # React Native (Expo)
├── services/
│   └── worker/      # Cloudflare Worker API
├── infra/
│   └── supabase/    # Database Schema + Migrations
└── e2e/             # E2E Tests
```

## Features (MVP)

- ✅ **Text-Check**: Behauptungen gegen Fakten-DB prüfen
- ✅ **Link-Check**: Domain-Reputation prüfen
- ⚠️ **Bild-Check**: Mock-Implementierung (vollständig in Phase 2)
- ✅ **Cross-Platform**: Shared Packages für Mobile + Web
- ✅ **API**: Cloudflare Worker mit Express-Fallback
- ✅ **Tests**: 28 Unit-Tests + E2E-Tests

## Tech Stack

| Komponente | Technologie |
|------------|-------------|
| Monorepo | Turborepo + pnpm |
| Shared | TypeScript + tsup |
| Mobile | React Native (Expo) |
| API | Cloudflare Workers / Express |
| Database | PostgreSQL (Supabase) |
| UI | React Native Paper |

## Installation

```bash
# Dependencies installieren
pnpm install

# Packages bauen
pnpm build

# Tests laufen lassen
pnpm test
```

## Lokale Entwicklung

```bash
# API Server starten
cd services/worker
pnpm dev

# Server läuft auf http://localhost:3333
```

## API Endpunkte

### POST /check-text
```json
{
  "text": "Die Erde ist eine Kugel"
}
```

Response:
```json
{
  "claimId": "...",
  "score": 98,
  "status": "verified",
  "explanation": "Hoch vertrauenswürdig...",
  "sources": [...]
}
```

### POST /check-link
```json
{
  "url": "https://example.com"
}
```

Response:
```json
{
  "domain": "example.com",
  "domainScore": 92,
  "warning": false,
  "explanation": "Domain ist vertrauenswürdig"
}
```

## Tests

```bash
# Unit Tests
pnpm test --filter=@astacut/shared

# E2E Tests (Server muss laufen)
cd e2e
pnpm test
```

## CI/CD

GitHub Actions Workflow:
- Type Check
- Lint
- Tests
- Build
- Deploy Worker (main branch)

## Nächste Schritte (Phase 2)

1. **Bild-Check**: Reverse Image Search + Manipulation-Erkennung
2. **Offline-Cache**: AsyncStorage für Mobile
3. **Nutzer-Feedback**: 👍/👎 Buttons
4. **Mehr Datenquellen**: Wikidata, FactCheck.org API
5. **Browser Extension**: WXT + Content Scripts

## Lizenz

MIT

## Erstellt

2026-04-04 - MVP Sprint (3 Tage)
