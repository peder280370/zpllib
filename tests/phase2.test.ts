import { describe, it, expect } from 'vitest';
import { ZplParser } from '../src/parser/parser.js';
import {
  GraphicEllipseElement,
  GraphicDiagonalLineElement,
  Barcode39Element,
} from '../src/core/types.js';

describe('Phase 2 Commands', () => {
  const parser = new ZplParser();

  describe('^GE Graphic Ellipse', () => {
    it('should parse a graphic ellipse with all parameters', () => {
      const result = parser.parse('^XA^FO100,100^GE200,150,5,B^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicEllipseElement;
      expect(element.type).toBe('graphic-ellipse');
      expect(element.position).toEqual({ x: 100, y: 100 });
      expect(element.width).toBe(200);
      expect(element.height).toBe(150);
      expect(element.borderThickness).toBe(5);
      expect(element.lineColor).toBe('B');
    });

    it('should parse a graphic ellipse with default parameters', () => {
      const result = parser.parse('^XA^FO50,50^GE100,80^FS^XZ');
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicEllipseElement;
      expect(element.type).toBe('graphic-ellipse');
      expect(element.width).toBe(100);
      expect(element.height).toBe(80);
      expect(element.borderThickness).toBe(1);
      expect(element.lineColor).toBe('B');
    });

    it('should parse a white ellipse', () => {
      const result = parser.parse('^XA^FO50,50^GE100,80,3,W^FS^XZ');
      const element = result.labels[0].elements[0] as GraphicEllipseElement;
      expect(element.lineColor).toBe('W');
    });

    it('should clamp border thickness to half the smaller dimension', () => {
      const result = parser.parse('^XA^FO50,50^GE50,100,100^FS^XZ');
      const element = result.labels[0].elements[0] as GraphicEllipseElement;
      // Border thickness should be clamped to 25 (50/2)
      expect(element.borderThickness).toBe(25);
    });
  });

  describe('^GD Graphic Diagonal Line', () => {
    it('should parse a right-leaning diagonal line', () => {
      const result = parser.parse('^XA^FO100,100^GD200,150,3,B,R^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as GraphicDiagonalLineElement;
      expect(element.type).toBe('graphic-diagonal-line');
      expect(element.position).toEqual({ x: 100, y: 100 });
      expect(element.width).toBe(200);
      expect(element.height).toBe(150);
      expect(element.borderThickness).toBe(3);
      expect(element.lineColor).toBe('B');
      expect(element.orientation).toBe('R');
    });

    it('should parse a left-leaning diagonal line', () => {
      const result = parser.parse('^XA^FO100,100^GD200,150,3,B,L^FS^XZ');
      const element = result.labels[0].elements[0] as GraphicDiagonalLineElement;
      expect(element.orientation).toBe('L');
    });

    it('should default to right-leaning orientation', () => {
      const result = parser.parse('^XA^FO100,100^GD200,150,3^FS^XZ');
      const element = result.labels[0].elements[0] as GraphicDiagonalLineElement;
      expect(element.orientation).toBe('R');
    });

    it('should parse with minimum parameters', () => {
      const result = parser.parse('^XA^FO50,50^GD100,80^FS^XZ');
      const element = result.labels[0].elements[0] as GraphicDiagonalLineElement;
      expect(element.width).toBe(100);
      expect(element.height).toBe(80);
      expect(element.borderThickness).toBe(1);
      expect(element.lineColor).toBe('B');
      expect(element.orientation).toBe('R');
    });
  });

  describe('^B3 Code 39 Barcode', () => {
    it('should parse a Code 39 barcode with all parameters', () => {
      const result = parser.parse('^XA^FO100,100^B3N,Y,100,Y,N^FDABC123^FS^XZ');
      expect(result.labels).toHaveLength(1);
      expect(result.labels[0].elements).toHaveLength(1);

      const element = result.labels[0].elements[0] as Barcode39Element;
      expect(element.type).toBe('barcode-39');
      expect(element.data).toBe('ABC123');
      expect(element.orientation).toBe('N');
      expect(element.mod43CheckDigit).toBe(true);
      expect(element.height).toBe(100);
      expect(element.printInterpretationLine).toBe(true);
      expect(element.printInterpretationLineAbove).toBe(false);
    });

    it('should parse a Code 39 barcode with default parameters', () => {
      const result = parser.parse('^XA^FO100,100^B3^FDTEST^FS^XZ');
      const element = result.labels[0].elements[0] as Barcode39Element;
      expect(element.orientation).toBe('N');
      expect(element.mod43CheckDigit).toBe(false);
      expect(element.printInterpretationLine).toBe(true);
      expect(element.printInterpretationLineAbove).toBe(false);
    });

    it('should parse a rotated Code 39 barcode', () => {
      const result = parser.parse('^XA^FO100,100^B3R^FD12345^FS^XZ');
      const element = result.labels[0].elements[0] as Barcode39Element;
      expect(element.orientation).toBe('R');
    });

    it('should use ^BY barcode defaults for height', () => {
      const result = parser.parse('^XA^BY2,3,50^FO100,100^B3^FDTEST^FS^XZ');
      const element = result.labels[0].elements[0] as Barcode39Element;
      expect(element.height).toBe(50);
      expect(element.moduleWidth).toBe(2);
    });

    it('should parse Code 39 with interpretation line above', () => {
      const result = parser.parse('^XA^FO100,100^B3N,N,100,Y,Y^FDTEST^FS^XZ');
      const element = result.labels[0].elements[0] as Barcode39Element;
      expect(element.printInterpretationLine).toBe(true);
      expect(element.printInterpretationLineAbove).toBe(true);
    });
  });

  describe('Multiple Phase 2 elements', () => {
    it('should parse multiple Phase 2 elements in one label', () => {
      const zpl = `
        ^XA
        ^FO50,50^GE100,80,2,B^FS
        ^FO200,50^GD100,100,3,B,L^FS
        ^FO50,200^B3N,N,50^FDCODE39^FS
        ^XZ
      `;
      const result = parser.parse(zpl);
      expect(result.labels[0].elements).toHaveLength(3);
      expect(result.labels[0].elements[0].type).toBe('graphic-ellipse');
      expect(result.labels[0].elements[1].type).toBe('graphic-diagonal-line');
      expect(result.labels[0].elements[2].type).toBe('barcode-39');
    });
  });
});
