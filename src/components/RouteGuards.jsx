import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';
import { useAuth } from '../contexts/useAuth';

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memeriksa status masuk…</p>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/masuk" state={{ from: location }} replace />;
  }

  return children;
}

export function RequireEo({ children }) {
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memeriksa akses penyelenggara…</p>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/eo/masuk" state={{ from: location }} replace />;
  }

  if (profile && profile.role !== 'eo') {
    return (
      <section className="card" aria-labelledby="forbidden-title">
        <div className="alert alert--error" role="alert">
          <ShieldAlert size={24} aria-hidden="true" />
          <div>
            <h1 id="forbidden-title" className="alert__title">
              Tidak berhak mengakses Portal Penyelenggara (EO)
            </h1>
            <p>
              Akun kamu terdaftar sebagai <strong>pengunjung</strong>. Portal EO hanya dapat
              dibuka oleh akun khusus penyelenggara.
            </p>
          </div>
        </div>
        <div className="action-row">
          <Link to="/" className="btn btn--primary">
            <Home size={18} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <button type="button" className="btn btn--secondary" onClick={signOut}>
            Keluar dari akun ini
          </button>
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="card" role="status" aria-live="polite">
        <p>Memuat profil penyelenggara…</p>
      </section>
    );
  }

  return children;
}
