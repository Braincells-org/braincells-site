export type PlanTier = 'free' | 'core' | 'plus' | 'pro' | 'enterprise';
export type PaidPlanTier = 'core' | 'plus' | 'pro';
export type Currency = 'INR' | 'USD';
export type BillingCycle = 'monthly' | 'annual';

export const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  core: 1,
  plus: 2,
  pro: 3,
  enterprise: 4,
};

export function hasTier(current: PlanTier, required: PlanTier): boolean {
  return TIER_RANK[current] >= TIER_RANK[required];
}

// Plan API key limits from the BrainCells specification
export const TIER_LIMITS: Record<PlanTier, { apiKeys: number }> = {
  free: { apiKeys: 1 },
  core: { apiKeys: 3 },
  plus: { apiKeys: 5 },
  pro: { apiKeys: 15 },
  enterprise: { apiKeys: 100 },
};

// Canonical integer minor-unit pricing (paise for INR, cents for USD).
// Authoritative totals are recomputed server-side inside supabase/functions/razorpay-create-order.
export const CANONICAL_PLAN_PRICES: Record<
  PaidPlanTier,
  Record<Currency, Record<BillingCycle, number>>
> = {
  core: {
    INR: { monthly: 19900, annual: 190800 }, // ₹199/mo | ₹1,908/yr (₹159/mo)
    USD: { monthly: 300, annual: 2880 }, // $3/mo | $28.80/yr ($2.40/mo)
  },
  plus: {
    INR: { monthly: 44900, annual: 430800 }, // ₹449/mo | ₹4,308/yr (₹359/mo)
    USD: { monthly: 700, annual: 6720 }, // $7/mo | $67.20/yr ($5.60/mo)
  },
  pro: {
    INR: { monthly: 49900, annual: 478800 }, // ₹499/mo | ₹4,788/yr (₹399/mo)
    USD: { monthly: 800, annual: 7680 }, // $8/mo | $76.80/yr ($6.40/mo)
  },
};

export const PAID_PLAN_META: Record<
  PaidPlanTier,
  { name: string; summary: string; highlights: string[] }
> = {
  core: {
    name: 'Core',
    summary: 'Removes starter limits with custom workspace accents.',
    highlights: ['3 personal API keys', 'Higher workspace limits', 'Custom accent colors'],
  },
  plus: {
    name: 'Plus',
    summary: 'Added identity perks and compact density.',
    highlights: ['Cliance Verified badge', 'Compact UI density', '5 scoped API keys'],
  },
  pro: {
    name: 'Pro',
    summary: 'Full customization, priority inference, and GST/VAT PDF invoices.',
    highlights: ['15 scoped API keys', 'Priority Kestrel-126M & Cliance rank', '30-day audit logs'],
  },
};

export function isPaidPlanTier(value: string | null | undefined): value is PaidPlanTier {
  return value === 'core' || value === 'plus' || value === 'pro';
}

export function isBillingCycle(value: string | null | undefined): value is BillingCycle {
  return value === 'monthly' || value === 'annual';
}

export function isCurrency(value: string | null | undefined): value is Currency {
  return value === 'INR' || value === 'USD';
}

// Display tax rate in basis points (default 0 — never hardcode an assumed GST charge).
// Server-side Edge Function uses TAX_RATE_BPS as the authoritative value.
const rawTaxBps = Number(import.meta.env.VITE_TAX_RATE_BPS ?? 0);
export const DISPLAY_TAX_RATE_BPS =
  Number.isInteger(rawTaxBps) && rawTaxBps >= 0 && rawTaxBps <= 5000 ? rawTaxBps : 0;

export function calculateDisplayAmounts(
  plan: PaidPlanTier,
  cycle: BillingCycle,
  currency: Currency,
  taxRateBps: number = DISPLAY_TAX_RATE_BPS
) {
  const subtotalMinor = CANONICAL_PLAN_PRICES[plan][currency][cycle];
  const taxMinor = taxRateBps > 0 ? Math.round((subtotalMinor * taxRateBps) / 10000) : 0;
  const totalMinor = subtotalMinor + taxMinor;
  const monthlyEquivalentMinor =
    cycle === 'annual' ? Math.round(subtotalMinor / 12) : subtotalMinor;

  return { subtotalMinor, taxMinor, totalMinor, monthlyEquivalentMinor };
}

export function formatMoney(minor: number, currency: Currency): string {
  const major = minor / 100;
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: minor % 100 !== 0 ? 2 : 0,
    maximumFractionDigits: minor % 100 !== 0 ? 2 : 0,
  }).format(major);
}
