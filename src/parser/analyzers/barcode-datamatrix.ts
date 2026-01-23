import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import {
  parseNumericParam,
  parseOrientationParam,
  parseStringParam,
} from '../tokenizer.js';

/**
 * Analyzer for ^BX (DataMatrix) command
 *
 * Format: ^BXo,h,s,c,r,f,g,a
 * - o: Orientation (N, R, I, B, default N)
 * - h: Module height (individual symbol size, default 1)
 * - s: Quality level (0, 50, 80, 100, 140, 200, default 0)
 * - c: Number of columns (9-144 even, default auto)
 * - r: Number of rows (9-144 even, default auto)
 * - f: Format ID (1-6, default 6)
 * - g: Escape sequence control character (default ~)
 * - a: Aspect ratio (1 or 2, default 1 for square)
 */
export class BarcodeDataMatrixAnalyzer extends BaseAnalyzer {
  readonly command = 'BX';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const orientation = parseOrientationParam(params, 0, 'N');
    const height = Math.max(parseNumericParam(params, 1, 1), 1);
    const quality = parseNumericParam(params, 2, 0);
    const columns = parseNumericParam(params, 3, 0); // 0 = auto
    const rows = parseNumericParam(params, 4, 0); // 0 = auto
    const formatId = Math.min(Math.max(parseNumericParam(params, 5, 6), 1), 6);
    const escapeSequence = parseStringParam(params, 6, '~');
    const aspectRatio = parseNumericParam(params, 7, 1);

    context.pendingBarcode = {
      type: 'barcode-datamatrix',
      position: context.getAbsolutePosition(),
      config: {
        orientation,
        height,
        quality,
        columns,
        rows,
        formatId,
        escapeSequence,
        aspectRatio,
      },
    };
  }
}
