import { z } from 'zod';
import { SafeError } from '../common/errors/safe-error.js';

const positive = z.coerce.number().int().min(1);
const bodyBytes = z.coerce.number().int().min(1024).max(10_485_760);

const proxyAddress = z.union([
  z.enum(['loopback', 'linklocal', 'uniquelocal']),
  z.ipv4(),
  z.ipv6(),
  z.cidrv4(),
  z.cidrv6(),
]);
const hopCount = /^([0-9]|10)$/;

/**
 * Which proxies may say who the caller is: how many of them stand in front of
 * the API, or their addresses. There is no "all": whoever calls could then
 * pick their own address.
 */
const trustedProxies = z.union([
  z.string().regex(hopCount).transform(Number),
  z
    .string()
    .transform((list) => list.split(',').map((item) => item.trim()))
    .pipe(z.array(proxyAddress)),
]);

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
  // Requests per window: of each signed-in user, of each address without a
  // user, and of each address counting all of them.
  RATE_LIMIT_WINDOW_SECONDS: positive.max(3600).default(60),
  RATE_LIMIT_PER_USER: positive.default(300),
  RATE_LIMIT_PER_IP: positive.default(120),
  RATE_LIMIT_IP_CEILING: positive.default(1200),
  BODY_LIMIT_BYTES: bodyBytes.default(102_400),
  POINT_BATCH_BODY_LIMIT_BYTES: bodyBytes.default(1_048_576),
  TRUST_PROXY: trustedProxies.default(0),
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
