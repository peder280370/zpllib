import { ZplElement, ZplElementType } from '../core/types.js';
import { RenderContext } from './render-context.js';

/**
 * Base interface for element drawers
 */
export interface ElementDrawer<T extends ZplElement = ZplElement> {
  /** The element type this drawer handles */
  readonly elementType: ZplElementType;

  /**
   * Draw the element onto the canvas
   */
  draw(element: T, context: RenderContext): Promise<void>;
}

/**
 * Registry for element drawers
 */
export class DrawerRegistry {
  private drawers: Map<ZplElementType, ElementDrawer> = new Map();

  /**
   * Register a drawer for an element type
   */
  register<T extends ZplElement>(drawer: ElementDrawer<T>): void {
    this.drawers.set(drawer.elementType, drawer as ElementDrawer);
  }

  /**
   * Get the drawer for an element type
   */
  get(elementType: ZplElementType): ElementDrawer | undefined {
    return this.drawers.get(elementType);
  }

  /**
   * Check if a drawer is registered for an element type
   */
  has(elementType: ZplElementType): boolean {
    return this.drawers.has(elementType);
  }

  /**
   * Register multiple drawers at once
   */
  registerAll(drawers: ElementDrawer[]): void {
    for (const drawer of drawers) {
      this.register(drawer);
    }
  }
}
