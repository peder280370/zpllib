export { BaseDrawer } from './base-drawer.js';
export { GraphicBoxDrawer } from './graphic-box-drawer.js';
export { GraphicCircleDrawer } from './graphic-circle-drawer.js';
export { GraphicEllipseDrawer } from './graphic-ellipse-drawer.js';
export { GraphicDiagonalLineDrawer } from './graphic-diagonal-line-drawer.js';
export { TextFieldDrawer } from './text-field-drawer.js';
export { TextBlockDrawer } from './text-block-drawer.js';
export { Barcode128Drawer } from './barcode-128-drawer.js';
export { Barcode39Drawer } from './barcode-39-drawer.js';
export { BarcodeQRDrawer } from './barcode-qr-drawer.js';
export { BarcodeDataMatrixDrawer } from './barcode-datamatrix-drawer.js';
export { BarcodeAztecDrawer } from './barcode-aztec-drawer.js';
export { BarcodePDF417Drawer } from './barcode-pdf417-drawer.js';
export { GraphicFieldDrawer } from './graphic-field-drawer.js';

import { ElementDrawer } from '../drawer-registry.js';
import { GraphicBoxDrawer } from './graphic-box-drawer.js';
import { GraphicCircleDrawer } from './graphic-circle-drawer.js';
import { GraphicEllipseDrawer } from './graphic-ellipse-drawer.js';
import { GraphicDiagonalLineDrawer } from './graphic-diagonal-line-drawer.js';
import { TextFieldDrawer } from './text-field-drawer.js';
import { TextBlockDrawer } from './text-block-drawer.js';
import { Barcode128Drawer } from './barcode-128-drawer.js';
import { Barcode39Drawer } from './barcode-39-drawer.js';
import { BarcodeQRDrawer } from './barcode-qr-drawer.js';
import { BarcodeDataMatrixDrawer } from './barcode-datamatrix-drawer.js';
import { BarcodeAztecDrawer } from './barcode-aztec-drawer.js';
import { BarcodePDF417Drawer } from './barcode-pdf417-drawer.js';
import { GraphicFieldDrawer } from './graphic-field-drawer.js';

/**
 * Get all built-in element drawers
 */
export function getBuiltinDrawers(): ElementDrawer[] {
  return [
    new GraphicBoxDrawer(),
    new GraphicCircleDrawer(),
    new GraphicEllipseDrawer(),
    new GraphicDiagonalLineDrawer(),
    new TextFieldDrawer(),
    new TextBlockDrawer(),
    new Barcode128Drawer(),
    new Barcode39Drawer(),
    new BarcodeQRDrawer(),
    new BarcodeDataMatrixDrawer(),
    new BarcodeAztecDrawer(),
    new BarcodePDF417Drawer(),
    new GraphicFieldDrawer(),
  ];
}
