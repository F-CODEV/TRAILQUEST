import { z } from 'zod';
import { SafeError } from '../errors/safe-error.js';
import { scrub } from './scrub.js';

/**
 * The only fields a log line may carry besides its time, level, context and
 * message. A new one is added here, with the narrowest schema that fits.
 */
const allowedFields = {
  requestId: z.uuid(),
  method: z.string().regex(/^[A-Z]{3,7}$/),
  route: z.string().max(200).transform(scrub),
  statusCode: z.int().min(100).max(599),
  durationMs: z.number().nonnegative(),
  errorCode: z.string().regex(/^[A-Z0-9_]{2,64}$/),
  port: z.int().min(1).max(65535),
};

const fieldsSchema = z.record(z.string(), z.unknown());

export function pickFields(value: unknown): Record<string, unknown> {
  const parsed = fieldsSchema.safeParse(value);
  if (!parsed.success) return {};

  const picked: Record<string, unknown> = {};
  for (const [name, schema] of Object.entries(allowedFields)) {
    const field = schema.safeParse(parsed.data[name]);
    if (field.success) picked[name] = field.data;
  }
  return picked;
}

const errorName = z
  .string()
  .regex(/^[A-Za-z_$][\w$]{0,63}$/)
  .catch('Error');
const errorCode = z
  .object({ code: z.string().regex(/^[A-Z0-9_]{2,64}$/) })
  .transform(({ code }) => code);

const FRAME = /^\s*at .*:\d+:\d+\)?$|^\s*at .*\((?:<anonymous>|native)\)$/;

export function stackFrames(stack: string): string[] {
  return stack
    .split('\n')
    .filter((line) => FRAME.test(line))
    .map((line) => scrub(line.trim()));
}

/** Where an error happened and what kind it is, without its message. */
export function describeError(error: Error) {
  const stack = error.stack ?? '';
  // The message opens the stack and may itself look like a frame.
  const start = stack.indexOf(error.message);
  const frames = stack.slice(start < 0 ? 0 : start + error.message.length);
  const code = errorCode.safeParse(error);
  return {
    name: errorName.parse(error.name),
    ...(code.success ? { code: code.data } : {}),
    ...(error instanceof SafeError ? { message: error.message } : {}),
    stack: stackFrames(frames),
  };
}
