export const ConfirmDialog = ({
  open,
  title,
  description,
  tone = 'danger',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  confirmDisabled = false,
  onConfirm,
  onCancel,
  children,
  showCancel = true,
}) => {
  if (!open) {
    return null;
  }

  const toneStyles = {
    danger: {
      title: 'text-rose-700 dark:text-rose-300',
      panel: 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200',
      confirm: 'bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50',
    },
    neutral: {
      title: 'text-slate-900 dark:text-slate-100',
      panel: 'border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
      confirm: 'bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-50',
    },
  };

  const styles = toneStyles[tone] || toneStyles.danger;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" role="presentation" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="confirm-dialog-title" className={`text-xl font-bold ${styles.title}`}>
          {title}
        </h3>
        {description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{description}</p>}

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={`rounded-lg px-4 py-2 font-medium ${styles.confirm}`}
          >
            {confirmLabel}
          </button>
          {showCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-300 px-4 py-2 font-medium dark:border-slate-600"
            >
              {cancelLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};