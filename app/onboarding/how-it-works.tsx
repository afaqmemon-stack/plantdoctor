import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { colors, spacing } from '../../src/theme/tokens';

const STEPS = [
  { emoji: '📷', titleKey: 'onboarding.howItWorks.step1Title', bodyKey: 'onboarding.howItWorks.step1Body' },
  { emoji: '🔍', titleKey: 'onboarding.howItWorks.step2Title', bodyKey: 'onboarding.howItWorks.step2Body' },
  { emoji: '💚', titleKey: 'onboarding.howItWorks.step3Title', bodyKey: 'onboarding.howItWorks.step3Body' },
] as const;

/** Onboarding screen 2 — how it works + social proof. */
export default function HowItWorks() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen scroll={false}>
      <View style={styles.content}>
        <AppText variant="title" center>
          {t('onboarding.howItWorks.title')}
        </AppText>
        <View style={styles.steps}>
          {STEPS.map((step) => (
            <Card key={step.titleKey} style={styles.stepCard}>
              <AppText variant="title">{step.emoji}</AppText>
              <View style={styles.stepText}>
                <AppText variant="heading">{t(step.titleKey)}</AppText>
                <AppText color={colors.textSecondary}>{t(step.bodyKey)}</AppText>
              </View>
            </Card>
          ))}
        </View>
        <AppText center color={colors.textSecondary}>
          {t('onboarding.howItWorks.socialProof')}
        </AppText>
      </View>
      <Button label={t('common.continue')} onPress={() => router.push('/onboarding/quiz')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  steps: {
    gap: spacing.md,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepText: {
    flex: 1,
    gap: spacing.xs,
  },
});
