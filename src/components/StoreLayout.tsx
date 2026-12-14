import {
  Bookmark,
  Compass,
  Home,
  Moon,
  RefreshCw,
  Search,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { useTheme } from '../context/ThemeContext';
import { ConstellationBackground } from './ConstellationBackground';

const APP_NAME = (import.meta.env.VITE_APP_NAME as string | undefined) ?? 'Ashrith_Store';

export function StoreLayout() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const { items: savedItems } = useLibrary();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setMobileSearchOpen(false);
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-sm font-medium transition-all duration-200 lg:px-3.5 ${
      isActive
        ? 'bg-cyan-500/15 text-cyan-800 ring-1 ring-cyan-500/35 dark:bg-white/12 dark:text-white dark:ring-white/20'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
    }`;

  const mobileTabClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-[11px] font-semibold transition-all ${
      isActive
        ? 'bg-cyan-500/15 text-cyan-700 ring-1 ring-cyan-500/30 dark:bg-white/12 dark:text-white dark:ring-white/20'
        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <div className="liquid-canvas flex min-h-screen flex-col text-[var(--text-primary)]">
      <ConstellationBackground />

      {/* Top Editorial Motion Floating Navigation */}
      <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-6 sm:pt-3">
        <div className="glass-panel-strong mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-2 rounded-full px-3 shadow-lg shadow-black/15 dark:shadow-black/50 sm:gap-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3 lg:gap-5">
            <Link to="/" className="group flex shrink-0 items-center gap-2 focus-visible:rounded-lg sm:gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-indigo-600 to-fuchsia-600 shadow-md shadow-indigo-500/30 transition-transform group-hover:scale-105 sm:h-9 sm:w-9">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 36 36"
                  fill="none"
                  className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
                  aria-hidden="true"
                >
                  <path
                    d="M18 7L27 27H22.4L20.5 22.5H15.5L13.6 27H9L18 7ZM16.8 18.8H19.2L18 15.6L16.8 18.8Z"
                    fill="#FFFFFF"
                  />
                </svg>
              </div>
              <span className="whitespace-nowrap bg-gradient-to-r from-slate-900 via-indigo-900 to-cyan-800 bg-clip-text text-[15px] font-bold tracking-tight text-transparent dark:from-white dark:via-cyan-200 dark:to-indigo-200 sm:text-base">
                {APP_NAME}
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden shrink-0 items-center gap-0.5 rounded-full bg-[var(--bg-subtle)] p-1 md:flex lg:gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/explore" className={navLinkClass}>
                Apps
              </NavLink>
              <NavLink to="/categories" className={navLinkClass}>
                Categories
              </NavLink>
              <NavLink to="/updates" className={navLinkClass}>
                Updates
              </NavLink>
              <NavLink to="/library" className={navLinkClass}>
                Library{savedItems.length > 0 ? ` (${savedItems.length})` : ''}
              </NavLink>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Desktop Search */}
            <form onSubmit={handleSearchSubmit} className="relative hidden lg:block">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search apps..."
                aria-label="Search applications"
                className="glass-input h-9 w-44 rounded-full pl-9 pr-3.5 text-sm placeholder:text-[var(--text-muted)] xl:w-60"
              />
            </form>

            {/* Compact / Tablet Search Button */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
              className="liquid-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-full lg:hidden"
            >
              {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              className="liquid-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-secondary)]"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Discreet Admin Link */}
            <Link
              to={isAuthenticated ? '/admin' : '/admin/login'}
              title={isAuthenticated ? 'Admin Dashboard' : 'Admin Sign In'}
              aria-label={isAuthenticated ? 'Admin Dashboard' : 'Admin Sign In'}
              className="liquid-btn-secondary inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[var(--text-secondary)]"
            >
              <Shield className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300" aria-hidden="true" />
              <span className="hidden lg:inline">{isAuthenticated ? 'Console' : 'Admin'}</span>
            </Link>
          </div>
        </div>

        {/* Mobile & Tablet Expandable Search */}
        {mobileSearchOpen && (
          <div className="glass-panel-strong mx-auto mt-2 max-w-[1680px] rounded-2xl px-3.5 py-2.5 shadow-lg lg:hidden">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="search"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search apps and tools..."
                aria-label="Search applications"
                className="glass-input h-9 flex-1 rounded-full px-3.5 text-sm"
              />
              <button
                type="submit"
                className="liquid-btn-primary rounded-full px-4 text-sm font-semibold"
              >
                Go
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="relative z-10 mx-auto w-full max-w-[1680px] flex-1 px-3.5 py-5 pb-28 sm:px-6 sm:py-8 md:pb-12 lg:px-8">
        <Outlet />
      </main>

      {/* Desktop Footer */}
      <footer className="glass-panel relative z-10 hidden rounded-none border-x-0 border-b-0 md:block">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between px-4 py-5 text-xs text-[var(--text-muted)] sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--text-primary)]">{APP_NAME}</span>
            <span>·</span>
            <span>Personal Application Marketplace</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/explore" className="hover:text-[var(--text-primary)]">
              Explore Apps
            </Link>
            <Link to="/categories" className="hover:text-[var(--text-primary)]">
              Categories
            </Link>
            <Link to="/updates" className="hover:text-[var(--text-primary)]">
              Update Center
            </Link>
            <Link to="/library" className="hover:text-[var(--text-primary)]">
              My Library
            </Link>
            <Link to={isAuthenticated ? '/admin' : '/admin/login'} className="hover:text-[var(--text-primary)]">
              Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Pill Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        className="glass-panel-strong fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center gap-1 rounded-full p-1.5 shadow-2xl shadow-black/25 dark:shadow-black/65 md:hidden"
      >
        <NavLink to="/" end className={mobileTabClass}>
          <Home className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/explore" className={mobileTabClass}>
          <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/updates" className={mobileTabClass}>
          <RefreshCw className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Updates</span>
        </NavLink>
        <NavLink to="/library" className={mobileTabClass}>
          <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Library</span>
        </NavLink>
      </nav>
    </div>
  );
}
