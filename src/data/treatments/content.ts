import i18n from '../../i18n';
import { GENERIC_TREATMENT_ID } from './library';

export interface TreatmentContent {
  name: string;
  explanation: string;
  steps: string[];
}

/**
 * Localized content for a treatment id, falling back to the generic entry.
 * Keys are dynamic, so the i18next typed-key check is bypassed here — this
 * is the single place in the app allowed to do that.
 */
export function getTreatmentContent(treatmentId: string | undefined): TreatmentContent {
  const id = treatmentId && i18n.exists(`treatments:${treatmentId}.name`)
    ? treatmentId
    : GENERIC_TREATMENT_ID;

  return {
    name: i18n.t(`treatments:${id}.name` as never),
    explanation: i18n.t(`treatments:${id}.explanation` as never),
    steps: i18n.t(`treatments:${id}.steps` as never, { returnObjects: true }) as string[],
  };
}
