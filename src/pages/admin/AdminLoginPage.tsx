import { ArrowLeft, Lock } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success('Signed in', 'Welcome to the Ashrith_Store Admin Console.');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg = (err as Error).message || 'Authentication failed.';
      setError(msg);
      toast.error('Sign in failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="liquid-canvas flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <SeoHead
        title="Admin Sign In"
        description="Administrator sign in for Ashrith_Store."
        path="/admin/login"
      />

      <div className="w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Ashrith_Store
        </Link>

        <div className="glass-panel-strong rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-cyan-500/25 to-indigo-500/30 p-3 text-cyan-700 dark:text-cyan-300">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">Admin Console</h1>
              <p className="text-xs text-[var(--text-muted)]">Sign in to manage Ashrith_Store</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-300/60 bg-rose-50/80 px-3.5 py-2.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ashrithlabs.local"
                className="glass-input mt-1.5 h-10 w-full rounded-xl px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input mt-1.5 h-10 w-full rounded-xl px-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="liquid-btn-primary mt-2 h-10 w-full rounded-xl text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
