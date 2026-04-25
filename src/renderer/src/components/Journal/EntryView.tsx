import { useState } from 'react'
import type { JournalEntry } from '../../../../../types'
import ConfirmModal from '../ConfirmModal'

interface Props {
  entry: JournalEntry
  onEdit: (entry: JournalEntry) => void
  onDelete: (id: string) => Promise<void>
}

export default function EntryView({ entry, onEdit, onDelete }: Props) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)

  const buyNum = parseFloat(entry.buyPrice)
  const sellNum = parseFloat(entry.sellPrice)
  const pct =
    entry.buyPrice && entry.sellPrice && !isNaN(buyNum) && !isNaN(sellNum)
      ? (((sellNum - buyNum) / buyNum) * 100).toFixed(2)
      : null
  const isWin = pct !== null && parseFloat(pct) > 0

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="p-6 max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-start gap-3 mb-6 sticky top-0 bg-gray-950 py-2 -mx-6 px-6 z-10 border-b border-gray-800">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-bold text-white truncate">
                {entry.asset || 'Unnamed Trade'}
              </h2>
              {pct && (
                <span
                  className={`text-sm font-bold px-2.5 py-0.5 rounded-full ${
                    isWin
                      ? 'bg-green-900/50 text-green-400'
                      : 'bg-red-900/50 text-red-400'
                  }`}
                >
                  {isWin ? '+' : ''}
                  {pct}%
                </span>
              )}
            </div>
            {entry.buyDatetime && (
              <p className="text-gray-500 text-xs mt-0.5">
                {new Date(entry.buyDatetime).toLocaleString()}
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button onClick={() => onEdit(entry)} className="btn-primary">
              Edit
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="btn-danger"
            >
              Delete
            </button>
          </div>
        </div>

        {/* ── Trade details ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <DetailCard label="Buy Price" value={entry.buyPrice ? `$${entry.buyPrice}` : '—'} color="green" />
          <DetailCard label="Stop Loss" value={entry.stopLoss ? `$${entry.stopLoss}` : '—'} color="red" />
          <DetailCard label="Proposed Exit" value={entry.proposedExit ? `$${entry.proposedExit}` : '—'} />
          <DetailCard
            label="Position Size"
            value={entry.positionSizePct ? `${entry.positionSizePct}%` : '—'}
          />
          <DetailCard
            label="Sell Price"
            value={entry.sellPrice ? `$${entry.sellPrice}` : '—'}
            color={isWin ? 'green' : entry.sellPrice ? 'red' : undefined}
          />
          <DetailCard
            label="P/L"
            value={pct ? `${isWin ? '+' : ''}${pct}%` : '—'}
            color={pct ? (isWin ? 'green' : 'red') : undefined}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <DetailCard
            label="Buy Date & Time"
            value={
              entry.buyDatetime
                ? new Date(entry.buyDatetime).toLocaleString()
                : '—'
            }
          />
          <DetailCard
            label="Sell Date & Time"
            value={
              entry.sellDatetime
                ? new Date(entry.sellDatetime).toLocaleString()
                : '—'
            }
          />
        </div>

        {/* ── Buy notes & photos ─────────────────────────────────────────────── */}
        <NoteSection title="Entry Notes" content={entry.buyNotes} />

        {entry.buyPhotos.length > 0 && (
          <PhotoSection
            title="Entry Photos"
            photos={entry.buyPhotos}
            onOpen={setLightboxSrc}
          />
        )}

        {/* ── Sell notes & photos ────────────────────────────────────────────── */}
        <NoteSection title="Exit Notes" content={entry.sellNotes} />

        {entry.sellPhotos.length > 0 && (
          <PhotoSection
            title="Exit Photos"
            photos={entry.sellPhotos}
            onOpen={setLightboxSrc}
          />
        )}
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="Delete Entry?"
          message="This action cannot be undone. Are you sure you want to permanently delete this journal entry?"
          confirmLabel="Delete"
          confirmClassName="btn-danger"
          onConfirm={() => onDelete(entry.id)}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}

      {/* Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 cursor-zoom-out"
          onClick={() => setLightboxSrc(null)}
        >
          <img
            src={lightboxSrc}
            alt="fullsize"
            className="max-w-[90vw] max-h-[90vh] object-contain rounded shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300 leading-none"
            onClick={() => setLightboxSrc(null)}
          >
            ×
          </button>
        </div>
      )}
    </>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function DetailCard({
  label,
  value,
  color
}: {
  label: string
  value: string
  color?: 'green' | 'red'
}) {
  const valueColor =
    color === 'green'
      ? 'text-green-400'
      : color === 'red'
        ? 'text-red-400'
        : 'text-white'

  return (
    <div className="card p-3">
      <div className="label mb-1">{label}</div>
      <div className={`text-base font-semibold ${valueColor}`}>{value}</div>
    </div>
  )
}

function NoteSection({
  title,
  content
}: {
  title: string
  content: string
}) {
  return (
    <div className="mb-4">
      <h3 className="label mb-2">{title}</h3>
      <div className="card p-4">
        {content ? (
          <p className="text-gray-200 text-sm whitespace-pre-wrap leading-relaxed">
            {content}
          </p>
        ) : (
          <p className="text-gray-600 text-sm italic">No notes</p>
        )}
      </div>
    </div>
  )
}

function PhotoSection({
  title,
  photos,
  onOpen
}: {
  title: string
  photos: string[]
  onOpen: (src: string) => void
}) {
  return (
    <div className="mb-4">
      <h3 className="label mb-2">{title}</h3>
      <div className="flex flex-wrap gap-3">
        {photos.map((photo, idx) => (
          <button
            key={idx}
            onClick={() => onOpen(`app://localhost/${photo}`)}
            className="w-32 h-32 flex-shrink-0 rounded-lg border border-gray-700 overflow-hidden hover:border-blue-500 hover:scale-105 transition-all"
          >
            <img
              src={`app://localhost/${photo}`}
              alt={`photo-${idx + 1}`}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  )
}
