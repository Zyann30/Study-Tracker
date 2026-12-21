import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isPlaceholder = (value: string | undefined): boolean =>
  !value || value.startsWith('your_') || value.includes('your_supabase_');

const isConfigured =
  !isPlaceholder(supabaseUrl) &&
  !isPlaceholder(supabaseAnonKey) &&
  /^https?:\/\//.test(supabaseUrl as string);

if (!isConfigured) {
  console.warn(
    'Supabase env vars missing or still placeholders. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env. Running in local-only mode.'
  );
}

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;

export type { SupabaseClient };
