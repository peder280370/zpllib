import { Token, Justification } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam, parseStringParam } from '../tokenizer.js';

/**
 * Analyzer for ^FB (Field Block) command
 * Creates a text block with wrapping
 *
 * Format: ^FBa,b,c,d,e
 * - a: Width of text block in dots
 * - b: Maximum number of lines (1-9999, default 1)
 * - c: Line spacing (add/subtract from font height, default 0)
 * - d: Text justification (L, C, R, J, default L)
 * - e: Hanging indent (second line indent in dots, default 0)
 */
export class FieldBlockAnalyzer extends BaseAnalyzer {
  readonly command = 'FB';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const width = parseNumericParam(params, 0, 0);
    const maxLines = Math.max(parseNumericParam(params, 1, 1), 1);
    const lineSpacing = parseNumericParam(params, 2, 0);
    const justificationStr = parseStringParam(params, 3, 'L').toUpperCase();
    const justification = (['L', 'C', 'R', 'J'].includes(justificationStr)
      ? justificationStr
      : 'L') as Justification;
    const hangingIndent = parseNumericParam(params, 4, 0);

    context.fieldBlock = {
      width,
      maxLines,
      lineSpacing,
      justification,
      hangingIndent,
    };
  }
}
