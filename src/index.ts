// Core types and errors
export type {
  Orientation,
  LineColor,
  Justification,
  Position,
  LabelDimensions,
  RenderOptions,
  ParseOptions,
  ParseResult,
  ParseWarning,
  FontSpec,
  BarcodeDefaults,
  CanvasLike,
  ZplElementType,
  ZplPositionedElement,
  TextFieldElement,
  TextBlockElement,
  FieldBlockElement,
  GraphicBoxElement,
  GraphicCircleElement,
  GraphicEllipseElement,
  GraphicDiagonalLineElement,
  Barcode128Element,
  Barcode39Element,
  BarcodeQRElement,
  BarcodeDataMatrixElement,
  BarcodeAztecElement,
  BarcodePDF417Element,
  BarcodeEAN13Element,
  BarcodeUPCAElement,
  GraphicFieldElement,
  ZplElement,
  ZplLabel,
  Token,
  TokenType,
} from './core/types.js';

export {
  ZplError,
  ZplParseError,
  ZplUnknownCommandError,
  ZplInvalidParameterError,
  ZplRenderError,
  ZplCanvasError,
  ZplDrawerNotFoundError,
  ZplBarcodeError,
} from './core/errors.js';

// Parser
export { ZplParser } from './parser/parser.js';
export { ZplTokenizer, parseParameters } from './parser/tokenizer.js';
export { ParserContext } from './parser/parser-context.js';
export { CommandRegistry } from './parser/command-registry.js';
export type { CommandAnalyzer } from './parser/command-registry.js';
export { BaseAnalyzer, getBuiltinAnalyzers } from './parser/analyzers/index.js';

// Renderer
export { ZplRenderEngine } from './renderer/render-engine.js';
export { RenderContext } from './renderer/render-context.js';
export { DrawerRegistry } from './renderer/drawer-registry.js';
export type { ElementDrawer } from './renderer/drawer-registry.js';
export { BaseDrawer, getBuiltinDrawers } from './renderer/drawers/index.js';

// Fonts
export { FontRegistry, globalFontRegistry } from './fonts/font-registry.js';
export type { CustomFont } from './fonts/font-registry.js';
export { ZEBRA_FONTS, getFont, getDefaultFont } from './fonts/builtin-fonts.js';
export type { ZebraFontSpec } from './fonts/builtin-fonts.js';

// High-level convenience functions

import { ZplParser } from './parser/parser.js';
import { ZplRenderEngine } from './renderer/render-engine.js';
import type { CanvasLike, RenderOptions, ParseOptions, ParseResult, ZplLabel } from './core/types.js';

// Singleton instances for convenience API
let defaultParser: ZplParser | null = null;
let defaultEngine: ZplRenderEngine | null = null;

function getParser(options?: ParseOptions): ZplParser {
  if (!options && defaultParser) {
    return defaultParser;
  }
  if (!options) {
    defaultParser = new ZplParser();
    return defaultParser;
  }
  return new ZplParser(options);
}

function getEngine(): ZplRenderEngine {
  if (!defaultEngine) {
    defaultEngine = new ZplRenderEngine();
  }
  return defaultEngine;
}

/**
 * Parse a ZPL string into labels
 *
 * @example
 * ```ts
 * const { labels, warnings } = parseZpl('^XA^FO50,50^A0N,50,50^FDHello^FS^XZ');
 * ```
 */
export function parseZpl(zpl: string, options?: ParseOptions): ParseResult {
  return getParser(options).parse(zpl);
}

/**
 * Render a ZPL label to a canvas
 *
 * @example
 * ```ts
 * const label = parseZpl(zplString).labels[0];
 * await renderLabel(label, canvas, { scale: 2 });
 * ```
 */
export async function renderLabel(
  label: ZplLabel,
  canvas: CanvasLike,
  options?: RenderOptions
): Promise<void> {
  return getEngine().render(label, canvas, options);
}

/**
 * Parse and render ZPL in one step
 *
 * @example
 * ```ts
 * const { labels, warnings } = await renderZpl(zplString, canvas, { dpi: 203 });
 * ```
 */
export async function renderZpl(
  zpl: string,
  canvas: CanvasLike,
  options?: RenderOptions & ParseOptions
): Promise<ParseResult> {
  const parseOptions: ParseOptions = {
    strictMode: options?.strictMode,
    defaultLabelWidth: options?.defaultLabelWidth,
    defaultLabelHeight: options?.defaultLabelHeight,
  };

  const result = parseZpl(zpl, parseOptions);

  if (result.labels.length > 0) {
    await renderLabel(result.labels[0], canvas, options);
  }

  return result;
}
