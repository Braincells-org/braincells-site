import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { type PlanTier, type Currency } from '@/lib/entitlements';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type DocsLang = 'curl' | 'js' | 'python';
export type ProfileVisibility = 'public' | 'unlisted' | 'private';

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

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  receipt: string;
  plan_tier: string;
  billing_cycle: string;
  currency: Currency;
  subtotal_minor: number;
  tax_minor: number;
  amount_minor: number;
  company_name: string | null;
  gstin: string | null;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  status: string;
  created_at: string;
}

export interface UserCertificateSummary {
  certificate_code: string;
  course_slug: string;
  course_title: string;
  course_duration: string;
  issued_at: string;
}

export interface DeletionRequest {
  id: string;
  status: 'pending' | 'cancelled' | 'completed';
  reason: string;
  requested_at: string;
}

interface AppState {
  isAuthenticated: boolean;
  authLoading: boolean;
  passwordRecovery: boolean;
  clearPasswordRecovery: () => void;
  profile: UserProfile;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  density: 'comfortable' | 'compact';
  setDensity: (v: 'comfortable' | 'compact') => void;
  currency: Currency;
  setCurrency: (v: Currency) => void;
  defaultDocsLang: DocsLang;
  setDefaultDocsLang: (v: DocsLang) => void;
  timezone: string;
  setTimezone: (v: string) => void;
  profileVisibility: ProfileVisibility;
  setProfileVisibility: (v: ProfileVisibility) => void;
  checklistDismissed: boolean;
  setChecklistDismissed: (v: boolean) => void;
  activeWorkspace: 'Personal' | 'BrainCells Core';
  setActiveWorkspace: (w: 'Personal' | 'BrainCells Core') => void;
  tickets: SupportTicket[];
  orders: OrderRecord[];
  ordersUnavailable: boolean;
  userCertificates: UserCertificateSummary[];
  deletionRequest: DeletionRequest | null;
  cmdOpen: boolean;
  setCmdOpen: (v: boolean) => void;
  signOut: () => Promise<void>;
  refreshAccountData: () => Promise<void>;
  createTicket: (
    subject: string,
    category: string,
    message: string,
    metadata?: Record<string, unknown>
  ) => Promise<{ ok: boolean; id?: string; error?: string }>;
  updateProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'handle' | 'bio' | 'roleTitle'>>) => Promise<{ ok: boolean; error?: string }>;
  requestAccountDeletion: (reason: string) => Promise<{ ok: boolean; error?: string }>;
  cancelAccountDeletion: () => Promise<{ ok: boolean; error?: string }>;
}

const PREF_CACHE_KEY = 'bc_prefs_v2';

function readCachedPrefs(): Partial<{
  reducedMotion: boolean;
  density: 'comfortable' | 'compact';
  currency: Currency;
  defaultDocsLang: DocsLang;
  timezone: string;
  profileVisibility: ProfileVisibility;
  checklistDismissed: boolean;
}> {
  try {
    const raw = localStorage.getItem(PREF_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeCachedPrefs(patch: Record<string, unknown>) {
  try {
    const prev = readCachedPrefs();
    localStorage.setItem(PREF_CACHE_KEY, JSON.stringify({ ...prev, ...patch }));
  } catch {
    // Ignore storage quota/privacy failures
  }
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
  const cached = readCachedPrefs();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [reducedMotion, setReducedMotionState] = useState(Boolean(cached.reducedMotion));
  const [density, setDensityState] = useState<'comfortable' | 'compact'>(
    cached.density === 'compact' ? 'compact' : 'comfortable'
  );
  const [currency, setCurrencyState] = useState<Currency>(
    cached.currency === 'USD' ? 'USD' : 'INR'
  );
  const [defaultDocsLang, setDefaultDocsLangState] = useState<DocsLang>(
    cached.defaultDocsLang === 'js' || cached.defaultDocsLang === 'python'
      ? cached.defaultDocsLang
      : 'curl'
  );
  const [timezone, setTimezoneState] = useState<string>(
    typeof cached.timezone === 'string' && cached.timezone ? cached.timezone : 'Asia/Kolkata'
  );
  const [profileVisibility, setProfileVisibilityState] = useState<ProfileVisibility>(
    cached.profileVisibility === 'unlisted' || cached.profileVisibility === 'private'
      ? cached.profileVisibility
      : 'public'
  );
  const [checklistDismissed, setChecklistDismissedState] = useState<boolean>(
    Boolean(cached.checklistDismissed)
  );
  const [activeWorkspace, setActiveWorkspace] = useState<'Personal' | 'BrainCells Core'>('Personal');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersUnavailable, setOrdersUnavailable] = useState(false);
  const [userCertificates, setUserCertificates] = useState<UserCertificateSummary[]>([]);
  const [deletionRequest, setDeletionRequest] = useState<DeletionRequest | null>(null);

  const persistPrefColumn = useCallback(
    (userId: string, dbPatch: Record<string, unknown>) => {
      if (!isSupabaseConfigured || !supabase || !userId) return;
      supabase
        .from('user_preferences')
        .update(dbPatch)
        .eq('user_id', userId)
        .then(() => {
          // Silently ignore if new columns from 002_site_upgrades.sql are not yet migrated
        });
    },
    []
  );

  const setReducedMotion = useCallback(
    (v: boolean) => {
      setReducedMotionState(v);
      writeCachedPrefs({ reducedMotion: v });
      if (profile.id) persistPrefColumn(profile.id, { reduced_motion: v });
    },
    [profile.id, persistPrefColumn]
  );

  const setDensity = useCallback(
    (v: 'comfortable' | 'compact') => {
      setDensityState(v);
      writeCachedPrefs({ density: v });
      if (profile.id) persistPrefColumn(profile.id, { density: v });
    },
    [profile.id, persistPrefColumn]
  );

  const setCurrency = useCallback(
    (v: Currency) => {
      setCurrencyState(v);
      writeCachedPrefs({ currency: v });
      if (profile.id) persistPrefColumn(profile.id, { currency: v });
    },
    [profile.id, persistPrefColumn]
  );

  const setDefaultDocsLang = useCallback(
    (v: DocsLang) => {
      setDefaultDocsLangState(v);
      writeCachedPrefs({ defaultDocsLang: v });
      try {
        localStorage.setItem('bc_docs_lang', v);
      } catch {
        // Ignore
      }
      if (profile.id) persistPrefColumn(profile.id, { default_docs_lang: v });
    },
    [profile.id, persistPrefColumn]
  );

  const setTimezone = useCallback(
    (v: string) => {
      setTimezoneState(v);
      writeCachedPrefs({ timezone: v });
      if (profile.id) persistPrefColumn(profile.id, { timezone: v });
    },
    [profile.id, persistPrefColumn]
  );

  const setProfileVisibility = useCallback(
    (v: ProfileVisibility) => {
      setProfileVisibilityState(v);
      writeCachedPrefs({ profileVisibility: v });
      if (profile.id && isSupabaseConfigured && supabase) {
        persistPrefColumn(profile.id, { profile_visibility: v });
        supabase
          .from('profiles')
          .update({ visibility_flags: { public: v === 'public', bio: true, links: true, badges: true } })
          .eq('id', profile.id)
          .then(() => {});
      }
    },
    [profile.id, persistPrefColumn]
  );

  const setChecklistDismissed = useCallback(
    (v: boolean) => {
      setChecklistDismissedState(v);
      writeCachedPrefs({ checklistDismissed: v });
      if (profile.id) persistPrefColumn(profile.id, { checklist_dismissed: v });
    },
    [profile.id, persistPrefColumn]
  );

  const loadAccountCollections = useCallback(async (userId: string) => {
    if (!supabase || !userId) return;

    const [ticketsRes, certsRes, ordersRes, delRes] = await Promise.all([
      supabase
        .from('support_tickets')
        .select('id, subject, category, message, status, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('certificates')
        .select('certificate_code, course_slug, course_title, course_duration, issued_at')
        .eq('user_id', userId)
        .order('issued_at', { ascending: false }),
      supabase.rpc('get_my_orders'),
      supabase
        .from('account_deletion_requests')
        .select('id, status, reason, requested_at')
        .eq('user_id', userId)
        .eq('status', 'pending')
        .order('requested_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (!ticketsRes.error && ticketsRes.data) {
      setTickets(
        ticketsRes.data.map((t) => ({
          id: t.id,
          subject: t.subject,
          category: t.category,
          message: t.message,
          status: t.status,
          createdAt: t.created_at,
        }))
      );
    }

    if (!certsRes.error && certsRes.data) {
      setUserCertificates(certsRes.data as UserCertificateSummary[]);
    }

    if (ordersRes.error) {
      setOrdersUnavailable(true);
      setOrders([]);
    } else {
      setOrdersUnavailable(false);
      setOrders((ordersRes.data ?? []) as OrderRecord[]);
    }

    if (!delRes.error && delRes.data) {
      setDeletionRequest(delRes.data as DeletionRequest);
    } else {
      setDeletionRequest(null);
    }
  }, []);

  const hydrateUser = useCallback(
    async (userId: string, email: string) => {
      setIsAuthenticated(true);
      setProfile((p) => ({ ...p, id: userId, email }));

      if (!supabase) return;
      const [{ data: prof }, { data: prefs }] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, handle, display_name, role_title, bio, badges, plan_tier, deletion_requested_at')
          .eq('id', userId)
          .maybeSingle(),
        supabase
          .from('user_preferences')
          .select('reduced_motion, density, currency')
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
        if (typeof prefs.reduced_motion === 'boolean') {
          setReducedMotionState(prefs.reduced_motion);
          writeCachedPrefs({ reducedMotion: prefs.reduced_motion });
        }
        if (prefs.density === 'comfortable' || prefs.density === 'compact') {
          setDensityState(prefs.density);
          writeCachedPrefs({ density: prefs.density });
        }
        if (prefs.currency === 'INR' || prefs.currency === 'USD') {
          setCurrencyState(prefs.currency);
          writeCachedPrefs({ currency: prefs.currency });
        }
      }

      // Optional columns added in 002_site_upgrades.sql (fail silently if not migrated yet)
      const extPrefs = await supabase
        .from('user_preferences')
        .select('default_docs_lang, timezone, profile_visibility, checklist_dismissed')
        .eq('user_id', userId)
        .maybeSingle();
      if (!extPrefs.error && extPrefs.data) {
        const d = extPrefs.data;
        if (d.default_docs_lang === 'curl' || d.default_docs_lang === 'js' || d.default_docs_lang === 'python') {
          setDefaultDocsLangState(d.default_docs_lang);
          writeCachedPrefs({ defaultDocsLang: d.default_docs_lang });
        }
        if (typeof d.timezone === 'string' && d.timezone) {
          setTimezoneState(d.timezone);
          writeCachedPrefs({ timezone: d.timezone });
        }
        if (d.profile_visibility === 'public' || d.profile_visibility === 'unlisted' || d.profile_visibility === 'private') {
          setProfileVisibilityState(d.profile_visibility);
          writeCachedPrefs({ profileVisibility: d.profile_visibility });
        }
        if (typeof d.checklist_dismissed === 'boolean') {
          setChecklistDismissedState(d.checklist_dismissed);
          writeCachedPrefs({ checklistDismissed: d.checklist_dismissed });
        }
      }

      await loadAccountCollections(userId);
    },
    [loadAccountCollections]
  );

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
        setTickets([]);
        setOrders([]);
        setUserCertificates([]);
        setDeletionRequest(null);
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

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsAuthenticated(false);
    setProfile(DEFAULT_PROFILE);
    setTickets([]);
    setOrders([]);
    setUserCertificates([]);
    setDeletionRequest(null);
    setPasswordRecovery(false);
  };

  const refreshAccountData = useCallback(async () => {
    if (profile.id) await loadAccountCollections(profile.id);
  }, [profile.id, loadAccountCollections]);

  const updateProfile = async (
    patch: Partial<Pick<UserProfile, 'displayName' | 'handle' | 'bio' | 'roleTitle'>>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isSupabaseConfigured || !supabase || !profile.id) {
      return { ok: false, error: 'Sign in required to save profile changes.' };
    }
    const dbPatch: Record<string, string> = {};
    if (typeof patch.displayName === 'string') dbPatch.display_name = patch.displayName.trim();
    if (typeof patch.handle === 'string') dbPatch.handle = patch.handle.trim().toLowerCase();
    if (typeof patch.bio === 'string') dbPatch.bio = patch.bio;
    if (typeof patch.roleTitle === 'string') dbPatch.role_title = patch.roleTitle.trim();

    if (Object.keys(dbPatch).length === 0) return { ok: true };

    const { error } = await supabase.from('profiles').update(dbPatch).eq('id', profile.id);
    if (error) {
      return { ok: false, error: error.message || 'Could not update profile.' };
    }
    setProfile((p) => ({ ...p, ...patch }));
    return { ok: true };
  };

  const createTicket = async (
    subject: string,
    category: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<{ ok: boolean; id?: string; error?: string }> => {
    if (!isSupabaseConfigured || !supabase || !profile.id) {
      return { ok: false, error: 'Sign in to submit tracked support tickets.' };
    }

    const basePayload = {
      user_id: profile.id,
      subject: subject.trim(),
      category: category.trim() || 'General',
      message: message.trim(),
    };

    const insertPayload: Record<string, unknown> = metadata
      ? { ...basePayload, metadata }
      : { ...basePayload };

    let insertRes = await supabase
      .from('support_tickets')
      .insert(insertPayload)
      .select('id, subject, category, message, status, created_at')
      .single();

    // Retry without metadata if 002_site_upgrades.sql hasn't been applied yet
    if (insertRes.error && metadata) {
      const routeNote = typeof metadata.pathname === 'string' ? `\n\n[Route: ${metadata.pathname}]` : '';
      insertRes = await supabase
        .from('support_tickets')
        .insert({ ...basePayload, message: `${basePayload.message}${routeNote}` })
        .select('id, subject, category, message, status, created_at')
        .single();
    }

    if (insertRes.error || !insertRes.data) {
      return { ok: false, error: insertRes.error?.message || 'Could not submit ticket.' };
    }

    const row = insertRes.data;
    setTickets((prev) => [
      {
        id: row.id,
        subject: row.subject,
        category: row.category,
        message: row.message,
        status: row.status,
        createdAt: row.created_at,
      },
      ...prev,
    ]);
    return { ok: true, id: row.id };
  };

  const requestAccountDeletion = async (
    reason: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isSupabaseConfigured || !supabase || !profile.id) {
      return { ok: false, error: 'Authentication backend is not configured.' };
    }
    const { data, error } = await supabase
      .from('account_deletion_requests')
      .insert({ user_id: profile.id, reason: reason.trim().slice(0, 500), status: 'pending' })
      .select('id, status, reason, requested_at')
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: 'Deletion request queue is not active yet. Email braincells.organization@gmail.com to request deletion.',
      };
    }
    setDeletionRequest(data as DeletionRequest);
    setProfile((p) => ({ ...p, deletionRequestedAt: data.requested_at }));
    return { ok: true };
  };

  const cancelAccountDeletion = async (): Promise<{ ok: boolean; error?: string }> => {
    if (!isSupabaseConfigured || !supabase || !profile.id || !deletionRequest) {
      return { ok: false, error: 'No active deletion request found.' };
    }
    const { error } = await supabase
      .from('account_deletion_requests')
      .update({ status: 'cancelled' })
      .eq('id', deletionRequest.id)
      .eq('user_id', profile.id);

    if (error) {
      return { ok: false, error: error.message || 'Could not cancel request.' };
    }
    setDeletionRequest(null);
    setProfile((p) => ({ ...p, deletionRequestedAt: null }));
    return { ok: true };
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
        density,
        setDensity,
        currency,
        setCurrency,
        defaultDocsLang,
        setDefaultDocsLang,
        timezone,
        setTimezone,
        profileVisibility,
        setProfileVisibility,
        checklistDismissed,
        setChecklistDismissed,
        activeWorkspace,
        setActiveWorkspace,
        tickets,
        orders,
        ordersUnavailable,
        userCertificates,
        deletionRequest,
        cmdOpen,
        setCmdOpen,
        signOut,
        refreshAccountData,
        createTicket,
        updateProfile,
        requestAccountDeletion,
        cancelAccountDeletion,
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
