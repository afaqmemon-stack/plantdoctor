import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '../../src/components/AppText';
import { Screen } from '../../src/components/Screen';
import { track } from '../../src/lib/analytics';
import { useAppStore } from '../../src/state/useAppStore';
import { colors, radii, spacing } from '../../src/theme/tokens';

/**
 * Onboarding quiz — 2 questions, one at a time.
 * Answers personalize nothing functionally in v1; they build commitment
 * and segment analytics. Tapping an answer auto-advances.
 */

const QUESTIONS = [
  {
    storeKey: 'plantCount',
    questionKey: 'onboarding.quiz.q1',
    answerKeys: ['onboarding.quiz.q1a1', 'onboarding.quiz.q1a2', 'onboarding.quiz.q1a3'],
  },
  {
    storeKey: 'biggestProblem',
    questionKey: 'onboarding.quiz.q2',
    answerKeys: [
      'onboarding.quiz.q2a1',
      'onboarding.quiz.q2a2',
      'onboarding.quiz.q2a3',
      'onboarding.quiz.q2a4',
    ],
  },
] as const;

export default function Quiz() {
  const { t } = useTranslation();
  const router = useRouter();
  const setQuizAnswer = useAppStore((s) => s.setQuizAnswer);
  const [questionIndex, setQuestionIndex] = useState(0);

  const question = QUESTIONS[questionIndex];

  const handleAnswer = (answerKey: string) => {
    // Store the stable key, not the translated text, so analytics
    // segments don't fragment by language.
    setQuizAnswer(question.storeKey, answerKey.split('.').pop() ?? answerKey);
    track('quiz_answered', { question: question.storeKey, answer: answerKey });

    if (questionIndex < QUESTIONS.length - 1) {
      setQuestionIndex(questionIndex + 1);
    } else {
      router.push('/onboarding/notifications');
    }
  };

  return (
    <Screen scroll={false}>
      <View style={styles.content}>
        <AppText variant="caption" color={colors.textMuted} center>
          {questionIndex + 1} / {QUESTIONS.length}
        </AppText>
        <AppText variant="title" center>
          {t(question.questionKey)}
        </AppText>
        <View style={styles.answers}>
          {question.answerKeys.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              onPress={() => handleAnswer(key)}
              style={({ pressed }) => [styles.answer, pressed && styles.answerPressed]}
            >
              <AppText variant="bodyBold">{t(key)}</AppText>
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  answers: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  answer: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  answerPressed: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
});
