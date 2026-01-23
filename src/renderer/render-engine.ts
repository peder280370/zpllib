import { ZplLabel, RenderOptions, CanvasLike } from '../core/types.js';
import { ZplDrawerNotFoundError } from '../core/errors.js';
import { RenderContext } from './render-context.js';
import { DrawerRegistry, ElementDrawer } from './drawer-registry.js';
import { getBuiltinDrawers } from './drawers/index.js';

/**
 * ZPL Render Engine - Renders ZplLabel objects to HTML Canvas
 */
export class ZplRenderEngine {
  private registry: DrawerRegistry;

  constructor() {
    this.registry = new DrawerRegistry();

    // Register built-in drawers
    this.registry.registerAll(getBuiltinDrawers());
  }

  /**
   * Register a custom element drawer
   */
  registerDrawer(drawer: ElementDrawer): void {
    this.registry.register(drawer);
  }

  /**
   * Render a label to a canvas
   */
  async render(
    label: ZplLabel,
    canvas: CanvasLike,
    options?: RenderOptions
  ): Promise<void> {
    const context = new RenderContext(canvas, label, options);

    // Clear the canvas
    context.clear();

    // Render each element
    for (const element of label.elements) {
      const drawer = this.registry.get(element.type);

      if (!drawer) {
        throw new ZplDrawerNotFoundError(element.type);
      }

      await drawer.draw(element, context);
    }
  }

  /**
   * Render multiple labels (useful for batch preview)
   */
  async renderAll(
    labels: ZplLabel[],
    canvases: CanvasLike[],
    options?: RenderOptions
  ): Promise<void> {
    if (labels.length !== canvases.length) {
      throw new Error('Number of labels must match number of canvases');
    }

    await Promise.all(
      labels.map((label, i) => this.render(label, canvases[i], options))
    );
  }
}
