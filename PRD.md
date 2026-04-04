# Astacut - Product Requirements Document

## 1. Context & Vision

### 1.1 Inspiration
Astacut ist inspiriert von Asta aus dem Anime Black Clover. Wie Asta mit seinem Anti-Magie-Schwert jede Magie zerschneiden kann, egal wie stark sie ist, soll Astacut jede Falschinformation durchschneiden - egal wie überzeugend sie verpackt ist.

### 1.2 Mission
**Den Nebel der Falschinformationen besiegen.** Ein Tool für jeden, um schnell und einfach die Wahrheit zu erkennen - von Teenagern bis zu nicht-tech-affinen Rentnern.

### 1.3 Kernwerte
- **Monkey-Proof**: Einfacher geht's nicht
- **Universal**: Überall verfügbar (Browser, iOS, Android)
- **Privat**: Keine Accounts, keine Tracking
- **Transparent**: Offene Datenquellen, nachvollziehbare Ergebnisse

---

## 2. Problem Statement

### 2.1 Das Problem
In der digitalen Welt wird Information schnell verbreitet - aber nicht jede Information ist korrekt:

- **Deepfakes**: Realistisch gefälschte Videos/Bilder
- **Clickbait**: Emotional aufgeladene Headlines ohne Substanz
- **Viral Fakes**: Wiederaufgewärmte alte Inhalte mit neuem Kontext
- **Manipulation**: Aus dem Zusammenhang gerissene Zitate
- **Unglaubwürdige Quellen**: Seiten ohne Impressum, Verifikation oder Reputation

### 2.2 Warum existierende Lösungen nicht ausreichen
- **Manuelle Faktenchecks**: Zu langsam, skalieren nicht
- **Browser-Extensions**: Meist nur Text, nicht mobil
- **Mobile Apps**: Oft kostenpflichtig oder mit Werbung
- **KI-Tools**: Verkaufen Nutzerdaten, Black-Box

### 2.3 Wer leidet darunter?
- **Jugendliche**: Wenig Medienkompetenz, glauben viralen Content
- **Ältere Menschen**: Wissen nicht, wie man Quellen prüft
- **Journalisten**: Müssen schnell Fakten verifizieren
- **Lehrer**: Wollen Schülern Werkzeuge an die Hand geben

---

## 3. Solution

### 3.1 Produktbeschreibung
Astacut ist ein universelles Faktencheck-Tool, das auf jeder Plattform funktioniert:

**Input:** Text, Bild, Link, Video
**Output:** Vertrauens-Score (0-100%) + Begründung + Quellen

### 3.2 Kernfeatures

| Feature | Beschreibung | Priorität |
|---------|--------------|-----------|
| **Text-Check** | Behauptungen gegen Fakten-DB prüfen | P0 |
| **Bild-Check** | Reverse Image Search + Manipulation-Erkennung | P0 |
| **Link-Check** | Domain-Reputation + Meta-Analyse | P0 |
| **Video-Check** | Thumbnail + Audio-Transkription | P1 |
| **Offline-Cache** | Letzte Ergebnisse lokal speichern | P1 |
| **Share-Sheet** | Native Teilen-Funktion auf Mobile | P0 |
| **Overlay** | Unaufdringliche Anzeige in Apps | P0 |

### 3.3 Unique Selling Points

1. **Keine Accounts**: Installieren → Loslegen
2. **Cross-Platform**: Browser + iOS + Android, gleiche UX
3. **Transparent**: Alle Quellen sichtbar, nachprüfbar
4. **Privacy-First**: Keine Datenverkauf, keine Tracking
5. **Open Source**: Community kann mithelfen

---

## 4. User Journey

### 4.1 Primäre Personas

#### Persona 1: Sarah (17, Schülerin)
- **Kontext**: Nutzt TikTok, Instagram, WhatsApp
- **Problem**: Teilt oft Fakes unbewusst weiter
- **Ziel**: Schnell checken, bevor sie teilt
- **Technik-Level**: Mittel (Smartphone-native)

#### Persona 2: Hans (68, Rentner)
- **Kontext**: Nutzt Facebook, liest News-Websites
- **Problem**: Schwierig zu erkennen, was echt ist
- **Ziel**: Sicherheit vor Betrug/Fakenews
- **Technik-Level**: Anfänger (braucht absolute Einfachheit)

#### Persona 3: Lisa (32, Journalistin)
- **Kontext**: Recherchiert für Artikel
- **Problem**: Muss schnell Quellen verifizieren
- **Ziel**: Effizientes Fact-Checking
- **Technik-Level**: Hoch (braucht Details)

### 4.2 User Flows

#### Flow A: Text-Check (Primärer Use Case)

```
[Sarah sieht Tweet: "Erde ist flach! NASA lügt!"]
            ↓
    [Teilen-Button drücken]
            ↓
    [Astacut auswählen]
            ↓
    [App öffnet automatisch]
            ↓
┌─────────────────────────────────────────┐
│  ⚡ Analyse läuft... (2 Sekunden)      │
│  [Progress Bar]                         │
└─────────────────────────────────────────┘
            ↓
┌─────────────────────────────────────────┐
│  🔴 NIEDRIGES VERTRAUEN (8%)            │
│                                         │
│  "Erde ist flach" ist eine bekannte      │
│  Falschbehauptung.                      │
│                                         │
│  🗂️ Quellen:                            │
│  • NASA Fotos                          │
│  • Wikipedia (Erde)                     │
│  • FactCheck.org (2023)                 │
│                                         │
│  [Warum?] [Teilen] [Schließen]          │
└─────────────────────────────────────────┘
            ↓
    [Sarah entscheidet: Nicht teilen]
```

#### Flow B: Bild-Check

```
[Hans bekommt WhatsApp-Bild: "SCHOCK: Impfschäden!"]
            ↓
    [Lange auf Bild drücken]
            ↓
    [Teilen → Astacut]
            ↓
┌─────────────────────────────────────────┐
│  🖼️ BILD ANALYSE                        │
│                                         │
│  🔴 Achtung: Bekanntes Bild!              │
│                                         │
│  Dieses Bild zirkuliert seit 2021       │
│  mit falscher Beschriftung.             │
│                                         │
│  Original: Grippe-Impfung 2019            │
│  [Original-Link ansehen]                │
│                                         │
│  📊 Vertrauen: 15%                      │
└─────────────────────────────────────────┘
```

#### Flow C: Link-Check (Browser Extension)

```
[Lisa klickt dubiosen Link]
            ↓
    [Astacut-Overlay erscheint]
            ↓
┌─────────────────────────────────────────┐
│  🚫 WARNUNG                             │
│                                         │
│  Diese Website ist unbekannt            │
│  und wurde 23x gemeldet.                │
│                                         │
│  • Domain: 45 Tage alt                  │
│  • Kein Impressum gefunden              │
│  • Keine Verifizierung                  │
│                                         │
│  [Trotzdem öffnen] [Abbrechen]          │
└─────────────────────────────────────────┘
```

### 4.3 Edge Cases

| Szenario | Verhalten |
|----------|-----------|
| Kein Internet | "Offline-Modus: Nur lokale Daten" + [Speichern für später] |
| Unbekannter Inhalt | "Unbekannt: Keine Daten vorhanden" + [Community fragen] |
| Mehrdeutiges Ergebnis | "Unsicher: Widersprüchliche Quellen" + [Details] |
| Server-Fehler | "Bitte später erneut versuchen" + [Offline-Daten anzeigen] |

---

## 5. Akzeptanzkriterien

### 5.1 Functional Requirements

| ID | Anforderung | Priorität |
|----|-------------|-----------|
| F-001 | User kann Text teilen und prüfen | P0 |
| F-002 | User kann Bild teilen und prüfen | P0 |
| F-003 | User kann Link prüfen (Browser) | P0 |
| F-004 | Ergebnis zeigt Vertrauens-Score (0-100%) | P0 |
| F-005 | Ergebnis zeigt Quellen mit Links | P0 |
| F-006 | Keine Account-Erstellung nötig | P0 |
| F-007 | App funktioniert auf iOS und Android | P0 |
| F-008 | Extension funktioniert in Chrome, Firefox, Safari | P0 |
| F-009 | Teilen-Integration nativ (Share Sheet) | P0 |
| F-010 | Offline: Lokaler Cache für letzte 100 Checks | P1 |
| F-011 | Nutzer können Feedback geben (👍/👎) | P1 |
| F-012 | Videos: Thumbnail + Titel-Check | P1 |
| F-013 | Dark Mode Support | P2 |

### 5.2 Non-Functional Requirements

| ID | Anforderung | Zielwert |
|----|-------------|----------|
| NF-001 | App-Start | < 2 Sekunden |
| NF-002 | Analyse-Dauer | < 3 Sekunden (90% der Fälle) |
| NF-003 | App-Größe | < 50 MB (Mobile) |
| NF-004 | Extension-Größe | < 5 MB |
| NF-005 | Barrierefreiheit | WCAG 2.1 Level AA |
| NF-006 | Datenschutz | Keine Nutzerdaten speichern |
| NF-007 | Verfügbarkeit | 99.9% Uptime |

### 5.3 Definition of Done (MVP)

- [ ] Alle P0-Features implementiert
- [ ] Tests auf iPhone SE (kleiner Bildschirm)
- [ ] Tests mit Screen Reader
- [ ] 3 Nutzer-Tests mit Persona 2 (Hans, 68)
- [ ] Keine kritischen Bugs
- [ ] Performance-Tests < 3s
- [ ] Datenschutz-Check bestanden
- [ ] App Store / Play Store Guidelines erfüllt

---

## 6. Technical Architecture

### 6.1 Repository Structure (Monorepo)

```
astacut/
├── .github/
│   └── workflows/          # CI/CD
├── apps/
│   ├── extension/          # Browser Extension (WXT)
│   │   ├── src/
│   │   │   ├── content/    # Content scripts
│   │   │   ├── popup/      # Popup UI
│   │   │   ├── background/ # Service worker
│   │   │   └── shared/     # Extension-only shared
│   │   └── wxt.config.ts
│   │
│   └── mobile/             # React Native (Expo)
│       ├── src/
│       │   ├── app/        # Expo Router
│       │   ├── components/ # UI components
│       │   ├── screens/    # Screen components
│       │   ├── hooks/      # Custom hooks
│       │   └── services/   # API, Storage
│       └── app.json
│
├── packages/
│   ├── shared/             # Shared business logic
│   │   ├── src/
│   │   │   ├── types/      # TypeScript interfaces
│   │   │   ├── utils/      # Pure functions
│   │   │   ├── scoring/    # Score calculation
│   │   │   └── constants/  # Config
│   │   └── package.json
│   │
│   ├── ui/                 # Shared UI components
│   │   ├── src/
│   │   │   ├── components/ # Button, Card, Score
│   │   │   ├── theme/      # Colors, typography
│   │   │   └── icons/      # SVG icons
│   │   └── package.json
│   │
│   └── api/                # API client
│       ├── src/
│       │   ├── client/     # Supabase client
│       │   ├── endpoints/  # API calls
│       │   └── cache/      # Local cache logic
│       └── package.json
│
├── services/
│   └── scraper/            # Python data scraper
│       ├── src/
│       │   ├── sources/    # Wikidata, FactCheck, etc.
│       │   ├── embeddings/ # Vector generation
│       │   └── scheduler/  # Cron jobs
│       └── requirements.txt
│
├── infra/
│   └── supabase/
│       ├── migrations/     # SQL migrations
│       ├── functions/      # Edge functions
│       └── seed.sql        # Initial data
│
├── docs/                   # Documentation
├── turbo.json             # Turborepo config
└── package.json
```

### 6.2 Code Architecture Principles

#### SOLID

| Prinzip | Umsetzung |
|---------|-----------|
| **S**ingle Responsibility | Jede Komponente hat einen Zweck (Button ≠ API-Client) |
| **O**pen/Closed | Features erweiterbar via Interface, nicht Änderung |
| **L**iskov Substitution | Mock-Implementierungen für Tests |
| **I**nterface Segregation | Kleine, fokussierte Interfaces |
| **D**ependency Inversion | Abhängigkeiten injizieren, nicht hardcoden |

#### DRY (Don't Repeat Yourself)

```typescript
// ❌ Falsch: Gleiche Logik in jedem App
function calculateScore(data) { /* ... */ }

// ✅ Richtig: Im shared Package
import { calculateScore } from '@astacut/shared';
```

#### KISS (Keep It Simple, Stupid)

- Max 200 Zeilen pro Datei
- Max 3 Parameter pro Funktion
- Keine verschachtelten Conditionals > 3 Ebenen
- Kommentare nur für "Warum", nicht für "Was"

### 6.3 Tech Stack

#### Backend

| Komponente | Technologie | Grund |
|------------|-------------|-------|
| Database | PostgreSQL 15 + pgvector | Vektor-Suche |
| Platform | Supabase Free | Einfach, Auth optional |
| API | Cloudflare Workers | Edge, schnell |
| Embeddings | sentence-transformers | all-MiniLM-L6-v2 |
| Scraper | Python + Scrapy | Flexibel |

#### Frontend

| Komponente | Technologie | Grund |
|------------|-------------|-------|
| Mobile | React Native (Expo) | iOS + Android, eine Codebase |
| Extension | WXT + TypeScript | Modern, hot-reload |
| Shared | TypeScript + tsup | Cross-platform |
| UI | React Native Paper | Material Design |
| State | Zustand | Einfach, performant |
| Local ML | ONNX Runtime + Qwen 1.5B | Offline-Fähigkeit |

#### DevOps

| Komponente | Technologie |
|------------|-------------|
| Monorepo | Turborepo + pnpm |
| CI/CD | GitHub Actions |
| Hosting | Cloudflare Pages (Web) |
| Monitoring | Sentry |

---

## 7. UI/UX Design

### 7.1 Design Principles (Monkey-Proof)

#### Jakob Nielsen's 10 Heuristiken

| Heuristik | Umsetzung in Astacut |
|-----------|---------------------|
| **1. Sichtbarkeit** | Score sofort sichtbar, Farbcodierung (Rot/Gelb/Grün) |
| **2. Sprache** | Einfache Worte: "Wahrscheinlich falsch" statt "Niedrige Verifizierungsrate" |
| **3. Nutzerkontrolle** | "[Abbrechen]" bei Warnungen, nicht automatisch blockieren |
| **4. Konsistenz** | Gleiche Icons, gleiche Farben überall |
| **5. Fehlerprävention** | Warnung VOR dem Teilen, nicht danach |
| **6. Erkennung > Erinnerung** | Icon + Text, nicht nur Icon |
| **7. Flexibilität** | "Warum?" für Experten, einfache Ansicht für Anfänger |
| **8. Ästhetik** | Clean, nicht überladen, viel Weißraum |
| **9. Fehlerbehebung** | Klare Fehlermeldungen mit Lösung |
| **10. Hilfe** | Tooltips für Fachbegriffe |

#### Gestaltgesetze

```
Nähe: Verwandte Informationen zusammen
┌─────────────────────────────┐
│  🔴 Score                    │  ← Oben: Wichtigstes
│  "Wahrscheinlich falsch"     │
├─────────────────────────────┤
│  Details hier...             │  ← Unten: Sekundär
└─────────────────────────────┘

Ähnlichkeit: Gleiche Probleme, gleiche Farbe
🔴 Rot = Warnung (immer)
🟡 Gelb = Unsicher (immer)
🟢 Grün = OK (immer)

Gemeinsamer Bereich: Alles in einer Card
┌─────────────────────────────┐
│  ┌───────────────────────┐  │
│  │   Alles zusammen      │  │  ← Visuelle Einheit
│  └───────────────────────┘  │
└─────────────────────────────┘
```

#### Law of UX (lawsofux.com)

| Gesetz | Anwendung |
|--------|-----------|
| **Jakob's Law** | Nutzer verbringen Zeit auf anderen Apps → Nutze bekannte Patterns (Teilen-Sheet, etc.) |
| **Fitt's Law** | Große Touch-Targets (min 44x44px) |
| **Hick's Law** | Wenige Optionen: Teilen, Details, Schließen |
| **Miller's Law** | Max 5-7 Quellen anzeigen, Rest unter "Mehr" |
| **Peak-End Rule** | Analyse-Ergebnis soll positiv sein (auch bei Warnung: "Du hast etwas entdeckt!") |
| **Aesthetic-Usability** | Schönes Design wirkt einfacher |

### 7.2 Design System

#### Farben

```css
/* Semantic Colors */
--danger: #EF4444;      /* Score 0-30 */
--warning: #F59E0B;   /* Score 30-70 */
--success: #10B981;   /* Score 70-100 */
--neutral: #6B7280;   /* Unbekannt */

/* UI Colors */
--background: #FFFFFF; /* Light */
--surface: #F9FAFB;
--text-primary: #111827;
--text-secondary: #6B7280;
--border: #E5E7EB;
```

#### Typografie

```
Heading: Inter Bold 24px
Subheading: Inter SemiBold 16px
Body: Inter Regular 14px
Caption: Inter Regular 12px
```

#### Komponenten

**Score Badge**
```
┌─────────────────────────┐
│  🔴 12%                 │  ← Große Zahl, Farbe
│  NIEDRIGES VERTRAUEN    │  ← Klarer Text
└─────────────────────────┘
```

**Source Card**
```
┌─────────────────────────┐
│  🗂️ Wikipedia            │
│  "Erde ist eine Kugel"  │
│  [Link öffnen →]        │
└─────────────────────────┘
```

**Share Button**
```
┌─────────────────────────┐
│  [📤 Teilen]            │  ← Prominent, unterstrichen
└─────────────────────────┘
```

### 7.3 Responsive Design

| Breakpoint | Anpassung |
|------------|-----------|
| Mobile (<400px) | Stacked Layout, größere Touch-Targets |
| Tablet (400-768px) | Zwei Spalten für Details |
| Desktop (>768px) | Extension-Popup, mehr Info auf einen Blick |

### 7.4 Accessibility

- **Screen Reader**: Alle Icons mit `aria-label`
- **Kontrast**: Min 4.5:1 für Text
- **Größe**: Min 16px für Body-Text
- **Touch**: Min 44x44px für Buttons
- **Animation**: Keine essentiellen Infos nur durch Animation

---

## 8. Data Architecture

### 8.1 Database Schema

```sql
-- Core tables
CREATE TABLE claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    text_hash TEXT UNIQUE NOT NULL,
    text_content TEXT NOT NULL,
    embedding VECTOR(384),
    category TEXT, -- 'politics', 'health', 'science', etc.
    verified_status TEXT CHECK (verified_status IN ('true', 'false', 'unknown')),
    confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    check_count INTEGER DEFAULT 0,
    upvote_count INTEGER DEFAULT 0,
    downvote_count INTEGER DEFAULT 0
);

CREATE TABLE sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID REFERENCES claims(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- 'Wikipedia', 'FactCheck.org'
    url TEXT,
    reliability_score INTEGER, -- 0-100
    published_at TIMESTAMP
);

CREATE TABLE images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phash TEXT UNIQUE NOT NULL,
    url TEXT,
    claim_id UUID REFERENCES claims(id),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    source_url TEXT, -- Original source
    context TEXT -- How image was used
);

CREATE TABLE domains (
    domain TEXT PRIMARY KEY,
    trust_score INTEGER CHECK (trust_score >= 0 AND trust_score <= 100),
    first_seen_at TIMESTAMP DEFAULT NOW(),
    report_count INTEGER DEFAULT 0,
    category TEXT -- 'news', 'blog', 'satire'
);

-- Indexes for performance
CREATE INDEX ON claims USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX ON claims (text_hash);
CREATE INDEX ON claims (verified_status);
CREATE INDEX ON images (phash);
CREATE INDEX ON domains (trust_score);
```

### 8.2 API Endpoints

```typescript
// POST /check-text
interface CheckTextRequest {
  text: string;
  language?: string; // 'de', 'en', etc.
}

interface CheckTextResponse {
  claimId: string;
  score: number; // 0-100
  status: 'verified' | 'false' | 'unknown' | 'misleading';
  explanation: string;
  sources: Source[];
  similarClaims: Claim[];
}

// POST /check-image
interface CheckImageRequest {
  imageUrl?: string;
  imageBase64?: string;
}

interface CheckImageResponse {
  imageId: string;
  score: number;
  status: 'known_fake' | 'known_real' | 'unknown' | 'modified';
  explanation: string;
  originalContext?: string;
  firstSeen?: string;
  sources: Source[];
}

// POST /check-link
interface CheckLinkRequest {
  url: string;
}

interface CheckLinkResponse {
  domain: string;
  domainScore: number;
  pageTitle?: string;
  pageDescription?: string;
  warning: boolean;
  explanation: string;
}
```

---

## 9. MVP Scope (3 Tage)

### Tag 1: Backend + Daten

**Morgens (4h):**
- [ ] Supabase Project erstellen
- [ ] pgvector Extension aktivieren
- [ ] Database Schema deployen
- [ ] Seed-Daten importieren (50 Claims)

**Nachmittags (4h):**
- [ ] Cloudflare Worker Setup
- [ ] API Endpunkte: `/check-text`, `/check-link`
- [ ] Embeddings-Integration
- [ ] Testing

### Tag 2: Mobile App

**Morgens (4h):**
- [ ] Expo Projekt Setup
- [ ] Shared Packages einbinden
- [ ] Share Extension konfigurieren
- [ ] Grundstruktur + Navigation

**Nachmittags (4h):**
- [ ] Check-Text Flow implementieren
- [ ] UI Komponenten (Score, Sources)
- [ ] API Integration
- [ ] Lokaler Cache (AsyncStorage)

### Tag 3: Browser Extension

**Morgens (4h):**
- [ ] WXT Projekt Setup
- [ ] Content Script für Link-Hover
- [ ] Popup UI
- [ ] API Integration

**Nachmittags (4h):**
- [ ] Testing auf allen Plattformen
- [ ] Bugfixes
- [ ] Build für Stores vorbereiten
- [ ] Dokumentation

---

## 10. Full Release Roadmap

### Phase 1: MVP (Woche 1)
- Text-Check
- Link-Check
- Mobile (iOS + Android)
- Browser Extension

### Phase 2: Enhancement (Woche 2-3)
- Bild-Check
- Video-Check (Thumbnail)
- Offline-Cache
- Nutzer-Feedback (👍/👎)

### Phase 3: Scale (Woche 4-6)
- Mehr Datenquellen
- Performance-Optimierung
- Lokales LLM (ONNX)
- Analytics (anonym)

### Phase 4: Polish (Woche 7-8)
- Dark Mode
- i18n (Deutsch, Englisch)
- Onboarding
- App Store Optimierung

---

## 11. Open Questions / Risks

| Risk | Mitigation |
|------|------------|
| Supabase Free Limits erreicht | Migration zu bezahltem Plan oder Self-Hosted |
| Embedding-Qualität nicht gut genug | Fine-tuning oder größeres Modell |
| App Store Ablehnung | Guidelines streng befolgen, kein "System-Blocking" |
| Bild-Reverse-Search zu teuer | pHash-Only für MVP, APIs später |
| Nutzer erwarten 100% Accuracy | Disclaimer: "Hilfsmittel, keine Garantie" |

---

## 12. Success Metrics

| Metrik | MVP Ziel | 6 Monate |
|--------|----------|----------|
| Aktive Nutzer | 100 | 10.000 |
| Checks/Tag | 1.000 | 100.000 |
| Positive Feedback | 80% | 85% |
| App Store Rating | 4.0 | 4.5 |
| Durchschnittliche Check-Zeit | < 3s | < 2s |

---

**PRD Version:** 1.0  
**Erstellt:** 2026-04-04  
**Autor:** Product Team Astacut  
**Status:** Ready for Development
