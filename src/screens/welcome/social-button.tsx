import Ionicons from '@expo/vector-icons/Ionicons';
import * as AppleAuthentication from 'expo-apple-authentication';
import { ActivityIndicator, Platform, Pressable, StyleSheet, useColorScheme, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { radius, sizes, spacing } from '@/theme';

import { useWelcomeColors } from './colors';
import { GoogleLogo } from './google-logo';

type SocialButtonProps = {
  provider: 'google' | 'apple';
  onPress?: () => void;
  /** Shows a spinner in place of the logo. */
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const labels = {
  google: 'Continue with Google',
  apple: 'Continue with Apple',
} as const;

/**
 * Full-width pill button for signing in with Google or Apple.
 *
 * On iOS the Apple button is Apple's own native button, as App Store rules and the
 * "App patterns" board require. Only its height and corner radius follow our system.
 * Android has no official Apple button, so it gets our version with the Apple logo.
 */
export function SocialButton({ provider, onPress, loading = false, disabled = false, style }: SocialButtonProps) {
  const colors = useWelcomeColors();
  const scheme = useColorScheme();

  if (provider === 'apple' && Platform.OS === 'ios') {
    return (
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={
          scheme === 'dark'
            ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
            : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
        }
        cornerRadius={sizes.buttonLarge / 2}
        onPress={disabled ? () => {} : (onPress ?? (() => {}))}
        style={[styles.appleNative, disabled && styles.disabled, style]}
      />
    );
  }

  const isGoogle = provider === 'google';
  const labelColor = isGoogle ? colors.googleButtonLabel : colors.appleButtonLabel;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={labels[provider]}
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isGoogle
          ? { backgroundColor: colors.googleButton, borderWidth: 1, borderColor: colors.googleButtonBorder }
          : { backgroundColor: colors.appleButton },
        pressed && styles.pressed,
        disabled && !loading && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : isGoogle ? (
        <GoogleLogo size={20} />
      ) : (
        <Ionicons name="logo-apple" size={22} color={labelColor} />
      )}
      <ThemedText variant="titleMedium" style={{ color: labelColor }}>
        {labels[provider]}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: sizes.buttonLarge,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
  appleNative: {
    width: '100%',
    height: sizes.buttonLarge,
  },
});
