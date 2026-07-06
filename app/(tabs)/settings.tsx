import React from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { plantAnalysisProvider } from '../../src/api/plantAnalysis';
import { AppText } from '../../src/components/AppText';
import { Screen } from '../../src/components/Screen';
import { SUPPORT_EMAIL } from '../../src/config/appConfig';
import { clearDeviceId, getDeviceId } from '../../src/lib/deviceId';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../../src/i18n';
import { useAppStore } from '../../src/state/useAppStore';
import { colors, radii, spacing } from '../../src/theme/tokens';

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  de: 'Deutsch',
  fr: 'Français',
  it: 'Italiano',
};

const IOS_SUBSCRIPTIONS_URL = 'https://apps.apple.com/account/subscriptions';

interface RowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

function Row({ icon, label, onPress, destructive }: RowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Ionicons name={icon} size={20} color={destructive ? colors.sick : colors.textSecondary} />
      <AppText color={destructive ? colors.sick : colors.textPrimary} style={styles.rowLabel}>
        {label}
      </AppText>
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
    </Pressable>
  );
}

export default function Settings() {
  const { t, i18n } = useTranslation();
  const resetAllData = useAppStore((s) => s.resetAllData);

  const notYetWired = () => Alert.alert(t('common.appName'), t('common.comingSoon'));

  const cycleLanguage = () => {
    // Phase 0 stopgap: tap cycles languages so we can verify i18n end-to-end.
    // Phase 3 replaces this with a proper picker.
    const idx = SUPPORTED_LANGUAGES.indexOf(i18n.language as SupportedLanguage);
    const next = SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length];
    i18n.changeLanguage(next);
  };

  const confirmDeleteData = () => {
    Alert.alert(t('settings.deleteDataConfirmTitle'), t('settings.deleteDataConfirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.deleteDataConfirm'),
        style: 'destructive',
        onPress: async () => {
          try {
            const deviceId = await getDeviceId();
            await plantAnalysisProvider.forgetDevice(deviceId);
          } catch {
            // Server cleanup is best-effort; local wipe must not be blocked
            // by a network hiccup. The orphaned server row holds only an
            // unlinkable random id + a scan count.
          }
          await clearDeviceId();
          resetAllData();
        },
      },
    ]);
  };

  return (
    <Screen>
      <AppText variant="title" style={styles.title}>
        {t('settings.title')}
      </AppText>

      <View style={styles.group}>
        <Row
          icon="card-outline"
          label={t('settings.manageSubscription')}
          onPress={() => Linking.openURL(IOS_SUBSCRIPTIONS_URL)}
        />
        <Row icon="refresh" label={t('settings.restorePurchases')} onPress={notYetWired} />
      </View>

      <View style={styles.group}>
        <Row
          icon="globe-outline"
          label={`${t('settings.language')} · ${LANGUAGE_LABELS[i18n.language as SupportedLanguage] ?? i18n.language}`}
          onPress={cycleLanguage}
        />
      </View>

      <View style={styles.group}>
        <Row icon="shield-checkmark-outline" label={t('settings.privacyPolicy')} onPress={notYetWired} />
        <Row icon="document-text-outline" label={t('settings.termsOfUse')} onPress={notYetWired} />
        <Row
          icon="mail-outline"
          label={t('settings.support')}
          onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
        />
      </View>

      <View style={styles.group}>
        <Row icon="trash-outline" label={t('settings.deleteData')} onPress={confirmDeleteData} destructive />
      </View>

      <AppText variant="caption" color={colors.textMuted} center style={styles.version}>
        {t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.lg,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  rowLabel: {
    flex: 1,
  },
  version: {
    marginTop: spacing.md,
  },
});
