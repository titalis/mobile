import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import type { ProductLookup } from '@/api/types';
import { BottomCard } from '@/components/bottom-card';
import { ImageIcon, MinusIcon, PlusIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { formatPrice } from '@/lib/format';
import { categoryColorFor, leafCategory } from '@/lib/product';
import { fonts, radius, spacing, tabularNums, useColors, type ColorScheme } from '@/theme';

import type { KnownScanResult, ScanResult } from './use-scan-session';

type ResultCardProps = {
  result: ScanResult;
  cartName: string;
  /** Hides "Change cart" when there's no other cart to move to. */
  canChangeCart: boolean;
  saveError: string | null;
  onChangeQuantity: (direction: 1 | -1) => void;
  onUndo: () => void;
  onDismiss: () => void;
  onChangeCart: () => void;
  /** Tapping the product: opens its product detail. */
  onOpenProduct?: () => void;
  onRetry: () => void;
  onSearchInstead: () => void;
};

/** "Drinks · $ 14.500" (cheapest store), "Produce · $ 2.600 / kg", or "No price yet". */
function metaLine(product: ProductLookup) {
  const cheapest = product.offers.reduce<number | null>(
    (min, offer) => (min === null || offer.price < min ? offer.price : min),
    null,
  );
  const price =
    cheapest === null
      ? 'No price yet'
      : `${formatPrice(cheapest, product.offers[0]?.currency)}${product.weighable ? ' / kg' : ''}`;
  const category = leafCategory(product.categoryPath);
  return category ? `${category} · ${price}` : price;
}

/** "7 790070 012345" for EAN-13, as printed under the bars. Other codes as they are. */
export function formatBarcode(barcode: string) {
  return barcode.length === 13 ? `${barcode[0]} ${barcode.slice(1, 7)} ${barcode.slice(7)}` : barcode;
}

/** "3", or "1,5 kg" for weighed products. */
function quantityLabel(result: KnownScanResult) {
  const amount = result.quantity.toLocaleString('es-AR', { maximumFractionDigits: 3 });
  return result.unit === 'kg' ? `${amount} kg` : amount;
}

/** What the last scan did. Source: "Scanner · added / already in cart / unknown barcode". */
export function ResultCard(props: ResultCardProps) {
  const { result } = props;
  return (
    // A new key per scan replays the rise-in animation.
    <BottomCard key={result.barcode + result.kind} accessibilityRole="summary">
      {result.kind === 'unknown' ? (
        <UnknownProduct {...props} barcode={result.barcode} />
      ) : result.kind === 'error' ? (
        <ScanError {...props} message={result.message} barcode={result.barcode} />
      ) : (
        <KnownProduct {...props} result={result} />
      )}
    </BottomCard>
  );
}

function KnownProduct({
  result,
  cartName,
  canChangeCart,
  saveError,
  onChangeQuantity,
  onUndo,
  onDismiss,
  onChangeCart,
  onOpenProduct,
}: ResultCardProps & { result: KnownScanResult }) {
  const colors = useColors();
  const { product } = result;
  const added = result.kind === 'added';
  const pastel = categoryColorFor(product.categoryPath);
  const status = added ? `Added to ${cartName}` : `Already in ${cartName}`;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${status}: ${product.name}, ${metaLine(product)}`}
        accessibilityHint="Shows its prices by store"
        onPress={onOpenProduct}
        disabled={!onOpenProduct}
        style={({ pressed }) => pressed && styles.dimmed}
      >
        <Header
          thumb={
            product.image ? (
              <Image
                source={product.image}
                contentFit="contain"
                style={[styles.thumb, { borderColor: colors.surfaceVariant, borderWidth: 1 }]}
                accessible={false}
                transition={150}
              />
            ) : (
              <Thumb background={pastel.background} ink={pastel.ink} />
            )
          }
          status={status}
          statusColor={added ? 'primary' : 'tertiary'}
          title={product.name}
          meta={metaLine(product)}
        />
      </Pressable>

      <View style={styles.actions}>
        <View style={[styles.stepper, { backgroundColor: colors.secondaryContainer }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="One less"
            disabled={result.quantity === 0}
            onPress={() => onChangeQuantity(-1)}
            hitSlop={4}
            style={({ pressed }) => [
              styles.stepperButton,
              { backgroundColor: colors.card },
              (pressed || result.quantity === 0) && styles.dimmed,
            ]}
          >
            <MinusIcon size={18} color={colors.onSecondaryContainer} strokeWidth={2.5} />
          </Pressable>
          <ThemedText
            variant="titleMedium"
            color="onSecondaryContainer"
            accessibilityLiveRegion="polite"
            accessibilityLabel={`Quantity ${quantityLabel(result)}`}
            style={[styles.quantity, tabularNums]}
          >
            {quantityLabel(result)}
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="One more"
            onPress={() => onChangeQuantity(1)}
            hitSlop={4}
            style={({ pressed }) => [
              styles.stepperButton,
              { backgroundColor: colors.primary },
              // "Already": the ring suggests + as the way to get more.
              !added && { boxShadow: `0 0 0 3px ${colors.primaryContainer}` },
              pressed && styles.dimmed,
            ]}
          >
            <PlusIcon size={18} color={colors.onPrimary} strokeWidth={2.5} />
          </Pressable>
        </View>

        <View style={styles.trailing}>
          <TextButton label={added ? 'Undo' : 'Dismiss'} onPress={added ? onUndo : onDismiss} />
          {canChangeCart ? <OutlinedButton label="Change cart" onPress={onChangeCart} /> : null}
        </View>
      </View>

      {saveError ? (
        <ThemedText variant="bodySmall" color="error" accessibilityRole="alert">
          {saveError}
        </ThemedText>
      ) : null}
    </>
  );
}

/**
 * Not in the catalog. The design names it here ("What is this?"), but the
 * backend can't create products yet, so this offers a name search instead.
 */
function UnknownProduct({ barcode, onDismiss, onSearchInstead }: ResultCardProps & { barcode: string }) {
  const colors = useColors();
  return (
    <>
      <Header
        thumb={<Thumb background={colors.surfaceContainer} ink={colors.onSurfaceVariant} />}
        status="We don’t know this one yet"
        statusColor="onSurfaceVariant"
        title="New product"
        meta={`Barcode ${formatBarcode(barcode)}`}
      />
      <View style={styles.row}>
        <OutlinedButton label="Skip" onPress={onDismiss} style={styles.flex1} />
        <FilledButton label="Search by name" onPress={onSearchInstead} style={styles.flex2} />
      </View>
    </>
  );
}

function ScanError({
  message,
  barcode,
  onDismiss,
  onRetry,
}: ResultCardProps & { message: string; barcode: string }) {
  const colors = useColors();
  return (
    <>
      <Header
        thumb={<Thumb background={colors.errorContainer} ink={colors.onErrorContainer} />}
        status="Not added"
        statusColor="error"
        title={message}
        titleVariant="titleMedium"
        meta={`Barcode ${formatBarcode(barcode)}`}
      />
      <View style={styles.row}>
        <OutlinedButton label="Skip" onPress={onDismiss} style={styles.flex1} />
        <FilledButton label="Try again" onPress={onRetry} style={styles.flex2} />
      </View>
    </>
  );
}

// ── Pieces ───────────────────────────────────────────────────────────────────

function Header({
  thumb,
  status,
  statusColor,
  title,
  titleVariant = 'titleLarge',
  meta,
}: {
  thumb: ReactNode;
  status: string;
  statusColor: keyof ColorScheme;
  title: string;
  titleVariant?: 'titleLarge' | 'titleMedium';
  meta: string;
}) {
  return (
    <View style={styles.header}>
      {thumb}
      <View style={styles.headerText}>
        <ThemedText variant="labelLarge" color={statusColor} style={styles.status} numberOfLines={1}>
          {status}
        </ThemedText>
        <ThemedText variant={titleVariant} style={titleVariant === 'titleLarge' && styles.title} numberOfLines={2}>
          {title}
        </ThemedText>
        <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={tabularNums} numberOfLines={1}>
          {meta}
        </ThemedText>
      </View>
    </View>
  );
}

function Thumb({ background, ink }: { background: string; ink: string }) {
  return (
    <View style={[styles.thumb, { backgroundColor: background }]}>
      <ImageIcon size={28} color={ink} />
    </View>
  );
}

type ButtonProps = { label: string; onPress: () => void; style?: ViewStyle };

function TextButton({ label, onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles.textButton, pressed && styles.dimmed]}
    >
      <ThemedText variant="labelLarge" color="primary">
        {label}
      </ThemedText>
    </Pressable>
  );
}

function OutlinedButton({ label, onPress, style }: ButtonProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderWidth: 1, borderColor: colors.outline },
        style,
        pressed && styles.dimmed,
      ]}
    >
      <ThemedText variant="labelLarge" color="primary" numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function FilledButton({ label, onPress, style, disabled }: ButtonProps & { disabled?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles.tall,
        { backgroundColor: colors.primary },
        style,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <ThemedText variant="labelLarge" color="onPrimary" numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const THUMB = 72;
const STEPPER_BUTTON = 44;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },
  status: {
    fontFamily: fonts.bold,
  },
  title: {
    fontFamily: fonts.bold,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    padding: spacing.xs,
  },
  stepperButton: {
    width: STEPPER_BUTTON,
    height: STEPPER_BUTTON,
    borderRadius: STEPPER_BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    minWidth: 40,
    paddingHorizontal: spacing.xs,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 18,
  },
  trailing: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    height: STEPPER_BUTTON,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tall: {
    height: 48,
  },
  textButton: {
    paddingHorizontal: spacing.md,
  },
  flex1: {
    flex: 1,
    height: 48,
  },
  flex2: {
    flex: 2,
  },
  dimmed: {
    opacity: 0.6,
  },
});
