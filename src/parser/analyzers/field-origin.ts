import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam } from '../tokenizer.js';

/**
 * Analyzer for ^FO (Field Origin) command
 * Sets the position for the next field
 *
 * Format: ^FOx,y,z
 * - x: X position in dots (0-32000, default 0)
 * - y: Y position in dots (0-32000, default 0)
 * - z: Justification (0=left, 1=right, 2=auto, default 0)
 */
export class FieldOriginAnalyzer extends BaseAnalyzer {
  readonly command = 'FO';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    context.position = {
      x: parseNumericParam(params, 0, 0),
      y: parseNumericParam(params, 1, 0),
    };
  }
}
