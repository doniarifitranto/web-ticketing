import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Plus,
  Pencil,
  Store,
  Trash2,
  Ticket,
  ScanLine,
  CalendarCheck,
  FileText,
  Map,
  Clock,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/useAuth';
import { Alert } from '../components/ui/Alert';
import { EVENT_STATUS_META, formatDateTimeId } from '../constants/labels';

export function EoDashboardPage() {
  const { user, profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'semua';

  const [events, setEvents] = useState([]);
  const [statsByEvent, setStatsByEvent] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    setErrorMessage('');

    const { data: eventRows, error: eventErr } = await supabase
      .from('events')
      .select('id, title, start_at, end_at, venue_name, capacity, status')
      .eq('owner_id', user.id)
      .order('start_at', { ascending: true });

    if (eventErr) {
      setErrorMessage(`Gagal memuat daftar event: ${eventErr.message}`);
      setLoading(false);
      return;
    }

    const rows = eventRows || [];
    setEvents(rows);

    if (rows.length === 0) {
      setStatsByEvent({});
      setLoading(false);
      return;
    }

    const eventIds = rows.map((ev) => ev.id);
    const { data: ticketRows, error: ticketErr } = await supabase
      .from('tickets')
      .select('event_id, checked_in_at')
      .in('event_id', eventIds);

    if (ticketErr) {
      setErrorMessage(`Gagal memuat ringkasan tiket: ${ticketErr.message}`);
      setLoading(false);
      return;
    }

    const map = {};
    for (const ev of rows) {
      map[ev.id] = { sold: 0, checkedIn: 0 };
    }
    for (const t of ticketRows || []) {
      if (!map[t.event_id]) {
        map[t.event_id] = { sold: 0, checkedIn: 0 };
      }
      map[t.event_id].sold += 1;
      if (t.checked_in_at) {
        map[t.event_id].checkedIn += 1;
      }
    }

    setStatsByEvent(map);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleDeleteEvent(ev) {
    if (!supabase) return;
    setErrorMessage('');
    setActionMessage('');
    setDeletingId(ev.id);

    try {
      const { count, error: orderErr } = await supabase
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('event_id', ev.id);

      if (orderErr) {
        setErrorMessage(`Gagal memeriksa pesanan event: ${orderErr.message}`);
        return;
      }

      if ((count || 0) > 0) {
        setErrorMessage(
          `Event "${ev.title}" tidak dapat dihapus karena sudah memiliki ${count} pesanan tiket.`
        );
        return;
      }

      const confirmed = window.confirm(
        `Hapus event "${ev.title}"? Semua sesi, booth, dan tipe tiket terkait ikut terhapus.`
      );
      if (!confirmed) return;

      const { error: delErr } = await supabase
        .from('events')
        .delete()
        .eq('id', ev.id)
        .eq('owner_id', user.id);

      if (delErr) {
        setErrorMessage(`Gagal menghapus event: ${delErr.message}`);
        return;
      }

      setActionMessage(`Event "${ev.title}" berhasil dihapus.`);
      await loadDashboard();
    } finally {
      setDeletingId('');
    }
  }

  const totalEvents = events.length;
  const draftEvents = events.filter((e) => e.status === 'draf').length;
  const publishedEvents = events.filter((e) => e.status === 'terbit').length;
  const totalSold = Object.values(statsByEvent).reduce((acc, s) => acc + s.sold, 0);
  const totalCheckedIn = Object.values(statsByEvent).reduce(
    (acc, s) => acc + s.checkedIn,
    0
  );

  const visibleEvents = events.filter((ev) => {
    if (activeTab === 'draf') return ev.status === 'draf';
    if (activeTab === 'terbit') return ev.status === 'terbit';
    return true;
  });

  function selectTab(tab) {
    if (tab === 'semua') {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  }

  return (
    <div className="eo-page">
      <div className="section-header">
        <div>
          <h1>Dasbor Event EO</h1>
          <p className="auth-subtitle">
            Penyelenggara: <strong>{profile?.full_name || user?.email}</strong>
          </p>
        </div>
        <Link to="/eo/event/baru" className="btn btn--primary">
          <Plus size={18} aria-hidden="true" />
          <span>Buat Event Baru</span>
        </Link>
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Terjadi kendala">
          {errorMessage}
        </Alert>
      ) : null}

      {actionMessage ? (
        <Alert variant="success" title="Berhasil">
          {actionMessage}
        </Alert>
      ) : null}

      <section aria-label="Ringkasan angka" className="stats-grid">
        <button
          type="button"
          className={`stat-card stat-card--btn ${activeTab === 'semua' ? 'stat-card--active' : ''}`}
          onClick={() => selectTab('semua')}
        >
          <span className="stat-card__label">
            <FileText size={16} aria-hidden="true" />
            <span>Total event</span>
          </span>
          <strong className="stat-card__value">{totalEvents}</strong>
        </button>
        <button
          type="button"
          className={`stat-card stat-card--btn ${activeTab === 'draf' ? 'stat-card--active' : ''}`}
          onClick={() => selectTab('draf')}
        >
          <span className="stat-card__label">
            <Clock size={16} aria-hidden="true" />
            <span>Event draf</span>
          </span>
          <strong className="stat-card__value">{draftEvents}</strong>
        </button>
        <button
          type="button"
          className={`stat-card stat-card--btn ${activeTab === 'terbit' ? 'stat-card--active' : ''}`}
          onClick={() => selectTab('terbit')}
        >
          <span className="stat-card__label">
            <CalendarCheck size={16} aria-hidden="true" />
            <span>Event terbit</span>
          </span>
          <strong className="stat-card__value">{publishedEvents}</strong>
        </button>
        <div className="stat-card">
          <span className="stat-card__label">
            <Ticket size={16} aria-hidden="true" />
            <span>Tiket terjual</span>
          </span>
          <strong className="stat-card__value">{totalSold}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">
            <ScanLine size={16} aria-hidden="true" />
            <span>Sudah check-in</span>
          </span>
          <strong className="stat-card__value">{totalCheckedIn}</strong>
        </div>
      </section>

      <section aria-labelledby="eo-events-heading">
        <div className="section-header" style={{ marginBottom: '0.75rem' }}>
          <h2 id="eo-events-heading">Daftar Event Milik Anda</h2>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Filter status event">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'semua'}
            className="auth-tab"
            onClick={() => selectTab('semua')}
          >
            <span>Semua ({totalEvents})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'draf'}
            className="auth-tab"
            onClick={() => selectTab('draf')}
          >
            <Clock size={16} aria-hidden="true" />
            <span>Draf ({draftEvents})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'terbit'}
            className="auth-tab"
            onClick={() => selectTab('terbit')}
          >
            <CalendarCheck size={16} aria-hidden="true" />
            <span>Terbit ({publishedEvents})</span>
          </button>
        </div>

        {loading ? (
          <div className="card" role="status" aria-live="polite">
            <p>Memuat daftar event…</p>
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="card">
            <p>
              {activeTab === 'draf'
                ? 'Belum ada event berstatus draf.'
                : activeTab === 'terbit'
                  ? 'Belum ada event yang diterbitkan.'
                  : 'Belum ada event. Tekan tombol "Buat Event Baru" untuk memulai.'}
            </p>
          </div>
        ) : (
          <div className="eo-event-list">
            {visibleEvents.map((ev) => {
              const statusMeta = EVENT_STATUS_META[ev.status] || EVENT_STATUS_META.draf;
              const StatusIcon = statusMeta.icon;
              const evStats = statsByEvent[ev.id] || { sold: 0, checkedIn: 0 };

              return (
                <article key={ev.id} className="card eo-event-card">
                  <div className="eo-event-card__top">
                    <div>
                      <h3 className="eo-event-card__title">{ev.title}</h3>
                      <p className="event-card__meta">
                        <Calendar size={16} aria-hidden="true" />
                        <span>{formatDateTimeId(ev.start_at)}</span>
                      </p>
                      {ev.venue_name ? (
                        <p className="event-card__meta">
                          <MapPin size={16} aria-hidden="true" />
                          <span>{ev.venue_name}</span>
                        </p>
                      ) : null}
                    </div>

                    <span className={`status-badge status-badge--${statusMeta.borderStyle}`}>
                      <StatusIcon size={16} aria-hidden="true" />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <div className="eo-event-card__metrics">
                    <span>
                      Kapasitas: <strong>{ev.capacity}</strong>
                    </span>
                    <span>
                      Tiket terjual: <strong>{evStats.sold}</strong>
                    </span>
                    <span>
                      Check-in: <strong>{evStats.checkedIn}</strong>
                    </span>
                  </div>

                  <div className="action-row">
                    <Link to={`/eo/event/${ev.id}`} className="btn btn--soft">
                      <Pencil size={16} aria-hidden="true" />
                      <span>Edit Event</span>
                    </Link>
                    <Link to={`/eo/event/${ev.id}/peta`} className="btn btn--soft">
                      <Map size={16} aria-hidden="true" />
                      <span>Editor Peta</span>
                    </Link>
                    <Link to={`/eo/event/${ev.id}/booth`} className="btn btn--secondary">
                      <Store size={16} aria-hidden="true" />
                      <span>Kelola Booth</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn--danger"
                      disabled={deletingId === ev.id}
                      onClick={() => handleDeleteEvent(ev)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      <span>{deletingId === ev.id ? 'Menghapus…' : 'Hapus'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
