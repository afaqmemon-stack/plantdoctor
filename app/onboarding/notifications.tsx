import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Screen } from '../../src/components/Screen';
import { track } from '../../src/lib/analytics';
import { useAppStore } from '../../src/state/useAppStore';
import { colors, radii, spacing } from '../../src/theme/tokens';

/**
 * Value-framed notification permission ask, always skippable.
 * Phase 0: the actual iOS permission prompt (expo-notifications) is wired
 * in Phase 3 with the reminders feature — asking for a permission we don't
 * use yet would hurt trust and review.
 */
export default function NotificationsAsk() {
  const { t } = useTranslation();
  const router = useRouter();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  useEffect(() => {
    track('notification_prompt_shown');
  }, []);

  const finish = () => {
    completeOnboarding();
    track('onboarding_completed');
    router.replace('/(tabs)');
  };

  return (
    <Screen scroll={false}>
      <View style={styles.content}>
        <View style={styles.illustration}>
          <AppText variant="display">🔔</AppText>
        </View>
        <AppText variant="title" center>
          {t('onboarding.notifications.title')}
        </AppText>
        <AppText center color={colors.textSecondary}>
          {t('onboarding.notifications.body')}
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button label={t('onboarding.notifications.allow')} onPress={finish} />
        <Button label={t('onboarding.notifications.skip')} variant="ghost" onPress={finish} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  illustration: {
    width: 120,
    height: 120,
    borderRadius: radii.lg,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  actions: {
    gap: spacing.xs,
  },
});
