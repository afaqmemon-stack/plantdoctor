/**
 * Typed translation keys: `t('home.diagnoseCta')` autocompletes and
 * a typo or missing key is a compile error. English is the source schema;
 * all other locales must mirror its shape.
 */
import 'i18next';
import type en from './locales/en.json';
import type treatmentsEn from './locales/treatments/en.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: {
      translation: typeof en;
      treatments: typeof treatmentsEn;
    };
  }
}
