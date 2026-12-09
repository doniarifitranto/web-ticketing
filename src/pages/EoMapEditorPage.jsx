import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/useAuth';
import { VenueMap } from '../components/VenueMap';
import { Alert } from '../components/ui/Alert';
import { PinBadge } from '../components/ui/PinBadge';
import { PIN_CATEGORY_META } from '../constants/icons';

const MAX_MAP_BYTES = 5 * 1024 * 1024;
const ALLOWED_MAP_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const PIN_CATEGORY_OPTIONS = [
  { value: 'toilet', label: 'Toilet' },
  { value: 'booth', label: 'Booth' },
  { value: 'panggung', label: 'Panggung' },
  { value: 'pintu_masuk', label: 'Pintu Masuk/Keluar' },
  { value: 'pertolongan_pertama', label: 'Pos Medis' },
  { value: 'lainnya', label: 'Info / Lainnya' },
  { value: 'makanan_minuman', label: 'Booth Makanan & Minuman' },
  { value: 'ibadah', label: 'Ruang Ibadah' },
];

const LEGEND_CATEGORIES = [
  'toilet',
  'booth',
  'panggung',
  'pintu_masuk',
  'pertolongan_pertama',
  'lainnya',
];

function readImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(objectUrl);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gambar denah tidak dapat dibaca.'));
    };
    img.src = objectUrl;
  });
}

export function EoMapEditorPage() {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [eventData, setEventData] = useState(null);
  const [mapUrl, setMapUrl] = useState('');
  const [pins, setPins] = useState([]);
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);

  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingMap, setUploadingMap] = useState(false);
  const [savingPin, setSavingPin] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [warningMessage, setWarningMessage] = useState('');

  // State form pin (edit pin terpilih atau tambah pin baru via daftar)
  const [selectedPinId, setSelectedPinId] = useState('');
  const [pinName, setPinName] = useState('');
  const [pinCategory, setPinCategory] = useState('toilet');
  const [pinDescription, setPinDescription] = useState('');
  const [pinBoothId, setPinBoothId] = useState('');
  const [pinX, setPinX] = useState(0.5);
  const [pinY, setPinY] = useState(0.5);
  const [pinNameError, setPinNameError] = useState('');

  // State filter di mode Pratinjau Pengunjung
  const [previewQuery, setPreviewQuery] = useState('');
  const [previewCategory, setPreviewCategory] = useState('');

  const loadMapData = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    setErrorMessage('');

    const { data: ev, error: evErr } = await supabase
      .from('events')
      .select('id, title, map_image_path, map_width, map_height, owner_id')
      .eq('id', eventId)
      .eq('owner_id', user.id)
      .single();

    if (evErr || !ev) {
      setErrorMessage('Event tidak ditemukan atau Anda tidak memiliki akses.');
      setLoading(false);
      return;
    }

    setEventData(ev);
    if (ev.map_image_path) {
      const { data: pub } = supabase.storage
        .from('event-maps')
        .getPublicUrl(ev.map_image_path);
      setMapUrl(pub?.publicUrl ? `${pub.publicUrl}?t=${Date.now()}` : '');
    } else {
      setMapUrl('');
    }

    const [pinRes, boothRes] = await Promise.all([
      supabase
        .from('map_pins')
        .select('*')
        .eq('event_id', eventId)
        .order('name', { ascending: true }),
      supabase
        .from('booths')
        .select('id, name')
        .eq('event_id', eventId)
        .order('name', { ascending: true }),
    ]);

    if (pinRes.error) {
      setErrorMessage(`Gagal memuat daftar pin: ${pinRes.error.message}`);
    } else {
      setPins(pinRes.data || []);
    }
    setBooths(boothRes.data || []);
    setLoading(false);
  }, [eventId, user]);

  useEffect(() => {
    loadMapData();
  }, [loadMapData]);

  function selectPinForEdit(pin) {
    setSelectedPinId(pin.id);
    setPinName(pin.name);
    setPinCategory(pin.category);
    setPinDescription(pin.description || '');
    setPinBoothId(pin.booth_id || '');
    setPinX(Number(pin.x));
    setPinY(Number(pin.y));
    setPinNameError('');
  }

  function startNewPinAt(x = 0.5, y = 0.5) {
    setSelectedPinId('');
    setPinName('');
    setPinCategory('toilet');
    setPinDescription('');
    setPinBoothId('');
    setPinX(x);
    setPinY(y);
    setPinNameError('');
  }

  async function handleMapUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !supabase || !eventData) return;

    setErrorMessage('');
    setSuccessMessage('');
    setWarningMessage('');

    if (!ALLOWED_MAP_TYPES.includes(file.type)) {
      setErrorMessage(
        'Format file tidak didukung. Unggah gambar PNG, JPG, atau WebP.'
      );
      return;
    }

    if (file.size > MAX_MAP_BYTES) {
      setErrorMessage('Ukuran file denah terlalu besar. Maksimal 5 MB.');
      return;
    }

    setUploadingMap(true);
    try {
      const dims = await readImageDimensions(file);
      const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
      const storagePath = `${eventData.id}/denah-${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('event-maps')
        .upload(storagePath, file, { upsert: true, contentType: file.type });

      if (uploadErr) {
        setErrorMessage(`Gagal mengunggah denah ke Storage: ${uploadErr.message}`);
        return;
      }

      const { error: updateErr } = await supabase
        .from('events')
        .update({
          map_image_path: storagePath,
          map_width: dims.width,
          map_height: dims.height,
        })
        .eq('id', eventData.id)
        .eq('owner_id', user.id);

      if (updateErr) {
        setErrorMessage(`Gagal menyimpan informasi denah: ${updateErr.message}`);
        return;
      }

      if (pins.length > 0 && eventData.map_image_path) {
        setWarningMessage(
          'Denah berhasil diganti. Pin yang sudah ada tetap di koordinat relatifnya dan posisinya mungkin perlu disesuaikan.'
        );
      } else {
        setSuccessMessage('Denah venue berhasil diunggah.');
      }

      await loadMapData();
    } catch (err) {
      setErrorMessage(err?.message || 'Gagal memproses gambar denah.');
    } finally {
      setUploadingMap(false);
    }
  }

  async function handleSavePin(e) {
    e.preventDefault();
    if (!supabase || !eventData) return;

    setPinNameError('');
    setErrorMessage('');
    setSuccessMessage('');

    if (!pinName.trim()) {
      setPinNameError('Nama tempat pada pin wajib diisi.');
      return;
    }

    setSavingPin(true);
    try {
      const payload = {
        event_id: eventData.id,
        name: pinName.trim(),
        category: pinCategory,
        description: pinDescription.trim(),
        booth_id: pinBoothId || null,
        x: Number(pinX),
        y: Number(pinY),
      };

      if (selectedPinId) {
        const { error } = await supabase
          .from('map_pins')
          .update(payload)
          .eq('id', selectedPinId)
          .eq('event_id', eventData.id);

        if (error) {
          setErrorMessage(`Gagal memperbarui pin: ${error.message}`);
          return;
        }
        setSuccessMessage(`Pin "${payload.name}" berhasil diperbarui.`);
      } else {
        const { data: created, error } = await supabase
          .from('map_pins')
          .insert(payload)
          .select('*')
          .single();

        if (error) {
          setErrorMessage(`Gagal menambah pin: ${error.message}`);
          return;
        }
        setSuccessMessage(`Pin "${payload.name}" berhasil ditambahkan.`);
        if (created) {
          setSelectedPinId(created.id);
        }
      }

      await loadMapData();
    } finally {
      setSavingPin(false);
    }
  }

  async function handleMovePin(pinId, nextX, nextY) {
    if (!supabase || !eventData) return;
    setErrorMessage('');

    // Optimistis update di state
    setPins((prev) =>
      prev.map((p) => (p.id === pinId ? { ...p, x: nextX, y: nextY } : p))
    );
    if (selectedPinId === pinId) {
      setPinX(nextX);
      setPinY(nextY);
    }

    const { error } = await supabase
      .from('map_pins')
      .update({ x: nextX, y: nextY })
      .eq('id', pinId)
      .eq('event_id', eventData.id);

    if (error) {
      setErrorMessage(`Gagal memindahkan posisi pin: ${error.message}`);
      await loadMapData();
    }
  }

  async function handleDeletePin(pinId, nameLabel) {
    if (!supabase || !eventData) return;
    const confirmed = window.confirm(`Hapus pin "${nameLabel}" dari peta?`);
    if (!confirmed) return;

    setErrorMessage('');
    setSuccessMessage('');

    const { error } = await supabase
      .from('map_pins')
      .delete()
      .eq('id', pinId)
      .eq('event_id', eventData.id);

    if (error) {
      setErrorMessage(`Gagal menghapus pin: ${error.message}`);
      return;
    }

    setSuccessMessage(`Pin "${nameLabel}" berhasil dihapus.`);
    if (selectedPinId === pinId) {
      startNewPinAt(0.5, 0.5);
    }
    await loadMapData();
  }

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memuat editor peta…</p>
      </section>
    );
  }

  const filteredPreviewPins = pins.filter((p) => {
    const matchesQuery =
      !previewQuery.trim() ||
      p.name.toLowerCase().includes(previewQuery.trim().toLowerCase()) ||
      (p.description || '').toLowerCase().includes(previewQuery.trim().toLowerCase());
    const matchesCat = !previewCategory || p.category === previewCategory;
    return matchesQuery && matchesCat;
  });

  const selectedPreviewPin = pins.find((p) => p.id === selectedPinId) || null;

  return (
    <div className="eo-page">
      <div className="section-header">
        <div>
          <Link to="/eo" className="btn btn--ghost">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Kembali ke Dasbor EO</span>
          </Link>
          <h1>Editor Peta — {eventData?.title}</h1>
          <p className="auth-subtitle">
            Unggah denah, lalu klik denah atau gunakan daftar di samping untuk mengelola pin.
          </p>
        </div>

        <div className="action-row" style={{ marginTop: 0 }}>
          <button
            type="button"
            className={previewMode ? 'btn btn--primary' : 'btn btn--secondary'}
            onClick={() => setPreviewMode((prev) => !prev)}
          >
            {previewMode ? (
              <>
                <Pencil size={18} aria-hidden="true" />
                <span>Kembali ke Mode Edit</span>
              </>
            ) : (
              <>
                <Eye size={18} aria-hidden="true" />
                <span>Pratinjau Pengunjung</span>
              </>
            )}
          </button>
        </div>
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Terjadi kendala">
          {errorMessage}
        </Alert>
      ) : null}

      {warningMessage ? (
        <Alert variant="warning" title="Perhatian">
          {warningMessage}
        </Alert>
      ) : null}

      {successMessage ? (
        <Alert variant="success" title="Berhasil">
          {successMessage}
        </Alert>
      ) : null}

      <div className="map-editor-grid">
        {/* Kolom Kiri: Kanvas Peta + Legenda */}
        <div className="map-editor-main">
          <VenueMap
            imageUrl={mapUrl}
            width={eventData?.map_width || 1200}
            height={eventData?.map_height || 800}
            pins={previewMode ? filteredPreviewPins : pins}
            selectedPinId={selectedPinId}
            editable={!previewMode}
            onSelectPin={(pin) => selectPinForEdit(pin)}
            onAddPin={(x, y) => {
              startNewPinAt(x, y);
              setSuccessMessage(
                `Titik dipilih di koordinat (${x}, ${y}). Isi nama pin di panel samping lalu tekan Simpan Pin.`
              );
            }}
            onMovePin={handleMovePin}
          />

          <p className="form-hint" style={{ marginTop: '0.5rem' }}>
            {previewMode
              ? 'Mode Pratinjau: tampilan ini sama dengan peta pengunjung (hanya baca).'
              : 'Klik denah untuk memilih titik pin baru · Seret pin untuk memindahkan · Klik pin untuk mengedit.'}
          </p>

          <div className="map-legend" aria-label="Legenda kategori pin">
            {LEGEND_CATEGORIES.map((catKey) => (
              <div key={catKey} className="map-legend__item">
                <PinBadge category={catKey} showLabel />
              </div>
            ))}
          </div>
        </div>

        {/* Kolom Kanan: Sidebar Editor ATAU Sidebar Pratinjau Pengunjung */}
        <aside className="map-editor-sidebar">
          {previewMode ? (
            <div className="card">
              <h2>Pratinjau Daftar Tempat</h2>
              <div className="form-field">
                <label htmlFor="preview-search" className="form-label">
                  Cari tempat
                </label>
                <div className="search-input-wrap" style={{ maxWidth: '100%' }}>
                  <Search
                    size={18}
                    className="search-input-wrap__icon"
                    aria-hidden="true"
                  />
                  <input
                    id="preview-search"
                    type="search"
                    className="search-input-wrap__field"
                    placeholder="Cari tempat… mis. toilet"
                    value={previewQuery}
                    onChange={(e) => setPreviewQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="category-filter-row" role="group" aria-label="Filter kategori">
                <button
                  type="button"
                  className={`btn btn--compact ${previewCategory === '' ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => setPreviewCategory('')}
                >
                  Semua
                </button>
                {LEGEND_CATEGORIES.map((catKey) => (
                  <button
                    key={catKey}
                    type="button"
                    className={`btn btn--compact ${previewCategory === catKey ? 'btn--primary' : 'btn--secondary'}`}
                    onClick={() => setPreviewCategory(catKey)}
                  >
                    {PIN_CATEGORY_META[catKey]?.label}
                  </button>
                ))}
              </div>

              <div className="sublist-stack" style={{ marginTop: '1rem' }}>
                {filteredPreviewPins.length === 0 ? (
                  <p className="form-hint">Tidak ada tempat yang cocok.</p>
                ) : (
                  filteredPreviewPins.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`pin-list-btn ${selectedPinId === p.id ? 'pin-list-btn--active' : ''}`}
                      onClick={() => selectPinForEdit(p)}
                    >
                      <PinBadge category={p.category} />
                      <div className="pin-list-btn__text">
                        <strong>{p.name}</strong>
                        <span>{p.description || PIN_CATEGORY_META[p.category]?.label}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {selectedPreviewPin ? (
                <div className="card card--highlight" style={{ marginTop: '1rem' }}>
                  <h3>{selectedPreviewPin.name}</h3>
                  <p>{selectedPreviewPin.description || 'Tidak ada catatan tambahan.'}</p>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              {/* 1. Unggah Denah */}
              <section className="card" aria-labelledby="upload-map-title">
                <h2 id="upload-map-title">1. Denah Venue</h2>
                <p className="form-hint">PNG, JPG, atau WebP, maksimal 5 MB.</p>
                {eventData?.map_width ? (
                  <p className="form-hint">
                    Dimensi tersimpan: {eventData.map_width} × {eventData.map_height} px
                  </p>
                ) : null}
                <label className="btn btn--secondary upload-label" style={{ marginTop: '0.75rem' }}>
                  <Upload size={18} aria-hidden="true" />
                  <span>{uploadingMap ? 'Mengunggah…' : 'Unggah / Ganti Denah'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingMap}
                    onChange={handleMapUpload}
                    className="sr-only-input"
                  />
                </label>
              </section>

              {/* 2. Form Properti Pin */}
              <section className="card" aria-labelledby="pin-form-title">
                <div className="section-header" style={{ marginBottom: '0.75rem' }}>
                  <h2 id="pin-form-title" style={{ fontSize: '1.25rem' }}>
                    {selectedPinId ? `Edit Pin: ${pinName}` : '2. Tambah Pin Baru'}
                  </h2>
                  {selectedPinId ? (
                    <button
                      type="button"
                      className="btn btn--soft btn--compact"
                      onClick={() => startNewPinAt(0.5, 0.5)}
                    >
                      <Plus size={16} aria-hidden="true" />
                      <span>Baru</span>
                    </button>
                  ) : null}
                </div>

                <form onSubmit={handleSavePin} noValidate className="auth-form">
                  <div className="form-field">
                    <label htmlFor="pin-name" className="form-label">
                      Nama tempat *
                    </label>
                    <input
                      id="pin-name"
                      type="text"
                      placeholder="Mis. Toilet B"
                      value={pinName}
                      onChange={(e) => setPinName(e.target.value)}
                    />
                    {pinNameError ? (
                      <span className="field-error" role="alert">
                        <AlertCircle size={16} aria-hidden="true" />
                        <span>{pinNameError}</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="form-field">
                    <label htmlFor="pin-category" className="form-label">
                      Kategori *
                    </label>
                    <select
                      id="pin-category"
                      value={pinCategory}
                      onChange={(e) => setPinCategory(e.target.value)}
                    >
                      {PIN_CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="pin-desc" className="form-label">
                      Deskripsi / catatan aksesibilitas
                    </label>
                    <textarea
                      id="pin-desc"
                      rows="2"
                      placeholder="Mis. Jalur landai lewat pintu timur"
                      value={pinDescription}
                      onChange={(e) => setPinDescription(e.target.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="pin-booth" className="form-label">
                      Hubungkan ke booth (opsional)
                    </label>
                    <select
                      id="pin-booth"
                      value={pinBoothId}
                      onChange={(e) => setPinBoothId(e.target.value)}
                    >
                      <option value="">Tidak dihubungkan</option>
                      {booths.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="eo-form-grid">
                    <div className="form-field">
                      <label htmlFor="pin-x" className="form-label">
                        Koordinat X (0–1)
                      </label>
                      <input
                        id="pin-x"
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={pinX}
                        onChange={(e) => setPinX(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="pin-y" className="form-label">
                        Koordinat Y (0–1)
                      </label>
                      <input
                        id="pin-y"
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={pinY}
                        onChange={(e) => setPinY(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="action-row" style={{ marginTop: 0 }}>
                    <button type="submit" className="btn btn--primary" disabled={savingPin}>
                      <Save size={18} aria-hidden="true" />
                      <span>{savingPin ? 'Menyimpan…' : 'Simpan Pin'}</span>
                    </button>
                    {selectedPinId ? (
                      <button
                        type="button"
                        className="btn btn--danger"
                        onClick={() => handleDeletePin(selectedPinId, pinName)}
                      >
                        <Trash2 size={18} aria-hidden="true" />
                        <span>Hapus Pin</span>
                      </button>
                    ) : null}
                  </div>
                </form>
              </section>

              {/* 3. Daftar Pin Terpasang (alternatif teks) */}
              <section className="card" aria-labelledby="pin-list-title">
                <h2 id="pin-list-title" style={{ fontSize: '1.25rem' }}>
                  3. Pin Terpasang ({pins.length})
                </h2>
                {pins.length === 0 ? (
                  <p className="form-hint">Belum ada pin di denah ini.</p>
                ) : (
                  <div className="sublist-stack">
                    {pins.map((p) => (
                      <div
                        key={p.id}
                        className={`pin-sidebar-row ${selectedPinId === p.id ? 'pin-sidebar-row--active' : ''}`}
                      >
                        <button
                          type="button"
                          className="pin-sidebar-row__select"
                          onClick={() => selectPinForEdit(p)}
                        >
                          <PinBadge category={p.category} />
                          <span>{p.name}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--compact"
                          aria-label={`Hapus pin ${p.name}`}
                          onClick={() => handleDeletePin(p.id, p.name)}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
