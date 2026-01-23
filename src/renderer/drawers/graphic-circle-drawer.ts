import { GraphicCircleElement } from '../../core/types.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

/**
 * Drawer for graphic circle elements (^GC)
 */
export class GraphicCircleDrawer extends BaseDrawer<GraphicCircleElement> {
  readonly elementType = 'graphic-circle' as const;

  async draw(element: GraphicCircleElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;
    const x = context.toCanvasX(element.position.x);
    const y = context.toCanvasY(element.position.y);
    const diameter = context.toCanvasSize(element.diameter);
    const thickness = context.toCanvasSize(element.borderThickness);
    // Apply reverse print: invert color if reversePrint is true
    const effectiveLineColor = element.reversePrint
      ? (element.lineColor === 'B' ? 'W' : 'B')
      : element.lineColor;
    const color = context.getLineColor(effectiveLineColor);

    const radius = diameter / 2;
    const centerX = x + radius;
    const centerY = y + radius;

    ctx.fillStyle = color;

    if (thickness >= radius) {
      // Filled circle
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ring (border only)
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fill();

      // Cut out inner circle
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - thickness, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // If white line color, fill inner with background
      if (effectiveLineColor === 'W') {
        ctx.fillStyle = context.options.backgroundColor;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius - thickness, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
