import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import {
  parseNumericParam,
  parseOrientationParam,
  parseBooleanParam,
} from '../tokenizer.js';

/**
 * Analyzer for ^B7 (PDF417 Barcode) command
 *
 * Format: ^B7o,h,s,c,r,t
 * - o: Orientation (N, R, I, B, default N)
 * - h: Bar code height for individual rows (1-32000, default 1)
 * - s: Security level (0-8, default 0)
 * - c: Number of data columns (1-30, default auto)
 * - r: Number of rows (3-90, default auto)
 * - t: Truncate (Y/N, default N - standard, Y for truncated/compact)
 */
export class BarcodePDF417Analyzer extends BaseAnalyzer {
  readonly command = 'B7';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const orientation = parseOrientationParam(params, 0, 'N');
    const height = Math.max(parseNumericParam(params, 1, 1), 1);
    const securityLevel = Math.min(Math.max(parseNumericParam(params, 2, 0), 0), 8);
    const dataColumns = parseNumericParam(params, 3, 0); // 0 = auto
    const rows = parseNumericParam(params, 4, 0); // 0 = auto
    const truncate = parseBooleanParam(params, 5, false);

    context.pendingBarcode = {
      type: 'barcode-pdf417',
      position: context.getAbsolutePosition(),
      config: {
        orientation,
        height,
        securityLevel,
        dataColumns,
        rows,
        truncate,
      },
    };
  }
}
