import { z } from 'zod';
import { SafeError } from '../common/errors/safe-error.js';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, hostname: /./ }),
  // Whoever serves the signing keys decides which tokens verify: plain HTTP is
  // accepted from this machine only.
  SUPABASE_URL: z.union([
    z.url({ protocol: /^https$/, hostname: /./ }),
    z.url({
      protocol: /^http$/,
      hostname: /^(localhost|127\.0\.0\.1|\[::1\])$/,
    }),
  ]),
});

export type Env = z.infer<typeof envSchema>;

export class ConfigError extends SafeError {
  override name = 'ConfigError';
}

/** Names the variables that are wrong, and never their values. */
export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (result.success) return result.data;

  const problems = new Map<string, string>();
  for (const issue of result.error.issues) {
    const name = String(issue.path[0]);
    problems.set(name, raw[name] === undefined ? 'is missing' : 'is invalid');
  }
  const list = [...problems].map(([name, problem]) => `${name} ${problem}`);
  throw new ConfigError(`Invalid configuration: ${list.join('; ')}`);
}
