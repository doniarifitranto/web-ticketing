import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { issueTicketsForOrder } from '../_shared/tickets.ts';

async function sha512Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-512', data);
  return Array.from(new Uint8Array(hashBuffer), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}

function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): 'menunggu' | 'dibayar' | 'gagal' | 'kedaluwarsa' {
  if (transactionStatus === 'capture') {
    return fraudStatus === 'accept' ? 'dibayar' : 'menunggu';
  }
  if (transactionStatus === 'settlement') {
    return 'dibayar';
  }
  if (transactionStatus === 'pending') {
    return 'menunggu';
  }
  if (transactionStatus === 'expire') {
    return 'kedaluwarsa';
  }
  if (
    transactionStatus === 'cancel' ||
    transactionStatus === 'deny' ||
    transactionStatus === 'failure'
  ) {
    return 'gagal';
  }
  return 'menunggu';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Metode tidak diizinkan.' }, 405);
  }

  try {
    const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY') ?? '';
    if (!serverKey) {
      return jsonResponse({ error: 'MIDTRANS_SERVER_KEY belum diatur.' }, 500);
    }

    const payload = await req.json();
    const orderId = String(payload?.order_id ?? '');
    const statusCode = String(payload?.status_code ?? '');
    const grossAmount = String(payload?.gross_amount ?? '');
    const signatureKey = String(payload?.signature_key ?? '').toLowerCase();
    const transactionStatus = String(payload?.transaction_status ?? '');
    const fraudStatus = payload?.fraud_status ? String(payload.fraud_status) : undefined;

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return jsonResponse({ error: 'Payload notifikasi tidak lengkap.' }, 400);
    }

    const expectedSignature = await sha512Hex(
      `${orderId}${statusCode}${grossAmount}${serverKey}`
    );

    if (signatureKey !== expectedSignature) {
      return jsonResponse({ error: 'Signature tidak valid.' }, 403);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const { data: order, error: orderErr } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('midtrans_order_id', orderId)
      .single();

    if (orderErr || !order) {
      return jsonResponse({ error: 'Pesanan tidak ditemukan.' }, 404);
    }

    const nextStatus = mapMidtransStatus(transactionStatus, fraudStatus);
    const updateData: Record<string, unknown> = { status: nextStatus };
    if (nextStatus === 'dibayar' && !order.paid_at) {
      updateData.paid_at = new Date().toISOString();
    }

    const { data: updatedOrder, error: updErr } = await supabaseAdmin
      .from('orders')
      .update(updateData)
      .eq('id', order.id)
      .select('*')
      .single();

    if (updErr || !updatedOrder) {
      return jsonResponse({ error: 'Gagal memperbarui status pesanan.' }, 500);
    }

    if (nextStatus === 'dibayar') {
      await issueTicketsForOrder(supabaseAdmin, updatedOrder);
    }

    return jsonResponse({ received: true, status: nextStatus });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Kesalahan server.' },
      500
    );
  }
});
