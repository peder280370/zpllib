import { TextBlockElement, Justification } from '../../core/types.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

/**
 * Drawer for text block elements (^FB)
 */
export class TextBlockDrawer extends BaseDrawer<TextBlockElement> {
  readonly elementType = 'text-block' as const;

  async draw(element: TextBlockElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;
    const x = context.toCanvasX(element.position.x);
    const y = context.toCanvasY(element.position.y);
    const width = context.toCanvasSize(element.width);
    const fontSize = context.toCanvasSize(element.font.height);
    const lineHeight = fontSize + context.toCanvasSize(element.lineSpacing);
    const hangingIndent = context.toCanvasSize(element.hangingIndent);

    context.save();

    // Set up text rendering
    ctx.font = `${fontSize}px monospace`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = context.getForegroundColor(element.reversePrint);

    // Wrap text
    const lines = this.wrapText(ctx, element.text, width, element.maxLines);

    // Draw each line
    let currentY = y;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const indent = i > 0 ? hangingIndent : 0;
      const lineWidth = width - indent;
      const lineX = x + indent;

      // Calculate x position based on justification
      const textX = this.getJustifiedX(
        ctx,
        line,
        lineX,
        lineWidth,
        element.justification
      );

      // If reverse print, draw background
      if (element.reversePrint) {
        ctx.fillStyle = context.getBackgroundColor(true);
        ctx.fillRect(
          lineX,
          currentY,
          lineWidth,
          fontSize
        );
        ctx.fillStyle = context.getForegroundColor(true);
      }

      ctx.fillText(line, textX, currentY);
      currentY += lineHeight;
    }

    context.restore();
  }

  private wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number
  ): string[] {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;

        if (lines.length >= maxLines) {
          break;
        }
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine && lines.length < maxLines) {
      lines.push(currentLine);
    }

    return lines;
  }

  private getJustifiedX(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    width: number,
    justification: Justification
  ): number {
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;

    switch (justification) {
      case 'L':
        return x;
      case 'C':
        return x + (width - textWidth) / 2;
      case 'R':
        return x + width - textWidth;
      case 'J':
        // For justified text, we'd need to adjust word spacing
        // For simplicity, left-align
        return x;
      default:
        return x;
    }
  }
}
