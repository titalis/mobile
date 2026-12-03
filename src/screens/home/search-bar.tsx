import { Pressable, StyleSheet, View } from 'react-native';

import { SearchIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { initialOf } from '@/lib/cart';
import { fonts, radius, shadows, sizes, spacing, useColors } from '@/theme';

type SearchBarProps = {
  userName: string | null;
  onSearchPress?: () => void;
  onProfilePress?: () => void;
};

/** The pill at the top of Home: opens search, plus the user's avatar. */
export function SearchBar({ userName, onSearchPress, onProfilePress }: SearchBarProps) {
  const colors = useColors();

  return (
    <View style={[styles.bar, { backgroundColor: colors.card, boxShadow: shadows.card }]}>
      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Search products"
        onPress={onSearchPress}
        style={({ pressed }) => [styles.search, pressed && styles.pressed]}
      >
        <SearchIcon color={colors.onSurface} />
        <ThemedText variant="bodyLarge" color="onSurfaceVariant" numberOfLines={1}>
          Search products
        </ThemedText>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Your profile"
        onPress={onProfilePress}
        hitSlop={8}
        style={({ pressed }) => [styles.avatar, { backgroundColor: colors.primary }, pressed && styles.pressed]}
      >
        <ThemedText variant="labelLarge" color="onPrimary" style={styles.avatarLabel}>
          {initialOf(userName)}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: sizes.searchBar,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  search: {
    flex: 1,
    height: sizes.searchBar,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  avatar: {
    width: 32,
    height: 32,
    marginRight: spacing.sm,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLabel: {
    fontFamily: fonts.bold,
  },
  pressed: {
    opacity: 0.7,
  },
});
