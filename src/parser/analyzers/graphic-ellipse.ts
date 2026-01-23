import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam, parseLineColorParam } from '../tokenizer.js';

/**
 * Analyzer for ^GE (Graphic Ellipse) command
 * Draws an ellipse
 *
 * Format: ^GEw,h,t,c
 * - w: Ellipse width in dots (3-4095, default 3)
 * - h: Ellipse height in dots (3-4095, default 3)
 * - t: Border thickness in dots (1-4095, default 1)
 * - c: Line color (B=black, W=white, default B)
 */
export class GraphicEllipseAnalyzer extends BaseAnalyzer {
  readonly command = 'GE';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const width = Math.max(parseNumericParam(params, 0, 3), 3);
    const height = Math.max(parseNumericParam(params, 1, 3), 3);
    const borderThickness = Math.max(parseNumericParam(params, 2, 1), 1);
    const lineColor = parseLineColorParam(params, 3, 'B');

    context.addElement({
      type: 'graphic-ellipse',
      position: context.getAbsolutePosition(),
      width,
      height,
      borderThickness: Math.min(borderThickness, Math.min(width, height) / 2),
      lineColor,
      reversePrint: context.reversePrint,
    });
  }
}
