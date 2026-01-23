import { describe, it, expect } from 'vitest';
import { ZplParser } from '../src/parser/parser.js';
import {
  TextFieldElement,
  TextBlockElement,
  GraphicBoxElement,
  GraphicCircleElement,
  Barcode128Element,
  BarcodeQRElement,
  BarcodeDataMatrixElement,
  BarcodeAztecElement,
  BarcodePDF417Element,
  GraphicFieldElement,
} from '../src/core/types.js';

describe('ZplParser', () => {
  const parser = new ZplParser();

  describe('parse', () => {
    it('should parse an empty label', () => {
      const result = parser.parse('^XA^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(0);
    });

    it('should parse a text field', () => {
      const result = parser.parse('^XA^FO50,100^A0N,30,30^FDHello^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as TextFieldElement;
      expect(element.type).toBe('text-field');
      expect(element.position).toEqual({ x: 50, y: 100 });
      expect(element.text).toBe('Hello');
      expect(element.font.height).toBe(30);
      expect(element.font.width).toBe(30);
      expect(element.font.orientation).toBe('N');
    });

    it('should parse a graphic box', () => {
      const result = parser.parse('^XA^FO100,100^GB200,150,3,B,2^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicBoxElement;
      expect(element.type).toBe('graphic-box');
      expect(element.position).toEqual({ x: 100, y: 100 });
      expect(element.width).toBe(200);
      expect(element.height).toBe(150);
      expect(element.borderThickness).toBe(3);
      expect(element.lineColor).toBe('B');
      expect(element.cornerRounding).toBe(2);
    });

    it('should parse a graphic circle', () => {
      const result = parser.parse('^XA^FO100,100^GC50,3,B^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicCircleElement;
      expect(element.type).toBe('graphic-circle');
      expect(element.diameter).toBe(50);
      expect(element.borderThickness).toBe(3);
      expect(element.lineColor).toBe('B');
    });

    it('should parse a Code 128 barcode', () => {
      const result = parser.parse('^XA^FO100,100^BCN,100,Y,N,N^FD12345^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as Barcode128Element;
      expect(element.type).toBe('barcode-128');
      expect(element.data).toBe('12345');
      expect(element.height).toBe(100);
      expect(element.printInterpretationLine).toBe(true);
    });

    it('should parse a QR code', () => {
      const result = parser.parse('^XA^FO100,100^BQN,2,5^FDMM,Ahttps://example.com^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as BarcodeQRElement;
      expect(element.type).toBe('barcode-qr');
      expect(element.data).toBe('MM,Ahttps://example.com');
      expect(element.model).toBe(2);
      expect(element.magnification).toBe(5);
    });

    it('should parse multiple elements', () => {
      const zpl = `
        ^XA
        ^FO50,50^A0N,30,30^FDLine 1^FS
        ^FO50,100^A0N,30,30^FDLine 2^FS
        ^FO50,150^GB200,50,3^FS
        ^XZ
      `;
      const result = parser.parse(zpl);
      expect(result.labels[0].elements).toHaveLength(3);
      expect(result.labels[0].elements[0].type).toBe('text-field');
      expect(result.labels[0].elements[1].type).toBe('text-field');
      expect(result.labels[0].elements[2].type).toBe('graphic-box');
    });

    it('should parse multiple labels', () => {
      const result = parser.parse('^XA^FDLabel 1^FS^XZ^XA^FDLabel 2^FS^XZ');
      expect(result.labels).toHaveLength(2);
    });

    it('should warn on unknown commands', () => {
      const result = parser.parse('^XA^UNKNOWN^XZ');
      expect(result.warnings.length).toBeGreaterThan(0);
      expect(result.warnings.some((w) => w.message.includes('Unknown command'))).toBe(true);
    });

    it('should throw in strict mode for unknown commands', () => {
      const strictParser = new ZplParser({ strictMode: true });
      expect(() => strictParser.parse('^XA^UNKNOWN^XZ')).toThrow();
    });

    it('should handle ^LH label home', () => {
      const result = parser.parse('^XA^LH10,20^FO50,50^FDTest^FS^XZ');
      const element = result.labels[0].elements[0] as TextFieldElement;
      expect(element.position).toEqual({ x: 60, y: 70 }); // 50+10, 50+20
    });

    it('should handle ^BY barcode defaults', () => {
      const result = parser.parse('^XA^BY3^FO100,100^BCN,50^FD123^FS^XZ');
      const element = result.labels[0].elements[0] as Barcode128Element;
      expect(element.moduleWidth).toBe(3);
    });

    it('should handle ^FB field block', () => {
      const result = parser.parse('^XA^FO50,50^A0N,30,30^FB200,3,0,L,0^FDThis is a long text that should wrap^FS^XZ');
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as TextBlockElement;
      expect(element.type).toBe('text-block');
      expect(element.width).toBe(200);
      expect(element.maxLines).toBe(3);
      expect(element.justification).toBe('L');
    });

    it('should handle ^CF default font', () => {
      const result = parser.parse('^XA^CF0,40,40^FO50,50^FDTest^FS^XZ');
      const element = result.labels[0].elements[0] as TextFieldElement;
      expect(element.font.height).toBe(40);
      expect(element.font.width).toBe(40);
    });
  });

  describe('custom options', () => {
    it('should use custom label dimensions', () => {
      const customParser = new ZplParser({
        defaultLabelWidth: 400,
        defaultLabelHeight: 600,
      });
      const result = customParser.parse('^XA^XZ');
      expect(result.labels[0].width).toBe(400);
      expect(result.labels[0].height).toBe(600);
    });
  });

  describe('Phase 3 - Advanced Barcodes and Graphics', () => {
    it('should parse a DataMatrix barcode (^BX)', () => {
      const result = parser.parse('^XA^FO100,100^BXN,5,200,0,0,1,~^FDABC123^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as BarcodeDataMatrixElement;
      expect(element.type).toBe('barcode-datamatrix');
      expect(element.data).toBe('ABC123');
      expect(element.orientation).toBe('N');
      expect(element.height).toBe(5);
      expect(element.quality).toBe(200);
    });

    it('should parse DataMatrix with default values', () => {
      const result = parser.parse('^XA^FO50,50^BX^FDTest^FS^XZ');
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as BarcodeDataMatrixElement;
      expect(element.type).toBe('barcode-datamatrix');
      expect(element.orientation).toBe('N');
      expect(element.height).toBe(1);
    });

    it('should parse an Aztec barcode (^BO)', () => {
      const result = parser.parse('^XA^FO100,100^BON,5,N,0,N,1,^FDHello Aztec^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as BarcodeAztecElement;
      expect(element.type).toBe('barcode-aztec');
      expect(element.data).toBe('Hello Aztec');
      expect(element.orientation).toBe('N');
      expect(element.magnification).toBe(5);
      expect(element.extendedChannel).toBe(false);
    });

    it('should parse Aztec with extended channel', () => {
      const result = parser.parse('^XA^FO50,50^BOR,3,Y^FDExtended^FS^XZ');
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as BarcodeAztecElement;
      expect(element.type).toBe('barcode-aztec');
      expect(element.orientation).toBe('R');
      expect(element.magnification).toBe(3);
      expect(element.extendedChannel).toBe(true);
    });

    it('should parse a PDF417 barcode (^B7)', () => {
      const result = parser.parse('^XA^FO100,100^B7N,5,3,0,0,N^FDTest PDF417^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as BarcodePDF417Element;
      expect(element.type).toBe('barcode-pdf417');
      expect(element.data).toBe('Test PDF417');
      expect(element.orientation).toBe('N');
      expect(element.height).toBe(5);
      expect(element.securityLevel).toBe(3);
      expect(element.truncate).toBe(false);
    });

    it('should parse PDF417 with truncate option', () => {
      const result = parser.parse('^XA^FO50,50^B7R,8,5,10,20,Y^FDTruncated^FS^XZ');
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as BarcodePDF417Element;
      expect(element.type).toBe('barcode-pdf417');
      expect(element.orientation).toBe('R');
      expect(element.height).toBe(8);
      expect(element.securityLevel).toBe(5);
      expect(element.dataColumns).toBe(10);
      expect(element.rows).toBe(20);
      expect(element.truncate).toBe(true);
    });

    it('should parse download graphics (~DG)', () => {
      // Simple 2x2 graphic: 1 byte per row, 2 rows
      // FF = 11111111 (all black), 00 = 00000000 (all white)
      const result = parser.parse('^XA~DGR:SAMPLE.GRF,2,1,FF00^XZ');
      expect(result.labels).toHaveLength(1);
      // ~DG doesn't create an element, it stores a graphic
      expect(result.labels[0].elements).toHaveLength(0);
    });

    it('should parse recall graphic (^XG)', () => {
      const result = parser.parse('^XA^FO50,50^XGR:SAMPLE.GRF,2,3^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicFieldElement;
      expect(element.type).toBe('graphic-field');
      expect(element.graphicName).toBe('SAMPLE');
      expect(element.magnificationX).toBe(2);
      expect(element.magnificationY).toBe(3);
    });

    it('should parse ^XG with default magnification', () => {
      const result = parser.parse('^XA^FO100,100^XGR:LOGO.GRF^FS^XZ');
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicFieldElement;
      expect(element.type).toBe('graphic-field');
      expect(element.graphicName).toBe('LOGO');
      expect(element.magnificationX).toBe(1);
      expect(element.magnificationY).toBe(1);
    });

    it('should combine download and recall graphic', () => {
      const zpl = `
        ^XA
        ~DGR:TEST.GRF,4,2,FFFF0000FFFF0000
        ^FO100,100^XGR:TEST.GRF,1,1^FS
        ^XZ
      `;
      const result = parser.parse(zpl);
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicFieldElement;
      expect(element.type).toBe('graphic-field');
      expect(element.graphicName).toBe('TEST');
    });
  });
});
