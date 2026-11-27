import { Pressable, StyleSheet, View } from 'react-native';

import { ClockIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { fonts, radius, spacing, useColors } from '@/theme';

type RecentSearchesProps = {
  recent: string[];
  onPick: (query: string) => void;
  onRemove: (query: string) => void;
};

const VISIBLE_RECENT = 6;

/** Outlined chips for the last searches. Long press removes one. */
export function RecentSearches({ recent, onPick, onRemove }: RecentSearchesProps) {
  const colors = useColors();

  if (recent.length === 0) {
    return (
      <View style={styles.section}>
        <ThemedText variant="bodyMedium" color="onSurfaceVariant">
          Search by product name or brand, like “yerba” or “Playadito”.
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <ThemedText variant="titleSmall" color="onSurfaceVariant" accessibilityRole="header">
        Recent
      </ThemedText>
      <View style={styles.chips}>
        {recent.slice(0, VISIBLE_RECENT).map((query) => (
          <Pressable
            key={query}
            accessibilityRole="button"
            accessibilityLabel={`Search for ${query}`}
            accessibilityHint="Long press to remove from recent searches"
            onPress={() => onPick(query)}
            onLongPress={() => onRemove(query)}
            style={({ pressed }) => [
              styles.chip,
              { borderColor: colors.outlineVariant, backgroundColor: pressed ? colors.surfaceContainer : colors.card },
            ]}
          >
            <ClockIcon size={16} color={colors.onSurfaceVariant} />
            <ThemedText variant="labelLarge" style={[styles.chipLabel, { color: colors.onSurface }]} numberOfLines={1}>
              {query}
            </ThemedText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    // The list already has 12 of side padding; the design puts these at 16.
    paddingHorizontal: spacing.xs,
    paddingBottom: 20,
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    height: 36,
    paddingLeft: 10,
    paddingRight: 14,
    borderWidth: 1,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
  },
  chipLabel: {
    // Chips use the medium weight in the design.
    fontFamily: fonts.medium,
    flexShrink: 1,
  },
});
