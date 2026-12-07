import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { StoreLayout } from './components/StoreLayout';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

const HomePage = lazy(() => import('./pages/HomePage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const AppDetailPage = lazy(() => import('./pages/AppDetailPage'));
const UpdateCenterPage = lazy(() => import('./pages/UpdateCenterPage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminAppsPage = lazy(() => import('./pages/admin/AdminAppsPage'));
const AdminAppEditorPage = lazy(() => import('./pages/admin/AdminAppEditorPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminDeploymentsPage = lazy(() => import('./pages/admin/AdminDeploymentsPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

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
              </BrowserRouter>
            </LibraryProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
