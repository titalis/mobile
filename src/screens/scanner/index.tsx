import { CameraView, useCameraPermissions, type BarcodeType } from 'expo-camera';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCarts } from '@/api/carts';
import type { ProductLookup } from '@/api/types';
import { CartIcon, ChevronDownIcon, CloseIcon, FlashIcon, KeyboardIcon, SearchIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { fonts, radius, sizes, spacing, typography } from '@/theme';

import { CartPicker } from '@/components/cart-picker';
import { scannerColors } from './colors';
import { ManualEntry } from './manual-entry';
import { ResultCard } from './result-card';
import { useScanSession, type ScanResult } from './use-scan-session';
import { VIEWFINDER_HEIGHT, Viewfinder, type ViewfinderState } from './viewfinder';

type ScannerProps = {
  /** The cart to scan into. Defaults to the "Up next" cart (the first one). */
  initialCartId?: string;
  onClose: () => void;
  onSearchInstead: () => void;
  /** Tapping the scanned product: opens its product detail, acting on the cart it went into. */
  onOpenProduct?: (product: ProductLookup, cartId: string) => void;
};

/** Grocery barcodes. UPC-A is EAN-13 with a leading 0; the backend accepts both. */
const BARCODE_TYPES: BarcodeType[] = ['ean13', 'ean8', 'upc_a'];

/** Where things sit, measured from the top safe area (the artboard has no status bar). */
const LAYOUT = { topBar: 16, tally: 76, viewfinder: 172 } as const;

type Overlay = 'pickTarget' | 'moveItem' | 'typeCode' | null;

function message(result: ScanResult | null, looking: boolean): [string, string] {
  if (looking) return ['Looking it up…', 'One moment'];
  switch (result?.kind) {
    case 'added':
      return ['Added', 'Keep scanning, or adjust it below'];
    case 'already':
      return ['Already in this cart', 'Not added again, so a double scan won’t duplicate it'];
    case 'unknown':
      return ['New barcode', 'It isn’t in our catalog yet. Try searching for it by name.'];
    case 'error':
      return ['Not added', 'Keep scanning, or try again below'];
    default:
      return ['Point at a barcode', 'It adds itself to your cart. Keep scanning as many as you like.'];
  }
}

function viewfinderState(result: ScanResult | null, looking: boolean): ViewfinderState {
  if (looking || !result || result.kind === 'error') return 'ready';
  return result.kind;
}

/** Scan products straight into a cart. Source: the four "Scanner" artboards. */
export function Scanner({ initialCartId, onClose, onSearchInstead, onOpenProduct }: ScannerProps) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const carts = useCarts();
  const cartList = carts.data ?? [];

  const [chosenCartId, setChosenCartId] = useState(initialCartId);
  const cart = cartList.find((c) => c.id === chosenCartId) ?? cartList[0];
  const session = useScanSession(cart?.id);
  const { result, looking } = session;

  const [torch, setTorch] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);

  // Ask for the camera straight away the first time; the scanner is useless without it.
  useEffect(() => {
    if (permission?.status === 'undetermined' && permission.canAskAgain) requestPermission();
  }, [permission, requestPermission]);

  // False while another screen (product detail) is on top: the camera stops, so nothing is scanned unseen.
  const focused = useIsFocused();
  const noCarts = carts.data !== undefined && cartList.length === 0;
  const cameraOn = !!permission?.granted && !noCarts;
  // Keep scanning while a result shows ("Keep scanning"), but not behind a picker or the keyboard.
  const scanning = cameraOn && focused && !!cart && overlay === null;

  const [title, hint] = !permission?.granted
    ? permission && !permission.canAskAgain
      ? ['Camera is off', 'Turn on the camera for Titalis in Settings, or type the code instead.']
      : ['Allow the camera', 'Titalis reads barcodes with your camera. Nothing is recorded.']
    : noCarts
      ? ['No carts yet', 'Create a cart on Home first, then scan into it.']
      : message(result, looking);

  const pickTarget = (cartId: string) => {
    setOverlay(null);
    if (overlay === 'moveItem') session.moveTo(cartId);
    // Later scans go to the chosen cart either way.
    setChosenCartId(cartId);
  };

  const typed = (code: string) => {
    setOverlay(null);
    session.handleBarcode(code, 'typed');
  };

  let bottom: ReactNode;
  if (overlay === 'typeCode') {
    bottom = <ManualEntry onSubmit={typed} onCancel={() => setOverlay(null)} />;
  } else if (overlay && cart) {
    bottom = (
      <CartPicker
        title={overlay === 'moveItem' ? 'Move it to' : 'Add scans to'}
        carts={cartList}
        selectedId={overlay === 'moveItem' && result && 'cartId' in result ? result.cartId : cart.id}
        onPick={pickTarget}
        onCancel={() => setOverlay(null)}
      />
    );
  } else if (result && cart) {
    const resultCart = 'cartId' in result ? cartList.find((c) => c.id === result.cartId) : cart;
    bottom = (
      <ResultCard
        result={result}
        cartName={resultCart?.name ?? cart.name}
        canChangeCart={cartList.length > 1}
        saveError={session.saveError}
        onChangeQuantity={session.changeQuantity}
        onUndo={session.undo}
        onDismiss={session.dismiss}
        onChangeCart={() => setOverlay('moveItem')}
        onRetry={session.retry}
        onSearchInstead={onSearchInstead}
        onOpenProduct={
          onOpenProduct && 'product' in result ? () => onOpenProduct(result.product, result.cartId) : undefined
        }
      />
    );
  } else {
    bottom = (
      <View style={[styles.ghostRow, { marginBottom: insets.bottom + spacing.xxl }]}>
        {!noCarts ? <GhostButton icon={<KeyboardIcon size={20} color={scannerColors.text} />} label="Type the code" onPress={() => setOverlay('typeCode')} /> : null}
        <GhostButton icon={<SearchIcon size={20} color={scannerColors.text} />} label="Search instead" onPress={onSearchInstead} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      {cameraOn ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          active={focused}
          enableTorch={focused && torch}
          barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
          // Passing undefined pauses scanning (the preview stays on).
          onBarcodeScanned={scanning ? ({ data }) => session.handleBarcode(data, 'camera') : undefined}
          accessible={false}
        />
      ) : null}

      <View style={[styles.viewfinder, { top: insets.top + LAYOUT.viewfinder }]} pointerEvents="none">
        {cameraOn ? <Viewfinder state={viewfinderState(result, looking)} /> : null}
      </View>

      <View
        style={[styles.message, { top: insets.top + LAYOUT.viewfinder + VIEWFINDER_HEIGHT + spacing.xl }]}
        accessibilityLiveRegion="polite"
      >
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.hint}>{hint}</Text>
        {permission && !permission.granted ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
            style={({ pressed }) => [styles.allowButton, pressed && styles.dimmed]}
          >
            <Text style={styles.allowLabel}>{permission.canAskAgain ? 'Allow camera' : 'Open Settings'}</Text>
          </Pressable>
        ) : null}
      </View>

      {session.tally > 0 ? (
        <View style={[styles.tallyRow, { top: insets.top + LAYOUT.tally }]} pointerEvents="none">
          <View style={styles.tally}>
            <Text style={styles.tallyText} accessibilityLiveRegion="polite">
              ✓ {session.tally} {session.tally === 1 ? 'item' : 'items'} added this session
            </Text>
          </View>
        </View>
      ) : null}

      <View style={[styles.topBar, { top: insets.top + LAYOUT.topBar }]}>
        <RoundButton label="Close scanner" onPress={onClose}>
          <CloseIcon size={22} color={scannerColors.icon} strokeWidth={2.2} />
        </RoundButton>

        {cart ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Adding to ${cart.name}. Change cart`}
            onPress={() => setOverlay('pickTarget')}
            disabled={cartList.length < 2}
            style={({ pressed }) => [styles.chip, pressed && styles.dimmed]}
          >
            <View style={styles.chipIcon}>
              <CartIcon size={16} color={scannerColors.chipIcon} strokeWidth={2.2} />
            </View>
            <Text style={styles.chipText} numberOfLines={1}>
              Adding to <Text style={styles.chipCart}>{cart.name}</Text>
            </Text>
            {cartList.length > 1 ? <ChevronDownIcon size={18} color={scannerColors.onChip} /> : null}
          </Pressable>
        ) : (
          <View style={styles.flex} />
        )}

        {cameraOn ? (
          <RoundButton
            label={torch ? 'Turn off flashlight' : 'Turn on flashlight'}
            selected={torch}
            onPress={() => setTorch((on) => !on)}
          >
            <FlashIcon size={22} color={scannerColors.icon} filled={torch} />
          </RoundButton>
        ) : (
          <View style={styles.roundButton} />
        )}
      </View>

      <KeyboardAvoidingView behavior="padding" style={styles.bottom} pointerEvents="box-none">
        {bottom}
      </KeyboardAvoidingView>
    </View>
  );
}

function RoundButton({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.roundButton, { backgroundColor: scannerColors.roundButton }, pressed && styles.dimmed]}
    >
      {children}
    </Pressable>
  );
}

function GhostButton({ icon, label, onPress }: { icon: ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.ghost, pressed && styles.dimmed]}
    >
      {icon}
      <ThemedText variant="labelLarge" style={{ color: scannerColors.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: scannerColors.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  roundButton: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    flexShrink: 1,
    height: 40,
    paddingLeft: spacing.sm,
    paddingRight: spacing.md,
    borderRadius: radius.full,
    backgroundColor: scannerColors.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  chipIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: scannerColors.chipIconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    ...typography.labelLarge,
    flexShrink: 1,
    color: scannerColors.onChip,
  },
  chipCart: {
    fontFamily: fonts.bold,
  },
  tallyRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  tally: {
    height: 28,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: scannerColors.tallyBackground,
    justifyContent: 'center',
  },
  tallyText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: scannerColors.tallyText,
  },
  viewfinder: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  message: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.titleLarge,
    fontFamily: fonts.bold,
    color: scannerColors.text,
    textAlign: 'center',
  },
  hint: {
    ...typography.bodyMedium,
    color: scannerColors.textMuted,
    textAlign: 'center',
  },
  allowButton: {
    marginTop: spacing.md,
    height: 48,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    backgroundColor: scannerColors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowLabel: {
    ...typography.labelLarge,
    color: scannerColors.onChip,
  },
  bottom: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  ghostRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  ghost: {
    height: 48,
    paddingLeft: spacing.lg,
    paddingRight: 20,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: scannerColors.ghostBorder,
    backgroundColor: scannerColors.ghostButton,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dimmed: {
    opacity: 0.7,
  },
});
