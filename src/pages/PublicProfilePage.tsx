import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award, Check, Copy, ExternalLink, Loader2, Lock } from 'lucide-react';
import ProfileCard from '@/components/reactbits/ProfileCard';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { MaskedAvatars } from '@/components/vengeance/masked-avatars';
import { useApp } from '@/contexts/AppContext';
import { hasTier, type PlanTier } from '@/lib/entitlements';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { TEAM_ROSTER } from '@/content/siteData';

interface PublicSummary {
  private: boolean;
  visibility?: string;
  handle: string;
  display_name?: string;
  role_title?: string;
  bio?: string;
  badges?: string[];
  plan_tier?: PlanTier;
  certificates?: {
    certificate_code: string;
    course_slug: string;
    course_title: string;
    course_duration: string;
    issued_at: string;
  }[];
  projects?: {
    course_slug: string;
    live_url: string;
    repo_url: string | null;
    notes: string;
  }[];
}

export function PublicProfilePage() {
  const { handle } = useParams<{ handle: string }>();
  const { isAuthenticated, profile } = useApp();
  const cleanHandle = (handle ?? '').replace(/^@/, '').toLowerCase();

  const [summary, setSummary] = useState<PublicSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(isSupabaseConfigured));
  const [copied, setCopied] = useState(false);

  const isOwner = isAuthenticated && profile.handle.toLowerCase() === cleanHandle;

  useEffect(() => {
    if (!cleanHandle || !isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    supabase.rpc('get_public_profile_summary', { p_handle: cleanHandle }).then(({ data, error }) => {
      if (!active) return;
      if (!error && data) {
        setSummary(data as PublicSummary);
      } else {
        setSummary(null);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [cleanHandle]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-xs text-[#71717A]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading profile…
      </div>
    );
  }

  if (summary?.private && !isOwner) {
    return (
      <div className="mx-auto max-w-md px-4 py-28 text-center">
        <Lock className="mx-auto h-7 w-7 text-[#71717A]" />
        <h1 className="mt-3 font-display text-2xl font-semibold text-[#09090B]">
          Private profile
        </h1>
        <p className="mt-2 text-xs text-[#52525B]">
          @{summary.handle} has set their BrainCells profile to private.
        </p>
      </div>
    );
  }

  const resolvedName = summary?.display_name || (isOwner ? profile.displayName : null);
  if (!resolvedName) {
    return (
      <div className="mx-auto max-w-md px-4 py-28 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#09090B]">Profile not found</h1>
        <p className="mt-2 text-xs text-[#52525B]">
          No public BrainCells profile exists for @{cleanHandle || 'unknown'}.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex h-9 items-center rounded-full bg-[#09090B] px-5 text-xs font-medium text-white"
        >
          Back home
        </Link>
      </div>
    );
  }

  const resolvedTier: PlanTier = summary?.plan_tier || (isOwner ? profile.planTier : 'free');
  const resolvedRole = summary?.role_title || (isOwner ? profile.roleTitle : 'Builder');
  const resolvedBio = summary?.bio || (isOwner ? profile.bio : '');
  const pro = hasTier(resolvedTier, 'pro');
  const initials = resolvedName.slice(0, 2).toUpperCase();
  const certs = summary?.certificates ?? [];
  const projects = summary?.projects ?? [];

  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://braincells-org.pages.dev'}/u/@${cleanHandle}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="grid items-start gap-8 md:grid-cols-12">
        <div className="flex flex-col items-center gap-4 md:col-span-5">
          <ProfileCard
            variant={pro ? 'pro' : 'light'}
            initials={initials}
            categoryBadge={pro ? 'Pro Pass' : 'BrainCells ID'}
            verifiedBadge={pro ? 'Verified' : undefined}
            name={resolvedName}
            title={resolvedBio || resolvedRole}
            handle={cleanHandle}
            tags={[resolvedRole, `${resolvedTier.toUpperCase()} Tier`]}
            status={pro ? 'Pro Active' : 'Member'}
            statusColor={pro ? '#059669' : '#2563EB'}
            contactText={isOwner ? 'Edit Profile' : 'Courses'}
            contactHref={isOwner ? '/dashboard/profile' : '/courses'}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(shareUrl).catch(() => {});
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1400);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied link' : 'Copy share link'}
            </button>
            {isOwner && (
              <Button variant="outline" size="sm" asChild>
                <Link to="/dashboard/profile">Edit</Link>
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-6 md:col-span-7">
          <section className="rounded-[20px] border border-[#E4E4E7] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 font-display text-base font-semibold text-[#09090B]">
                <Award className="h-4 w-4 text-[#059669]" /> Verified Certificates
              </h2>
              <Badge>{certs.length}</Badge>
            </div>
            {certs.length === 0 ? (
              <p className="mt-3 text-xs text-[#71717A]">No public certificates earned yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E4E4E7]">
                {certs.map((c) => (
                  <li key={c.certificate_code} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#09090B]">{c.course_title}</p>
                      <p className="font-mono text-[10px] text-[#71717A]">
                        {c.certificate_code} · {c.course_duration}
                      </p>
                    </div>
                    <Link
                      to={`/verify-certificate/${encodeURIComponent(c.certificate_code)}`}
                      className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
                    >
                      Verify <ExternalLink className="h-3 w-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[20px] border border-[#E4E4E7] bg-white p-6">
            <h2 className="font-display text-base font-semibold text-[#09090B]">
              Shipped Projects
            </h2>
            {projects.length === 0 ? (
              <p className="mt-3 text-xs text-[#71717A]">No opt-in project links shared yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {projects.map((proj) => (
                  <li
                    key={proj.course_slug + proj.live_url}
                    className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 text-xs"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                      {proj.course_slug}
                    </p>
                    {proj.notes && <p className="mt-1 text-[#18181B]">{proj.notes}</p>}
                    <div className="mt-2.5 flex flex-wrap gap-4">
                      <a
                        href={proj.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
                      >
                        Live site <ExternalLink className="h-3 w-3" />
                      </a>
                      {proj.repo_url && (
                        <a
                          href={proj.repo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#09090B] hover:underline"
                        >
                          Source <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export function PublicOrgPage() {
  const { slug } = useParams<{ slug: string }>();
  const isBrainCells = !slug || slug.replace(/^@/, '').toLowerCase() === 'braincells';

  if (!isBrainCells) {
    return (
      <div className="mx-auto max-w-md px-4 py-28 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#09090B]">
          Organization not found
        </h1>
        <p className="mt-2 text-xs text-[#52525B]">
          Public organization pages are currently limited to @braincells.
        </p>
        <Link
          to="/about"
          className="mt-5 inline-flex h-9 items-center rounded-full bg-[#09090B] px-5 text-xs font-medium text-white"
        >
          About BrainCells
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] border border-[#E4E4E7] bg-white p-8">
        <div>
          <Badge variant="emerald">Verified Studio</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
            BrainCells
          </h1>
          <p className="mt-1 font-mono text-xs text-[#71717A]">/org/@braincells</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#52525B]">
            Independent software and AI organization behind Cliance, Kestrel-126M, Nexora, and Owl.
          </p>
        </div>
        <MaskedAvatars
          size={44}
          avatars={TEAM_ROSTER.map((m) => ({ name: m.name, avatar: m.avatarUrl ?? '' }))}
        />
      </div>
    </div>
  );
}
