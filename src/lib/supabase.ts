import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const clientKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const isSupabaseConfigured = Boolean(url && clientKey);
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, clientKey!)
  : null;
export const GITHUB_ORG_URL = 'https://github.com/Braincells-org';
export const CLIANCE_LIVE_URL = 'https://cliance.onrender.com';
