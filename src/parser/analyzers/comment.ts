import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';

/**
 * Analyzer for ^FX (Comment) command
 * Comments are non-printing text used for documentation
 *
 * Format: ^FXcomment text
 * The comment text extends until the next caret (^) or tilde (~) command
 */
export class CommentAnalyzer extends BaseAnalyzer {
  readonly command = 'FX';

  analyze(_token: Token, _context: ParserContext): void {
    // Comments are non-printing - intentionally ignored
  }
}
