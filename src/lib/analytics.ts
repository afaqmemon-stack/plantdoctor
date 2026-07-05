/**
 * Analytics facade. Phase 0 logs to console; a real provider
 * (PostHog free tier) is wired in behind this same interface later,
 * so screens never import a vendor SDK directly.
 */

export type AnalyticsEvent =
  | 'onboarding_started'
  | 'onboarding_completed'
  | 'quiz_answered'
  | 'notification_prompt_shown'
  | 'scan_started'
  | 'scan_result_viewed'
  | 'plant_saved'
  | 'paywall_viewed'
  | 'trial_started'
  | 'subscription_started'
  | 'screen_viewed';

export function track(event: AnalyticsEvent, props?: Record<string, string | number | boolean>): void {
  if (__DEV__) {
    console.log(`[analytics] ${event}`, props ?? {});
  }
  // Phase 3+: forward to PostHog here.
}
