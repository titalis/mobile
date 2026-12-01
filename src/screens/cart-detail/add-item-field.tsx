import { Pressable, StyleSheet, View } from 'react-native';

import { PlusIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { radius, shadows, sizes, spacing, useColors } from '@/theme';

/**
 * "Add an item" under the cart's header. Looks like a field, but it's one button that
 * opens search for this cart. Source: "Cart detail · Home groceries" board.
 */
export function AddItemField({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add an item"
      accessibilityHint="Searches products to add to this cart"
      onPress={onPress}
      style={({ pressed }) => [
        styles.field,
        { backgroundColor: colors.card, boxShadow: shadows.card },
        pressed && { backgroundColor: colors.surfaceContainerLow },
      ]}
    >
      <ThemedText variant="bodyLarge" color="onSurfaceVariant" style={styles.placeholder}>
        Add an item
      </ThemedText>
      <View style={[styles.plus, { backgroundColor: colors.secondaryContainer }]}>
        <PlusIcon size={22} color={colors.onSecondaryContainer} strokeWidth={2.4} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    borderRadius: radius.full,
  },
  placeholder: {
    flex: 1,
  },
  plus: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
