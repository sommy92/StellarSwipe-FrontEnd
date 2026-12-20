export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastOptions {
  /** Duration in milliseconds before auto-dismiss. Defaults to 5000. */
  duration?: number;
  /** Whether to show the countdown bar. Defaults to true. */
  showCountdown?: boolean;
  /** Optional title for the toast. */
  title?: string;
  /** Optional action button label. */
  actionLabel?: string;
  /** Optional action callback. */
  onAction?: () => void;
}

export interface Toast {
  id: string;
  variant: ToastVariant;
  message: string;
  title?: string;
  duration: number;
  showCountdown: boolean;
  actionLabel?: string;
  onAction?: () => void;
  createdAt: number;
  /** Timestamp when the toast should auto-dismiss, or null if persistent. */
  expiresAt: number | null;
}

export interface ToastStoreState {
  /** Currently visible toasts (max 3). */
  visible: Toast[];
  /** Queued toasts waiting for a visible slot. */
  queue: Toast[];
}

export const DEFAULT_TOAST_DURATION = 5000;
export const MAX_VISIBLE_TOASTS = 3;

type Listener = (state: ToastStoreState) => void;

let toastCounter = 0;

function generateToastId(): string {
  toastCounter += 1;
  return `toast-${Date.now()}-${toastCounter}`;
}

const state: ToastStoreState = {
  visible: [],
  queue: [],
};

const listeners = new Set<Listener>();

function emit(): void {
  const snapshot: ToastStoreState = {
    visible: [...state.visible],
    queue: [...state.queue],
  };
  listeners.forEach((listener) => listener(snapshot));
}

function promoteFromQueue(): void {
  while (state.visible.length < MAX_VISIBLE_TOASTS && state.queue.length > 0) {
    const next = state.queue.shift();
    if (next) {
      state.visible.push(next);
    }
  }
}

function createToast(
  variant: ToastVariant,
  message: string,
  options: ToastOptions = {}
): Toast {
  const duration =
    options.duration !== undefined ? options.duration : DEFAULT_TOAST_DURATION;
  const showCountdown =
    options.showCountdown !== undefined ? options.showCountdown : true;
  const createdAt = Date.now();
  const expiresAt = duration > 0 ? createdAt + duration : null;

  return {
    id: generateToastId(),
    variant,
    message,
    title: options.title,
    duration,
    showCountdown,
    actionLabel: options.actionLabel,
    onAction: options.onAction,
    createdAt,
    expiresAt,
  };
}

/**
 * Enqueue a new toast. If fewer than MAX_VISIBLE_TOASTS are visible,
 * the toast is shown immediately; otherwise it waits in the queue.
 */
export function enqueueToast(
  variant: ToastVariant,
  message: string,
  options: ToastOptions = {}
): Toast {
  const toast = createToast(variant, message, options);

  if (state.visible.length < MAX_VISIBLE_TOASTS) {
    state.visible.push(toast);
  } else {
    state.queue.push(toast);
  }

  emit();
  return toast;
}

/** Remove a toast by id from visible or queued lists. */
export function dismissToast(id: string): void {
  const visibleIndex = state.visible.findIndex((t) => t.id === id);
  if (visibleIndex !== -1) {
    state.visible.splice(visibleIndex, 1);
    promoteFromQueue();
    emit();
    return;
  }

  const queueIndex = state.queue.findIndex((t) => t.id === id);
  if (queueIndex !== -1) {
    state.queue.splice(queueIndex, 1);
    emit();
  }
}

/** Remove all toasts (visible and queued). */
export function clearToasts(): void {
  state.visible = [];
  state.queue = [];
  emit();
}

/** Subscribe to toast store changes. Returns an unsubscribe function. */
export function subscribeToToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Get a snapshot of the current toast store state. */
export function getToastState(): ToastStoreState {
  return {
    visible: [...state.visible],
    queue: [...state.queue],
  };
}

/** Success toast helper. */
export function success(message: string, options: ToastOptions = {}): Toast {
  return enqueueToast('success', message, options);
}

/** Error toast helper. */
export function error(message: string, options: ToastOptions = {}): Toast {
  return enqueueToast('error', message, options);
}

/** Warning toast helper. */
export function warning(message: string, options: ToastOptions = {}): Toast {
  return enqueueToast('warning', message, options);
}

/** Info toast helper. */
export function info(message: string, options: ToastOptions = {}): Toast {
  return enqueueToast('info', message, options);
}

export const toast = {
  success,
  error,
  warning,
  info,
  enqueue: enqueueToast,
  dismiss: dismissToast,
  clear: clearToasts,
  subscribe: subscribeToToasts,
  getState: getToastState,
};

export default toast;