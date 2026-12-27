// Shared cryptographic, pricing, validation, and CORS helpers for Razorpay Edge Functions.
// Runs in Deno (Supabase Edge Functions) using Web Crypto only.

export type PaidPlanTier = 'core' | 'plus' | 'pro';
export type BillingCycle = 'monthly' | 'annual';
export type Currency = 'INR' | 'USD';

// Authoritative server-side minor-unit price map (paise for INR, cents for USD).
export const CANONICAL_PLAN_PRICES: Record<
  PaidPlanTier,
  Record<Currency, Record<BillingCycle, number>>
> = {
  core: {
    INR: { monthly: 19900, annual: 190800 },
    USD: { monthly: 300, annual: 2880 },
  },
  plus: {
    INR: { monthly: 44900, annual: 430800 },
    USD: { monthly: 700, annual: 6720 },
  },
  pro: {
    INR: { monthly: 49900, annual: 478800 },
    USD: { monthly: 800, annual: 7680 },
  },
};

export function getCorsHeaders(req: Request): Record<string, string> {
  const reqOrigin = req.headers.get('origin') ?? '';
  const configuredOrigin = Deno.env.get('ALLOWED_ORIGIN')?.trim();
  const allowLocalhost = Deno.env.get('ALLOW_LOCALHOST_CORS') === 'true';

  const allowed = new Set<string>(['https://braincells-org.pages.dev']);
  if (configuredOrigin) allowed.add(configuredOrigin);
  if (allowLocalhost) {
    allowed.add('http://localhost:5173');
    allowed.add('http://127.0.0.1:5173');
  }

  const origin = allowed.has(reqOrigin) ? reqOrigin : configuredOrigin || 'https://braincells-org.pages.dev';

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-order-token',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin',
  };
}

export function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(corsHeaders ?? {}),
    },
  });
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[a-f0-9]+$/i.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return bytesToHex(new Uint8Array(signature));
}

/**
 * Constant-time comparison between two hex-encoded digests.
 */
export function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = hexToBytes(a);
  const bufB = hexToBytes(b);
  if (!bufA || !bufB || bufA.length !== bufB.length) return false;
  let diff = 0;
  for (let i = 0; i < bufA.length; i++) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

export function generateRandomHex(byteLength: number): string {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export function readTaxRateBps(): number {
  const raw = Deno.env.get('TAX_RATE_BPS')?.trim();
  if (!raw) return 0;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 5000) return 0;
  return parsed;
}

export function isUuid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}
