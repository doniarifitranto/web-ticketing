import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, LogIn, LogOut, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/useAuth';

export function VisitorAuthPage() {
  const { user, profile, signInVisitor, signUpVisitor, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );

  useEffect(() => {
    const requested = searchParams.get('mode') === 'register' ? 'register' : 'login';
    setMode(requested);
    setErrorMessage('');
    setInfoMessage('');
  }, [searchParams]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const fromLocation = location.state?.from;
  const redirectTarget = fromLocation
    ? `${fromLocation.pathname || '/'}${fromLocation.search || ''}`
    : '/tiket-saya';

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrorMessage('');
    setInfoMessage('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Email tidak valid. Contoh: nama@email.com');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Kata sandi minimal 6 karakter.');
      return;
    }

    if (mode === 'register' && fullName.trim().length < 2) {
      setErrorMessage('Nama lengkap wajib diisi minimal 2 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await signInVisitor(cleanEmail, password);
        if (res.error) {
          setErrorMessage(res.error);
          return;
        }
        navigate(redirectTarget, { replace: true, state: fromLocation?.state });
      } else {
        const res = await signUpVisitor({
          fullName,
          email: cleanEmail,
          password,
        });
        if (res.error) {
          setErrorMessage(res.error);
          return;
        }
        if (res.needsConfirmation) {
          setInfoMessage(
            'Pendaftaran berhasil. Periksa email kamu untuk konfirmasi akun sebelum masuk.'
          );
          setMode('login');
          return;
        }
        navigate(redirectTarget, { replace: true, state: fromLocation?.state });
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (user) {
    return (
      <section className="card auth-card" aria-labelledby="visitor-account-title">
        <h1 id="visitor-account-title">Akun Pengunjung</h1>
        <p>
          Kamu masuk sebagai <strong>{profile?.full_name || user.email}</strong> (
          {profile?.role === 'eo' ? 'Penyelenggara / EO' : 'Pengunjung'}).
        </p>
        <div className="action-row">
          <Link to="/tiket-saya" className="btn btn--primary">
            Buka Tiket Saya
          </Link>
          <button type="button" className="btn btn--secondary" onClick={signOut}>
            <LogOut size={18} aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card auth-card" aria-labelledby="visitor-auth-title">
      <h1 id="visitor-auth-title">
        {mode === 'login' ? 'Masuk Pengunjung' : 'Daftar Akun Pengunjung'}
      </h1>
      <p className="auth-subtitle">
        Masuk hanya diperlukan untuk memesan tiket dan membuka Tiket Saya. Peta, jadwal,
        kartu bicara, dan bantuan tetap bisa dipakai tanpa akun.
      </p>

      <div className="auth-tabs" role="tablist" aria-label="Pilih mode akun pengunjung">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className="auth-tab"
          onClick={() => switchMode('login')}
        >
          <LogIn size={18} aria-hidden="true" />
          <span>Masuk</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className="auth-tab"
          onClick={() => switchMode('register')}
        >
          <UserPlus size={18} aria-hidden="true" />
          <span>Daftar</span>
        </button>
      </div>

      {errorMessage ? (
        <div className="alert alert--error" role="alert">
          <AlertTriangle size={20} aria-hidden="true" />
          <div>
            <p className="alert__title">Tidak dapat melanjutkan</p>
            <p className="alert__body">{errorMessage}</p>
          </div>
        </div>
      ) : null}

      {infoMessage ? (
        <div className="alert alert--success" role="status">
          <CheckCircle2 size={20} aria-hidden="true" />
          <div>
            <p className="alert__title">Berhasil</p>
            <p className="alert__body">{infoMessage}</p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        {mode === 'register' ? (
          <div className="form-field">
            <label htmlFor="visitor-full-name" className="form-label">
              Nama lengkap
            </label>
            <input
              id="visitor-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <span className="form-hint">Contoh: Sari Dewi</span>
          </div>
        ) : null}

        <div className="form-field">
          <label htmlFor="visitor-email" className="form-label">
            Email
          </label>
          <input
            id="visitor-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <span className="form-hint">Format: nama@email.com</span>
        </div>

        <div className="form-field">
          <label htmlFor="visitor-password" className="form-label">
            Kata sandi
          </label>
          <input
            id="visitor-password"
            name="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className="form-hint">Minimal 6 karakter</span>
        </div>

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {mode === 'login' ? (
            <>
              <LogIn size={18} aria-hidden="true" />
              <span>{submitting ? 'Memproses masuk…' : 'Masuk'}</span>
            </>
          ) : (
            <>
              <UserPlus size={18} aria-hidden="true" />
              <span>{submitting ? 'Mendaftarkan akun…' : 'Daftar sebagai Pengunjung'}</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
