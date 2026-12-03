import MaskedViewBase from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentType, type ReactElement, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

// The package types MaskedView as a mixin that React Native 0.88's types reject as a JSX
// component. Its props are the same, so give it a plain component type.
const MaskedView = MaskedViewBase as unknown as ComponentType<ViewProps & { maskElement: ReactElement }>;

type EdgeFadeProps = {
  /** How many dp the content takes to fade out at the top and at the bottom edge. */
  top: number;
  bottom: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/**
 * Fades its content out at the top and bottom edges instead of cutting it off. It's a mask
 * on the content itself, not an overlay, so whatever is behind it (Tita's glow) shows
 * through unchanged.
 */
export function EdgeFade({ top, bottom, style, children }: EdgeFadeProps) {
  const [height, setHeight] = useState(0);
  // The fades as fractions of the measured height, so they keep their size on any screen.
  const locations: [number, number, number, number] = height
    ? [0, top / height, 1 - bottom / height, 1]
    : [0, 0.05, 0.97, 1];

  return (
    <View style={style} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
      <MaskedView
        style={styles.fill}
        maskElement={
          <LinearGradient
            style={styles.fill}
            colors={['transparent', '#000', '#000', 'transparent']}
            locations={locations}
          />
        }
      >
        {children}
      </MaskedView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
