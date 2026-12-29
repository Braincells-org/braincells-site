import type { BillingCycle, Currency, PaidPlanTier } from '@/lib/entitlements';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;

export const isCheckoutConfigured = Boolean(SUPABASE_URL && RAZORPAY_KEY_ID);

const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let razorpayScriptPromise: Promise<void> | null = null;

export interface RazorpayBuyerPayload {
  plan_tier: PaidPlanTier;
  billing_cycle: BillingCycle;
  currency: Currency;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  company_name?: string;
  gstin?: string;
  billing_address: {
    line1: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  accepted_policies: true;
}

export interface CreateOrderResponse {
  internal_order_id: string;
  razorpay_order_id: string;
  amount: number;
  currency: Currency;
  subtotal_minor: number;
  tax_minor: number;
  receipt: string;
  key_id: string;
  status_token: string;
}

export interface VerifyPaymentRequest {
  internal_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  verified: boolean;
  status: 'paid_verified' | 'captured' | 'failed' | 'refunded' | 'created';
  internal_order_id: string;
  receipt: string;
  razorpay_payment_id: string;
  error?: string;
}

export interface OrderStatusResponse {
  internal_order_id: string;
  receipt: string;
  plan_tier: PaidPlanTier;
  billing_cycle: BillingCycle;
  currency: Currency;
  subtotal_minor: number;
  tax_minor: number;
  amount_minor: number;
  buyer_email: string;
  razorpay_payment_id: string | null;
  status: 'created' | 'paid_verified' | 'captured' | 'failed' | 'refunded';
  created_at: string;
  updated_at: string;
}

export interface RazorpaySuccessHandlerResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayPaymentFailedResponse {
  error: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
  };
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id: string;
  timeout?: number;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessHandlerResponse) => void;
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    confirm_close?: boolean;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', cb: (response: RazorpayPaymentFailedResponse) => void) => void;
  close?: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

export function loadRazorpayScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay Checkout requires a browser environment.'));
  }
  if (window.Razorpay) {
    return Promise.resolve();
  }
  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT_SRC}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          razorpayScriptPromise = null;
          reject(new Error('Could not load Razorpay Checkout. Check your network and try again.'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) {
        resolve();
      } else {
        razorpayScriptPromise = null;
        reject(new Error('Razorpay Checkout loaded without initializing.'));
      }
    };
    script.onerror = () => {
      razorpayScriptPromise = null;
      script.remove();
      reject(new Error('Could not load Razorpay Checkout. Check your network or ad-blocker and try again.'));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

function functionHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extra,
  };
  if (SUPABASE_ANON_KEY) {
    headers.apikey = SUPABASE_ANON_KEY;
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return headers;
}

async function parseEdgeResponse<T>(res: Response, fallbackMessage: string): Promise<T> {
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) {
    const errMsg =
      body && typeof body === 'object' && 'error' in body && typeof (body as { error: unknown }).error === 'string'
        ? (body as { error: string }).error
        : fallbackMessage;
    throw new Error(errMsg);
  }
  return body as T;
}

export async function createRazorpayOrder(
  payload: RazorpayBuyerPayload
): Promise<CreateOrderResponse> {
  if (!SUPABASE_URL) {
    throw new Error('Checkout is currently unavailable. Contact support to complete your order.');
  }

  // Explicitly construct request body with NO client-supplied amount/tax/total.
  const requestBody: RazorpayBuyerPayload = {
    plan_tier: payload.plan_tier,
    billing_cycle: payload.billing_cycle,
    currency: payload.currency,
    buyer_name: payload.buyer_name.trim(),
    buyer_email: payload.buyer_email.trim(),
    buyer_phone: payload.buyer_phone.trim(),
    company_name: payload.company_name?.trim() || undefined,
    gstin: payload.gstin?.trim().toUpperCase() || undefined,
    billing_address: {
      line1: payload.billing_address.line1.trim(),
      city: payload.billing_address.city.trim(),
      state: payload.billing_address.state.trim(),
      postal_code: payload.billing_address.postal_code.trim(),
      country: payload.billing_address.country.trim().toUpperCase(),
    },
    accepted_policies: true,
  };

  const res = await fetch(`${SUPABASE_URL}/functions/v1/razorpay-create-order`, {
    method: 'POST',
    headers: functionHeaders(),
    body: JSON.stringify(requestBody),
  });

  return parseEdgeResponse<CreateOrderResponse>(
    res,
    'Unable to prepare your order. Please check your details and try again.'
  );
}

export async function verifyRazorpayPayment(
  payload: VerifyPaymentRequest
): Promise<VerifyPaymentResponse> {
  if (!SUPABASE_URL) {
    throw new Error('Checkout verification is unavailable right now.');
  }

  const res = await fetch(`${SUPABASE_URL}/functions/v1/razorpay-verify-payment`, {
    method: 'POST',
    headers: functionHeaders(),
    body: JSON.stringify({
      internal_order_id: payload.internal_order_id,
      razorpay_payment_id: payload.razorpay_payment_id,
      razorpay_signature: payload.razorpay_signature,
    }),
  });

  return parseEdgeResponse<VerifyPaymentResponse>(
    res,
    'Payment verification could not be completed. Please contact support with your payment reference.'
  );
}

export async function fetchOrderStatus(
  internalOrderId: string,
  statusToken: string
): Promise<OrderStatusResponse> {
  if (!SUPABASE_URL) {
    throw new Error('Order status service is unavailable.');
  }

  const url = `${SUPABASE_URL}/functions/v1/razorpay-order-status?order=${encodeURIComponent(
    internalOrderId
  )}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: functionHeaders({ 'X-Order-Token': statusToken }),
  });

  return parseEdgeResponse<OrderStatusResponse>(
    res,
    'Could not load order status.'
  );
}

export function saveOrderStatusToken(internalOrderId: string, token: string): void {
  try {
    sessionStorage.setItem(`bc_order_token_${internalOrderId}`, token);
  } catch {
    // Ignore storage quota / privacy mode issues
  }
}

export function readOrderStatusToken(internalOrderId: string): string | null {
  try {
    return sessionStorage.getItem(`bc_order_token_${internalOrderId}`);
  } catch {
    return null;
  }
}

export function getPublicRazorpayKeyFallback(): string | undefined {
  return RAZORPAY_KEY_ID;
}
