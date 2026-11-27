import { Text, type TextProps } from 'react-native';

import {
  maxFontSizeMultiplier,
  typography,
  useColors,
  type ColorScheme,
  type TypographyVariant,
} from '@/theme';

type ThemedTextProps = TextProps & {
  /** Type scale role. Defaults to `bodyLarge`. */
  variant?: TypographyVariant;
  /** Color role. Defaults to `onSurface`. */
  color?: keyof ColorScheme;
};

/** Text that uses the app's type scale and color roles. Screens should use this instead of setting fontSize. */
export function ThemedText({
  variant = 'bodyLarge',
  color = 'onSurface',
  style,
  ...props
}: ThemedTextProps) {
  const colors = useColors();
  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier[variant]}
      style={[typography[variant], { color: colors[color] }, style]}
      {...props}
    />
  );
}
