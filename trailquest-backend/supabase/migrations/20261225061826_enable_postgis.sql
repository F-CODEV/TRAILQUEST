-- Spatial types and functions for routes and activities (ADR-006). Kept out of
-- `public`, as Supabase recommends.
create extension if not exists postgis with schema extensions;
