/**
 * The public variables of `.env.example`. They are compiled into the app, and only
 * the dot notation is replaced with their value.
 */
declare namespace NodeJS {
  interface ProcessEnv {
    readonly EXPO_PUBLIC_SUPABASE_URL?: string;
    readonly EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  }
}
