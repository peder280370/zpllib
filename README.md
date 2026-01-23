# zpllib

A TypeScript library for parsing ZPL II (Zebra Programming Language) into strongly-typed models and rendering labels to HTML Canvas.

## Features

- **Parse ZPL II** commands into typed element models
- **Render to Canvas** in browser or Node.js (with node-canvas)
- **Comprehensive barcode support** via bwip-js (Code 128, Code 39, QR, DataMatrix, Aztec, PDF417)
- **Graphics primitives** (boxes, circles, ellipses, diagonal lines)
- **Text rendering** with font scaling and text blocks with wrapping
- **Download/recall graphics** support (~DG/^XG)
- **Extensible architecture** with command analyzers and element drawers
- **TypeScript-first** with full type definitions
- **Dual output** ESM and CommonJS builds

## Installation

```bash
npm install zpllib
```

## Quick Start

```typescript
import { renderZpl } from 'zpllib';

const canvas = document.getElementById('label') as HTMLCanvasElement;

const zpl = `
  ^XA
  ^FO50,50^A0N,40,40^FDHello World^FS
  ^FO50,120^BCN,80,Y,N,N^FD1234567890^FS
  ^XZ
`;

await renderZpl(zpl, canvas);
```

## Usage

### Simple One-Shot Rendering

```typescript
import { renderZpl } from 'zpllib';

await renderZpl(zplString, canvas, {
  dpi: 203,
  scale: 1,
  backgroundColor: 'white',
  foregroundColor: 'black',
});
```

### Full Control with Parser and Render Engine

```typescript
import { ZplParser, ZplRenderEngine } from 'zpllib';

// Create parser with options
const parser = new ZplParser({
  strictMode: false,        // Don't throw on unknown commands
  defaultLabelWidth: 812,   // 4" at 203 DPI
  defaultLabelHeight: 1218, // 6" at 203 DPI
});

// Parse ZPL
const { labels, warnings } = parser.parse(zplString);

// Check for parse warnings
warnings.forEach(w => console.warn(`${w.command}: ${w.message}`));

// Create render engine
const engine = new ZplRenderEngine();

// Render first label
await engine.render(labels[0], canvas, { dpi: 203 });
```

### Node.js with node-canvas

```typescript
import { createCanvas } from 'canvas';
import { renderZpl } from 'zpllib';
import * as fs from 'fs';

const canvas = createCanvas(812, 1218);

await renderZpl(zplString, canvas as any);

// Save as PNG
const buffer = canvas.toBuffer('image/png');
fs.writeFileSync('label.png', buffer);
```

### Browser HTML Example

```html
<!DOCTYPE html>
<html>
<head>
  <title>zpllib Demo</title>
</head>
<body>
  <canvas id="label" width="812" height="1218"></canvas>

  <script type="module">
    import { renderZpl } from 'zpllib';

    const canvas = document.getElementById('label');
    const zpl = '^XA^FO50,50^A0N,40,40^FDHello!^FS^XZ';

    renderZpl(zpl, canvas).then(() => {
      console.log('Label rendered!');
    });
  </script>
</body>
</html>
```

## Supported ZPL Commands

### Label Commands
| Command | Description |
|---------|-------------|
| `^XA` | Start label format |
| `^XZ` | End label format |
| `^LH` | Label home position |

### Field Commands
| Command | Description |
|---------|-------------|
| `^FO` | Field origin (positioning) |
| `^FS` | Field separator |
| `^FD` | Field data |
| `^FB` | Field block (text wrapping) |
| `^FR` | Field reverse print |
| `^FW` | Field orientation |

### Font Commands
| Command | Description |
|---------|-------------|
| `^A` | Scalable/bitmap font |
| `^CF` | Change default font |

### Graphic Commands
| Command | Description |
|---------|-------------|
| `^GB` | Graphic box |
| `^GC` | Graphic circle |
| `^GE` | Graphic ellipse |
| `^GD` | Graphic diagonal line |
| `~DG` | Download graphics |
| `^XG` | Recall graphic |

### Barcode Commands
| Command | Description |
|---------|-------------|
| `^BC` | Code 128 barcode |
| `^B3` | Code 39 barcode |
| `^BQ` | QR code |
| `^BX` | DataMatrix |
| `^BO` | Aztec code |
| `^B7` | PDF417 |
| `^BY` | Barcode field defaults |

### Utility Commands
| Command | Description |
|---------|-------------|
| `^FX` | Comment (non-printing) |

## API Reference

### `renderZpl(zpl, canvas, options?)`

One-shot function to parse and render ZPL to a canvas.

```typescript
async function renderZpl(
  zpl: string,
  canvas: CanvasLike,
  options?: RenderOptions
): Promise<void>
```

### `ZplParser`

Parser for converting ZPL strings to element models.

```typescript
class ZplParser {
  constructor(options?: ParseOptions);
  parse(zpl: string): ParseResult;
  registerAnalyzer(analyzer: CommandAnalyzer): void;
}

interface ParseOptions {
  strictMode?: boolean;        // Throw on unknown commands (default: false)
  defaultLabelWidth?: number;  // Label width in dots (default: 812)
  defaultLabelHeight?: number; // Label height in dots (default: 1218)
}

interface ParseResult {
  labels: ZplLabel[];
  warnings: ParseWarning[];
}
```

### `ZplRenderEngine`

Renderer for drawing parsed labels to canvas.

```typescript
class ZplRenderEngine {
  constructor();
  render(label: ZplLabel, canvas: CanvasLike, options?: RenderOptions): Promise<void>;
  registerDrawer(drawer: ElementDrawer): void;
}

interface RenderOptions {
  dpi?: number;             // Printer DPI (default: 203)
  scale?: number;           // Scale factor (default: 1)
  backgroundColor?: string; // Background color (default: 'white')
  foregroundColor?: string; // Foreground color (default: 'black')
}
```

### Element Types

All parsed elements are strongly typed with discriminated unions:

```typescript
type ZplElement =
  | TextFieldElement
  | TextBlockElement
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
  | GraphicFieldElement;
```

## Architecture

```
ZPL String
    ↓
Tokenizer (^/~ commands → tokens)
    ↓
Parser + Command Analyzers (tokens → element models)
    ↓
ZplLabel { elements: ZplElement[] }
    ↓
RenderEngine + Element Drawers
    ↓
HTML Canvas
```

### Extending

Register custom command analyzers:

```typescript
import { ZplParser, BaseAnalyzer } from 'zpllib';

class MyCustomAnalyzer extends BaseAnalyzer {
  readonly command = 'MY';

  analyze(token, context) {
    // Parse custom command
  }
}

const parser = new ZplParser();
parser.registerAnalyzer(new MyCustomAnalyzer());
```

Register custom element drawers:

```typescript
import { ZplRenderEngine, BaseDrawer } from 'zpllib';

class MyCustomDrawer extends BaseDrawer<MyElement> {
  readonly elementType = 'my-element';

  async draw(element, context) {
    // Render custom element
  }
}

const engine = new ZplRenderEngine();
engine.registerDrawer(new MyCustomDrawer());
```

## Development

### Build

```bash
npm install
npm run build
```

### Test

```bash
npm test
```

### Type Check

```bash
npm run typecheck
```

### Interactive Browser Testing

A `test.html` file is included for testing the library interactively in a browser:

```bash
npm run build      # Build the library first
npx serve .        # Start a local server
```

Then open `http://localhost:3000/test.html` in your browser. The page provides a textarea for entering ZPL code and a canvas for previewing the rendered label.

### Project Structure

```
zpllib/
├── src/
│   ├── index.ts                 # Public API
│   ├── core/                    # Types, errors, constants
│   │   ├── types.ts
│   │   └── errors.ts
│   ├── parser/                  # ZPL parsing system
│   │   ├── tokenizer.ts
│   │   ├── parser.ts
│   │   ├── parser-context.ts
│   │   ├── command-registry.ts
│   │   └── analyzers/           # One per ZPL command
│   ├── renderer/                # Canvas rendering
│   │   ├── render-context.ts
│   │   ├── render-engine.ts
│   │   ├── drawer-registry.ts
│   │   └── drawers/             # One per element type
│   └── fonts/                   # Font handling
├── tests/
├── examples/
└── dist/                        # Built output
```

## Inspiration & References

This library was inspired by and references the following projects:

- **[BinaryKits.Zpl](https://github.com/BinaryKits/BinaryKits.Zpl)** - .NET ZPL library with excellent architecture patterns (command analyzers, element drawers)
- **[bwip-js](https://github.com/metafloor/bwip-js)** - JavaScript barcode generator used for all barcode rendering
- **[Labelary](http://labelary.com/)** - Online ZPL viewer for testing and validation
- **[ZPL Programming Guide](https://www.zebra.com/content/dam/zebra/manuals/printers/common/programming/zpl-zbi2-pm-en.pdf)** - Official Zebra ZPL II documentation

## Browser Compatibility

Works in all modern browsers with Canvas 2D support:
- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## Node.js Compatibility

Requires Node.js 16+ with one of:
- [node-canvas](https://github.com/Automattic/node-canvas)
- [skia-canvas](https://github.com/nickmccurdy/skia-canvas)

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
