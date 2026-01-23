import { ZebraFontSpec, ZEBRA_FONTS, getDefaultFont } from './builtin-fonts.js';

/**
 * Custom font definition for registering web fonts
 */
export interface CustomFont {
  name: string;
  cssFont: string;
  defaultHeight: number;
  defaultWidth: number;
  monospace?: boolean;
}

/**
 * Font Registry - Manages fonts for rendering
 */
export class FontRegistry {
  private fonts: Map<string, ZebraFontSpec> = new Map();

  constructor() {
    // Register built-in fonts
    for (const [key, font] of Object.entries(ZEBRA_FONTS)) {
      this.fonts.set(key, font);
    }
  }

  /**
   * Register a custom font
   */
  register(fontId: string, font: CustomFont): void {
    this.fonts.set(fontId.toUpperCase(), {
      name: font.name,
      cssFont: font.cssFont,
      defaultHeight: font.defaultHeight,
      defaultWidth: font.defaultWidth,
      monospace: font.monospace ?? true,
    });
  }

  /**
   * Get a font by ID
   */
  get(fontId: string): ZebraFontSpec {
    return this.fonts.get(fontId.toUpperCase()) ?? getDefaultFont();
  }

  /**
   * Check if a font is registered
   */
  has(fontId: string): boolean {
    return this.fonts.has(fontId.toUpperCase());
  }

  /**
   * Get the CSS font string for rendering
   */
  getCssFont(fontId: string, height: number): string {
    const font = this.get(fontId);
    return `${height}px ${font.cssFont}`;
  }
}

/**
 * Global font registry instance
 */
export const globalFontRegistry = new FontRegistry();
