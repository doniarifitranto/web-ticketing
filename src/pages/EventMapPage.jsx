import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Search,
  Store,
  X,
  WifiOff,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { VenueMap } from '../components/VenueMap';
import { Alert } from '../components/ui/Alert';
import { PinBadge } from '../components/ui/PinBadge';
import { PIN_CATEGORY_META } from '../constants/icons';
import { formatDateTimeId } from '../constants/labels';

const LAST_EVENT_KEY = 'temanevent_last_event_id';
const MAP_CACHE_PREFIX = 'temanevent_map_cache_';
const MAP_IMAGE_CACHE_NAME = 'temanevent-map-images-v1';

const LEGEND_CATEGORIES = [
  'toilet',
  'booth',
  'panggung',
  'pintu_masuk',
  'pertolongan_pertama',
  'lainnya',
];

async function cacheMapImage(url) {
  if (!url || !('caches' in window)) return;
  try {
    const cache = await caches.open(MAP_IMAGE_CACHE_NAME);
    const response = await fetch(url, { mode: 'cors' });
    if (response.ok) {
      await cache.put(url, response.clone());
    }
  } catch {
    // Abaikan jika gagal cache gambar; data pin tetap tersimpan
  }
}

async function readCachedMapImageObjectUrl(url) {
  if (!url || !('caches' in window)) return '';
  try {
    const cache = await caches.open(MAP_IMAGE_CACHE_NAME);
    const match = await cache.match(url);
    if (!match) return '';
    const blob = await match.blob();
    return URL.createObjectURL(blob);
  } catch {
    return '';
  }
}

function saveMapCache(eventId, payload) {
  try {
    localStorage.setItem(`${MAP_CACHE_PREFIX}${eventId}`, JSON.stringify(payload));
    localStorage.setItem(LAST_EVENT_KEY, eventId);
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

function readMapCache(eventId) {
  try {
    const raw = localStorage.getItem(`${MAP_CACHE_PREFIX}${eventId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function EventMapPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [pins, setPins] = useState([]);
  const [mapUrl, setMapUrl] = useState('');
  const [usingOfflineCache, setUsingOfflineCache] = useState(false);

  const [availableEvents, setAvailableEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPinId, setSelectedPinId] = useState('');

  useEffect(() => {
    let active = true;
    let objectUrlToRevoke = '';

    async function load() {
      setLoading(true);
      setErrorMessage('');
      setUsingOfflineCache(false);

      // Jika membuka /peta tanpa eventId, arahkan ke event terakhir atau tampilkan pilihan event (Q8)
      if (!eventId) {
        const lastId = localStorage.getItem(LAST_EVENT_KEY);
        if (lastId) {
          navigate(`/event/${lastId}/peta`, { replace: true });
          return;
        }

        if (!isSupabaseConfigured || !supabase) {
          setErrorMessage('Pilih event dari Beranda untuk melihat petanya.');
          setLoading(false);
          return;
        }

        const { data: evList, error: listErr } = await supabase
          .from('events')
          .select('id, title, start_at, venue_name')
          .eq('status', 'terbit')
          .order('start_at', { ascending: true });

        if (!active) return;

        if (listErr) {
          setErrorMessage('Gagal memuat daftar event. Periksa koneksi internet Anda.');
        } else {
          setAvailableEvents(evList || []);
        }
        setLoading(false);
        return;
      }

      // Coba muat online terlebih dahulu jika online dan Supabase siap
      if (navigator.onLine && isSupabaseConfigured && supabase) {
        const { data: ev, error: evErr } = await supabase
          .from('events')
          .select(
            'id, title, status, start_at, venue_name, map_image_path, map_width, map_height'
          )
          .eq('id', eventId)
          .eq('status', 'terbit')
          .single();

        if (!active) return;

        if (!evErr && ev) {
          const { data: pinRows } = await supabase
            .from('map_pins')
            .select('id, name, category, description, x, y, booth_id, booths(id, name, description)')
            .eq('event_id', eventId)
            .order('name', { ascending: true });

          if (!active) return;

          let publicMapUrl = '';
          if (ev.map_image_path) {
            const { data: pub } = supabase.storage
              .from('event-maps')
              .getPublicUrl(ev.map_image_path);
            publicMapUrl = pub?.publicUrl || '';
            if (publicMapUrl) {
              cacheMapImage(publicMapUrl);
            }
          }

          const resolvedPins = pinRows || [];
          setEventData(ev);
          setPins(resolvedPins);
          setMapUrl(publicMapUrl);
          saveMapCache(eventId, {
            event: ev,
            pins: resolvedPins,
            mapUrl: publicMapUrl,
            cachedAt: new Date().toISOString(),
          });
          setLoading(false);
          return;
        }
      }

      // Fallback ke cache offline untuk event yang pernah dibuka
      const cached = readMapCache(eventId);
      if (cached?.event) {
        let offlineImgUrl = cached.mapUrl || '';
        if (offlineImgUrl) {
          const blobUrl = await readCachedMapImageObjectUrl(offlineImgUrl);
          if (blobUrl) {
            objectUrlToRevoke = blobUrl;
            offlineImgUrl = blobUrl;
          }
        }
        if (!active) return;
        setEventData(cached.event);
        setPins(cached.pins || []);
        setMapUrl(offlineImgUrl);
        setUsingOfflineCache(true);
        setLoading(false);
        return;
      }

      if (!active) return;
      setErrorMessage(
        navigator.onLine
          ? 'Peta event tidak ditemukan atau event belum diterbitkan.'
          : 'Kamu sedang offline dan peta event ini belum pernah dibuka sebelumnya.'
      );
      setLoading(false);
    }

    load();
    return () => {
      active = false;
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, [eventId, navigate]);

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memuat peta venue…</p>
      </section>
    );
  }

  // Tampilan pilihan event saat membuka /peta tanpa konteks event sebelumnya (Q8)
  if (!eventId) {
    return (
      <div className="eo-page">
        <div className="section-header">
          <div>
            <h1>Pilih Event untuk Melihat Peta</h1>
            <p className="auth-subtitle">
              Peta interaktif dapat dipakai tanpa login dan tersimpan otomatis untuk offline.
            </p>
          </div>
          <Link to="/" className="btn btn--secondary">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Beranda</span>
          </Link>
        </div>

        {errorMessage ? (
          <Alert variant="error" title="Tidak dapat memuat">
            {errorMessage}
          </Alert>
        ) : null}

        {availableEvents.length === 0 ? (
          <div className="card">
            <p>Belum ada event terbit yang tersedia.</p>
          </div>
        ) : (
          <div className="sublist-stack">
            {availableEvents.map((ev) => (
              <article key={ev.id} className="card eo-event-card">
                <div className="eo-event-card__top">
                  <div>
                    <h2 className="eo-event-card__title">{ev.title}</h2>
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
                  <Link to={`/event/${ev.id}/peta`} className="btn btn--primary">
                    <span>Buka Peta</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (errorMessage || !eventData) {
    return (
      <div className="eo-page">
        <Alert variant="error" title="Peta tidak tersedia">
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

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPins = pins.filter((p) => {
    const matchQuery =
      !normalizedQuery ||
      p.name.toLowerCase().includes(normalizedQuery) ||
      (p.description || '').toLowerCase().includes(normalizedQuery) ||
      (p.booths?.name || '').toLowerCase().includes(normalizedQuery);
    const matchCat = !selectedCategory || p.category === selectedCategory;
    return matchQuery && matchCat;
  });

  const selectedPin = pins.find((p) => p.id === selectedPinId) || null;
  const selectedPinMeta = selectedPin
    ? PIN_CATEGORY_META[selectedPin.category] || PIN_CATEGORY_META.lainnya
    : null;

  return (
    <div className="eo-page">
      <div className="section-header">
        <div>
          <Link to="/" className="btn btn--ghost">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <h1>{eventData.title}</h1>
          {eventData.venue_name ? (
            <p className="event-card__meta">
              <MapPin size={16} aria-hidden="true" />
              <span>{eventData.venue_name}</span>
            </p>
          ) : null}
        </div>
      </div>

      {usingOfflineCache ? (
        <Alert variant="warning" title="Menampilkan peta tersimpan (offline)">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <WifiOff size={16} aria-hidden="true" />
            <span>
              Data denah dan pin dimuat dari penyimpanan perangkat karena kamu sedang offline.
            </span>
          </span>
        </Alert>
      ) : null}

      <div className="map-editor-grid">
        {/* Kiri: Peta Interaktif + Legenda */}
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

        {/* Kanan: Pencarian, Filter Kategori, Daftar Tempat, dan Panel Detail */}
        <aside className="map-editor-sidebar">
          <section className="card" aria-labelledby="visitor-map-list-title">
            <h2 id="visitor-map-list-title">Temukan Tempat</h2>

            <div className="form-field">
              <label htmlFor="visitor-map-search" className="form-label">
                Cari nama tempat
              </label>
              <div className="search-input-wrap" style={{ maxWidth: '100%' }}>
                <Search
                  size={18}
                  className="search-input-wrap__icon"
                  aria-hidden="true"
                />
                <input
                  id="visitor-map-search"
                  type="search"
                  className="search-input-wrap__field"
                  placeholder="Cari tempat… mis. toilet"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="category-filter-row" role="group" aria-label="Filter kategori tempat">
              <button
                type="button"
                className={`btn btn--compact ${selectedCategory === '' ? 'btn--primary' : 'btn--secondary'}`}
                onClick={() => setSelectedCategory('')}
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
                    className={`btn btn--compact ${selectedCategory === catKey ? 'btn--primary' : 'btn--secondary'}`}
                    onClick={() => setSelectedCategory(catKey)}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="sublist-stack" style={{ marginTop: '1rem' }}>
              {filteredPins.length === 0 ? (
                <p className="form-hint">Tidak ada tempat yang cocok dengan pencarian.</p>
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
            <section className="card card--highlight" aria-labelledby="selected-pin-title">
              <div className="eo-event-card__top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <PinBadge category={selectedPin.category} />
                  <div>
                    <h2 id="selected-pin-title" style={{ marginBottom: 0, fontSize: '1.25rem' }}>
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
    </div>
  );
}
