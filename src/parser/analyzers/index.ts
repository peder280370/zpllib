export { BaseAnalyzer } from './base-analyzer.js';
export { LabelStartAnalyzer, LabelEndAnalyzer } from './label-start.js';
export { FieldOriginAnalyzer } from './field-origin.js';
export { FieldSeparatorAnalyzer } from './field-separator.js';
export { FieldDataAnalyzer } from './field-data.js';
export { FontAnalyzer, ChangeDefaultFontAnalyzer, FieldOrientationAnalyzer } from './font.js';
export { GraphicBoxAnalyzer } from './graphic-box.js';
export { GraphicCircleAnalyzer } from './graphic-circle.js';
export { GraphicEllipseAnalyzer } from './graphic-ellipse.js';
export { GraphicDiagonalLineAnalyzer } from './graphic-diagonal-line.js';
export { Barcode128Analyzer } from './barcode-128.js';
export { Barcode39Analyzer } from './barcode-39.js';
export { BarcodeQRAnalyzer } from './barcode-qr.js';
export { BarcodeDataMatrixAnalyzer } from './barcode-datamatrix.js';
export { BarcodeAztecAnalyzer } from './barcode-aztec.js';
export { BarcodePDF417Analyzer } from './barcode-pdf417.js';
export { BarcodeDefaultsAnalyzer } from './barcode-defaults.js';
export { LabelHomeAnalyzer } from './label-home.js';
export { FieldBlockAnalyzer } from './field-block.js';
export { FieldReverseAnalyzer } from './field-reverse.js';
export { DownloadGraphicsAnalyzer } from './download-graphics.js';
export { RecallGraphicAnalyzer } from './recall-graphic.js';
export { CommentAnalyzer } from './comment.js';

import { CommandAnalyzer } from '../command-registry.js';
import { LabelStartAnalyzer, LabelEndAnalyzer } from './label-start.js';
import { FieldOriginAnalyzer } from './field-origin.js';
import { FieldSeparatorAnalyzer } from './field-separator.js';
import { FieldDataAnalyzer } from './field-data.js';
import { FontAnalyzer, ChangeDefaultFontAnalyzer, FieldOrientationAnalyzer } from './font.js';
import { GraphicBoxAnalyzer } from './graphic-box.js';
import { GraphicCircleAnalyzer } from './graphic-circle.js';
import { GraphicEllipseAnalyzer } from './graphic-ellipse.js';
import { GraphicDiagonalLineAnalyzer } from './graphic-diagonal-line.js';
import { Barcode128Analyzer } from './barcode-128.js';
import { Barcode39Analyzer } from './barcode-39.js';
import { BarcodeQRAnalyzer } from './barcode-qr.js';
import { BarcodeDataMatrixAnalyzer } from './barcode-datamatrix.js';
import { BarcodeAztecAnalyzer } from './barcode-aztec.js';
import { BarcodePDF417Analyzer } from './barcode-pdf417.js';
import { BarcodeDefaultsAnalyzer } from './barcode-defaults.js';
import { LabelHomeAnalyzer } from './label-home.js';
import { FieldBlockAnalyzer } from './field-block.js';
import { FieldReverseAnalyzer } from './field-reverse.js';
import { DownloadGraphicsAnalyzer } from './download-graphics.js';
import { RecallGraphicAnalyzer } from './recall-graphic.js';
import { CommentAnalyzer } from './comment.js';

/**
 * Get all built-in command analyzers
 */
export function getBuiltinAnalyzers(): CommandAnalyzer[] {
  return [
    // Label commands
    new LabelStartAnalyzer(),
    new LabelEndAnalyzer(),
    new LabelHomeAnalyzer(),

    // Field commands
    new FieldOriginAnalyzer(),
    new FieldSeparatorAnalyzer(),
    new FieldDataAnalyzer(),
    new FieldBlockAnalyzer(),
    new FieldReverseAnalyzer(),
    new FieldOrientationAnalyzer(),

    // Font commands
    new FontAnalyzer(),
    new ChangeDefaultFontAnalyzer(),

    // Graphic commands
    new GraphicBoxAnalyzer(),
    new GraphicCircleAnalyzer(),
    new GraphicEllipseAnalyzer(),
    new GraphicDiagonalLineAnalyzer(),
    new DownloadGraphicsAnalyzer(),
    new RecallGraphicAnalyzer(),

    // Barcode commands
    new BarcodeDefaultsAnalyzer(),
    new Barcode128Analyzer(),
    new Barcode39Analyzer(),
    new BarcodeQRAnalyzer(),
    new BarcodeDataMatrixAnalyzer(),
    new BarcodeAztecAnalyzer(),
    new BarcodePDF417Analyzer(),

    // Utility commands
    new CommentAnalyzer(),
  ];
}
