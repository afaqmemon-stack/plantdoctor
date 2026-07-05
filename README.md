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
| Plant ID + health | Kindwise Plant.id via a server-side proxy (Phase 1) |
| Payments | RevenueCat (Phase 2) |

## Getting started

```bash
npm install
npm start          # Expo dev server — scan the QR with Expo Go on your iPhone
npm run typecheck  # TypeScript check
```

## Project layout

```
app/                  # Screens (expo-router file-based routing)
  onboarding/         # Hook → how it works → quiz → notifications
  (tabs)/             # Scan (home), My Plants, Settings
  scan/               # camera → analyzing → result
  paywall.tsx         # Subscription modal
src/
  components/         # Screen, AppText, Button, Card
  config/             # appIdentity.json + appConfig.ts (all product constants)
  i18n/               # init + locales/*.json (ALL user-facing strings)
  lib/                # analytics facade
  state/              # Zustand store
  theme/              # design tokens (colors, spacing, radii, type)
```

## Rules of the codebase

- **No hardcoded user-facing strings.** Everything goes through `t('…')` and
  `src/i18n/locales/*.json`. English is the schema; keys are typed.
- **No vendor SDKs in screens.** Analytics goes through `src/lib/analytics.ts`;
  plant analysis will go through a `PlantAnalysisProvider` interface (Phase 1).
- **Design tokens only** — no raw hex values or magic spacing in screens.
- The Plant.id API key never ships in the bundle; all calls go through the
  proxy (Phase 1).

## Build phases

- [x] Phase 0 — scaffold: navigation, theme, i18n, all placeholder screens
- [ ] Phase 1 — scan pipeline (camera → proxy → Plant.id → result + treatment library)
- [ ] Phase 2 — monetization (RevenueCat, paywall gating, server-side scan limits)
- [ ] Phase 3 — My Plants, care cards, error states, polish
- [ ] Phase 4 — localization QA, store metadata, legal drafts, EAS/TestFlight
