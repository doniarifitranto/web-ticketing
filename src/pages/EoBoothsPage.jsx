import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/useAuth';
import { Alert } from '../components/ui/Alert';

export function EoBoothsPage() {
  const { eventId } = useParams();
  const { user } = useAuth();

  const [eventTitle, setEventTitle] = useState('');
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [editingId, setEditingId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadBooths = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    setErrorMessage('');

    const { data: ev, error: evErr } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', eventId)
      .eq('owner_id', user.id)
      .single();

    if (evErr || !ev) {
      setErrorMessage('Event tidak ditemukan atau Anda tidak memiliki akses.');
      setLoading(false);
      return;
    }

    setEventTitle(ev.title);

    const { data: rows, error: boothErr } = await supabase
      .from('booths')
      .select('id, name, description')
      .eq('event_id', eventId)
      .order('name', { ascending: true });

    if (boothErr) {
      setErrorMessage(`Gagal memuat daftar booth: ${boothErr.message}`);
    } else {
      setBooths(rows || []);
    }
    setLoading(false);
  }, [eventId, user]);

  useEffect(() => {
    loadBooths();
  }, [loadBooths]);

  function resetForm() {
    setEditingId('');
    setName('');
    setDescription('');
    setNameError('');
  }

  function startEdit(booth) {
    setEditingId(booth.id);
    setName(booth.name);
    setDescription(booth.description || '');
    setNameError('');
    setSuccessMessage('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setNameError('');
    setErrorMessage('');
    setSuccessMessage('');

    if (!name.trim()) {
      setNameError('Nama booth wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const { error } = await supabase
          .from('booths')
          .update({ name: name.trim(), description: description.trim() })
          .eq('id', editingId)
          .eq('event_id', eventId);

        if (error) {
          setErrorMessage(`Gagal mengubah booth: ${error.message}`);
          return;
        }
        setSuccessMessage(`Booth "${name.trim()}" berhasil diperbarui.`);
      } else {
        const { error } = await supabase.from('booths').insert({
          event_id: eventId,
          name: name.trim(),
          description: description.trim(),
        });

        if (error) {
          setErrorMessage(`Gagal menambah booth: ${error.message}`);
          return;
        }
        setSuccessMessage(`Booth "${name.trim()}" berhasil ditambahkan.`);
      }

      resetForm();
      await loadBooths();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(booth) {
    if (!supabase) return;
    const confirmed = window.confirm(`Hapus booth "${booth.name}"?`);
    if (!confirmed) return;

    setErrorMessage('');
    setSuccessMessage('');

    const { error } = await supabase
      .from('booths')
      .delete()
      .eq('id', booth.id)
      .eq('event_id', eventId);

    if (error) {
      setErrorMessage(`Gagal menghapus booth: ${error.message}`);
      return;
    }

    setSuccessMessage(`Booth "${booth.name}" berhasil dihapus.`);
    if (editingId === booth.id) resetForm();
    await loadBooths();
  }

  return (
    <div className="eo-page">
      <div className="section-header">
        <div>
          <Link to="/eo" className="btn btn--ghost">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Kembali ke Dasbor EO</span>
          </Link>
          <h1>Kelola Booth{eventTitle ? ` — ${eventTitle}` : ''}</h1>
        </div>
        <Link to={`/eo/event/${eventId}`} className="btn btn--secondary">
          <span>Edit Detail Event</span>
        </Link>
      </div>

      {errorMessage ? (
        <Alert variant="error" title="Terjadi kendala">
          {errorMessage}
        </Alert>
      ) : null}

      {successMessage ? (
        <Alert variant="success" title="Berhasil">
          {successMessage}
        </Alert>
      ) : null}

      <section className="card" aria-labelledby="booth-form-title">
        <h2 id="booth-form-title">
          {editingId ? 'Ubah Data Booth' : 'Tambah Booth Baru'}
        </h2>
        <form onSubmit={handleSubmit} noValidate className="auth-form">
          <div className="form-field">
            <label htmlFor="booth-name" className="form-label">
              Nama booth *
            </label>
            <input
              id="booth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {nameError ? (
              <span className="field-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{nameError}</span>
              </span>
            ) : null}
          </div>

          <div className="form-field">
            <label htmlFor="booth-desc" className="form-label">
              Deskripsi booth
            </label>
            <textarea
              id="booth-desc"
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="action-row">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {editingId ? (
                <>
                  <Save size={18} aria-hidden="true" />
                  <span>{saving ? 'Menyimpan…' : 'Simpan Perubahan'}</span>
                </>
              ) : (
                <>
                  <Plus size={18} aria-hidden="true" />
                  <span>{saving ? 'Menambahkan…' : 'Tambah Booth'}</span>
                </>
              )}
            </button>
            {editingId ? (
              <button type="button" className="btn btn--secondary" onClick={resetForm}>
                <X size={18} aria-hidden="true" />
                <span>Batal Ubah</span>
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section aria-labelledby="booth-list-title">
        <h2 id="booth-list-title">Daftar Booth ({booths.length})</h2>
        {loading ? (
          <div className="card" role="status" aria-live="polite">
            <p>Memuat daftar booth…</p>
          </div>
        ) : booths.length === 0 ? (
          <div className="card">
            <p>Belum ada booth untuk event ini.</p>
          </div>
        ) : (
          <div className="sublist-stack">
            {booths.map((b) => (
              <article key={b.id} className="card eo-event-card">
                <div className="eo-event-card__top">
                  <div>
                    <h3 className="eo-event-card__title">{b.name}</h3>
                    {b.description ? <p>{b.description}</p> : null}
                  </div>
                  <div className="action-row" style={{ marginTop: 0 }}>
                    <button
                      type="button"
                      className="btn btn--soft"
                      onClick={() => startEdit(b)}
                    >
                      <Pencil size={16} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger"
                      onClick={() => handleDelete(b)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
