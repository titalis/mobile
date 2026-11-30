import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { BottomCard } from '@/components/bottom-card';
import { ThemedText } from '@/components/themed-text';
import { fonts, radius, spacing, typography, useColors } from '@/theme';

import { FilledButton } from './result-card';

/** PLUs of weighed products can be 3 digits; EANs are 8 or 13. */
const MIN_DIGITS = 3;

/** "Type the code": for barcodes the camera can't read (wrinkled, wet, bad light). */
export function ManualEntry({ onSubmit, onCancel }: { onSubmit: (code: string) => void; onCancel: () => void }) {
  const colors = useColors();
  const [code, setCode] = useState('');
  const digits = code.replace(/\D/g, '');
  const valid = digits.length >= MIN_DIGITS;

  const submit = () => {
    if (valid) onSubmit(digits);
  };

  return (
    <BottomCard>
      <View style={styles.field}>
        <ThemedText variant="labelLarge" color="onSurfaceVariant" nativeID="barcode-label">
          Barcode number
        </ThemedText>
        <TextInput
          value={code}
          onChangeText={setCode}
          onSubmitEditing={submit}
          autoFocus
          keyboardType="number-pad"
          returnKeyType="search"
          maxLength={20}
          placeholder="e.g. 7790070012345"
          placeholderTextColor={colors.outline}
          accessibilityLabelledBy="barcode-label"
          accessibilityLabel="Barcode number"
          selectionColor={colors.primary}
          style={[
            styles.input,
            typography.bodyLarge,
            { color: colors.onSurface, borderColor: colors.primary, backgroundColor: colors.card },
          ]}
        />
      </View>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          style={({ pressed }) => [styles.cancel, { borderColor: colors.outline }, pressed && styles.dimmed]}
        >
          <ThemedText variant="labelLarge" color="primary">
            Cancel
          </ThemedText>
        </Pressable>
        <FilledButton label="Look it up" onPress={submit} disabled={!valid} style={styles.submit} />
      </View>
    </BottomCard>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  input: {
    height: 52,
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.md,
    fontFamily: fonts.regular,
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cancel: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submit: {
    flex: 2,
  },
  dimmed: {
    opacity: 0.6,
  },
});
