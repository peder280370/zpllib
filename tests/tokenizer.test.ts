import { describe, it, expect } from 'vitest';
import { ZplTokenizer, parseParameters, parseNumericParam, parseStringParam } from '../src/parser/tokenizer.js';

describe('ZplTokenizer', () => {
  const tokenizer = new ZplTokenizer();

  describe('tokenize', () => {
    it('should tokenize a simple label', () => {
      const tokens = tokenizer.tokenize('^XA^XZ');
      expect(tokens).toHaveLength(2);
      expect(tokens[0].command).toBe('XA');
      expect(tokens[1].command).toBe('XZ');
    });

    it('should parse field origin with parameters', () => {
      const tokens = tokenizer.tokenize('^FO100,200');
      expect(tokens).toHaveLength(1);
      expect(tokens[0].command).toBe('FO');
      expect(tokens[0].parameters).toBe('100,200');
    });

    it('should parse field data', () => {
      const tokens = tokenizer.tokenize('^FDHello World');
      expect(tokens).toHaveLength(1);
      expect(tokens[0].command).toBe('FD');
      expect(tokens[0].parameters).toBe('Hello World');
    });

    it('should parse a complete label', () => {
      const zpl = '^XA^FO50,50^A0N,30,30^FDTest^FS^XZ';
      const tokens = tokenizer.tokenize(zpl);

      expect(tokens).toHaveLength(6);
      expect(tokens[0].command).toBe('XA');
      expect(tokens[1].command).toBe('FO');
      expect(tokens[1].parameters).toBe('50,50');
      expect(tokens[2].command).toBe('A');
      expect(tokens[2].parameters).toBe('0N,30,30');
      expect(tokens[3].command).toBe('FD');
      expect(tokens[3].parameters).toBe('Test');
      expect(tokens[4].command).toBe('FS');
      expect(tokens[5].command).toBe('XZ');
    });

    it('should handle tilde commands', () => {
      const tokens = tokenizer.tokenize('~DGR:SAMPLE.GRF');
      expect(tokens).toHaveLength(1);
      expect(tokens[0].prefix).toBe('~');
      expect(tokens[0].command).toBe('DG');
    });

    it('should handle whitespace', () => {
      const tokens = tokenizer.tokenize('^XA\n^FO50,50\n^XZ');
      expect(tokens).toHaveLength(3);
    });

    it('should track token positions', () => {
      const tokens = tokenizer.tokenize('^XA^FO100,200');
      expect(tokens[0].position).toBe(0);
      expect(tokens[1].position).toBe(3);
    });
  });
});

describe('parseParameters', () => {
  it('should parse comma-separated parameters', () => {
    const params = parseParameters('100,200,300');
    expect(params).toEqual(['100', '200', '300']);
  });

  it('should handle empty parameters', () => {
    const params = parseParameters('100,,300');
    expect(params).toEqual(['100', '', '300']);
  });

  it('should handle quoted strings', () => {
    const params = parseParameters('"Hello, World",200');
    expect(params).toEqual(['"Hello, World"', '200']);
  });

  it('should return empty array for empty input', () => {
    const params = parseParameters('');
    expect(params).toEqual([]);
  });
});

describe('parseNumericParam', () => {
  it('should parse numeric parameters', () => {
    const params = ['100', '200', '300'];
    expect(parseNumericParam(params, 0, 0)).toBe(100);
    expect(parseNumericParam(params, 1, 0)).toBe(200);
  });

  it('should return default for missing parameters', () => {
    const params = ['100'];
    expect(parseNumericParam(params, 5, 999)).toBe(999);
  });

  it('should return default for empty parameters', () => {
    const params = ['100', '', '300'];
    expect(parseNumericParam(params, 1, 999)).toBe(999);
  });

  it('should return default for non-numeric values', () => {
    const params = ['abc'];
    expect(parseNumericParam(params, 0, 999)).toBe(999);
  });
});

describe('parseStringParam', () => {
  it('should parse string parameters', () => {
    const params = ['hello', 'world'];
    expect(parseStringParam(params, 0, '')).toBe('hello');
  });

  it('should remove surrounding quotes', () => {
    const params = ['"hello"'];
    expect(parseStringParam(params, 0, '')).toBe('hello');
  });

  it('should return default for missing parameters', () => {
    const params = ['hello'];
    expect(parseStringParam(params, 5, 'default')).toBe('default');
  });
});
