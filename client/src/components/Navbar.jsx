import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200'
      : 'text-gray-600 hover:bg-blush-100 hover:text-wine-800 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-blush-200'
  }`;

const menuItemClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-blush-100 text-wine-800 dark:bg-wine-950 dark:text-blush-200'
      : 'text-gray-700 hover:bg-blush-50 hover:text-wine-800 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-blush-200'
  }`;

const SunIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
);

const icons = {
  profile: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" />
      <path strokeLinecap="round" d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  ),
  saved: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h12v17l-6-4-6 4V4Z" />
    </svg>
  ),
  analytics: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path strokeLinecap="round" d="M5 20V10M12 20V4M19 20v-7" />
    </svg>
  ),
  admin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 5 6v5c0 4.4 3 8.3 7 10 4-1.7 7-5.6 7-10V6l-7-3Z" />
    </svg>
  ),
  logout: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />
    </svg>
  ),
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Close menus whenever the route changes.
  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // Close the account dropdown on outside click / Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointer = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const close = () => {
    setOpen(false);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    close();
    logout();
    navigate('/');
  };

  const avatar = (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush-200 text-xs font-bold text-wine-800 dark:bg-wine-900 dark:text-blush-200">
      {user?.avatar ? (
        <img src={user.avatar} alt="" className="h-full w-full object-cover" />
      ) : (
        (user?.fullName || user?.name || 'U').charAt(0).toUpperCase()
      )}
    </span>
  );

  const themeButton = (
    <button
      type="button"
      onClick={() => setDark((d) => !d)}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-blush-100 hover:text-wine-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-blush-200"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );

  const langSelect = (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value)}
      aria-label="Language"
      className="rounded-lg border border-gray-200 bg-white/70 px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-gray-600 focus:outline-none focus:ring-2 focus:ring-wine-500/30 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
    >
      <option value="en">EN</option>
      <option value="es">ES</option>
      <option value="hi">HI</option>
    </select>
  );

  const isAdmin = user?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-ivory/85 backdrop-blur-xl dark:border-gray-800/80 dark:bg-gray-950/85">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 lg:gap-6">
          <Link to="/" onClick={close} className="group flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-wine-700 to-wine-900 font-display text-lg font-bold text-blush-200 shadow-wine transition-transform duration-300 group-hover:-rotate-3">
              M
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-charcoal dark:text-ivory">
              ML Blogs
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>{t('home')}</NavLink>
            <NavLink to="/playground" className={navLinkClass}>{t('playground')}</NavLink>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 md:flex">
          {themeButton}
          {langSelect}
          {user ? (
            <>
              <Link to="/create" className="btn-primary ml-1 !px-4 !py-2">
                {t('write')}
              </Link>

              <div className="relative ml-1" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1 pl-1 pr-2.5 text-sm font-medium text-charcoal transition-colors hover:border-blush-300 hover:text-wine-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:border-wine-700 dark:hover:text-blush-200"
                >
                  {avatar}
                  <span className="max-w-[7rem] truncate">{user.fullName || user.name || user.username}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`h-3.5 w-3.5 text-gray-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="card animate-fade-in absolute right-0 mt-2 w-56 rounded-2xl p-1.5 shadow-lift"
                  >
                    <div className="border-b border-gray-100 px-3 pb-2.5 pt-2 dark:border-gray-800">
                      <div className="truncate text-sm font-semibold text-charcoal dark:text-ivory">
                        {user.fullName || user.name}
                      </div>
                      <div className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {user.username ? `@${user.username}` : user.email}
                      </div>
                    </div>
                    <div className="pt-1.5">
                      <NavLink to="/profile" role="menuitem" className={menuItemClass}>{icons.profile} {t('profile')}</NavLink>
                      <NavLink to="/saved" role="menuitem" className={menuItemClass}>{icons.saved} {t('saved')}</NavLink>
                      <NavLink to="/analytics" role="menuitem" className={menuItemClass}>{icons.analytics} {t('analytics')}</NavLink>
                      {isAdmin && (
                        <NavLink to="/admin" role="menuitem" className={menuItemClass}>{icons.admin} Admin</NavLink>
                      )}
                    </div>
                    <div className="mt-1.5 border-t border-gray-100 pt-1.5 dark:border-gray-800">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/30"
                      >
                        {icons.logout} {t('logout')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost ml-1">Login</Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">Sign up</Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white/70 text-gray-700 transition-colors hover:border-blush-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
              <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>

      {open && (
        <div className="animate-fade-in border-t border-gray-200/70 bg-ivory/95 px-4 pb-5 pt-3 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/95 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass}>{t('home')}</NavLink>
            <NavLink to="/playground" className={navLinkClass}>{t('playground')}</NavLink>
            {user ? (
              <>
                <div className="mt-2 flex items-center gap-2.5 rounded-2xl border border-gray-200/80 bg-white px-3 py-2.5 dark:border-gray-800 dark:bg-gray-900">
                  {avatar}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-charcoal dark:text-ivory">{user.fullName || user.name}</div>
                    <div className="truncate text-xs text-gray-500 dark:text-gray-400">{user.username ? `@${user.username}` : user.email}</div>
                  </div>
                </div>
                <NavLink to="/create" className={navLinkClass}>{t('write')}</NavLink>
                <NavLink to="/saved" className={navLinkClass}>{t('saved')}</NavLink>
                <NavLink to="/analytics" className={navLinkClass}>{t('analytics')}</NavLink>
                <NavLink to="/profile" className={navLinkClass}>{t('profile')}</NavLink>
                {isAdmin && <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/30"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={close} className="btn-outline w-full">Login</Link>
                <Link to="/register" onClick={close} className="btn-primary w-full">Sign up</Link>
              </div>
            )}
            <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-800">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Appearance</span>
              <div className="flex items-center gap-2">
                {themeButton}
                {langSelect}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
