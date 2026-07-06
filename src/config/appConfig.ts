/**
 * App identity lives in appIdentity.json — a single place to rename the app
 * before launch. JSON (not TS) because app.config.ts loads it in plain Node,
 * outside the React Native bundle. App code imports the typed re-exports here.
 */
import identity from './appIdentity.json';

/** Working title — rename in appIdentity.json only. */
export const APP_NAME = identity.APP_NAME;

/** Reverse-DNS bundle identifier. Must match App Store Connect. */
export const BUNDLE_ID = identity.BUNDLE_ID;

/** Deep-link scheme (plantrx://...). */
export const URL_SCHEME = identity.URL_SCHEME;

export const SUPPORT_EMAIL = identity.SUPPORT_EMAIL;

/** Free tier: total free scans per device, enforced server-side in Phase 1+. */
export const FREE_SCAN_LIMIT = 3;

/** RevenueCat configuration (wired in Phase 2). */
export const REVENUECAT = {
  entitlement: 'pro',
  offering: 'default',
  products: {
    yearly: 'plantrx_yearly_29_trial3d',
    weekly: 'plantrx_weekly_499',
  },
} as const;

/**
 * Analysis proxy (Supabase Edge Function). Set via .env / EAS secrets:
 *   EXPO_PUBLIC_ANALYSIS_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/analyze-plant
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
 * The anon key is safe to ship (it's a public client key); the Plant.id
 * API key lives ONLY on the server as an edge-function secret.
 */
export const ANALYSIS_PROXY_URL = process.env.EXPO_PUBLIC_ANALYSIS_PROXY_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Mock mode: canned scan results instead of calling the proxy — UI is fully
 * testable without burning Plant.id credits. Automatically on when the proxy
 * isn't configured; can be forced on with EXPO_PUBLIC_MOCK_ANALYSIS=true.
 */
export const MOCK_ANALYSIS =
  process.env.EXPO_PUBLIC_MOCK_ANALYSIS === 'true' || !ANALYSIS_PROXY_URL;
