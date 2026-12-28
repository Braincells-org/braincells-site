import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import { APPLE_SPRING } from '@/components/SmoothScrollProvider';
import { Input, Label } from '@/components/ui/primitives';
import { COMPANY, hasConfiguredSupportEmail } from '@/content/company';
import {
  DISPLAY_TAX_RATE_BPS,
  PAID_PLAN_META,
  calculateDisplayAmounts,
  formatMoney,
  isBillingCycle,
  isCurrency,
  isPaidPlanTier,
  type BillingCycle,
  type Currency,
  type PaidPlanTier,
} from '@/lib/entitlements';
import {
  createRazorpayOrder,
  fetchOrderStatus,
  getPublicRazorpayKeyFallback,
  isCheckoutConfigured,
  loadRazorpayScript,
  readOrderStatusToken,
  saveOrderStatusToken,
  verifyRazorpayPayment,
  type OrderStatusResponse,
} from '@/lib/razorpay';

const COUNTRIES = [
  { code: 'IN', label: 'India' },
  { code: 'US', label: 'United States' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'CA', label: 'Canada' },
  { code: 'SG', label: 'Singapore' },
  { code: 'AU', label: 'Australia' },
  { code: 'DE', label: 'Germany' },
  { code: 'AE', label: 'United Arab Emirates' },
];

const checkoutSchema = z.object({
  buyer_name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Name must be 120 characters or fewer.'),
  buyer_email: z
    .string()
    .trim()
    .email('Please enter a valid email address for receipts.')
    .max(254, 'Email address is too long.'),
  buyer_phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s\-()]{7,24}$/, 'Enter a valid phone number including country code (e.g. +91 9876543210).'),
  company_name: z.string().trim().max(160, 'Company name must be 160 characters or fewer.').optional(),
  gstin: z
    .string()
    .trim()
    .refine(
      (val) => !val || (/^[A-Za-z0-9\-]{5,32}$/.test(val)),
      'GSTIN or Tax ID should be 5–32 letters, numbers, or hyphens.'
    )
    .optional(),
  address_line1: z
    .string()
    .trim()
    .min(3, 'Please enter your street address for invoicing.')
    .max(200, 'Address must be 200 characters or fewer.'),
  city: z.string().trim().min(2, 'Please enter your city.').max(80, 'City name is too long.'),
  state: z
    .string()
    .trim()
    .min(2, 'Please enter your state or province.')
    .max(80, 'State name is too long.'),
  postal_code: z
    .string()
    .trim()
    .min(3, 'Please enter your postal or PIN code.')
    .max(20, 'Postal code is too long.'),
  country: z.string().trim().regex(/^[A-Z]{2}$/, 'Please select a valid country.'),
  accepted_policies: z.boolean().refine((v) => v === true, {
    message: 'Please accept the Terms, Privacy, and Refund policies before paying.',
  }),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

type PaymentStage = 'idle' | 'preparing' | 'opening' | 'verifying';

export function CheckoutPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialPlan: PaidPlanTier = isPaidPlanTier(searchParams.get('plan'))
    ? (searchParams.get('plan') as PaidPlanTier)
    : 'pro';
  const initialCycle: BillingCycle = isBillingCycle(searchParams.get('cycle'))
    ? (searchParams.get('cycle') as BillingCycle)
    : 'monthly';
  const initialCurrency: Currency = isCurrency(searchParams.get('currency'))
    ? (searchParams.get('currency') as Currency)
    : 'INR';

  const [plan, setPlan] = useState<PaidPlanTier>(initialPlan);
  const [cycle, setCycle] = useState<BillingCycle>(initialCycle);
  const [currency, setCurrency] = useState<Currency>(initialCurrency);
  const [stage, setStage] = useState<PaymentStage>('idle');
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerInfo, setBannerInfo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      buyer_name: '',
      buyer_email: '',
      buyer_phone: initialCurrency === 'INR' ? '+91 ' : '',
      company_name: '',
      gstin: '',
      address_line1: '',
      city: '',
      state: '',
      postal_code: '',
      country: initialCurrency === 'INR' ? 'IN' : 'US',
      accepted_policies: false,
    },
  });

  // Sync URL query parameters cleanly when buyer toggles plan/cycle/currency.
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    next.set('plan', plan);
    next.set('cycle', cycle);
    next.set('currency', currency);
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [plan, cycle, currency, searchParams, setSearchParams]);

  const handleCurrencyChange = (nextCurrency: Currency) => {
    setCurrency(nextCurrency);
    const currentPhone = getValues('buyer_phone').trim();
    if (nextCurrency === 'INR' && currentPhone === '') {
      setValue('buyer_phone', '+91 ');
      setValue('country', 'IN');
    } else if (nextCurrency === 'USD' && currentPhone === '+91') {
      setValue('buyer_phone', '');
      setValue('country', 'US');
    }
  };

  const amounts = calculateDisplayAmounts(plan, cycle, currency, DISPLAY_TAX_RATE_BPS);
  const planMeta = PAID_PLAN_META[plan];
  const isBusy = stage !== 'idle';

  const onSubmit = async (values: CheckoutFormValues) => {
    setBannerError(null);
    setBannerInfo(null);

    if (!isCheckoutConfigured) {
      setBannerError('Checkout is currently unavailable. Contact support to complete your order.');
      return;
    }

    setStage('preparing');
    try {
      await loadRazorpayScript();

      const order = await createRazorpayOrder({
        plan_tier: plan,
        billing_cycle: cycle,
        currency,
        buyer_name: values.buyer_name,
        buyer_email: values.buyer_email,
        buyer_phone: values.buyer_phone,
        company_name: values.company_name,
        gstin: values.gstin,
        billing_address: {
          line1: values.address_line1,
          city: values.city,
          state: values.state,
          postal_code: values.postal_code,
          country: values.country,
        },
        accepted_policies: true,
      });

      saveOrderStatusToken(order.internal_order_id, order.status_token);

      const RazorpayCtor = window.Razorpay;
      const key = order.key_id || getPublicRazorpayKeyFallback();
      if (!RazorpayCtor || !key) {
        throw new Error('Payment checkout could not be initialized. Please try again.');
      }

      setStage('opening');
      const rzp = new RazorpayCtor({
        key,
        amount: order.amount,
        currency: order.currency,
        name: COMPANY.brandName,
        description: `BrainCells ${planMeta.name} (${cycle === 'annual' ? 'Annual' : 'Monthly'})`,
        image: '/brand/logo.png',
        order_id: order.razorpay_order_id,
        timeout: 600,
        prefill: {
          name: values.buyer_name.trim(),
          email: values.buyer_email.trim(),
          contact: values.buyer_phone.trim(),
        },
        theme: { color: '#09090B' },
        modal: {
          escape: true,
          confirm_close: true,
          ondismiss: () => {
            setStage('idle');
            setBannerInfo('Payment window closed before completion. No charge was confirmed.');
          },
        },
        handler: async (response) => {
          setStage('verifying');
          setBannerInfo(null);
          try {
            const verification = await verifyRazorpayPayment({
              internal_order_id: order.internal_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (!verification.verified) {
              setStage('idle');
              setBannerError(
                verification.error || 'Payment verification failed. Contact support before retrying.'
              );
              return;
            }
            navigate(`/checkout/status?order=${encodeURIComponent(order.internal_order_id)}`, {
              replace: true,
            });
          } catch (err) {
            setStage('idle');
            setBannerError(
              err instanceof Error
                ? err.message
                : 'Unable to verify payment right now. Check your order status or contact support.'
            );
          }
        },
      });

      rzp.on('payment.failed', (failure) => {
        setStage('idle');
        const reason = failure.error?.description || failure.error?.reason;
        setBannerError(
          reason
            ? `Payment failed: ${reason}`
            : 'Payment could not be completed. Please try another method or retry.'
        );
      });

      rzp.open();
    } catch (err) {
      setStage('idle');
      setBannerError(
        err instanceof Error
          ? err.message
          : 'Unable to start checkout. Please try again or contact support.'
      );
    }
  };

  const payButtonLabel =
    stage === 'preparing'
      ? 'Preparing order…'
      : stage === 'opening'
      ? 'Opening Razorpay…'
      : stage === 'verifying'
      ? 'Verifying payment…'
      : `Pay ${formatMoney(amounts.totalMinor, currency)}`;

  return (
    <div className="min-h-[calc(100vh-3rem)] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to pricing
            </Link>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#09090B]">
              Checkout
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 font-mono text-[11px] text-[#71717A]">
            <Lock className="h-3 w-3 text-[#059669]" />
            Razorpay Standard Checkout
          </span>
        </div>

        {!isCheckoutConfigured && (
          <div className="mb-8 flex items-start gap-3 rounded-[16px] border border-[#D97706]/30 bg-[#D97706]/8 p-4 text-sm text-[#18181B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <div>
              <p className="font-medium text-[#09090B]">
                Checkout is currently unavailable. Contact support to complete your order.
              </p>
              <p className="mt-1 text-xs text-[#71717A]">
                Live payment keys are not configured for this deployment yet.{' '}
                <Link to="/contact" className="font-medium text-[#2563EB] hover:underline">
                  Contact support
                </Link>{' '}
                to arrange access.
              </p>
            </div>
          </div>
        )}

        {bannerError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-[16px] border border-[#DC2626]/30 bg-[#DC2626]/6 p-4 text-sm text-[#991B1B]"
          >
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{bannerError}</span>
          </div>
        )}

        {bannerInfo && (
          <div className="mb-6 flex items-start gap-3 rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 text-sm text-[#18181B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#71717A]" />
            <span>{bannerInfo}</span>
          </div>
        )}

        <form
          id="checkout-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
        >
          {/* Left: Billing & Buyer Details Form */}
          <div className="space-y-6 rounded-[20px] border border-[#E4E4E7] bg-white p-6 sm:p-7 lg:col-span-7">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#09090B]">
                Billing & buyer details
              </h2>
              <p className="mt-1 text-xs text-[#71717A]">
                Used strictly for order confirmation, tax invoicing, and Razorpay prefill.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="buyer_name">Full name</Label>
                <Input
                  id="buyer_name"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.buyer_name)}
                  {...register('buyer_name')}
                />
                {errors.buyer_name && (
                  <p className="text-xs text-[#DC2626]">{errors.buyer_name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="buyer_email">Email address</Label>
                <Input
                  id="buyer_email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  aria-invalid={Boolean(errors.buyer_email)}
                  {...register('buyer_email')}
                />
                {errors.buyer_email && (
                  <p className="text-xs text-[#DC2626]">{errors.buyer_email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="buyer_phone">
                  Phone number {currency === 'INR' ? '(+91 default)' : '(with country code)'}
                </Label>
                <Input
                  id="buyer_phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={currency === 'INR' ? '+91 9876543210' : '+1 415 555 0100'}
                  aria-invalid={Boolean(errors.buyer_phone)}
                  {...register('buyer_phone')}
                />
                {errors.buyer_phone && (
                  <p className="text-xs text-[#DC2626]">{errors.buyer_phone.message}</p>
                )}
              </div>
            </div>

            <div className="border-t border-[#E4E4E7] pt-5">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
                Tax & billing address
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="company_name">Company / legal name (optional)</Label>
                  <Input
                    id="company_name"
                    autoComplete="organization"
                    placeholder="Acme Labs Pvt. Ltd."
                    {...register('company_name')}
                  />
                  {errors.company_name && (
                    <p className="text-xs text-[#DC2626]">{errors.company_name.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="gstin">GSTIN / Tax ID (optional)</Label>
                  <Input
                    id="gstin"
                    placeholder="Enter tax identifier"
                    className="font-mono uppercase"
                    {...register('gstin')}
                  />
                  {errors.gstin && (
                    <p className="text-xs text-[#DC2626]">{errors.gstin.message}</p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="address_line1">Billing address</Label>
                  <Input
                    id="address_line1"
                    autoComplete="street-address"
                    placeholder="Street address, building, suite"
                    aria-invalid={Boolean(errors.address_line1)}
                    {...register('address_line1')}
                  />
                  {errors.address_line1 && (
                    <p className="text-xs text-[#DC2626]">{errors.address_line1.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    autoComplete="address-level2"
                    placeholder="City"
                    aria-invalid={Boolean(errors.city)}
                    {...register('city')}
                  />
                  {errors.city && <p className="text-xs text-[#DC2626]">{errors.city.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="state">State / Province</Label>
                  <Input
                    id="state"
                    autoComplete="address-level1"
                    placeholder="State or province"
                    aria-invalid={Boolean(errors.state)}
                    {...register('state')}
                  />
                  {errors.state && <p className="text-xs text-[#DC2626]">{errors.state.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="postal_code">Postal / PIN code</Label>
                  <Input
                    id="postal_code"
                    autoComplete="postal-code"
                    placeholder="Postal code"
                    aria-invalid={Boolean(errors.postal_code)}
                    {...register('postal_code')}
                  />
                  {errors.postal_code && (
                    <p className="text-xs text-[#DC2626]">{errors.postal_code.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="country">Country</Label>
                  <select
                    id="country"
                    autoComplete="country"
                    className="flex h-10 w-full rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    {...register('country')}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label} ({c.code})
                      </option>
                    ))}
                  </select>
                  {errors.country && (
                    <p className="text-xs text-[#DC2626]">{errors.country.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-[12px] border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3 text-xs leading-relaxed text-[#71717A]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#09090B]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                No card details stored on BrainCells servers
              </span>
              <p className="mt-1">
                Cards, UPI, netbanking, and wallet payments are handled securely inside the Razorpay
                Checkout modal after you submit this form.
              </p>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#18181B]">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#D4D4D8] accent-[#09090B]"
                  {...register('accepted_policies')}
                />
                <span>
                  I agree to the{' '}
                  <Link to="/legal/terms" className="font-medium text-[#2563EB] hover:underline">
                    Terms of Service
                  </Link>
                  ,{' '}
                  <Link to="/legal/privacy" className="font-medium text-[#2563EB] hover:underline">
                    Privacy Policy
                  </Link>
                  ,{' '}
                  <Link to="/legal/refunds" className="font-medium text-[#2563EB] hover:underline">
                    Refund & Cancellation Policy
                  </Link>
                  , and{' '}
                  <Link to="/legal/delivery" className="font-medium text-[#2563EB] hover:underline">
                    Digital Delivery Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.accepted_policies && (
                <p className="text-xs text-[#DC2626]">{errors.accepted_policies.message}</p>
              )}
            </div>
          </div>

          {/* Right: Sticky Order Summary */}
          <aside className="rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-6 lg:sticky lg:top-20 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
                Order summary
              </p>
              <Link to="/pricing" className="text-xs font-medium text-[#2563EB] hover:underline">
                Compare plans
              </Link>
            </div>

            {/* Plan Switcher */}
            <div className="mt-4 inline-flex w-full rounded-full border border-[#E4E4E7] bg-white p-1">
              {(['core', 'plus', 'pro'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  disabled={isBusy}
                  onClick={() => setPlan(tier)}
                  className={`relative flex-1 rounded-full py-1.5 text-xs font-medium capitalize transition-colors ${
                    plan === tier ? 'text-white' : 'text-[#71717A] hover:text-[#09090B]'
                  }`}
                >
                  {plan === tier && (
                    <motion.span
                      layoutId="checkout-plan-thumb"
                      transition={APPLE_SPRING}
                      className="absolute inset-0 rounded-full bg-[#09090B]"
                    />
                  )}
                  <span className="relative z-10">{tier}</span>
                </button>
              ))}
            </div>

            <div className="mt-5">
              <h2 className="font-display text-xl font-semibold text-[#09090B]">
                BrainCells {planMeta.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#71717A]">{planMeta.summary}</p>
            </div>

            {/* Cycle & Currency Switchers */}
            <div className="mt-5 flex flex-col gap-2.5">
              <div className="inline-flex w-full rounded-full border border-[#E4E4E7] bg-white p-1">
                {(['monthly', 'annual'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    disabled={isBusy}
                    onClick={() => setCycle(c)}
                    className={`relative flex-1 rounded-full py-1.5 text-xs font-medium transition-colors ${
                      cycle === c ? 'text-[#09090B]' : 'text-[#71717A]'
                    }`}
                  >
                    {cycle === c && (
                      <motion.span
                        layoutId="checkout-cycle-thumb"
                        transition={APPLE_SPRING}
                        className="absolute inset-0 rounded-full bg-[#FAFAFA] ring-1 ring-[#E4E4E7]"
                      />
                    )}
                    <span className="relative z-10">
                      {c === 'monthly' ? 'Monthly' : 'Annual (Save 20%)'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="inline-flex w-full rounded-full border border-[#E4E4E7] bg-white p-1 font-mono text-xs">
                {(['INR', 'USD'] as const).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleCurrencyChange(cur)}
                    className={`relative flex-1 rounded-full py-1.5 font-medium transition-colors ${
                      currency === cur ? 'text-[#09090B]' : 'text-[#71717A]'
                    }`}
                  >
                    {currency === cur && (
                      <motion.span
                        layoutId="checkout-currency-thumb"
                        transition={APPLE_SPRING}
                        className="absolute inset-0 rounded-full bg-[#FAFAFA] ring-1 ring-[#E4E4E7]"
                      />
                    )}
                    <span className="relative z-10">{cur === 'INR' ? 'INR ₹' : 'USD $'}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Itemized Pricing */}
            <div className="mt-6 space-y-3 border-t border-[#E4E4E7] pt-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">
                  {planMeta.name} ({cycle === 'annual' ? '12 months' : '1 month'})
                </span>
                <span className="font-mono font-medium tabular-nums text-[#09090B]">
                  {formatMoney(amounts.subtotalMinor, currency)}
                </span>
              </div>
              {cycle === 'annual' && (
                <div className="flex items-center justify-between text-xs text-[#71717A]">
                  <span>Effective monthly rate</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(amounts.monthlyEquivalentMinor, currency)}/mo
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#71717A]">
                  {DISPLAY_TAX_RATE_BPS > 0
                    ? `Tax (${(DISPLAY_TAX_RATE_BPS / 100).toFixed(DISPLAY_TAX_RATE_BPS % 100 === 0 ? 0 : 2)}%)`
                    : 'Taxes'}
                </span>
                <span className="text-right font-mono text-xs text-[#71717A]">
                  {DISPLAY_TAX_RATE_BPS > 0
                    ? formatMoney(amounts.taxMinor, currency)
                    : 'Applicable taxes shown at payment'}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-3">
                <span className="font-semibold text-[#09090B]">Total payable today</span>
                <span className="font-display text-xl font-semibold tabular-nums text-[#09090B]">
                  {formatMoney(amounts.totalMinor, currency)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy || !isCheckoutConfigured}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] px-6 text-sm font-medium text-white transition-all hover:bg-[#18181B] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#D4D4D8] disabled:text-[#52525B]"
            >
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{payButtonLabel}</span>
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-[#71717A]">
              <Lock className="h-3 w-3" />
              Powered by Razorpay
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

export function CheckoutStatusPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order')?.trim() ?? '';
  const [order, setOrder] = useState<OrderStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const loadStatus = useCallback(async () => {
    if (!orderId) {
      setError('No order reference was provided.');
      setLoading(false);
      return;
    }

    if (!isCheckoutConfigured) {
      setError('Order verification service is not configured.');
      setLoading(false);
      return;
    }

    const token = readOrderStatusToken(orderId);
    if (!token) {
      setError(
        'Receipt access token is not available in this browser session. Please check your confirmation email or contact support with your Order ID.'
      );
      setLoading(false);
      return;
    }

    try {
      const data = await fetchOrderStatus(orderId, token);
      setOrder(data);
      setError(null);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to retrieve order status.');
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  // Poll cleanly while the payment is settling between checkout handler and webhook.
  useEffect(() => {
    if (!order || order.status !== 'created' || attempts >= 6) return;
    const timer = window.setTimeout(() => {
      setAttempts((n) => n + 1);
      void loadStatus();
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [order, attempts, loadStatus]);

  const isConfirmed = order?.status === 'paid_verified' || order?.status === 'captured';
  const isFailed = order?.status === 'failed';

  return (
    <div className="min-h-[calc(100vh-3rem)] bg-white px-6 py-16">
      <div className="mx-auto max-w-xl rounded-[24px] border border-[#E4E4E7] bg-white p-8">
        {loading ? (
          <div className="flex flex-col items-center py-10 text-center">
            <LatticeLoader label="Confirming payment…" showTimer={false} color="#2563EB" />
            <p className="mt-4 text-xs text-[#71717A]">
              Checking server-verified status for your order.
            </p>
          </div>
        ) : error ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
              <AlertCircle className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#09090B]">
              Unable to load receipt
            </h1>
            <p className="text-sm text-[#71717A]">{error}</p>
            {orderId && (
              <p className="font-mono text-xs text-[#71717A]">Order reference: {orderId}</p>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/checkout"
                className="rounded-full bg-[#09090B] px-5 py-2 text-xs font-medium text-white hover:bg-[#18181B]"
              >
                Return to checkout
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-[#E4E4E7] bg-white px-5 py-2 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                Contact support
              </Link>
            </div>
          </div>
        ) : order && isConfirmed ? (
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#059669]/12 text-[#059669]">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#059669]">
                  {order.status === 'captured' ? 'Payment captured' : 'Payment verified'}
                </p>
                <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#09090B]">
                  Order confirmed
                </h1>
              </div>
            </div>

            <div className="mt-6 divide-y divide-[#E4E4E7] rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] px-5 text-sm">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[#71717A]">Order ID</span>
                <span className="truncate font-mono text-xs text-[#09090B]">
                  {order.internal_order_id}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[#71717A]">Receipt</span>
                <span className="font-mono text-xs text-[#09090B]">{order.receipt}</span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[#71717A]">Payment ID</span>
                <span className="font-mono text-xs text-[#09090B]">
                  {order.razorpay_payment_id ?? 'Confirmed'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[#71717A]">Plan</span>
                <span className="font-medium capitalize text-[#09090B]">
                  BrainCells {order.plan_tier} ({order.billing_cycle})
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[#71717A]">Amount paid</span>
                <span className="font-mono font-semibold tabular-nums text-[#09090B]">
                  {formatMoney(order.amount_minor, order.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[#71717A]">Email</span>
                <span className="text-xs text-[#09090B]">{order.buyer_email}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/"
                className="rounded-full bg-[#09090B] px-5 py-2 text-xs font-medium text-white hover:bg-[#18181B]"
              >
                Back to BrainCells
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-[#E4E4E7] bg-white px-5 py-2 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                Need billing help?
              </Link>
            </div>
          </div>
        ) : order && isFailed ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
              <XCircle className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#09090B]">Payment failed</h1>
            <p className="text-sm text-[#71717A]">
              This payment was not completed. No verified order was activated.
            </p>
            <p className="font-mono text-xs text-[#71717A]">Order ID: {order.internal_order_id}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to={`/checkout?plan=${order.plan_tier}&cycle=${order.billing_cycle}&currency=${order.currency}`}
                className="rounded-full bg-[#09090B] px-5 py-2 text-xs font-medium text-white hover:bg-[#18181B]"
              >
                Retry payment
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-[#E4E4E7] bg-white px-5 py-2 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                Contact support
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4 py-6 text-center">
            <LatticeLoader label="Confirming payment…" showTimer={false} color="#2563EB" />
            <h1 className="font-display text-2xl font-semibold text-[#09090B]">
              Confirming payment…
            </h1>
            <p className="max-w-sm text-sm text-[#71717A]">
              Waiting for final confirmation from Razorpay. If you already paid, do not pay again —
              check back shortly
              {hasConfiguredSupportEmail() ? ` or email ${COMPANY.supportEmail}.` : ' or contact support.'}
            </p>
            {order && (
              <p className="font-mono text-xs text-[#71717A]">
                Order ID: {order.internal_order_id}
              </p>
            )}
            <button
              type="button"
              onClick={() => void loadStatus()}
              className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-1.5 text-xs font-medium text-[#09090B] hover:bg-white"
            >
              Refresh status
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
