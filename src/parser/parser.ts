import {
  Token,
  ZplLabel,
  ParseResult,
  ParseOptions,
  ParseWarning,
} from '../core/types.js';
import { ZplUnknownCommandError } from '../core/errors.js';
import { ZplTokenizer } from './tokenizer.js';
import { ParserContext } from './parser-context.js';
import { CommandRegistry, CommandAnalyzer } from './command-registry.js';
import { getBuiltinAnalyzers } from './analyzers/index.js';

/**
 * ZPL Parser - Parses ZPL strings into ZplLabel objects
 */
export class ZplParser {
  private tokenizer: ZplTokenizer;
  private registry: CommandRegistry;
  private options: Required<ParseOptions>;

  constructor(options: ParseOptions = {}) {
    this.tokenizer = new ZplTokenizer();
    this.registry = new CommandRegistry();
    this.options = {
      strictMode: options.strictMode ?? false,
      defaultLabelWidth: options.defaultLabelWidth ?? 812, // 4" at 203 DPI
      defaultLabelHeight: options.defaultLabelHeight ?? 1218, // 6" at 203 DPI
    };

    // Register built-in analyzers
    this.registry.registerAll(getBuiltinAnalyzers());
  }

  /**
   * Register a custom command analyzer
   */
  registerAnalyzer(analyzer: CommandAnalyzer): void {
    this.registry.register(analyzer);
  }

  /**
   * Parse a ZPL string into labels
   */
  parse(zpl: string): ParseResult {
    const tokens = this.tokenizer.tokenize(zpl);
    const labels: ZplLabel[] = [];
    const warnings: ParseWarning[] = [];

    let context = new ParserContext(
      this.options.defaultLabelWidth,
      this.options.defaultLabelHeight,
      this.options.strictMode
    );

    let inLabel = false;

    for (const token of tokens) {
      try {
        // Handle label start/end
        if (token.command === 'XA') {
          if (inLabel) {
            // Implicit label end - save current label
            labels.push(this.createLabel(context));
          }
          context.resetForNewLabel();
          inLabel = true;
          continue;
        }

        if (token.command === 'XZ') {
          if (inLabel) {
            labels.push(this.createLabel(context));
            inLabel = false;
            // Create a fresh context for the next label
            context = new ParserContext(
              this.options.defaultLabelWidth,
              this.options.defaultLabelHeight,
              this.options.strictMode
            );
          }
          continue;
        }

        // Process other commands only if inside a label
        if (!inLabel) {
          warnings.push({
            message: `Command ${token.command} outside of label (^XA...^XZ)`,
            command: token.command,
            position: token.position,
          });
          continue;
        }

        this.processToken(token, context, warnings);
      } catch (error) {
        if (error instanceof ZplUnknownCommandError && !this.options.strictMode) {
          warnings.push({
            message: error.message,
            command: error.command,
            position: error.position,
          });
        } else {
          throw error;
        }
      }
    }

    // Handle unclosed label
    if (inLabel && context.elements.length > 0) {
      warnings.push({
        message: 'Label not closed with ^XZ',
      });
      labels.push(this.createLabel(context));
    }

    // Collect warnings from context
    warnings.push(...context.warnings);

    return { labels, warnings };
  }

  /**
   * Process a single token
   */
  private processToken(
    token: Token,
    context: ParserContext,
    warnings: ParseWarning[]
  ): void {
    const analyzer = this.registry.get(token.command);

    if (!analyzer) {
      if (this.options.strictMode) {
        throw new ZplUnknownCommandError(token.command, token.position);
      } else {
        warnings.push({
          message: `Unknown command: ^${token.command}`,
          command: token.command,
          position: token.position,
        });
      }
      return;
    }

    analyzer.analyze(token, context);
  }

  /**
   * Create a ZplLabel from the current context
   */
  private createLabel(context: ParserContext): ZplLabel {
    return {
      width: context.labelWidth,
      height: context.labelHeight,
      elements: [...context.elements],
      labelHome: { ...context.labelHome },
      printQuantity: 1,
    };
  }
}
