import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';

/**
 * Analyzer for ^FD (Field Data) command
 * Sets the data content for the current field
 *
 * Format: ^FDa
 * - a: Data to be printed (any text)
 */
export class FieldDataAnalyzer extends BaseAnalyzer {
  readonly command = 'FD';

  analyze(token: Token, context: ParserContext): void {
    // The entire parameter string is the field data
    // (not comma-separated for ^FD)
    context.fieldData = token.parameters;
  }
}
