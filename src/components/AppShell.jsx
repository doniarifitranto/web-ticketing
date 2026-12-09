import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import {
  Home,
  Map as MapIcon,
  Ticket,
  LifeBuoy,
  LogOut,
  ClipboardList,
} from 'lucide-react';
import { OfflineBanner } from './OfflineBanner';
import { useAuth } from '../contexts/useAuth';

export function AppShell() {
  const { user, profile, isEo, signOut } = useAuth();
  const location = useLocation();

  const isEoPortal =
    location.pathname.startsWith('/eo') && !location.pathname.startsWith('/eo/masuk');
  const isHelpPage = location.pathname.startsWith('/bantuan');

  if (isEoPortal) {
    return (
      <div className="app-shell">
        <a className="skip-link" href="#main-content">
          Lewati ke konten utama
        </a>

        <header className="eo-header">
          <div className="app-header__inner">
            <div className="eo-header__left">
              <Link to="/eo" className="app-brand app-brand--light">
                <span className="brand-mark brand-mark--light" aria-hidden="true">
                  <ClipboardList size={18} />
                </span>
                <span>TemanEvent</span>
              </Link>
              <span className="eo-pill">PORTAL EO</span>
            </div>

            <nav className="eo-header__nav" aria-label="Navigasi Portal EO">
              <NavLink to="/eo" end className="eo-nav-link">
                Event
              </NavLink>
              <Link to="/eo?tab=draf" className="eo-nav-link">
                Draf Event
              </Link>
              <Link to="/" className="eo-nav-link">
                Lihat Portal Pengunjung
              </Link>
              <button
                type="button"
                className="eo-nav-link eo-nav-button"
                onClick={signOut}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </nav>
          </div>
        </header>

        <OfflineBanner />

        <main id="main-content" className="app-main app-main--eo" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Lewati ke konten utama
      </a>

      <header className="app-header">
        <div className="app-header__inner">
          <Link to="/" className="app-brand">
            <span className="brand-mark" aria-hidden="true">
              <Ticket size={18} />
            </span>
            <span>TemanEvent</span>
          </Link>

          <nav className="desktop-nav" aria-label="Navigasi utama desktop">
            <NavLink to="/" end className="desktop-nav__link">
              Beranda
            </NavLink>
            <NavLink to="/tiket-saya" className="desktop-nav__link">
              Tiket Saya
            </NavLink>
            <NavLink to="/bantuan" className="desktop-nav__link">
              Bantuan
            </NavLink>
            <NavLink to="/kartu-bicara" className="desktop-nav__link">
              Kartu Bicara
            </NavLink>
          </nav>

          <div className="app-header__actions">
            {user ? (
              <>
                {isEo ? (
                  <Link to="/eo" className="btn btn--soft btn--compact">
                    Portal EO
                  </Link>
                ) : (
                  <Link to="/masuk" className="header-text-link">
                    {profile?.full_name || 'Akun'}
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn--secondary btn--compact"
                  onClick={signOut}
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link to="/masuk" className="header-text-link">
                  Masuk
                </Link>
                <Link
                  to="/masuk?mode=register"
                  className="btn btn--primary btn--compact desktop-only-btn"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <OfflineBanner />

      <main id="main-content" className="app-main" tabIndex={-1}>
        <Outlet />
      </main>

      {!isHelpPage ? (
        <Link
          to="/bantuan"
          className="help-fab"
          aria-label="Bantuan tanpa suara"
        >
          <span className="help-fab__box" aria-hidden="true">
            <LifeBuoy size={28} />
          </span>
          <span className="help-fab__label">Bantuan</span>
        </Link>
      ) : null}

      <footer className="app-footer">
        <div className="app-footer__inner">
          <div className="app-footer__top">
            <Link to="/" className="app-brand">
              <span className="brand-mark" aria-hidden="true">
                <Ticket size={18} />
              </span>
              <span>TemanEvent</span>
            </Link>

            <nav className="app-footer__links" aria-label="Tautan footer">
              <Link to="/">Tentang</Link>
              <Link to="/pengaturan">Aksesibilitas</Link>
              <Link to="/bantuan">Bantuan</Link>
              <Link to={isEo ? '/eo' : '/eo/masuk'}>Portal EO</Link>
            </nav>
          </div>
          <p className="app-footer__desc">
            Peta, bantuan, dan kartu bicara bisa dipakai tanpa akun. Denah, QR tiket, dan
            kartu bicara tetap berfungsi saat offline.
          </p>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label="Navigasi utama ponsel">
        <ul className="bottom-nav__list">
          <li>
            <NavLink to="/" end className="bottom-nav__link">
              <span className="bottom-nav__icon-wrap">
                <Home size={20} aria-hidden="true" />
              </span>
              <span>Beranda</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/peta" className="bottom-nav__link">
              <span className="bottom-nav__icon-wrap">
                <MapIcon size={20} aria-hidden="true" />
              </span>
              <span>Peta</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/tiket-saya" className="bottom-nav__link">
              <span className="bottom-nav__icon-wrap">
                <Ticket size={20} aria-hidden="true" />
              </span>
              <span>Tiket</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/bantuan" className="bottom-nav__link">
              <span className="bottom-nav__icon-wrap">
                <LifeBuoy size={20} aria-hidden="true" />
              </span>
              <span>Bantuan</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
