import { BottomSheet } from '@expo/ui';
import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';

export type NativeSheetProps = {
  isPresented: boolean;
  onDismiss: () => void;
  containerColor?: ColorValue;
  /** React Native content: wrap it in one `RNHostView`. */
  children: ReactNode;
};

/**
 * A native bottom sheet sized to its content (SwiftUI on iOS). Android has its own file
 * so the sheet opens fully instead of stopping halfway.
 */
export function NativeSheet({ isPresented, onDismiss, containerColor, children }: NativeSheetProps) {
  return (
    <BottomSheet isPresented={isPresented} onDismiss={onDismiss} contentPadding={0} containerColor={containerColor}>
      {children}
    </BottomSheet>
  );
}
