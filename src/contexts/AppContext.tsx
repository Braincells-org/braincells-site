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
  signOut: () => void;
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

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    id: '',
    email: '',
    handle: 'member',
    displayName: 'BrainCells Member',
    roleTitle: 'Builder',
    bio: '',
    badges: [],
    planTier: 'free',
    deletionRequestedAt: null,
  });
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

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active || !data.session?.user) return;
      const u = data.session.user;
      setIsAuthenticated(true);
      setProfile((p) => ({ ...p, id: u.id, email: u.email ?? '' }));
      setSessions([{ id: 'current', device: 'Current browser session', current: true, seen: 'Active now' }]);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        setIsAuthenticated(true);
        setProfile((p) => ({ ...p, id: session.user.id, email: session.user.email ?? '' }));
        setSessions([{ id: 'current', device: 'Current browser session', current: true, seen: 'Active now' }]);
      } else {
        setIsAuthenticated(false);
        setSessions([]);
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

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

  const signOut = () => {
    setIsAuthenticated(false);
    if (isSupabaseConfigured && supabase) supabase.auth.signOut().catch(() => {});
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
    log('support.ticket', subject);
  };

  const rateTicket = (id: string, rating: number) => {
    setTickets((p) => p.map((t) => (t.id === id ? { ...t, rating } : t)));
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated, profile, reducedMotion, setReducedMotion, accentColor, setAccentColor,
        density, setDensity, currency, setCurrency, activeWorkspace, setActiveWorkspace,
        apiKeys, tickets, mfaEnabled, toggleMfa: (v) => { setMfaEnabled(v); log(v ? 'mfa.enabled' : 'mfa.disabled', 'TOTP'); },
        cmdOpen, setCmdOpen, signOut,
        createApiKey, revokeApiKey, createTicket, rateTicket,
        updateProfile: (patch) => setProfile((p) => ({ ...p, ...patch })),
        requestDelete: () => setProfile((p) => ({ ...p, deletionRequestedAt: new Date().toISOString() })),
        cancelDelete: () => setProfile((p) => ({ ...p, deletionRequestedAt: null })),
        auditLogs, sessions, revokeOtherSessions: () => { setSessions((s) => s.filter((x) => x.current)); log('sessions.revoked', 'others'); },
        gstin, setGstin,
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
