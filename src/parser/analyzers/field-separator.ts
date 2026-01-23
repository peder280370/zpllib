import {
  Token,
  Orientation,
  Barcode128Element,
  Barcode39Element,
  BarcodeQRElement,
  BarcodeDataMatrixElement,
  BarcodeAztecElement,
  BarcodePDF417Element,
} from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';

/**
 * Analyzer for ^FS (Field Separator) command
 * Marks the end of a field and creates elements based on accumulated state
 */
export class FieldSeparatorAnalyzer extends BaseAnalyzer {
  readonly command = 'FS';

  analyze(_token: Token, context: ParserContext): void {
    // Check for pending barcode first
    if (context.pendingBarcode && context.fieldData) {
      this.createBarcodeElement(context);
    } else if (context.fieldData) {
      // Create text element if there's field data and no pending barcode
      const position = context.getAbsolutePosition();

      if (context.fieldBlock) {
        // Create a text block element
        context.addElement({
          type: 'text-block',
          position,
          text: context.fieldData,
          font: { ...context.font },
          width: context.fieldBlock.width,
          maxLines: context.fieldBlock.maxLines,
          lineSpacing: context.fieldBlock.lineSpacing,
          justification: context.fieldBlock.justification,
          hangingIndent: context.fieldBlock.hangingIndent,
          reversePrint: context.reversePrint,
        });
      } else {
        // Create a simple text field element
        context.addElement({
          type: 'text-field',
          position,
          text: context.fieldData,
          font: { ...context.font },
          reversePrint: context.reversePrint,
        });
      }
    }

    // Reset field state
    context.resetField();
  }

  private createBarcodeElement(context: ParserContext): void {
    const barcode = context.pendingBarcode!;
    const config = barcode.config;

    switch (barcode.type) {
      case 'barcode-128': {
        const element: Barcode128Element = {
          type: 'barcode-128',
          position: barcode.position,
          data: context.fieldData,
          orientation: config.orientation as Orientation,
          height: config.height as number,
          printInterpretationLine: config.printInterpretationLine as boolean,
          printInterpretationLineAbove: config.printInterpretationLineAbove as boolean,
          moduleWidth: config.moduleWidth as number,
          mode: config.mode as 'N' | 'U' | 'A' | 'D',
          checkDigit: config.checkDigit as boolean,
        };
        context.addElement(element);
        break;
      }

      case 'barcode-39': {
        const element: Barcode39Element = {
          type: 'barcode-39',
          position: barcode.position,
          data: context.fieldData,
          orientation: config.orientation as Orientation,
          height: config.height as number,
          printInterpretationLine: config.printInterpretationLine as boolean,
          printInterpretationLineAbove: config.printInterpretationLineAbove as boolean,
          moduleWidth: config.moduleWidth as number,
          mod43CheckDigit: config.mod43CheckDigit as boolean,
        };
        context.addElement(element);
        break;
      }

      case 'barcode-qr': {
        const element: BarcodeQRElement = {
          type: 'barcode-qr',
          position: barcode.position,
          data: context.fieldData,
          orientation: config.orientation as Orientation,
          model: config.model as 1 | 2,
          magnification: config.magnification as number,
          errorCorrection: config.errorCorrection as 'H' | 'Q' | 'M' | 'L',
          maskValue: config.maskValue as number,
        };
        context.addElement(element);
        break;
      }

      case 'barcode-datamatrix': {
        const element: BarcodeDataMatrixElement = {
          type: 'barcode-datamatrix',
          position: barcode.position,
          data: context.fieldData,
          orientation: config.orientation as Orientation,
          height: config.height as number,
          quality: config.quality as number,
          columns: config.columns as number,
          rows: config.rows as number,
          formatId: config.formatId as number,
          escapeSequence: config.escapeSequence as string,
          aspectRatio: config.aspectRatio as number,
        };
        context.addElement(element);
        break;
      }

      case 'barcode-aztec': {
        const element: BarcodeAztecElement = {
          type: 'barcode-aztec',
          position: barcode.position,
          data: context.fieldData,
          orientation: config.orientation as Orientation,
          magnification: config.magnification as number,
          extendedChannel: config.extendedChannel as boolean,
          errorCorrection: config.errorCorrection as number,
          menuSymbol: config.menuSymbol as boolean,
          numberOfSymbols: config.numberOfSymbols as number,
          structuredAppendId: config.structuredAppendId as string,
        };
        context.addElement(element);
        break;
      }

      case 'barcode-pdf417': {
        const element: BarcodePDF417Element = {
          type: 'barcode-pdf417',
          position: barcode.position,
          data: context.fieldData,
          orientation: config.orientation as Orientation,
          height: config.height as number,
          securityLevel: config.securityLevel as number,
          dataColumns: config.dataColumns as number,
          rows: config.rows as number,
          truncate: config.truncate as boolean,
        };
        context.addElement(element);
        break;
      }

      default:
        context.addWarning(
          `Unsupported barcode type: ${barcode.type}`,
          barcode.type
        );
    }
  }
}
