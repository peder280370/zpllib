import { Token } from '../../core/types.js';
import { CommandAnalyzer } from '../command-registry.js';
import { ParserContext } from '../parser-context.js';
import { parseParameters } from '../tokenizer.js';

/**
 * Base class for command analyzers
 * Provides common functionality for parsing parameters
 */
export abstract class BaseAnalyzer implements CommandAnalyzer {
  abstract readonly command: string;

  abstract analyze(token: Token, context: ParserContext): void;

  /**
   * Parse the token's parameters into an array
   */
  protected getParams(token: Token): string[] {
    return parseParameters(token.parameters);
  }
}
