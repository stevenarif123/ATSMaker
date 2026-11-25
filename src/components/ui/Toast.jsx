'use client';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const styles = {
    success: 'bg-[#ECFDF3] text-[#157347] border-[#B7E4C7]',
    error: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
    warning: 'bg-[#FEFCE8] text-[#854D0E] border-[#FDE047]',
    info: 'bg-white text-[#14171F] border-[#E2E5EA]',
  };

  const iconColor = {
    success: 'text-[#157347]',
    error: 'text-[#B91C1C]',
    warning: 'text-[#A16207]',
    info: 'text-[#C6411E]',
  };

  const type = toast.type || 'info';

  return (
    <div
      className="fixed bottom-4 right-4 z-50 max-w-sm animate-slide-up"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-[0_12px_28px_rgba(15,23,42,0.12)] ${
          styles[type] || styles.info
        }`}
      >
        <svg
          className={`w-5 h-5 flex-shrink-0 ${iconColor[type] || iconColor.info}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          {type === 'success' && (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          )}
          {type === 'error' && (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          )}
          {type === 'warning' && (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          )}
          {type === 'info' && (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          )}
        </svg>
        <span className="text-sm font-medium flex-1">{toast.message}</span>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Dismiss notification"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
