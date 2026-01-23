import { Token } from '../core/types.js';
import { ParserContext } from './parser-context.js';

/**
 * Base interface for command analyzers
 */
export interface CommandAnalyzer {
  /** The command this analyzer handles (e.g., 'FO', 'FD', 'GB') */
  readonly command: string;

  /**
   * Analyze a command and update the parser context
   */
  analyze(token: Token, context: ParserContext): void;
}

/**
 * Registry for command analyzers
 */
export class CommandRegistry {
  private analyzers: Map<string, CommandAnalyzer> = new Map();

  /**
   * Register an analyzer for a command
   */
  register(analyzer: CommandAnalyzer): void {
    this.analyzers.set(analyzer.command, analyzer);
  }

  /**
   * Get the analyzer for a command
   */
  get(command: string): CommandAnalyzer | undefined {
    return this.analyzers.get(command);
  }

  /**
   * Check if an analyzer is registered for a command
   */
  has(command: string): boolean {
    return this.analyzers.has(command);
  }

  /**
   * Get all registered command names
   */
  getCommands(): string[] {
    return Array.from(this.analyzers.keys());
  }

  /**
   * Register multiple analyzers at once
   */
  registerAll(analyzers: CommandAnalyzer[]): void {
    for (const analyzer of analyzers) {
      this.register(analyzer);
    }
  }
}
