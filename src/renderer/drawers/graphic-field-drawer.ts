import { GraphicFieldElement } from '../../core/types.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

/**
 * Stored graphic data from ~DG command
 */
export interface StoredGraphic {
  name: string;
  width: number;
  height: number;
  bytesPerRow: number;
  data: string; // Hex-encoded graphic data
}

/**
 * Drawer for graphic field elements (^XG)
 * Renders stored graphics from ~DG download commands
 */
export class GraphicFieldDrawer extends BaseDrawer<GraphicFieldElement> {
  readonly elementType = 'graphic-field' as const;

  // Graphics storage - populated by the render engine from parser context
  private storedGraphics: Map<string, StoredGraphic> = new Map();

  /**
   * Set the stored graphics map from parser context
   */
  setStoredGraphics(graphics: Map<string, StoredGraphic>): void {
    this.storedGraphics = graphics;
  }

  async draw(element: GraphicFieldElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;
    const graphic = this.storedGraphics.get(element.graphicName);

    if (!graphic) {
      // Draw placeholder for missing graphic
      this.drawPlaceholder(element, context);
      return;
    }

    // Convert hex data to image data
    const imageData = this.hexToImageData(
      graphic.data,
      graphic.width,
      graphic.height,
      graphic.bytesPerRow
    );

    if (!imageData) {
      this.drawPlaceholder(element, context);
      return;
    }

    // Create a temporary canvas to hold the graphic
    const tempCanvas = this.createTempCanvas(graphic.width, graphic.height);
    const tempCtx = tempCanvas.getContext('2d');

    if (!tempCtx) {
      this.drawPlaceholder(element, context);
      return;
    }

    // Put the image data onto the temp canvas
    tempCtx.putImageData(imageData, 0, 0);

    // Calculate scaled dimensions
    const scaledWidth = graphic.width * element.magnificationX;
    const scaledHeight = graphic.height * element.magnificationY;

    // Apply position and draw
    context.save();

    const x = context.toCanvasX(element.position.x);
    const y = context.toCanvasY(element.position.y);
    const canvasWidth = context.toCanvasSize(scaledWidth);
    const canvasHeight = context.toCanvasSize(scaledHeight);

    // Draw the scaled graphic
    ctx.drawImage(
      tempCanvas,
      0, 0, graphic.width, graphic.height,
      x, y, canvasWidth, canvasHeight
    );

    context.restore();
  }

  /**
   * Convert hex-encoded graphic data to ImageData
   */
  private hexToImageData(
    hexData: string,
    width: number,
    height: number,
    bytesPerRow: number
  ): ImageData | null {
    try {
      // Remove any whitespace from hex data
      const cleanHex = hexData.replace(/\s/g, '');

      // Create image data
      const imageData = new ImageData(width, height);
      const pixels = imageData.data;

      let hexIndex = 0;

      for (let row = 0; row < height; row++) {
        let pixelX = 0;

        for (let byteNum = 0; byteNum < bytesPerRow && hexIndex < cleanHex.length - 1; byteNum++) {
          // Get two hex characters
          const hexByte = cleanHex.substring(hexIndex, hexIndex + 2);
          hexIndex += 2;

          // Parse byte value
          const byteValue = parseInt(hexByte, 16);

          // Each bit represents a pixel (MSB first)
          for (let bit = 7; bit >= 0 && pixelX < width; bit--) {
            const isBlack = (byteValue >> bit) & 1;

            // Set RGBA values
            const idx = (row * width + pixelX) * 4;
            if (isBlack) {
              // Black pixel
              pixels[idx] = 0;     // R
              pixels[idx + 1] = 0; // G
              pixels[idx + 2] = 0; // B
              pixels[idx + 3] = 255; // A
            } else {
              // White pixel (transparent to show background)
              pixels[idx] = 255;   // R
              pixels[idx + 1] = 255; // G
              pixels[idx + 2] = 255; // B
              pixels[idx + 3] = 255; // A
            }

            pixelX++;
          }
        }
      }

      return imageData;
    } catch {
      return null;
    }
  }

  /**
   * Draw a placeholder for missing or invalid graphics
   */
  private drawPlaceholder(element: GraphicFieldElement, context: RenderContext): void {
    const ctx = context.ctx;

    const x = context.toCanvasX(element.position.x);
    const y = context.toCanvasY(element.position.y);

    // Draw a small placeholder box
    const size = context.toCanvasSize(50);

    ctx.save();
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(x, y, size, size);

    // Draw X through the box
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size, y + size);
    ctx.moveTo(x + size, y);
    ctx.lineTo(x, y + size);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Create a temporary canvas
   */
  private createTempCanvas(width: number, height: number): HTMLCanvasElement {
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas;
    }
    throw new Error('Canvas creation requires browser environment or node-canvas');
  }
}
