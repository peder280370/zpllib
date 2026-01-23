import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import {
  parseNumericParam,
  parseOrientationParam,
  parseBooleanParam,
  parseStringParam,
} from '../tokenizer.js';

/**
 * Analyzer for ^BO (Aztec Barcode) command
 *
 * Format: ^BOa,b,c,d,e,f,g
 * - a: Orientation (N, R, I, B, default N)
 * - b: Magnification factor (1-10, default 2)
 * - c: Extended channel interpretation (Y/N, default N)
 * - d: Error control and symbol size/type (0-300, default 0 for auto)
 * - e: Menu symbol (Y/N, default N)
 * - f: Number of symbols for structured append (1-26, default 1)
 * - g: Structured append ID (optional string)
 */
export class BarcodeAztecAnalyzer extends BaseAnalyzer {
  readonly command = 'BO';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const orientation = parseOrientationParam(params, 0, 'N');
    const magnification = Math.min(Math.max(parseNumericParam(params, 1, 2), 1), 10);
    const extendedChannel = parseBooleanParam(params, 2, false);
    const errorCorrection = parseNumericParam(params, 3, 0);
    const menuSymbol = parseBooleanParam(params, 4, false);
    const numberOfSymbols = Math.min(Math.max(parseNumericParam(params, 5, 1), 1), 26);
    const structuredAppendId = parseStringParam(params, 6, '');

    context.pendingBarcode = {
      type: 'barcode-aztec',
      position: context.getAbsolutePosition(),
      config: {
        orientation,
        magnification,
        extendedChannel,
        errorCorrection,
        menuSymbol,
        numberOfSymbols,
        structuredAppendId,
      },
    };
  }
}
