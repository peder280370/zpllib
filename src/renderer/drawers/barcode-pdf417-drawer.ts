import { BarcodePDF417Element } from '../../core/types.js';
import { ZplBarcodeError } from '../../core/errors.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

// bwip-js options interface
interface BwipOptions {
  bcid: string;
  text: string;
  scale?: number;
  height?: number;
  eclevel?: number;
  columns?: number;
  rows?: number;
}

/**
 * Drawer for PDF417 barcode elements (^B7)
 */
export class BarcodePDF417Drawer extends BaseDrawer<BarcodePDF417Element> {
  readonly elementType = 'barcode-pdf417' as const;

  async draw(element: BarcodePDF417Element, context: RenderContext): Promise<void> {
    const ctx = context.ctx;

    // Create a temporary canvas for the barcode
    const tempCanvas = this.createTempCanvas();

    try {
      // Dynamically import bwip-js
      const bwip = await import('bwip-js');

      // Use pdf417 or pdf417compact based on truncate option
      const bcid = element.truncate ? 'pdf417compact' : 'pdf417';

      const bwipOptions: BwipOptions = {
        bcid,
        text: element.data,
        scale: Math.max(1, Math.floor(element.height / 10)),
      };

      // Set security level (error correction)
      if (element.securityLevel >= 0 && element.securityLevel <= 8) {
        bwipOptions.eclevel = element.securityLevel;
      }

      // Set data columns if specified
      if (element.dataColumns > 0) {
        bwipOptions.columns = element.dataColumns;
      }

      // Set rows if specified
      if (element.rows > 0) {
        bwipOptions.rows = element.rows;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (bwip as any).toCanvas(tempCanvas, bwipOptions);

      // Apply orientation and draw to main canvas
      context.save();

      const barcodeWidth = tempCanvas.width;
      const barcodeHeight = tempCanvas.height;

      const pos = context.applyOrientation(
        element.position.x,
        element.position.y,
        barcodeWidth / context.toCanvasSize(1),
        barcodeHeight / context.toCanvasSize(1),
        element.orientation
      );

      ctx.drawImage(tempCanvas, pos.x, pos.y);

      context.restore();
    } catch (error) {
      throw new ZplBarcodeError(
        `Failed to generate PDF417: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'pdf417',
        element.data
      );
    }
  }

  private createTempCanvas(): HTMLCanvasElement {
    if (typeof document !== 'undefined') {
      return document.createElement('canvas');
    }
    throw new ZplBarcodeError(
      'Canvas creation requires browser environment or node-canvas',
      'pdf417',
      ''
    );
  }
}
