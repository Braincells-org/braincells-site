import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@radix-ui/react-accordion';
import { ChevronDown, Check, Copy, ArrowLeft, AlertCircle } from 'lucide-react';
import { LocalSubNav } from '@/components/LocalSubNav';
import BlurText from '@/components/reactbits/BlurText';
import FoldText from '@/components/reactbits/FoldText';
import TextLoop from '@/components/reactbits/TextLoop';
import TextType from '@/components/reactbits/TextType';
import MetaBalls from '@/components/reactbits/MetaBalls';
import SourceStack from '@/components/reactbits/SourceStack';
import CursorGrid from '@/components/reactbits/CursorGrid';
import { TeamRevealGrid } from '@/components/vengeance/team-reveal-grid';
import { GithubLogo } from '@/components/vengeance/github-logo';
import { BrainCellsLogo } from '@/components/BrandLogo';
import { Badge } from '@/components/ui/primitives';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { COMPANY, hasConfiguredSupportEmail } from '@/content/company';
import { DOCS_ITEMS, KESTREL_SPECS, SERVICE_STATUS, TEAM_ROSTER } from '@/content/siteData';
import { useApp } from '@/contexts/AppContext';
import { useIsDark } from '@/components/ui/theme-toggle';
import { GITHUB_ORG_URL } from '@/lib/supabase';

export function ResearchPage() {
  return (
    <div className="bg-white">
      <LocalSubNav
        title="Research"
        accentColor="#2563EB"
        links={[{ label: 'Model Card', href: '#card' }, { label: 'References', href: '#refs' }]}
        cta={{ label: 'GitHub', to: GITHUB_ORG_URL, external: true }}
      />
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="bc-eyebrow">Research</p>
            <BlurText text="Model cards and specs." animateBy="words" className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]" />
            <p className="mt-3 text-sm leading-relaxed text-[#71717A]">
              Published facts only. Evaluations appear once reproducible runs complete.
            </p>
            <a href={GITHUB_ORG_URL} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-[#2563EB] hover:underline">
              <GithubLogo size={15} /> Braincells-org
            </a>
          </div>
          <div id="card" className="max-w-2xl space-y-6 lg:col-span-8">
            <div className="rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-3">
              <div className="rounded-[12px] border border-[#E4E4E7] bg-white p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="blue">KESTREL-126M</Badge>
                  <Badge>Evaluations in progress</Badge>
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold text-[#09090B]">Verified Architecture Specifications</h2>
                <div className="mt-5 divide-y divide-[#E4E4E7]">
                  {KESTREL_SPECS.map((s) => (
                    <div key={s.label} className="flex items-center justify-between py-3 text-sm">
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
            <div id="refs" className="rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-6">
              <h3 className="font-display text-sm font-semibold text-[#09090B]">References</h3>
              <div className="mt-4">
                <SourceStack
                  label="references"
                  width={360}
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
  const [active, setActive] = useState(DOCS_ITEMS[0]);
  const [copied, setCopied] = useState(false);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 lg:flex-row">
      <aside className="w-full shrink-0 space-y-1 lg:w-[260px]">
        <p className="mb-3 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717A]">Documentation</p>
        {DOCS_ITEMS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setActive(d)}
            className={`relative block w-full rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${d.id === active.id ? 'font-medium text-[#09090B]' : 'text-[#71717A] hover:text-[#09090B]'}`}
          >
            {d.id === active.id && (
              <motion.span layoutId="docs-nav-pill" transition={APPLE_SPRING} className="absolute inset-0 -z-10 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA]" />
            )}
            {d.title}
          </button>
        ))}
      </aside>

      <article className="min-w-0 max-w-2xl flex-1 space-y-6">
        <Badge>DOCS</Badge>
        <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">{active.title}</h1>
        <p className="text-base leading-relaxed text-[#71717A]">{active.desc}</p>
        <div className="relative rounded-[16px] border border-[#27272A] bg-[#09090B] p-5 pr-24 font-mono text-xs text-white">
          <TextType text={[active.cmd]} prefix="$ " prefixColor="#2563EB" cursorStyle="bar" cursorColor="#2563EB" loop={false} />
          <button
            type="button"
            aria-label={copied ? 'Command copied' : 'Copy command'}
            onClick={() => {
              navigator.clipboard.writeText(active.cmd).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#3F3F46] bg-[#18181B] px-3 py-1 text-[10px] text-white transition-colors hover:border-[#52525B]"
          >
            {copied ? <Check className="h-3 w-3 text-[#34D399]" /> : <Copy className="h-3 w-3" />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </article>
    </div>
  );
}

export function StatusPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="bc-eyebrow">System Status</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">Pre-launch Status</h1>
        </div>
        <Badge>Live telemetry pending</Badge>
      </div>
      <div className="mt-10 divide-y divide-[#E4E4E7] overflow-hidden rounded-[20px] border border-[#E4E4E7] bg-white">
        {SERVICE_STATUS.map((s) => (
          <div key={s.key} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <div>
              <p className="text-sm font-semibold text-[#09090B]">{s.name}</p>
              <p className="font-mono text-xs text-[#71717A]">{s.note}</p>
            </div>
            <Badge variant={s.state.startsWith('Operational') ? 'emerald' : 'default'}>{s.state}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SupportPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
      <p className="bc-eyebrow">Support</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        How can we help?
      </h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Accordion type="single" collapsible className="divide-y divide-[#E4E4E7] rounded-[20px] border border-[#E4E4E7] bg-white px-6">
            {[
              [
                'How are payments verified?',
                'All paid orders go through Razorpay Standard Checkout and are verified server-side via HMAC-SHA256 signature verification and idempotent webhooks before confirmation.',
              ],
              [
                'Lost an API key?',
                'Keys are stored strictly as SHA-256 hashes. Revoke the lost key and generate a new one.',
              ],
              [
                'Refunds and cancellations?',
                `Cancel any renewal before the next billing date. Duplicate or erroneous charges are reviewed within ${COMPANY.refundProcessingDays}. See /legal/refunds for complete terms.`,
              ],
              [
                'Digital access delivery?',
                COMPANY.digitalDeliveryTimeframe,
              ],
            ].map(([q, a], i) => (
              <AccordionItem key={q} value={`s-${i}`} className="py-2">
                <AccordionTrigger className="group flex w-full justify-between py-2.5 text-left text-sm font-medium text-[#09090B]">
                  {q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#71717A] transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </AccordionTrigger>
                <AccordionContent className="pb-2.5 text-xs leading-relaxed text-[#71717A]">
                  {a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-7 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-[#09090B]">Support Channels</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#71717A]">
            For billing disputes, order inquiries, security reports, or enterprise requests, reach our team directly using the contact details below.
          </p>
          <dl className="mt-5 space-y-3 border-t border-[#E4E4E7] pt-4 text-xs">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">Email</dt>
              <dd className="mt-0.5 font-medium text-[#09090B]">
                {hasConfiguredSupportEmail() ? (
                  <a href={`mailto:${COMPANY.supportEmail}`} className="text-[#2563EB] hover:underline">
                    {COMPANY.supportEmail}
                  </a>
                ) : (
                  COMPANY.supportEmail
                )}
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
              <dd className="mt-0.5 text-[#71717A]">{COMPANY.operatingHours}</dd>
            </div>
          </dl>
          <Link
            to="/contact"
            className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#09090B] text-xs font-medium text-white transition-colors hover:bg-[#18181B]"
          >
            View full contact details
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AboutPage() {
  const { reducedMotion } = useApp();
  const isDark = useIsDark();
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <p className="bc-eyebrow">About</p>
            <FoldText text="Quiet software built from first principles." hoverRefold fontSize="2.5rem" fontWeight={600} color={isDark ? '#FAFAFA' : '#09090B'} className="mt-2" />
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
                  color={isDark ? '#FAFAFA' : '#09090B'}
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
      <TextLoop text="OWNED END-TO-END · CLIANCE · KESTREL-126M · NEXORA · OWL" ribbon ribbonColor={isDark ? '#18181B' : '#09090B'} color="#FFFFFF" />
    </div>
  );
}

export function BrandPage() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const palette = ['#FFFFFF', '#FAFAFA', '#E4E4E7', '#71717A', '#18181B', '#09090B', '#2563EB', '#059669', '#D97706', '#DC2626'];
  return (
    <div className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
      <p className="bc-eyebrow">Brand Kit</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">Logo & Color Tokens</h1>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center rounded-[24px] border border-[#E4E4E7] bg-white p-12"><BrainCellsLogo size={80} variant="dark-badge" /><a href="/brand/logo.png" download className="mt-4 text-xs font-medium text-[#2563EB] hover:underline">Download logo.png</a></div>
        <div className="flex flex-col items-center rounded-[24px] bg-[#09090B] p-12"><BrainCellsLogo size={80} variant="light-mark" /><p className="mt-4 font-mono text-xs text-[#A1A1AA]">Inverted dark-surface mark</p></div>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {palette.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`Copy color token ${hex}`}
            onClick={() => { navigator.clipboard.writeText(hex).catch(() => {}); setCopiedHex(hex); setTimeout(() => setCopiedHex(null), 1000); }}
            className="rounded-[16px] border border-[#E4E4E7] bg-white p-3 text-left transition-colors hover:border-[#09090B]"
          >
            <div className="h-12 rounded-[10px] border border-[#E4E4E7]" style={{ backgroundColor: hex }} />
            <p aria-live="polite" className="mt-2 font-mono text-xs text-[#09090B]">{copiedHex === hex ? 'Copied' : hex}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6">
      <p className="bc-eyebrow">Contact</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        Contact BrainCells.
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#71717A]">
        Business identity, billing assistance, and customer support details for {COMPANY.brandName}.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-[24px] border border-[#E4E4E7] bg-white p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
            Operating Entity
          </p>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs text-[#71717A]">Operating Legal Name</dt>
              <dd className="mt-1 font-medium text-[#09090B]">{COMPANY.legalEntityName}</dd>
            </div>
            {COMPANY.registeredAddress && (
              <div>
                <dt className="text-xs text-[#71717A]">Registered Business Address</dt>
                <dd className="mt-1 font-medium text-[#09090B]">{COMPANY.registeredAddress}</dd>
              </div>
            )}
            {COMPANY.grievanceOfficer && (
              <div>
                <dt className="text-xs text-[#71717A]">Grievance Officer</dt>
                <dd className="mt-1 font-medium text-[#09090B]">{COMPANY.grievanceOfficer}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA] p-7">
          <div className="space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
              Customer Support
            </p>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs text-[#71717A]">Support Email</dt>
                <dd className="mt-1 font-medium text-[#09090B]">
                  {hasConfiguredSupportEmail() ? (
                    <a
                      href={`mailto:${COMPANY.supportEmail}`}
                      className="text-[#2563EB] hover:underline"
                    >
                      {COMPANY.supportEmail}
                    </a>
                  ) : (
                    COMPANY.supportEmail
                  )}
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
                <dd className="mt-1 text-xs text-[#71717A]">{COMPANY.operatingHours}</dd>
              </div>
            </dl>
          </div>

          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#E4E4E7] bg-white p-3.5 text-xs text-[#71717A]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
            <span>
              Online form submissions are disabled until the production mail backend is connected. Please use the email above for inquiries.
            </span>
          </div>
        </div>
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
  heading: string;
  content: string;
}

const LEGAL_DOCS: Record<string, { title: string; summary: string; sections: LegalSection[] }> = {
  privacy: {
    title: 'Privacy Policy',
    summary: `How ${COMPANY.brandName} collects, protects, and processes personal and billing information.`,
    sections: [
      {
        heading: '1. Data Controller',
        content: COMPANY.registeredAddress
          ? `This website (${COMPANY.siteUrl}) is operated by ${COMPANY.legalEntityName}, registered at ${COMPANY.registeredAddress}.`
          : `This website (${COMPANY.siteUrl}) is operated by ${COMPANY.legalEntityName}.`,
      },
      {
        heading: '2. Information We Collect',
        content: 'When you place a paid order, we collect your name, email address, phone number, optional company name and GSTIN/Tax ID, and billing address strictly for order confirmation, invoicing, and compliance.',
      },
      {
        heading: '3. Payment Processing',
        content: 'Card, UPI, netbanking, and wallet credentials are entered directly inside Razorpay Standard Checkout. BrainCells never receives or stores your card number, CVV, or UPI PIN.',
      },
      {
        heading: '4. Security & Retention',
        content: 'Order records reside in Postgres with strict Row-Level Security enabled and zero public write access. API keys, when used, are stored strictly as SHA-256 hashes.',
      },
      {
        heading: '5. Contact & Privacy Requests',
        content: COMPANY.grievanceOfficer
          ? `To request data access, correction, or deletion, contact ${COMPANY.supportEmail} or ${COMPANY.grievanceOfficer}.`
          : `To request data access, correction, or deletion, contact ${COMPANY.supportEmail}.`,
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    summary: `Terms governing access to ${COMPANY.brandName} products, software platforms, and paid subscriptions.`,
    sections: [
      {
        heading: '1. Operating Entity',
        content: COMPANY.registeredAddress
          ? `${COMPANY.brandName} is operated by ${COMPANY.legalEntityName}, ${COMPANY.registeredAddress}. By purchasing a plan or using ${COMPANY.siteUrl}, you agree to these terms.`
          : `${COMPANY.brandName} is operated by ${COMPANY.legalEntityName}. By purchasing a plan or using ${COMPANY.siteUrl}, you agree to these terms.`,
      },
      {
        heading: '2. Pricing & Orders',
        content: 'Published prices are shown in INR and USD. Authoritative totals (including any applicable taxes configured by law) are calculated server-side prior to Razorpay order creation. No subscription is confirmed until server-side payment signature verification completes.',
      },
      {
        heading: '3. Acceptable Use',
        content: 'You agree not to reverse engineer security controls, bypass Row-Level Security or rate limits, share compromised credentials, or use BrainCells services for unlawful activity.',
      },
      {
        heading: '4. Availability & Changes',
        content: 'Features marked Pre-launch or In Development may evolve as engineering milestones ship. Material pricing or policy updates will be posted on this page with an updated effective date.',
      },
      {
        heading: '5. Contact',
        content: COMPANY.supportPhone
          ? `Questions regarding these terms may be sent to ${COMPANY.supportEmail} or ${COMPANY.supportPhone}.`
          : `Questions regarding these terms may be sent to ${COMPANY.supportEmail}.`,
      },
    ],
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    summary: 'Clear cancellation terms and refund processing timelines for BrainCells subscriptions.',
    sections: [
      {
        heading: '1. Cancellation Timeline',
        content: 'You may cancel future renewals at any time before your next billing date by contacting customer support with your Order ID or registered email address.',
      },
      {
        heading: '2. Refund Eligibility Window',
        content: `Requests for first-time subscription refunds may be submitted within ${COMPANY.refundWindowDays} calendar days of the verified payment date. Duplicate charges or failed-delivery debits are eligible for full refund review regardless of window.`,
      },
      {
        heading: '3. How to Request a Refund',
        content: COMPANY.supportPhone
          ? `Email ${COMPANY.supportEmail} (or call ${COMPANY.supportPhone}) with your Order ID, Receipt number, and Razorpay Payment ID.`
          : `Email ${COMPANY.supportEmail} with your Order ID, Receipt number, and Razorpay Payment ID.`,
      },
      {
        heading: '4. Refund Processing Timeline',
        content: `Approved refunds are initiated back to the original payment method through Razorpay and typically reflect within ${COMPANY.refundProcessingDays}, depending on your issuing bank or UPI provider.`,
      },
    ],
  },
  delivery: {
    title: 'Digital Delivery Policy',
    summary: 'How digital software access, subscriptions, and receipts are delivered after payment.',
    sections: [
      {
        heading: '1. Nature of Services',
        content: `${COMPANY.brandName} sells purely digital software subscriptions and platform entitlements across Cliance, Kestrel-126M, Nexora, and Owl. No physical goods are shipped.`,
      },
      {
        heading: '2. Delivery Timeframe',
        content: COMPANY.digitalDeliveryTimeframe,
      },
      {
        heading: '3. Confirmation & Receipt',
        content: 'Once server-side Razorpay signature verification or webhook confirmation completes, your verified order status (Order ID, Receipt, Payment ID, plan, and amount) is displayed on /checkout/status and retained for invoicing.',
      },
      {
        heading: '4. Delayed or Missing Confirmation',
        content: COMPANY.supportPhone
          ? `If an amount was debited but your order still displays "Confirming payment…", do not pay again. Contact ${COMPANY.supportEmail} or ${COMPANY.supportPhone} with your Razorpay payment reference for immediate reconciliation.`
          : `If an amount was debited but your order still displays "Confirming payment…", do not pay again. Contact ${COMPANY.supportEmail} with your Razorpay payment reference for immediate reconciliation.`,
      },
    ],
  },
};

export function LegalPage() {
  const { doc } = useParams<{ doc: string }>();
  const entry = LEGAL_DOCS[doc ?? 'privacy'] ?? LEGAL_DOCS.privacy;

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge>LEGAL</Badge>
        <span className="font-mono text-[11px] text-[#71717A]">
          Last updated: {COMPANY.lastUpdated}
        </span>
      </div>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">
        {entry.title}
      </h1>
      <p className="mt-2 text-sm text-[#71717A]">{entry.summary}</p>

      <div className="mt-8 space-y-6 rounded-[24px] border border-[#E4E4E7] bg-white p-8">
        {entry.sections.map((section) => (
          <section key={section.heading} className="space-y-2 border-b border-[#E4E4E7] pb-5 last:border-b-0 last:pb-0">
            <h2 className="font-display text-base font-semibold text-[#09090B]">
              {section.heading}
            </h2>
            <p className="text-sm leading-relaxed text-[#18181B]">{section.content}</p>
          </section>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-xs text-[#71717A]">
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
  const isDark = useIsDark();
  const [nodes, setNodes] = useState([
    { id: 0, x: 24, y: 36, on: true },
    { id: 1, x: 50, y: 24, on: true },
    { id: 2, x: 76, y: 40, on: false },
    { id: 3, x: 60, y: 72, on: true },
    { id: 4, x: 32, y: 68, on: false },
  ]);
  const active = nodes.filter((n) => n.on);

  return (
    <CursorGrid lightMode={!isDark} color="#2563EB" gridColor={isDark ? '#27272A' : '#E4E4E7'} clickPulse className="border-b border-[#E4E4E7]">
      <div className="mx-auto flex min-h-[75vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#71717A]">404</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#09090B]">Page not found.</h1>
        <div className="relative mt-8 h-44 w-full max-w-sm overflow-hidden rounded-[24px] border border-[#E4E4E7] bg-[#FAFAFA]">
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
        <Link to="/" className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-[#09090B] px-6 py-2.5 text-sm font-medium text-white">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
      </div>
    </CursorGrid>
  );
}
