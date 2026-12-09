import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
  Ticket,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/useAuth';
import { Alert } from '../components/ui/Alert';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatDateTimeId, formatRupiah } from '../constants/labels';

const ORDER_STATUS_ALERT = {
  menunggu: {
    variant: 'warning',
    title: 'Menunggu pembayaran',
    body: 'Selesaikan pembayaran Anda. Status akan diperbarui otomatis setelah konfirmasi diterima.',
    icon: Clock,
  },
  dibayar: {
    variant: 'success',
    title: 'Pembayaran diterima',
    body: 'Tiket kamu sudah terbit. Buka menu Tiket Saya untuk melihat kode QR dan kode check-in.',
    icon: CheckCircle2,
  },
  gagal: {
    variant: 'error',
    title: 'Pembayaran gagal',
    body: 'Transaksi dibatalkan atau gagal diproses. Anda dapat membuat pesanan baru.',
    icon: XCircle,
  },
  kedaluwarsa: {
    variant: 'error',
    title: 'Pesanan kedaluwarsa',
    body: 'Batas waktu pembayaran telah habis. Silakan buat pesanan baru.',
    icon: AlertTriangle,
  },
};

export function OrderStatusPage() {
  const { orderId } = useParams();
  const { user } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchOrder = useCallback(async () => {
    if (!supabase || !user || !orderId) return;
    const { data, error } = await supabase
      .from('orders')
      .select(
        'id, quantity, total_idr, status, payment_mode, midtrans_order_id, created_at, paid_at, events(id, title, start_at, venue_name), ticket_types(name)'
      )
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single();

    if (error || !data) {
      setErrorMessage('Pesanan tidak ditemukan atau Anda tidak memiliki akses.');
    } else {
      setOrder(data);
    }
    setLoading(false);
  }, [orderId, user]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Polling otomatis setiap 3 detik selama status masih 'menunggu'
  useEffect(() => {
    if (!order || order.status !== 'menunggu') return undefined;
    const timer = window.setInterval(fetchOrder, 3000);
    return () => window.clearInterval(timer);
  }, [order, fetchOrder]);

  async function handleSimulatePaid() {
    if (!supabase || !order) return;
    setSimulating(true);
    setErrorMessage('');

    try {
      const { data, error } = await supabase.functions.invoke('simulate-payment', {
        body: { order_id: order.id },
      });

      if (error || data?.error) {
        setErrorMessage(
          data?.error || error?.message || 'Gagal menjalankan simulasi pembayaran.'
        );
        return;
      }

      await fetchOrder();
    } finally {
      setSimulating(false);
    }
  }

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memuat status pembayaran…</p>
      </section>
    );
  }

  if (!order) {
    return (
      <div className="eo-page">
        <Alert variant="error" title="Pesanan tidak ditemukan">
          {errorMessage || 'Pesanan tidak tersedia.'}
        </Alert>
        <Link to="/" className="btn btn--primary">
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    );
  }

  const statusInfo = ORDER_STATUS_ALERT[order.status] || ORDER_STATUS_ALERT.menunggu;

  return (
    <div className="eo-page">
      <div>
        <Link to="/" className="btn btn--ghost">
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Beranda</span>
        </Link>
        <h1>Status Pembayaran</h1>
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Terjadi kendala">
          {errorMessage}
        </Alert>
      ) : null}

      <Alert variant={statusInfo.variant} title={statusInfo.title}>
        {statusInfo.body}
      </Alert>

      {order.payment_mode === 'simulasi' ? (
        <Alert variant="info" title="Mode Simulasi (Demo)">
          Pesanan ini dibuat dalam mode simulasi untuk keperluan demo, bukan transaksi
          Midtrans nyata.
        </Alert>
      ) : null}

      <section className="card" aria-labelledby="order-detail-title">
        <div className="eo-event-card__top">
          <h2 id="order-detail-title" style={{ marginBottom: 0 }}>
            Detail Pesanan
          </h2>
          <StatusBadge status={order.status} />
        </div>

        <dl className="detail-dl">
          <div>
            <dt>Nomor pesanan</dt>
            <dd className="mono-code">{order.midtrans_order_id}</dd>
          </div>
          <div>
            <dt>Event</dt>
            <dd>{order.events?.title || '-'}</dd>
          </div>
          <div>
            <dt>Tipe &amp; jumlah tiket</dt>
            <dd>
              {order.ticket_types?.name || '-'} × {order.quantity} tiket
            </dd>
          </div>
          <div>
            <dt>Total bayar</dt>
            <dd>{formatRupiah(order.total_idr)}</dd>
          </div>
          <div>
            <dt>Dibuat pada</dt>
            <dd>{formatDateTimeId(order.created_at)}</dd>
          </div>
          {order.paid_at ? (
            <div>
              <dt>Dibayar pada</dt>
              <dd>{formatDateTimeId(order.paid_at)}</dd>
            </div>
          ) : null}
        </dl>

        <div className="action-row">
          {order.status === 'dibayar' ? (
            <Link to="/tiket-saya" className="btn btn--primary">
              <Ticket size={18} aria-hidden="true" />
              <span>Buka Tiket Saya</span>
            </Link>
          ) : null}

          {order.status === 'menunggu' ? (
            <>
              <button type="button" className="btn btn--soft" onClick={fetchOrder}>
                <RefreshCw size={18} aria-hidden="true" />
                <span>Periksa Status</span>
              </button>

              {order.payment_mode === 'simulasi' ? (
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={simulating}
                  onClick={handleSimulatePaid}
                >
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    {simulating
                      ? 'Memproses simulasi…'
                      : 'Simulasikan Pembayaran Berhasil'}
                  </span>
                </button>
              ) : null}
            </>
          ) : null}

          {(order.status === 'gagal' || order.status === 'kedaluwarsa') &&
          order.events?.id ? (
            <Link to={`/event/${order.events.id}/pesan`} className="btn btn--primary">
              <Ticket size={18} aria-hidden="true" />
              <span>Pesan Ulang</span>
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}
