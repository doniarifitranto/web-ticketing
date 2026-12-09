import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SHORT_CODE_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateQrToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateShortCode(length = 8): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += SHORT_CODE_CHARS[bytes[i] % SHORT_CODE_CHARS.length];
  }
  return code;
}

export async function issueTicketsForOrder(
  supabaseAdmin: SupabaseClient,
  order: {
    id: string;
    event_id: string;
    user_id: string;
    ticket_type_id: string;
    quantity: number;
  }
) {
  const { count, error: countErr } = await supabaseAdmin
    .from('tickets')
    .select('id', { count: 'exact', head: true })
    .eq('order_id', order.id);

  if (countErr) {
    throw new Error(`Gagal memeriksa tiket pesanan: ${countErr.message}`);
  }

  if ((count ?? 0) >= order.quantity) {
    return;
  }

  const toCreate = order.quantity - (count ?? 0);
  const rows = Array.from({ length: toCreate }, () => ({
    order_id: order.id,
    event_id: order.event_id,
    user_id: order.user_id,
    ticket_type_id: order.ticket_type_id,
    qr_token: generateQrToken(),
    short_code: generateShortCode(8),
  }));

  const { error: insertErr } = await supabaseAdmin.from('tickets').insert(rows);
  if (insertErr) {
    throw new Error(`Gagal menerbitkan tiket: ${insertErr.message}`);
  }
}
