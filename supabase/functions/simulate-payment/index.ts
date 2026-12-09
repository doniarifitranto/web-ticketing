import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { issueTicketsForOrder } from '../_shared/tickets.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Metode tidak diizinkan.' }, 405);
  }

  try {
    const paymentModeEnv = (Deno.env.get('PAYMENT_MODE') ?? 'midtrans_sandbox').toLowerCase();
    if (paymentModeEnv !== 'simulated') {
      return jsonResponse(
        { error: 'Mode simulasi tidak aktif pada server ini.' },
        403
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const authHeader = req.headers.get('Authorization') ?? '';

    const supabaseUserClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const {
      data: { user },
      error: authErr,
    } = await supabaseUserClient.auth.getUser();

    if (authErr || !user) {
      return jsonResponse({ error: 'Silakan masuk terlebih dahulu.' }, 401);
    }

    const body = await req.json();
    const orderId = String(body?.order_id ?? '');
    if (!orderId) {
      return jsonResponse({ error: 'ID pesanan wajib diisi.' }, 400);
    }

    const { data: order, error: orderErr } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single();

    if (orderErr || !order) {
      return jsonResponse({ error: 'Pesanan tidak ditemukan.' }, 404);
    }

    if (order.payment_mode !== 'simulasi') {
      return jsonResponse({ error: 'Pesanan ini tidak memakai mode simulasi.' }, 400);
    }

    const { data: updatedOrder, error: updErr } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'dibayar',
        paid_at: order.paid_at ?? new Date().toISOString(),
      })
      .eq('id', order.id)
      .select('*')
      .single();

    if (updErr || !updatedOrder) {
      return jsonResponse({ error: 'Gagal memperbarui status pesanan simulasi.' }, 500);
    }

    await issueTicketsForOrder(supabaseAdmin, updatedOrder);

    return jsonResponse({ order: updatedOrder, status: 'dibayar' });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Kesalahan server.' },
      500
    );
  }
});
