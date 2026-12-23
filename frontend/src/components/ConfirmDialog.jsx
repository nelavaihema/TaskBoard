export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <p className="eyebrow">Confirm action</p>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button className="button ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="button danger" onClick={onConfirm}>
            Delete task
          </button>
        </div>
      </div>
    </div>
  );
}
