import { GraphicBoxElement } from '../../core/types.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

/**
 * Drawer for graphic box elements (^GB)
 */
export class GraphicBoxDrawer extends BaseDrawer<GraphicBoxElement> {
  readonly elementType = 'graphic-box' as const;

  async draw(element: GraphicBoxElement, context: RenderContext): Promise<void> {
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
      ctx.fillStyle = 'white';
    } else {
      ctx.fillStyle = color;
    }

    // Calculate corner rounding
    // Rounding 0-8 maps to percentage of the shorter dimension
    const cornerRadius = element.cornerRounding > 0
      ? (Math.min(width, height) / 2) * (element.cornerRounding / 8)
      : 0;

    if (thickness >= Math.min(width, height) / 2) {
      // Filled box
      this.drawRoundedRect(ctx, x, y, width, height, cornerRadius);
      ctx.fill();
    } else {
      // Border only - draw outer then cut out inner
      ctx.save();
      this.drawRoundedRect(ctx, x, y, width, height, cornerRadius);
      ctx.fill();

      // Cut out the inner rectangle
      ctx.globalCompositeOperation = 'destination-out';
      const innerX = x + thickness;
      const innerY = y + thickness;
      const innerWidth = width - 2 * thickness;
      const innerHeight = height - 2 * thickness;
      const innerRadius = Math.max(0, cornerRadius - thickness);

      if (innerWidth > 0 && innerHeight > 0) {
        this.drawRoundedRect(ctx, innerX, innerY, innerWidth, innerHeight, innerRadius);
        ctx.fill();
      }

      ctx.restore();

      // If not reverse print and white line color, fill inner with background
      if (!element.reversePrint && element.lineColor === 'W') {
        ctx.fillStyle = context.options.backgroundColor;
        this.drawRoundedRect(ctx, innerX, innerY, innerWidth, innerHeight, innerRadius);
        ctx.fill();
      }
    }

    // Restore context if reverse print was applied
    if (element.reversePrint) {
      ctx.restore();
    }
  }

  private drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    if (radius <= 0) {
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      return;
    }

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
