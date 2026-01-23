import { GraphicDiagonalLineElement } from '../../core/types.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

/**
 * Drawer for graphic diagonal line elements (^GD)
 */
export class GraphicDiagonalLineDrawer extends BaseDrawer<GraphicDiagonalLineElement> {
  readonly elementType = 'graphic-diagonal-line' as const;

  async draw(element: GraphicDiagonalLineElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;
    const x = context.toCanvasX(element.position.x);
    const y = context.toCanvasY(element.position.y);
    const width = context.toCanvasSize(element.width);
    const height = context.toCanvasSize(element.height);
    const thickness = context.toCanvasSize(element.borderThickness);
    const color = context.getLineColor(element.lineColor);

    // If reverse print, use difference composite operation with white
    if (element.reversePrint) {
      ctx.save();
      ctx.globalCompositeOperation = 'difference';
      ctx.strokeStyle = 'white';
    } else {
      ctx.strokeStyle = color;
    }
    ctx.lineWidth = thickness;
    ctx.lineCap = 'square';

    ctx.beginPath();

    if (element.orientation === 'R') {
      // Right-leaning diagonal: \ (from top-left to bottom-right)
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y + height);
    } else {
      // Left-leaning diagonal: / (from bottom-left to top-right)
      ctx.moveTo(x, y + height);
      ctx.lineTo(x + width, y);
    }

    ctx.stroke();

    // Restore context if reverse print was applied
    if (element.reversePrint) {
      ctx.restore();
    }
  }
}
