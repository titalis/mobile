import { Pressable, StyleSheet } from 'react-native';

import { ScanIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { radius, shadows, sizes, spacing, useColors } from '@/theme';

/** Extended FAB in tertiaryContainer: the scanner is the hero action. */
export function ScanFab({ bottom, onPress }: { bottom: number; onPress?: () => void }) {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Scan a barcode"
      onPress={onPress}
      style={({ pressed }) => [
        styles.fab,
        { bottom, backgroundColor: colors.tertiaryContainer, boxShadow: shadows.level3 },
        pressed && styles.pressed,
      ]}
    >
      <ScanIcon color={colors.onTertiaryContainer} />
      <ThemedText variant="titleMedium" color="onTertiaryContainer">
        Scan
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.lg,
    height: sizes.fabExtended,
    paddingLeft: spacing.lg,
    paddingRight: 20,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
});
