import { QueryClientProvider } from '@tanstack/react-query';
import { Component, lazy, Suspense, useEffect, type ComponentType, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { queryClient } from './api/queryClient';
import { AdminLayout } from './components/AdminLayout';
import { StoreLayout } from './components/StoreLayout';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

const CHUNK_RELOAD_KEY = 'ashrith_store_chunk_reload_at';

/**
 * Automatically recovers when an already-open tab tries to fetch a stale
 * code-split chunk hash after a new Vercel deployment.
 */
function lazyWithRetry<T extends ComponentType<Record<string, never>>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error) {
      try {
        const lastReload = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? '0');
        const now = Date.now();
        if (!Number.isFinite(lastReload) || now - lastReload > 15_000) {
          sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
          window.location.reload();
          return await new Promise<{ default: T }>(() => {});
        }
      } catch {
        // Ignore storage restrictions and fall back to RouteErrorBoundary
      }
      throw error;
    }
  });
}

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unable to load this page.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-[45vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Page update needed
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="liquid-btn-primary mt-4 rounded-full px-5 py-2 text-sm font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

const HomePage = lazyWithRetry(() => import('./pages/HomePage'));
const ExplorePage = lazyWithRetry(() => import('./pages/ExplorePage'));
const CategoriesPage = lazyWithRetry(() => import('./pages/CategoriesPage'));
const AppDetailPage = lazyWithRetry(() => import('./pages/AppDetailPage'));
const UpdateCenterPage = lazyWithRetry(() => import('./pages/UpdateCenterPage'));
const LibraryPage = lazyWithRetry(() => import('./pages/LibraryPage'));

const AdminLoginPage = lazyWithRetry(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazyWithRetry(() => import('./pages/admin/AdminDashboardPage'));
const AdminAppsPage = lazyWithRetry(() => import('./pages/admin/AdminAppsPage'));
const AdminAppEditorPage = lazyWithRetry(() => import('./pages/admin/AdminAppEditorPage'));
const AdminCategoriesPage = lazyWithRetry(() => import('./pages/admin/AdminCategoriesPage'));
const AdminDeploymentsPage = lazyWithRetry(() => import('./pages/admin/AdminDeploymentsPage'));

function RouteFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-sm text-[var(--text-muted)]">
      Loading...
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <LibraryProvider>
              <BrowserRouter>
                <ScrollToTop />
                <RouteErrorBoundary>
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      {/* Public Marketplace */}
                      <Route element={<StoreLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/explore" element={<ExplorePage />} />
                        <Route path="/categories" element={<CategoriesPage />} />
                        <Route path="/apps/:slug" element={<AppDetailPage />} />
                        <Route path="/updates" element={<UpdateCenterPage />} />
                        <Route path="/library" element={<LibraryPage />} />
                      </Route>

                      {/* Admin Authentication */}
                      <Route path="/admin/login" element={<AdminLoginPage />} />

                      {/* Protected Admin Console */}
                      <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboardPage />} />
                        <Route path="apps" element={<AdminAppsPage />} />
                        <Route path="apps/new" element={<AdminAppEditorPage />} />
                        <Route path="apps/:id" element={<AdminAppEditorPage />} />
                        <Route path="categories" element={<AdminCategoriesPage />} />
                        <Route path="deployments" element={<AdminDeploymentsPage />} />
                      </Route>

                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Suspense>
                </RouteErrorBoundary>
              </BrowserRouter>
            </LibraryProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
