import { Barcode128Element } from '../../core/types.js';
import { ZplBarcodeError } from '../../core/errors.js';
import { BaseDrawer } from './base-drawer.js';
import { RenderContext } from '../render-context.js';

// bwip-js options interface
interface BwipOptions {
  bcid: string;
  text: string;
  height?: number;
  scale?: number;
  includetext?: boolean;
  textxalign?: string;
  textyoffset?: number;
}

/**
 * Drawer for Code 128 barcode elements (^BC)
 */
export class Barcode128Drawer extends BaseDrawer<Barcode128Element> {
  readonly elementType = 'barcode-128' as const;

  async draw(element: Barcode128Element, context: RenderContext): Promise<void> {
    const ctx = context.ctx;
    const height = context.toCanvasSize(element.height);
    const moduleWidth = element.moduleWidth;

    // Create a temporary canvas for the barcode
    const tempCanvas = this.createTempCanvas();

    try {
      // Dynamically import bwip-js
      const bwip = await import('bwip-js');

      // Generate barcode using bwip-js
      const bwipOptions: BwipOptions = {
        bcid: 'code128',
        text: element.data,
        height: height / 2,
        scale: moduleWidth,
        includetext: element.printInterpretationLine,
        textxalign: 'center',
      };

      if (element.printInterpretationLineAbove) {
        bwipOptions.textyoffset = -10;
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
        `Failed to generate Code 128 barcode: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'code128',
        element.data
      );
    }
  }

  private createTempCanvas(): HTMLCanvasElement {
    // Check if we're in a browser environment
    if (typeof document !== 'undefined') {
      return document.createElement('canvas');
    }
    throw new ZplBarcodeError(
      'Canvas creation requires browser environment or node-canvas',
      'code128',
      ''
    );
  }
}
