import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { AppText } from '../src/components/AppText';
import { Button } from '../src/components/Button';
import { Screen } from '../src/components/Screen';
import { track } from '../src/lib/analytics';
import { colors, radii, spacing } from '../src/theme/tokens';

/**
 * Paywall — layout and compliance elements are final; prices shown here are
 * placeholders until Phase 2 pulls localized prices from RevenueCat Offerings.
 * Close button appears after a 2s delay but is NEVER hidden (App Store
 * requires dismissability).
 */
const PLACEHOLDER = {
  yearlyPrice: '$29.99',
  yearlyPerWeek: '$0.58',
  weeklyPrice: '$4.99',
};

const CLOSE_DELAY_MS = 2000;

type Plan = 'yearly' | 'weekly';

export default function Paywall() {
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<Plan>('yearly');
  const [closeVisible, setCloseVisible] = useState(false);

  useEffect(() => {
    track('paywall_viewed');
    const timer = setTimeout(() => setCloseVisible(true), CLOSE_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const benefits = [t('paywall.benefit1'), t('paywall.benefit2'), t('paywall.benefit3')];

  return (
    <Screen scroll={false}>
      <View style={styles.closeRow}>
        {closeVisible && (
          <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="close" size={28} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      <View style={styles.content}>
        <AppText variant="title" center>
          {t('paywall.headline')}
        </AppText>

        <View style={styles.benefits}>
          {benefits.map((benefit) => (
            <View key={benefit} style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              <AppText variant="bodyBold">{benefit}</AppText>
            </View>
          ))}
        </View>

        <View style={styles.plans}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedPlan('yearly')}
            style={[styles.plan, selectedPlan === 'yearly' && styles.planSelected]}
          >
            <View style={styles.badge}>
              <AppText variant="caption" color={colors.textOnPrimary}>
                {t('paywall.yearlyBadge', { perWeek: PLACEHOLDER.yearlyPerWeek })}
              </AppText>
            </View>
            <AppText variant="bodyBold">{t('paywall.yearlyTitle')}</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              {t('paywall.yearlyTrial', { price: PLACEHOLDER.yearlyPrice })}
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedPlan('weekly')}
            style={[styles.plan, selectedPlan === 'weekly' && styles.planSelected]}
          >
            <AppText variant="bodyBold">{t('paywall.weeklyTitle')}</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              {t('paywall.weeklyPrice', { price: PLACEHOLDER.weeklyPrice })}
            </AppText>
          </Pressable>
        </View>

        <Button
          label={selectedPlan === 'yearly' ? t('paywall.ctaTrial') : t('paywall.cta')}
          // Phase 2: RevenueCat purchase call goes here.
          onPress={() => {}}
        />

        <AppText variant="caption" color={colors.textMuted} center>
          {t('paywall.disclosure')}
        </AppText>

        <View style={styles.links}>
          {/* Phase 2 wires restore; Phase 4 supplies the hosted terms/privacy URLs. */}
          <AppText variant="caption" color={colors.textSecondary}>
            {t('paywall.restore')}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {t('paywall.terms')}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {t('paywall.privacy')}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  closeRow: {
    height: 32,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  benefits: {
    gap: spacing.sm,
    alignSelf: 'center',
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  plans: {
    gap: spacing.sm,
  },
  plan: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.xs,
    backgroundColor: colors.surface,
  },
  planSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.attention,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.xs,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
  },
});
