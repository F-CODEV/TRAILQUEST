import type { LoggerService } from '@nestjs/common';
import { getRequestId } from '../http/request-context.js';
import { describeError, pickFields, stackFrames } from './log-entry.js';
import { scrub } from './scrub.js';

type Level = 'log' | 'warn' | 'error' | 'fatal';
type Write = (line: string, level: Level) => void;

const writeToStandardStreams: Write = (line, level) => {
  const stream =
    level === 'error' || level === 'fatal' ? process.stderr : process.stdout;
  stream.write(line);
};

/**
 * Writes one JSON object per line. Objects contribute only their allowed
 * fields and errors never their message: see `log-entry.ts`.
 *
 * Debug and verbose are left out on purpose, so Nest drops those calls.
 */
export class JsonLogger implements LoggerService {
  constructor(private readonly write: Write = writeToStandardStreams) {}

  log(message: unknown, ...params: unknown[]): void {
    this.print('log', message, params);
  }

  warn(message: unknown, ...params: unknown[]): void {
    this.print('warn', message, params);
  }

  error(message: unknown, ...params: unknown[]): void {
    this.print('error', message, params);
  }

  fatal(message: unknown, ...params: unknown[]): void {
    this.print('fatal', message, params);
  }

  private print(level: Level, message: unknown, params: unknown[]): void {
    // Nest passes the context as the last parameter.
    const last = params.at(-1);
    const context = typeof last === 'string' ? last : undefined;
    const rest = context === undefined ? params : params.slice(0, -1);

    const entry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
    };
    const requestId = getRequestId();
    if (requestId !== undefined) entry['requestId'] = requestId;
    if (context !== undefined) entry['context'] = scrub(context);

    for (const value of [message, ...rest]) {
      if (value instanceof Error) {
        entry['error'] = describeError(value);
      } else if (typeof value === 'object') {
        Object.assign(entry, pickFields(value));
      }
    }

    if (typeof message === 'string' || typeof message === 'number') {
      entry['message'] = scrub(String(message));
    }

    // `Logger.error(message, stack)`: the stack arrives as text.
    for (const value of rest) {
      if (typeof value !== 'string') continue;
      const stack = stackFrames(value);
      if (stack.length > 0) entry['error'] = { stack };
    }

    this.write(`${JSON.stringify(entry)}\n`, level);
  }
}
