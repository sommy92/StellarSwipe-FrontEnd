'use client';

import React, { useEffect, useState } from 'react';
import { useToast, type Toast, type ToastVariant } from '@/context/ToastContext';

const MAX_VISIBLE_TOASTS = 3;
const AUTO_DISMISS_MS = 5000;

const VARIANT_STYLES: Record<
  ToastVariant,
  { container: string; icon: string; bar: string; label: string }
> = {
  success: {
    container: 'bg-green-50 border-green-500 text-green-900',
    icon: 'bg-green-500 text-white',
    bar: 'bg-green-500',
    label: 'Success',
  },
  error: {
    container: 'bg-red-50 border-red-500 text-red-900',
    icon: 'bg-red-500 text-white',
    bar: 'bg-red-500',
    label: 'Error',
  },
  warning: {
    container: 'bg-yellow-50 border-yellow-500 text-yellow-900',
    icon: 'bg-yellow-500 text-white',
    bar: 'bg-yellow-500',
    label: 'Warning',
  },
  info: {
    container: 'bg-blue-50 border-blue-500 text-blue-900',
    icon: 'bg-blue-500 text-white',
    bar: 'bg-blue-500',
    label: 'Info',
  },
};

const VARIANT_ICONS: Record<ToastVariant, string> = {
  success: '✓',
  error: '✕',
  warning: '!',
  info: 'i',
};

interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const styles = VARIANT_STYLES[toast.variant] ?? VARIANT_STYLES.info;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const duration = toast.duration ?? AUTO_DISMISS_MS;
    if (duration <= 0) {
      return;
    }

    const start = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [toast.duration]);

  return (
    <div
      role="status"
      aria-live={toast.variant === 'error' ? 'assertive' : 'polite'}
      className={`pointer-events-auto relative w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border-l-4 shadow-lg ${styles.container} animate-toast-slide-in`}
    >
      <div className="flex items-start gap-3 p-3 pr-8">
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${styles.icon}`}
        >
          {VARIANT_ICONS[toast.variant] ?? VARIANT_ICONS.info}
        </span>
        <div className="min-w-0 flex-1">
          {toast.title && (
            <p className="text-sm font-semibold leading-5">{toast.title}</p>
          )}
          {toast.message && (
            <p className="mt-0.5 break-words text-sm leading-5 opacity-90">
              {toast.message}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={`Dismiss ${styles.label.toLowerCase()} notification`}
        className="absolute right-2 top-2 rounded p-1 text-current opacity-60 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      <div className="h-1 w-full bg-black/10" aria-hidden="true">
        <div
          className={`h-full transition-[width] duration-50 ease-linear ${styles.bar}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  const visibleToasts = toasts.slice(0, MAX_VISIBLE_TOASTS);

  if (visibleToasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-3"
    >
      {visibleToasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}