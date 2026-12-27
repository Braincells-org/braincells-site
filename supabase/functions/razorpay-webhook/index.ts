import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import {
  hmacSha256Hex,
  jsonResponse,
  timingSafeEqualHex,
} from '../_shared/razorpay-utils.ts';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')?.trim();
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Webhook handler is not configured.' }, 500);
  }

  const signatureHeader = req.headers.get('x-razorpay-signature')?.trim();
  if (!signatureHeader || !/^[a-f0-9]{64}$/i.test(signatureHeader)) {
    return jsonResponse({ error: 'Missing or invalid webhook signature.' }, 401);
  }

  // Read the RAW request body string BEFORE calling JSON.parse().
  const rawBody = await req.text();
  const expectedSignature = await hmacSha256Hex(webhookSecret, rawBody);

  if (!timingSafeEqualHex(expectedSignature, signatureHeader.toLowerCase())) {
    return jsonResponse({ error: 'Webhook signature mismatch.' }, 401);
  }

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string; status?: string } };
      order?: { entity?: { id?: string; status?: string } };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  const eventType = typeof event.event === 'string' ? event.event : 'unknown';
  const eventId = req.headers.get('x-razorpay-event-id')?.trim();

  if (!eventId) {
    return jsonResponse({ error: 'Missing x-razorpay-event-id header.' }, 400);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Idempotent deduplication via primary key on razorpay_webhook_events.
  const { error: dedupeError } = await supabase
    .from('razorpay_webhook_events')
    .insert({
      event_id: eventId,
      event_type: eventType,
      payload: event,
    });

  if (dedupeError) {
    // Postgres unique violation code 23505 => already processed.
    if (dedupeError.code === '23505') {
      return jsonResponse({ ok: true, duplicate: true }, 200);
    }
    return jsonResponse({ error: 'Could not record webhook event.' }, 500);
  }

  const paymentEntity = event.payload?.payment?.entity;
  const orderEntity = event.payload?.order?.entity;
  const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id ?? null;
  const razorpayPaymentId = paymentEntity?.id ?? null;

  if (razorpayOrderId) {
    if (eventType === 'payment.captured') {
      await supabase
        .from('payment_orders')
        .update({
          status: 'captured',
          ...(razorpayPaymentId ? { razorpay_payment_id: razorpayPaymentId } : {}),
        })
        .eq('razorpay_order_id', razorpayOrderId)
        .neq('status', 'refunded');
    } else if (eventType === 'order.paid') {
      await supabase
        .from('payment_orders')
        .update({
          status: 'captured',
          ...(razorpayPaymentId ? { razorpay_payment_id: razorpayPaymentId } : {}),
        })
        .eq('razorpay_order_id', razorpayOrderId)
        .neq('status', 'refunded');
    } else if (eventType === 'payment.failed') {
      // Never downgrade an already verified, captured, or refunded order on a stale failure event.
      await supabase
        .from('payment_orders')
        .update({
          status: 'failed',
          ...(razorpayPaymentId ? { razorpay_payment_id: razorpayPaymentId } : {}),
        })
        .eq('razorpay_order_id', razorpayOrderId)
        .eq('status', 'created');
    }
  }

  return jsonResponse({ ok: true }, 200);
});
