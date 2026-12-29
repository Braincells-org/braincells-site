import { LEGAL_VERSIONS } from '@/content/company';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type LegalAcceptanceSource = 'login' | 'signup' | 'gate';

export type LegalCheckResult =
  | { status: 'accepted' }
  | { status: 'required' }
  | { status: 'unavailable'; error: string };

let warnedMissingMigration = false;

export async function checkLegalAcceptance(): Promise<LegalCheckResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      status: 'unavailable',
      error: 'Policy verification service is not configured on this deployment.',
    };
  }

  const { data, error } = await supabase.rpc('has_accepted_current_legal');
  if (error) {
    if (import.meta.env.DEV && !warnedMissingMigration) {
      warnedMissingMigration = true;
      console.warn(
        '[BrainCells] Legal acceptance check failed — verify supabase/migrations/003_legal_acceptances.sql is applied:',
        error.message
      );
    }
    return {
      status: 'unavailable',
      error: 'Policy verification service is currently unavailable. Please try again shortly.',
    };
  }

  return data === true ? { status: 'accepted' } : { status: 'required' };
}

export async function recordLegalAcceptance(
  source: LegalAcceptanceSource
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Policy acceptance service is not configured on this deployment.',
    };
  }

  const { error } = await supabase.rpc('accept_legal_policies', {
    p_terms_version: LEGAL_VERSIONS.terms,
    p_privacy_version: LEGAL_VERSIONS.privacy,
    p_source: source,
  });

  if (error) {
    return {
      ok: false,
      error: error.message || 'Could not record policy acceptance. Please try again.',
    };
  }

  return { ok: true };
}
