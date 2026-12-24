import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearToast } from '../store/slices/uiSlice';

export const ToastBanner: React.FC = () => {
  const dispatch = useAppDispatch();
  const toast = useAppSelector((state) => state.ui.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dispatch(clearToast()), 4200);
    return () => window.clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  const Icon =
    toast.tone === 'warning'
      ? AlertTriangle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  const toneClass =
    toast.tone === 'warning'
      ? 'text-amber-600'
      : toast.tone === 'info'
        ? 'text-sky-600'
        : 'text-emerald-600';

  return (
    <div
      className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:bottom-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E7E5F2] bg-white px-4 py-3 shadow-[0_14px_34px_-10px_rgba(27,20,70,0.2)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <Icon className={`h-4 w-4 shrink-0 ${toneClass}`} />
          <span className="truncate text-sm font-medium text-[#1B1446]">{toast.message}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {toast.linkTo && toast.linkLabel && (
            <Link
              to={toast.linkTo}
              onClick={() => dispatch(clearToast())}
              className="whitespace-nowrap text-xs font-semibold text-[#6C3FF5] hover:underline"
            >
              {toast.linkLabel}
            </Link>
          )}
          <button
            type="button"
            onClick={() => dispatch(clearToast())}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#5D5878] hover:bg-[#F2EDFF] hover:text-[#1B1446]"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
