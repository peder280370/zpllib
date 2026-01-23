import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import {
  parseNumericParam,
  parseOrientationParam,
  parseStringParam,
} from '../tokenizer.js';

/**
 * Analyzer for ^BQ (QR Code) command
 *
 * Format: ^BQa,b,c,d,e
 * - a: Orientation (N, R, I, B, default N)
 * - b: Model (1 or 2, default 2)
 * - c: Magnification factor (1-10, default 1)
 * - d: Error correction level (H, Q, M, L, default Q)
 * - e: Mask value (0-7, default 7)
 */
export class BarcodeQRAnalyzer extends BaseAnalyzer {
  readonly command = 'BQ';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const orientation = parseOrientationParam(params, 0, 'N');
    const model = parseNumericParam(params, 1, 2) as 1 | 2;
    const magnification = Math.min(Math.max(parseNumericParam(params, 2, 1), 1), 10);
    const errorCorrectionStr = parseStringParam(params, 3, 'Q').toUpperCase();
    const errorCorrection = (['H', 'Q', 'M', 'L'].includes(errorCorrectionStr)
      ? errorCorrectionStr
      : 'Q') as 'H' | 'Q' | 'M' | 'L';
    const maskValue = Math.min(Math.max(parseNumericParam(params, 4, 7), 0), 7);

    context.pendingBarcode = {
      type: 'barcode-qr',
      position: context.getAbsolutePosition(),
      config: {
        orientation,
        model: model === 1 ? 1 : 2,
        magnification,
        errorCorrection,
        maskValue,
      },
    };
  }
}
