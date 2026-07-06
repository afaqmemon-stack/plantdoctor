import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import type { HealthIssue } from '../../src/api/plantAnalysis/types';
import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { getTreatmentContent } from '../../src/data/treatments/content';
import { track } from '../../src/lib/analytics';
import { useAppStore } from '../../src/state/useAppStore';
import { useScanStore } from '../../src/state/useScanStore';
import { colors, radii, spacing } from '../../src/theme/tokens';

const VERDICT_STYLES = {
  healthy: { bg: colors.healthySoft, fg: colors.healthy, labelKey: 'result.verdictHealthy' },
  attention: { bg: colors.attentionSoft, fg: colors.attention, labelKey: 'result.verdictAttention' },
  sick: { bg: colors.sickSoft, fg: colors.sick, labelKey: 'result.verdictSick' },
} as const;

function TreatmentSteps({ issues }: { issues: HealthIssue[] }) {
  // One numbered plan per detected issue, from the local treatment library.
  return (
    <View style={styles.planWrap}>
      {issues.map((issue) => {
        const content = getTreatmentContent(issue.treatmentId);
        return (
          <View key={issue.providerClass}>
            {issues.length > 1 && (
              <AppText variant="bodyBold" style={styles.planIssueName}>
                {content.name}
              </AppText>
            )}
            {content.steps.map((step, i) => (
              <View key={step} style={styles.step}>
                <View style={styles.stepNumber}>
                  <AppText variant="caption" color={colors.textOnPrimary}>
                    {i + 1}
                  </AppText>
                </View>
                <AppText style={styles.stepText}>{step}</AppText>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

export default function Result() {
  const { t } = useTranslation();
  const router = useRouter();
  const isPro = useAppStore((s) => s.isPro);
  const result = useScanStore((s) => s.result);
  const photoUri = useScanStore((s) => s.photoUri);

  useEffect(() => {
    if (result) track('scan_result_viewed', { verdict: result.verdict, mode: result.mode });
  }, [result]);

  // Landed here without a completed scan (deep link / stale state).
  if (!result) return <Redirect href="/(tabs)" />;

  const verdict = VERDICT_STYLES[result.verdict];
  const hasIssues = result.issues.length > 0;

  return (
    <Screen>
      {/* Health verdict banner — always first, visible to free users too */}
      <View style={[styles.banner, { backgroundColor: verdict.bg }]}>
        <AppText variant="title" color={verdict.fg}>
          {t(verdict.labelKey)}
        </AppText>
      </View>

      <Card style={styles.speciesCard}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
        ) : (
          <View style={[styles.photo, styles.photoPlaceholder]}>
            <AppText variant="display">🌿</AppText>
          </View>
        )}
        <View style={styles.speciesText}>
          <AppText variant="heading">
            {result.species.commonName ?? result.species.scientificName}
          </AppText>
          {result.species.commonName && (
            <AppText variant="caption" color={colors.textSecondary}>
              {result.species.scientificName}
            </AppText>
          )}
          <AppText variant="caption" color={colors.textMuted}>
            {t('result.speciesConfidence', { confidence: Math.round(result.species.confidence) })}
          </AppText>
        </View>
      </Card>

      {hasIssues && (
        <>
          <AppText variant="heading" style={styles.sectionTitle}>
            {t('result.issuesSection')}
          </AppText>
          {result.issues.map((issue) => {
            const content = getTreatmentContent(issue.treatmentId);
            return (
              <Card key={issue.providerClass} style={styles.issueCard}>
                <View style={styles.issueHeader}>
                  <AppText variant="bodyBold" style={styles.issueName}>
                    {content.name}
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    {t('result.likelihood', { percent: Math.round(issue.likelihood) })}
                  </AppText>
                </View>
                <AppText color={colors.textSecondary}>{content.explanation}</AppText>
              </Card>
            );
          })}

          <AppText variant="heading" style={styles.sectionTitle}>
            {t('result.treatmentSection')}
          </AppText>
          <Card>
            <TreatmentSteps issues={result.issues} />
            {!isPro && (
              // Free tier: the real plan renders underneath, blurred — the
              // highest-intent moment in the app routes to the paywall.
              <BlurView intensity={40} tint="light" style={styles.blurOverlay}>
                <Button label={t('result.unlockTreatment')} onPress={() => router.push('/paywall')} />
              </BlurView>
            )}
          </Card>
        </>
      )}

      <Button
        label={t('result.saveToMyPlants')}
        variant="secondary"
        onPress={() => {
          // Persistence arrives with My Plants in Phase 3.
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
  photo: {
    width: 64,
    height: 64,
    borderRadius: radii.md,
  },
  photoPlaceholder: {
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
  issueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  issueName: {
    flex: 1,
  },
  planWrap: {
    gap: spacing.sm,
  },
  planIssueName: {
    marginBottom: spacing.sm,
    color: colors.primary,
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
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
