import { NavLink, Link, Outlet } from 'react-router-dom';
import {
  Home,
  MessageSquareText,
  Ticket,
  LifeBuoy,
  SlidersHorizontal,
  LogIn,
  CalendarDays,
} from 'lucide-react';
import { OfflineBanner } from './OfflineBanner';

export function AppShell() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Lewati ke konten utama
      </a>

      <header className="app-header">
        <div className="app-header__inner">
          <Link to="/" className="app-brand">
            <CalendarDays size={24} aria-hidden="true" />
            <span>TemanEvent</span>
          </Link>

          <div className="app-header__actions">
            <Link to="/pengaturan" className="header-link">
              <SlidersHorizontal size={18} aria-hidden="true" />
              <span>Tampilan</span>
            </Link>
            <Link to="/masuk" className="header-link">
              <LogIn size={18} aria-hidden="true" />
              <span>Masuk</span>
            </Link>
          </div>
        </div>
      </header>

      <OfflineBanner />

      <main id="main-content" className="app-main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="app-footer">
        <div className="app-footer__inner">
          <span>TemanEvent — Tiket Event Ramah Difabel</span>
          <Link to="/eo/masuk" className="btn btn--secondary">
            Portal Penyelenggara (EO)
          </Link>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label="Navigasi utama">
        <ul className="bottom-nav__list">
          <li>
            <NavLink to="/" end className="bottom-nav__link">
              <Home size={20} aria-hidden="true" />
              <span>Beranda</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/kartu-bicara" className="bottom-nav__link">
              <MessageSquareText size={20} aria-hidden="true" />
              <span>Kartu Bicara</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/tiket-saya" className="bottom-nav__link">
              <Ticket size={20} aria-hidden="true" />
              <span>Tiket Saya</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/bantuan" className="bottom-nav__link">
              <LifeBuoy size={20} aria-hidden="true" />
              <span>Bantuan</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
