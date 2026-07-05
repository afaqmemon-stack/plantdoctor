/**
 * Design tokens — the only place colors, spacing, radii and type styles live.
 * Friendly but credible: one green primary, amber + red reserved for health
 * verdicts, generous whitespace, rounded cards.
 */

export const colors = {
  // Brand
  primary: '#2E7D4F', // deep leaf green — buttons, active tab, links
  primaryPressed: '#256641',
  primarySoft: '#EAF6EE', // tinted backgrounds, selected states

  // Health verdicts (Result screen banner + status chips)
  healthy: '#2E7D4F',
  healthySoft: '#EAF6EE',
  attention: '#C77D1B', // amber
  attentionSoft: '#FBF1E0',
  sick: '#C2483F', // red
  sickSoft: '#FAE9E7',

  // Surfaces
  background: '#FBFAF7', // warm off-white, not clinical
  surface: '#FFFFFF',
  surfaceMuted: '#F2F1EC',

  // Text
  textPrimary: '#1C2B21',
  textSecondary: '#5A6B60',
  textMuted: '#8A968E',
  textOnPrimary: '#FFFFFF',

  // Lines & misc
  border: '#E4E4DD',
  overlay: 'rgba(20, 30, 24, 0.5)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 20, // cards
  pill: 999, // buttons, chips
} as const;

export const typography = {
  // System font (SF Pro on iOS) — free, fast, native-feeling.
  display: { fontSize: 32, fontWeight: '700' as const, lineHeight: 38 },
  title: { fontSize: 24, fontWeight: '700' as const, lineHeight: 30 },
  heading: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 23 },
  bodyBold: { fontSize: 16, fontWeight: '600' as const, lineHeight: 23 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
} as const;

export const shadows = {
  card: {
    shadowColor: '#1C2B21',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;
