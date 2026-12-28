import { z } from 'zod';

const localeSchema = z.enum(['es', 'en']);
const unitsSchema = z.enum(['metric', 'imperial']);

/** What `users/me` answers. */
export const profileSchema = z
  .strictObject({
    id: z.uuid(),
    displayName: z.string(),
    locale: localeSchema,
    units: unitsSchema,
  })
  // The name of the type in the contract and in the app.
  .meta({ id: 'Profile' });

export type Profile = z.infer<typeof profileSchema>;

/**
 * What a user may change. Strict, so that a request naming any other field,
 * such as `id`, is refused instead of silently ignored.
 */
export const updateProfileSchema = z
  .strictObject({
    // The column allows 50 characters.
    displayName: z
      .string()
      .trim()
      .max(50)
      // No control characters: Postgres cannot even store a null one.
      .regex(/^\P{Cc}*$/u)
      .optional(),
    locale: localeSchema.optional(),
    units: unitsSchema.optional(),
  })
  .refine((changes) => Object.keys(changes).length > 0, {
    error: 'At least one field is required',
  })
  // The contract cannot read the rule above: it is said again here.
  .meta({ id: 'ProfileChanges', minProperties: 1 });

export type ProfileChanges = z.infer<typeof updateProfileSchema>;
