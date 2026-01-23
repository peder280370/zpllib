import { Token } from '../../core/types.js';
import { ParserContext } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';
import { parseNumericParam } from '../tokenizer.js';

/**
 * Analyzer for ^XG (Recall Graphic) command
 * Recalls a stored graphic for printing
 *
 * Format: ^XGd:o.x,mx,my
 * - d: Device letter (R, E, B, A, default R for RAM)
 * - o: Image name
 * - x: Extension (always .GRF)
 * - mx: Magnification factor for x-axis (1-10, default 1)
 * - my: Magnification factor for y-axis (1-10, default 1)
 *
 * Example: ^XGR:SAMPLE.GRF,1,1
 */
export class RecallGraphicAnalyzer extends BaseAnalyzer {
  readonly command = 'XG';

  analyze(token: Token, context: ParserContext): void {
    const rawParams = token.parameters;

    // Parse the graphic name and magnification
    const parts = this.parseRecallSpec(rawParams);

    if (!parts) {
      context.addWarning('Invalid ^XG format', 'XG', token.position);
      return;
    }

    const { name, magnificationX, magnificationY } = parts;

    // Look up the stored graphic
    const storedGraphic = context.storedGraphics.get(name.toUpperCase());

    if (!storedGraphic) {
      context.addWarning(`Graphic not found: ${name}`, 'XG', token.position);
      // Still create an element for rendering purposes (will show placeholder)
    }

    // Create the graphic field element
    context.addElement({
      type: 'graphic-field',
      position: context.getAbsolutePosition(),
      graphicName: name.toUpperCase(),
      magnificationX,
      magnificationY,
    });
  }

  private parseRecallSpec(params: string): {
    name: string;
    magnificationX: number;
    magnificationY: number;
  } | null {
    params = params.trim();

    // Split by comma
    const parts = params.split(',');
    if (parts.length === 0) {
      return null;
    }

    // Parse the name
    let name = parts[0].trim();
    if (name.includes(':')) {
      // Remove device letter prefix
      name = name.split(':').pop() || name;
    }
    // Remove .GRF extension for the key
    name = name.replace(/\.GRF$/i, '');

    // Parse magnification factors
    const magnificationX = Math.min(
      Math.max(parseNumericParam(parts, 1, 1), 1),
      10
    );
    const magnificationY = Math.min(
      Math.max(parseNumericParam(parts, 2, 1), 1),
      10
    );

    return {
      name,
      magnificationX,
      magnificationY,
    };
  }
}
