import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import {
  parseNumericParam,
  parseOrientationParam,
  parseBooleanParam,
} from '../tokenizer.js';

/**
 * Analyzer for ^B3 (Code 39 Barcode) command
 *
 * Format: ^B3o,e,h,f,g
 * - o: Orientation (N, R, I, B, default N)
 * - e: Mod-43 check digit (Y/N, default N)
 * - h: Bar code height in dots (1-32000, default from ^BY or 10)
 * - f: Print interpretation line (Y/N, default Y)
 * - g: Print interpretation line above code (Y/N, default N)
 */
export class Barcode39Analyzer extends BaseAnalyzer {
  readonly command = 'B3';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const orientation = parseOrientationParam(params, 0, 'N');
    const mod43CheckDigit = parseBooleanParam(params, 1, false);
    const height = parseNumericParam(params, 2, context.barcodeDefaults.height);
    const printInterpretationLine = parseBooleanParam(params, 3, true);
    const printInterpretationLineAbove = parseBooleanParam(params, 4, false);

    context.pendingBarcode = {
      type: 'barcode-39',
      position: context.getAbsolutePosition(),
      config: {
        orientation,
        height,
        printInterpretationLine,
        printInterpretationLineAbove,
        moduleWidth: context.barcodeDefaults.moduleWidth,
        mod43CheckDigit,
      },
    };
  }
}
