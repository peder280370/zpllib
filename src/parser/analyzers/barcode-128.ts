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
 * Analyzer for ^BC (Code 128 Barcode) command
 *
 * Format: ^BCo,h,f,g,e,m
 * - o: Orientation (N, R, I, B, default N)
 * - h: Bar code height in dots (1-32000, default from ^BY or 10)
 * - f: Print interpretation line (Y/N, default Y)
 * - g: Print interpretation line above code (Y/N, default N)
 * - e: UCC check digit (Y/N, default N)
 * - m: Mode (N=none, U=UCC, A=auto, D=UCC/EAN, default N)
 */
export class Barcode128Analyzer extends BaseAnalyzer {
  readonly command = 'BC';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const orientation = parseOrientationParam(params, 0, 'N');
    const height = parseNumericParam(params, 1, context.barcodeDefaults.height);
    const printInterpretationLine = parseBooleanParam(params, 2, true);
    const printInterpretationLineAbove = parseBooleanParam(params, 3, false);
    const checkDigit = parseBooleanParam(params, 4, false);
    const modeStr = parseStringParam(params, 5, 'N').toUpperCase();
    const mode = (['N', 'U', 'A', 'D'].includes(modeStr) ? modeStr : 'N') as
      | 'N'
      | 'U'
      | 'A'
      | 'D';

    context.pendingBarcode = {
      type: 'barcode-128',
      position: context.getAbsolutePosition(),
      config: {
        orientation,
        height,
        printInterpretationLine,
        printInterpretationLineAbove,
        moduleWidth: context.barcodeDefaults.moduleWidth,
        mode,
        checkDigit,
      },
    };
  }
}
