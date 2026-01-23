import { RenderOptions, ZplLabel, CanvasLike } from '../core/types.js';
import { ZplCanvasError } from '../core/errors.js';

/**
 * Default render options
 */
const DEFAULT_OPTIONS: Required<RenderOptions> = {
  dpi: 203,
  scale: 1,
  backgroundColor: 'white',
  foregroundColor: 'black',
};

/**
 * Render context for canvas operations
 * Handles coordinate transformation and provides access to canvas context
 */
export class RenderContext {
  public readonly ctx: CanvasRenderingContext2D;
  public readonly options: Required<RenderOptions>;
  public readonly label: ZplLabel;

  private readonly scaleFactor: number;

  constructor(
    canvas: CanvasLike,
    label: ZplLabel,
    options: RenderOptions = {}
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new ZplCanvasError('Failed to get 2D rendering context');
    }

    this.ctx = ctx;
    this.label = label;
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.scaleFactor = this.options.scale;

    // Set canvas size based on label dimensions and scale
    canvas.width = Math.ceil(label.width * this.scaleFactor);
    canvas.height = Math.ceil(label.height * this.scaleFactor);
  }

  /**
   * Convert dot coordinates to scaled canvas coordinates
   */
  toCanvasX(dotX: number): number {
    return dotX * this.scaleFactor;
  }

  toCanvasY(dotY: number): number {
    return dotY * this.scaleFactor;
  }

  toCanvasSize(dots: number): number {
    return dots * this.scaleFactor;
  }

  /**
   * Convert dots to millimeters based on DPI
   * Used for bwip-js which expects dimensions in mm
   */
  dotsToMm(dots: number): number {
    return (dots / this.options.dpi) * 25.4;
  }

  /**
   * Get the foreground color (considering reverse print)
   */
  getForegroundColor(reversePrint: boolean = false): string {
    return reversePrint
      ? this.options.backgroundColor
      : this.options.foregroundColor;
  }

  /**
   * Get the background color (considering reverse print)
   */
  getBackgroundColor(reversePrint: boolean = false): string {
    return reversePrint
      ? this.options.foregroundColor
      : this.options.backgroundColor;
  }

  /**
   * Get color based on line color parameter
   */
  getLineColor(color: 'B' | 'W'): string {
    return color === 'B'
      ? this.options.foregroundColor
      : this.options.backgroundColor;
  }

  /**
   * Clear the canvas with background color
   */
  clear(): void {
    this.ctx.fillStyle = this.options.backgroundColor;
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
  }

  /**
   * Save the current context state
   */
  save(): void {
    this.ctx.save();
  }

  /**
   * Restore the previous context state
   */
  restore(): void {
    this.ctx.restore();
  }

  /**
   * Apply rotation for element orientation
   * Returns the translated position after rotation
   */
  applyOrientation(
    x: number,
    y: number,
    width: number,
    height: number,
    orientation: 'N' | 'R' | 'I' | 'B'
  ): { x: number; y: number } {
    const canvasX = this.toCanvasX(x);
    const canvasY = this.toCanvasY(y);
    const canvasWidth = this.toCanvasSize(width);
    const canvasHeight = this.toCanvasSize(height);

    switch (orientation) {
      case 'N': // Normal - no rotation
        return { x: canvasX, y: canvasY };

      case 'R': // Rotated 90° clockwise
        this.ctx.translate(canvasX + canvasHeight, canvasY);
        this.ctx.rotate(Math.PI / 2);
        return { x: 0, y: 0 };

      case 'I': // Inverted 180°
        this.ctx.translate(canvasX + canvasWidth, canvasY + canvasHeight);
        this.ctx.rotate(Math.PI);
        return { x: 0, y: 0 };

      case 'B': // Bottom-up 270° (or -90°)
        this.ctx.translate(canvasX, canvasY + canvasWidth);
        this.ctx.rotate(-Math.PI / 2);
        return { x: 0, y: 0 };

      default:
        return { x: canvasX, y: canvasY };
    }
  }
}
