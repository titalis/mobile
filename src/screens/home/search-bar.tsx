import { Pressable, StyleSheet, View } from 'react-native';

import { SearchIcon, SparkleIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { initialOf } from '@/lib/cart';
import { fonts, radius, shadows, sizes, spacing, useColors } from '@/theme';

type SearchBarProps = {
  userName: string | null;
  onSearchPress?: () => void;
  onProfilePress?: () => void;
  /** The sparkle button: opens the voice assistant. */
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
          accessibilityLabel="Ask the assistant"
          onPress={onAssistantPress}
          hitSlop={4}
          style={({ pressed }) => [styles.assistant, { backgroundColor: colors.assistantButton }, pressed && styles.pressed]}
        >
          <SparkleIcon size={22} color={colors.primary} />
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
