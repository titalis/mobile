import { Pressable, StyleSheet, View } from 'react-native';

import { SearchIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { titaColors, TitaHead, TitaSparkle } from '@/components/tita-head';
import { initialOf } from '@/lib/cart';
import { fonts, radius, shadows, sizes, spacing, useColors } from '@/theme';

type SearchBarProps = {
  userName: string | null;
  onSearchPress?: () => void;
  onProfilePress?: () => void;
  /** Tita's button: opens the voice assistant. */
  onAssistantPress?: () => void;
};

/** The pill at the top of Home: opens search, plus the user's avatar. */
export function SearchBar({ userName, onSearchPress, onProfilePress, onAssistantPress }: SearchBarProps) {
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

      {onAssistantPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ask Tita, your shopping assistant"
          onPress={onAssistantPress}
          hitSlop={4}
          style={({ pressed }) => [styles.assistant, { backgroundColor: colors.assistantButton }, pressed && styles.pressed]}
        >
          <TitaHead size={32} />
          <View style={styles.badge}>
            <TitaSparkle size={14} />
          </View>
        </Pressable>
      ) : null}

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
  assistant: {
    width: 40,
    height: 40,
    marginRight: spacing.xs,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Board: an 18 dp white circle at the top-right corner, with a yellow sparkle.
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 18,
    height: 18,
    borderRadius: radius.full,
    backgroundColor: titaColors.badge,
    alignItems: 'center',
    justifyContent: 'center',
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
