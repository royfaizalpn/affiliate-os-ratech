import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles, X, XCircle } from 'lucide-react';
import { classNames } from '../../lib/format';
import { useStore } from '../../context/StoreContext';

export const DemoBadge: React.FC<{ className?: string; label?: string }> = ({
  className,
  label = 'DEMO DATA',
}) => (
  <span
    className={classNames(
      'inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800',
      className
    )}
    title="Data simulasi lokal (IndexedDB + localStorage), bukan settlement marketplace riil."
  >
    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse-dot" />
    {label}
  </span>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();
  let cls = 'bg-slate-100 text-slate-700 border border-slate-200';
  if (['active', 'completed', 'approved', 'paid', 'settled', 'clean', 'processed', 'live', 'published', 'in stock', 'verified'].includes(s)) {
    cls = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  } else if (['pending', 'processing', 'scheduled', 'watch', 'deduplicated', 'ready', 'low stock', 'review', 'pre-order'].includes(s)) {
    cls = 'bg-amber-50 text-amber-700 border border-amber-200';
  } else if (['flagged', 'refunded', 'clawback', 'clawback applied', 'suspended', 'rejected', 'expired', 'critical'].includes(s)) {
    cls = 'bg-rose-50 text-rose-700 border border-rose-200';
  } else if (['draft', 'paused', 'ended'].includes(s)) {
    cls = 'bg-slate-100 text-slate-600 border border-slate-200';
  }
  return <span className={classNames('os-badge', cls)}>{status}</span>;
};

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, badge, actions }) => (
  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-navy-950">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="mt-1 text-sm text-slate-500 max-w-2xl">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'md', children }) => {
  if (!open) return null;
  const maxW = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm no-print" onClick={onClose} />
      <div
        className={classNames(
          'relative z-10 w-full rounded-2xl bg-white shadow-float border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden animate-fade-in-up print-sheet',
          maxW
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 no-print">
          <div>
            <h3 className="text-base font-bold text-navy-950">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-950 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none no-print px-4 sm:px-0">
      {toasts.map((t) => {
        const Icon =
          t.variant === 'success'
            ? CheckCircle2
            : t.variant === 'warning'
              ? AlertTriangle
              : t.variant === 'error'
                ? XCircle
                : Info;
        const accent =
          t.variant === 'success'
            ? 'border-emerald-200 text-emerald-600'
            : t.variant === 'warning'
              ? 'border-amber-200 text-amber-600'
              : t.variant === 'error'
                ? 'border-rose-200 text-rose-600'
                : 'border-tech-200 text-tech-600';
        return (
          <div
            key={t.id}
            className={classNames(
              'pointer-events-auto flex items-start gap-3 rounded-xl bg-white p-3.5 shadow-card border animate-fade-in-up',
              accent
            )}
          >
            <Icon className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy-950">{t.title}</p>
              {t.description && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{t.description}</p>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="text-slate-400 hover:text-navy-950">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export const EmptyState: React.FC<{ title: string; description: string; action?: React.ReactNode }> = ({
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-tech-50 text-tech-600 mb-3">
      <Sparkles className="h-5 w-5" />
    </div>
    <h4 className="text-sm font-bold text-navy-950">{title}</h4>
    <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const DisclaimerBanner: React.FC<{ title?: string; body: string }> = ({ title, body }) => (
  <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
    <div>
      {title && <span className="font-bold mr-1.5">{title}:</span>}
      <span>{body}</span>
    </div>
  </div>
);
