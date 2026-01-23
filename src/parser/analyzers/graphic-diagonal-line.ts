import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam, parseLineColorParam, parseStringParam } from '../tokenizer.js';

/**
 * Analyzer for ^GD (Graphic Diagonal Line) command
 * Draws a diagonal line
 *
 * Format: ^GDw,h,t,c,o
 * - w: Box width in dots (3-32000, default 3)
 * - h: Box height in dots (3-32000, default 3)
 * - t: Border thickness in dots (1-32000, default 1)
 * - c: Line color (B=black, W=white, default B)
 * - o: Orientation (R=right-leaning \, L=left-leaning /, default R)
 */
export class GraphicDiagonalLineAnalyzer extends BaseAnalyzer {
  readonly command = 'GD';

  analyze(token: Token, context: ParserContext): void {
    const params = this.getParams(token);

    const width = Math.max(parseNumericParam(params, 0, 3), 3);
    const height = Math.max(parseNumericParam(params, 1, 3), 3);
    const borderThickness = Math.max(parseNumericParam(params, 2, 1), 1);
    const lineColor = parseLineColorParam(params, 3, 'B');
    const orientationStr = parseStringParam(params, 4, 'R').toUpperCase();
    const orientation = (orientationStr === 'L' ? 'L' : 'R') as 'R' | 'L';

    context.addElement({
      type: 'graphic-diagonal-line',
      position: context.getAbsolutePosition(),
      width,
      height,
      borderThickness,
      lineColor,
      orientation,
      reversePrint: context.reversePrint,
    });
  }
}
