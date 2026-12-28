import { z } from 'zod';

/** Body of every error response (RFC 9457, `application/problem+json`). */
export const problemSchema = z
  .strictObject({
    type: z.literal('about:blank'),
    title: z.string(),
    status: z.int(),
    code: z.string(),
    requestId: z.uuid(),
    errors: z
      .array(z.strictObject({ field: z.string(), message: z.string() }))
      .optional(),
  })
  .meta({ id: 'Problem' });

export type Problem = z.infer<typeof problemSchema>;
