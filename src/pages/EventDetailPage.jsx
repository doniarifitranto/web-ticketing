import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Info,
  Map as MapIcon,
  MapPin,
  Megaphone,
  Search,
  Store,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { VenueMap } from '../components/VenueMap';
import { Alert } from '../components/ui/Alert';
import { PinBadge } from '../components/ui/PinBadge';
import { PIN_CATEGORY_META } from '../constants/icons';
import {
  ACCESSIBILITY_TAG_OPTIONS,
  formatDateTimeId,
  formatRupiah,
} from '../constants/labels';

const LAST_EVENT_KEY = 'temanevent_last_event_id';
const MAP_CACHE_PREFIX = 'temanevent_map_cache_';

const LEGEND_CATEGORIES = [
  'toilet',
  'booth',
  'panggung',
  'pintu_masuk',
  'pertolongan_pertama',
  'lainnya',
];

const EVENT_TABS = [
  { id: 'info', label: 'Info', icon: Info },
  { id: 'jadwal', label: 'Jadwal', icon: Calendar },
  { id: 'peta', label: 'Peta', icon: MapIcon },
  { id: 'tiket', label: 'Tiket', icon: Ticket },
];

export function EventDetailPage() {
  const { eventId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab') || 'info';
  const activeTab = EVENT_TABS.some((t) => t.id === rawTab) ? rawTab : 'info';
  const initialPinId = searchParams.get('pin') || '';

  const [eventData, setEventData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [pins, setPins] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [mapUrl, setMapUrl] = useState('');

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // State tab Peta
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  const [mapCategory, setMapCategory] = useState('');
  const [selectedPinId, setSelectedPinId] = useState(initialPinId);

  useEffect(() => {
    if (initialPinId) {
      setSelectedPinId(initialPinId);
    }
  }, [initialPinId]);

  useEffect(() => {
    let active = true;

    async function loadEventDetail() {
      if (!eventId) return;
      setLoading(true);
      setErrorMessage('');

      if (!isSupabaseConfigured || !supabase) {
        setErrorMessage('Koneksi database belum dikonfigurasi.');
        setLoading(false);
        return;
      }

      const { data: ev, error: evErr } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .eq('status', 'terbit')
        .single();

      if (!active) return;

      if (evErr || !ev) {
        // Cek fallback cache offline bila sedang offline
        try {
          const cachedRaw = localStorage.getItem(`${MAP_CACHE_PREFIX}${eventId}`);
          const cached = cachedRaw ? JSON.parse(cachedRaw) : null;
          if (cached?.event && !navigator.onLine) {
            setEventData(cached.event);
            setPins(cached.pins || []);
            setMapUrl(cached.mapUrl || '');
            setLoading(false);
            return;
          }
        } catch {
          // Abaikan cache rusak
        }

        setErrorMessage('Event tidak ditemukan atau belum diterbitkan.');
        setLoading(false);
        return;
      }

      const [sesRes, ttRes, pinRes, annRes] = await Promise.all([
        supabase
          .from('sessions')
          .select('id, title, description, start_at, end_at, location_pin_id, map_pins(id, name)')
          .eq('event_id', eventId)
          .order('start_at', { ascending: true }),
        supabase
          .from('ticket_types')
          .select('id, name, price_idr, quota')
          .eq('event_id', eventId)
          .order('price_idr', { ascending: true }),
        supabase
          .from('map_pins')
          .select('id, name, category, description, x, y, booth_id, booths(id, name, description)')
          .eq('event_id', eventId)
          .order('name', { ascending: true }),
        supabase
          .from('announcements')
          .select('id, title, body, created_at')
          .eq('event_id', eventId)
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      let publicMapUrl = '';
      if (ev.map_image_path) {
        const { data: pub } = supabase.storage
          .from('event-maps')
          .getPublicUrl(ev.map_image_path);
        publicMapUrl = pub?.publicUrl || '';
      }

      const resolvedPins = pinRes.data || [];
      setEventData(ev);
      setSessions(sesRes.data || []);
      setTicketTypes(ttRes.data || []);
      setPins(resolvedPins);
      setAnnouncements(annRes.data || []);
      setMapUrl(publicMapUrl);

      try {
        localStorage.setItem(LAST_EVENT_KEY, eventId);
        localStorage.setItem(
          `${MAP_CACHE_PREFIX}${eventId}`,
          JSON.stringify({
            event: ev,
            pins: resolvedPins,
            mapUrl: publicMapUrl,
            cachedAt: new Date().toISOString(),
          })
        );
      } catch {
        // Abaikan jika localStorage penuh
      }

      setLoading(false);
    }

    loadEventDetail();
    return () => {
      active = false;
    };
  }, [eventId]);

  function switchTab(nextTab, pinId = '') {
    const params = { tab: nextTab };
    if (pinId) params.pin = pinId;
    setSearchParams(params);
    if (pinId) {
      setSelectedPinId(pinId);
    }
  }

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memuat detail event…</p>
      </section>
    );
  }

  if (errorMessage || !eventData) {
    return (
      <div className="eo-page">
        <Alert variant="error" title="Event tidak tersedia">
          {errorMessage || 'Event tidak ditemukan.'}
        </Alert>
        <div>
          <Link to="/" className="btn btn--primary">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    );
  }

  const normalizedMapQuery = mapSearchQuery.trim().toLowerCase();
  const filteredPins = pins.filter((p) => {
    const matchQuery =
      !normalizedMapQuery ||
      p.name.toLowerCase().includes(normalizedMapQuery) ||
      (p.description || '').toLowerCase().includes(normalizedMapQuery) ||
      (p.booths?.name || '').toLowerCase().includes(normalizedMapQuery);
    const matchCat = !mapCategory || p.category === mapCategory;
    return matchQuery && matchCat;
  });

  const selectedPin = pins.find((p) => p.id === selectedPinId) || null;
  const selectedPinMeta = selectedPin
    ? PIN_CATEGORY_META[selectedPin.category] || PIN_CATEGORY_META.lainnya
    : null;

  return (
    <div className="eo-page">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <Link to="/" className="btn btn--ghost">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Beranda</span>
          </Link>
          <h1>{eventData.title}</h1>
          <div className="event-meta-row">
            <span className="event-card__meta">
              <Calendar size={16} aria-hidden="true" />
              <span>{formatDateTimeId(eventData.start_at)}</span>
            </span>
            {eventData.venue_name ? (
              <span className="event-card__meta">
                <MapPin size={16} aria-hidden="true" />
                <span>
                  {eventData.venue_name}
                  {eventData.venue_address ? `, ${eventData.venue_address}` : ''}
                </span>
              </span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={() => switchTab('tiket')}
        >
          <Ticket size={18} aria-hidden="true" />
          <span>Pilih Tiket</span>
        </button>
      </div>

      {/* Tab Detail Event (Info, Jadwal, Peta, Tiket) */}
      <div className="event-tabs" role="tablist" aria-label="Bagian detail event">
        {EVENT_TABS.map((tab) => {
          const TabIcon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              className="event-tab"
              onClick={() => switchTab(tab.id)}
            >
              <TabIcon size={18} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INFO */}
      {activeTab === 'info' ? (
        <div
          id="panel-info"
          role="tabpanel"
          aria-labelledby="tab-info"
          className="eo-form-stack"
        >
          <section className="card">
            <h2>Tentang Event</h2>
            <p>{eventData.description || 'Belum ada deskripsi tambahan.'}</p>

            <dl className="detail-dl">
              <div>
                <dt>Waktu mulai</dt>
                <dd>{formatDateTimeId(eventData.start_at)}</dd>
              </div>
              <div>
                <dt>Waktu selesai</dt>
                <dd>{formatDateTimeId(eventData.end_at)}</dd>
              </div>
              <div>
                <dt>Lokasi</dt>
                <dd>
                  {eventData.venue_name || '-'}
                  {eventData.venue_address ? ` — ${eventData.venue_address}` : ''}
                </dd>
              </div>
              <div>
                <dt>Kapasitas</dt>
                <dd>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Users size={16} aria-hidden="true" />
                    <span>{eventData.capacity} pengunjung</span>
                  </span>
                </dd>
              </div>
            </dl>
          </section>

          <section className="card" aria-labelledby="info-access-title">
            <h2 id="info-access-title">Fasilitas Aksesibilitas</h2>
            {eventData.accessibility_tags?.length > 0 ? (
              <div className="tag-pill-list">
                {eventData.accessibility_tags.map((tagVal) => {
                  const opt = ACCESSIBILITY_TAG_OPTIONS.find((o) => o.value === tagVal);
                  if (!opt) return null;
                  const TagIcon = opt.icon;
                  return (
                    <span key={tagVal} className="tag-pill">
                      <TagIcon size={16} aria-hidden="true" />
                      <span>{opt.label}</span>
                    </span>
                  );
                })}
              </div>
            ) : (
              <p className="form-hint">
                Belum ada penanda aksesibilitas khusus yang dicantumkan penyelenggara.
              </p>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 2: JADWAL & PENGUMUMAN */}
      {activeTab === 'jadwal' ? (
        <div
          id="panel-jadwal"
          role="tabpanel"
          aria-labelledby="tab-jadwal"
          className="eo-form-stack"
        >
          <section className="card" aria-labelledby="schedule-list-title">
            <h2 id="schedule-list-title">Jadwal Acara ({sessions.length})</h2>
            {sessions.length === 0 ? (
              <p className="form-hint">Belum ada sesi jadwal yang ditambahkan.</p>
            ) : (
              <div className="sublist-stack">
                {sessions.map((ses) => (
                  <article key={ses.id} className="sublist-item">
                    <div className="eo-event-card__top">
                      <div>
                        <h3 className="eo-event-card__title">{ses.title}</h3>
                        <p className="event-card__meta">
                          <Calendar size={16} aria-hidden="true" />
                          <span>
                            {formatDateTimeId(ses.start_at)} – {formatDateTimeId(ses.end_at)}
                          </span>
                        </p>
                        {ses.map_pins?.name ? (
                          <p className="event-card__meta">
                            <MapPin size={16} aria-hidden="true" />
                            <span>Lokasi: {ses.map_pins.name}</span>
                          </p>
                        ) : null}
                      </div>

                      {ses.location_pin_id ? (
                        <button
                          type="button"
                          className="btn btn--soft"
                          onClick={() => switchTab('peta', ses.location_pin_id)}
                        >
                          <MapIcon size={16} aria-hidden="true" />
                          <span>Lihat di peta</span>
                        </button>
                      ) : null}
                    </div>
                    {ses.description ? <p style={{ margin: 0 }}>{ses.description}</p> : null}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="card" aria-labelledby="announcements-list-title">
            <h2 id="announcements-list-title">Pengumuman Penyelenggara</h2>
            {announcements.length === 0 ? (
              <p className="form-hint">Belum ada pengumuman untuk event ini.</p>
            ) : (
              <div className="sublist-stack">
                {announcements.map((ann) => (
                  <article key={ann.id} className="alert alert--info" style={{ marginBottom: 0 }}>
                    <Megaphone size={20} className="alert__icon" aria-hidden="true" />
                    <div>
                      <p className="alert__title">{ann.title}</p>
                      <p className="alert__body">{ann.body}</p>
                      <span className="form-hint">{formatDateTimeId(ann.created_at)}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 3: PETA INTERAKTIF (F01) */}
      {activeTab === 'peta' ? (
        <div
          id="panel-peta"
          role="tabpanel"
          aria-labelledby="tab-peta"
          className="map-editor-grid"
        >
          <div className="map-editor-main">
            <VenueMap
              imageUrl={mapUrl}
              width={eventData.map_width || 1200}
              height={eventData.map_height || 800}
              pins={filteredPins}
              selectedPinId={selectedPinId}
              editable={false}
              onSelectPin={(pin) => setSelectedPinId(pin.id)}
            />

            <div className="map-legend" aria-label="Legenda kategori pin">
              {LEGEND_CATEGORIES.map((catKey) => (
                <div key={catKey} className="map-legend__item">
                  <PinBadge category={catKey} showLabel />
                </div>
              ))}
            </div>
          </div>

          <aside className="map-editor-sidebar">
            <section className="card" aria-labelledby="detail-map-list-title">
              <h2 id="detail-map-list-title">Temukan Tempat</h2>

              <div className="form-field">
                <label htmlFor="detail-map-search" className="form-label">
                  Cari nama tempat
                </label>
                <div className="search-input-wrap" style={{ maxWidth: '100%' }}>
                  <Search
                    size={18}
                    className="search-input-wrap__icon"
                    aria-hidden="true"
                  />
                  <input
                    id="detail-map-search"
                    type="search"
                    className="search-input-wrap__field"
                    placeholder="Cari tempat… mis. toilet"
                    value={mapSearchQuery}
                    onChange={(e) => setMapSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="category-filter-row" role="group" aria-label="Filter kategori tempat">
                <button
                  type="button"
                  className={`btn btn--compact ${mapCategory === '' ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => setMapCategory('')}
                >
                  Semua ({pins.length})
                </button>
                {LEGEND_CATEGORIES.map((catKey) => {
                  const meta = PIN_CATEGORY_META[catKey];
                  const Icon = meta.icon;
                  return (
                    <button
                      key={catKey}
                      type="button"
                      className={`btn btn--compact ${mapCategory === catKey ? 'btn--primary' : 'btn--secondary'}`}
                      onClick={() => setMapCategory(catKey)}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="sublist-stack" style={{ marginTop: '1rem' }}>
                {filteredPins.length === 0 ? (
                  <p className="form-hint">Tidak ada tempat yang cocok.</p>
                ) : (
                  filteredPins.map((pin) => {
                    const meta = PIN_CATEGORY_META[pin.category] || PIN_CATEGORY_META.lainnya;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        className={`pin-list-btn ${selectedPinId === pin.id ? 'pin-list-btn--active' : ''}`}
                        onClick={() => setSelectedPinId(pin.id)}
                      >
                        <PinBadge category={pin.category} />
                        <div className="pin-list-btn__text">
                          <strong>{pin.name}</strong>
                          <span>{pin.description || meta.label}</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            {selectedPin ? (
              <section className="card card--highlight" aria-labelledby="detail-selected-pin-title">
                <div className="eo-event-card__top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <PinBadge category={selectedPin.category} />
                    <div>
                      <h2
                        id="detail-selected-pin-title"
                        style={{ marginBottom: 0, fontSize: '1.25rem' }}
                      >
                        {selectedPin.name}
                      </h2>
                      <span className="form-hint">{selectedPinMeta?.label}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--secondary btn--compact"
                    aria-label="Tutup detail tempat"
                    onClick={() => setSelectedPinId('')}
                  >
                    <X size={18} aria-hidden="true" />
                    <span>Tutup</span>
                  </button>
                </div>

                <p style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                  {selectedPin.description || 'Tidak ada catatan tambahan untuk lokasi ini.'}
                </p>

                {selectedPin.booths ? (
                  <div className="booth-detail-box">
                    <div className="booth-detail-box__head">
                      <Store size={16} aria-hidden="true" />
                      <strong>Booth terkait: {selectedPin.booths.name}</strong>
                    </div>
                    {selectedPin.booths.description ? (
                      <p style={{ margin: '0.25rem 0 0' }}>{selectedPin.booths.description}</p>
                    ) : null}
                  </div>
                ) : null}
              </section>
            ) : null}
          </aside>
        </div>
      ) : null}

      {/* TAB 4: TIKET */}
      {activeTab === 'tiket' ? (
        <div
          id="panel-tiket"
          role="tabpanel"
          aria-labelledby="tab-tiket"
          className="eo-form-stack"
        >
          <section className="card" aria-labelledby="ticket-types-title">
            <h2 id="ticket-types-title">Pilih Tipe Tiket</h2>
            {ticketTypes.length === 0 ? (
              <p className="form-hint">Belum ada tipe tiket tersedia.</p>
            ) : (
              <div className="sublist-stack">
                {ticketTypes.map((tt) => (
                  <article key={tt.id} className="sublist-item">
                    <div className="eo-event-card__top">
                      <div>
                        <h3 className="eo-event-card__title">{tt.name}</h3>
                        <p className="form-hint">Kuota tersedia: {tt.quota} tiket</p>
                      </div>
                      <div className="action-row" style={{ marginTop: 0, alignItems: 'center' }}>
                        <strong className="event-card__price">
                          {formatRupiah(tt.price_idr)}
                        </strong>
                        <Link
                          to={`/event/${eventData.id}/pesan?type=${tt.id}`}
                          className="btn btn--primary"
                        >
                          <Ticket size={18} aria-hidden="true" />
                          <span>Pesan</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <p className="form-hint" style={{ marginTop: '0.75rem' }}>
              Alur checkout pembayaran Midtrans sandbox akan dihubungkan pada tugas T10 (F06).
            </p>
          </section>
        </div>
      ) : null}
    </div>
  );
}
