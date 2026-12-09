import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Metode tidak diizinkan.' }, 405);
  }

  try {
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
      return jsonResponse({ error: 'Silakan masuk terlebih dahulu untuk memesan tiket.' }, 401);
    }

    // Periksa peran di sisi server (hanya 'pengunjung' yang boleh membeli tiket)
    const { data: profile, error: profErr } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, role')
      .eq('id', user.id)
      .single();

    if (profErr || !profile) {
      return jsonResponse({ error: 'Profil pengguna tidak ditemukan.' }, 403);
    }

    if (profile.role !== 'pengunjung') {
      return jsonResponse(
        { error: 'Akun penyelenggara (EO) tidak dapat membeli tiket.' },
        403
      );
    }

    const body = await req.json();
    const ticketTypeId = String(body?.ticket_type_id ?? '');
    const quantity = Number(body?.quantity);

    if (!ticketTypeId || !Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
      return jsonResponse(
        { error: 'Pilih tipe tiket yang valid dan jumlah 1 sampai 5 tiket.' },
        400
      );
    }

    // Ambil harga & kuota dari database (bukan dari klien)
    const { data: ticketType, error: ttErr } = await supabaseAdmin
      .from('ticket_types')
      .select('id, event_id, name, price_idr, quota, events(id, title, status)')
      .eq('id', ticketTypeId)
      .single();

    if (ttErr || !ticketType || ticketType.events?.status !== 'terbit') {
      return jsonResponse({ error: 'Tipe tiket tidak ditemukan atau event belum terbit.' }, 404);
    }

    // Hitung kuota terpakai dari pesanan menunggu atau dibayar
    const { data: existingOrders, error: ordErr } = await supabaseAdmin
      .from('orders')
      .select('quantity')
      .eq('ticket_type_id', ticketType.id)
      .in('status', ['menunggu', 'dibayar']);

    if (ordErr) {
      return jsonResponse({ error: 'Gagal memeriksa sisa kuota tiket.' }, 500);
    }

    const usedQuota = (existingOrders ?? []).reduce((sum, row) => sum + (row.quantity ?? 0), 0);
    const remainingQuota = ticketType.quota - usedQuota;

    if (quantity > remainingQuota) {
      return jsonResponse(
        {
          error:
            remainingQuota <= 0
              ? 'Maaf, kuota tipe tiket ini sudah habis.'
              : `Kuota tidak mencukupi. Tersisa ${remainingQuota} tiket.`,
        },
        409
      );
    }

    const totalIdr = ticketType.price_idr * quantity;
    const paymentModeEnv = (Deno.env.get('PAYMENT_MODE') ?? 'midtrans_sandbox').toLowerCase();
    const isSimulated = paymentModeEnv === 'simulated';
    const midtransOrderId = `ORD-${Date.now()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

    const { data: order, error: createOrderErr } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: user.id,
        event_id: ticketType.event_id,
        ticket_type_id: ticketType.id,
        quantity,
        total_idr: totalIdr,
        status: 'menunggu',
        payment_mode: isSimulated ? 'simulasi' : 'midtrans_sandbox',
        midtrans_order_id: midtransOrderId,
      })
      .select('*')
      .single();

    if (createOrderErr || !order) {
      return jsonResponse({ error: 'Gagal membuat pesanan tiket.' }, 500);
    }

    if (isSimulated) {
      return jsonResponse({
        order,
        payment_mode: 'simulasi',
        snap_token: null,
      });
    }

    const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY') ?? '';
    if (!serverKey) {
      return jsonResponse(
        { error: 'MIDTRANS_SERVER_KEY belum diatur di secret Edge Function.' },
        500
      );
    }

    const snapRes = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Basic ${btoa(`${serverKey}:`)}`,
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: midtransOrderId,
          gross_amount: totalIdr,
        },
        item_details: [
          {
            id: ticketType.id,
            price: ticketType.price_idr,
            quantity,
            name: `${ticketType.events?.title ?? 'Event'} - ${ticketType.name}`.slice(0, 50),
          },
        ],
        customer_details: {
          first_name: profile.full_name,
          email: user.email,
        },
      }),
    });

    const snapData = await snapRes.json();
    if (!snapRes.ok || !snapData?.token) {
      await supabaseAdmin
        .from('orders')
        .update({ status: 'gagal' })
        .eq('id', order.id);

      return jsonResponse(
        {
          error:
            snapData?.error_messages?.[0] ||
            'Gagal membuat sesi pembayaran Midtrans Sandbox.',
        },
        502
      );
    }

    return jsonResponse({
      order,
      payment_mode: 'midtrans_sandbox',
      snap_token: snapData.token,
      redirect_url: snapData.redirect_url ?? null,
    });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Kesalahan server.' },
      500
    );
  }
});
