import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Screen } from '../../src/components/Screen';
import { useAppStore } from '../../src/state/useAppStore';
import { colors, spacing } from '../../src/theme/tokens';

const MESSAGE_KEYS = ['analyzing.message1', 'analyzing.message2', 'analyzing.message3'] as const;
const MESSAGE_INTERVAL_MS = 1500;
/** Phase 0 fakes the proxy round-trip; Phase 1 replaces this with the real call. */
const FAKE_ANALYSIS_MS = 4500;

export default function Analyzing() {
  const { t } = useTranslation();
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const recordScanUsed = useAppStore((s) => s.recordScanUsed);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const rotate = setInterval(
      () => setMessageIndex((i) => (i + 1) % MESSAGE_KEYS.length),
      MESSAGE_INTERVAL_MS,
    );
    const finish = setTimeout(() => {
      recordScanUsed();
      router.replace({ pathname: '/scan/result', params: { mode } });
    }, FAKE_ANALYSIS_MS);
    return () => {
      clearInterval(rotate);
      clearTimeout(finish);
    };
  }, [mode, recordScanUsed, router]);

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
