import { StyleSheet, View } from 'react-native';
import Animated, { Keyframe, useReducedMotion } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';

import { assistantColors as c } from './colors';

/** A word fades in and rises 4 dp over 250 ms (board: `.word`). */
const WORD_IN = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: 4 }] },
  100: { opacity: 1, transform: [{ translateY: 0 }] },
}).duration(250);

/**
 * The live transcript, word by word. Words are keyed by position and text, so a word the
 * recognizer corrects fades in again, and words already shown stay put.
 */
export function Transcript({ text }: { text: string }) {
  const reducedMotion = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <View style={styles.wrap} accessible accessibilityLabel={text} accessibilityLiveRegion="polite">
      {words.map((word, index) => (
        <Animated.View key={`${index}-${word}`} entering={reducedMotion ? undefined : WORD_IN}>
          <ThemedText variant="titleLarge" style={styles.word}>
            {word}
          </ThemedText>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 6,
  },
  word: {
    color: c.text,
  },
});
