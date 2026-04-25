interface Props {
  title: string
  message: string
  confirmLabel?: string
  confirmClassName?: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmModal({
  title,
  message,
  confirmLabel = 'Confirm',
  confirmClassName = 'btn-danger',
  onConfirm,
  onCancel
}: Props) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl max-w-sm w-full p-6">
        <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
        <p className="text-gray-400 text-sm mb-6 leading-relaxed">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className={`flex-1 ${confirmClassName}`}
          >
            {confirmLabel}
          </button>
          <button onClick={onCancel} className="flex-1 btn-ghost">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
