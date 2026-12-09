import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Maximize2,
  MessageSquareText,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { Alert } from '../components/ui/Alert';

const STORAGE_KEY = 'temanevent_talk_cards_v1';
const MAX_CHARS = 140;

const DEFAULT_CARDS = [
  { id: 'preset-1', text: 'Tolong bantu saya' },
  { id: 'preset-2', text: 'Di mana toilet?' },
  { id: 'preset-3', text: 'Saya tuli. Mohon tulis atau tunjukkan lewat layar' },
  { id: 'preset-4', text: 'Saya tunawicara. Mohon beri saya waktu' },
  { id: 'preset-5', text: 'Tolong tunjukkan pintu keluar' },
  { id: 'preset-6', text: 'Terima kasih' },
];

function loadCardsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CARDS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return DEFAULT_CARDS;
  } catch {
    return DEFAULT_CARDS;
  }
}

function saveCardsToStorage(cards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Abaikan jika penyimpanan perangkat penuh
  }
}

export function TalkCardPage() {
  const [cards, setCards] = useState(loadCardsFromStorage);
  const [activeCard, setActiveCard] = useState(null);

  const [editingId, setEditingId] = useState('');
  const [draftText, setDraftText] = useState('');
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    saveCardsToStorage(cards);
  }, [cards]);

  useEffect(() => {
    if (!activeCard) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setActiveCard(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCard]);

  function resetForm() {
    setEditingId('');
    setDraftText('');
    setFormError('');
  }

  function handleSaveCard(e) {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    const clean = draftText.trim();
    if (!clean) {
      setFormError('Teks kartu wajib diisi.');
      return;
    }
    if (clean.length > MAX_CHARS) {
      setFormError(`Teks kartu maksimal ${MAX_CHARS} karakter.`);
      return;
    }

    if (editingId) {
      setCards((prev) =>
        prev.map((c) => (c.id === editingId ? { ...c, text: clean } : c))
      );
      setStatusMessage('Kartu berhasil diperbarui dan disimpan di perangkat.');
    } else {
      const nextCard = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: clean,
      };
      setCards((prev) => [nextCard, ...prev]);
      setStatusMessage('Kartu baru berhasil ditambahkan dan disimpan di perangkat.');
    }

    resetForm();
  }

  function startEdit(card) {
    setEditingId(card.id);
    setDraftText(card.text);
    setFormError('');
    setStatusMessage('');
  }

  function handleDelete(card) {
    setCards((prev) => prev.filter((c) => c.id !== card.id));
    if (editingId === card.id) {
      resetForm();
    }
    setStatusMessage('Kartu berhasil dihapus.');
  }

  function handleRestoreDefaults() {
    setCards(DEFAULT_CARDS);
    resetForm();
    setStatusMessage('Kartu bawaan berhasil dipulihkan.');
  }

  return (
    <div className="eo-page">
      <div className="section-header">
        <div>
          <h1>Kartu Bicara</h1>
          <p className="auth-subtitle">
            Ketuk kartu untuk menampilkannya dalam layar penuh. Bekerja tanpa login dan
            tanpa internet.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--secondary"
          onClick={handleRestoreDefaults}
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Pulihkan kartu bawaan</span>
        </button>
      </div>

      {statusMessage ? (
        <Alert variant="success" title="Tersimpan di perangkat">
          {statusMessage}
        </Alert>
      ) : null}

      <section className="card" aria-labelledby="talk-card-form-title">
        <h2 id="talk-card-form-title">
          {editingId ? 'Edit Kartu Bicara' : 'Buat Kartu Baru'}
        </h2>
        <form onSubmit={handleSaveCard} noValidate className="auth-form">
          <div className="form-field">
            <label htmlFor="talk-card-input" className="form-label">
              Teks pesan (maksimal {MAX_CHARS} karakter)
            </label>
            <textarea
              id="talk-card-input"
              rows="2"
              maxLength={MAX_CHARS}
              placeholder="Mis. Saya butuh pendamping ke toilet aksesibel."
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
            />
            <span className="form-hint">
              {draftText.trim().length} / {MAX_CHARS} karakter
            </span>
            {formError ? (
              <span className="field-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{formError}</span>
              </span>
            ) : null}
          </div>

          <div className="action-row" style={{ marginTop: 0 }}>
            <button type="submit" className="btn btn--primary">
              {editingId ? (
                <>
                  <Save size={18} aria-hidden="true" />
                  <span>Simpan Perubahan</span>
                </>
              ) : (
                <>
                  <Plus size={18} aria-hidden="true" />
                  <span>Tambah Kartu</span>
                </>
              )}
            </button>
            {editingId ? (
              <button type="button" className="btn btn--secondary" onClick={resetForm}>
                <X size={18} aria-hidden="true" />
                <span>Batal</span>
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section aria-labelledby="talk-card-list-title">
        <h2 id="talk-card-list-title">Daftar Kartu ({cards.length})</h2>
        {cards.length === 0 ? (
          <div className="card">
            <p>
              Daftar kartu kosong. Buat kartu baru di atas atau tekan{' '}
              <strong>Pulihkan kartu bawaan</strong>.
            </p>
          </div>
        ) : (
          <div className="talk-card-grid">
            {cards.map((card) => (
              <article key={card.id} className="card talk-card-item">
                <button
                  type="button"
                  className="talk-card-item__preview"
                  onClick={() => setActiveCard(card)}
                >
                  <MessageSquareText size={20} aria-hidden="true" />
                  <span>{card.text}</span>
                </button>

                <div className="action-row" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setActiveCard(card)}
                  >
                    <Maximize2 size={16} aria-hidden="true" />
                    <span>Tampilkan</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--soft"
                    onClick={() => startEdit(card)}
                  >
                    <Pencil size={16} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => handleDelete(card)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Tampilan Layar Penuh Gelap (Design System PDF hal. 23) */}
      {activeCard ? (
        <div
          className="talk-fullscreen"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fullscreen-card-label"
        >
          <div className="talk-fullscreen__header">
            <span id="fullscreen-card-label" className="talk-fullscreen__tag">
              KARTU BICARA
            </span>
            <button
              type="button"
              className="btn btn--secondary talk-fullscreen__close"
              aria-label="Tutup kartu layar penuh"
              onClick={() => setActiveCard(null)}
            >
              <X size={24} aria-hidden="true" />
              <span>Tutup</span>
            </button>
          </div>

          <div className="talk-fullscreen__body">
            <p className="talk-fullscreen__text">{activeCard.text}</p>
          </div>

          <p className="talk-fullscreen__footer">
            Tunjukkan layar ini ke orang di sekitar. Bekerja tanpa internet.
          </p>
        </div>
      ) : null}
    </div>
  );
}
