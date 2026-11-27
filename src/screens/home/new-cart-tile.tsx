import { Pressable, StyleSheet, View } from 'react-native';

import { PlusIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { radius, spacing, useColors } from '@/theme';

import { CART_TILE_MIN_HEIGHT } from './cart-tile';

/** Dashed "New cart" tile at the end of the carts grid. */
export function NewCartTile({ onPress }: { onPress?: () => void }) {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="New cart"
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        { borderColor: colors.outline },
        pressed && { backgroundColor: colors.surfaceContainer },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: colors.secondaryContainer }]}>
        <PlusIcon color={colors.onSecondaryContainer} />
      </View>
      <ThemedText variant="labelLarge" color="primary">
        New cart
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: CART_TILE_MIN_HEIGHT,
    borderRadius: radius.cartCard,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
