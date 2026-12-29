import { z } from 'zod';

const schemaFor = (protocol: RegExp) =>
  z.object({
    url: z.url({ protocol }).transform((url) => url.replace(/\/+$/, '')),
    // A secret key would give everyone who has the app the whole database.
    publishableKey: z
      .string()
      .min(1)
      .refine((key) => !key.startsWith('sb_secret_')),
  });

export type SupabaseConfig = z.infer<ReturnType<typeof schemaFor>>;

/** `null` when something is missing or wrong. Plain HTTP only serves development. */
export function parseSupabaseConfig(
  values: { readonly url: unknown; readonly publishableKey: unknown },
  { allowHttp }: { readonly allowHttp: boolean },
): SupabaseConfig | null {
  const schema = schemaFor(allowHttp ? /^https?$/ : /^https$/);
  return schema.safeParse(values).data ?? null;
}

export function readSupabaseConfig(): SupabaseConfig | null {
  return parseSupabaseConfig(
    {
      url: process.env.EXPO_PUBLIC_SUPABASE_URL,
      publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    },
    { allowHttp: __DEV__ },
  );
}
