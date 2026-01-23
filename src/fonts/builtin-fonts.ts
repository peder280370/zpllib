/**
 * Zebra printer built-in font specifications
 * These are approximations based on standard Zebra printer fonts
 */

export interface ZebraFontSpec {
  name: string;
  /** Default character height in dots */
  defaultHeight: number;
  /** Default character width in dots */
  defaultWidth: number;
  /** Whether the font is monospace */
  monospace: boolean;
  /** CSS font-family to use for rendering */
  cssFont: string;
}

/**
 * Built-in Zebra fonts
 * Font 0 is the default font
 */
export const ZEBRA_FONTS: Record<string, ZebraFontSpec> = {
  '0': {
    name: 'Font 0 (Default)',
    defaultHeight: 30,
    defaultWidth: 0, // Proportional based on height
    monospace: true,
    cssFont: 'monospace',
  },
  A: {
    name: 'Font A',
    defaultHeight: 9,
    defaultWidth: 5,
    monospace: true,
    cssFont: 'monospace',
  },
  B: {
    name: 'Font B',
    defaultHeight: 11,
    defaultWidth: 7,
    monospace: true,
    cssFont: 'monospace',
  },
  C: {
    name: 'Font C',
    defaultHeight: 18,
    defaultWidth: 10,
    monospace: true,
    cssFont: 'monospace',
  },
  D: {
    name: 'Font D',
    defaultHeight: 18,
    defaultWidth: 10,
    monospace: true,
    cssFont: 'monospace',
  },
  E: {
    name: 'Font E',
    defaultHeight: 28,
    defaultWidth: 15,
    monospace: true,
    cssFont: 'monospace',
  },
  F: {
    name: 'Font F',
    defaultHeight: 26,
    defaultWidth: 13,
    monospace: true,
    cssFont: 'monospace',
  },
  G: {
    name: 'Font G',
    defaultHeight: 60,
    defaultWidth: 40,
    monospace: true,
    cssFont: 'monospace',
  },
  H: {
    name: 'Font H',
    defaultHeight: 21,
    defaultWidth: 13,
    monospace: true,
    cssFont: 'monospace',
  },
  P: {
    name: 'Font P',
    defaultHeight: 20,
    defaultWidth: 18,
    monospace: true,
    cssFont: 'monospace',
  },
  Q: {
    name: 'Font Q',
    defaultHeight: 28,
    defaultWidth: 24,
    monospace: true,
    cssFont: 'monospace',
  },
  R: {
    name: 'Font R',
    defaultHeight: 35,
    defaultWidth: 31,
    monospace: true,
    cssFont: 'monospace',
  },
  S: {
    name: 'Font S',
    defaultHeight: 40,
    defaultWidth: 35,
    monospace: true,
    cssFont: 'monospace',
  },
  T: {
    name: 'Font T',
    defaultHeight: 48,
    defaultWidth: 42,
    monospace: true,
    cssFont: 'monospace',
  },
  U: {
    name: 'Font U',
    defaultHeight: 59,
    defaultWidth: 53,
    monospace: true,
    cssFont: 'monospace',
  },
  V: {
    name: 'Font V',
    defaultHeight: 80,
    defaultWidth: 71,
    monospace: true,
    cssFont: 'monospace',
  },
};

/**
 * Get a font specification by name
 */
export function getFont(fontName: string): ZebraFontSpec | undefined {
  return ZEBRA_FONTS[fontName.toUpperCase()];
}

/**
 * Get the default font (Font 0)
 */
export function getDefaultFont(): ZebraFontSpec {
  return ZEBRA_FONTS['0'];
}
