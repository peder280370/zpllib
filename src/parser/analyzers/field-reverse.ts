import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';

/**
 * Analyzer for ^FR (Field Reverse Print) command
 * Reverses the print mode (black becomes white and vice versa)
 *
 * Format: ^FR
 * (no parameters)
 */
export class FieldReverseAnalyzer extends BaseAnalyzer {
  readonly command = 'FR';

  analyze(_token: Token, context: ParserContext): void {
    context.reversePrint = true;
  }
}
