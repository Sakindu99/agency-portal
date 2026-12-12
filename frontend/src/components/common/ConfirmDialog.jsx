import { useEffect } from 'react';
import { AlertTriangle, ArrowRightCircle, HelpCircle, Trash2, X } from 'lucide-react';

const VARIANTS = {
  danger: {
    icon: Trash2,
    iconBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    confirmBtn:
      'inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose-500 active:scale-[0.98] disabled:opacity-60',
  },
  primary: {
    icon: ArrowRightCircle,
    iconBg: 'bg-brand-500/15 text-brand-600 dark:text-brand-400',
    confirmBtn: 'btn-primary',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    confirmBtn:
      'inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-amber-500 active:scale-[0.98] disabled:opacity-60',
  },
};

export default function ConfirmDialog({
  open,
  title = 'Confirm Action',
  message = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !loading) onCancel?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const style = VARIANTS[variant] || {
    icon: HelpCircle,
    iconBg: 'bg-brand-500/15 text-brand-600 dark:text-brand-400',
    confirmBtn: 'btn-primary',
  };
  const Icon = style.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => !loading && onCancel?.()}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-surface-darkCard"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 pb-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
              {message && (
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {message}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 bg-slate-50/70 px-6 py-4 dark:border-white/10 dark:bg-surface-dark/50">
          <button type="button" disabled={loading} onClick={onCancel} className="btn-secondary">
            {cancelLabel}
          </button>
          <button type="button" disabled={loading} onClick={onConfirm} className={style.confirmBtn}>
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
