import React from 'react';
import { Redirect } from 'expo-router';

import { useAppStore } from '../src/state/useAppStore';

/** Entry gate: first launch goes to onboarding, returning users to tabs. */
export default function Index() {
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  return <Redirect href={hasCompletedOnboarding ? '/(tabs)' : '/onboarding'} />;
}
