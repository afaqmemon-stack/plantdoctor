import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Screen } from '../../src/components/Screen';
import { colors, spacing } from '../../src/theme/tokens';

/** My Plants tab — grid + detail views arrive in Phase 3. Empty state for now. */
export default function Plants() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen scroll={false}>
      <AppText variant="title">{t('plants.title')}</AppText>
      <View style={styles.empty}>
        <AppText variant="display">🌱</AppText>
        <AppText variant="heading" center>
          {t('plants.emptyTitle')}
        </AppText>
        <AppText center color={colors.textSecondary}>
          {t('plants.emptyBody')}
        </AppText>
        <Button
          label={t('plants.emptyCta')}
          onPress={() => router.push('/(tabs)')}
          style={styles.cta}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  cta: {
    marginTop: spacing.md,
    alignSelf: 'stretch',
  },
});
