import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Screen } from '../../src/components/Screen';
import { track } from '../../src/lib/analytics';
import { colors, radii, spacing } from '../../src/theme/tokens';

/**
 * Onboarding screen 1 — the hook.
 * The sick→healthy plant visual is a placeholder block until Phase 3 polish;
 * final art must be original (no competitor assets).
 */
export default function OnboardingHook() {
  const { t } = useTranslation();
  const router = useRouter();

  useEffect(() => {
    track('onboarding_started');
  }, []);

  return (
    <Screen scroll={false}>
      <View style={styles.hero}>
        <View style={styles.imagePlaceholder}>
          <AppText variant="display" center>
            🥀 → 🌿
          </AppText>
        </View>
        <AppText variant="display" center>
          {t('onboarding.hook.title')}
        </AppText>
        <AppText variant="title" center color={colors.primary}>
          {t('onboarding.hook.subtitle')}
        </AppText>
        <AppText center color={colors.textSecondary} style={styles.body}>
          {t('onboarding.hook.body')}
        </AppText>
      </View>
      <Button label={t('onboarding.hook.cta')} onPress={() => router.push('/onboarding/how-it-works')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
  },
  imagePlaceholder: {
    height: 200,
    borderRadius: radii.lg,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  body: {
    marginTop: spacing.sm,
  },
});
