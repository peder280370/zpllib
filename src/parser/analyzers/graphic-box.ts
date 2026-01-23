import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam, parseLineColorParam } from '../tokenizer.js';

/**
 * Analyzer for ^GB (Graphic Box) command
 * Draws a box or line
 *
 * Format: ^GBw,h,t,c,r
 * - w: Box width in dots (1-32000, default 3)
 * - h: Box height in dots (1-32000, default 3)
 * - t: Border thickness in dots (1-32000, default 3)
 * - c: Line color (B=black, W=white, default B)
 * - r: Corner rounding (0-8, default 0)
 */
export class GraphicBoxAnalyzer extends BaseAnalyzer {
  readonly command = 'GB';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const width = parseNumericParam(params, 0, 3);
    const height = parseNumericParam(params, 1, 3);
    const borderThickness = parseNumericParam(params, 2, 3);
    const lineColor = parseLineColorParam(params, 3, 'B');
    const cornerRounding = parseNumericParam(params, 4, 0);

    context.addElement({
      type: 'graphic-box',
      position: context.getAbsolutePosition(),
      width: Math.max(width, borderThickness),
      height: Math.max(height, borderThickness),
      borderThickness,
      lineColor,
      cornerRounding: Math.min(cornerRounding, 8),
      reversePrint: context.reversePrint,
    });
  }
}
