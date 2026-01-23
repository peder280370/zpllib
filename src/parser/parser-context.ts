import {
  Position,
  FontSpec,
  BarcodeDefaults,
  ZplElement,
  ParseWarning,
  Orientation,
} from '../core/types.js';

/**
 * Pending barcode configuration waiting for field data
 */
export interface PendingBarcode {
  type: 'barcode-128' | 'barcode-39' | 'barcode-qr' | 'barcode-datamatrix' | 'barcode-aztec' | 'barcode-pdf417' | 'barcode-ean13' | 'barcode-upca';
  position: Position;
  config: Record<string, unknown>;
}

/**
 * Stored graphic from ~DG command
 */
export interface StoredGraphic {
  name: string;
  width: number;
  height: number;
  bytesPerRow: number;
  data: string; // Hex-encoded graphic data
}

/**
 * Context maintained during ZPL parsing
 * Tracks current position, font, and other state across commands
 */
export class ParserContext {
  /** Current field origin position */
  public position: Position = { x: 0, y: 0 };

  /** Label home position (^LH) */
  public labelHome: Position = { x: 0, y: 0 };

  /** Current font specification */
  public font: FontSpec = {
    font: '0',
    height: 30,
    width: 0,
    orientation: 'N',
  };

  /** Default font set by ^CF */
  public defaultFont: FontSpec = {
    font: '0',
    height: 30,
    width: 0,
    orientation: 'N',
  };

  /** Barcode defaults set by ^BY */
  public barcodeDefaults: BarcodeDefaults = {
    moduleWidth: 2,
    wideToNarrowRatio: 3,
    height: 10,
  };

  /** Field block settings (^FB) */
  public fieldBlock: {
    width: number;
    maxLines: number;
    lineSpacing: number;
    justification: 'L' | 'C' | 'R' | 'J';
    hangingIndent: number;
  } | null = null;

  /** Current field data (^FD) */
  public fieldData: string = '';

  /** Whether reverse print is active (^FR) */
  public reversePrint: boolean = false;

  /** Current orientation from ^FW */
  public fieldOrientation: Orientation = 'N';

  /** Pending barcode waiting for field data */
  public pendingBarcode: PendingBarcode | null = null;

  /** Label dimensions */
  public labelWidth: number;
  public labelHeight: number;

  /** Elements collected for current label */
  public elements: ZplElement[] = [];

  /** Warnings generated during parsing */
  public warnings: ParseWarning[] = [];

  /** Strict mode - throw on unknown commands */
  public strictMode: boolean = false;

  /** Stored graphics from ~DG commands (persists across labels) */
  public storedGraphics: Map<string, StoredGraphic> = new Map();

  constructor(
    labelWidth: number = 812,
    labelHeight: number = 1218,
    strictMode: boolean = false
  ) {
    this.labelWidth = labelWidth;
    this.labelHeight = labelHeight;
    this.strictMode = strictMode;
  }

  /**
   * Reset context for a new label (^XA)
   */
  resetForNewLabel(): void {
    this.position = { x: 0, y: 0 };
    this.font = { ...this.defaultFont };
    this.fieldBlock = null;
    this.fieldData = '';
    this.reversePrint = false;
    this.pendingBarcode = null;
    this.elements = [];
  }

  /**
   * Reset field-specific state (^FS)
   */
  resetField(): void {
    this.fieldData = '';
    this.reversePrint = false;
    this.fieldBlock = null;
    this.pendingBarcode = null;
  }

  /**
   * Add a warning message
   */
  addWarning(message: string, command?: string, position?: number): void {
    this.warnings.push({ message, command, position });
  }

  /**
   * Get the absolute position including label home
   */
  getAbsolutePosition(): Position {
    return {
      x: this.labelHome.x + this.position.x,
      y: this.labelHome.y + this.position.y,
    };
  }

  /**
   * Add an element to the current label
   */
  addElement(element: ZplElement): void {
    this.elements.push(element);
  }
}
