import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { type PlanTier, type Currency, TIER_LIMITS } from '@/lib/entitlements';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export interface UserProfile {
  id: string;
  email: string;
  handle: string;
  displayName: string;
  roleTitle: string;
  bio: string;
  badges: string[];
  planTier: PlanTier;
  deletionRequestedAt: string | null;
}

export interface ApiKeyItem {
  id: string;
  label: string;
  keyPrefix: string;
  scopes: string[];
  createdAt: string;
  revokedAt: string | null;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  rating?: number;
  createdAt: string;
}

interface AppState {
  isAuthenticated: boolean;
  authLoading: boolean;
  passwordRecovery: boolean;
  clearPasswordRecovery: () => void;
  profile: UserProfile;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  accentColor: string;
  setAccentColor: (v: string) => void;
  density: 'comfortable' | 'compact';
  setDensity: (v: 'comfortable' | 'compact') => void;
  currency: Currency;
  setCurrency: (v: Currency) => void;
  activeWorkspace: 'Personal' | 'BrainCells Core';
  setActiveWorkspace: (w: 'Personal' | 'BrainCells Core') => void;
  apiKeys: ApiKeyItem[];
  tickets: SupportTicket[];
  mfaEnabled: boolean;
  toggleMfa: (v: boolean) => void;
  cmdOpen: boolean;
  setCmdOpen: (v: boolean) => void;
  signOut: () => Promise<void>;
  createApiKey: (label: string, scopes: string[]) => { plaintext?: string; error?: string };
  revokeApiKey: (id: string) => void;
  createTicket: (subject: string, category: string, message: string) => void;
  rateTicket: (id: string, rating: number) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  requestDelete: () => void;
  cancelDelete: () => void;
  auditLogs: { id: string; action: string; target: string; time: string }[];
  sessions: { id: string; device: string; current: boolean; seen: string }[];
  revokeOtherSessions: () => void;
  gstin: string;
  setGstin: (v: string) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  id: '',
  email: '',
  handle: 'member',
  displayName: 'BrainCells Member',
  roleTitle: 'Builder',
  bio: '',
  badges: [],
  planTier: 'free',
  deletionRequestedAt: null,
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [accentColor, setAccentColor] = useState('#2563EB');
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [currency, setCurrency] = useState<Currency>('INR');
  const [activeWorkspace, setActiveWorkspace] = useState<'Personal' | 'BrainCells Core'>('Personal');
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [gstin, setGstin] = useState('');
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [auditLogs, setAuditLogs] = useState<{ id: string; action: string; target: string; time: string }[]>([]);
  const [sessions, setSessions] = useState<{ id: string; device: string; current: boolean; seen: string }[]>([]);

  const hydrateUser = useCallback(async (userId: string, email: string) => {
    setIsAuthenticated(true);
    setProfile((p) => ({ ...p, id: userId, email }));
    setSessions([{ id: 'current', device: 'Current browser session', current: true, seen: 'Active now' }]);

    if (!supabase) return;
    const [{ data: prof }, { data: prefs }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, handle, display_name, role_title, bio, badges, plan_tier, deletion_requested_at')
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('user_preferences')
        .select('reduced_motion, accent_color, density, currency')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    if (prof) {
      setProfile({
        id: prof.id,
        email,
        handle: prof.handle ?? 'member',
        displayName: prof.display_name ?? email.split('@')[0] ?? 'BrainCells Member',
        roleTitle: prof.role_title ?? 'Builder',
        bio: prof.bio ?? '',
        badges: Array.isArray(prof.badges) ? prof.badges : [],
        planTier: (prof.plan_tier as PlanTier) ?? 'free',
        deletionRequestedAt: prof.deletion_requested_at ?? null,
      });
    }
    if (prefs) {
      if (typeof prefs.reduced_motion === 'boolean') setReducedMotion(prefs.reduced_motion);
      if (typeof prefs.accent_color === 'string') setAccentColor(prefs.accent_color);
      if (prefs.density === 'comfortable' || prefs.density === 'compact') setDensity(prefs.density);
      if (prefs.currency === 'INR' || prefs.currency === 'USD') setCurrency(prefs.currency);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }
    let active = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!active) return;
        const u = data.session?.user;
        if (u) {
          await hydrateUser(u.id, u.email ?? '');
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
      }
      if (session?.user) {
        void hydrateUser(session.user.id, session.user.email ?? '');
      } else {
        setIsAuthenticated(false);
        setProfile(DEFAULT_PROFILE);
        setSessions([]);
        setPasswordRecovery(false);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [hydrateUser]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const log = useCallback((action: string, target: string) => {
    setAuditLogs((p) => [{ id: `a_${Date.now()}`, action, target, time: new Date().toISOString() }, ...p]);
  }, []);

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsAuthenticated(false);
    setProfile(DEFAULT_PROFILE);
    setSessions([]);
    setPasswordRecovery(false);
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((p) => ({ ...p, ...patch }));
    if (isSupabaseConfigured && supabase && profile.id) {
      const dbPatch: Record<string, string> = {};
      if (typeof patch.displayName === 'string') dbPatch.display_name = patch.displayName.trim();
      if (typeof patch.handle === 'string') dbPatch.handle = patch.handle.trim().toLowerCase();
      if (typeof patch.bio === 'string') dbPatch.bio = patch.bio;
      if (typeof patch.roleTitle === 'string') dbPatch.role_title = patch.roleTitle.trim();
      if (Object.keys(dbPatch).length > 0) {
        supabase.from('profiles').update(dbPatch).eq('id', profile.id).then(() => {});
      }
    }
  };

  const createApiKey = (label: string, scopes: string[]) => {
    const active = apiKeys.filter((k) => !k.revokedAt).length;
    const max = TIER_LIMITS[profile.planTier].apiKeys;
    if (active >= max) return { error: `Limit of ${max} key(s) reached on ${profile.planTier.toUpperCase()}.` };
    if (!isSupabaseConfigured) {
      return { error: 'API key issuance requires the production Supabase backend.' };
    }
    const buf = new Uint8Array(20);
    crypto.getRandomValues(buf);
    const hex = Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
    const plaintext = `bc_live_${hex}`;
    setApiKeys((p) => [
      { id: `k_${Date.now()}`, label, keyPrefix: plaintext.slice(0, 14), scopes, createdAt: new Date().toISOString(), revokedAt: null },
      ...p,
    ]);
    log('api_key.created', plaintext.slice(0, 14));
    return { plaintext };
  };

  const revokeApiKey = (id: string) => {
    setApiKeys((p) => p.map((k) => (k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k)));
    log('api_key.revoked', id);
  };

  const createTicket = (subject: string, category: string, message: string) => {
    setTickets((p) => [
      { id: `TCK-${p.length + 1}`, subject, category, message, status: 'open', createdAt: new Date().toISOString() },
      ...p,
    ]);
    if (isSupabaseConfigured && supabase && profile.id) {
      supabase
        .from('support_tickets')
        .insert({ user_id: profile.id, subject, category, message })
        .then(() => {});
    }
    log('support.ticket', subject);
  };

  const rateTicket = (id: string, rating: number) => {
    setTickets((p) => p.map((t) => (t.id === id ? { ...t, rating } : t)));
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        authLoading,
        passwordRecovery,
        clearPasswordRecovery: () => setPasswordRecovery(false),
        profile,
        reducedMotion,
        setReducedMotion,
        accentColor,
        setAccentColor,
        density,
        setDensity,
        currency,
        setCurrency,
        activeWorkspace,
        setActiveWorkspace,
        apiKeys,
        tickets,
        mfaEnabled,
        toggleMfa: (v) => { setMfaEnabled(v); log(v ? 'mfa.enabled' : 'mfa.disabled', 'TOTP'); },
        cmdOpen,
        setCmdOpen,
        signOut,
        createApiKey,
        revokeApiKey,
        createTicket,
        rateTicket,
        updateProfile,
        requestDelete: () => setProfile((p) => ({ ...p, deletionRequestedAt: new Date().toISOString() })),
        cancelDelete: () => setProfile((p) => ({ ...p, deletionRequestedAt: null })),
        auditLogs,
        sessions,
        revokeOtherSessions: () => { setSessions((s) => s.filter((x) => x.current)); log('sessions.revoked', 'others'); },
        gstin,
        setGstin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
}
