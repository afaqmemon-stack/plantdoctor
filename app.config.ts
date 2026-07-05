import type { ExpoConfig } from 'expo/config';
import {
  APP_NAME,
  BUNDLE_ID,
  URL_SCHEME,
} from './src/config/appIdentity.json';

const config: ExpoConfig = {
  name: APP_NAME,
  slug: 'plantrx',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  scheme: URL_SCHEME,
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: false,
    bundleIdentifier: BUNDLE_ID,
    infoPlist: {
      // Localized in Phase 4 via locales config; wording matters for review.
      NSCameraUsageDescription: `${APP_NAME} uses the camera to photograph your plant so it can identify the species and diagnose health problems.`,
      NSPhotoLibraryUsageDescription: `${APP_NAME} lets you pick an existing photo of your plant for identification and diagnosis.`,
    },
  },
  android: {
    // Android is out of scope for v1; kept minimal so the project still runs.
    package: BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#EAF6EE',
      foregroundImage: './assets/android-icon-foreground.png',
    },
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: ['expo-router', 'expo-localization'],
  experiments: {
    typedRoutes: true,
  },
};

export default config;
