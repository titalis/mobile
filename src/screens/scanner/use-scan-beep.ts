import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';

const BEEP = require('../../../assets/sounds/scan-beep.wav');

/**
 * The checkout "beep" when a barcode is read. Loaded once when the scanner
 * opens, so it plays without delay. It respects the silent switch and mixes
 * with whatever the user is listening to instead of pausing it.
 */
export function useScanBeep() {
  const playerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});

    const player = createAudioPlayer(BEEP);
    playerRef.current = player;

    // Warm-up: the first play of a new player sets up the device's audio output,
    // and a clip this short ends before that's done, so the first scan was silent.
    // Play it once muted now; real beeps are then the second play.
    player.volume = 0;
    player.play();
    const subscription = player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish && player.volume === 0) player.volume = 1;
    });

    return () => {
      subscription.remove();
      player.remove();
      playerRef.current = null;
    };
  }, []);

  return useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      // A scan during the warm-up (the first ~100 ms) still beeps.
      player.volume = 1;
      // A player stays at the end after playing: rewind so every scan beeps.
      player.seekTo(0).catch(() => {});
      player.play();
    } catch {
      // A missing beep never blocks a scan.
    }
  }, []);
}
