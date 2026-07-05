import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Screen } from '../../src/components/Screen';
import { colors, radii, spacing } from '../../src/theme/tokens';

/**
 * Capture screen placeholder. Phase 1 replaces the placeholder view with
 * expo-camera + library picker + client-side compression (max 1024px).
 * The framing-guide copy and flow are already final.
 */
export default function Camera() {
  const { t } = useTranslation();
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();

  return (
    <Screen scroll={false}>
      <AppText variant="title">{t('camera.title')}</AppText>
      <View style={styles.viewfinder}>
        <View style={styles.frameGuide} />
        <AppText center color={colors.textOnPrimary} style={styles.guideText}>
          {t('camera.framingGuide')}
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button
          label={t('camera.takePhoto')}
          onPress={() => router.push({ pathname: '/scan/analyzing', params: { mode } })}
        />
        <Button
          label={t('camera.pickFromLibrary')}
          variant="ghost"
          onPress={() => router.push({ pathname: '/scan/analyzing', params: { mode } })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  viewfinder: {
    flex: 1,
    backgroundColor: colors.textPrimary,
    borderRadius: radii.lg,
    marginVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  frameGuide: {
    position: 'absolute',
    top: '15%',
    left: '12%',
    right: '12%',
    bottom: '25%',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    borderRadius: radii.lg,
    borderStyle: 'dashed',
  },
  guideText: {
    marginBottom: spacing.sm,
  },
  actions: {
    gap: spacing.xs,
  },
});
