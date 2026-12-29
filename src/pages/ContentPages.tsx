import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, ChevronDown, Copy, ExternalLink, Loader2, Mail, Rss, Shield } from 'lucide-react';
import { Badge, Textarea } from '@/components/ui/primitives';
import { COMPANY } from '@/content/company';
import {
  BLOG_POSTS,
  CAREERS_ROLES,
  CHANGELOG_RELEASES,
  CHANGELOG_SEEN_KEY,
  LATEST_RELEASE_ID,
  estimateReadingTime,
  type CareerRole,
} from '@/content/siteContent';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

export function BlogPage() {
  const [cat, setCat] = useState<'All' | 'Research' | 'Security' | 'Payments'>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const posts = cat === 'All' ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === cat);

  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="bc-eyebrow">Blog</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
            Engineering Notes
          </h1>
          <p className="mt-2 max-w-[54ch] text-sm text-[#52525B]">
            Technical write-ups directly from Kestrel-126M, Postgres RLS, and Razorpay webhook architecture.
          </p>
        </div>
        <a
          href="/rss.xml"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
        >
          <Rss className="h-3.5 w-3.5 text-[#D97706]" /> RSS Feed
        </a>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {(['All', 'Research', 'Security', 'Payments'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-medium transition-colors',
              cat === c
                ? 'border-[#09090B] bg-[#09090B] text-white'
                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B]'
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Sticky TOC */}
        <aside className="hidden lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
            Contents
          </p>
          <ul className="mt-3 space-y-2 border-l border-[#E4E4E7] pl-3 text-xs">
            {posts.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`} className="text-[#52525B] transition-colors hover:text-[#09090B]">
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <div className="space-y-8 lg:col-span-9">
          {posts.map((post) => {
            const fullText = post.sections.map((s) => `${s.heading} ${s.body}`).join(' ');
            const anchorUrl = `${typeof window !== 'undefined' ? window.location.origin : COMPANY.siteUrl}/blog#${post.id}`;
            return (
              <article
                id={post.id}
                key={post.id}
                className="scroll-mt-24 rounded-[22px] border border-[#E4E4E7] bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge>{post.category}</Badge>
                    <span className="font-mono text-[11px] text-[#71717A]">{post.date}</span>
                    <span className="font-mono text-[11px] text-[#71717A]">
                      · {estimateReadingTime(fullText)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(anchorUrl).catch(() => {});
                      setCopiedId(post.id);
                      window.setTimeout(() => setCopiedId(null), 1200);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[10px] text-[#52525B] hover:text-[#09090B]"
                  >
                    {copiedId === post.id ? (
                      <Check className="h-3 w-3 text-[#059669]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedId === post.id ? 'Copied' : 'Copy link'}
                  </button>
                </div>

                <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-[#09090B]">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{post.summary}</p>

                <div className="mt-6 space-y-5 border-t border-[#E4E4E7] pt-5">
                  {post.sections.map((sec) => (
                    <section key={sec.id} id={`${post.id}-${sec.id}`}>
                      <h3 className="font-display text-base font-semibold text-[#09090B]">
                        {sec.heading}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#18181B]">{sec.body}</p>
                    </section>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ChangelogPage() {
  const [filter, setFilter] = useState<'All' | 'Platform' | 'Cliance' | 'Kestrel' | 'Nexora' | 'Owl'>('All');

  useEffect(() => {
    try {
      localStorage.setItem(CHANGELOG_SEEN_KEY, LATEST_RELEASE_ID);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const list =
    filter === 'All'
      ? CHANGELOG_RELEASES
      : CHANGELOG_RELEASES.filter((r) => r.products.includes(filter));

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="bc-eyebrow">Changelog</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
            Release Hub
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Shipped milestones across the BrainCells platform and ecosystem.
          </p>
        </div>
        <a
          href="/changelog.json"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 font-mono text-xs text-[#09090B] hover:bg-[#FAFAFA]"
        >
          changelog.json <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {(['All', 'Platform', 'Cliance', 'Kestrel', 'Nexora', 'Owl'] as const).map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setFilter(tag)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
              filter === tag
                ? 'border-[#09090B] bg-[#09090B] text-white'
                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B]'
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="mt-10 divide-y divide-[#E4E4E7] rounded-[22px] border border-[#E4E4E7] bg-white">
        {list.map((rel) => (
          <article key={rel.id} className="p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="obsidian">{rel.id}</Badge>
              <span className="font-mono text-[11px] text-[#71717A]">{rel.date}</span>
              {rel.products.map((p) => (
                <Badge key={p}>{p}</Badge>
              ))}
            </div>
            <h2 className="mt-3 font-display text-lg font-semibold text-[#09090B]">{rel.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">{rel.summary}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function CareersPage() {
  const [team, setTeam] = useState<'All' | CareerRole['team']>('All');
  const [mode, setMode] = useState<'All' | CareerRole['mode']>('All');
  const [expanded, setExpanded] = useState<string | null>(CAREERS_ROLES[0].title);

  const filtered = CAREERS_ROLES.filter(
    (r) => (team === 'All' || r.team === team) && (mode === 'All' || r.mode === mode)
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <p className="bc-eyebrow">Careers</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        Talent Board
      </h1>
      <p className="mt-2 max-w-[54ch] text-sm text-[#52525B]">
        Remote-first collaborations across engineering, design, research, and media. Open-pitch inquiries are always welcome.
      </p>

      <div className="mt-7 flex flex-wrap gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Engineering', 'Design', 'Research', 'Media'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTeam(t)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium',
                team === t
                  ? 'border-[#09090B] bg-[#09090B] text-white'
                  : 'border-[#E4E4E7] bg-white text-[#52525B]'
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {(['All', 'Remote', 'Async'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                'rounded-full border px-3 py-1 font-mono text-[11px]',
                mode === m
                  ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]'
                  : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]'
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-[18px] border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-8 text-center text-xs text-[#52525B]">
            No roles match those filters right now. Send an open pitch to{' '}
            <a href={`mailto:${COMPANY.supportEmail}`} className="font-medium text-[#2563EB] hover:underline">
              {COMPANY.supportEmail}
            </a>
            .
          </div>
        ) : (
          filtered.map((role) => {
            const isOpen = expanded === role.title;
            return (
              <div
                key={role.title}
                className="overflow-hidden rounded-[18px] border border-[#E4E4E7] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : role.title)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-semibold text-[#09090B]">
                        {role.title}
                      </span>
                      <Badge>{role.team}</Badge>
                      <Badge>{role.type}</Badge>
                      <Badge variant="emerald">{role.mode}</Badge>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[#71717A]">{role.stack}</p>
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-[#71717A] transition-transform',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="flex flex-col justify-between gap-4 border-t border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:flex-row sm:items-center">
                    <p className="max-w-[54ch] text-xs leading-relaxed text-[#52525B]">
                      {role.description}
                    </p>
                    <a
                      href={`mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
                        `Role Inquiry: ${role.title}`
                      )}`}
                      className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white"
                    >
                      <Mail className="h-3.5 w-3.5" /> Apply via email
                    </a>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function SecurityPage() {
  const { isAuthenticated, createTicket } = useApp();
  const [report, setReport] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submitDisclosure = async () => {
    if (!report.trim()) return;
    setBusy(true);
    setErr(null);
    const res = await createTicket('Security Disclosure', 'Security', report.trim(), {
      pathname: '/security',
    });
    setBusy(false);
    if (res.ok) {
      setSent(true);
      setReport('');
    } else {
      setErr(res.error || 'Could not log disclosure.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <p className="bc-eyebrow">Security</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        Security & Responsible Disclosure
      </h1>
      <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#52525B]">
        BrainCells treats Postgres Row-Level Security and server-side HMAC verification as hard boundaries — never client-side UI checks.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          {
            title: 'Postgres Row-Level Security',
            desc: 'All sensitive tables (payment_orders, razorpay_webhook_events, certificates) deny direct client writes and restrict reads strictly via policies or hardened RPCs.',
          },
          {
            title: 'Constant-Time Payment Verification',
            desc: 'Orders compute totals strictly in server-side integer minor units and verify HMAC-SHA256 signatures over raw webhook bodies before state transitions.',
          },
          {
            title: 'Token-Gated Receipts & Certificates',
            desc: 'Order receipts require a SHA-256 hashed status token, and public certificate lookups match exact BC-YYYY-XXXXXXXX codes without exposing emails.',
          },
          {
            title: 'RFC 9116 security.txt',
            desc: 'Automated scanners can read our live contact policy at /.well-known/security.txt.',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-[18px] border border-[#E4E4E7] bg-white p-5">
            <Shield className="h-4 w-4 text-[#059669]" />
            <h2 className="mt-3 font-display text-sm font-semibold text-[#09090B]">{item.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-4 rounded-[22px] border border-[#E4E4E7] bg-[#FAFAFA] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#09090B]">
            Report a vulnerability
          </h2>
          <a
            href="/.well-known/security.txt"
            className="font-mono text-[11px] text-[#2563EB] hover:underline"
          >
            /.well-known/security.txt
          </a>
        </div>

        {isAuthenticated ? (
          <div className="space-y-3">
            <Textarea
              rows={3}
              value={report}
              onChange={(e) => setReport(e.target.value)}
              placeholder="Include affected URL/endpoint, reproduction steps, and expected impact..."
              className="bg-white text-xs"
            />
            {err && <p className="text-xs text-[#DC2626]">{err}</p>}
            {sent && (
              <p className="inline-flex items-center gap-1.5 text-xs text-[#059669]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Report logged securely in your support tickets.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || !report.trim()}
                onClick={() => void submitDisclosure()}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white disabled:opacity-50"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Submit disclosure
              </button>
              <Link to="/dashboard/support" className="inline-flex h-9 items-center rounded-full border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B]">
                View tickets
              </Link>
            </div>
          </div>
        ) : (
          <a
            href={`mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
              'Security Vulnerability Report — BrainCells'
            )}`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white"
          >
            <Mail className="h-3.5 w-3.5" /> Email {COMPANY.supportEmail}
          </a>
        )}
      </div>
    </div>
  );
}
