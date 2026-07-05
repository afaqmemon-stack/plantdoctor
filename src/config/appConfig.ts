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
 * Mock mode: when true, the scan pipeline returns canned results instead of
 * calling the analysis proxy. Lets us develop/test UI without burning
 * Plant.id credits. Wired up in Phase 1.
 */
export const MOCK_ANALYSIS = true;
