import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { track } from '../../src/lib/analytics';
import { freeScansRemaining, useAppStore } from '../../src/state/useAppStore';
import { colors, radii, spacing } from '../../src/theme/tokens';

/** Home / Scan tab — the app's front door. */
export default function Home() {
  const { t } = useTranslation();
  const router = useRouter();
  const freeScansUsed = useAppStore((s) => s.freeScansUsed);
  const isPro = useAppStore((s) => s.isPro);
  const remaining = freeScansRemaining(freeScansUsed);

  const startScan = (mode: 'diagnose' | 'identify') => {
    track('scan_started', { mode });
    if (!isPro && remaining === 0) {
      // Free limit reached: highest-intent moment, route straight to paywall.
      router.push('/paywall');
      return;
    }
    router.push({ pathname: '/scan/camera', params: { mode } });
  };

  return (
    <Screen>
      <AppText variant="title">{t('home.greeting')}</AppText>

      <Pressable
        accessibilityRole="button"
        onPress={() => startScan('diagnose')}
        style={({ pressed }) => [styles.scanButton, pressed && styles.scanButtonPressed]}
      >
        <Ionicons name="camera" size={44} color={colors.textOnPrimary} />
        <AppText variant="heading" color={colors.textOnPrimary}>
          {t('home.diagnoseCta')}
        </AppText>
      </Pressable>

      <Button
        label={t('home.identifyCta')}
        variant="secondary"
        onPress={() => startScan('identify')}
      />

      {!isPro && (
        <AppText variant="caption" color={colors.textMuted} center style={styles.counter}>
          {t('home.freeScansLeft', { count: remaining })}
        </AppText>
      )}

      <AppText variant="heading" style={styles.sectionTitle}>
        {t('home.myPlantsSection')}
      </AppText>
      {/* Saved-plants cards arrive in Phase 3; empty state for now. */}
      <Card style={styles.emptyState}>
        <AppText variant="display">🪴</AppText>
        <AppText variant="heading">{t('home.emptyPlantsTitle')}</AppText>
        <AppText color={colors.textSecondary} center>
          {t('home.emptyPlantsBody')}
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scanButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  scanButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  counter: {
    marginTop: spacing.sm,
  },
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
});
