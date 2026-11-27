import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeftIcon, CloseIcon } from '@/components/icons';
import { sizes, spacing, typography, useColors } from '@/theme';

type SearchHeaderProps = {
  query: string;
  onChangeQuery: (query: string) => void;
  onSubmit: () => void;
  onBack: () => void;
};

/** White top bar: back, the search field, and clear once there's text. */
export function SearchHeader({ query, onChangeQuery, onSubmit, onBack }: SearchHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top, backgroundColor: colors.card, borderBottomColor: colors.surfaceVariant },
      ]}
    >
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.iconButton, pressed && { backgroundColor: colors.surfaceContainer }]}
        >
          <ArrowLeftIcon color={colors.onSurface} />
        </Pressable>

        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          onSubmitEditing={onSubmit}
          placeholder="Search products"
          placeholderTextColor={colors.onSurfaceVariant}
          accessibilityLabel="Search products"
          autoFocus
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="never"
          style={[styles.input, typography.bodyLarge, { color: colors.onSurface }]}
        />

        {query.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => onChangeQuery('')}
            style={({ pressed }) => [styles.iconButton, pressed && { backgroundColor: colors.surfaceContainer }]}
          >
            <CloseIcon size={22} color={colors.onSurfaceVariant} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bar: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  iconButton: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: sizes.minTouchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: sizes.minTouchTarget,
  },
});
