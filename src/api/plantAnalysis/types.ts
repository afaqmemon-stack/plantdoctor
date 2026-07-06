/**
 * Provider-agnostic result model. Screens and storage depend ONLY on these
 * types — never on Plant.id response shapes — so the vendor can be swapped
 * behind PlantAnalysisProvider without touching UI.
 */

export type HealthVerdict = 'healthy' | 'attention' | 'sick';

export type ScanMode = 'diagnose' | 'identify';

export interface SpeciesMatch {
  /** Scientific name, e.g. "Monstera deliciosa". */
  scientificName: string;
  /** Localized common name when the provider has one. */
  commonName?: string;
  /** 0–100. */
  confidence: number;
}

export interface HealthIssue {
  /** Raw class name from the provider, e.g. "water excess or uneven watering". */
  providerClass: string;
  /** 0–100. */
  likelihood: number;
  /**
   * Treatment library entry id this class mapped to (see src/data/treatments).
   * undefined = unmapped; UI falls back to the generic entry.
   */
  treatmentId?: string;
}

export interface PlantAnalysisResult {
  mode: ScanMode;
  verdict: HealthVerdict;
  species: SpeciesMatch;
  /** Sorted by likelihood, highest first. Empty for healthy plants. */
  issues: HealthIssue[];
  /** ISO timestamp of the analysis. */
  analyzedAt: string;
  /**
   * Free scans used so far according to the server (authoritative).
   * undefined in mock mode — client falls back to its local counter.
   */
  scansUsed?: number;
}

/** Error codes surfaced to the UI for localized messaging. */
export type AnalysisErrorCode =
  | 'network'
  | 'limit_reached'
  | 'unreadable_photo'
  | 'server';

export class AnalysisError extends Error {
  readonly code: AnalysisErrorCode;

  constructor(code: AnalysisErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = 'AnalysisError';
  }
}

export interface AnalyzeParams {
  /** JPEG, base64-encoded, already resized to ≤1024px longest edge. */
  imageBase64: string;
  mode: ScanMode;
  /** Anonymous device id — the server-side free-limit key. */
  deviceId: string;
  /** BCP-47 language for localized common names ("en", "es", …). */
  language: string;
}

export interface PlantAnalysisProvider {
  analyze(params: AnalyzeParams): Promise<PlantAnalysisResult>;
  /** GDPR-ish cleanup: remove the device's scan record server-side. */
  forgetDevice(deviceId: string): Promise<void>;
}
