import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Minus } from 'lucide-react';
import { LocalSubNav } from '@/components/LocalSubNav';
import {
  PricingTiers,
  type PricingTier,
  type PricingTiersBilling,
} from '@/components/vengeance/pricing-tiers';
import { Badge } from '@/components/ui/primitives';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import {
  CANONICAL_PLAN_PRICES,
  formatMoney,
  type Currency,
  type PaidPlanTier,
} from '@/lib/entitlements';

const MATRIX = [
  { label: 'Cliance, Nexora & Owl access', free: true, core: true, plus: true, pro: true },
  { label: 'Personal API keys (SHA-256)', free: '1', core: '3', plus: '5', pro: '15' },
  { label: 'Custom accent colors', free: false, core: true, plus: true, pro: true },
  { label: 'Cliance Verified badge', free: false, core: false, plus: true, pro: true },
  { label: 'Compact UI density', free: false, core: false, plus: true, pro: true },
  { label: 'Full profile & workspace customization', free: false, core: false, plus: false, pro: true },
  { label: 'Priority Kestrel-126M & Cliance rank', free: false, core: false, plus: false, pro: true },
  { label: '30-day audit logs & GST/VAT PDF invoices', free: false, core: false, plus: false, pro: true },
];

export function PricingPage() {
  const navigate = useNavigate();
  const [billing, setBilling] = useState<PricingTiersBilling>('monthly');
  const [currency, setCurrency] = useState<Currency>('INR');
  const [goal, setGoal] = useState<'explore' | 'ship' | 'pro'>('explore');
  const [teamNeed, setTeamNeed] = useState<'solo' | 'org'>('solo');

  const recommended =
    teamNeed === 'org' ? 'enterprise' : goal === 'pro' ? 'pro' : goal === 'ship' ? 'plus' : 'core';

  const isINR = currency === 'INR';
  const cycleParam = billing === 'yearly' ? 'annual' : 'monthly';

  const goCheckout = (plan: PaidPlanTier) => {
    navigate(`/checkout?plan=${plan}&cycle=${cycleParam}&currency=${currency}`);
  };

  const annualNote = (plan: PaidPlanTier) =>
    `Billed ${formatMoney(CANONICAL_PLAN_PRICES[plan][currency].annual, currency)}/yr`;

  const tiers: PricingTier[] = [
    {
      id: 'core',
      name: 'Core',
      description:
        billing === 'yearly'
          ? `Removes starter limits. ${annualNote('core')}.`
          : 'Removes starter limits with custom workspace accents.',
      price: isINR ? { monthly: 199, yearly: 159 } : { monthly: 3, yearly: 2.4 },
      cta: { label: 'Choose Core', onClick: () => goCheckout('core') },
      featuresLabel: 'Everything in Free, plus:',
      features: [
        { label: <><b>3</b> personal API keys</> },
        { label: 'Higher workspace usage limits' },
        { label: 'Custom accent colors' },
        { label: 'Standard email support' },
      ],
    },
    {
      id: 'plus',
      name: 'Plus',
      description:
        billing === 'yearly'
          ? `Added identity perks and compact density. ${annualNote('plus')}.`
          : 'Added identity perks and compact density.',
      price: isINR ? { monthly: 449, yearly: 359 } : { monthly: 7, yearly: 5.6 },
      cta: { label: 'Choose Plus', onClick: () => goCheckout('plus') },
      featuresLabel: 'Everything in Core, plus:',
      features: [
        { label: <><b>Cliance Verified</b> badge</> },
        { label: 'Compact UI density toggle' },
        { label: <><b>5</b> scoped API keys</> },
        { label: 'Expanded account quotas' },
      ],
    },
    {
      id: 'pro',
      name: 'Pro',
      featured: true,
      description:
        billing === 'yearly'
          ? `Best value — ${annualNote('pro')}.`
          : isINR
          ? 'Only ₹50 more than Plus — ₹399/mo billed annually.'
          : 'Only $1 more than Plus — $6.40/mo billed annually.',
      price: isINR ? { monthly: 499, yearly: 399 } : { monthly: 8, yearly: 6.4 },
      cta: { label: 'Continue with Pro', onClick: () => goCheckout('pro') },
      featuresLabel: 'Everything in Plus, plus:',
      features: [
        { label: <><b>Full profile & theme</b> customization</> },
        { label: <><b>15</b> scoped API keys</> },
        { label: 'Priority Kestrel-126M & Cliance ranking' },
        { label: '30-day audit logs & GST/VAT PDF invoices' },
      ],
    },
  ];

  return (
    <div className="bg-white">
      <LocalSubNav
        title="Pricing"
        links={[
          { label: 'Plans', href: '#plans' },
          { label: 'Compare', href: '#compare' },
          { label: 'FAQ', href: '#faq' },
        ]}
      />

      {/* Unified Light Canvas Header & Segmented Controls (exact 1128px inner width) */}
      <section className="mx-auto max-w-[1160px] px-4 pt-16 pb-10 text-center">
        <p className="bc-eyebrow">
          Unified Subscription
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-[#09090B]">
          One plan for every BrainCells app.
        </h1>
        <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-[#52525B]">
          Start free and upgrade when you need higher quotas, verified badges, or priority inference.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {/* Monthly / Yearly segmented control with layoutId thumb */}
          <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FAFAFA] p-1">
            {(['monthly', 'yearly'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBilling(b)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  billing === b ? 'text-[#09090B]' : 'text-[#71717A]'
                }`}
              >
                {billing === b && (
                  <motion.span
                    layoutId="pricing-billing-thumb"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 rounded-full bg-white shadow-xs ring-1 ring-[#E4E4E7]"
                  />
                )}
                <span className="relative z-10">{b === 'monthly' ? 'Monthly' : 'Yearly -20%'}</span>
              </button>
            ))}
          </div>

          {/* INR / USD segmented control with layoutId thumb */}
          <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FAFAFA] p-1 font-mono text-xs">
            {(['INR', 'USD'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`relative rounded-full px-4 py-1.5 font-medium transition-colors ${
                  currency === c ? 'text-[#09090B]' : 'text-[#71717A]'
                }`}
              >
                {currency === c && (
                  <motion.span
                    layoutId="pricing-currency-thumb"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 rounded-full bg-white shadow-xs ring-1 ring-[#E4E4E7]"
                  />
                )}
                <span className="relative z-10">{c === 'INR' ? 'INR ₹' : 'USD $'}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compact Free ₹0 strip aligned flush with PricingTiers 3-column grid (1128px) */}
        <div className="mx-auto mt-10 flex w-full max-w-[1128px] flex-col items-center justify-between gap-3 rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] px-6 py-4 sm:flex-row">
          <div className="flex flex-wrap items-center gap-3 text-left">
            <Badge>FREE</Badge>
            <span className="font-display text-lg font-semibold tabular-nums text-[#09090B]">
              {isINR ? '₹0' : '$0'}
            </span>
            <span className="text-xs text-[#71717A]">
              Cliance, Nexora & Owl · 1 API key · MFA & JSON export
            </span>
          </div>
          <Link
            to="/products"
            className="rounded-full border border-[#E4E4E7] bg-white px-4 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFA]"
          >
            Explore products
          </Link>
        </div>
      </section>

      {/* Real Vengeance UI PricingTiers (Core & Plus light, ONLY Pro dark obsidian) */}
      <div id="plans" className="w-full bg-white">
        <PricingTiers
          badge={null}
          title={null}
          description={null}
          showBillingSwitch={false}
          tiers={tiers}
          billing={billing}
          onBillingChange={setBilling}
          currency={isINR ? '₹' : '$'}
          locale={isINR ? 'en-IN' : 'en-US'}
          yearlyDiscountLabel="Save 20%"
          animateIn={false}
          className="pt-4 pb-16 @5xl:py-12"
          enterprise={{
            name: 'Organization & Enterprise',
            description:
              'Custom seats, workspace brand theming, RBAC, shared org API keys, webhooks, and custom SLA.',
            cta: { label: 'Contact Sales', onClick: () => navigate('/contact') },
            features: [
              { label: 'Dedicated SSO & RBAC roles' },
              { label: '1-year audit log retention' },
              { label: 'Custom inference throughput' },
            ],
          }}
        />
      </div>

      {/* Clean 2-question "Which plan fits me?" Recommender */}
      <section className="mx-auto max-w-[1160px] px-4 pt-6 pb-8">
        <div className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-6 lg:flex-row lg:items-center">
          <div>
            <p className="bc-eyebrow">Plan Recommender</p>
            <p className="mt-1 text-sm font-medium text-[#09090B]">
              Which plan fits your workflow?
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <select
              aria-label="Primary goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value as 'explore' | 'ship' | 'pro')}
              className="h-9 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-[#09090B]"
            >
              <option value="explore">Exploring tools</option>
              <option value="ship">Verified badge & compact UI</option>
              <option value="pro">Priority inference & GST invoices</option>
            </select>
            <select
              aria-label="Team size"
              value={teamNeed}
              onChange={(e) => setTeamNeed(e.target.value as 'solo' | 'org')}
              className="h-9 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-[#09090B]"
            >
              <option value="solo">Just me</option>
              <option value="org">Team / organization</option>
            </select>
            <span className="rounded-full border border-[#09090B] bg-[#09090B] px-3.5 py-1.5 font-mono text-[11px] uppercase text-white">
              Suggested: {recommended}
            </span>
          </div>
        </div>
      </section>

      {/* Clean Hairline Comparison Table aligned flush to PricingTiers (1128px) */}
      <section id="compare" className="mx-auto max-w-[1160px] px-4 py-24">
        <p className="bc-eyebrow">Details</p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
          Compare plans
        </h2>
        <div className="mt-6 overflow-x-auto border-y border-[#E4E4E7]">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4E4E7] font-mono text-[11px] uppercase text-[#71717A]">
                <th className="py-3.5 font-medium">Feature</th>
                <th className="py-3.5 font-medium">Free</th>
                <th className="py-3.5 font-medium">Core</th>
                <th className="py-3.5 font-medium">Plus</th>
                <th className="py-3.5 font-medium text-[#09090B]">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {MATRIX.map((r) => (
                <tr key={r.label}>
                  <td className="py-3.5 font-medium text-[#09090B]">{r.label}</td>
                  {(['free', 'core', 'plus', 'pro'] as const).map((t) => {
                    const v = r[t];
                    return (
                      <td key={t} className="py-3.5 font-mono text-[#71717A]">
                        {v === true ? (
                          <Check className="h-4 w-4 text-[#059669]" />
                        ) : v === false ? (
                          <Minus className="h-4 w-4 text-[#E4E4E7]" />
                        ) : (
                          <span className={t === 'pro' ? 'font-semibold text-[#09090B]' : ''}>
                            {v}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Billing FAQ aligned flush to PricingTiers (1128px) */}
      <section id="faq" className="mx-auto max-w-[1160px] px-4 pb-28">
        <p className="bc-eyebrow">Billing</p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
          FAQ
        </h2>
        <div className="mt-6 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
          {[
            [
              'Why is Pro only ₹50 more than Plus?',
              'Plus adds the Cliance Verified badge and compact density. Pro includes full customization, 15 scoped API keys, priority Kestrel-126M inference, and GST/VAT PDF invoices — and drops to ₹399/mo billed annually (₹4,788/yr).',
            ],
            [
              'How are payments processed?',
              'Paid plans are billed through Razorpay Standard Checkout (cards, UPI, netbanking, and wallets) with server-side signature verification. Applicable taxes, if any, are shown before payment.',
            ],
            [
              'Does one plan unlock every BrainCells product?',
              'Yes. One BrainCells subscription applies your tier across Cliance, Kestrel-126M, Nexora, and Owl.',
            ],
          ].map(([q, a]) => (
            <div key={q} className="grid gap-2 py-6 md:grid-cols-12 md:gap-8">
              <p className="text-sm font-medium text-[#09090B] md:col-span-5">{q}</p>
              <p className="text-sm leading-relaxed text-[#52525B] md:col-span-7">{a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
