import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, FilterX, Map, MapPin, Search, Ticket } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  ACCESSIBILITY_TAG_OPTIONS,
  formatDateTimeId,
  formatRupiah,
} from '../constants/labels';
import { Alert } from '../components/ui/Alert';

const TIME_FILTERS = [
  { value: 'mendatang', label: 'Mendatang' },
  { value: 'minggu_ini', label: '7 Hari ke Depan' },
  { value: 'bulan_ini', label: '30 Hari ke Depan' },
  { value: 'semua', label: 'Semua Waktu' },
];

export function HomePage() {
  const [query, setQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState('mendatang');
  const [selectedTags, setSelectedTags] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }
    let active = true;

    async function loadPublishedEvents() {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select(
          'id, title, start_at, end_at, venue_name, venue_address, accessibility_tags, ticket_types(price_idr)'
        )
        .eq('status', 'terbit')
        .order('start_at', { ascending: true });

      if (!active) return;

      if (error) {
        setErrorMessage('Gagal memuat daftar event. Periksa koneksi internet Anda.');
      } else {
        setEvents(data || []);
      }
      setLoading(false);
    }

    loadPublishedEvents();
    return () => {
      active = false;
    };
  }, []);

  function toggleTag(tagValue) {
    setSelectedTags((prev) =>
      prev.includes(tagValue) ? prev.filter((t) => t !== tagValue) : [...prev, tagValue]
    );
  }

  function resetFilters() {
    setQuery('');
    setTimeFilter('semua');
    setSelectedTags([]);
  }

  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const normalizedQuery = query.trim().toLowerCase();

  const filteredEvents = events.filter((ev) => {
    if (normalizedQuery) {
      const matchText =
        ev.title?.toLowerCase().includes(normalizedQuery) ||
        ev.venue_name?.toLowerCase().includes(normalizedQuery) ||
        ev.venue_address?.toLowerCase().includes(normalizedQuery);
      if (!matchText) return false;
    }

    const startDate = new Date(ev.start_at);
    const endDate = new Date(ev.end_at || ev.start_at);
    if (timeFilter === 'mendatang' && endDate < now) {
      return false;
    }
    if (timeFilter === 'minggu_ini' && (endDate < now || startDate > in7Days)) {
      return false;
    }
    if (timeFilter === 'bulan_ini' && (endDate < now || startDate > in30Days)) {
      return false;
    }

    if (selectedTags.length > 0) {
      const evTags = ev.accessibility_tags || [];
      const hasAllTags = selectedTags.every((t) => evTags.includes(t));
      if (!hasAllTags) return false;
    }

    return true;
  });

  const hasActiveFilters =
    Boolean(normalizedQuery) || timeFilter !== 'mendatang' || selectedTags.length > 0;

  return (
    <div className="home-layout">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__inner">
          <h1 id="hero-title" className="hero__title">
            Cari event. Temukan tempat. Tanpa hambatan.
          </h1>
          <p className="hero__subtitle">
            Peta interaktif, tiket, dan tombol bantuan yang bisa dipakai semua orang —
            termasuk teman tuli, tunawicara, dan buta warna. Tanpa login untuk mulai.
          </p>

          <form
            className="hero__search"
            role="search"
            onSubmit={(e) => e.preventDefault()}
          >
            <label htmlFor="home-search" className="skip-link">
              Cari event atau kota
            </label>
            <div className="search-input-wrap">
              <Search size={18} className="search-input-wrap__icon" aria-hidden="true" />
              <input
                id="home-search"
                type="search"
                className="search-input-wrap__field"
                placeholder="Cari event atau kota…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn--primary">
              <Search size={18} aria-hidden="true" />
              <span>Cari</span>
            </button>
          </form>
        </div>
      </section>

      <section className="events-section" aria-labelledby="upcoming-events-title">
        <div className="section-header">
          <h2 id="upcoming-events-title">Temukan Event</h2>
          <Link to="/kartu-bicara" className="section-link">
            Buka Kartu Bicara →
          </Link>
        </div>

        <div className="card filter-panel" aria-label="Filter daftar event">
          <div className="filter-group">
            <span className="form-label">Kategori waktu</span>
            <div className="category-filter-row" role="group" aria-label="Filter waktu">
              {TIME_FILTERS.map((tf) => (
                <button
                  key={tf.value}
                  type="button"
                  aria-pressed={timeFilter === tf.value}
                  className={`btn btn--compact ${timeFilter === tf.value ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => setTimeFilter(tf.value)}
                >
                  <Clock size={16} aria-hidden="true" />
                  <span>{tf.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span className="form-label">Fasilitas aksesibilitas</span>
            <div
              className="category-filter-row"
              role="group"
              aria-label="Filter aksesibilitas"
            >
              {ACCESSIBILITY_TAG_OPTIONS.map((opt) => {
                const TagIcon = opt.icon;
                const active = selectedTags.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`btn btn--compact ${active ? 'btn--primary' : 'btn--secondary'}`}
                    onClick={() => toggleTag(opt.value)}
                  >
                    <TagIcon size={16} aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}

              {hasActiveFilters ? (
                <button
                  type="button"
                  className="btn btn--ghost btn--compact"
                  onClick={resetFilters}
                >
                  <FilterX size={16} aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {errorMessage ? (
          <Alert variant="error" title="Gagal memuat event">
            {errorMessage}
          </Alert>
        ) : null}

        {loading ? (
          <div className="card" role="status" aria-live="polite">
            <p>Memuat daftar event…</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="card">
            <p>
              {hasActiveFilters
                ? 'Tidak ada event yang cocok dengan pencarian atau filter yang dipilih.'
                : 'Belum ada event yang diterbitkan saat ini.'}
            </p>
          </div>
        ) : (
          <div className="event-grid">
            {filteredEvents.map((ev) => {
              const prices = (ev.ticket_types || []).map((t) => t.price_idr);
              const minPrice = prices.length > 0 ? Math.min(...prices) : null;

              return (
                <article key={ev.id} className="card event-card">
                  <div className="event-card__media" aria-hidden="true">
                    <Calendar size={32} />
                  </div>
                  <div className="event-card__body">
                    <h3 className="event-card__title">
                      <Link to={`/event/${ev.id}`} className="event-card__title-link">
                        {ev.title}
                      </Link>
                    </h3>
                    <p className="event-card__meta">
                      <Calendar size={16} aria-hidden="true" />
                      <span>{formatDateTimeId(ev.start_at)}</span>
                    </p>
                    {ev.venue_name ? (
                      <p className="event-card__meta">
                        <MapPin size={16} aria-hidden="true" />
                        <span>
                          {ev.venue_name}
                          {ev.venue_address ? `, ${ev.venue_address}` : ''}
                        </span>
                      </p>
                    ) : null}

                    {ev.accessibility_tags?.length > 0 ? (
                      <div className="tag-pill-list" aria-label="Fasilitas aksesibilitas">
                        {ev.accessibility_tags.map((tagVal) => {
                          const opt = ACCESSIBILITY_TAG_OPTIONS.find(
                            (o) => o.value === tagVal
                          );
                          if (!opt) return null;
                          const TagIcon = opt.icon;
                          return (
                            <span key={tagVal} className="tag-pill">
                              <TagIcon size={14} aria-hidden="true" />
                              <span>{opt.label}</span>
                            </span>
                          );
                        })}
                      </div>
                    ) : null}

                    <div className="event-card__footer">
                      <div>
                        <span className="event-card__price-label">Mulai dari</span>
                        <strong className="event-card__price">
                          {minPrice !== null ? formatRupiah(minPrice) : '-'}
                        </strong>
                      </div>
                      <div className="action-row" style={{ marginTop: 0 }}>
                        <Link to={`/event/${ev.id}?tab=peta`} className="btn btn--soft">
                          <Map size={18} aria-hidden="true" />
                          <span>Peta</span>
                        </Link>
                        <Link to={`/event/${ev.id}?tab=tiket`} className="btn btn--primary">
                          <Ticket size={18} aria-hidden="true" />
                          <span>Pilih Tiket</span>
                        </Link>
                      </div>
                    </div>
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
