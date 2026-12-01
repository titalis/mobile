import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { radius, shadows, sizes, spacing, useColors } from '@/theme';

type MenuProps = {
  visible: boolean;
  onClose: () => void;
  /** Read by screen readers, e.g. "Cart options". */
  label: string;
  /** Where the menu's top-right corner goes, in screen coordinates (e.g. under the button that opened it). */
  top: number;
  right: number;
  children: ReactNode;
};

/**
 * A popup menu over the screen. Tapping outside it or the Android back button closes it.
 * Source: "Cart · options menu" board.
 */
export function Menu({ visible, onClose, label, top, right, children }: MenuProps) {
  const colors = useColors();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityLabel="Close menu" style={StyleSheet.absoluteFill} onPress={onClose} />
      <View
        accessibilityRole="menu"
        accessibilityLabel={label}
        style={[styles.menu, { top, right, backgroundColor: colors.card, boxShadow: shadows.level3 }]}
      >
        {children}
      </View>
    </Modal>
  );
}

type MenuItemProps = {
  label: string;
  icon: (color: string) => ReactNode;
  onPress: () => void;
  /** Red, for actions like "Delete cart". */
  destructive?: boolean;
};

export function MenuItem({ label, icon, onPress, destructive = false }: MenuItemProps) {
  const colors = useColors();
  const color = destructive ? colors.error : colors.onSurface;
  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.surfaceContainer }]}
    >
      {icon(destructive ? colors.error : colors.onSurfaceVariant)}
      <ThemedText variant="bodyLarge" style={{ color }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function MenuSeparator() {
  const colors = useColors();
  return <View style={[styles.separator, { backgroundColor: colors.surfaceContainerHighest }]} />;
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    width: 232,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.minTouchTarget,
    paddingHorizontal: spacing.lg,
  },
  separator: {
    height: 1,
    marginVertical: spacing.sm,
  },
});
