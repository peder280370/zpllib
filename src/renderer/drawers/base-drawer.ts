import { ZplElement, ZplElementType } from '../../core/types.js';
import { ElementDrawer } from '../drawer-registry.js';
import { RenderContext } from '../render-context.js';

/**
 * Base class for element drawers
 * Provides common functionality for rendering elements
 */
export abstract class BaseDrawer<T extends ZplElement> implements ElementDrawer<T> {
  abstract readonly elementType: ZplElementType;

  abstract draw(element: T, context: RenderContext): Promise<void>;
}
