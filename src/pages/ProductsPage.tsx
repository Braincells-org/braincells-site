import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Terminal,
  SlidersHorizontal,
  UserCheck,
  Command as CommandIcon,
  Code2,
  Palette,
  Film,
} from 'lucide-react';
import { LocalSubNav } from '@/components/LocalSubNav';
import BlurText from '@/components/reactbits/BlurText';
import PixelCard from '@/components/reactbits/PixelCard';
import ProfileCard from '@/components/reactbits/ProfileCard';
import TextLoop from '@/components/reactbits/TextLoop';
import TextType from '@/components/reactbits/TextType';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import AgentGate, { type AccessDecision } from '@/components/reactbits/AgentGate';
import SourceStack from '@/components/reactbits/SourceStack';
import PeekRating from '@/components/reactbits/PeekRating';
import { MaskedAvatars } from '@/components/vengeance/masked-avatars';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { CLIANCE_PREVIEW_CATEGORIES, KESTREL_SPECS, PRODUCTS } from '@/content/siteData';
import { KESTREL_SAMPLE_REPLAY, KESTREL_SNIPPETS, OWL_SHORTCUTS } from '@/content/siteContent';
import { RoadmapStrip } from '@/components/RoadmapStrip';
import { useApp, type DocsLang } from '@/contexts/AppContext';
import { GITHUB_ORG_URL } from '@/lib/supabase';

const svgAvatar = (initials: string, bg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="${bg}"/><text x="60" y="72" font-family="sans-serif" font-size="38" font-weight="700" fill="white" text-anchor="middle">${initials}</text></svg>`
  )}`;

const NEXORA_SOURCES = [
  {
    publisher: 'Postgres',
    title: 'Row-Level Security Policies',
    href: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html',
    excerpt: 'Policies restrict row visibility and mutation strictly inside the database engine.',
    color: '#0D9488',
  },
  {
    publisher: 'BrainCells',
    title: 'Kestrel-126M Architecture',
    href: '/research',
    excerpt: '18 layers, d_model = 768, 12Q/4KV GQA, 1,024 context window, 16,384 BPE tokenizer.',
    color: '#2563EB',
  },
  {
    publisher: 'GitHub',
    title: 'Braincells-org Repositories',
    href: GITHUB_ORG_URL,
    excerpt: 'Public engineering notes, architecture definitions, and platform updates.',
    color: '#18181B',
  },
];

const OWL_ACTIONS = [
  {
    id: 'switch',
    label: 'Switch workspace',
    shortcut: '⌘1',
    icon: Terminal,
    detail: 'Move between Personal and Organization workspaces without re-authenticating.',
  },
  {
    id: 'prefs',
    label: 'Sync preferences',
    shortcut: '⌘2',
    icon: SlidersHorizontal,
    detail: 'Share reduced motion, UI density, and accent preferences across BrainCells apps.',
  },
  {
    id: 'identity',
    label: 'Open BrainCells ID',
    shortcut: '⌘3',
    icon: UserCheck,
    detail: 'Manage active sessions, TOTP MFA, scoped API keys, and profile visibility.',
  },
];

export function ProductsIndexPage() {
  const [audience, setAudience] = useState<'all' | 'builders' | 'teams'>('all');
  const shown =
    audience === 'all'
      ? PRODUCTS
      : audience === 'builders'
      ? PRODUCTS.filter((p) => p.slug === 'kestrel' || p.slug === 'nexora' || p.slug === 'owl')
      : PRODUCTS.filter((p) => p.slug === 'cliance' || p.slug === 'owl');

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <p className="bc-eyebrow">Products</p>
        <BlurText
          text="Four tools. One BrainCells ID."
          animateBy="words"
          className="mt-3 max-w-2xl font-display text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#09090B]"
        />
        <div className="mt-6 flex flex-wrap gap-2">
          {([
            ['all', 'All'],
            ['builders', 'Developers & Researchers'],
            ['teams', 'Clients & Studios'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setAudience(key)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                audience === key ? 'border-[#09090B] bg-[#09090B] text-white' : 'border-[#E4E4E7] bg-white text-[#52525B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {shown.map((p) => (
            <PixelCard
              key={p.slug}
              theme="light"
              colors={p.pixelColors}
              gap={8}
              radius={24}
              className="h-[300px] w-full min-w-0"
            >
              <div className="relative z-10 flex h-full flex-col justify-between p-8 text-left">
                <div>
                  <span
                    className="font-mono text-[11px] uppercase tracking-[0.16em]"
                    style={{ color: p.signature }}
                  >
                    {p.eyebrow} · {p.stage}
                  </span>
                  <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
                    {p.name}
                  </h2>
                  <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-[#71717A]">
                    {p.description}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    to={`/products/${p.slug}`}
                    className="bc-link-arrow inline-flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline"
                  >
                    Explore {p.name} <ChevronRight className="h-4 w-4" />
                  </Link>
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#71717A] hover:text-[#09090B]"
                    >
                      Open live <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </PixelCard>
          ))}
        </div>
      </section>
      <RoadmapStrip />
      <TextLoop
        text="CLIANCE · KESTREL-126M · NEXORA · OWL"
        ribbon
        ribbonColor="#09090B"
        color="#FFFFFF"
      />
    </div>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { defaultDocsLang, setDefaultDocsLang } = useApp();
  const p = PRODUCTS.find((x) => x.slug === slug) ?? PRODUCTS[0];

  // Product-specific interactive state
  const [scopeDecision, setScopeDecision] = useState<AccessDecision>(null);
  const [cat, setCat] = useState<'Editors' | 'Web Devs' | 'UI/UX'>('Web Devs');
  const [activeCiteIdx, setActiveCiteIdx] = useState<number>(0);
  const [owlActionId, setOwlActionId] = useState<string>('switch');

  const selectedCategory =
    CLIANCE_PREVIEW_CATEGORIES.find((c) => c.category === cat) ?? CLIANCE_PREVIEW_CATEGORIES[0];
  const selectedOwl = OWL_ACTIONS.find((a) => a.id === owlActionId) ?? OWL_ACTIONS[0];

  const scopeLabel =
    scopeDecision === 'allow'
      ? 'Scope approved · inference ready'
      : scopeDecision === 'deny'
      ? 'Scope denied · access blocked'
      : 'Awaiting scope approval';

  const scopeStatus =
    scopeDecision === 'allow' ? 'done' : scopeDecision === 'deny' ? 'error' : 'working';

  return (
    <div className="bg-white">
      <LocalSubNav
        title={p.name}
        accentColor={p.signature}
        links={[
          { label: 'Overview', href: '#overview' },
          { label: 'Features', href: '#features' },
          { label: 'Tech Specs', href: '#specs' },
          { label: 'Pricing', href: '/pricing' },
        ]}
        cta={
          p.liveUrl
            ? { label: 'Open Live App', to: p.liveUrl, external: true, variant: 'outline' }
            : { label: 'View Pricing', to: '/pricing', variant: 'outline' }
        }
      />

      {/* 1. Crisp Hero Header */}
      <section id="overview" className="mx-auto max-w-5xl px-4 pt-16 pb-10 text-center sm:px-6">
        <p
          className="font-mono text-[12px] uppercase tracking-[0.2em]"
          style={{ color: p.signature }}
        >
          {p.eyebrow} · {p.stage}
        </p>
        <h1
          className="mt-3 font-display text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.04em]"
          style={{ color: '#09090B' }}
        >
          {p.name}
          <span style={{ color: p.signature }}>.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-balance text-[19px] leading-[1.45] text-[#71717A]">
          {p.tagline}
        </p>
      </section>

      {/* 2. Single-Border Unified Stage Frame (NO double borders!) */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="w-full rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:p-6">
          {/* /products/kestrel */}
          {p.slug === 'kestrel' && (
            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-[14px] border border-[#27272A] bg-[#09090B] p-6 text-white lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
                      Kestrel-126M Workbench
                    </span>
                    <span className="rounded-full border border-[#27272A] bg-[#18181B] px-2.5 py-0.5 font-mono text-[10px] text-[#D4D4D8]">
                      PyTorch · Scratch
                    </span>
                  </div>
                  <div className="mt-5 font-mono text-xs leading-relaxed text-white">
                    <TextType
                      text={[
                        'kestrel info --layers 18 --d-model 768 --gqa 12:4',
                        'kestrel tokenizer --vocab 16384 --type bpe',
                      ]}
                      prefix="$ "
                      prefixColor="#2563EB"
                      cursorStyle="bar"
                      cursorColor="#2563EB"
                      deleteMode="select"
                    />
                  </div>
                  <p className="mt-5 rounded-[10px] border border-[#27272A] bg-[#111113] px-3.5 py-2.5 font-mono text-[11px] text-[#A1A1AA]">
                    ~126M params · 18 layers · d_model 768 · 16,384 BPE · 1,024 ctx
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[#27272A] pt-4">
                  <LatticeLoader
                    label={scopeLabel}
                    doneLabel="Scope approved · inference ready"
                    errorLabel="Scope denied · access blocked"
                    status={scopeStatus}
                    showTimer={false}
                    color="#2563EB"
                    doneColor="#059669"
                    errorColor="#DC2626"
                  />
                </div>
              </div>

              <div className="flex h-full flex-col justify-between rounded-[14px] border border-[#E4E4E7] bg-white p-5 lg:col-span-5">
                <div className="flex flex-1 items-center justify-center">
                  <AgentGate
                    title="Approve Kestrel-126M Scope"
                    description="Allow this scoped session key to query /v1/kestrel/complete."
                    icon={
                      <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#2563EB]/10 text-[#2563EB]">
                        <ShieldCheck className="h-6 w-6" />
                      </span>
                    }
                    decision={scopeDecision}
                    onDecision={(d) => setScopeDecision(d)}
                    surfaceColor="#FAFAFA"
                    color="#09090B"
                    folderColor="#2563EB"
                    className="w-full"
                    style={{ boxShadow: 'none' }}
                  />
                </div>
                <p className="mt-4 border-t border-[#E4E4E7] pt-3 text-center font-mono text-[10px] text-[#71717A]">
                  Evaluations in progress · No synthetic latency figures
                </p>
              </div>
            </div>
          )}

          {/* /products/cliance */}
          {p.slug === 'cliance' && (
            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-[14px] border border-[#E4E4E7] bg-white p-5 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FAFAFA] p-1">
                      {(['Editors', 'Web Devs', 'UI/UX'] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCat(c)}
                          className={`relative rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                            cat === c ? 'text-white' : 'text-[#71717A] hover:text-[#09090B]'
                          }`}
                        >
                          {cat === c && (
                            <motion.span
                              layoutId="cliance-stage-pill"
                              transition={APPLE_SPRING}
                              className="absolute inset-0 rounded-full bg-[#6366F1]"
                            />
                          )}
                          <span className="relative z-10">{c}</span>
                        </button>
                      ))}
                    </div>
                    <MaskedAvatars
                      size={36}
                      avatars={CLIANCE_PREVIEW_CATEGORIES.map((c) => ({
                        name: c.name,
                        avatar: svgAvatar(c.initials, c.color),
                      }))}
                    />
                  </div>

                  <div className="mt-5">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={selectedCategory.handle}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={APPLE_SPRING}
                        className="space-y-3"
                      >
                        <div className="flex items-center justify-between rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-semibold text-white"
                              style={{ backgroundColor: selectedCategory.color }}
                            >
                              {selectedCategory.initials}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#09090B]">
                                {selectedCategory.name}
                              </p>
                              <p className="text-xs text-[#71717A]">{selectedCategory.role}</p>
                            </div>
                          </div>
                          <PeekRating defaultValue={0} activeColor="#D97706" size={18} />
                        </div>
                        <div className="rounded-[12px] border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#71717A]">
                          Filter by discipline, inspect verified BrainCells Plus/Pro badges, and review star rankings inside Cliance.
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E4E4E7] pt-4">
                  <span className="font-mono text-[10px] text-[#71717A]">
                    Live category filter workflow
                  </span>
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#6366F1] hover:underline"
                    >
                      Open live app <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex h-full items-center justify-center rounded-[14px] border border-[#E4E4E7] bg-white p-5 lg:col-span-5">
                <ProfileCard
                  variant="light"
                  accentColor="#6366F1"
                  categoryBadge={selectedCategory.name}
                  verifiedBadge="Cliance Verified"
                  icon={
                    cat === 'Editors' ? (
                      <Film className="h-4 w-4" />
                    ) : cat === 'UI/UX' ? (
                      <Palette className="h-4 w-4" />
                    ) : (
                      <Code2 className="h-4 w-4" />
                    )
                  }
                  name={selectedCategory.name}
                  title={
                    cat === 'Editors'
                      ? 'Shortlisted editors for launch films, product demos, and tight technical cuts.'
                      : cat === 'UI/UX'
                      ? 'Product and systems designers focused on crisp interfaces and prototypes.'
                      : 'Engineers shipping frontend, full-stack, and edge-deployed web products.'
                  }
                  tags={selectedCategory.role.split(' · ')}
                  handle="@cliance"
                  status="Live on Cliance"
                  statusColor="#059669"
                  contactText="Open Cliance"
                  contactHref={p.liveUrl}
                />
              </div>
            </div>
          )}

          {/* /products/nexora */}
          {p.slug === 'nexora' && (
            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-[14px] border border-[#E4E4E7] bg-white p-5 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#0D9488]">
                      Research Synthesis Preview
                    </span>
                    <LatticeLoader
                      label="Ready"
                      showTimer={false}
                      color="#0D9488"
                      cellSize={4}
                      gap={2}
                    />
                  </div>
                  <div className="mt-4 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3 font-mono text-xs text-[#09090B]">
                    <TextType
                      text={['How does BrainCells enforce plan tiers and model specs?']}
                      prefix="nexora> "
                      prefixColor="#0D9488"
                      cursorStyle="bar"
                      cursorColor="#0D9488"
                      loop={false}
                    />
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-[#18181B]">
                    Plan entitlements are evaluated inside Postgres Row-Level Security{' '}
                    <button
                      type="button"
                      data-source-chip
                      onClick={() => setActiveCiteIdx(0)}
                      className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                        activeCiteIdx === 0
                          ? 'bg-[#0D9488] text-white'
                          : 'bg-[#0D9488]/10 text-[#0D9488]'
                      }`}
                    >
                      [1]
                    </button>
                    . Kestrel-126M uses an 18-layer PyTorch Transformer with grouped-query attention{' '}
                    <button
                      type="button"
                      data-source-chip
                      onClick={() => setActiveCiteIdx(1)}
                      className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                        activeCiteIdx === 1
                          ? 'bg-[#0D9488] text-white'
                          : 'bg-[#0D9488]/10 text-[#0D9488]'
                      }`}
                    >
                      [2]
                    </button>
                    , and public engineering updates live in the organization repositories{' '}
                    <button
                      type="button"
                      data-source-chip
                      onClick={() => setActiveCiteIdx(2)}
                      className={`inline-flex rounded px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                        activeCiteIdx === 2
                          ? 'bg-[#0D9488] text-white'
                          : 'bg-[#0D9488]/10 text-[#0D9488]'
                      }`}
                    >
                      [3]
                    </button>
                    .
                  </p>
                </div>
                <p className="mt-6 border-t border-[#E4E4E7] pt-3 font-mono text-[10px] text-[#71717A]">
                  Click any citation chip or source card to cross-highlight.
                </p>
              </div>

              <div className="flex h-full flex-col justify-between rounded-[14px] border border-[#E4E4E7] bg-white p-5 lg:col-span-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                  Source Stack
                </span>
                <div className="my-auto flex justify-center py-4">
                  <SourceStack
                    key={`nexora-ss-${activeCiteIdx}`}
                    label="references"
                    defaultOpen
                    defaultIndex={activeCiteIdx}
                    onSourceChange={(i) => setActiveCiteIdx(i)}
                    width={360}
                    surfaceColor="#FAFAFA"
                    color="#09090B"
                    sources={NEXORA_SOURCES}
                  />
                </div>
                <p className="border-t border-[#E4E4E7] pt-3 text-center font-mono text-[10px] text-[#71717A]">
                  Selected: [{activeCiteIdx + 1}] {NEXORA_SOURCES[activeCiteIdx].publisher}
                </p>
              </div>
            </div>
          )}

          {/* /products/owl */}
          {p.slug === 'owl' && (
            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-[14px] border border-[#E4E4E7] bg-white p-5 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D97706]">
                      <CommandIcon className="h-3.5 w-3.5" /> Command Preview
                    </span>
                    <kbd className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A]">
                      ⌘K
                    </kbd>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    {OWL_ACTIONS.map((action) => {
                      const active = owlActionId === action.id;
                      const Icon = action.icon;
                      return (
                        <button
                          key={action.id}
                          type="button"
                          onClick={() => setOwlActionId(action.id)}
                          className="relative flex w-full items-center justify-between rounded-[10px] px-3.5 py-3 text-left text-sm transition-colors"
                        >
                          {active && (
                            <motion.span
                              layoutId="owl-cmd-pill"
                              transition={APPLE_SPRING}
                              className="absolute inset-0 rounded-[10px] border border-[#D97706]/30 bg-[#D97706]/8"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-2.5 font-medium text-[#09090B]">
                            <Icon className={`h-4 w-4 ${active ? 'text-[#D97706]' : 'text-[#71717A]'}`} />
                            {action.label}
                          </span>
                          <kbd className="relative z-10 font-mono text-[10px] text-[#71717A]">
                            {action.shortcut}
                          </kbd>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="mt-5 border-t border-[#E4E4E7] pt-3 text-xs text-[#71717A]">
                  {selectedOwl.detail}
                </p>
              </div>

              <div className="flex h-full flex-col justify-between rounded-[14px] border border-[#E4E4E7] bg-white p-5 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                      BrainCells ID Sync
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669]/25 bg-[#059669]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#059669]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                      SSO Ready
                    </span>
                  </div>
                  <div className="mt-5 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7] text-xs">
                    <div className="flex items-center justify-between py-3">
                      <span className="text-[#71717A]">Identity Provider</span>
                      <span className="font-medium text-[#09090B]">BrainCells ID</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-[#71717A]">Access Boundary</span>
                      <span className="font-mono text-[#09090B]">Postgres RLS</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="text-[#71717A]">Product Stage</span>
                      <span className="font-mono text-[#D97706]">In Development</span>
                    </div>
                  </div>
                </div>
                <Link
                  to="/contact"
                  className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-full border border-[#E4E4E7] bg-[#FAFAFA] text-xs font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-white"
                >
                  Contact team
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Consistent 3-Column Feature Bento (aligned to max-w-6xl) */}
      <section id="features" className="border-y border-[#E4E4E7] bg-[#FAFAFA] py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 sm:px-6 md:grid-cols-3">
          {p.highlights.map((h, i) => (
            <div
              key={h}
              className="w-full rounded-[20px] border border-[#E4E4E7] bg-white p-6"
            >
              <span className="font-mono text-xs" style={{ color: p.signature }}>
                0{i + 1}
              </span>
              <p className="mt-3 text-sm font-medium leading-relaxed text-[#09090B]">{h}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Consistent 2-Column Hairline Tech Specs Table (aligned to max-w-6xl) */}
      <section id="specs" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <p className="bc-eyebrow">Specifications</p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
          Technical Specifications
        </h2>
        <div className="mt-8 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
          {p.slug === 'kestrel' ? (
            <>
              {KESTREL_SPECS.map((s) => (
                <div key={s.label} className="grid grid-cols-1 gap-1 py-4 text-sm sm:grid-cols-2 sm:gap-4">
                  <span className="font-medium text-[#52525B]">{s.label}</span>
                  <span className="font-mono text-[#09090B]">
                    {s.value}{' '}
                    <span className="font-sans text-xs text-[#71717A]">· {s.detail}</span>
                  </span>
                </div>
              ))}
              <div className="grid grid-cols-1 gap-1 py-4 text-sm sm:grid-cols-2 sm:gap-4">
                <span className="font-medium text-[#52525B]">Benchmarks</span>
                <span className="font-mono text-[#09090B]">Evaluations in progress</span>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-1 py-4 text-sm sm:grid-cols-2 sm:gap-4">
                <span className="font-medium text-[#52525B]">Authentication</span>
                <span className="text-[#09090B]">BrainCells ID (SSO)</span>
              </div>
              <div className="grid grid-cols-1 gap-1 py-4 text-sm sm:grid-cols-2 sm:gap-4">
                <span className="font-medium text-[#52525B]">Enforcement</span>
                <span className="text-[#09090B]">Postgres Row-Level Security</span>
              </div>
              <div className="grid grid-cols-1 gap-1 py-4 text-sm sm:grid-cols-2 sm:gap-4">
                <span className="font-medium text-[#52525B]">Stage</span>
                <span className="font-mono text-[#09090B]">{p.stage}</span>
              </div>
              <div className="grid grid-cols-1 gap-1 py-4 text-sm sm:grid-cols-2 sm:gap-4">
                <span className="font-medium text-[#52525B]">Source & Updates</span>
                <a
                  href={GITHUB_ORG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[#2563EB] hover:underline"
                >
                  github.com/Braincells-org
                </a>
              </div>
            </>
          )}
        </div>

        {p.slug === 'kestrel' && (
          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            <div className="rounded-[18px] border border-[#E4E4E7] bg-[#FAFAFA] p-6 lg:col-span-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#2563EB]">
                Sample Replay — Not Live Inference
              </p>
              <p className="mt-3 text-xs font-semibold text-[#09090B]">{KESTREL_SAMPLE_REPLAY.prompt}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#52525B]">{KESTREL_SAMPLE_REPLAY.output}</p>
              <p className="mt-4 font-mono text-[10px] text-[#71717A]">{KESTREL_SAMPLE_REPLAY.note}</p>
              <Link to="/research" className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline">
                Read full model card <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="overflow-hidden rounded-[18px] border border-[#27272A] bg-[#09090B] lg:col-span-6">
              <div className="flex items-center gap-1 border-b border-[#27272A] px-4 py-2.5 font-mono text-[10px]">
                {(['curl', 'js', 'python'] as DocsLang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setDefaultDocsLang(l)}
                    className={`rounded-full px-2.5 py-0.5 ${defaultDocsLang === l ? 'bg-white text-[#09090B]' : 'text-[#A1A1AA]'}`}
                  >
                    {l === 'js' ? 'JS' : l === 'python' ? 'Python' : 'curl'}
                  </button>
                ))}
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-[#F4F4F5]">
                <code>{KESTREL_SNIPPETS[defaultDocsLang]}</code>
              </pre>
            </div>
          </div>
        )}

        {p.slug === 'owl' && (
          <div className="mt-10 rounded-[18px] border border-[#E4E4E7] bg-[#FAFAFA] p-6">
            <p className="bc-eyebrow">Keyboard Shortcut Cheat Sheet</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {OWL_SHORTCUTS.map((sc) => (
                <div key={sc.keys} className="flex items-center justify-between rounded-[12px] border border-[#E4E4E7] bg-white px-4 py-3 text-xs">
                  <span className="text-[#52525B]">{sc.action}</span>
                  <kbd className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] text-[#09090B]">{sc.keys}</kbd>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
      <RoadmapStrip productSlug={p.slug} />
    </div>
  );
}
