import { GraphicEllipseElement } from '../../core/types.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

/**
 * Drawer for graphic ellipse elements (^GE)
 */
export class GraphicEllipseDrawer extends BaseDrawer<GraphicEllipseElement> {
  readonly elementType = 'graphic-ellipse' as const;

  async draw(element: GraphicEllipseElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;
    const x = context.toCanvasX(element.position.x);
    const y = context.toCanvasY(element.position.y);
    const width = context.toCanvasSize(element.width);
    const height = context.toCanvasSize(element.height);
    const thickness = context.toCanvasSize(element.borderThickness);
    // Apply reverse print: invert color if reversePrint is true
    const effectiveLineColor = element.reversePrint
      ? (element.lineColor === 'B' ? 'W' : 'B')
      : element.lineColor;
    const color = context.getLineColor(effectiveLineColor);

    const radiusX = width / 2;
    const radiusY = height / 2;
    const centerX = x + radiusX;
    const centerY = y + radiusY;

    ctx.fillStyle = color;

    if (thickness >= Math.min(radiusX, radiusY)) {
      // Filled ellipse
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Border only - draw outer then cut out inner
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cut out inner ellipse
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.ellipse(
        centerX,
        centerY,
        radiusX - thickness,
        radiusY - thickness,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();

      // If white line color, fill inner with background
      if (effectiveLineColor === 'W') {
        ctx.fillStyle = context.options.backgroundColor;
        ctx.beginPath();
        ctx.ellipse(
          centerX,
          centerY,
          radiusX - thickness,
          radiusY - thickness,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }
}
