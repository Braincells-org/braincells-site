import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import {
  getCorsHeaders,
  hmacSha256Hex,
  isUuid,
  jsonResponse,
  timingSafeEqualHex,
} from '../_shared/razorpay-utils.ts';

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, corsHeaders);
  }

  const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')?.trim();
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!keySecret || !supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { error: 'Payment verification service is not configured.' },
      500,
      corsHeaders
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ error: 'Invalid request body.' }, 400, corsHeaders);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
  }

  const internalOrderId = body.internal_order_id;
  const razorpayPaymentId = body.razorpay_payment_id;
  const razorpaySignature = body.razorpay_signature;

  if (!isUuid(internalOrderId)) {
    return jsonResponse({ error: 'Invalid order identifier.' }, 400, corsHeaders);
  }
  if (
    typeof razorpayPaymentId !== 'string' ||
    razorpayPaymentId.trim().length < 6 ||
    razorpayPaymentId.length > 80 ||
    !/^pay_[A-Za-z0-9]+$/.test(razorpayPaymentId.trim())
  ) {
    return jsonResponse({ error: 'Invalid payment identifier.' }, 400, corsHeaders);
  }
  if (typeof razorpaySignature !== 'string' || !/^[a-f0-9]{64}$/i.test(razorpaySignature.trim())) {
    return jsonResponse({ error: 'Invalid payment signature format.' }, 400, corsHeaders);
  }

  const cleanPaymentId = razorpayPaymentId.trim();
  const cleanSignature = razorpaySignature.trim().toLowerCase();

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // ALWAYS fetch the immutable razorpay_order_id from Postgres; NEVER trust client-sent order_id.
  const { data: order, error: fetchError } = await supabase
    .from('payment_orders')
    .select('id, receipt, razorpay_order_id, razorpay_payment_id, status')
    .eq('id', internalOrderId)
    .maybeSingle();

  if (fetchError) {
    return jsonResponse({ error: 'Unable to look up order.' }, 500, corsHeaders);
  }
  if (!order) {
    return jsonResponse({ error: 'Order not found.' }, 404, corsHeaders);
  }

  // Verify HMAC-SHA256(stored_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET) in constant time.
  const expectedSignature = await hmacSha256Hex(
    keySecret,
    `${order.razorpay_order_id}|${cleanPaymentId}`
  );

  if (!timingSafeEqualHex(expectedSignature, cleanSignature)) {
    return jsonResponse(
      { verified: false, error: 'Payment signature verification failed.' },
      400,
      corsHeaders
    );
  }

  // Idempotent return if already verified or captured.
  if (order.status === 'paid_verified' || order.status === 'captured') {
    if (order.razorpay_payment_id && order.razorpay_payment_id !== cleanPaymentId) {
      return jsonResponse(
        { verified: false, error: 'Order is already verified with a different payment reference.' },
        409,
        corsHeaders
      );
    }
    return jsonResponse(
      {
        verified: true,
        status: order.status,
        internal_order_id: order.id,
        receipt: order.receipt,
        razorpay_payment_id: order.razorpay_payment_id ?? cleanPaymentId,
      },
      200,
      corsHeaders
    );
  }

  // Do not overwrite refunded status.
  if (order.status === 'refunded') {
    return jsonResponse(
      {
        verified: true,
        status: 'refunded',
        internal_order_id: order.id,
        receipt: order.receipt,
        razorpay_payment_id: order.razorpay_payment_id ?? cleanPaymentId,
      },
      200,
      corsHeaders
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from('payment_orders')
    .update({
      status: 'paid_verified',
      razorpay_payment_id: cleanPaymentId,
    })
    .eq('id', order.id)
    .in('status', ['created', 'failed'])
    .select('id, receipt, status, razorpay_payment_id')
    .maybeSingle();

  if (updateError) {
    return jsonResponse({ error: 'Could not finalize payment verification.' }, 500, corsHeaders);
  }

  if (!updated) {
    // Re-read in case webhook concurrently transitioned status to captured.
    const { data: latest } = await supabase
      .from('payment_orders')
      .select('id, receipt, status, razorpay_payment_id')
      .eq('id', order.id)
      .maybeSingle();

    return jsonResponse(
      {
        verified: true,
        status: latest?.status ?? 'paid_verified',
        internal_order_id: order.id,
        receipt: latest?.receipt ?? order.receipt,
        razorpay_payment_id: latest?.razorpay_payment_id ?? cleanPaymentId,
      },
      200,
      corsHeaders
    );
  }

  return jsonResponse(
    {
      verified: true,
      status: updated.status,
      internal_order_id: updated.id,
      receipt: updated.receipt,
      razorpay_payment_id: updated.razorpay_payment_id,
    },
    200,
    corsHeaders
  );
});
