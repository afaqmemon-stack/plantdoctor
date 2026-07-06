import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { plantAnalysisProvider } from '../../src/api/plantAnalysis';
import { AnalysisError } from '../../src/api/plantAnalysis/types';
import { AppText } from '../../src/components/AppText';
import { Screen } from '../../src/components/Screen';
import { getDeviceId } from '../../src/lib/deviceId';
import { useAppStore } from '../../src/state/useAppStore';
import { useScanStore } from '../../src/state/useScanStore';
import { colors, spacing } from '../../src/theme/tokens';

const MESSAGE_KEYS = ['analyzing.message1', 'analyzing.message2', 'analyzing.message3'] as const;
const MESSAGE_INTERVAL_MS = 1800;
/** Keep the animated state on screen ≥3s even if the API answers faster. */
const MIN_DISPLAY_MS = 3000;

export default function Analyzing() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [messageIndex, setMessageIndex] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const rotate = setInterval(
      () => setMessageIndex((i) => (i + 1) % MESSAGE_KEYS.length),
      MESSAGE_INTERVAL_MS,
    );
    return () => clearInterval(rotate);
  }, []);

  useEffect(() => {
    // Guard against double-run (StrictMode / re-render): one scan, one API call.
    if (startedRef.current) return;
    startedRef.current = true;

    const { mode, imageBase64, setResult, setError } = useScanStore.getState();
    const { recordScanUsed, setFreeScansUsed } = useAppStore.getState();

    // Deep-linked here without a photo: nothing to analyze.
    if (!imageBase64) {
      router.replace('/(tabs)');
      return;
    }

    const run = async () => {
      const minDelay = new Promise((resolve) => setTimeout(resolve, MIN_DISPLAY_MS));
      const deviceId = await getDeviceId();
      const [result] = await Promise.all([
        plantAnalysisProvider.analyze({
          imageBase64,
          mode,
          deviceId,
          language: i18n.language,
        }),
        minDelay,
      ]);

      setResult(result);
      if (result.scansUsed !== undefined) {
        setFreeScansUsed(result.scansUsed); // server count is authoritative
      } else {
        recordScanUsed(); // mock mode: local mirror only
      }
      router.replace('/scan/result');
    };

    run().catch((err: unknown) => {
      const code = err instanceof AnalysisError ? err.code : 'server';
      setError(code);

      if (code === 'limit_reached') {
        // Server says the free tier is spent — straight to the paywall.
        router.replace('/paywall');
        return;
      }
      const messageKey =
        code === 'network'
          ? 'errors.noNetwork'
          : code === 'unreadable_photo'
            ? 'errors.blurryPhoto'
            : 'errors.generic';
      Alert.alert(t('common.appName'), t(messageKey), [
        { text: t('common.back'), onPress: () => router.back() },
      ]);
    });
  }, [i18n.language, router, t]);

  return (
    <Screen scroll={false}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color={colors.primary} />
        <AppText variant="heading" center color={colors.textSecondary}>
          {t(MESSAGE_KEYS[messageIndex])}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
});
