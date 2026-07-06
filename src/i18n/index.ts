import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';

import identity from '../config/appIdentity.json';

import en from './locales/en.json';
import es from './locales/es.json';
import pt from './locales/pt.json';
import de from './locales/de.json';
import fr from './locales/fr.json';
import it from './locales/it.json';
import treatmentsEn from './locales/treatments/en.json';

export const SUPPORTED_LANGUAGES = ['en', 'es', 'pt', 'de', 'fr', 'it'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

// The `treatments` namespace ships English-only until the Phase 4
// localization pass; other languages fall back to English automatically.
const resources = {
  en: { translation: en, treatments: treatmentsEn },
  es: { translation: es },
  pt: { translation: pt },
  de: { translation: de },
  fr: { translation: fr },
  it: { translation: it },
} as const;

function detectDeviceLanguage(): SupportedLanguage {
  const deviceCode = getLocales()[0]?.languageCode ?? 'en';
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(deviceCode)
    ? (deviceCode as SupportedLanguage)
    : 'en';
}

i18n.use(initReactI18next).init({
  resources,
  lng: detectDeviceLanguage(),
  fallbackLng: 'en',
  interpolation: {
    // React already escapes; double-escaping mangles apostrophes etc.
    escapeValue: false,
    // Lets any string reference {{appName}} so a rename stays one-file.
    defaultVariables: { appName: identity.APP_NAME },
  },
});

export default i18n;
