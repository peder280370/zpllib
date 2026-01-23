import { Token, Orientation } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam, parseOrientationParam } from '../tokenizer.js';

/**
 * Analyzer for ^A (Font) command
 * Selects a font for the current field
 *
 * Format: ^Afo,h,w
 * - f: Font name (A-Z, 0-9)
 * - o: Orientation (N, R, I, B)
 * - h: Character height in dots
 * - w: Character width in dots
 */
export class FontAnalyzer extends BaseAnalyzer {
  readonly command = 'A';

  analyze(token: Token, context: ParserContext): void {
    const params = token.parameters;

    // First character(s) can be font name
    let font = '0';
    let orientation: Orientation = 'N';
    let remaining = params;

    // Parse font name (single character A-Z or 0-9)
    if (params.length > 0 && /[A-Za-z0-9]/.test(params[0])) {
      font = params[0].toUpperCase();
      remaining = params.slice(1);
    }

    // Parse orientation if present (before comma)
    if (remaining.length > 0 && /[NRIB]/i.test(remaining[0])) {
      orientation = remaining[0].toUpperCase() as Orientation;
      remaining = remaining.slice(1);
    }

    // Remove leading comma if present
    if (remaining.startsWith(',')) {
      remaining = remaining.slice(1);
    }

    // Parse height and width
    const sizeParts = remaining.split(',');
    const height = parseNumericParam(sizeParts, 0, context.font.height);
    const width = parseNumericParam(sizeParts, 1, 0);

    context.font = {
      font,
      height,
      width: width || height, // If width is 0, use height
      orientation,
    };
  }
}

/**
 * Analyzer for ^CF (Change Font Default) command
 * Sets the default font for the label
 *
 * Format: ^CFf,h,w
 * - f: Font name
 * - h: Character height
 * - w: Character width
 */
export class ChangeDefaultFontAnalyzer extends BaseAnalyzer {
  readonly command = 'CF';

  analyze(token: Token, context: ParserContext): void {
    const params = token.parameters;

    let font = context.defaultFont.font;
    let remaining = params;

    // Parse font name
    if (params.length > 0 && /[A-Za-z0-9]/.test(params[0])) {
      font = params[0].toUpperCase();
      remaining = params.slice(1);
    }

    // Remove leading comma
    if (remaining.startsWith(',')) {
      remaining = remaining.slice(1);
    }

    const sizeParts = remaining.split(',');
    const height = parseNumericParam(sizeParts, 0, context.defaultFont.height);
    const width = parseNumericParam(sizeParts, 1, 0);

    context.defaultFont = {
      font,
      height,
      width: width || height,
      orientation: context.defaultFont.orientation,
    };

    // Also update current font
    context.font = { ...context.defaultFont };
  }
}

/**
 * Analyzer for ^FW (Field Orientation) command
 * Sets default orientation for all fields
 *
 * Format: ^FWr,z
 * - r: Rotation (N, R, I, B)
 * - z: Justification (not implemented)
 */
export class FieldOrientationAnalyzer extends BaseAnalyzer {
  readonly command = 'FW';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);
    context.fieldOrientation = parseOrientationParam(params, 0, 'N');
    context.font.orientation = context.fieldOrientation;
    context.defaultFont.orientation = context.fieldOrientation;
  }
}
