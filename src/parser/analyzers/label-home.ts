import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam } from '../tokenizer.js';

/**
 * Analyzer for ^LH (Label Home) command
 * Sets the label home position
 *
 * Format: ^LHx,y
 * - x: X position in dots (0-32000, default 0)
 * - y: Y position in dots (0-32000, default 0)
 */
export class LabelHomeAnalyzer extends BaseAnalyzer {
  readonly command = 'LH';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    context.labelHome = {
      x: parseNumericParam(params, 0, 0),
      y: parseNumericParam(params, 1, 0),
    };
  }
}
