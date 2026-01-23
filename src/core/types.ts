/**
 * Orientation values for ZPL elements
 * N = Normal, R = Rotated 90°, I = Inverted 180°, B = Bottom-up 270°
 */
export type Orientation = 'N' | 'R' | 'I' | 'B';

/**
 * Line color for graphic elements
 * B = Black, W = White
 */
export type LineColor = 'B' | 'W';

/**
 * Justification for text blocks
 */
export type Justification = 'L' | 'C' | 'R' | 'J';

/**
 * Position in dots
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * Label dimensions
 */
export interface LabelDimensions {
  width: number;
  height: number;
}

/**
 * Render options for the canvas renderer
 */
export interface RenderOptions {
  /** DPI of the target printer (default: 203) */
  dpi?: number;
  /** Scale factor for rendering (default: 1) */
  scale?: number;
  /** Background color (default: 'white') */
  backgroundColor?: string;
  /** Default foreground color (default: 'black') */
  foregroundColor?: string;
}

/**
 * Parser options
 */
export interface ParseOptions {
  /** Whether to throw on unknown commands (default: false) */
  strictMode?: boolean;
  /** Default label width in dots (default: 812 for 4" at 203 DPI) */
  defaultLabelWidth?: number;
  /** Default label height in dots (default: 1218 for 6" at 203 DPI) */
  defaultLabelHeight?: number;
}

/**
 * Parse result with labels and any warnings
 */
export interface ParseResult {
  labels: ZplLabel[];
  warnings: ParseWarning[];
}

/**
 * Warning generated during parsing
 */
export interface ParseWarning {
  message: string;
  command?: string;
  position?: number;
}

/**
 * Font specification
 */
export interface FontSpec {
  font: string;
  height: number;
  width: number;
  orientation: Orientation;
}

/**
 * Barcode field defaults set by ^BY
 */
export interface BarcodeDefaults {
  moduleWidth: number;
  wideToNarrowRatio: number;
  height: number;
}

/**
 * Canvas-like interface for cross-platform support
 */
export interface CanvasLike {
  width: number;
  height: number;
  getContext(type: '2d'): CanvasRenderingContext2D | null;
}

// ============================================================================
// Element Types (Discriminated Union)
// ============================================================================

export type ZplElementType =
  | 'text-field'
  | 'text-block'
  | 'field-block'
  | 'graphic-box'
  | 'graphic-circle'
  | 'graphic-ellipse'
  | 'graphic-diagonal-line'
  | 'barcode-128'
  | 'barcode-39'
  | 'barcode-qr'
  | 'barcode-datamatrix'
  | 'barcode-aztec'
  | 'barcode-pdf417'
  | 'barcode-ean13'
  | 'barcode-upca'
  | 'graphic-field';

/**
 * Base interface for all positioned elements
 */
export interface ZplPositionedElement {
  type: ZplElementType;
  position: Position;
}

/**
 * Text field element (^FD with ^A font)
 */
export interface TextFieldElement extends ZplPositionedElement {
  type: 'text-field';
  text: string;
  font: FontSpec;
  reversePrint: boolean;
}

/**
 * Text block element (^FB)
 */
export interface TextBlockElement extends ZplPositionedElement {
  type: 'text-block';
  text: string;
  font: FontSpec;
  width: number;
  maxLines: number;
  lineSpacing: number;
  justification: Justification;
  hangingIndent: number;
  reversePrint: boolean;
}

/**
 * Field block element (^TB)
 */
export interface FieldBlockElement extends ZplPositionedElement {
  type: 'field-block';
  text: string;
  font: FontSpec;
  width: number;
  height: number;
  reversePrint: boolean;
}

/**
 * Graphic box element (^GB)
 */
export interface GraphicBoxElement extends ZplPositionedElement {
  type: 'graphic-box';
  width: number;
  height: number;
  borderThickness: number;
  lineColor: LineColor;
  cornerRounding: number;
  reversePrint: boolean;
}

/**
 * Graphic circle element (^GC)
 */
export interface GraphicCircleElement extends ZplPositionedElement {
  type: 'graphic-circle';
  diameter: number;
  borderThickness: number;
  lineColor: LineColor;
  reversePrint: boolean;
}

/**
 * Graphic ellipse element (^GE)
 */
export interface GraphicEllipseElement extends ZplPositionedElement {
  type: 'graphic-ellipse';
  width: number;
  height: number;
  borderThickness: number;
  lineColor: LineColor;
  reversePrint: boolean;
}

/**
 * Graphic diagonal line element (^GD)
 */
export interface GraphicDiagonalLineElement extends ZplPositionedElement {
  type: 'graphic-diagonal-line';
  width: number;
  height: number;
  borderThickness: number;
  lineColor: LineColor;
  orientation: 'R' | 'L';
  reversePrint: boolean;
}

/**
 * Base interface for barcode elements
 */
export interface BarcodeElementBase extends ZplPositionedElement {
  data: string;
  orientation: Orientation;
  height: number;
  printInterpretationLine: boolean;
  printInterpretationLineAbove: boolean;
  moduleWidth: number;
}

/**
 * Code 128 barcode element (^BC)
 */
export interface Barcode128Element extends BarcodeElementBase {
  type: 'barcode-128';
  mode: 'N' | 'U' | 'A' | 'D';
  checkDigit: boolean;
}

/**
 * Code 39 barcode element (^B3)
 */
export interface Barcode39Element extends BarcodeElementBase {
  type: 'barcode-39';
  mod43CheckDigit: boolean;
}

/**
 * QR Code element (^BQ)
 */
export interface BarcodeQRElement extends ZplPositionedElement {
  type: 'barcode-qr';
  data: string;
  orientation: Orientation;
  model: 1 | 2;
  magnification: number;
  errorCorrection: 'H' | 'Q' | 'M' | 'L';
  maskValue: number;
}

/**
 * DataMatrix barcode element (^BX)
 */
export interface BarcodeDataMatrixElement extends ZplPositionedElement {
  type: 'barcode-datamatrix';
  data: string;
  orientation: Orientation;
  height: number;
  quality: number;
  columns: number;
  rows: number;
  formatId: number;
  escapeSequence: string;
  aspectRatio: number;
}

/**
 * Aztec barcode element (^BO)
 */
export interface BarcodeAztecElement extends ZplPositionedElement {
  type: 'barcode-aztec';
  data: string;
  orientation: Orientation;
  magnification: number;
  extendedChannel: boolean;
  errorCorrection: number;
  menuSymbol: boolean;
  numberOfSymbols: number;
  structuredAppendId: string;
}

/**
 * PDF417 barcode element (^B7)
 */
export interface BarcodePDF417Element extends ZplPositionedElement {
  type: 'barcode-pdf417';
  data: string;
  orientation: Orientation;
  height: number;
  securityLevel: number;
  dataColumns: number;
  rows: number;
  truncate: boolean;
}

/**
 * EAN-13 barcode element (^BE)
 */
export interface BarcodeEAN13Element extends BarcodeElementBase {
  type: 'barcode-ean13';
}

/**
 * UPC-A barcode element (^BU)
 */
export interface BarcodeUPCAElement extends BarcodeElementBase {
  type: 'barcode-upca';
  checkDigit: boolean;
}

/**
 * Graphic field element for downloaded graphics (^XG)
 */
export interface GraphicFieldElement extends ZplPositionedElement {
  type: 'graphic-field';
  graphicName: string;
  magnificationX: number;
  magnificationY: number;
}

/**
 * Union type of all ZPL elements
 */
export type ZplElement =
  | TextFieldElement
  | TextBlockElement
  | FieldBlockElement
  | GraphicBoxElement
  | GraphicCircleElement
  | GraphicEllipseElement
  | GraphicDiagonalLineElement
  | Barcode128Element
  | Barcode39Element
  | BarcodeQRElement
  | BarcodeDataMatrixElement
  | BarcodeAztecElement
  | BarcodePDF417Element
  | BarcodeEAN13Element
  | BarcodeUPCAElement
  | GraphicFieldElement;

/**
 * ZPL Label containing all elements
 */
export interface ZplLabel {
  width: number;
  height: number;
  elements: ZplElement[];
  labelHome: Position;
  printQuantity: number;
}

/**
 * Token types for the tokenizer
 */
export type TokenType = 'command' | 'data' | 'end';

/**
 * Token produced by the tokenizer
 */
export interface Token {
  type: TokenType;
  prefix: '^' | '~';
  command: string;
  parameters: string;
  position: number;
}
