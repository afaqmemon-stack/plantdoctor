# PlantRx (working title)

A plant-doctor iOS app: photograph a sick or unknown plant, get instant species
identification plus a health diagnosis with a beginner-friendly treatment plan.
Freemium subscription (RevenueCat), built with Expo + TypeScript so iOS builds
run in the cloud via EAS — no Mac required.

> **Rename before launch:** the app name lives in
> `src/config/appIdentity.json` — change it there and nowhere else.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | React Native + Expo (managed), TypeScript |
| Navigation | expo-router (file-based, typed routes) |
| State | Zustand (persisted to AsyncStorage) |
| i18n | i18next + react-i18next, typed keys, 6 languages (en/es/pt/de/fr/it) |
| Plant ID + health | Kindwise Plant.id via a Supabase Edge Function proxy (see `supabase/README.md`) |
| Payments | RevenueCat (Phase 2) |

## Getting started

```bash
npm install
npm start          # Expo dev server — scan the QR with Expo Go on your iPhone
npm run typecheck  # TypeScript check
```

The scan pipeline runs in **mock mode** (canned results, no API cost) until
you configure the proxy: copy `.env.example` to `.env` and follow
`supabase/README.md`.

## Project layout

```
app/                  # Screens (expo-router file-based routing)
  onboarding/         # Hook → how it works → quiz → notifications
  (tabs)/             # Scan (home), My Plants, Settings
  scan/               # camera → analyzing → result
  paywall.tsx         # Subscription modal
src/
  components/         # Screen, AppText, Button, Card
  api/plantAnalysis/  # provider interface + mock & proxy implementations
  config/             # appIdentity.json + appConfig.ts (all product constants)
  data/treatments/    # treatment library index + Plant.id class matching
  i18n/               # init + locales/*.json (ALL user-facing strings)
  lib/                # analytics, device id, image compression
  state/              # Zustand stores (app + in-flight scan)
  theme/              # design tokens (colors, spacing, radii, type)
supabase/
  functions/analyze-plant/  # the proxy (holds the Plant.id key, counts scans)
  migrations/               # device_scans table
```

## Rules of the codebase

- **No hardcoded user-facing strings.** Everything goes through `t('…')` and
  `src/i18n/locales/*.json`. English is the schema; keys are typed.
- **No vendor SDKs in screens.** Analytics goes through `src/lib/analytics.ts`;
  plant analysis goes through the `PlantAnalysisProvider` interface
  (`src/api/plantAnalysis/`) — screens never see Plant.id response shapes.
- **Design tokens only** — no raw hex values or magic spacing in screens.
- The Plant.id API key never ships in the bundle; it lives only as a Supabase
  edge-function secret, and every call goes through the proxy.

## Build phases

- [x] Phase 0 — scaffold: navigation, theme, i18n, all placeholder screens
- [x] Phase 1 — scan pipeline (camera → proxy → Plant.id → result + treatment library)
- [ ] Phase 2 — monetization (RevenueCat, paywall gating, server-side scan limits)
- [ ] Phase 3 — My Plants, care cards, error states, polish
- [ ] Phase 4 — localization QA, store metadata, legal drafts, EAS/TestFlight
