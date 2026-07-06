import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { FREE_SCAN_LIMIT } from '../config/appConfig';

/**
 * Quiz answers are stored for analytics segmentation only —
 * they change nothing functionally in v1.
 */
export interface QuizAnswers {
  plantCount?: string;
  biggestProblem?: string;
}

interface AppState {
  hasCompletedOnboarding: boolean;
  quizAnswers: QuizAnswers;
  /**
   * Local mirror of scans used, for instant UI (counter on Home).
   * The authoritative count lives server-side (Phase 1) so reinstalls
   * can't reset the free tier.
   */
  freeScansUsed: number;
  /** Set from RevenueCat entitlements in Phase 2. */
  isPro: boolean;

  completeOnboarding: () => void;
  setQuizAnswer: (key: keyof QuizAnswers, value: string) => void;
  recordScanUsed: () => void;
  /** Sync the local mirror to the server's authoritative count. */
  setFreeScansUsed: (count: number) => void;
  setPro: (isPro: boolean) => void;
  resetAllData: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      quizAnswers: {},
      freeScansUsed: 0,
      isPro: false,

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      setQuizAnswer: (key, value) =>
        set((s) => ({ quizAnswers: { ...s.quizAnswers, [key]: value } })),
      recordScanUsed: () => set((s) => ({ freeScansUsed: s.freeScansUsed + 1 })),
      setFreeScansUsed: (count) => set({ freeScansUsed: count }),
      setPro: (isPro) => set({ isPro }),
      resetAllData: () =>
        set({
          hasCompletedOnboarding: false,
          quizAnswers: {},
          freeScansUsed: 0,
        }),
    }),
    {
      name: 'plantrx-app-state',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export function freeScansRemaining(freeScansUsed: number): number {
  return Math.max(0, FREE_SCAN_LIMIT - freeScansUsed);
}
