/**
 * Example usage of zpllib - ZPL II TypeScript Library
 *
 * This file demonstrates how to parse ZPL commands and render labels to canvas.
 */

import {
  ZplParser,
  ZplRenderEngine,
  renderZpl,
  type ZplLabel,
  type RenderOptions,
  type ParseOptions,
} from '../src/index.js';

// =============================================================================
// Example 1: Simple one-shot rendering
// =============================================================================

async function simpleExample(canvas: HTMLCanvasElement) {
  const zpl = `
    ^XA
    ^FO50,50^A0N,40,40^FDHello World^FS
    ^FO50,120^GB300,3,3^FS
    ^FO50,150^A0N,30,30^FDzpllib Demo^FS
    ^XZ
  `;

  // Render directly to canvas with default options
  await renderZpl(zpl, canvas);
}

// =============================================================================
// Example 2: Full control with parser and render engine
// =============================================================================

async function advancedExample(canvas: HTMLCanvasElement) {
  // Create parser with custom options
  const parseOptions: ParseOptions = {
    strictMode: false, // Don't throw on unknown commands
    defaultLabelWidth: 812, // 4 inches at 203 DPI
    defaultLabelHeight: 1218, // 6 inches at 203 DPI
  };

  const parser = new ZplParser(parseOptions);

  // Sample ZPL with various elements
  const zpl = `
    ^XA
    ^LH10,10

    ^FO50,30^A0N,50,50^FDShipping Label^FS

    ^FO50,100^GB700,3,3^FS

    ^FO50,130^A0N,30,30^FDFrom: Acme Corp^FS
    ^FO50,170^A0N,25,25^FD123 Main Street^FS
    ^FO50,200^A0N,25,25^FDNew York, NY 10001^FS

    ^FO50,260^A0N,30,30^FDTo: John Smith^FS
    ^FO50,300^A0N,25,25^FD456 Oak Avenue^FS
    ^FO50,330^A0N,25,25^FDLos Angeles, CA 90001^FS

    ^FO50,400^GB700,3,3^FS

    ^FO100,450^BCN,80,Y,N,N^FD1234567890^FS

    ^FO550,130^BQN,2,5^FDMM,AShip123456^FS

    ^XZ
  `;

  // Parse the ZPL
  const result = parser.parse(zpl);

  // Check for warnings
  if (result.warnings.length > 0) {
    console.log('Parse warnings:');
    result.warnings.forEach((w) => {
      console.log(`  - ${w.message} (command: ${w.command})`);
    });
  }

  // Log parsed elements
  console.log(`Parsed ${result.labels.length} label(s)`);
  result.labels.forEach((label, i) => {
    console.log(`Label ${i + 1}: ${label.elements.length} elements`);
    label.elements.forEach((el) => {
      console.log(`  - ${el.type} at (${el.position.x}, ${el.position.y})`);
    });
  });

  // Create render engine with custom options
  const renderOptions: RenderOptions = {
    dpi: 203,
    scale: 1,
    backgroundColor: 'white',
    foregroundColor: 'black',
  };

  const engine = new ZplRenderEngine();

  // Render the first label
  if (result.labels.length > 0) {
    await engine.render(result.labels[0], canvas, renderOptions);
  }
}

// =============================================================================
// Example 3: Multiple labels
// =============================================================================

async function multiLabelExample(canvases: HTMLCanvasElement[]) {
  const parser = new ZplParser();
  const engine = new ZplRenderEngine();

  // ZPL with multiple labels
  const zpl = `
    ^XA
    ^FO50,50^A0N,40,40^FDLabel 1^FS
    ^FO50,100^GC80,3,B^FS
    ^XZ
    ^XA
    ^FO50,50^A0N,40,40^FDLabel 2^FS
    ^FO50,100^GB150,100,3,B,5^FS
    ^XZ
    ^XA
    ^FO50,50^A0N,40,40^FDLabel 3^FS
    ^FO50,100^GE200,100,3,B^FS
    ^XZ
  `;

  const result = parser.parse(zpl);

  // Render each label to its own canvas
  for (let i = 0; i < result.labels.length && i < canvases.length; i++) {
    await engine.render(result.labels[i], canvases[i]);
  }
}

// =============================================================================
// Example 4: All supported barcode types
// =============================================================================

async function barcodeExample(canvas: HTMLCanvasElement) {
  const zpl = `
    ^XA

    ^FO50,30^A0N,25,25^FDCode 128:^FS
    ^FO50,60^BCN,60,Y,N,N^FD12345678^FS

    ^FO50,180^A0N,25,25^FDCode 39:^FS
    ^FO50,210^B3N,N,60,Y,N^FDABC123^FS

    ^FO50,330^A0N,25,25^FDQR Code:^FS
    ^FO50,360^BQN,2,4^FDMM,Ahttps://example.com^FS

    ^FO300,330^A0N,25,25^FDDataMatrix:^FS
    ^FO300,360^BXN,4^FDDM12345^FS

    ^FO500,330^A0N,25,25^FDAztec:^FS
    ^FO500,360^BON,4^FDAztec123^FS

    ^FO50,520^A0N,25,25^FDPDF417:^FS
    ^FO50,550^B7N,4,2^FDThis is PDF417 data^FS

    ^XZ
  `;

  await renderZpl(zpl, canvas);
}

// =============================================================================
// Example 5: Graphics and shapes
// =============================================================================

async function graphicsExample(canvas: HTMLCanvasElement) {
  const zpl = `
    ^XA

    ^FO50,50^A0N,30,30^FDGraphic Elements^FS

    ^FO50,100^GB200,100,3,B,0^FS
    ^FO70,110^A0N,20,20^FDRectangle^FS

    ^FO300,100^GB100,100,3,B,8^FS
    ^FO310,140^A0N,20,20^FDRounded^FS

    ^FO450,100^GC100,3,B^FS
    ^FO470,140^A0N,20,20^FDCircle^FS

    ^FO600,100^GE120,80,3,B^FS
    ^FO630,130^A0N,20,20^FDEllipse^FS

    ^FO50,250^GD200,100,3,B,R^FS
    ^FO300,250^GD200,100,3,B,L^FS
    ^FO260,260^A0N,20,20^FDDiagonal Lines^FS

    ^FO50,400^GB700,150,150,B,0^FS
    ^FO320,460^FR^A0N,30,30^FDReverse Print^FS

    ^XZ
  `;

  await renderZpl(zpl, canvas);
}

// =============================================================================
// Example 6: Text blocks with wrapping
// =============================================================================

async function textBlockExample(canvas: HTMLCanvasElement) {
  const zpl = `
    ^XA

    ^FO50,50^A0N,30,30^FDText Block Examples^FS
    ^FO50,90^GB700,3,3^FS

    ^FO50,120^A0N,25,25
    ^FB300,5,0,L,0
    ^FDThis is left-justified text that will wrap to multiple lines when it exceeds the specified width.^FS

    ^FO400,120^A0N,25,25
    ^FB300,5,0,C,0
    ^FDThis is center-justified text that will wrap to multiple lines.^FS

    ^FO50,320^A0N,25,25
    ^FB300,5,0,R,0
    ^FDThis is right-justified text that will wrap to multiple lines.^FS

    ^FO400,320^A0N,25,25
    ^FB300,5,0,J,0
    ^FDThis is fully justified text that will wrap and stretch to fill the width.^FS

    ^XZ
  `;

  await renderZpl(zpl, canvas);
}

// =============================================================================
// Example 7: Download and recall graphics
// =============================================================================

async function downloadGraphicsExample(canvas: HTMLCanvasElement) {
  // Create a simple 8x8 checkerboard pattern
  // Each row is 1 byte (8 pixels), 8 rows total
  // AA = 10101010, 55 = 01010101 (alternating pattern)
  const zpl = `
    ^XA

    ~DGR:CHECK.GRF,8,1,AA55AA55AA55AA55

    ^FO50,50^A0N,30,30^FDDownloaded Graphic:^FS

    ^FO50,100^XGR:CHECK.GRF,5,5^FS
    ^FO150,100^XGR:CHECK.GRF,10,10^FS
    ^FO350,100^XGR:CHECK.GRF,3,3^FS

    ^XZ
  `;

  await renderZpl(zpl, canvas);
}

// =============================================================================
// Example 8: Node.js usage (with node-canvas or skia-canvas)
// =============================================================================

/*
// For Node.js, install node-canvas: npm install canvas
// Then use it like this:

import { createCanvas } from 'canvas';
import { renderZpl } from 'zpllib';
import * as fs from 'fs';

async function nodeExample() {
  const canvas = createCanvas(812, 1218);

  const zpl = `
    ^XA
    ^FO50,50^A0N,40,40^FDNode.js Rendering^FS
    ^FO50,120^BCN,80,Y,N,N^FD987654321^FS
    ^XZ
  `;

  await renderZpl(zpl, canvas as any);

  // Save as PNG
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync('label.png', buffer);
}
*/

// =============================================================================
// Browser usage example (HTML)
// =============================================================================

/*
<!DOCTYPE html>
<html>
<head>
  <title>zpllib Demo</title>
</head>
<body>
  <canvas id="label" width="812" height="1218"></canvas>

  <script type="module">
    import { renderZpl } from './dist/index.js';

    const canvas = document.getElementById('label');
    const zpl = '^XA^FO50,50^A0N,40,40^FDHello Browser!^FS^XZ';

    renderZpl(zpl, canvas).then(() => {
      console.log('Label rendered!');
    });
  </script>
</body>
</html>
*/

// Export examples for use
export {
  simpleExample,
  advancedExample,
  multiLabelExample,
  barcodeExample,
  graphicsExample,
  textBlockExample,
  downloadGraphicsExample,
};
