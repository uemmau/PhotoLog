function ConfirmModal({
  open,
  title = 'Confirmar eliminación',
  message,
  confirmLabel = 'Eliminar',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-surface-dim/80 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-surface-container-high border border-outline-variant/40 p-6 shadow-2xl flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-error-container/60 text-error flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">
              delete_forever
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h3
              id="confirm-modal-title"
              className="text-lg font-semibold text-on-surface"
            >
              {title}
            </h3>
            <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="h-11 px-4 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-highest text-sm font-semibold transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="h-11 px-4 rounded-xl bg-error-container text-on-error-container hover:brightness-110 text-sm font-semibold transition-all disabled:opacity-50"
          >
            {loading ? 'Eliminando...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
