import { RotateCcw, X } from 'lucide-react';

export interface ToastData {
  id: number;
  message: string;
  tone?: 'neutral' | 'success' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const toneStyles =
    toast.tone === 'error'
      ? 'bg-red-700 text-white'
      : toast.tone === 'success'
      ? 'bg-emerald-800 text-white'
      : 'bg-stone-900 text-white';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-fade-up"
    >
      <div
        className={`${toneStyles} rounded-2xl shadow-xl px-4 py-3 flex items-center justify-between gap-3`}
      >
        <p className="text-sm sm:text-base font-medium text-devanagari">{toast.message}</p>
        <div className="flex items-center gap-1.5 shrink-0">
          {toast.onUndo && toast.undoLabel && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                onDismiss();
              }}
              className="flex items-center gap-1 px-3 min-h-[34px] rounded-xl bg-amber-400 text-stone-900 text-xs sm:text-sm font-bold hover:bg-amber-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {toast.undoLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close notification"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
