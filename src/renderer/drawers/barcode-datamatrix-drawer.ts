import { BarcodeDataMatrixElement } from '../../core/types.js';
import { ZplBarcodeError } from '../../core/errors.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

// bwip-js options interface
interface BwipOptions {
  bcid: string;
  text: string;
  scale?: number;
  height?: number;
  width?: number;
}

/**
 * Drawer for DataMatrix barcode elements (^BX)
 */
export class BarcodeDataMatrixDrawer extends BaseDrawer<BarcodeDataMatrixElement> {
  readonly elementType = 'barcode-datamatrix' as const;

  async draw(element: BarcodeDataMatrixElement, context: RenderContext): Promise<void> {
    const ctx = context.ctx;

    // Create a temporary canvas for the barcode
    const tempCanvas = this.createTempCanvas();

    try {
      // Dynamically import bwip-js
      const bwip = await import('bwip-js');

      const bwipOptions: BwipOptions = {
        bcid: 'datamatrix',
        text: element.data,
        scale: element.height,
      };

      // Set dimensions if specified
      if (element.columns > 0) {
        bwipOptions.width = element.columns;
      }
      if (element.rows > 0) {
        bwipOptions.height = element.rows;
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
        `Failed to generate DataMatrix: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'datamatrix',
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
      'datamatrix',
      ''
    );
  }
}
