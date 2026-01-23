import { Token, TokenType } from '../core/types.js';

/**
 * Tokenizer for ZPL II commands
 * Converts a ZPL string into a stream of tokens
 */
export class ZplTokenizer {
  private input: string = '';
  private position: number = 0;

  /**
   * Tokenize a ZPL string into an array of tokens
   */
  tokenize(input: string): Token[] {
    this.input = input;
    this.position = 0;
    const tokens: Token[] = [];

    while (this.position < this.input.length) {
      const char = this.input[this.position];

      if (char === '^' || char === '~') {
        const token = this.readCommand(char);
        if (token) {
          tokens.push(token);
        }
      } else {
        // Skip whitespace and other characters outside commands
        this.position++;
      }
    }

    return tokens;
  }

  /**
   * Read a command starting with ^ or ~
   */
  private readCommand(prefix: '^' | '~'): Token | null {
    const startPosition = this.position;
    this.position++; // Skip the prefix

    if (this.position >= this.input.length) {
      return null;
    }

    // Read the command name (1-2 uppercase letters)
    const command = this.readCommandName();
    if (!command) {
      return null;
    }

    // Read parameters until next command or end
    const parameters = this.readParameters();

    return {
      type: this.getTokenType(command),
      prefix,
      command,
      parameters,
      position: startPosition,
    };
  }

  /**
   * Read the command name
   * ZPL commands can be:
   * - 2 letters (e.g., FO, FD, GB, XA, XZ)
   * - 1 letter + 1 digit for barcode commands (e.g., B3 for Code 39, B7 for PDF417)
   * - 1 letter followed by parameters (e.g., ^A for font)
   */
  private readCommandName(): string {
    let command = '';

    // Read the first letter
    if (
      this.position < this.input.length &&
      /[A-Za-z]/.test(this.input[this.position])
    ) {
      command += this.input[this.position].toUpperCase();
      this.position++;
    }

    // Read the second character
    if (this.position < this.input.length) {
      const nextChar = this.input[this.position];

      // For 'B' commands (barcodes), second char can be letter or digit (B3, B7, BC, BQ, etc.)
      // For other commands, second char must be a letter
      if (command === 'B' && /[A-Za-z0-9]/.test(nextChar)) {
        command += nextChar.toUpperCase();
        this.position++;
      } else if (/[A-Za-z]/.test(nextChar)) {
        command += nextChar.toUpperCase();
        this.position++;
      }
    }

    return command;
  }

  /**
   * Read parameters until the next command
   */
  private readParameters(): string {
    let params = '';
    let inQuotes = false;

    while (this.position < this.input.length) {
      const char = this.input[this.position];

      // Handle quoted strings
      if (char === '"') {
        inQuotes = !inQuotes;
        params += char;
        this.position++;
        continue;
      }

      // If not in quotes, check for next command
      if (!inQuotes && (char === '^' || char === '~')) {
        break;
      }

      params += char;
      this.position++;
    }

    return params.trim();
  }

  /**
   * Determine token type based on command
   */
  private getTokenType(command: string): TokenType {
    if (command === 'XZ') {
      return 'end';
    }
    return 'command';
  }
}

/**
 * Parse parameter string into individual parameters
 * Parameters are comma-separated, but commas in quoted strings are ignored
 */
export function parseParameters(params: string): string[] {
  if (!params) {
    return [];
  }

  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < params.length; i++) {
    const char = params[i];

    if (char === '"') {
      inQuotes = !inQuotes;
      current += char;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  // Add the last parameter
  result.push(current.trim());

  return result;
}

/**
 * Parse a numeric parameter with a default value
 */
export function parseNumericParam(
  params: string[],
  index: number,
  defaultValue: number
): number {
  if (index >= params.length || params[index] === '') {
    return defaultValue;
  }
  const parsed = parseInt(params[index], 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Parse a string parameter with a default value
 */
export function parseStringParam(
  params: string[],
  index: number,
  defaultValue: string
): string {
  if (index >= params.length || params[index] === '') {
    return defaultValue;
  }
  // Remove surrounding quotes if present
  let value = params[index];
  if (value.startsWith('"') && value.endsWith('"')) {
    value = value.slice(1, -1);
  }
  return value;
}

/**
 * Parse an orientation parameter
 */
export function parseOrientationParam(
  params: string[],
  index: number,
  defaultValue: 'N' | 'R' | 'I' | 'B' = 'N'
): 'N' | 'R' | 'I' | 'B' {
  if (index >= params.length || params[index] === '') {
    return defaultValue;
  }
  const value = params[index].toUpperCase();
  if (value === 'N' || value === 'R' || value === 'I' || value === 'B') {
    return value;
  }
  return defaultValue;
}

/**
 * Parse a boolean Y/N parameter
 */
export function parseBooleanParam(
  params: string[],
  index: number,
  defaultValue: boolean
): boolean {
  if (index >= params.length || params[index] === '') {
    return defaultValue;
  }
  const value = params[index].toUpperCase();
  return value === 'Y';
}

/**
 * Parse a line color parameter
 */
export function parseLineColorParam(
  params: string[],
  index: number,
  defaultValue: 'B' | 'W' = 'B'
): 'B' | 'W' {
  if (index >= params.length || params[index] === '') {
    return defaultValue;
  }
  const value = params[index].toUpperCase();
  return value === 'W' ? 'W' : 'B';
}
