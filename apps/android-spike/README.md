# Astacut Android Spike (TikTok feed scan)

Native Android spike for Astacut’s product vision: while the user scrolls a social feed, a thin edge **scan line** overlay runs and scores the visible post for fake / AI-looking claims — and **turns itself off** in DMs, comments, search, profiles, keyboards, and other apps (privacy, fail-closed).

## Why a standalone Kotlin app (not an Expo config plugin)?

This lives at `apps/android-spike/` as a **standalone Gradle/Kotlin application**, next to the Expo mobile app but not inside it.

| Option | Why / why not |
|--------|----------------|
| **Standalone Kotlin app (chosen)** | AccessibilityService + `SYSTEM_ALERT_WINDOW` are deeply native. A clean Gradle module builds/tests without touching the Expo tree, and stays isolated from parallel monorepo cleanup. |
| Expo config plugin / RN native module | Possible later for packaging, but it would couple this spike to `apps/mobile`, complicate Expo prebuild, and fight the “minimal wiring / avoid conflicts” constraint. |

The Expo app remains the product client; this spike proves the Android overlay + feed-detection approach.

## Features in this spike

- Overlay (`SYSTEM_ALERT_WINDOW`) with animated edge scan line + minimal score badge
- `AccessibilityService` observes all window transitions (so leaving TikTok idles the overlay) but **reads content trees only for TikTok packages**
- Fail-closed feed classifier (`TikTokFeedClassifier`) — unsure ⇒ overlay off, no text read
- Visible-post text extraction (caption / creator / hashtags) **only** while feed is active
- Pluggable `ContentScorer`: fast on-device stub (≪ 50 ms target) + optional async `POST /check-text`
- Permission onboarding, kill switch, privacy note
- JVM unit tests with mock accessibility trees

## Setup

### Prerequisites

- JDK 17+
- Android SDK Platform 34 + Build-Tools 34.0.0
- Device/emulator with TikTok (optional — classifier is fixture-tested without it)

```bash
cd apps/android-spike
echo "sdk.dir=$ANDROID_HOME" > local.properties   # if not already set
./gradlew :app:assembleDebug :app:testDebugUnitTest
```

Install the debug APK:

```bash
./gradlew :app:installDebug
```

**Direct download (prerelease):**  
https://github.com/iamthamanic/astacut/releases/download/android-spike-debug-v0.1/astacut-android-spike-debug.apk  

CI rebuilds that asset via `.github/workflows/android-spike.yml` (also uploads an Actions artifact named `astacut-android-spike-debug`).

Optional API base URL (emulator loopback to host):

```bash
./gradlew :app:assembleDebug -Pastacut.apiBaseUrl=http://10.0.2.2:8787
```

### On-device onboarding

1. Open **Astacut Spike**
2. Grant **Display over other apps**
3. Enable **Astacut Spike** under Accessibility
4. Flip **Scanning enabled** (kill switch). Leave off to guarantee nothing is read.

## How feed detection works

Classifier input is a framework-free `WindowSnapshot` (package + keyboard flag + `AccessNode` tree).

Decision order (fail-closed):

1. Kill switch / missing package → **OFF**
2. Non-TikTok foreground window → **OFF** (package name only; **no content read**)
3. Keyboard visible / missing tree → **OFF**
4. Strong non-feed signals (selected Inbox, DM list, comments sheet, search, profile, create/live, editable fields) → **OFF**
5. ≥ 2 positive feed signals (For You / Following / Home selected, like/comment/share rail, video surface) → **ON**
6. Anything else → **OFF**

Stale score callbacks are rejected via a generation counter + fingerprint check so a late stub/API result cannot revive the overlay after idle/kill-switch. The score badge is preserved across content-change events for the same post.

Heuristics live in `TikTokFeedClassifier` and are intentionally easy to retune. Fixtures under `app/src/test/java/.../FixtureTrees.kt` document the expected trees.

## Limits (read before shipping)

- **TikTok UI changes** break resource-ids / contentDescriptions. Expect retuning; keep fixtures updated.
- **Play Store accessibility policy** — using Accessibility for overlay/content reading outside assistive use is heavily restricted. This spike is research/prototype, not Play-ready.
- **iOS** cannot do an equivalent system-wide Accessibility overlay / cross-app read. A different product shape is required there.
- **No live TikTok verification in CI** — unit tests use mock trees. Real-device validation is still needed.
- Caption extraction is best-effort from the a11y tree (not OCR / MediaProjection).

## Measured latency (unit tests on JVM)

Stub scorer tests assert `latencyMs < 50` on the test host. Typical runs on this environment land in the **sub-millisecond to low-single-digit ms** range for the stub path (keyword heuristics only). End-to-end device latency (a11y event → classify → extract → stub → badge) depends on TikTok’s tree size and was **not** measured against a real TikTok install here.

## Package map

```
apps/android-spike/
  app/src/main/java/com/astacut/spike/
    accessibility/   FeedWatchAccessibilityService + node mapper
    classifier/      Fail-closed TikTok feed heuristics (pure Kotlin)
    extract/         Visible post text extraction
    overlay/         Scan line + badge SYSTEM_ALERT_WINDOW service
    scoring/         Stub + /check-text scorers + pipeline
    prefs/           Kill switch
    ui/              Onboarding / permissions
```

## Verified vs untested

| Verified | Untested on real TikTok |
|----------|-------------------------|
| Gradle assembleDebug | Live For You / Following detection |
| Unit tests for classifier / extractor / scorers | Real caption resource-ids |
| Fail-closed paths via fixtures | Overlay compositing on all OEMs |
| MockWebServer `/check-text` client parsing | Production Play policy review |
