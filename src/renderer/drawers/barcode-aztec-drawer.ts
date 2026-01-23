import { BarcodeAztecElement } from '../../core/types.js';
import { ZplBarcodeError } from '../../core/errors.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

// bwip-js options interface
interface BwipOptions {
  bcid: string;
  text: string;
  scale?: number;
  eclevel?: number;
}

/**
 * Drawer for Aztec barcode elements (^BO)
 */
export class BarcodeAztecDrawer extends BaseDrawer<BarcodeAztecElement> {
  readonly elementType = 'barcode-aztec' as const;

  async draw(element: BarcodeAztecElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;

    // Create a temporary canvas for the barcode
    const tempCanvas = this.createTempCanvas();

    try {
      // Dynamically import bwip-js
      const bwip = await import('bwip-js');

      const bwipOptions: BwipOptions = {
        bcid: 'azteccode',
        text: element.data,
        scale: element.magnification,
      };

      // Set error correction if specified
      if (element.errorCorrection > 0) {
        bwipOptions.eclevel = element.errorCorrection;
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
        `Failed to generate Aztec code: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'aztec',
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
      'aztec',
      ''
    );
  }
}
