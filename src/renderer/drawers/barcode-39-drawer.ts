import { Barcode39Element } from '../../core/types.js';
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
  includecheck?: boolean;
}

/**
 * Drawer for Code 39 barcode elements (^B3)
 */
export class Barcode39Drawer extends BaseDrawer<Barcode39Element> {
  readonly elementType = 'barcode-39' as const;

  async draw(element: Barcode39Element, context: RenderContext): Promise<void> {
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
        bcid: 'code39',
        text: element.data,
        height: height / 2,
        scale: moduleWidth,
        includetext: element.printInterpretationLine,
        textxalign: 'center',
        includecheck: element.mod43CheckDigit,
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
        `Failed to generate Code 39 barcode: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'code39',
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
      'code39',
      ''
    );
  }
}
