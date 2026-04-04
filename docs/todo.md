App-Zustände
  Für dein Mockup würde ich das App-Frontend in genau 3
  Zustände schneiden:

  1. closed

  - Nur der schmale Seiten-Button ist sichtbar
  - Keine schwere UI geladen, nur Trigger
  - Aktionen: tap -> compose, drag -> Position speichern

  2. compose

  - Das Panel fährt seitlich aus
  - Inhalt: URL-Feld, Einfügen, Zwischenablage übernehmen,
    Prüfen, Schließen
  - Optional: letzter Link, letzte 3 Checks
  - Aktionen: submit -> loading, close -> closed

  3. result

  - Dasselbe Panel bleibt offen und zeigt Ergebnis
  - Inhalt: Score, Plattform, Post-Typ, Post-ID, Account,
    Canonical URL, Warnungen, Quellen, Warum?, Öffnen, Teilen,
    Zurück
  - Aktionen: zurück -> compose, close -> closed, open ->
    browser/app

  Für Android ist das echte Overlay-UI.
  Für iOS ist dieselbe Zustandsmaschine sinnvoll, aber der
  Einstieg wäre eher Share Extension -> compose/result statt
  globalem Seiten-Button.

  Was generell noch gemacht werden muss

  1. Link-Resolver vervollständigen

  - Redirects und Kurzlinks auflösen
  - Account aus Metadaten nachladen, wenn nicht in URL
  - Canonical URL stabilisieren

  2. Post-Analyse bauen

  - Link nicht nur auf Domain prüfen, sondern Post-Inhalt holen
  - Claim/Text extrahieren
  - Quellen und Faktenchecks suchen
  - Score + Erklärung daraus ableiten

  3. Datenmodell erweitern

  - Social posts / canonical URLs / resolved metadata / cache /
    analysis results in DB speichern
  - Supabase wirklich anbinden statt Mock-Maps

  4. Mobile-Einstieg bauen

  - Android: Floating Launcher + Slideout Panel
  - iOS: Share Extension + Clipboard-Fallback
  - beide auf denselben Resolver-/Analyse-Kern hängen

  5. Ergebnis-UX sauber machen

  - Loading, Fehler, Offline, Retry
  - persistenter Verlauf
  - Actions wie Öffnen, Teilen, Kopieren

  6. Browser Extension weiterziehen

  - aktuelles Popup auf denselben finalen Analyse-Response
    umstellen
  - optional Inline-Post-Analyse statt nur Domain-Hinweis

  7. Bild- und Video-Checks

  - Bild-Check von Stub zu echtem Flow
  - Video-Check mit Thumbnail/Titel als nächster Ausbau

  8. Produktionsreife

  - E2E-Tests für resolve-link und Post-Analyse
  - Performance und Cache
  - Policy-sichere Android-/iOS-Integration
  Sinnvolle Reihenfolge

  1. Redirect + Metadata Resolver
  2. DB + Cache
  3. echte Post-Analyse im Worker
  4. Android Overlay-Frontend
  5. iOS Share-Flow
  6. Bild/Video
  7. Tests und Hardening