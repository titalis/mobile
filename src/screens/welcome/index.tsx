import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CartIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { APP_NAME } from '@/constants';
import { fonts, palette, radius, spacing, useColors } from '@/theme';

import { HeroIllustration } from './hero-illustration';
import { SocialButton } from './social-button';

type WelcomeProps = {
  onContinueWithGoogle?: () => void;
  onContinueWithApple?: () => void;
  onOpenTerms?: () => void;
  onOpenPrivacy?: () => void;
};

/** Welcome / sign-in screen. Source: "Welcome · sign in" artboard on the design canvas. */
export function Welcome({
  onContinueWithGoogle,
  onContinueWithApple,
  onOpenTerms,
  onOpenPrivacy,
}: WelcomeProps) {
  const insets = useSafeAreaInsets();
  const colors = useColors();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
      ]}
      alwaysBounceVertical={false}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brand}>
        <View style={styles.logo}>
          <CartIcon size={20} color={palette.primary[80]} strokeWidth={2.2} />
        </View>
        <ThemedText variant="brandWordmark">{APP_NAME}</ThemedText>
      </View>

      <View style={styles.hero}>
        <HeroIllustration />
      </View>

      <View style={styles.intro}>
        <ThemedText variant="brandHero" accessibilityRole="header">
          The grocery list that fills itself
        </ThemedText>
        <ThemedText variant="bodyLarge" color="onSurfaceVariant">
          Scan anything as it runs out and it lands in your cart. Share carts with the people you
          live with, so nobody forgets the milk again.
        </ThemedText>
      </View>

      <View style={styles.spacer} />

      <View style={styles.actions}>
        <SocialButton provider="google" onPress={onContinueWithGoogle} />
        <SocialButton provider="apple" onPress={onContinueWithApple} />
      </View>

      <ThemedText variant="bodySmall" color="onSurfaceVariant" style={styles.legal}>
        By continuing you agree to our{' '}
        <ThemedText
          variant="bodySmall"
          accessibilityRole="link"
          onPress={onOpenTerms}
          style={[styles.legalLink, { color: colors.primary }]}
        >
          Terms
        </ThemedText>{' '}
        and{' '}
        <ThemedText
          variant="bodySmall"
          accessibilityRole="link"
          onPress={onOpenPrivacy}
          style={[styles.legalLink, { color: colors.primary }]}
        >
          Privacy Policy
        </ThemedText>
        .
      </ThemedText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 40,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: palette.primary[20],
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    marginTop: spacing.md,
    // The illustration bleeds to the screen edges.
    marginHorizontal: -spacing.xl,
  },
  intro: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  spacer: {
    flexGrow: 1,
    minHeight: spacing.xl,
  },
  actions: {
    gap: spacing.md,
  },
  legal: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.sm,
    textAlign: 'center',
  },
  legalLink: {
    fontFamily: fonts.semiBold,
  },
});
