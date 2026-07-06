import { create } from 'zustand';

import type {
  AnalysisErrorCode,
  PlantAnalysisResult,
  ScanMode,
} from '../api/plantAnalysis/types';

/**
 * In-flight scan state. Deliberately NOT persisted: a scan is a single
 * session flow (camera → analyzing → result). Saved plants get their own
 * persisted storage in Phase 3.
 */
interface ScanState {
  mode: ScanMode;
  /** Local file URI of the captured/picked photo, for display. */
  photoUri?: string;
  /** Compressed JPEG base64 for upload. Kept in memory only. */
  imageBase64?: string;
  result?: PlantAnalysisResult;
  error?: AnalysisErrorCode;

  startScan: (mode: ScanMode, photoUri: string, imageBase64: string) => void;
  setResult: (result: PlantAnalysisResult) => void;
  setError: (error: AnalysisErrorCode) => void;
  clear: () => void;
}

export const useScanStore = create<ScanState>((set) => ({
  mode: 'diagnose',
  photoUri: undefined,
  imageBase64: undefined,
  result: undefined,
  error: undefined,

  startScan: (mode, photoUri, imageBase64) =>
    set({ mode, photoUri, imageBase64, result: undefined, error: undefined }),
  setResult: (result) => set({ result, error: undefined }),
  setError: (error) => set({ error }),
  clear: () =>
    set({
      photoUri: undefined,
      imageBase64: undefined,
      result: undefined,
      error: undefined,
    }),
}));
