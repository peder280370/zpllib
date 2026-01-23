import { BarcodeQRElement } from '../../core/types.js';
import { ZplBarcodeError } from '../../core/errors.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

// bwip-js options interface
interface BwipOptions {
  bcid: string;
  text: string;
  scale?: number;
  eclevel?: string;
}

/**
 * Drawer for QR Code elements (^BQ)
 */
export class BarcodeQRDrawer extends BaseDrawer<BarcodeQRElement> {
  readonly elementType = 'barcode-qr' as const;

  async draw(element: BarcodeQRElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;

    // Create a temporary canvas for the barcode
    const tempCanvas = this.createTempCanvas();

    try {
      // Dynamically import bwip-js
      const bwip = await import('bwip-js');

      const bwipOptions: BwipOptions = {
        bcid: 'qrcode',
        text: element.data,
        scale: element.magnification,
        eclevel: element.errorCorrection,
      };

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
        `Failed to generate QR code: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'qrcode',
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
      'qrcode',
      ''
    );
  }
}
