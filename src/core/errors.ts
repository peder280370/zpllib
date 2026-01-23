/**
 * Base error class for ZPL-related errors
 */
export class ZplError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ZplError';
  }
}

/**
 * Error thrown during ZPL parsing
 */
export class ZplParseError extends ZplError {
  public readonly command?: string;
  public readonly position?: number;

  constructor(message: string, command?: string, position?: number) {
    super(message);
    this.name = 'ZplParseError';
    this.command = command;
    this.position = position;
  }
}

/**
 * Error thrown when an unknown command is encountered in strict mode
 */
export class ZplUnknownCommandError extends ZplParseError {
  constructor(command: string, position?: number) {
    super(`Unknown ZPL command: ${command}`, command, position);
    this.name = 'ZplUnknownCommandError';
  }
}

/**
 * Error thrown when invalid parameters are provided
 */
export class ZplInvalidParameterError extends ZplParseError {
  public readonly parameter: string;
  public readonly value: string;

  constructor(command: string, parameter: string, value: string, position?: number) {
    super(`Invalid parameter '${parameter}' with value '${value}' for command ${command}`, command, position);
    this.name = 'ZplInvalidParameterError';
    this.parameter = parameter;
    this.value = value;
  }
}

/**
 * Error thrown during rendering
 */
export class ZplRenderError extends ZplError {
  public readonly elementType?: string;

  constructor(message: string, elementType?: string) {
    super(message);
    this.name = 'ZplRenderError';
    this.elementType = elementType;
  }
}

/**
 * Error thrown when canvas context is unavailable
 */
export class ZplCanvasError extends ZplRenderError {
  constructor(message: string) {
    super(message);
    this.name = 'ZplCanvasError';
  }
}

/**
 * Error thrown when a required drawer is not registered
 */
export class ZplDrawerNotFoundError extends ZplRenderError {
  constructor(elementType: string) {
    super(`No drawer registered for element type: ${elementType}`, elementType);
    this.name = 'ZplDrawerNotFoundError';
  }
}

/**
 * Error thrown when barcode generation fails
 */
export class ZplBarcodeError extends ZplRenderError {
  public readonly barcodeType: string;
  public readonly data: string;

  constructor(message: string, barcodeType: string, data: string) {
    super(message, barcodeType);
    this.name = 'ZplBarcodeError';
    this.barcodeType = barcodeType;
    this.data = data;
  }
}
