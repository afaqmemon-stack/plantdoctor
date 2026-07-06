import type { HealthIssue, HealthVerdict } from './types';

/**
 * Collapse the provider's health probabilities into the three-state verdict
 * shown on the Result banner. Thresholds are product decisions, not science:
 * biased so that a real problem never shows a green banner.
 */
export function computeVerdict(
  isHealthyProbability: number, // 0–1
  issues: HealthIssue[],
): HealthVerdict {
  const topLikelihood = issues[0]?.likelihood ?? 0; // issues sorted desc, 0–100

  if (isHealthyProbability >= 0.75 && topLikelihood < 30) return 'healthy';
  if (isHealthyProbability < 0.3 || topLikelihood >= 60) return 'sick';
  return 'attention';
}
