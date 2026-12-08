import { Construction } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

export function PlaceholderPage({ title, description, taskId }) {
  return (
    <section className="card" aria-labelledby="page-title">
      <h1 id="page-title" style={{ marginTop: 0 }}>
        {title}
      </h1>
      <p>{description}</p>
      <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)' }}>
        <Construction size={18} aria-hidden="true" />
        <span>Halaman ini disiapkan pada tugas {taskId}.</span>
      </p>
      {!isSupabaseConfigured && (
        <p
          role="note"
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            color: 'var(--color-warning-text)',
            border: '1px solid var(--color-warning-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem',
          }}
        >
          Konfigurasi Supabase belum diisi di file <code>.env</code>. Salin <code>.env.example</code> ke <code>.env</code> saat menghubungkan backend.
        </p>
      )}
    </section>
  );
}
