import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  Mail,
  Printer,
  ShieldAlert,
  X,
} from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import ProfileCard from '@/components/reactbits/ProfileCard';
import { Badge, Input, Label, Switch, Textarea } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { COMPANY } from '@/content/company';
import { COURSES } from '@/content/courses';
import { PRODUCTS } from '@/content/siteData';
import { useApp, type DocsLang, type ProfileVisibility } from '@/contexts/AppContext';
import { formatMoney, hasTier } from '@/lib/entitlements';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { formatRelativeTime } from '@/lib/utils';

export function DashboardOverviewPage() {
  const {
    profile,
    orders,
    tickets,
    userCertificates,
    checklistDismissed,
    setChecklistDismissed,
  } = useApp();
  const [doneByCourse, setDoneByCourse] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !profile.id) return;
    let active = true;
    supabase
      .from('course_progress')
      .select('course_slug, lesson_slug, completed')
      .eq('user_id', profile.id)
      .then(({ data }) => {
        if (!active || !data) return;
        const map: Record<string, Set<string>> = {};
        for (const r of data) {
          if (!r.completed) continue;
          if (!map[r.course_slug]) map[r.course_slug] = new Set();
          map[r.course_slug].add(r.lesson_slug);
        }
        const counts: Record<string, number> = {};
        for (const [k, s] of Object.entries(map)) counts[k] = s.size;
        setDoneByCourse(counts);
      });
    return () => {
      active = false;
    };
  }, [profile.id]);

  // Resume the first started-but-incomplete course, or default to Cluster 01
  const resumeCourse =
    COURSES.find((c) => {
      const done = doneByCourse[c.slug] ?? 0;
      return done > 0 && done < c.lessons.length;
    }) ?? COURSES[COURSES.length - 1];
  const resumeDone = doneByCourse[resumeCourse.slug] ?? 0;
  const resumePct = Math.round((resumeDone / resumeCourse.lessons.length) * 100);

  // Real activity rows only (orders, certificates, tickets)
  const activity: { id: string; label: string; meta: string; time: string; to: string }[] = [
    ...orders.map((o) => ({
      id: `ord-${o.id}`,
      label: `Order ${o.receipt} · ${o.plan_tier.toUpperCase()}`,
      meta: `${formatMoney(o.amount_minor, o.currency)} · ${o.status}`,
      time: o.created_at,
      to: '/dashboard/billing',
    })),
    ...userCertificates.map((c) => ({
      id: `cert-${c.certificate_code}`,
      label: `Certificate issued · ${c.course_title}`,
      meta: c.certificate_code,
      time: c.issued_at,
      to: `/verify-certificate/${encodeURIComponent(c.certificate_code)}`,
    })),
    ...tickets.map((t) => ({
      id: `tck-${t.id}`,
      label: `Ticket · ${t.subject}`,
      meta: t.status,
      time: t.createdAt,
      to: '/dashboard/support',
    })),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 6);

  const checklist = [
    {
      label: 'Set your display name & @handle',
      done: Boolean(profile.bio.trim() || profile.handle !== 'member'),
      to: '/dashboard/profile',
    },
    {
      label: 'Start a BrainCells course',
      done: Object.values(doneByCourse).some((n) => n > 0),
      to: '/courses',
    },
    {
      label: 'Earn your first verified certificate',
      done: userCertificates.length > 0,
      to: '/certificates',
    },
  ];

  return (
    <DashboardShell title="Overview">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
              Welcome, {profile.displayName}
            </h1>
            <p className="font-mono text-xs text-[#71717A]">
              @{profile.handle} · {profile.planTier.toUpperCase()}
            </p>
          </div>
          <LatticeLoader label="Active Session" showTimer={false} color="#059669" />
        </div>

        {/* App Launcher with real entitlement badges */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((p) => (
            <Link
              key={p.slug}
              to={`/products/${p.slug}`}
              className="rounded-[16px] border border-[#E4E4E7] bg-white p-4 transition-colors hover:border-[#09090B]"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-[10px] font-mono text-xs font-bold text-white"
                  style={{ backgroundColor: p.signature }}
                >
                  {p.name[0]}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#71717A]" />
              </div>
              <p className="mt-3 font-display text-sm font-semibold text-[#09090B]">{p.name}</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-[#71717A]">{p.stage}</span>
                <Badge>{profile.planTier.toUpperCase()}</Badge>
              </div>
            </Link>
          ))}
        </div>

        {/* Course Resume Card */}
        <div className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E4E4E7] bg-white p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
              <BookOpen className="h-3.5 w-3.5" />
              {resumeDone > 0 ? 'Continue where you left off' : 'Recommended course'}
            </p>
            <h2 className="mt-1 font-display text-base font-semibold text-[#09090B]">
              {resumeCourse.title}
            </h2>
            <div className="mt-2.5 flex items-center gap-3">
              <div className="h-1.5 max-w-[220px] flex-1 overflow-hidden rounded-full bg-[#E4E4E7]">
                <div
                  className="h-full rounded-full bg-[#059669] transition-all duration-300"
                  style={{ width: `${resumePct}%` }}
                />
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#71717A]">
                {resumeDone}/{resumeCourse.lessons.length} · {resumeCourse.duration}
              </span>
            </div>
          </div>
          <Link
            to={`/courses/${resumeCourse.slug}`}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B]"
          >
            {resumeDone > 0 ? 'Resume course' : 'Start course'}
          </Link>
        </div>

        {/* Dismissible Setup Checklist */}
        {!checklistDismissed && (
          <div className="rounded-[16px] border border-[#E4E4E7] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#09090B]">
                Setup checklist
              </h2>
              <button
                type="button"
                onClick={() => setChecklistDismissed(true)}
                aria-label="Dismiss setup checklist"
                className="inline-flex items-center gap-1 text-[11px] text-[#71717A] hover:text-[#09090B]"
              >
                Dismiss <X className="h-3 w-3" />
              </button>
            </div>
            <ul className="mt-3 divide-y divide-[#E4E4E7]">
              {checklist.map((item) => (
                <li key={item.label} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 text-[#18181B]">
                    <CheckCircle2
                      className={`h-4 w-4 ${item.done ? 'text-[#059669]' : 'text-[#D4D4D8]'}`}
                    />
                    <span className={item.done ? 'text-[#71717A] line-through' : ''}>
                      {item.label}
                    </span>
                  </span>
                  <Link to={item.to} className="font-medium text-[#2563EB] hover:underline">
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Real Recent Activity (orders, certificates, tickets only) */}
        <div className="overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="border-b border-[#E4E4E7] px-5 py-3.5">
            <h2 className="font-display text-sm font-semibold text-[#09090B]">Recent activity</h2>
          </div>
          {activity.length === 0 ? (
            <p className="px-5 py-5 text-xs text-[#71717A]">
              No activity recorded yet. Orders, certificates, and support tickets will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-[#E4E4E7]">
              {activity.map((row) => (
                <li key={row.id}>
                  <Link
                    to={row.to}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs transition-colors hover:bg-[#FAFAFA]"
                  >
                    <div>
                      <p className="font-medium text-[#09090B]">{row.label}</p>
                      <p className="font-mono text-[10px] text-[#71717A]">{row.meta}</p>
                    </div>
                    <span className="font-mono text-[10px] text-[#71717A]">
                      {formatRelativeTime(row.time)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardPreferencesPage() {
  const {
    profile,
    reducedMotion,
    setReducedMotion,
    density,
    setDensity,
    defaultDocsLang,
    setDefaultDocsLang,
    timezone,
    setTimezone,
    profileVisibility,
    setProfileVisibility,
  } = useApp();
  const canPro = hasTier(profile.planTier, 'pro');
  const initials = (profile.displayName || 'BC').slice(0, 2).toUpperCase();

  return (
    <DashboardShell title="Preferences">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white lg:col-span-7">
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-medium text-[#09090B]">
                Reduced Motion <Badge variant="emerald">FREE</Badge>
              </p>
              <p className="text-xs text-[#71717A]">
                Disables scroll inertia and kinetic loops across the site.
              </p>
            </div>
            <Switch checked={reducedMotion} onCheckedChange={setReducedMotion} />
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-medium text-[#09090B]">UI Density</p>
              <p className="text-xs text-[#71717A]">Cached locally and synced to your profile.</p>
            </div>
            <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
              {(['comfortable', 'compact'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDensity(d)}
                  className={`rounded-full px-3 py-1 text-xs capitalize ${
                    density === d ? 'bg-white font-medium text-[#09090B] shadow-xs' : 'text-[#71717A]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-medium text-[#09090B]">Default Docs Language</p>
              <p className="text-xs text-[#71717A]">Pre-selects code snippets in /docs.</p>
            </div>
            <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 font-mono text-[11px]">
              {(['curl', 'js', 'python'] as DocsLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setDefaultDocsLang(l)}
                  className={`rounded-full px-2.5 py-1 ${
                    defaultDocsLang === l
                      ? 'bg-white font-medium text-[#09090B] shadow-xs'
                      : 'text-[#71717A]'
                  }`}
                >
                  {l === 'js' ? 'JS' : l === 'python' ? 'Py' : 'curl'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-medium text-[#09090B]">Timezone</p>
              <p className="text-xs text-[#71717A]">Used for formatting timestamps in your portal.</p>
            </div>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-9 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 font-mono text-xs text-[#09090B]"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
              <option value="America/Los_Angeles">America/Los_Angeles</option>
              <option value="Europe/London">Europe/London</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-sm font-medium text-[#09090B]">Public Profile Visibility</p>
              <p className="text-xs text-[#71717A]">
                Controls whether `/u/@{profile.handle}` displays earned certificates.
              </p>
            </div>
            <select
              value={profileVisibility}
              onChange={(e) => setProfileVisibility(e.target.value as ProfileVisibility)}
              className="h-9 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-xs text-[#09090B]"
            >
              <option value="public">Public</option>
              <option value="unlisted">Unlisted (link only)</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 lg:col-span-5">
          <ProfileCard
            variant={canPro ? 'pro' : 'light'}
            initials={initials}
            categoryBadge={canPro ? 'Pro Pass' : 'BrainCells ID'}
            verifiedBadge={canPro ? 'Verified' : undefined}
            name={profile.displayName}
            title={profile.roleTitle}
            handle={profile.handle}
            tags={[
              density === 'compact' ? 'Compact Density' : 'Comfortable Density',
              `${profileVisibility.toUpperCase()} Profile`,
            ]}
            status={canPro ? 'Pro Active' : 'Member'}
            statusColor={canPro ? '#059669' : '#2563EB'}
            contactText="View Profile"
            contactHref={`/u/@${profile.handle}`}
          />
          <p className="text-center font-mono text-[10px] text-[#71717A]">
            BrainCells uses one locked quiet-luxury palette across every plan.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardProfilePage() {
  const { profile, updateProfile, profileVisibility, setProfileVisibility } = useApp();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [handle, setHandle] = useState(profile.handle);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [bio, setBio] = useState(profile.bio);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setHandle(profile.handle);
    setRoleTitle(profile.roleTitle);
    setBio(profile.bio);
  }, [profile.displayName, profile.handle, profile.roleTitle, profile.bio]);

  const initials = (displayName || 'BC').slice(0, 2).toUpperCase();
  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : COMPANY.siteUrl}/u/@${handle}`;

  const save = async () => {
    setSaving(true);
    setStatus(null);
    const res = await updateProfile({ displayName, handle, roleTitle, bio });
    setSaving(false);
    setStatus(
      res.ok ? { ok: true, msg: 'Profile saved to Supabase.' } : { ok: false, msg: res.error || 'Save failed.' }
    );
  };

  return (
    <DashboardShell title="Public Profile">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="space-y-1.5 p-5">
            <Label htmlFor="prof-name">Display Name</Label>
            <Input id="prof-name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div className="space-y-1.5 p-5">
            <Label htmlFor="prof-handle">@handle</Label>
            <Input id="prof-handle" value={handle} onChange={(e) => setHandle(e.target.value)} />
          </div>
          <div className="space-y-1.5 p-5">
            <Label htmlFor="prof-role">Role</Label>
            <Input id="prof-role" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5 p-5">
            <Label htmlFor="prof-bio">Bio</Label>
            <Textarea
              id="prof-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Add a short bio..."
            />
          </div>
          <div className="flex items-center justify-between p-5">
            <span className="text-xs font-medium text-[#09090B]">Visibility</span>
            <select
              value={profileVisibility}
              onChange={(e) => setProfileVisibility(e.target.value as ProfileVisibility)}
              className="h-9 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-xs text-[#09090B]"
            >
              <option value="public">Public</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Private</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <div className="text-xs">
              {status && (
                <span className={status.ok ? 'text-[#059669]' : 'text-[#DC2626]'}>{status.msg}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl).catch(() => {});
                  setCopiedUrl(true);
                  window.setTimeout(() => setCopiedUrl(false), 1200);
                }}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-[#E4E4E7] px-3.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedUrl ? 'Copied' : 'Share URL'}
              </button>
              <Button size="sm" disabled={saving} onClick={() => void save()}>
                {saving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                Save
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <ProfileCard
            variant={hasTier(profile.planTier, 'pro') ? 'pro' : 'light'}
            initials={initials}
            categoryBadge="BrainCells ID"
            name={displayName || 'BrainCells Member'}
            title={bio || roleTitle}
            handle={handle || 'member'}
            tags={[roleTitle || 'Builder', profileVisibility.toUpperCase()]}
            status="Live Preview"
            statusColor="#059669"
            contactText="Open Public Page"
            contactHref={`/u/@${handle}`}
          />
          <Link
            to={`/u/@${handle}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
          >
            Open `/u/@{handle}` <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardSecurityPage() {
  const {
    profile,
    orders,
    tickets,
    userCertificates,
    deletionRequest,
    requestAccountDeletion,
    cancelAccountDeletion,
  } = useApp();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const exportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      orders,
      certificates: userCertificates,
      supportTickets: tickets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `braincells-export-${profile.handle}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRequestDeletion = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await requestAccountDeletion(reason);
    setBusy(false);
    setFeedback(
      res.ok
        ? { ok: true, msg: 'Deletion request recorded — pending manual review.' }
        : { ok: false, msg: res.error || 'Could not submit request.' }
    );
  };

  const handleCancelDeletion = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await cancelAccountDeletion();
    setBusy(false);
    setFeedback(
      res.ok ? { ok: true, msg: 'Deletion request cancelled.' } : { ok: false, msg: res.error || 'Could not cancel.' }
    );
  };

  return (
    <DashboardShell title="Security & Data">
      <div className="divide-y divide-[#E4E4E7] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
        {/* Gated TOTP MFA (no fake toggle!) */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[#09090B]">TOTP Multi-Factor Auth</h2>
              <Badge>Unavailable</Badge>
            </div>
            <p className="mt-1 text-xs text-[#71717A]">
              Authenticator enrollment is not wired to Supabase MFA APIs yet. Your account is protected by email-verified Supabase Auth.
            </p>
          </div>
          <Button size="sm" variant="outline" disabled>
            <Lock className="mr-1.5 h-3.5 w-3.5" /> Not yet enabled
          </Button>
        </div>

        {/* Gated Remote Session Revocation */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[#09090B]">Active Sessions</h2>
              <Badge>Unavailable</Badge>
            </div>
            <p className="mt-1 text-xs text-[#71717A]">
              Remote session listing and multi-device revocation require server-side admin session hooks. Use Sign out to end your current session.
            </p>
          </div>
        </div>

        {/* Real JSON Data Export */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h2 className="text-sm font-semibold text-[#09090B]">Export Account Data</h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Downloads a real JSON snapshot of your profile, orders, certificates, and support tickets.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={exportJson}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export JSON
          </Button>
        </div>

        {/* Real Account Deletion Request (DB table pending manual review, or mailto fallback) */}
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DC2626]">
                <ShieldAlert className="h-4 w-4" /> Request Account Deletion
              </h2>
              <p className="mt-1 text-xs text-[#71717A]">
                Submits a real request for manual review by our team — your account is not wiped silently from the browser.
              </p>
            </div>
            {deletionRequest && <Badge variant="amber">Pending manual review</Badge>}
          </div>

          {deletionRequest ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#D97706]/30 bg-[#FFFBEB] p-3.5 text-xs text-[#78350F]">
              <span>
                Requested on {new Date(deletionRequest.requested_at).toLocaleDateString()}. Status: pending manual review.
              </span>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => void handleCancelDeletion()}>
                Cancel request
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional reason for deletion request"
                className="text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => void handleRequestDeletion()}
                className="shrink-0 border-[#DC2626]/40 text-[#DC2626] hover:bg-[#DC2626]/6"
              >
                {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                Submit request
              </Button>
              <a
                href={`mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
                  `Account Deletion Request (@${profile.handle})`
                )}&body=${encodeURIComponent(`Please delete my BrainCells account (${profile.email}).`)}`}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 text-xs font-medium text-[#09090B] hover:bg-white"
              >
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
            </div>
          )}

          {feedback && (
            <p className={`text-xs ${feedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'}`}>
              {feedback.msg}
            </p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardDeveloperPage() {
  return (
    <DashboardShell title="Developer & API">
      <div className="space-y-6">
        <div className="rounded-[16px] border border-[#E4E4E7] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-lg font-semibold text-[#09090B]">
              API Key Management
            </h1>
            <Badge>Gated — API Gateway Pending</Badge>
          </div>
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#52525B]">
            Self-serve API key minting and revocation are disabled until the server-side key issuance gateway and SHA-256 verification endpoint are live. We do not generate placeholder keys in browser memory.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              to="/docs"
              className="inline-flex h-9 items-center rounded-full bg-[#09090B] px-4 text-xs font-medium text-white hover:bg-[#18181B]"
            >
              Read API docs
            </Link>
            <a
              href={`mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent('API Early Access Request')}`}
              className="inline-flex h-9 items-center rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-4 text-xs font-medium text-[#09090B] hover:bg-white"
            >
              Request early access
            </a>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardBillingPage() {
  const { profile, orders, ordersUnavailable } = useApp();

  const exportCsv = () => {
    const header = ['Receipt', 'Plan', 'Cycle', 'Currency', 'Total', 'Status', 'Payment ID', 'Date'];
    const rows = orders.map((o) => [
      o.receipt,
      o.plan_tier,
      o.billing_cycle,
      o.currency,
      (o.amount_minor / 100).toFixed(2),
      o.status,
      o.razorpay_payment_id ?? '',
      o.created_at,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `braincells-invoices-${profile.handle}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell title="Billing & Invoices">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#E4E4E7] bg-white p-5">
          <div>
            <p className="font-mono text-[10px] uppercase text-[#71717A]">Current Plan</p>
            <h1 className="font-display text-xl font-semibold capitalize text-[#09090B]">
              BrainCells {profile.planTier}
            </h1>
            <p className="mt-1 text-xs text-[#71717A]">
              Company name and optional GSTIN/Tax ID are captured per order on `/checkout`.
            </p>
          </div>
          <div className="bc-no-print flex flex-wrap gap-2">
            {orders.length > 0 && (
              <>
                <Button size="sm" variant="outline" onClick={exportCsv}>
                  <Download className="mr-1.5 h-3.5 w-3.5" /> CSV
                </Button>
                <Button size="sm" variant="outline" onClick={() => window.print()}>
                  <Printer className="mr-1.5 h-3.5 w-3.5" /> Print receipts
                </Button>
              </>
            )}
            <Link
              to="/pricing"
              className="inline-flex h-9 items-center rounded-full bg-[#09090B] px-4 text-xs font-medium text-white hover:bg-[#18181B]"
            >
              View plans
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="border-b border-[#E4E4E7] px-5 py-3.5">
            <h2 className="font-display text-sm font-semibold text-[#09090B]">
              Orders & Receipts
            </h2>
          </div>

          {ordersUnavailable ? (
            <div className="flex items-start gap-2.5 px-5 py-5 text-xs text-[#71717A]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                Order history RPC (`get_my_orders`) is not applied on Supabase yet. Apply `supabase/migrations/002_site_upgrades.sql` to enable live billing history.
              </span>
            </div>
          ) : orders.length === 0 ? (
            <p className="px-5 py-5 text-xs text-[#71717A]">
              No orders or invoices yet for {profile.email}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] uppercase text-[#71717A]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Receipt</th>
                    <th className="px-5 py-3 font-medium">Plan</th>
                    <th className="px-5 py-3 font-medium">Amount</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">GSTIN</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7]">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-5 py-3.5 font-mono text-[#09090B]">{o.receipt}</td>
                      <td className="px-5 py-3.5 capitalize">
                        {o.plan_tier} · {o.billing_cycle}
                      </td>
                      <td className="px-5 py-3.5 font-mono tabular-nums">
                        {formatMoney(o.amount_minor, o.currency)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant={
                            o.status === 'paid_verified' || o.status === 'captured'
                              ? 'emerald'
                              : o.status === 'failed'
                              ? 'crimson'
                              : 'default'
                          }
                        >
                          {o.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#71717A]">{o.gstin || '—'}</td>
                      <td className="px-5 py-3.5 text-[#71717A]">
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardTeamPage() {
  return (
    <DashboardShell title="Team">
      <div className="rounded-[16px] border border-[#E4E4E7] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-display text-lg font-semibold text-[#09090B]">
            Team Workspaces & RBAC
          </h1>
          <Badge>Unavailable — Pre-launch</Badge>
        </div>
        <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#52525B]">
          Multi-seat invitations, role assignment, and ownership transfers are disabled until organization backend workflows are live. Contact sales if you need team provisioning today.
        </p>
        <div className="mt-5">
          <Link
            to="/contact"
            className="inline-flex h-9 items-center rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-4 text-xs font-medium text-[#09090B] hover:bg-white"
          >
            Contact sales
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}

export function DashboardSupportPage() {
  const { createTicket, tickets } = useApp();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('General');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !msg.trim()) {
      setFeedback({ ok: false, text: 'Enter both a subject and a message.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    const res = await createTicket(subject, category, msg, { pathname: '/dashboard/support' });
    setBusy(false);
    if (res.ok) {
      setSubject('');
      setMsg('');
      setFeedback({ ok: true, text: `Ticket created (${res.id}).` });
    } else {
      setFeedback({ ok: false, text: res.error || 'Could not create ticket.' });
    }
  };

  return (
    <DashboardShell title="Support">
      <div className="space-y-6">
        <form
          onSubmit={submit}
          className="space-y-4 rounded-[16px] border border-[#E4E4E7] bg-white p-5"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Label htmlFor="tck-subject">Subject</Label>
              <Input
                id="tck-subject"
                placeholder="Brief summary"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="tck-cat">Category</Label>
              <select
                id="tck-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-xs text-[#09090B]"
              >
                <option>General</option>
                <option>Billing</option>
                <option>Bug Report</option>
                <option>Courses</option>
                <option>Security</option>
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="tck-msg">Message</Label>
            <Textarea
              id="tck-msg"
              placeholder="Describe the issue or question..."
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              className="mt-1"
            />
          </div>
          {feedback && (
            <p className={`text-xs ${feedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'}`}>
              {feedback.text}
            </p>
          )}
          <Button type="submit" size="sm" disabled={busy}>
            {busy && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            Submit ticket
          </Button>
        </form>

        <div className="overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
            <h2 className="font-display text-sm font-semibold text-[#09090B]">Your tickets</h2>
            <Link to="/support" className="text-xs font-medium text-[#2563EB] hover:underline">
              FAQ & troubleshooter
            </Link>
          </div>
          {tickets.length === 0 ? (
            <p className="px-5 py-5 text-xs text-[#71717A]">No support tickets yet.</p>
          ) : (
            <ul className="divide-y divide-[#E4E4E7]">
              {tickets.map((t) => (
                <li key={t.id} className="space-y-1.5 px-5 py-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#09090B]">{t.subject}</span>
                    <div className="flex items-center gap-2">
                      <Badge>{t.category}</Badge>
                      <Badge
                        variant={
                          t.status === 'resolved'
                            ? 'emerald'
                            : t.status === 'in_progress'
                            ? 'blue'
                            : 'default'
                        }
                      >
                        {t.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-[#52525B]">{t.message}</p>
                  <p className="font-mono text-[10px] text-[#71717A]">
                    Ref: {t.id} · {formatRelativeTime(t.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
