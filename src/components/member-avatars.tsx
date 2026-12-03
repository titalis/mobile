import { StyleSheet, View } from 'react-native';

import type { CartMember } from '@/api/types';
import { initialOf } from '@/lib/cart';
import { fonts, palette, radius } from '@/theme';

import { ThemedText } from './themed-text';

// Avatar colors on the dark green feature surface, in member order.
const avatarColors = [
  { background: palette.primary[80], ink: palette.primary[10] },
  { background: palette.tertiary[80], ink: palette.tertiary[10] },
  { background: palette.secondary[80], ink: palette.secondary[10] },
];
const MAX_AVATARS = 3;

/**
 * Overlapping initials of a cart's first members, for the dark green surfaces
 * (the "Main cart" card and the cart header). Hidden from screen readers: the
 * surrounding text names the members.
 */
export function MemberAvatars({
  members,
  ringColor,
  size = 32,
}: {
  /** The full list or the `GET /carts` preview: only the first 3 are drawn. */
  members: Pick<CartMember, 'userId' | 'name'>[];
  /** The surface color, drawn around each avatar so they read as separate. */
  ringColor: string;
  size?: number;
}) {
  if (members.length === 0) return null;
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {members.slice(0, MAX_AVATARS).map((member, index) => {
        const color = avatarColors[index % avatarColors.length];
        return (
          <View
            key={member.userId}
            style={[
              styles.avatar,
              { width: size, height: size, backgroundColor: color.background, borderColor: ringColor },
              index > 0 && { marginLeft: -Math.round(size / 4) },
            ]}
          >
            <ThemedText variant={size < 30 ? 'labelSmall' : 'labelMedium'} style={[styles.initial, { color: color.ink }]}>
              {initialOf(member.name)}
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  avatar: {
    borderRadius: radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontFamily: fonts.bold,
  },
});
