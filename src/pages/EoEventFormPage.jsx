import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarPlus,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/useAuth';
import { Alert } from '../components/ui/Alert';
import { ACCESSIBILITY_TAG_OPTIONS, EVENT_STATUS_META } from '../constants/labels';

function toLocalInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function toIsoString(localValue) {
  if (!localValue) return null;
  return new Date(localValue).toISOString();
}

export function EoEventFormPage() {
  const { eventId } = useParams();
  const isEditing = Boolean(eventId);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [capacity, setCapacity] = useState('100');
  const [status, setStatus] = useState('draf');
  const [accessibilityTags, setAccessibilityTags] = useState([]);

  const [ticketTypes, setTicketTypes] = useState([]);
  const [removedTicketTypeIds, setRemovedTicketTypeIds] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [removedSessionIds, setRemovedSessionIds] = useState([]);
  const [pins, setPins] = useState([]);

  useEffect(() => {
    if (!isEditing || !supabase || !user) return undefined;
    let active = true;

    async function loadEvent() {
      setLoading(true);
      setErrorMessage('');

      const { data: ev, error: evErr } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .eq('owner_id', user.id)
        .single();

      if (!active) return;

      if (evErr || !ev) {
        setErrorMessage('Event tidak ditemukan atau Anda tidak memiliki akses.');
        setLoading(false);
        return;
      }

      setTitle(ev.title || '');
      setDescription(ev.description || '');
      setStartAt(toLocalInputValue(ev.start_at));
      setEndAt(toLocalInputValue(ev.end_at));
      setVenueName(ev.venue_name || '');
      setVenueAddress(ev.venue_address || '');
      setCapacity(String(ev.capacity ?? 100));
      setStatus(ev.status || 'draf');
      setAccessibilityTags(ev.accessibility_tags || []);

      const [ttRes, sesRes, pinRes] = await Promise.all([
        supabase.from('ticket_types').select('*').eq('event_id', eventId),
        supabase
          .from('sessions')
          .select('*')
          .eq('event_id', eventId)
          .order('start_at', { ascending: true }),
        supabase
          .from('map_pins')
          .select('id, name')
          .eq('event_id', eventId)
          .order('name', { ascending: true }),
      ]);

      if (!active) return;

      setTicketTypes(
        (ttRes.data || []).map((t) => ({
          id: t.id,
          name: t.name,
          price_idr: String(t.price_idr),
          quota: String(t.quota),
        }))
      );
      setSessions(
        (sesRes.data || []).map((s) => ({
          id: s.id,
          title: s.title,
          description: s.description || '',
          start_at: toLocalInputValue(s.start_at),
          end_at: toLocalInputValue(s.end_at),
          location_pin_id: s.location_pin_id || '',
        }))
      );
      setPins(pinRes.data || []);
      setLoading(false);
    }

    loadEvent();
    return () => {
      active = false;
    };
  }, [eventId, isEditing, user]);

  function toggleTag(tagValue) {
    setAccessibilityTags((prev) =>
      prev.includes(tagValue)
        ? prev.filter((item) => item !== tagValue)
        : [...prev, tagValue]
    );
  }

  function addTicketType() {
    setTicketTypes((prev) => [
      ...prev,
      { tempId: crypto.randomUUID(), name: '', price_idr: '50000', quota: '50' },
    ]);
  }

  function updateTicketType(index, key, value) {
    setTicketTypes((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  }

  function removeTicketType(index) {
    const target = ticketTypes[index];
    if (target?.id) {
      setRemovedTicketTypeIds((prev) => [...prev, target.id]);
    }
    setTicketTypes((prev) => prev.filter((_, i) => i !== index));
  }

  function addSession() {
    setSessions((prev) => [
      ...prev,
      {
        tempId: crypto.randomUUID(),
        title: '',
        description: '',
        start_at: startAt || '',
        end_at: endAt || '',
        location_pin_id: '',
      },
    ]);
  }

  function updateSession(index, key, value) {
    setSessions((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  }

  function removeSession(index) {
    const target = sessions[index];
    if (target?.id) {
      setRemovedSessionIds((prev) => [...prev, target.id]);
    }
    setSessions((prev) => prev.filter((_, i) => i !== index));
  }

  function validateForm(targetStatus) {
    const errs = {};

    if (!title.trim()) errs.title = 'Judul event wajib diisi.';
    if (!startAt) errs.startAt = 'Waktu mulai event wajib diisi.';
    if (!endAt) errs.endAt = 'Waktu selesai event wajib diisi.';
    if (startAt && endAt && new Date(endAt) <= new Date(startAt)) {
      errs.endAt = 'Waktu selesai harus setelah waktu mulai.';
    }

    const capNum = Number(capacity);
    if (!Number.isInteger(capNum) || capNum <= 0) {
      errs.capacity = 'Kapasitas harus berupa bilangan bulat lebih dari 0.';
    }

    if (targetStatus === 'terbit') {
      if (!venueName.trim()) {
        errs.venueName = 'Nama tempat wajib diisi sebelum event diterbitkan.';
      }
      if (ticketTypes.length === 0) {
        errs.ticketTypes =
          'Event belum bisa diterbitkan: tambahkan minimal satu tipe tiket terlebih dahulu.';
      }
    }

    let quotaSum = 0;
    ticketTypes.forEach((tt, idx) => {
      const price = Number(tt.price_idr);
      const quota = Number(tt.quota);
      if (!tt.name.trim()) {
        errs[`tt_${idx}_name`] = 'Nama tipe tiket wajib diisi.';
      }
      if (!Number.isInteger(price) || price <= 0) {
        errs[`tt_${idx}_price`] = 'Harga tiket harus lebih dari Rp 0.';
      }
      if (!Number.isInteger(quota) || quota <= 0) {
        errs[`tt_${idx}_quota`] = 'Kuota tiket harus lebih dari 0.';
      } else {
        quotaSum += quota;
      }
    });

    if (Number.isInteger(capNum) && capNum > 0 && quotaSum > capNum) {
      errs.ticketTypes = `Total kuota semua tipe tiket (${quotaSum}) melebihi kapasitas event (${capNum}).`;
    }

    sessions.forEach((ses, idx) => {
      if (!ses.title.trim()) {
        errs[`ses_${idx}_title`] = 'Judul sesi wajib diisi.';
      }
      if (!ses.start_at || !ses.end_at) {
        errs[`ses_${idx}_time`] = 'Waktu mulai dan selesai sesi wajib diisi.';
      } else if (new Date(ses.end_at) <= new Date(ses.start_at)) {
        errs[`ses_${idx}_time`] = 'Waktu selesai sesi harus setelah waktu mulai.';
      }
    });

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function saveEvent(targetStatus) {
    if (!supabase || !user) return;
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateForm(targetStatus)) {
      setErrorMessage('Periksa kembali kolom yang masih perlu diperbaiki.');
      return;
    }

    setSaving(true);
    try {
      let currentEventId = eventId;
      const basePayload = {
        owner_id: user.id,
        title: title.trim(),
        description: description.trim(),
        start_at: toIsoString(startAt),
        end_at: toIsoString(endAt),
        venue_name: venueName.trim(),
        venue_address: venueAddress.trim(),
        capacity: Number(capacity),
        accessibility_tags: accessibilityTags,
      };

      if (!isEditing) {
        // Simpan sebagai draf dulu agar tipe tiket bisa dimasukkan sebelum status 'terbit'
        const { data: created, error: createErr } = await supabase
          .from('events')
          .insert({ ...basePayload, status: 'draf' })
          .select('id')
          .single();

        if (createErr) {
          setErrorMessage(`Gagal membuat event: ${createErr.message}`);
          return;
        }
        currentEventId = created.id;
      } else {
        // Jika beralih dari terbit ke draf atau update data dasar
        const nextInitialStatus = targetStatus === 'draf' ? 'draf' : status;
        const { error: updErr } = await supabase
          .from('events')
          .update({ ...basePayload, status: nextInitialStatus })
          .eq('id', currentEventId)
          .eq('owner_id', user.id);

        if (updErr) {
          setErrorMessage(`Gagal memperbarui event: ${updErr.message}`);
          return;
        }
      }

      // Sinkronisasi tipe tiket
      if (removedTicketTypeIds.length > 0) {
        const { error: delTtErr } = await supabase
          .from('ticket_types')
          .delete()
          .in('id', removedTicketTypeIds);
        if (delTtErr) {
          setErrorMessage(
            `Tipe tiket yang sudah memiliki pesanan tidak dapat dihapus: ${delTtErr.message}`
          );
          return;
        }
      }

      for (const tt of ticketTypes) {
        const payload = {
          event_id: currentEventId,
          name: tt.name.trim(),
          price_idr: Number(tt.price_idr),
          quota: Number(tt.quota),
        };
        if (tt.id) {
          const { error: ttUpdErr } = await supabase
            .from('ticket_types')
            .update(payload)
            .eq('id', tt.id);
          if (ttUpdErr) {
            setErrorMessage(`Gagal menyimpan tipe tiket "${tt.name}": ${ttUpdErr.message}`);
            return;
          }
        } else {
          const { error: ttInsErr } = await supabase.from('ticket_types').insert(payload);
          if (ttInsErr) {
            setErrorMessage(`Gagal menambah tipe tiket "${tt.name}": ${ttInsErr.message}`);
            return;
          }
        }
      }

      // Sinkronisasi sesi
      if (removedSessionIds.length > 0) {
        const { error: delSesErr } = await supabase
          .from('sessions')
          .delete()
          .in('id', removedSessionIds);
        if (delSesErr) {
          setErrorMessage(`Gagal menghapus sesi: ${delSesErr.message}`);
          return;
        }
      }

      for (const ses of sessions) {
        const payload = {
          event_id: currentEventId,
          title: ses.title.trim(),
          description: ses.description.trim(),
          start_at: toIsoString(ses.start_at),
          end_at: toIsoString(ses.end_at),
          location_pin_id: ses.location_pin_id || null,
        };
        if (ses.id) {
          const { error: sesUpdErr } = await supabase
            .from('sessions')
            .update(payload)
            .eq('id', ses.id);
          if (sesUpdErr) {
            setErrorMessage(`Gagal menyimpan sesi "${ses.title}": ${sesUpdErr.message}`);
            return;
          }
        } else {
          const { error: sesInsErr } = await supabase.from('sessions').insert(payload);
          if (sesInsErr) {
            setErrorMessage(`Gagal menambah sesi "${ses.title}": ${sesInsErr.message}`);
            return;
          }
        }
      }

      // Terbitkan jika diminta
      if (targetStatus === 'terbit') {
        const { error: pubErr } = await supabase
          .from('events')
          .update({ status: 'terbit' })
          .eq('id', currentEventId)
          .eq('owner_id', user.id);

        if (pubErr) {
          setErrorMessage(`Gagal menerbitkan event: ${pubErr.message}`);
          return;
        }
      }

      setStatus(targetStatus);
      setRemovedTicketTypeIds([]);
      setRemovedSessionIds([]);

      if (!isEditing) {
        navigate(`/eo/event/${currentEventId}`, { replace: true });
        return;
      }

      setSuccessMessage(
        targetStatus === 'terbit'
          ? 'Event berhasil disimpan dan diterbitkan ke portal pengunjung.'
          : 'Event berhasil disimpan sebagai draf.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memuat data event…</p>
      </section>
    );
  }

  const statusMeta = EVENT_STATUS_META[status] || EVENT_STATUS_META.draf;
  const StatusIcon = statusMeta.icon;

  return (
    <div className="eo-page">
      <div className="section-header">
        <div>
          <Link to="/eo" className="btn btn--ghost">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Kembali ke Dasbor EO</span>
          </Link>
          <h1>{isEditing ? 'Edit Event' : 'Buat Event Baru'}</h1>
        </div>

        <span className={`status-badge status-badge--${statusMeta.borderStyle}`}>
          <StatusIcon size={16} aria-hidden="true" />
          <span>Status: {statusMeta.label}</span>
        </span>
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Tidak dapat menyimpan">
          {errorMessage}
        </Alert>
      ) : null}

      {successMessage ? (
        <Alert variant="success" title="Tersimpan">
          {successMessage}
        </Alert>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveEvent(status);
        }}
        noValidate
        className="eo-form-stack"
      >
        {/* 1. Informasi Utama Event */}
        <section className="card" aria-labelledby="section-info-event">
          <h2 id="section-info-event">1. Informasi Event</h2>

          <div className="eo-form-grid">
            <div className="form-field">
              <label htmlFor="ev-title" className="form-label">
                Judul event *
              </label>
              <input
                id="ev-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {fieldErrors.title ? (
                <span className="field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{fieldErrors.title}</span>
                </span>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="ev-capacity" className="form-label">
                Kapasitas total pengunjung *
              </label>
              <input
                id="ev-capacity"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
              {fieldErrors.capacity ? (
                <span className="field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{fieldErrors.capacity}</span>
                </span>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="ev-start" className="form-label">
                Waktu mulai *
              </label>
              <input
                id="ev-start"
                type="datetime-local"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />
              {fieldErrors.startAt ? (
                <span className="field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{fieldErrors.startAt}</span>
                </span>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="ev-end" className="form-label">
                Waktu selesai *
              </label>
              <input
                id="ev-end"
                type="datetime-local"
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
              />
              {fieldErrors.endAt ? (
                <span className="field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{fieldErrors.endAt}</span>
                </span>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="ev-venue" className="form-label">
                Nama tempat / venue
              </label>
              <input
                id="ev-venue"
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
              />
              {fieldErrors.venueName ? (
                <span className="field-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{fieldErrors.venueName}</span>
                </span>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="ev-address" className="form-label">
                Alamat venue
              </label>
              <input
                id="ev-address"
                type="text"
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field" style={{ marginTop: '1rem' }}>
            <label htmlFor="ev-desc" className="form-label">
              Deskripsi event
            </label>
            <textarea
              id="ev-desc"
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <fieldset className="tag-fieldset">
            <legend className="form-label">Fasilitas aksesibilitas tersedia</legend>
            <div className="tag-grid">
              {ACCESSIBILITY_TAG_OPTIONS.map((opt) => {
                const TagIcon = opt.icon;
                const checked = accessibilityTags.includes(opt.value);
                return (
                  <label key={opt.value} className="tag-checkbox">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTag(opt.value)}
                    />
                    <TagIcon size={18} aria-hidden="true" />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* 2. Tipe Tiket */}
        <section className="card" aria-labelledby="section-ticket-types">
          <div className="section-header">
            <div>
              <h2 id="section-ticket-types">2. Tipe Tiket</h2>
              <p className="form-hint">
                Minimal 1 tipe tiket wajib ada sebelum event dapat diterbitkan.
              </p>
            </div>
            <button type="button" className="btn btn--soft" onClick={addTicketType}>
              <Plus size={18} aria-hidden="true" />
              <span>Tambah Tipe Tiket</span>
            </button>
          </div>

          {fieldErrors.ticketTypes ? (
            <Alert variant="error" title="Validasi Tipe Tiket">
              {fieldErrors.ticketTypes}
            </Alert>
          ) : null}

          {ticketTypes.length === 0 ? (
            <p className="form-hint">Belum ada tipe tiket.</p>
          ) : (
            <div className="sublist-stack">
              {ticketTypes.map((tt, idx) => (
                <div key={tt.id || tt.tempId} className="sublist-item">
                  <div className="eo-form-grid eo-form-grid--3">
                    <div className="form-field">
                      <label htmlFor={`tt-name-${idx}`} className="form-label">
                        Nama tiket *
                      </label>
                      <input
                        id={`tt-name-${idx}`}
                        type="text"
                        placeholder="Mis. Reguler"
                        value={tt.name}
                        onChange={(e) => updateTicketType(idx, 'name', e.target.value)}
                      />
                      {fieldErrors[`tt_${idx}_name`] ? (
                        <span className="field-error" role="alert">
                          <AlertCircle size={16} aria-hidden="true" />
                          <span>{fieldErrors[`tt_${idx}_name`]}</span>
                        </span>
                      ) : null}
                    </div>

                    <div className="form-field">
                      <label htmlFor={`tt-price-${idx}`} className="form-label">
                        Harga (Rp) *
                      </label>
                      <input
                        id={`tt-price-${idx}`}
                        type="number"
                        min="1"
                        value={tt.price_idr}
                        onChange={(e) => updateTicketType(idx, 'price_idr', e.target.value)}
                      />
                      {fieldErrors[`tt_${idx}_price`] ? (
                        <span className="field-error" role="alert">
                          <AlertCircle size={16} aria-hidden="true" />
                          <span>{fieldErrors[`tt_${idx}_price`]}</span>
                        </span>
                      ) : null}
                    </div>

                    <div className="form-field">
                      <label htmlFor={`tt-quota-${idx}`} className="form-label">
                        Kuota *
                      </label>
                      <input
                        id={`tt-quota-${idx}`}
                        type="number"
                        min="1"
                        value={tt.quota}
                        onChange={(e) => updateTicketType(idx, 'quota', e.target.value)}
                      />
                      {fieldErrors[`tt_${idx}_quota`] ? (
                        <span className="field-error" role="alert">
                          <AlertCircle size={16} aria-hidden="true" />
                          <span>{fieldErrors[`tt_${idx}_quota`]}</span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => removeTicketType(idx)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    <span>Hapus Tipe Tiket</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Jadwal Sesi */}
        <section className="card" aria-labelledby="section-sessions">
          <div className="section-header">
            <div>
              <h2 id="section-sessions">3. Sesi / Jadwal</h2>
              <p className="form-hint">Susunan acara agar pengunjung mudah mengikuti jadwal.</p>
            </div>
            <button type="button" className="btn btn--soft" onClick={addSession}>
              <CalendarPlus size={18} aria-hidden="true" />
              <span>Tambah Sesi</span>
            </button>
          </div>

          {sessions.length === 0 ? (
            <p className="form-hint">Belum ada sesi jadwal.</p>
          ) : (
            <div className="sublist-stack">
              {sessions.map((ses, idx) => (
                <div key={ses.id || ses.tempId} className="sublist-item">
                  <div className="eo-form-grid">
                    <div className="form-field">
                      <label htmlFor={`ses-title-${idx}`} className="form-label">
                        Judul sesi *
                      </label>
                      <input
                        id={`ses-title-${idx}`}
                        type="text"
                        value={ses.title}
                        onChange={(e) => updateSession(idx, 'title', e.target.value)}
                      />
                      {fieldErrors[`ses_${idx}_title`] ? (
                        <span className="field-error" role="alert">
                          <AlertCircle size={16} aria-hidden="true" />
                          <span>{fieldErrors[`ses_${idx}_title`]}</span>
                        </span>
                      ) : null}
                    </div>

                    <div className="form-field">
                      <label htmlFor={`ses-pin-${idx}`} className="form-label">
                        Lokasi pin (opsional)
                      </label>
                      <select
                        id={`ses-pin-${idx}`}
                        value={ses.location_pin_id}
                        onChange={(e) =>
                          updateSession(idx, 'location_pin_id', e.target.value)
                        }
                      >
                        <option value="">Belum dipilih</option>
                        {pins.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor={`ses-start-${idx}`} className="form-label">
                        Mulai sesi *
                      </label>
                      <input
                        id={`ses-start-${idx}`}
                        type="datetime-local"
                        value={ses.start_at}
                        onChange={(e) => updateSession(idx, 'start_at', e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor={`ses-end-${idx}`} className="form-label">
                        Selesai sesi *
                      </label>
                      <input
                        id={`ses-end-${idx}`}
                        type="datetime-local"
                        value={ses.end_at}
                        onChange={(e) => updateSession(idx, 'end_at', e.target.value)}
                      />
                    </div>
                  </div>

                  {fieldErrors[`ses_${idx}_time`] ? (
                    <span className="field-error" role="alert">
                      <AlertCircle size={16} aria-hidden="true" />
                      <span>{fieldErrors[`ses_${idx}_time`]}</span>
                    </span>
                  ) : null}

                  <div className="form-field">
                    <label htmlFor={`ses-desc-${idx}`} className="form-label">
                      Deskripsi sesi
                    </label>
                    <input
                      id={`ses-desc-${idx}`}
                      type="text"
                      value={ses.description}
                      onChange={(e) => updateSession(idx, 'description', e.target.value)}
                    />
                  </div>

                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => removeSession(idx)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    <span>Hapus Sesi</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Tombol Simpan / Terbitkan */}
        <div className="action-row">
          <button
            type="button"
            className="btn btn--secondary"
            disabled={saving}
            onClick={() => saveEvent('draf')}
          >
            <Save size={18} aria-hidden="true" />
            <span>{saving ? 'Menyimpan…' : 'Simpan Draf'}</span>
          </button>

          <button
            type="button"
            className="btn btn--primary"
            disabled={saving}
            onClick={() => saveEvent('terbit')}
          >
            <UploadCloud size={18} aria-hidden="true" />
            <span>
              {saving
                ? 'Memproses…'
                : status === 'terbit'
                  ? 'Simpan Perubahan (Terbit)'
                  : 'Terbitkan Event'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
