import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronRightIcon, PeopleIcon, PlusIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { fonts, radius, spacing, useColors } from '@/theme';

type AddCartMenuProps = {
  onCreate: () => void;
  onJoin: () => void;
};

/** "Add a cart" sheet: create one or join one. Source: "Add cart · new or join" board. */
export function AddCartMenu({ onCreate, onJoin }: AddCartMenuProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + spacing.xl }]}>
      <ThemedText variant="titleLarge" accessibilityRole="header" style={styles.title}>
        Add a cart
      </ThemedText>
      <View>
        <MenuRow
          title="Create a cart"
          subtitle="Start a new list and invite people"
          icon={<PlusIcon size={22} strokeWidth={2.2} color={colors.onSecondaryContainer} />}
          iconBackground={colors.secondaryContainer}
          onPress={onCreate}
        />
        <MenuRow
          title="Join a cart"
          subtitle="Use the link or code someone sent you"
          icon={<PeopleIcon size={22} color={colors.onTertiaryContainer} />}
          iconBackground={colors.tertiaryContainer}
          onPress={onJoin}
        />
      </View>
    </View>
  );
}

type MenuRowProps = {
  title: string;
  subtitle: string;
  icon: ReactNode;
  iconBackground: string;
  onPress: () => void;
};

function MenuRow({ title, subtitle, icon, iconBackground, onPress }: MenuRowProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceContainer }]}
    >
      <View style={[styles.icon, { backgroundColor: iconBackground }]}>{icon}</View>
      <View style={styles.text}>
        <ThemedText variant="titleMedium" style={styles.bold}>
          {title}
        </ThemedText>
        <ThemedText variant="bodyMedium" color="onSurfaceVariant">
          {subtitle}
        </ThemedText>
      </View>
      <ChevronRightIcon size={20} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.bold,
    paddingHorizontal: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.md,
    minHeight: 72,
    borderRadius: radius.lg,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  bold: {
    fontFamily: fonts.bold,
  },
});
