/**
 * Tonal palettes: the raw tones every color role is built from.
 * Source: "Grocery App Design System" canvas → "Color · Key colors & tonal palettes".
 *
 * Tone = perceptual lightness (L*): 0 is black, 100 is white.
 * Don't use these in components. Use the roles in `colors.ts`.
 */
export const palette = {
  /** Basil: key color #1C6D23 (tone 40). Brand, main actions, "in stock". */
  primary: {
    0: '#000000', 10: '#072100', 20: '#003907', 30: '#005310', 40: '#1C6D23', 50: '#3A873B',
    60: '#55A153', 70: '#70BD6C', 80: '#8CD986', 90: '#BAF1B3', 95: '#D8FAD3', 99: '#F5FFF3', 100: '#FFFFFF',
  },
  /** Sage: key color #50634D. Filter chips, tonal buttons, category tags. */
  secondary: {
    0: '#000000', 10: '#0F1F0B', 20: '#233521', 30: '#394C36', 40: '#50634D', 50: '#687C65',
    60: '#81967E', 70: '#9BB198', 80: '#B6CDB3', 90: '#D7E7D4', 95: '#E9F4E8', 99: '#F8FEF7', 100: '#FFFFFF',
  },
  /** Squash: key color #934B00. "Running low", the scan action, nudges. */
  tertiary: {
    0: '#000000', 10: '#2B1700', 20: '#4D2600', 30: '#703800', 40: '#934B00', 50: '#B2631A',
    60: '#D07C34', 70: '#EF964D', 80: '#FFB781', 90: '#FFDCC4', 95: '#FFEDE2', 99: '#FFFCF9', 100: '#FFFFFF',
  },
  /** Tomato: key color #B72220. "Out of it", failed scans, destructive actions. */
  error: {
    0: '#000000', 10: '#3A0B00', 20: '#690003', 30: '#93000F', 40: '#B72220', 50: '#D64136',
    60: '#F65E4D', 70: '#FF8A77', 80: '#FFB4A6', 90: '#FFDAD3', 95: '#FFEDE9', 99: '#FFFBFB', 100: '#FFFFFF',
  },
  /** Neutral: key color #5E5F5A. Backgrounds, surfaces, body text. */
  neutral: {
    0: '#000000', 10: '#1B1C18', 20: '#30312C', 30: '#464743', 40: '#5E5F5A', 50: '#767872',
    60: '#90918C', 70: '#AAACA6', 80: '#C6C7C1', 90: '#E2E3DF', 95: '#F0F1EE', 99: '#FCFCFB', 100: '#FFFFFF',
  },
  /** Neutral variant: key color #5A6054. Outlines, dividers, secondary text. */
  neutralVariant: {
    0: '#000000', 10: '#181D13', 20: '#2C3227', 30: '#42493D', 40: '#5A6054', 50: '#72796C',
    60: '#8C9386', 70: '#A6AEA0', 80: '#C1C9BB', 90: '#DFE4DA', 95: '#EEF2EB', 99: '#FBFDF9', 100: '#FFFFFF',
  },
} as const;
