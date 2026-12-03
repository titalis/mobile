import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { MicIcon, StopIcon } from '@/components/icons';

import { assistantColors as c } from './colors';

const SIZE = 88;

type MicButtonProps = {
  listening: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/**
 * The big round button. Listening: yellow with a stop square and a yellow pulsing ring (2.4 s,
 * growing 22 dp and fading). Otherwise: cream with a mic.
 */
export function MicButton({ listening, disabled = false, onPress }: MicButtonProps) {
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(pulse);
    pulse.set(0);
    if (listening && !reducedMotion) {
      pulse.set(withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.quad) }), -1, false));
    }
  }, [listening, pulse, reducedMotion]);

  const ring = useAnimatedStyle(() => ({
    opacity: listening ? 0.45 * (1 - pulse.get()) : 0,
    transform: [{ scale: 1 + (pulse.get() * 44) / SIZE }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View pointerEvents="none" style={[styles.ring, ring]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={listening ? 'Stop listening' : 'Start talking'}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: listening ? c.listening : c.cream },
          pressed && styles.pressed,
        ]}
      >
        {listening ? <StopIcon size={28} color={c.onListening} /> : <MicIcon size={36} color={c.onCream} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: c.listening,
  },
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // Board: 0 10px 30px rgba(0,0,0,.3), plus an 8 dp halo.
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3), 0 0 0 8px rgba(245, 255, 243, 0.12)',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
