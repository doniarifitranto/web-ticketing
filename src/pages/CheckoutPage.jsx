import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Lock, Minus, Plus, Ticket } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/useAuth';
import { openSnapPopup } from '../lib/midtrans';
import { Alert } from '../components/ui/Alert';
import { formatDateTimeId, formatRupiah } from '../constants/labels';

export function CheckoutPage() {
  const { eventId } = useParams();
  const [searchParams] = useSearchParams();
  const initialTypeId = searchParams.get('type') || '';

  const { user, profile, isEo, signOut } = useAuth();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [selectedTypeId, setSelectedTypeId] = useState(initialTypeId);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCheckoutData() {
      if (!supabase || !eventId) return;
      setLoading(true);
      setErrorMessage('');

      const [evRes, ttRes] = await Promise.all([
        supabase
          .from('events')
          .select('id, title, start_at, venue_name, status')
          .eq('id', eventId)
          .eq('status', 'terbit')
          .single(),
        supabase
          .from('ticket_types')
          .select('id, name, price_idr, quota')
          .eq('event_id', eventId)
          .order('price_idr', { ascending: true }),
      ]);

      if (!active) return;

      if (evRes.error || !evRes.data) {
        setErrorMessage('Event tidak ditemukan atau belum diterbitkan.');
        setLoading(false);
        return;
      }

      const types = ttRes.data || [];
      setEventData(evRes.data);
      setTicketTypes(types);

      if (types.length > 0) {
        const hasInitial = types.some((t) => t.id === initialTypeId);
        setSelectedTypeId(hasInitial ? initialTypeId : types[0].id);
      }
      setLoading(false);
    }

    loadCheckoutData();
    return () => {
      active = false;
    };
  }, [eventId, initialTypeId]);

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memuat pilihan tiket…</p>
      </section>
    );
  }

  if (isEo) {
    return (
      <div className="eo-page">
        <Alert variant="error" title="Akun EO tidak dapat membeli tiket">
          Akun penyelenggara (EO) hanya digunakan untuk mengelola event. Gunakan akun
          pengunjung untuk memesan tiket.
        </Alert>
        <div className="action-row">
          <Link to="/" className="btn btn--primary">
            Kembali ke Beranda
          </Link>
          <button type="button" className="btn btn--secondary" onClick={signOut}>
            Keluar dari akun EO
          </button>
        </div>
      </div>
    );
  }

  if (!eventData) {
    return (
      <div className="eo-page">
        <Alert variant="error" title="Tidak tersedia">
          {errorMessage || 'Event tidak ditemukan.'}
        </Alert>
        <Link to="/" className="btn btn--primary">
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    );
  }

  const selectedTicket =
    ticketTypes.find((t) => t.id === selectedTypeId) || ticketTypes[0] || null;
  const estimatedTotal = selectedTicket ? selectedTicket.price_idr * quantity : 0;

  async function handleCheckout(e) {
    e.preventDefault();
    if (!supabase || !selectedTicket) return;

    setErrorMessage('');
    setSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-transaction', {
        body: {
          ticket_type_id: selectedTicket.id,
          quantity,
        },
      });

      if (error) {
        setErrorMessage(
          error.message || 'Gagal memproses pesanan. Pastikan Edge Function sudah aktif.'
        );
        return;
      }

      if (data?.error) {
        setErrorMessage(data.error);
        return;
      }

      const orderId = data?.order?.id;
      if (!orderId) {
        setErrorMessage('Respons pesanan tidak lengkap dari server.');
        return;
      }

      if (data.payment_mode === 'simulasi' || !data.snap_token) {
        navigate(`/pesanan/${orderId}`, { replace: true });
        return;
      }

      try {
        await openSnapPopup(data.snap_token, {
          onSuccess: () => navigate(`/pesanan/${orderId}`, { replace: true }),
          onPending: () => navigate(`/pesanan/${orderId}`, { replace: true }),
          onError: () => navigate(`/pesanan/${orderId}`, { replace: true }),
          onClose: () => navigate(`/pesanan/${orderId}`, { replace: true }),
        });
      } catch {
        navigate(`/pesanan/${orderId}`, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="eo-page">
      <div>
        <Link to={`/event/${eventData.id}?tab=tiket`} className="btn btn--ghost">
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Kembali ke Detail Event</span>
        </Link>
        <h1>Pilih Tiket &amp; Checkout</h1>
        <p className="auth-subtitle">
          {eventData.title} · {formatDateTimeId(eventData.start_at)}
        </p>
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Gagal membuat pesanan">
          {errorMessage}
        </Alert>
      ) : null}

      {ticketTypes.length === 0 ? (
        <div className="card">
          <p>Belum ada tipe tiket tersedia untuk event ini.</p>
        </div>
      ) : (
        <form onSubmit={handleCheckout} className="checkout-grid">
          <div className="eo-form-stack">
            <section className="card" aria-labelledby="choose-ticket-type">
              <h2 id="choose-ticket-type">1. Pilih Tipe Tiket</h2>
              <div className="sublist-stack" role="radiogroup" aria-label="Tipe tiket">
                {ticketTypes.map((tt) => {
                  const isSelected = tt.id === selectedTicket?.id;
                  return (
                    <label
                      key={tt.id}
                      className={`ticket-option ${isSelected ? 'ticket-option--active' : ''}`}
                    >
                      <div className="ticket-option__left">
                        <input
                          type="radio"
                          name="ticketType"
                          checked={isSelected}
                          onChange={() => setSelectedTypeId(tt.id)}
                        />
                        <div>
                          <strong>{tt.name}</strong>
                          <span className="form-hint">Kuota: {tt.quota} tiket</span>
                        </div>
                      </div>
                      <strong className="event-card__price">
                        {formatRupiah(tt.price_idr)}
                      </strong>
                    </label>
                  );
                })}
              </div>
            </section>

            <section className="card" aria-labelledby="choose-qty">
              <h2 id="choose-qty">2. Jumlah Tiket (1 sampai 5)</h2>
              <div className="stepper-row">
                <button
                  type="button"
                  className="btn btn--secondary stepper-btn"
                  aria-label="Kurangi jumlah"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <span className="stepper-value" aria-live="polite">
                  {quantity} tiket
                </span>
                <button
                  type="button"
                  className="btn btn--secondary stepper-btn"
                  aria-label="Tambah jumlah"
                  disabled={quantity >= 5}
                  onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
            </section>

            <Alert variant="info" title="Mode pembayaran uji (sandbox)">
              Pembayaran diproses lewat Midtrans sandbox atau mode simulasi demo. Tidak ada
              dana nyata yang tertagih.
            </Alert>
          </div>

          <aside className="card card--highlight checkout-summary">
            <h2>Ringkasan Pesanan</h2>
            <dl className="summary-dl">
              <div>
                <dt>Event</dt>
                <dd>{eventData.title}</dd>
              </div>
              <div>
                <dt>Tipe tiket</dt>
                <dd>{selectedTicket?.name}</dd>
              </div>
              <div>
                <dt>Jumlah</dt>
                <dd>{quantity} tiket</dd>
              </div>
              <div>
                <dt>Pemesan</dt>
                <dd>{profile?.full_name || user?.email}</dd>
              </div>
              <div className="summary-dl__total">
                <dt>Total bayar (dihitung server)</dt>
                <dd>{formatRupiah(estimatedTotal)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              className="btn btn--primary"
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={submitting || !selectedTicket}
            >
              <Lock size={18} aria-hidden="true" />
              <span>
                {submitting ? 'Membuat transaksi…' : 'Lanjut ke Pembayaran'}
              </span>
            </button>
            <p className="form-hint" style={{ marginTop: '0.5rem', justifyContent: 'center' }}>
              <Ticket size={14} aria-hidden="true" />
              <span>Total akhir diverifikasi ulang di server sebelum transaksi dibuat.</span>
            </p>
          </aside>
        </form>
      )}
    </div>
  );
}
