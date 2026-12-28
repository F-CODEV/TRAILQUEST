import { z } from 'zod';

export const livenessSchema = z
  .strictObject({ status: z.literal('ok') })
  .meta({ id: 'Liveness' });

export type Liveness = z.infer<typeof livenessSchema>;

const indicatorsSchema = z.record(
  z.string(),
  z.object({ status: z.enum(['up', 'degraded', 'down']) }),
);

/** What readiness answers with 200; a failed check is a problem instead. */
export const readinessSchema = z
  .object({
    status: z.literal('ok'),
    info: indicatorsSchema,
    error: indicatorsSchema,
    details: indicatorsSchema,
  })
  .meta({ id: 'Readiness' });

export type Readiness = z.infer<typeof readinessSchema>;
