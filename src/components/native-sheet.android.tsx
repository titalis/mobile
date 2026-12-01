import { Column, Host, ModalBottomSheet, type ModalBottomSheetRef } from '@expo/ui/jetpack-compose';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import type { NativeSheetProps } from './native-sheet';

/**
 * Material's ModalBottomSheet with `skipPartiallyExpanded`, so it opens fully at its content's
 * height. The universal `BottomSheet` only skips the half state with `snapPoints={['full']}`,
 * which also stretches the sheet to the full screen height.
 */
export function NativeSheet({ isPresented, onDismiss, containerColor, children }: NativeSheetProps) {
  const sheetRef = useRef<ModalBottomSheetRef>(null);
  // Stays mounted until the close animation ends, like the universal BottomSheet.
  const [mounted, setMounted] = useState(isPresented);
  if (isPresented && !mounted) setMounted(true);

  useEffect(() => {
    if (isPresented || !mounted) return;
    let cancelled = false;
    sheetRef.current?.hide().then(() => {
      if (!cancelled) setMounted(false);
    });
    return () => {
      cancelled = true;
    };
  }, [isPresented, mounted]);

  if (!mounted) return null;

  return (
    // Fills the screen without taking touches; the sheet draws its own scrim.
    <Host style={StyleSheet.absoluteFill} pointerEvents="none">
      <ModalBottomSheet
        ref={sheetRef}
        onDismissRequest={onDismiss}
        skipPartiallyExpanded
        containerColor={containerColor}
      >
        <Column>{children}</Column>
      </ModalBottomSheet>
    </Host>
  );
}
