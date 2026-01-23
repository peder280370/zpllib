import { TextFieldElement } from '../../core/types.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

/**
 * Drawer for text field elements (^FD with ^A font)
 */
export class TextFieldDrawer extends BaseDrawer<TextFieldElement> {
  readonly elementType = 'text-field' as const;

  async draw(element: TextFieldElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;
    const fontSize = context.toCanvasSize(element.font.height);
    const fontWidth = context.toCanvasSize(element.font.width);

    // Calculate text dimensions for rotation
    ctx.font = `${fontSize}px monospace`;
    const metrics = ctx.measureText(element.text);
    const textWidth = fontWidth > 0 ? fontWidth * element.text.length : metrics.width;
    const textHeight = fontSize;

    context.save();

    // Apply orientation
    const pos = context.applyOrientation(
      element.position.x,
      element.position.y,
      textWidth / context.toCanvasSize(1),
      textHeight / context.toCanvasSize(1),
      element.font.orientation
    );

    // Set up text rendering
    ctx.font = `${fontSize}px monospace`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = context.getForegroundColor(element.reversePrint);

    // If reverse print, draw background
    if (element.reversePrint) {
      ctx.fillStyle = context.getBackgroundColor(true);
      ctx.fillRect(pos.x, pos.y, textWidth, textHeight);
      ctx.fillStyle = context.getForegroundColor(true);
    }

    // Handle font width scaling
    if (fontWidth > 0 && fontWidth !== fontSize) {
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.scale(fontWidth / fontSize, 1);
      ctx.fillText(element.text, 0, 0);
      ctx.restore();
    } else {
      ctx.fillText(element.text, pos.x, pos.y);
    }

    context.restore();
  }
}
