import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@radix-ui/react-accordion';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  Printer,
  Search,
} from 'lucide-react';
import { LocalSubNav } from '@/components/LocalSubNav';
import { OfficeMapSection } from '@/components/OfficeMapSection';
import BlurText from '@/components/reactbits/BlurText';
import FoldText from '@/components/reactbits/FoldText';
import TextLoop from '@/components/reactbits/TextLoop';
import MetaBalls from '@/components/reactbits/MetaBalls';
import SourceStack from '@/components/reactbits/SourceStack';
import CursorGrid from '@/components/reactbits/CursorGrid';
import { TeamRevealGrid } from '@/components/vengeance/team-reveal-grid';
import { GithubLogo } from '@/components/vengeance/github-logo';
import { BrainCellsLogo } from '@/components/BrandLogo';
import { Badge, Input, Label, Textarea } from '@/components/ui/primitives';
import { COMPANY, LEGAL_VERSIONS, hasConfiguredSupportEmail } from '@/content/company';
import { DOCS_ITEMS, KESTREL_SPECS, TEAM_ROSTER } from '@/content/siteData';
import {
  KESTREL_SNIPPETS,
  SERVICE_STATUS_FULL,
  suggestRoutes,
} from '@/content/siteContent';
import { useApp, type DocsLang } from '@/contexts/AppContext';
import { fetchOrderStatus } from '@/lib/razorpay';
import { GITHUB_ORG_URL } from '@/lib/supabase';
import { buildZipBlob, triggerBlobDownload } from '@/lib/zipBuilder';
import { cn } from '@/lib/utils';

const KESTREL_MODEL_CARD = {
  name: 'Kestrel-126M',
  organization: 'BrainCells',
  architecture: 'Decoder-only Transformer (PyTorch from scratch)',
  parameters: '~126M',
  layers: 18,
  d_model: 768,
  attention: { query_heads: 12, kv_heads: 4, type: 'GQA' },
  context_window: 1024,
  positional_embeddings: 'RoPE',
  tokenizer: { type: 'BPE', vocab_size: 16384 },
  blocks: ['RMSNorm', 'SwiGLU', 'Pre-Norm'],
  benchmarks: 'Evaluations in progress',
};

export function ResearchPage() {
  const [filter, setFilter] = useState<'all' | 'slm'>('all');
  const [copiedCite, setCopiedCite] = useState<'bibtex' | 'apa' | 'plain' | null>(null);

  const bibtex = `@misc{braincells2026kestrel126m,\n  title={Kestrel-126M: A Decoder-Only Transformer Built From Scratch},\n  author={{BrainCells}},\n  year={2026},\n  url={https://braincells-org.pages.dev/research}\n}`;
  const apa = `BrainCells. (2026). Kestrel-126M: A Decoder-Only Transformer Built From Scratch. https://braincells-org.pages.dev/research`;
  const plain = `Kestrel-126M — BrainCells (2026), https://braincells-org.pages.dev/research`;

  const copyCite = (kind: 'bibtex' | 'apa' | 'plain') => {
    const val = kind === 'bibtex' ? bibtex : kind === 'apa' ? apa : plain;
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedCite(kind);
    window.setTimeout(() => setCopiedCite(null), 1400);
  };

  const downloadModelCard = () => {
    const blob = new Blob([JSON.stringify(KESTREL_MODEL_CARD, null, 2)], {
      type: 'application/json',
    });
    triggerBlobDownload(blob, 'kestrel-126m-model-card.json');
  };

  return (
    <div className="bg-white">
      <LocalSubNav
        title="Research"
        accentColor="#2563EB"
        links={[{ label: 'Model Card', href: '#card' }, { label: 'Cite', href: '#cite' }, { label: 'References', href: '#refs' }]}
        cta={{ label: 'GitHub', to: GITHUB_ORG_URL, external: true }}
      />
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="bc-eyebrow">Research</p>
            <BlurText text="Model cards and specs." animateBy="words" className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]" />
            <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
              Published architecture facts only. Evaluations appear once reproducible runs complete.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(['all', 'slm'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={cn(
                    'rounded-full border px-3 py-1 font-mono text-[10px] uppercase',
                    filter === f ? 'border-[#09090B] bg-[#09090B] text-white' : 'border-[#E4E4E7] bg-white text-[#52525B]'
                  )}
                >
                  {f === 'all' ? 'All Models' : 'SLM'}
                </button>
              ))}
            </div>
            <a href={GITHUB_ORG_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-[#2563EB] hover:underline">
              <GithubLogo size={15} /> Braincells-org
            </a>
          </div>
          <div id="card" className="max-w-2xl space-y-6 lg:col-span-8">
            <div className="rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-3">
              <div className="rounded-[12px] border border-[#E4E4E7] bg-white p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="blue">KESTREL-126M</Badge>
                    <Badge>Evaluations in progress</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={downloadModelCard}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 font-mono text-[10px] text-[#09090B] hover:bg-white"
                  >
                    <Download className="h-3 w-3" /> JSON Card
                  </button>
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold text-[#09090B]">Verified Architecture Specifications</h2>
                <div className="mt-5 divide-y divide-[#E4E4E7]">
                  {KESTREL_SPECS.map((s) => (
                    <div key={s.label} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <div>
                        <p className="font-medium text-[#09090B]">{s.label}</p>
                        <p className="text-xs text-[#71717A]">{s.detail}</p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#18181B]">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div id="cite" className="rounded-[20px] border border-[#E4E4E7] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#09090B]">Cite this model</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(['bibtex', 'apa', 'plain'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => copyCite(k)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 font-mono text-[10px] uppercase text-[#09090B] hover:bg-white"
                    >
                      {copiedCite === k ? <Check className="h-3 w-3 text-[#059669]" /> : <Copy className="h-3 w-3" />}
                      {copiedCite === k ? 'Copied' : k}
                    </button>
                  ))}
                </div>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-[12px] border border-[#27272A] bg-[#09090B] p-4 font-mono text-[11px] leading-relaxed text-[#E4E4E7]">
                {bibtex}
              </pre>
            </div>

            <div id="refs" className="rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-6">
              <h3 className="font-display text-sm font-semibold text-[#09090B]">References</h3>
              <div className="mt-4">
                <SourceStack
                  label="references"
                  width={340}
                  sources={[
                    { publisher: 'BrainCells', title: 'Kestrel-126M Design Summary', href: '/products/kestrel', excerpt: 'Decoder-only Transformer built from scratch in PyTorch with RMSNorm, RoPE, SwiGLU, and GQA (12Q/4KV).', color: '#2563EB' },
                    { publisher: 'GitHub', title: 'Braincells-org Repositories', href: GITHUB_ORG_URL, excerpt: 'Public source repositories and updates for BrainCells projects.', color: '#18181B' },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DocsPage() {
  const { defaultDocsLang, setDefaultDocsLang } = useApp();
  const [search, setSearch] = useState('');
  const filtered = DOCS_ITEMS.filter((d) =>
    `${d.title} ${d.desc} ${d.cmd}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const [activeId, setActiveId] = useState(DOCS_ITEMS[0].id);
  const active = filtered.find((d) => d.id === activeId) ?? filtered[0] ?? DOCS_ITEMS[0];
  const [copied, setCopied] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);

  const displayedCode =
    active.id === 'auth' ? KESTREL_SNIPPETS[defaultDocsLang] : active.cmd;

  const copyMarkdown = () => {
    const md = `# ${active.title}\n\n${active.desc}\n\n\`\`\`${defaultDocsLang}\n${displayedCode}\n\`\`\`\n`;
    navigator.clipboard.writeText(md).catch(() => {});
    setCopiedMd(true);
    window.setTimeout(() => setCopiedMd(false), 1200);
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 lg:flex-row">
      <aside className="w-full shrink-0 space-y-3 lg:w-[260px]">
        <p className="px-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717A]">
          Documentation
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search docs..."
            className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] pl-8 pr-3 text-xs focus:bg-white"
          />
        </div>
        <div className="space-y-1">
          {filtered.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setActiveId(d.id)}
              className={`relative block w-full rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${d.id === active.id ? 'bg-[#FAFAFA] font-medium text-[#09090B] ring-1 ring-[#E4E4E7]' : 'text-[#71717A] hover:text-[#09090B]'}`}
            >
              {d.title}
            </button>
          ))}
        </div>
        <a
          href="/llms.txt"
          className="inline-flex items-center gap-1 px-1 font-mono text-[10px] text-[#2563EB] hover:underline"
        >
          /llms.txt index <ExternalLink className="h-3 w-3" />
        </a>
      </aside>

      <article className="min-w-0 max-w-2xl flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge>DOCS</Badge>
          <button
            type="button"
            onClick={copyMarkdown}
            className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 font-mono text-[10px] text-[#09090B] hover:bg-[#FAFAFA]"
          >
            {copiedMd ? <Check className="h-3 w-3 text-[#059669]" /> : <Copy className="h-3 w-3" />}
            {copiedMd ? 'Copied MD' : 'Copy page as Markdown'}
          </button>
        </div>

        <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
          {active.title}
        </h1>
        <p className="text-base leading-relaxed text-[#52525B]">{active.desc}</p>

        <div className="overflow-hidden rounded-[16px] border border-[#27272A] bg-[#09090B]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] px-4 py-2.5">
            {active.id === 'auth' ? (
              <div className="inline-flex gap-1 font-mono text-[10px]">
                {(['curl', 'js', 'python'] as DocsLang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setDefaultDocsLang(l)}
                    className={cn(
                      'rounded-full px-2.5 py-0.5 transition-colors',
                      defaultDocsLang === l ? 'bg-white text-[#09090B]' : 'text-[#A1A1AA] hover:text-white'
                    )}
                  >
                    {l === 'js' ? 'JS' : l === 'python' ? 'Python' : 'curl'}
                  </button>
                ))}
              </div>
            ) : (
              <span className="font-mono text-[10px] text-[#A1A1AA]">reference</span>
            )}
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(displayedCode).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 1200);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3F3F46] bg-[#18181B] px-3 py-1 font-mono text-[10px] text-white"
            >
              {copied ? <Check className="h-3 w-3 text-[#34D399]" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-white">
            <code>{displayedCode}</code>
          </pre>
        </div>
      </article>
    </div>
  );
}

export function StatusPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="bc-eyebrow">System Status</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
            Pre-launch Status
          </h1>
          <p className="mt-2 text-xs text-[#52525B]">
            Honest manual status — no automated uptime telemetry or 99.99% bars are claimed yet.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>Manual status</Badge>
          <a
            href="/status.json"
            className="rounded-full border border-[#E4E4E7] bg-white px-3 py-1 font-mono text-[10px] text-[#09090B] hover:bg-[#FAFAFA]"
          >
            status.json
          </a>
        </div>
      </div>

      <div className="mt-10 divide-y divide-[#E4E4E7] overflow-hidden rounded-[20px] border border-[#E4E4E7] bg-white">
        {SERVICE_STATUS_FULL.map((s) => (
          <div key={s.key} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <div>
              <p className="text-sm font-semibold text-[#09090B]">{s.name}</p>
              <p className="font-mono text-xs text-[#71717A]">{s.note}</p>
            </div>
            <Badge variant={s.state.startsWith('Operational') ? 'emerald' : 'default'}>{s.state}</Badge>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-6">
        <p className="bc-eyebrow">Incident Timeline</p>
        <p className="mt-2 text-xs text-[#52525B]">
          No incidents recorded during pre-launch. Automated monitoring will populate this timeline after public launch.
        </p>
      </div>
    </div>
  );
}

export function SupportPage() {
  const { hash } = useLocation();
  const [orderId, setOrderId] = useState('');
  const [orderToken, setOrderToken] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);

  const runLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim() || !orderToken.trim()) {
      setLookupMsg('Enter both your Order ID and Receipt Status Token from /checkout.');
      return;
    }
    setLookupBusy(true);
    setLookupMsg(null);
    try {
      const data = await fetchOrderStatus(orderId.trim(), orderToken.trim());
      setLookupMsg(`Order ${data.receipt}: status "${data.status}" (Payment ID: ${data.razorpay_payment_id ?? 'pending'}).`);
    } catch (err) {
      setLookupMsg(err instanceof Error ? err.message : 'Could not fetch order status.');
    } finally {
      setLookupBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
      <p className="bc-eyebrow">Support</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        How can we help?
      </h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Accordion
            type="single"
            collapsible
            defaultValue={hash ? hash.slice(1) : undefined}
            className="divide-y divide-[#E4E4E7] rounded-[20px] border border-[#E4E4E7] bg-white px-6"
          >
            {[
              ['payments', 'How are payments verified?', 'All paid orders go through Razorpay Standard Checkout and are verified server-side via HMAC-SHA256 signature verification and idempotent webhooks before confirmation.'],
              ['refunds', 'Refunds and cancellations?', `Cancel any renewal before the next billing date. Duplicate or erroneous charges are reviewed within ${COMPANY.refundProcessingDays}. See /legal/refunds for complete terms.`],
              ['delivery', 'Digital access delivery?', COMPANY.digitalDeliveryTimeframe],
              ['certificates', 'How do certificate links work?', 'Certificates are issued strictly after all required lessons are marked complete on your account, and verify publicly at /verify-certificate/BC-YYYY-XXXXXXXX.'],
            ].map(([id, q, a]) => (
              <AccordionItem key={id} value={id} id={id} className="py-2">
                <AccordionTrigger className="group flex w-full justify-between py-2.5 text-left text-sm font-medium text-[#09090B]">
                  {q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#71717A] transition-transform group-data-[state=open]:rotate-180" />
                </AccordionTrigger>
                <AccordionContent className="pb-2.5 text-xs leading-relaxed text-[#52525B]">
                  {a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Guided Order Troubleshooter */}
          <form onSubmit={runLookup} className="space-y-3 rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-6">
            <h2 className="font-display text-sm font-semibold text-[#09090B]">
              Paid but plan not unlocked?
            </h2>
            <p className="text-xs text-[#52525B]">
              Check authoritative server order status via `razorpay-order-status`.
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Internal Order UUID" className="bg-white font-mono text-xs" />
              <Input value={orderToken} onChange={(e) => setOrderToken(e.target.value)} placeholder="Status Token" className="bg-white font-mono text-xs" />
            </div>
            {lookupMsg && <p className="font-mono text-[11px] text-[#09090B]">{lookupMsg}</p>}
            <button
              type="submit"
              disabled={lookupBusy}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-medium text-white disabled:opacity-50"
            >
              {lookupBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Check order status
            </button>
          </form>
        </div>

        <div className="rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-7 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-[#09090B]">Support Channels</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
            For billing disputes, order inquiries, security reports, or enterprise requests, reach our team directly below.
          </p>
          <dl className="mt-5 space-y-3 border-t border-[#E4E4E7] pt-4 text-xs">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">Email</dt>
              <dd className="mt-0.5 font-medium text-[#09090B]">
                {hasConfiguredSupportEmail() ? (
                  <a href={`mailto:${COMPANY.supportEmail}`} className="text-[#2563EB] hover:underline">
                    {COMPANY.supportEmail}
                  </a>
                ) : COMPANY.supportEmail}
              </dd>
            </div>
            {COMPANY.supportPhone && (
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">Phone</dt>
                <dd className="mt-0.5 font-medium text-[#09090B]">{COMPANY.supportPhone}</dd>
              </div>
            )}
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">Hours</dt>
              <dd className="mt-0.5 text-[#52525B]">{COMPANY.operatingHours}</dd>
            </div>
          </dl>
          <Link
            to="/contact"
            className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#09090B] text-xs font-medium text-white transition-colors hover:bg-[#18181B]"
          >
            Open Contact Router
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AboutPage() {
  const { reducedMotion } = useApp();
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <p className="bc-eyebrow">About</p>
            <FoldText text="Quiet software built from first principles." hoverRefold fontSize="2.5rem" fontWeight={600} color="#09090B" className="mt-2" />
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#52525B]">
              Focused products, owned end-to-end from PyTorch kernels to interface craft.
            </p>
          </div>
          <div className="space-y-12 lg:col-span-8">
            <TeamRevealGrid
              eyebrow="TEAM"
              title="Built by BrainCells"
              description="The leadership team behind Cliance, Kestrel-126M, Nexora, and Owl."
              members={TEAM_ROSTER}
              className="max-w-none px-0 py-0 sm:px-0"
            />
            <div className="overflow-hidden rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-3">
              <div className="relative h-[280px] overflow-hidden rounded-[12px] border border-[#E4E4E7] bg-white sm:h-[320px]">
                <MetaBalls
                  variant="solid"
                  motion="orbit"
                  color="#09090B"
                  cursorBallColor="#2563EB"
                  speed={0.28}
                  animationSize={28}
                  ballCount={11}
                  clumpFactor={0.9}
                  cursorBallSize={2.8}
                  gooeyness={0.55}
                  stickiness={0.55}
                  stretch={0.5}
                  wobble={0.5}
                  enableTransparency
                  enableMouseInteraction
                  clickBurst
                  paused={reducedMotion}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                  <span>BrainCells · Interactive Field</span>
                  <span>Move or click</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <OfficeMapSection compact />
      <div className="mt-12">
        <TextLoop text="OWNED END-TO-END · CLIANCE · KESTREL-126M · NEXORA · OWL" ribbon ribbonColor="#09090B" color="#FFFFFF" />
      </div>
    </div>
  );
}

const BRAND_TOKENS = [
  { hex: '#FFFFFF', rgb: '255, 255, 255', css: '--color-bc-white' },
  { hex: '#FAFAFA', rgb: '250, 250, 250', css: '--color-bc-surface' },
  { hex: '#E4E4E7', rgb: '228, 228, 231', css: '--color-bc-border' },
  { hex: '#71717A', rgb: '113, 113, 122', css: '--color-bc-muted' },
  { hex: '#18181B', rgb: '24, 24, 27', css: '--color-bc-charcoal' },
  { hex: '#09090B', rgb: '9, 9, 11', css: '--color-bc-obsidian' },
  { hex: '#2563EB', rgb: '37, 99, 235', css: '--color-bc-blue' },
  { hex: '#059669', rgb: '5, 150, 105', css: '--color-bc-emerald' },
  { hex: '#D97706', rgb: '217, 119, 6', css: '--color-bc-amber' },
  { hex: '#DC2626', rgb: '220, 38, 38', css: '--color-bc-crimson' },
];

export function BrandPage() {
  const [surface, setSurface] = useState<'light' | 'dark'>('light');
  const [fmt, setFmt] = useState<'hex' | 'rgb' | 'css'>('hex');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);

  const downloadBrandZip = async () => {
    setZipping(true);
    try {
      const [logoRes, webRes, svgRes] = await Promise.all([
        fetch('/brand/logo.png'),
        fetch('/brand/logo-web.png'),
        fetch('/favicon.svg'),
      ]);
      const zip = buildZipBlob([
        { name: 'braincells-brand/logo-full.png', content: new Uint8Array(await logoRes.arrayBuffer()) },
        { name: 'braincells-brand/logo-web-256.png', content: new Uint8Array(await webRes.arrayBuffer()) },
        { name: 'braincells-brand/logo-icon.svg', content: await svgRes.text() },
        { name: 'braincells-brand/tokens.json', content: JSON.stringify(BRAND_TOKENS, null, 2) },
      ]);
      triggerBlobDownload(zip, 'braincells-brand-kit.zip');
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="bc-eyebrow">Brand Kit</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
            Logo & Color Tokens
          </h1>
        </div>
        <button
          type="button"
          disabled={zipping}
          onClick={() => void downloadBrandZip()}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white hover:bg-[#18181B] disabled:opacity-60"
        >
          {zipping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          Download Brand Kit (.zip)
        </button>
      </div>

      {/* Preview box toggle ONLY (NOT a site theme toggle) */}
      <div className="mt-10 overflow-hidden rounded-[24px] border border-[#E4E4E7]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
            Logo Surface Preview
          </span>
          <div className="inline-flex rounded-full border border-[#E4E4E7] bg-white p-0.5 text-[11px]">
            <button type="button" onClick={() => setSurface('light')} className={`rounded-full px-3 py-1 font-medium ${surface === 'light' ? 'bg-[#09090B] text-white' : 'text-[#52525B]'}`}>Light</button>
            <button type="button" onClick={() => setSurface('dark')} className={`rounded-full px-3 py-1 font-medium ${surface === 'dark' ? 'bg-[#09090B] text-white' : 'text-[#52525B]'}`}>Dark</button>
          </div>
        </div>
        <div className={cn('flex flex-col items-center justify-center p-14 transition-colors', surface === 'dark' ? 'bg-[#09090B] text-white' : 'bg-white text-[#09090B]')}>
          <div className="rounded-[20px] border border-dashed border-[#A1A1AA]/50 p-6">
            <BrainCellsLogo size={80} variant={surface === 'dark' ? 'light-mark' : 'dark-badge'} />
          </div>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">
            Clear space: maintain 1/4 icon width around the mark
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3 text-xs font-medium">
            <a href="/brand/logo.png" download className="text-[#2563EB] hover:underline">Full PNG (1290px)</a>
            <a href="/brand/logo-web.png" download className="text-[#2563EB] hover:underline">Web PNG (256px)</a>
            <a href="/favicon.svg" download className="text-[#2563EB] hover:underline">Vector SVG</a>
          </div>
        </div>
      </div>

      {/* Color Tokens */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-[#09090B]">Locked Palette Tokens</h2>
        <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 font-mono text-[10px]">
          {(['hex', 'rgb', 'css'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFmt(f)} className={`rounded-full px-3 py-1 uppercase ${fmt === f ? 'bg-white font-semibold text-[#09090B] shadow-xs' : 'text-[#71717A]'}`}>{f}</button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {BRAND_TOKENS.map((tok) => {
          const val = fmt === 'hex' ? tok.hex : fmt === 'rgb' ? `rgb(${tok.rgb})` : `var(${tok.css})`;
          return (
            <button
              key={tok.hex}
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(val).catch(() => {});
                setCopiedKey(tok.hex);
                window.setTimeout(() => setCopiedKey(null), 1000);
              }}
              className="rounded-[16px] border border-[#E4E4E7] bg-white p-3 text-left transition-colors hover:border-[#09090B]"
            >
              <div className="h-12 rounded-[10px] border border-[#E4E4E7]" style={{ backgroundColor: tok.hex }} />
              <p className="mt-2 truncate font-mono text-[11px] text-[#09090B]">
                {copiedKey === tok.hex ? 'Copied' : val}
              </p>
            </button>
          );
        })}
      </div>

      {/* Do's and Don'ts */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[18px] border border-[#059669]/30 bg-white p-5 text-xs">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#059669]">Do</p>
          <ul className="mt-2.5 space-y-1.5 text-[#18181B]">
            <li>Use the dark squircle badge on light backgrounds and the white mark on dark surfaces.</li>
            <li>Keep crisp padding around the neural-brain icon.</li>
          </ul>
        </div>
        <div className="rounded-[18px] border border-[#DC2626]/30 bg-white p-5 text-xs">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DC2626]">Don&apos;t</p>
          <ul className="mt-2.5 space-y-1.5 text-[#18181B]">
            <li>Recolor the logo with neon gradients or drop shadows.</li>
            <li>Stretch, rotate, or place the mark over cluttered photos without contrast.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { isAuthenticated, createTicket } = useApp();
  const [category, setCategory] = useState<'Partnerships' | 'Press' | 'Billing' | 'Bug Report' | 'Enterprise'>('Partnerships');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [extra, setExtra] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const extraLabel =
    category === 'Billing'
      ? 'Order ID / Receipt (optional)'
      : category === 'Bug Report'
      ? 'Affected URL / Route (optional)'
      : category === 'Enterprise'
      ? 'Organization name (optional)'
      : 'Reference / Link (optional)';

  const mailtoHref = `mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(
    `[${category}] ${subject || 'BrainCells Inquiry'}`
  )}&body=${encodeURIComponent(
    `${message}\n\n${extra ? `${extraLabel}: ${extra}\n` : ''}Category: ${category}`
  )}`;

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setResult({ ok: false, msg: 'Enter both a subject and message.' });
      return;
    }
    setBusy(true);
    setResult(null);
    const res = await createTicket(subject, category, message, {
      pathname: '/contact',
      reference: extra.trim() || undefined,
    });
    setBusy(false);
    if (res.ok) {
      setSubject('');
      setMessage('');
      setExtra('');
      setResult({ ok: true, msg: `Ticket created cleanly. Reference ID: ${res.id}` });
    } else {
      setResult({ ok: false, msg: res.error || 'Could not submit inquiry.' });
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
      <p className="bc-eyebrow">Contact</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        Contact BrainCells.
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#52525B]">
        Business identity, billing assistance, and category-routed inquiries for {COMPANY.brandName}.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-[24px] border border-[#E4E4E7] bg-white p-7 lg:col-span-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
            Operating Entity & Direct Support
          </p>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs text-[#71717A]">Operating Legal Name</dt>
              <dd className="mt-1 font-medium text-[#09090B]">{COMPANY.legalEntityName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#71717A]">Support Email</dt>
              <dd className="mt-1 font-medium text-[#09090B]">
                <a href={`mailto:${COMPANY.supportEmail}`} className="text-[#2563EB] hover:underline">
                  {COMPANY.supportEmail}
                </a>
              </dd>
            </div>
            {COMPANY.supportPhone && (
              <div>
                <dt className="text-xs text-[#71717A]">Support Phone</dt>
                <dd className="mt-1 font-medium text-[#09090B]">{COMPANY.supportPhone}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-[#71717A]">Operating Hours</dt>
              <dd className="mt-1 text-xs text-[#52525B]">{COMPANY.operatingHours}</dd>
            </div>
          </dl>
        </div>

        <form onSubmit={submitTicket} className="space-y-4 rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-7 lg:col-span-7">
          <div className="flex flex-wrap gap-1.5">
            {(['Partnerships', 'Press', 'Billing', 'Bug Report', 'Enterprise'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  category === c ? 'border-[#09090B] bg-[#09090B] text-white' : 'border-[#E4E4E7] bg-white text-[#52525B]'
                )}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ct-sub">Subject</Label>
            <Input id="ct-sub" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={`Regarding ${category.toLowerCase()}...`} className="bg-white" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ct-extra">{extraLabel}</Label>
            <Input id="ct-extra" value={extra} onChange={(e) => setExtra(e.target.value)} className="bg-white" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ct-msg">Message</Label>
            <Textarea id="ct-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Share context and links..." className="bg-white" />
          </div>

          {result && (
            <p className={`text-xs ${result.ok ? 'text-[#059669]' : 'text-[#DC2626]'}`}>{result.msg}</p>
          )}

          {isAuthenticated ? (
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#09090B] px-5 text-xs font-medium text-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              Submit tracked ticket
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E4E4E7] bg-white p-3.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#52525B]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                Log in for tracked tickets, or email directly:
              </span>
              <a
                href={mailtoHref}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 font-medium text-white"
              >
                <Mail className="h-3.5 w-3.5" /> Open email
              </a>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export function SimplePage({ badge, title, body }: { badge: string; title: string; body: string[] }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <Badge>{badge}</Badge>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">{title}</h1>
      <div className="mt-8 space-y-4 rounded-[24px] border border-[#E4E4E7] bg-white p-8 text-sm leading-relaxed text-[#18181B]">
        {body.map((b) => <p key={b}>{b}</p>)}
      </div>
    </div>
  );
}

interface LegalSection {
  id: string;
  heading: string;
  tldr: string;
  content: string;
}

const LEGAL_DOCS: Record<string, { title: string; summary: string; sections: LegalSection[] }> = {
  privacy: {
    title: 'Privacy Policy',
    summary: `How ${COMPANY.brandName} collects, protects, and processes personal and billing information.`,
    sections: [
      { id: 'controller', heading: '1. Data Controller', tldr: 'Operated directly by Prakhar Verma.', content: `This website (${COMPANY.siteUrl}) is operated by ${COMPANY.legalEntityName}.` },
      { id: 'collection', heading: '2. Information We Collect', tldr: 'Only account, learning, and checkout details you enter.', content: 'When you create an account or place an order, we collect your email, profile name, optional billing/GSTIN fields, and course progress strictly to operate BrainCells.' },
      { id: 'payments', heading: '3. Payment Processing', tldr: 'No card or UPI credentials touch our servers.', content: 'Card, UPI, netbanking, and wallet credentials are entered directly inside Razorpay Standard Checkout. BrainCells never receives or stores your card number, CVV, or UPI PIN.' },
      { id: 'security', heading: '4. Security & Retention', tldr: 'Protected by Postgres Row-Level Security.', content: 'Order records reside in Postgres with strict Row-Level Security enabled and zero public write access. Public certificate verification exposes only non-sensitive credential fields.' },
      { id: 'requests', heading: '5. Contact & Privacy Requests', tldr: 'Email us for data access or deletion.', content: `To request data access, correction, or deletion, contact ${COMPANY.supportEmail}.` },
    ],
  },
  terms: {
    title: 'Terms of Service',
    summary: `Terms governing access to ${COMPANY.brandName} products, software platforms, and paid subscriptions.`,
    sections: [
      { id: 'entity', heading: '1. Operating Entity', tldr: 'Using BrainCells means accepting these terms.', content: `${COMPANY.brandName} is operated by ${COMPANY.legalEntityName}. By purchasing a plan or using ${COMPANY.siteUrl}, you agree to these terms.` },
      { id: 'pricing', heading: '2. Pricing & Orders', tldr: 'Totals are always verified server-side.', content: 'Published prices are shown in INR and USD. Authoritative totals (including any applicable taxes configured by law) are calculated server-side prior to Razorpay order creation. No order is confirmed until signature verification completes.' },
      { id: 'use', heading: '3. Acceptable Use', tldr: 'Do not abuse security controls or rate limits.', content: 'You agree not to reverse engineer security controls, bypass Row-Level Security or rate limits, share compromised credentials, or use BrainCells services for unlawful activity.' },
      { id: 'changes', heading: '4. Availability & Changes', tldr: 'Pre-launch features may evolve.', content: 'Features marked Pre-launch or In Development may evolve as engineering milestones ship. Material pricing or policy updates will be posted on this page with an updated date.' },
      { id: 'contact', heading: '5. Contact', tldr: 'Reach us anytime via email.', content: `Questions regarding these terms may be sent to ${COMPANY.supportEmail}.` },
    ],
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    summary: 'Clear cancellation terms and refund processing timelines for BrainCells subscriptions.',
    sections: [
      { id: 'cancel', heading: '1. Cancellation Timeline', tldr: 'Cancel renewals before your next billing date.', content: 'You may cancel future renewals at any time before your next billing date by contacting customer support with your Order ID or registered email address.' },
      { id: 'window', heading: '2. Refund Eligibility Window', tldr: `${COMPANY.refundWindowDays}-day review window for first-time charges.`, content: `Requests for first-time subscription refunds may be submitted within ${COMPANY.refundWindowDays} calendar days of the verified payment date. Duplicate charges or failed-delivery debits are eligible for full refund review regardless of window.` },
      { id: 'how', heading: '3. How to Request a Refund', tldr: 'Send your Order ID and Receipt number.', content: `Email ${COMPANY.supportEmail} with your Order ID, Receipt number, and Razorpay Payment ID.` },
      { id: 'timeline', heading: '4. Refund Processing Timeline', tldr: `Reflects in ${COMPANY.refundProcessingDays}.`, content: `Approved refunds are initiated back to the original payment method through Razorpay and typically reflect within ${COMPANY.refundProcessingDays}, depending on your issuing bank or UPI provider.` },
    ],
  },
  delivery: {
    title: 'Digital Delivery Policy',
    summary: 'How digital software access, subscriptions, and receipts are delivered after payment.',
    sections: [
      { id: 'nature', heading: '1. Nature of Services', tldr: '100% digital — no physical shipping.', content: `${COMPANY.brandName} sells purely digital software subscriptions and platform entitlements across Cliance, Kestrel-126M, Nexora, and Owl. No physical goods are shipped.` },
      { id: 'timeframe', heading: '2. Delivery Timeframe', tldr: 'Activates immediately after verification.', content: COMPANY.digitalDeliveryTimeframe },
      { id: 'receipt', heading: '3. Confirmation & Receipt', tldr: 'Receipts appear on /checkout/status.', content: 'Once server-side Razorpay signature verification or webhook confirmation completes, your verified order status (Order ID, Receipt, Payment ID, plan, and amount) is displayed on /checkout/status and retained for invoicing.' },
      { id: 'delayed', heading: '4. Delayed or Missing Confirmation', tldr: 'Do not pay twice — contact support.', content: `If an amount was debited but your order still displays "Confirming payment…", do not pay again. Contact ${COMPANY.supportEmail} with your Razorpay payment reference for immediate reconciliation.` },
    ],
  },
};

export function LegalPage() {
  const { doc } = useParams<{ doc: string }>();
  const key = doc ?? 'privacy';
  const entry = LEGAL_DOCS[key] ?? LEGAL_DOCS.privacy;
  const versionTag =
    key === 'terms'
      ? LEGAL_VERSIONS.terms
      : key === 'privacy'
      ? LEGAL_VERSIONS.privacy
      : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>LEGAL</Badge>
          {versionTag && (
            <span className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-[10px] text-[#52525B]">
              Version {versionTag}
            </span>
          )}
          <span className="font-mono text-[11px] text-[#71717A]">
            Last updated: {COMPANY.lastUpdated}
          </span>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="bc-no-print inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
        >
          <Printer className="h-3.5 w-3.5" /> Print
        </button>
      </div>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        {entry.title}
      </h1>
      <p className="mt-2 text-sm text-[#52525B]">{entry.summary}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="bc-no-print hidden lg:sticky lg:top-24 lg:col-span-3 lg:block lg:self-start">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
            Sections
          </p>
          <ul className="mt-3 space-y-2 border-l border-[#E4E4E7] pl-3 text-xs">
            {entry.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-[#52525B] hover:text-[#09090B]">
                  {s.heading}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <div className="space-y-6 rounded-[24px] border border-[#E4E4E7] bg-white p-7 sm:p-8 lg:col-span-9">
          {entry.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-2.5 border-b border-[#E4E4E7] pb-6 last:border-b-0 last:pb-0">
              <h2 className="font-display text-base font-semibold text-[#09090B]">
                {section.heading}
              </h2>
              <p className="rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2 text-xs font-medium text-[#18181B]">
                TL;DR: {section.tldr}
              </p>
              <p className="text-sm leading-relaxed text-[#52525B]">{section.content}</p>
            </section>
          ))}
        </div>
      </div>

      <div className="bc-no-print mt-6 flex flex-wrap gap-3 text-xs text-[#71717A]">
        <Link to="/legal/privacy" className="hover:text-[#09090B] hover:underline">Privacy Policy</Link>
        <span>·</span>
        <Link to="/legal/terms" className="hover:text-[#09090B] hover:underline">Terms of Service</Link>
        <span>·</span>
        <Link to="/legal/refunds" className="hover:text-[#09090B] hover:underline">Refund & Cancellation</Link>
        <span>·</span>
        <Link to="/legal/delivery" className="hover:text-[#09090B] hover:underline">Digital Delivery</Link>
        <span>·</span>
        <Link to="/contact" className="hover:text-[#09090B] hover:underline">Contact</Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const location = useLocation();
  const { setCmdOpen } = useApp();
  const suggestions = suggestRoutes(location.pathname, 3);
  const [nodes, setNodes] = useState([
    { id: 0, x: 24, y: 36, on: true },
    { id: 1, x: 50, y: 24, on: true },
    { id: 2, x: 76, y: 40, on: false },
    { id: 3, x: 60, y: 72, on: true },
    { id: 4, x: 32, y: 68, on: false },
  ]);
  const active = nodes.filter((n) => n.on);

  return (
    <CursorGrid lightMode color="#2563EB" gridColor="#E4E4E7" clickPulse className="border-b border-[#E4E4E7]">
      <div className="mx-auto flex min-h-[75vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#71717A]">404</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
          Page not found.
        </h1>
        <p className="mt-2 font-mono text-xs text-[#71717A]">
          No route matches `{location.pathname}`
        </p>

        {suggestions.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-[#52525B]">Did you mean:</span>
            {suggestions.map((s) => (
              <Link
                key={s.path}
                to={s.path}
                className="rounded-full border border-[#E4E4E7] bg-white px-3.5 py-1 font-mono text-xs text-[#2563EB] hover:border-[#2563EB]"
              >
                {s.path}
              </Link>
            ))}
          </div>
        )}

        <div className="relative mt-8 h-40 w-full max-w-sm overflow-hidden rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA]">
          <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
            {active.map((a, i) =>
              active.slice(i + 1).map((b) => (
                <line key={`${a.id}-${b.id}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2563EB" strokeOpacity="0.3" strokeWidth="0.7" />
              ))
            )}
          </svg>
          {nodes.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setNodes((prev) => prev.map((x) => (x.id === n.id ? { ...x, on: !x.on } : x)))}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              aria-label={`Toggle node ${n.id + 1}`}
              className={`absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-colors ${n.on ? 'border-[#2563EB] bg-[#09090B]' : 'border-[#D4D4D8] bg-white'}`}
            />
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#09090B] px-6 text-xs font-medium text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back home
          </Link>
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
          >
            <Search className="h-3.5 w-3.5" /> Search site (⌘K)
          </button>
          <a
            href={`mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(`Broken link: ${location.pathname}`)}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-5 text-xs font-medium text-[#52525B] hover:text-[#09090B]"
          >
            Report broken link
          </a>
        </div>
      </div>
    </CursorGrid>
  );
}
