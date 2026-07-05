import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { track } from '../../src/lib/analytics';
import { useAppStore } from '../../src/state/useAppStore';
import { colors, radii, spacing } from '../../src/theme/tokens';

/**
 * Result screen with hardcoded sample data so the layout, verdict banner,
 * and paywall blur-gate are reviewable now. Phase 1 feeds it real
 * PlantAnalysisResult data; Phase 2 wires the gate to RevenueCat.
 */
const SAMPLE = {
  verdict: 'attention' as 'healthy' | 'attention' | 'sick',
  species: 'Monstera deliciosa',
  confidence: 94,
  issues: [
    { name: 'Overwatering', likelihood: 78 },
    { name: 'Early root rot', likelihood: 41 },
  ],
  treatmentSteps: [
    'Stop watering immediately and let the top 5 cm of soil dry out.',
    'Move the plant to a spot with bright, indirect light.',
    'Check the drainage hole — empty the saucer after every watering.',
    'Water again only when the top of the soil feels dry to the touch.',
  ],
};

const VERDICT_STYLES = {
  healthy: { bg: colors.healthySoft, fg: colors.healthy, labelKey: 'result.verdictHealthy' },
  attention: { bg: colors.attentionSoft, fg: colors.attention, labelKey: 'result.verdictAttention' },
  sick: { bg: colors.sickSoft, fg: colors.sick, labelKey: 'result.verdictSick' },
} as const;

export default function Result() {
  const { t } = useTranslation();
  const router = useRouter();
  const isPro = useAppStore((s) => s.isPro);
  const verdict = VERDICT_STYLES[SAMPLE.verdict];

  useEffect(() => {
    track('scan_result_viewed', { verdict: SAMPLE.verdict });
  }, []);

  return (
    <Screen>
      {/* Health verdict banner — always first, always visible (free tier included) */}
      <View style={[styles.banner, { backgroundColor: verdict.bg }]}>
        <AppText variant="title" color={verdict.fg}>
          {t(verdict.labelKey)}
        </AppText>
      </View>

      <Card style={styles.speciesCard}>
        <View style={styles.photoPlaceholder}>
          <AppText variant="display">🌿</AppText>
        </View>
        <View style={styles.speciesText}>
          <AppText variant="heading">{SAMPLE.species}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {t('result.speciesConfidence', { confidence: SAMPLE.confidence })}
          </AppText>
        </View>
      </Card>

      <AppText variant="heading" style={styles.sectionTitle}>
        {t('result.issuesSection')}
      </AppText>
      {SAMPLE.issues.map((issue) => (
        <Card key={issue.name} style={styles.issueCard}>
          <AppText variant="bodyBold">{issue.name}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {t('result.likelihood', { percent: issue.likelihood })}
          </AppText>
        </Card>
      ))}

      <AppText variant="heading" style={styles.sectionTitle}>
        {t('result.treatmentSection')}
      </AppText>
      {isPro ? (
        <Card>
          {SAMPLE.treatmentSteps.map((step, i) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepNumber}>
                <AppText variant="caption" color={colors.textOnPrimary}>
                  {i + 1}
                </AppText>
              </View>
              <AppText style={styles.stepText}>{step}</AppText>
            </View>
          ))}
        </Card>
      ) : (
        // Free tier: plan exists but is obscured — the highest-intent paywall
        // entry point. Phase 2 swaps the placeholder rows for a real blur
        // (expo-blur) over the actual content.
        <Card style={styles.lockedCard}>
          <View style={styles.blurredLines}>
            {SAMPLE.treatmentSteps.map((step) => (
              <View key={step} style={styles.blurredLine} />
            ))}
          </View>
          <Button label={t('result.unlockTreatment')} onPress={() => router.push('/paywall')} />
        </Card>
      )}

      <Button
        label={t('result.saveToMyPlants')}
        variant="secondary"
        onPress={() => {
          track('plant_saved');
          router.dismissTo('/(tabs)');
        }}
        style={styles.saveButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  speciesCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  photoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speciesText: {
    flex: 1,
    gap: spacing.xs,
  },
  sectionTitle: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  issueCard: {
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  step: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepText: {
    flex: 1,
  },
  lockedCard: {
    gap: spacing.md,
  },
  blurredLines: {
    gap: spacing.sm,
  },
  blurredLine: {
    height: 14,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
