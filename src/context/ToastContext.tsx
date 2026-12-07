import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
}

interface ToastContextValue {
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (variant: ToastVariant, title: string, message?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, variant, title, message }]);
      window.setTimeout(() => {
        dismiss(id);
      }, variant === 'error' ? 6000 : 4000);
    },
    [dismiss]
  );

  const success = useCallback(
    (title: string, message?: string) => push('success', title, message),
    [push]
  );
  const error = useCallback(
    (title: string, message?: string) => push('error', title, message),
    [push]
  );
  const info = useCallback(
    (title: string, message?: string) => push('info', title, message),
    [push]
  );

  return (
    <ToastContext.Provider value={{ success, error, info, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 top-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-xl backdrop-blur-2xl transition-all duration-200 animate-toast-in ${
              toast.variant === 'success'
                ? 'border-emerald-400/40 bg-emerald-50/85 text-emerald-950 dark:border-emerald-400/30 dark:bg-emerald-950/75 dark:text-emerald-100'
                : toast.variant === 'error'
                  ? 'border-rose-400/45 bg-rose-50/85 text-rose-950 dark:border-rose-400/35 dark:bg-rose-950/75 dark:text-rose-100'
                  : 'border-cyan-400/40 bg-white/85 text-slate-900 dark:border-cyan-400/30 dark:bg-slate-900/80 dark:text-slate-100'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {toast.variant === 'success' && (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              )}
              {toast.variant === 'error' && (
                <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              )}
              {toast.variant === 'info' && (
                <Info className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed opacity-85">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
