function StateMessage({
  variant = 'empty',
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  const defaultIcon =
    variant === 'loading'
      ? 'progress_activity'
      : variant === 'error'
        ? 'error'
        : 'inbox';

  const iconWrapperClass =
    variant === 'error'
      ? 'bg-error-container/50 text-error'
      : variant === 'loading'
        ? 'bg-primary-container/20 text-primary'
        : 'bg-surface-container text-outline';

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className="flex flex-col items-center justify-center text-center p-8 rounded-xl bg-surface-container-low border border-outline-variant/25"
    >
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${iconWrapperClass}`}
      >
        <span
          className={`material-symbols-outlined text-[24px] ${
            variant === 'loading' ? 'animate-spin' : ''
          }`}
        >
          {icon || defaultIcon}
        </span>
      </div>
      <h3 className="text-base font-semibold text-on-surface">{title}</h3>
      {description && (
        <p className="text-sm text-on-surface-variant mt-1 max-w-md">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 h-10 px-4 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-sm font-semibold transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default StateMessage;
