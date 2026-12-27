import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import {
  getCorsHeaders,
  isUuid,
  jsonResponse,
  sha256Hex,
  timingSafeEqualHex,
} from '../_shared/razorpay-utils.ts';

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, corsHeaders);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Order status service is not configured.' }, 500, corsHeaders);
  }

  const url = new URL(req.url);
  const internalOrderId = url.searchParams.get('order');
  const token = req.headers.get('x-order-token')?.trim() ?? '';

  if (!isUuid(internalOrderId)) {
    return jsonResponse({ error: 'Invalid order identifier.' }, 400, corsHeaders);
  }
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return jsonResponse({ error: 'Missing or invalid receipt token.' }, 401, corsHeaders);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: order, error } = await supabase
    .from('payment_orders')
    .select(
      'id, receipt, plan_tier, billing_cycle, currency, subtotal_minor, tax_minor, amount_minor, buyer_email, razorpay_payment_id, status, status_token_hash, created_at, updated_at'
    )
    .eq('id', internalOrderId)
    .maybeSingle();

  if (error) {
    return jsonResponse({ error: 'Unable to fetch order.' }, 500, corsHeaders);
  }
  if (!order) {
    return jsonResponse({ error: 'Order not found.' }, 404, corsHeaders);
  }

  const tokenHash = await sha256Hex(token.toLowerCase());
  if (!timingSafeEqualHex(order.status_token_hash, tokenHash)) {
    return jsonResponse({ error: 'Unauthorized receipt request.' }, 401, corsHeaders);
  }

  return jsonResponse(
    {
      internal_order_id: order.id,
      receipt: order.receipt,
      plan_tier: order.plan_tier,
      billing_cycle: order.billing_cycle,
      currency: order.currency,
      subtotal_minor: order.subtotal_minor,
      tax_minor: order.tax_minor,
      amount_minor: order.amount_minor,
      buyer_email: order.buyer_email,
      razorpay_payment_id: order.razorpay_payment_id,
      status: order.status,
      created_at: order.created_at,
      updated_at: order.updated_at,
    },
    200,
    corsHeaders
  );
});
