# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

zpllib is a TypeScript library for parsing ZPL II (Zebra Programming Language) into strongly-typed models and rendering labels to HTML Canvas. It uses bwip-js for barcode generation.

## Commands

```bash
npm run build        # Build ESM and CJS outputs to dist/
npm run test         # Run all tests with vitest
npm run test:watch   # Run tests in watch mode
npm run typecheck    # TypeScript type checking
npm run lint         # ESLint on src/
```

Run a single test file:
```bash
npx vitest run tests/parser.test.ts
```

Run tests matching a pattern:
```bash
npx vitest run -t "should parse a QR code"
```

## Architecture

The library follows a pipeline architecture:

```
ZPL String → Tokenizer → Parser + Analyzers → ZplLabel → RenderEngine + Drawers → Canvas
```

### Key Patterns

**Command Analyzers** (`src/parser/analyzers/`): One class per ZPL command. Each analyzer implements `CommandAnalyzer` interface with a `command` property (e.g., "FO", "BC") and an `analyze(token, context)` method. Analyzers are registered in `getBuiltinAnalyzers()` in `analyzers/index.ts`.

**Element Drawers** (`src/renderer/drawers/`): One class per element type. Each drawer extends `BaseDrawer<T>` with an `elementType` property matching the discriminated union type and a `draw(element, context)` method. Drawers are registered in `getBuiltinDrawers()` in `drawers/index.ts`.

**Parser Context** (`src/parser/parser-context.ts`): Maintains state across commands during parsing - current position, font settings, pending barcode config, stored graphics, etc. Commands modify context; `^FS` finalizes elements.

**Render Context** (`src/renderer/render-context.ts`): Wraps canvas context with coordinate transformation (dots to pixels), DPI scaling, and orientation handling.

### Data Flow

1. `ZplTokenizer` splits ZPL into tokens (command prefix, name, parameters)
2. `ZplParser` routes tokens to registered `CommandAnalyzer` instances
3. Analyzers update `ParserContext` state or create elements
4. `^FS` (FieldSeparatorAnalyzer) finalizes pending elements into `ZplLabel.elements`
5. `ZplRenderEngine` iterates elements, dispatching to registered `ElementDrawer` instances
6. Drawers render to canvas via `RenderContext`

### Type System

Elements use discriminated unions (`src/core/types.ts`):
```typescript
type ZplElement = TextFieldElement | GraphicBoxElement | Barcode128Element | ...
```

Each element has a `type` literal property for exhaustive type checking.

### Adding New Commands

1. Create analyzer in `src/parser/analyzers/` extending `BaseAnalyzer`
2. Add element type to `ZplElement` union in `src/core/types.ts`
3. Register analyzer in `getBuiltinAnalyzers()`
4. Create drawer in `src/renderer/drawers/` extending `BaseDrawer`
5. Register drawer in `getBuiltinDrawers()`
6. If barcode: update `field-separator.ts` switch statement

## Git Commit Guidelines

When creating commits:
- Follow conventional commit format
- Do not include AI attribution in commit messages