import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

/**
 * Tita's own colours: the assistant's mascot looks the same in light and dark mode, like a
 * logo. Source: the "Assistant" boards and "Home · Ask Tita below Scan".
 */
export const titaColors = {
  yellow: '#FFC83D',
  red: '#E23B2E',
  leaf: '#8CD986',
  eyes: '#FFFFFF',
  /** Home's "Ask Tita" button: dark green with a lighter circle behind the head. */
  buttonBackground: '#003907',
  buttonCircle: '#0A4A12',
  buttonText: '#F5FFF3',
  buttonBorder: 'rgba(255, 200, 61, 0.55)',
  /** The small sparkle next to "Ask Tita". */
  sparkleLight: '#FFE9A8',
  ink: '#14170F',
} as const;

/**
 * Tita's head, the assistant's icon: a yellow rounded square with a red top, two eyes, a
 * smile and a leaf. Used in the assistant's header and Home's "Ask Tita" button.
 */
export function TitaHead({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
      <Path d="M20 7 C20 5 21 3.5 22.5 2.6" stroke={titaColors.leaf} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <Path d="M22.3 3 C24.5 0.6 28 0.8 29 1.6 C27.6 4 24.8 4.6 22.3 3 Z" fill={titaColors.leaf} />
      <Rect x={7} y={7} width={26} height={29} rx={7} fill={titaColors.yellow} />
      <Path d="M7 14 A7 7 0 0 1 14 7 H26 A7 7 0 0 1 33 14 V19 H7 Z" fill={titaColors.red} />
      <Ellipse cx={15.5} cy={19.5} rx={3.6} ry={4} fill={titaColors.eyes} />
      <Ellipse cx={24.5} cy={19.5} rx={3.6} ry={4} fill={titaColors.eyes} />
      <Circle cx={16.3} cy={20.4} r={2} fill={titaColors.ink} />
      <Circle cx={25.3} cy={20.4} r={2} fill={titaColors.ink} />
      <Path d="M16.5 26.5 Q20 30.5 23.5 26.5 Z" fill={titaColors.ink} />
    </Svg>
  );
}

/** The thin four-point sparkle next to Tita's head. */
export function TitaSparkle({ size = 14, color = titaColors.yellow }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d="M12 1 Q12 12 23 12 Q12 12 12 23 Q12 12 1 12 Q12 12 12 1 Z" fill={color} />
    </Svg>
  );
}
