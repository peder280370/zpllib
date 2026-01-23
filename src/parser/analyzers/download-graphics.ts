import { Token } from '../../core/types.js';
import { ParserContext, StoredGraphic } from '../parser-context.js';
import { BaseAnalyzer } from './base-analyzer.js';

/**
 * Analyzer for ~DG (Download Graphics) command
 * Downloads a graphic image and stores it for later recall with ^XG
 *
 * Format: ~DGd:o.x,t,w,data
 * - d: Device letter (R, E, B, A, default R for RAM)
 * - o: Image name
 * - x: Extension (always .GRF)
 * - t: Total number of bytes in graphic
 * - w: Number of bytes per row
 * - data: ASCII hex representation of the graphic
 *
 * Example: ~DGR:SAMPLE.GRF,00800,010,...hex data...
 */
export class DownloadGraphicsAnalyzer extends BaseAnalyzer {
  readonly command = 'DG';

  analyze(token: Token, context: ParserContext): void {
    const rawParams = token.parameters;

    // Parse the graphic specification
    // Format: d:o.x,t,w,data or just name,t,w,data
    const parts = this.parseGraphicSpec(rawParams);

    if (!parts) {
      context.addWarning('Invalid ~DG format', 'DG', token.position);
      return;
    }

    const { name, totalBytes, bytesPerRow, data } = parts;

    // Calculate dimensions from total bytes and bytes per row
    // Each byte represents 8 horizontal pixels
    const width = bytesPerRow * 8;
    const height = bytesPerRow > 0 ? Math.floor(totalBytes / bytesPerRow) : 0;

    const graphic: StoredGraphic = {
      name,
      width,
      height,
      bytesPerRow,
      data,
    };

    // Store the graphic (using the full name as key)
    context.storedGraphics.set(name.toUpperCase(), graphic);
  }

  private parseGraphicSpec(params: string): {
    name: string;
    totalBytes: number;
    bytesPerRow: number;
    data: string;
  } | null {
    // Remove any leading/trailing whitespace
    params = params.trim();

    // Split by comma to get parts
    const firstCommaIdx = params.indexOf(',');
    if (firstCommaIdx === -1) {
      return null;
    }

    const namePart = params.slice(0, firstCommaIdx);
    const rest = params.slice(firstCommaIdx + 1);

    // Parse the name (can be d:o.x or just o.x or just o)
    let name = namePart;
    if (name.includes(':')) {
      // Remove device letter prefix (R:, E:, B:, A:)
      name = name.split(':').pop() || name;
    }
    // Remove .GRF extension if present for the key
    name = name.replace(/\.GRF$/i, '');

    // Parse total bytes and bytes per row
    const secondCommaIdx = rest.indexOf(',');
    if (secondCommaIdx === -1) {
      return null;
    }

    const totalBytesStr = rest.slice(0, secondCommaIdx);
    const afterTotalBytes = rest.slice(secondCommaIdx + 1);

    const thirdCommaIdx = afterTotalBytes.indexOf(',');
    let bytesPerRowStr: string;
    let data: string;

    if (thirdCommaIdx === -1) {
      // No data provided
      bytesPerRowStr = afterTotalBytes;
      data = '';
    } else {
      bytesPerRowStr = afterTotalBytes.slice(0, thirdCommaIdx);
      data = afterTotalBytes.slice(thirdCommaIdx + 1);
    }

    const totalBytes = parseInt(totalBytesStr, 10);
    const bytesPerRow = parseInt(bytesPerRowStr, 10);

    if (isNaN(totalBytes) || isNaN(bytesPerRow)) {
      return null;
    }

    // Clean up the data - remove whitespace and newlines
    data = data.replace(/[\s\r\n]/g, '');

    return {
      name,
      totalBytes,
      bytesPerRow,
      data,
    };
  }
}
