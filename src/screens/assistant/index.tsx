import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import Animated, {
  Easing,
  Keyframe,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { useChat } from '@/api/assistant';
import type { CartBlock, CartDetail, CartItem, ChatTurn } from '@/api/types';
import { ArrowLeftIcon, KeyboardIcon, SparkleSmallIcon } from '@/components/icons';
import { ThemedText } from '@/components/themed-text';
import { TitaHead, TitaSparkle } from '@/components/tita-head';
import { historyToSend, MAX_MESSAGE_LENGTH, withExchange } from '@/lib/chat-history';
import { fonts, radius, sizes, spacing } from '@/theme';

import { CartCard } from './cart-card';
import { assistantColors as c } from './colors';
import { EdgeFade } from './edge-fade';
import { MicButton } from './mic-button';
import { ThinkingDots } from './thinking-dots';
import { Tita, TITA_SIZE as ORB_SIZE, type TitaFace } from './tita';
import { Transcript } from './transcript';
import { Waveform, type VolumeReading } from './waveform';

/** Spoken requests are recognised in Argentine Spanish, like the catalog and `/chat`. */
const LANG = 'es-AR';

/** Board positions (dp from the top of the screen, under the status bar). */
const ORB_TOP = 130;
const ORB_TOP_SMALL = 76;
const ORB_SMALL = 72;
const GLOW_SIZE = 520;
const TEXT_TOP = 410;
/** The conversation scrolls between these: under small Tita, above the controls. */
const ANSWER_TOP = 160;
const ANSWER_BOTTOM = 168;
/** Turns scrolling past an edge fade out over this many dp, instead of being cut off. */
const TOP_FADE = 24;
const BOTTOM_FADE = 16;
const CONTROLS_BOTTOM = 28;

/** Orb and glow move between their big and small places over 500 ms. */
const MOVE = { duration: 500, easing: Easing.bezier(0.2, 0, 0, 1) };
/** Answers rise 32 dp, grow from 0.97 and fade in (board: `.enter`). */
const ENTER = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: 32 }, { scale: 0.97 }] },
  100: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }], easing: Easing.bezier(0.05, 0.7, 0.1, 1) },
}).duration(500);

type Stage =
  /** Before the first microphone permission prompt: explains why it's needed. */
  | 'intro'
  | 'listening'
  | 'thinking'
  | 'answer'
  /** Nothing was heard, or the microphone isn't allowed. */
  | 'error';

/** What the screen shows for one question. The text sent as `history` is kept separately. */
type Turn = { question: string; reply?: string; blocks?: CartBlock[]; failed?: boolean };

/**
 * The voice assistant, Tita ("Assistant" boards). It listens in Spanish, shows the words
 * as they're recognised, sends the request to `/chat/v2` with the earlier turns, and shows
 * the reply and any carts it brought. Tita's face follows the state.
 */
type AssistantProps = {
  onClose: () => void;
  /** "Open cart" at the end of a cart in an answer. */
  onOpenCart: (cart: CartDetail) => void;
  /** A product in a cart in an answer. */
  onOpenProduct: (cart: CartDetail, item: CartItem) => void;
};

export function Assistant({ onClose, onOpenCart, onOpenProduct }: AssistantProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const chat = useChat();

  const [stage, setStageState] = useState<Stage>('listening');
  const [denied, setDenied] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  /**
   * The conversation as sent to `/chat/v2`: text only, the user's message and the reply for
   * each successful answer. The server keeps nothing, so follow-ups ("Casa") need it. It
   * lives only as long as this screen.
   */
  const historyRef = useRef<ChatTurn[]>([]);
  // Event handlers read these, so they always see the latest values.
  const stageRef = useRef<Stage>('listening');
  const setStage = (next: Stage) => {
    stageRef.current = next;
    setStageState(next);
  };
  const transcriptRef = useRef('');
  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  /** The latest volume reading, for the waveform, which turns them into bars on the UI thread. */
  const voice = useSharedValue<VolumeReading>({ level: 0, n: 0 });
  const readings = useRef(0);
  /** 0 = big orb in the middle, 1 = small orb at the top (answers). */
  const compact = useSharedValue(0);
  const dim = useSharedValue(0);

  useEffect(() => {
    const duration = reducedMotion ? 0 : MOVE.duration;
    compact.set(withTiming(stage === 'answer' ? 1 : 0, { ...MOVE, duration }));
    dim.set(withTiming(stage === 'error' ? 1 : 0, { duration: reducedMotion ? 0 : 250 }));
  }, [compact, dim, reducedMotion, stage]);

  const listen = async () => {
    const permission = await ExpoSpeechRecognitionModule.getPermissionsAsync();
    if (!permission.granted) {
      setStage(permission.canAskAgain ? 'intro' : 'error');
      setDenied(!permission.canAskAgain);
      return;
    }
    setDenied(false);
    transcriptRef.current = '';
    setTranscript('');
    setStage('listening');
    ExpoSpeechRecognitionModule.start({
      lang: LANG,
      interimResults: true,
      continuous: false,
      volumeChangeEventOptions: { enabled: true, intervalMillis: 100 },
    });
  };

  const allowMicrophone = async () => {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (permission.granted) {
      listen();
    } else {
      setDenied(true);
      setStage('error');
    }
  };

  const ask = (spoken: string) => {
    const question = spoken.slice(0, MAX_MESSAGE_LENGTH);
    setStage('thinking');
    chat.mutate(
      { message: question, history: historyToSend(historyRef.current) },
      {
        onSuccess: ({ reply, blocks }) => {
          // Only a successful answer joins the history, so a retry never duplicates turns.
          historyRef.current = withExchange(historyRef.current, question, reply);
          setTurns((all) => [...all, { question, reply, blocks }]);
          setStage('answer');
        },
        onError: () => {
          setTurns((all) => [...all, { question, failed: true }]);
          setStage('answer');
        },
      },
    );
  };

  // Start listening as soon as the screen opens (or explain the permission first).
  useEffect(() => {
    const opening = setTimeout(listen, 0);
    return () => {
      clearTimeout(opening);
      ExpoSpeechRecognitionModule.abort();
    };
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useSpeechRecognitionEvent('start', () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  });
  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript ?? '';
    transcriptRef.current = text;
    setTranscript(text);
  });
  useSpeechRecognitionEvent('volumechange', (event) => {
    // −2 to 10; below 0 is inaudible.
    const level = Math.min(1, Math.max(0, event.value) / 10);
    readings.current += 1;
    voice.set({ level, n: readings.current });
  });
  useSpeechRecognitionEvent('error', (event) => {
    if (event.error === 'aborted') return;
    if (event.error === 'not-allowed') setDenied(true);
    if (stageRef.current === 'listening' && !transcriptRef.current.trim()) setStage('error');
  });
  useSpeechRecognitionEvent('end', () => {
    if (stageRef.current !== 'listening') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const question = transcriptRef.current.trim();
    if (question) ask(question);
    else setStage('error');
  });

  const lastTurn = turns.at(-1);
  const retrying = stage === 'answer' && !!lastTurn?.failed;

  const onMic = () => {
    if (stage === 'listening') {
      ExpoSpeechRecognitionModule.stop();
    } else if (stage === 'intro') {
      allowMicrophone();
    } else if (retrying && lastTurn) {
      // Same question again, without listening.
      setTurns((all) => all.slice(0, -1));
      ask(lastTurn.question);
    } else if (stage === 'error' && denied) {
      // The system won't ask again: the user has to allow it in Settings.
      Linking.openSettings();
    } else if (stage !== 'thinking') {
      listen();
    }
  };

  const close = () => {
    ExpoSpeechRecognitionModule.abort();
    onClose();
  };

  const orbStyle = useAnimatedStyle(() => {
    const scale = 1 + compact.get() * (ORB_SMALL / ORB_SIZE - 1);
    // Keep the centre where the board puts it: from top 130 (200 dp) to top 76 (72 dp).
    const shift = (ORB_TOP_SMALL + ORB_SMALL / 2 - (ORB_TOP + ORB_SIZE / 2)) * compact.get();
    return { opacity: 1 - dim.get() * 0.45, transform: [{ translateY: shift }, { scale }] };
  });
  const glowStyle = useAnimatedStyle(() => ({
    // Board: the glow's centre moves from 230 to 120, and dims to 0.10 / 0.26.
    opacity: 1 - dim.get() * (1 - 0.1 / 0.26),
    transform: [{ translateY: -110 * compact.get() }],
  }));

  const { title, hint, caption } = texts(stage, denied, retrying, transcript.length > 0);
  const top = insets.top;

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <StatusBar style="light" />

      <Animated.View pointerEvents="none" style={[styles.glow, { top: top + ORB_TOP + ORB_SIZE / 2 - GLOW_SIZE / 2 }, glowStyle]}>
        <Svg width={GLOW_SIZE} height={GLOW_SIZE}>
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={c.glow} stopOpacity={0.26} />
              <Stop offset="0.62" stopColor={c.glow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={GLOW_SIZE / 2} cy={GLOW_SIZE / 2} r={GLOW_SIZE / 2} fill="url(#glow)" />
        </Svg>
      </Animated.View>

      <View style={[styles.topBar, { top: top + spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={close}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <ArrowLeftIcon color={c.text} />
        </Pressable>
        <View style={styles.titleRow}>
          <View>
            <TitaHead size={28} />
            <View style={styles.titleSparkle}>
              <TitaSparkle size={12} />
            </View>
          </View>
          <ThemedText variant="titleMedium" accessibilityRole="header" style={{ color: c.text }}>
            Ask Tita
          </ThemedText>
        </View>
      </View>

      <Animated.View style={[styles.orb, { top: top + ORB_TOP }, orbStyle]}>
        <Tita fast={stage === 'listening' || stage === 'thinking'} face={faceFor(stage, retrying)} />
      </Animated.View>

      {stage !== 'answer' ? (
        <View style={[styles.center, { top: top + TEXT_TOP }]}>
          <View style={styles.titleLine}>
            <ThemedText variant="headlineMedium" accessibilityLiveRegion="polite" style={styles.title}>
              {title}
            </ThemedText>
          </View>
          {stage === 'listening' ? <Waveform voice={voice} /> : null}
          {stage === 'thinking' ? <ThinkingDots /> : null}
          {(stage === 'listening' || stage === 'thinking') && transcript ? <Transcript text={transcript} /> : null}
          {hint ? (
            <ThemedText variant="bodyLarge" style={styles.hint}>
              {hint}
            </ThemedText>
          ) : null}
        </View>
      ) : (
        <Conversation
          turns={turns}
          top={top + ANSWER_TOP}
          bottom={insets.bottom + ANSWER_BOTTOM}
          animate={!reducedMotion}
          onOpenCart={onOpenCart}
          onOpenProduct={onOpenProduct}
        />
      )}

      <View style={[styles.controls, { bottom: insets.bottom + CONTROLS_BOTTOM }]}>
        <View style={styles.buttons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Type instead"
            accessibilityHint="Typing isn't available yet"
            accessibilityState={{ disabled: true }}
            disabled
            style={styles.keyboard}
          >
            <KeyboardIcon color={c.text} />
          </Pressable>
          <MicButton listening={stage === 'listening'} disabled={stage === 'thinking'} onPress={onMic} />
          <View style={styles.spacer} />
        </View>
        <ThemedText variant="titleMedium" style={{ color: c.text }}>
          {caption}
        </ThemedText>
      </View>
    </View>
  );
}

/** The requests and answers so far, newest at the bottom. Only the newest turn animates in. */
type ConversationProps = {
  turns: Turn[];
  top: number;
  bottom: number;
  animate: boolean;
  onOpenCart: (cart: CartDetail) => void;
  onOpenProduct: (cart: CartDetail, item: CartItem) => void;
};

function Conversation({ turns, top, bottom, animate, onOpenCart, onOpenProduct }: ConversationProps) {
  const scroll = useRef<ScrollViewInstance | null>(null);
  return (
    <EdgeFade top={TOP_FADE} bottom={BOTTOM_FADE} style={[styles.conversation, { top, bottom }]}>
      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.conversationContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: animate })}
      >
        {turns.map((turn, index) => {
          const newest = index === turns.length - 1 && animate;
          return (
            <View key={index} style={styles.turn}>
              <Animated.View entering={newest ? ENTER : undefined} style={styles.bubble}>
                <ThemedText variant="bodyLarge" style={{ color: c.text }}>
                  “{turn.question}”
                </ThemedText>
              </Animated.View>
              <Animated.View entering={newest ? ENTER.delay(80) : undefined} style={styles.answer}>
                <View style={styles.avatar}>
                  <SparkleSmallIcon size={18} color={c.onAvatar} />
                </View>
                <ThemedText variant="bodyLarge" style={[styles.answerText, { color: turn.failed ? c.textMuted : c.text }]}>
                  {turn.failed ? 'I couldn’t get an answer. Tap to try again.' : turn.reply}
                </ThemedText>
              </Animated.View>
              {/* Blocks the answer brought, in order, under the reply. */}
              {turn.blocks?.map((block, blockIndex) => (
                <Animated.View key={blockIndex} entering={newest ? ENTER.delay(160) : undefined}>
                  <CartCard
                    cart={block.cart}
                    onOpenCart={() => onOpenCart(block.cart)}
                    onOpenProduct={(item) => onOpenProduct(block.cart, item)}
                  />
                </Animated.View>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </EdgeFade>
  );
}

/** Tita's expression for each state. A failed answer is sad, like "didn't catch that". */
function faceFor(stage: Stage, retrying: boolean): TitaFace {
  switch (stage) {
    case 'intro':
    case 'listening':
      return 'listening';
    case 'thinking':
      return 'thinking';
    case 'answer':
      return retrying ? 'sad' : 'happy';
    case 'error':
      return 'sad';
  }
}

function texts(stage: Stage, denied: boolean, retrying: boolean, heard: boolean) {
  switch (stage) {
    case 'intro':
      return {
        title: 'Talk to the assistant',
        hint: 'To hear you, Titalis needs your microphone. What you say is turned into text and sent to the assistant.',
        caption: 'Tap to allow the microphone',
      };
    case 'listening':
      return {
        title: 'I’m listening…',
        hint: heard ? null : 'Tell me what you need. Try “Add milk and yerba” or “What’s missing for the asado?”',
        caption: 'Tap when you’re done',
      };
    case 'thinking':
      return { title: 'On it', hint: null, caption: 'Working on it…' };
    case 'answer':
      return { title: '', hint: null, caption: retrying ? 'Tap to try again' : 'Tap to ask something else' };
    case 'error':
      return {
        title: 'Sorry, I didn’t catch that',
        hint: denied
          ? 'I need the microphone to hear you. Allow it in Settings, or tap the keyboard to type it.'
          : 'Try again a little closer to the phone, or tap the keyboard to type it.',
        caption: denied ? 'Tap to open Settings' : 'Tap to try again',
      };
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    alignSelf: 'center',
    width: GLOW_SIZE,
    height: GLOW_SIZE,
  },
  topBar: {
    position: 'absolute',
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconButton: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  titleSparkle: {
    position: 'absolute',
    top: -4,
    right: -6,
  },
  pressed: {
    opacity: 0.7,
  },
  orb: {
    position: 'absolute',
    alignSelf: 'center',
  },
  center: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  titleLine: {
    alignItems: 'center',
  },
  title: {
    color: c.text,
    fontFamily: fonts.bold,
    textAlign: 'center',
  },
  hint: {
    color: c.textMuted,
    textAlign: 'center',
  },
  conversation: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  conversationContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.lg,
  },
  turn: {
    gap: spacing.lg,
  },
  bubble: {
    alignSelf: 'flex-end',
    marginLeft: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: c.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 6,
    borderBottomLeftRadius: 20,
  },
  answer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: c.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerText: {
    flex: 1,
    paddingTop: spacing.xs,
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: spacing.md,
  },
  buttons: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
  },
  keyboard: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: c.surfaceBorder,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: {
    width: 56,
    height: 56,
  },
});
