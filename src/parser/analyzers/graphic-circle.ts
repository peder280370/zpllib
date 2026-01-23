import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam, parseLineColorParam } from '../tokenizer.js';

/**
 * Analyzer for ^GC (Graphic Circle) command
 * Draws a circle
 *
 * Format: ^GCd,t,c
 * - d: Circle diameter in dots (3-4095, default 3)
 * - t: Border thickness in dots (1-4095, default 1)
 * - c: Line color (B=black, W=white, default B)
 */
export class GraphicCircleAnalyzer extends BaseAnalyzer {
  readonly command = 'GC';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const diameter = parseNumericParam(params, 0, 3);
    const borderThickness = parseNumericParam(params, 1, 1);
    const lineColor = parseLineColorParam(params, 2, 'B');

    context.addElement({
      type: 'graphic-circle',
      position: context.getAbsolutePosition(),
      diameter: Math.max(diameter, 3),
      borderThickness: Math.min(borderThickness, Math.floor(diameter / 2)),
      lineColor,
      reversePrint: context.reversePrint,
    });
  }
}
