import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam } from '../tokenizer.js';

/**
 * Analyzer for ^BY (Barcode Field Default) command
 * Sets default values for barcode fields
 *
 * Format: ^BYw,r,h
 * - w: Module width in dots (1-10, default 2)
 * - r: Wide bar to narrow bar ratio (2.0-3.0, default 3.0)
 * - h: Height of bars in dots (default 10)
 */
export class BarcodeDefaultsAnalyzer extends BaseAnalyzer {
  readonly command = 'BY';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const moduleWidth = Math.min(
      Math.max(parseNumericParam(params, 0, context.barcodeDefaults.moduleWidth), 1),
      10
    );
    const wideToNarrowRatio = parseNumericParam(
      params,
      1,
      context.barcodeDefaults.wideToNarrowRatio
    );
    const height = parseNumericParam(params, 2, context.barcodeDefaults.height);

    context.barcodeDefaults = {
      moduleWidth,
      wideToNarrowRatio: Math.min(Math.max(wideToNarrowRatio, 2), 3),
      height,
    };
  }
}
