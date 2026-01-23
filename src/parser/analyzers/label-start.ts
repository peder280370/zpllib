import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';

/**
 * Analyzer for ^XA (Label Start) command
 */
export class LabelStartAnalyzer extends BaseAnalyzer {
  readonly command = 'XA';

  analyze(_token: Token, context: ParserContext): void {
    context.resetForNewLabel();
  }
}

/**
 * Analyzer for ^XZ (Label End) command
 * This is mostly a no-op as the parser handles label completion
 */
export class LabelEndAnalyzer extends BaseAnalyzer {
  readonly command = 'XZ';

  analyze(_token: Token, _context: ParserContext): void {
    // Label end is handled by the parser
  }
}
