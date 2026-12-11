# Feature: Android Alpha – nativer ASTA-Launcher

## Intent
Den vorhandenen Expo-Prototyp auf einem Android-Gerät als APK mit echtem Systemoverlay und vorhandener Faktencheck-API nutzbar machen. PRD: Overlay (P0), Privacy-First, keine gespeicherten Nutzerdaten.

## Preconditions
- Node >=20.19.4, pnpm 10.33.0, Android SDK und JDK 17; Expo SDK 54.
- Eine vom Gerät erreichbare HTTPS-API mit /check-text und /health.
- Explizite Android-Bedienungshilfe-Freigabe nach Nutzerinformation.

## Happy Path
- [ ] Expo doctor, Typecheck und nativer Build erfolgreich; installierbare APK.
- [ ] ASTA-Launcher erscheint in X, Instagram, Facebook und TikTok, nicht in anderen Apps.
- [ ] Beim Öffnen erkennt die App sichtbare, zugängliche Texte lokal; der Nutzer wählt und bestätigt einen Text.
- [ ] Nur der gewählte Text wird an die konfigurierte HTTPS-API gesendet. Status, Begründung und Quellen sind im Overlay sichtbar.
- [ ] Gleiche bestätigte Texte werden innerhalb kurzer Zeit aus flüchtigem Cache beantwortet.
- [ ] Deaktivierung über das Overlay oder Android-Einstellungen entfernt alle Overlays.

## Edge Cases
- [ ] Kein API-Endpunkt: verständlicher Fehler, keine Anfrage.
- [ ] Leerer oder geschützter Inhalt, Eingabefelder oder Passwortfelder: keine Übermittlung.
- [ ] App-Wechsel, Scrollen, Service-Stopp: veraltete Auswahl/Antwort nicht als aktueller Post angezeigt.
- [ ] HTTP-Fehler, Timeout, malformed response: Fehler statt erfundenem Ergebnis.
- [ ] Unbekannt oder ohne Quellen: nicht als bewiesen/widerlegt markieren.
- [ ] Keine unaufgeforderte Übertragung, keine Screenshots, kein persistenter Verlauf im nativen Dienst.

## Regression
- [ ] Bestehender Text- und Linkcheck innerhalb der React-Native-App funktioniert weiter.
- [ ] Expo-Web-Vorschau bleibt verfügbar.
- [ ] Kein iOS- oder Backend-Schemawechsel.

## Assumptions
- Android-Alpha priorisiert zuverlässigen, aktiv ausgelösten Check mit lokaler Auswahl statt stiller Hintergrundanalyse. Keine pixelgenaue Postmarkierung bei unsicherer Zuordnung.
- OCR, Video/Audio, Share-Sheet und Play-Store-Freigabe sind eigene Folgeaufgaben.
- Native Dateien werden durch einen Expo-Config-Plugin erzeugt. Lockfile muss aus realer pnpm-Installation stammen, nicht manuell erfunden werden.

## Screenshots
| Step | Filename |
|---|---|
| Aktivierung | 01-activation.png |
| Launcher in X | 02-launcher.png |
| Auswahl | 03-selection.png |
| Ergebnis | 04-result.png |
| Fehler | 05-error.png |

## Implementation Notes
- Nicht abgehakt; Build und Gerätetest erforderlich.
