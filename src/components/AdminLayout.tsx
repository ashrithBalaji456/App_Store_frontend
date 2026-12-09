import {
  Activity,
  AppWindow,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { ConstellationBackground } from './ConstellationBackground';

export function AdminLayout() {
  const { admin, isAuthenticated, isLoading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="liquid-canvas flex min-h-screen items-center justify-center text-sm text-[var(--text-muted)]">
        Verifying administrator session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out', 'Your administrator session has ended.');
    navigate('/admin/login', { replace: true });
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
      isActive
        ? 'bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-fuchsia-500/15 text-cyan-800 ring-1 ring-cyan-500/35 dark:text-cyan-200 dark:ring-cyan-400/30'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <div className="liquid-canvas flex min-h-screen flex-col text-[var(--text-primary)]">
      <ConstellationBackground />
      <header className="glass-panel-strong sticky top-0 z-40 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/admin" className="flex items-center gap-2 text-base font-bold tracking-tight">
              <span className="bg-gradient-to-r from-cyan-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent dark:from-cyan-300 dark:via-indigo-300 dark:to-fuchsia-300">
                Ashrith_Store
              </span>
              <span className="font-normal text-[var(--text-muted)]">/ Admin</span>
            </Link>
            <nav aria-label="Admin navigation" className="hidden items-center gap-1 md:flex">
              <NavLink to="/admin" end className={navClass}>
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Overview
              </NavLink>
              <NavLink to="/admin/apps" className={navClass}>
                <AppWindow className="h-4 w-4" aria-hidden="true" />
                Applications
              </NavLink>
              <NavLink to="/admin/categories" className={navClass}>
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                Categories
              </NavLink>
              <NavLink to="/admin/deployments" className={navClass}>
                <Activity className="h-4 w-4" aria-hidden="true" />
                Deployments & Webhooks
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-[var(--text-muted)] lg:inline">
              {admin?.email}
            </span>
            <Link
              to="/"
              className="liquid-btn-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
            >
              Storefront
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="liquid-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)]"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="liquid-btn-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold hover:border-rose-400/50 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile Admin Nav */}
        <nav
          aria-label="Mobile admin navigation"
          className="flex gap-1 overflow-x-auto border-t border-[var(--border-hairline)] px-4 py-2 md:hidden"
        >
          <NavLink to="/admin" end className={navClass}>
            Overview
          </NavLink>
          <NavLink to="/admin/apps" className={navClass}>
            Apps
          </NavLink>
          <NavLink to="/admin/categories" className={navClass}>
            Categories
          </NavLink>
          <NavLink to="/admin/deployments" className={navClass}>
            Deployments
          </NavLink>
        </nav>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1680px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
