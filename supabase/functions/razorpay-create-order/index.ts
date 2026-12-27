import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import {
  CANONICAL_PLAN_PRICES,
  generateRandomHex,
  getCorsHeaders,
  jsonResponse,
  readTaxRateBps,
  sha256Hex,
  type BillingCycle,
  type Currency,
  type PaidPlanTier,
} from '../_shared/razorpay-utils.ts';

function isValidEmail(email: string): boolean {
  return email.length >= 3 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  return /^\+?[0-9\s\-()]{7,24}$/.test(phone);
}

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, corsHeaders);
  }

  // Fail closed if any required secret or credential is missing (no dev/fallback values).
  const keyId = Deno.env.get('RAZORPAY_KEY_ID')?.trim();
  const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')?.trim();
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!keyId || !keySecret || !supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { error: 'Checkout is currently unavailable. Please contact support.' },
      500,
      corsHeaders
    );
  }

  let rawBody: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ error: 'Invalid request body.' }, 400, corsHeaders);
    }
    rawBody = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
  }

  const planTier = rawBody.plan_tier;
  const billingCycle = rawBody.billing_cycle;
  const currency = rawBody.currency;

  if (planTier !== 'core' && planTier !== 'plus' && planTier !== 'pro') {
    return jsonResponse({ error: 'Please select a valid paid plan (core, plus, or pro).' }, 400, corsHeaders);
  }
  if (billingCycle !== 'monthly' && billingCycle !== 'annual') {
    return jsonResponse({ error: 'Please select a valid billing cycle (monthly or annual).' }, 400, corsHeaders);
  }
  if (currency !== 'INR' && currency !== 'USD') {
    return jsonResponse({ error: 'Please select a supported currency (INR or USD).' }, 400, corsHeaders);
  }
  if (rawBody.accepted_policies !== true) {
    return jsonResponse(
      { error: 'You must accept the Terms of Service, Privacy Policy, and Refund Policy.' },
      400,
      corsHeaders
    );
  }

  const buyerName = typeof rawBody.buyer_name === 'string' ? rawBody.buyer_name.trim() : '';
  const buyerEmail = typeof rawBody.buyer_email === 'string' ? rawBody.buyer_email.trim().toLowerCase() : '';
  const buyerPhone = typeof rawBody.buyer_phone === 'string' ? rawBody.buyer_phone.trim() : '';
  const companyName =
    typeof rawBody.company_name === 'string' && rawBody.company_name.trim().length > 0
      ? rawBody.company_name.trim()
      : null;
  const gstin =
    typeof rawBody.gstin === 'string' && rawBody.gstin.trim().length > 0
      ? rawBody.gstin.trim().toUpperCase()
      : null;

  if (buyerName.length < 2 || buyerName.length > 120) {
    return jsonResponse({ error: 'Please enter your full name.' }, 400, corsHeaders);
  }
  if (!isValidEmail(buyerEmail)) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400, corsHeaders);
  }
  if (!isValidPhone(buyerPhone)) {
    return jsonResponse({ error: 'Please enter a valid phone number.' }, 400, corsHeaders);
  }
  if (companyName && companyName.length > 160) {
    return jsonResponse({ error: 'Company name must be 160 characters or fewer.' }, 400, corsHeaders);
  }
  if (gstin && (gstin.length < 5 || gstin.length > 32 || !/^[A-Z0-9\-]+$/.test(gstin))) {
    return jsonResponse({ error: 'Please enter a valid GSTIN or Tax ID.' }, 400, corsHeaders);
  }

  const addr = rawBody.billing_address;
  if (!addr || typeof addr !== 'object' || Array.isArray(addr)) {
    return jsonResponse({ error: 'Billing address is required.' }, 400, corsHeaders);
  }
  const addrObj = addr as Record<string, unknown>;
  const line1 = typeof addrObj.line1 === 'string' ? addrObj.line1.trim() : '';
  const city = typeof addrObj.city === 'string' ? addrObj.city.trim() : '';
  const state = typeof addrObj.state === 'string' ? addrObj.state.trim() : '';
  const postalCode = typeof addrObj.postal_code === 'string' ? addrObj.postal_code.trim() : '';
  const country = typeof addrObj.country === 'string' ? addrObj.country.trim().toUpperCase() : '';

  if (line1.length < 3 || line1.length > 200) {
    return jsonResponse({ error: 'Please enter a valid street address.' }, 400, corsHeaders);
  }
  if (city.length < 2 || city.length > 80) {
    return jsonResponse({ error: 'Please enter a valid city.' }, 400, corsHeaders);
  }
  if (state.length < 2 || state.length > 80) {
    return jsonResponse({ error: 'Please enter a valid state or province.' }, 400, corsHeaders);
  }
  if (postalCode.length < 3 || postalCode.length > 20) {
    return jsonResponse({ error: 'Please enter a valid postal code.' }, 400, corsHeaders);
  }
  if (!/^[A-Z]{2}$/.test(country)) {
    return jsonResponse({ error: 'Please enter a valid 2-letter country code (e.g. IN, US).' }, 400, corsHeaders);
  }

  // Recompute amounts strictly from canonical server-side price map.
  // Any amount, subtotal, tax, or total fields from the client are completely ignored.
  const subtotalMinor =
    CANONICAL_PLAN_PRICES[planTier as PaidPlanTier][currency as Currency][billingCycle as BillingCycle];
  const taxRateBps = readTaxRateBps();
  const taxMinor = taxRateBps > 0 ? Math.round((subtotalMinor * taxRateBps) / 10000) : 0;
  const amountMinor = subtotalMinor + taxMinor;

  const receipt = `bc_${Date.now().toString(36)}_${generateRandomHex(4)}`.slice(0, 40);
  const statusToken = generateRandomHex(32);
  const statusTokenHash = await sha256Hex(statusToken);

  // Create order with Razorpay Orders API (do NOT pass expire_by).
  const basicAuth = btoa(`${keyId}:${keySecret}`);
  let rzpOrder: { id: string; amount: number; currency: string };
  try {
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountMinor,
        currency,
        receipt,
        notes: {
          plan_tier: planTier,
          billing_cycle: billingCycle,
          internal_receipt: receipt,
        },
      }),
    });

    if (!rzpRes.ok) {
      return jsonResponse(
        { error: 'Unable to initialize payment order with gateway. Please try again.' },
        502,
        corsHeaders
      );
    }

    const data = await rzpRes.json();
    if (!data?.id || typeof data.id !== 'string') {
      return jsonResponse({ error: 'Gateway returned an invalid order response.' }, 502, corsHeaders);
    }
    rzpOrder = data;
  } catch {
    return jsonResponse(
      { error: 'Could not reach payment gateway. Please try again.' },
      502,
      corsHeaders
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: inserted, error: insertError } = await supabase
    .from('payment_orders')
    .insert({
      receipt,
      plan_tier: planTier,
      billing_cycle: billingCycle,
      currency,
      subtotal_minor: subtotalMinor,
      tax_minor: taxMinor,
      amount_minor: amountMinor,
      buyer_name: buyerName,
      buyer_email: buyerEmail,
      buyer_phone: buyerPhone,
      company_name: companyName,
      gstin,
      billing_address: { line1, city, state, postal_code: postalCode, country },
      razorpay_order_id: rzpOrder.id,
      status: 'created',
      status_token_hash: statusTokenHash,
    })
    .select('id, razorpay_order_id, amount_minor, currency, subtotal_minor, tax_minor, receipt')
    .single();

  if (insertError || !inserted) {
    return jsonResponse(
      { error: 'Could not record payment order. Please try again.' },
      500,
      corsHeaders
    );
  }

  return jsonResponse(
    {
      internal_order_id: inserted.id,
      razorpay_order_id: inserted.razorpay_order_id,
      amount: inserted.amount_minor,
      currency: inserted.currency,
      subtotal_minor: inserted.subtotal_minor,
      tax_minor: inserted.tax_minor,
      receipt: inserted.receipt,
      key_id: keyId,
      status_token: statusToken,
    },
    200,
    corsHeaders
  );
});
