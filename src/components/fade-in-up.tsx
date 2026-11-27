import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing } from 'react-native';

import { useReducedMotion } from '@/lib/use-reduced-motion';

const DURATION = 280;
const EASING = Easing.bezier(0.2, 0, 0, 1);
const DISTANCE = 6;

/** Fades its content in while it rises a few pixels. Appears instantly when reduce motion is on. */
export function FadeInUp({ delay = 0, children }: { delay?: number; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: DURATION,
      delay,
      easing: EASING,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, delay, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [DISTANCE, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}
