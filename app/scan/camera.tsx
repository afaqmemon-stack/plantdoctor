import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import type { ScanMode } from '../../src/api/plantAnalysis/types';
import { AppText } from '../../src/components/AppText';
import { Button } from '../../src/components/Button';
import { Screen } from '../../src/components/Screen';
import { compressImage } from '../../src/lib/compressImage';
import { useScanStore } from '../../src/state/useScanStore';
import { colors, radii, spacing } from '../../src/theme/tokens';

/**
 * Capture screen: live camera with framing guide + library picker.
 * Photos are resized/compressed on-device (≤1024px JPEG) before anything
 * leaves the phone.
 */
export default function Camera() {
  const { t } = useTranslation();
  const router = useRouter();
  const { mode: modeParam } = useLocalSearchParams<{ mode?: string }>();
  const mode: ScanMode = modeParam === 'identify' ? 'identify' : 'diagnose';

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const startScan = useScanStore((s) => s.startScan);

  const proceed = async (uri: string, width: number, height: number) => {
    setBusy(true);
    try {
      const compressed = await compressImage(uri, width, height);
      startScan(mode, compressed.uri, compressed.base64);
      router.push('/scan/analyzing');
    } catch {
      Alert.alert(t('common.appName'), t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  const takePhoto = async () => {
    if (busy || !cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 1 });
    if (photo) await proceed(photo.uri, photo.width, photo.height);
  };

  const pickFromLibrary = async () => {
    if (busy) return;
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      quality: 1,
    });
    const asset = picked.assets?.[0];
    if (asset) await proceed(asset.uri, asset.width, asset.height);
  };

  // Permission still resolving: render nothing to avoid a flash.
  if (!permission) return <Screen scroll={false}>{null}</Screen>;

  return (
    <Screen scroll={false}>
      <AppText variant="title">{t('camera.title')}</AppText>

      {permission.granted ? (
        <CameraView ref={cameraRef} style={styles.viewfinder} facing="back">
          <View style={styles.frameGuide} />
          <View style={styles.guideTextWrap}>
            <AppText center color={colors.textOnPrimary}>
              {t('camera.framingGuide')}
            </AppText>
          </View>
          {busy && (
            <View style={styles.busyOverlay}>
              <ActivityIndicator size="large" color={colors.textOnPrimary} />
              <AppText color={colors.textOnPrimary}>{t('camera.processing')}</AppText>
            </View>
          )}
        </CameraView>
      ) : (
        <View style={[styles.viewfinder, styles.permissionBox]}>
          <AppText variant="heading" center color={colors.textOnPrimary}>
            {t('camera.permissionTitle')}
          </AppText>
          <AppText center color={colors.textOnPrimary}>
            {t('camera.permissionBody')}
          </AppText>
          <Button
            label={permission.canAskAgain ? t('common.continue') : t('camera.openSettings')}
            onPress={() => {
              if (permission.canAskAgain) {
                requestPermission();
              } else {
                Linking.openSettings();
              }
            }}
          />
        </View>
      )}

      <View style={styles.actions}>
        <Button label={t('camera.takePhoto')} onPress={takePhoto} disabled={!permission.granted || busy} />
        <Button label={t('camera.pickFromLibrary')} variant="ghost" onPress={pickFromLibrary} disabled={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  viewfinder: {
    flex: 1,
    borderRadius: radii.lg,
    marginVertical: spacing.md,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  permissionBox: {
    backgroundColor: colors.textPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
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
  guideTextWrap: {
    backgroundColor: 'rgba(20,30,24,0.55)',
    padding: spacing.sm,
  },
  busyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  actions: {
    gap: spacing.xs,
  },
});
