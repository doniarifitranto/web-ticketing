import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, LogIn, ShieldCheck, Home } from 'lucide-react';
import { useAuth } from '../contexts/useAuth';

export function EoLoginPage() {
  const { user, profile, loading, signInEo, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fromLocation = location.state?.from;
  const redirectTarget = fromLocation?.pathname?.startsWith('/eo')
    ? `${fromLocation.pathname}${fromLocation.search || ''}`
    : '/eo';

  if (!loading && user && profile?.role === 'eo') {
    return <Navigate to="/eo" replace />;
  }

  if (!loading && user && profile && profile.role !== 'eo') {
    return (
      <section className="card auth-card" aria-labelledby="eo-forbidden-title">
        <div className="alert alert--error" role="alert">
          <AlertTriangle size={20} aria-hidden="true" />
          <div>
            <h1 id="eo-forbidden-title" className="alert__title">
              Tidak berhak masuk sebagai Penyelenggara (EO)
            </h1>
            <p className="alert__body">
              Kamu sedang masuk sebagai pengunjung ({profile.full_name}). Portal EO hanya
              untuk akun khusus penyelenggara.
            </p>
          </div>
        </div>
        <div className="action-row">
          <Link to="/" className="btn btn--primary">
            <Home size={18} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <button type="button" className="btn btn--secondary" onClick={signOut}>
            Keluar dari akun pengunjung
          </button>
        </div>
      </section>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Email tidak valid. Contoh: panitia@email.com');
      return;
    }
    if (!password) {
      setErrorMessage('Kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signInEo(cleanEmail, password);
      if (res.error) {
        setErrorMessage(res.error);
        return;
      }
      navigate(redirectTarget, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card auth-card" aria-labelledby="eo-login-title">
      <div className="badge badge--info">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>Portal Khusus Penyelenggara</span>
      </div>
      <h1 id="eo-login-title">Masuk Penyelenggara (EO)</h1>
      <p className="auth-subtitle">
        Gunakan akun khusus penyelenggara yang diberikan oleh tim. Tidak ada pendaftaran EO
        melalui aplikasi.
      </p>

      {errorMessage ? (
        <div className="alert alert--error" role="alert">
          <AlertTriangle size={20} aria-hidden="true" />
          <div>
            <p className="alert__title">Gagal masuk EO</p>
            <p className="alert__body">{errorMessage}</p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <div className="form-field">
          <label htmlFor="eo-email" className="form-label">
            Email penyelenggara
          </label>
          <input
            id="eo-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <span className="form-hint">Format: panitia@email.com</span>
        </div>

        <div className="form-field">
          <label htmlFor="eo-password" className="form-label">
            Kata sandi
          </label>
          <input
            id="eo-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          <LogIn size={18} aria-hidden="true" />
          <span>{submitting ? 'Memeriksa akun EO…' : 'Masuk ke Portal EO'}</span>
        </button>
      </form>
    </section>
  );
}
