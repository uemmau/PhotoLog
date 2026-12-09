function FeedbackBanner({ feedback, onClose }) {
  if (!feedback?.message) return null;

  const isError = feedback.type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-sm ${
        isError
          ? 'bg-error-container/40 border-error/40 text-on-error-container'
          : 'bg-tertiary-container/20 border-tertiary/40 text-tertiary-fixed'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="material-symbols-outlined text-[20px] shrink-0">
          {isError ? 'error' : 'check_circle'}
        </span>
        <p className="text-sm font-medium leading-snug">{feedback.message}</p>
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Cerrar aviso"
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-container-highest/40 transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      )}
    </div>
  );
}

export default FeedbackBanner;
