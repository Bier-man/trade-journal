import { useState, useCallback } from 'react'
import type { JournalEntry } from '../../../../../types'
import ConfirmModal from '../ConfirmModal'

interface Props {
  entry: JournalEntry
  profileId: string
  onSave: (entry: JournalEntry) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onCancel: () => void
}

export default function EntryForm({
  entry,
  profileId,
  onSave,
  onDelete,
  onCancel
}: Props) {
  const [form, setForm] = useState<JournalEntry>({ ...entry })
  const [saving, setSaving] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const update = useCallback(
    <K extends keyof JournalEntry>(field: K, value: JournalEntry[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }))
    },
    []
  )

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave(form)
    } finally {
      setSaving(false)
    }
  }

  const handleAddPhotos = async (type: 'buyPhotos' | 'sellPhotos') => {
    const paths = await window.api.pickPhotos()
    if (!paths || paths.length === 0) return
    const copied = await Promise.all(
      paths.map((p) => window.api.copyPhoto(profileId, p))
    )
    update(type, [...form[type], ...copied])
  }

  const removePhoto = (type: 'buyPhotos' | 'sellPhotos', idx: number) => {
    update(
      type,
      form[type].filter((_, i) => i !== idx)
    )
  }

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="p-6 max-w-3xl mx-auto">
        {/* Header bar */}
        <div className="flex items-center gap-2 mb-6 sticky top-0 bg-gray-950 py-2 -mx-6 px-6 z-10 border-b border-gray-800">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-success disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
          <div className="flex-1" />
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="btn-danger"
          >
            Delete
          </button>
        </div>

        {/* ── Trade details ──────────────────────────────────────────────────── */}
        <Section title="Trade Details">
          <Field label="Asset Name">
            <input
              type="text"
              value={form.asset}
              onChange={(e) => update('asset', e.target.value)}
              placeholder="e.g. AAPL, BTC/USD, EUR/USD"
              className="input"
              autoFocus
            />
          </Field>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Buy Price ($)">
              <input
                type="number"
                step="any"
                value={form.buyPrice}
                onChange={(e) => update('buyPrice', e.target.value)}
                placeholder="0.00"
                className="input"
              />
            </Field>
            <Field label="Stop Loss ($)">
              <input
                type="number"
                step="any"
                value={form.stopLoss}
                onChange={(e) => update('stopLoss', e.target.value)}
                placeholder="0.00"
                className="input"
              />
            </Field>
            <Field label="Proposed Exit ($)">
              <input
                type="number"
                step="any"
                value={form.proposedExit}
                onChange={(e) => update('proposedExit', e.target.value)}
                placeholder="0.00"
                className="input"
              />
            </Field>
            <Field label="Position Size (% of account)">
              <input
                type="number"
                step="any"
                min="0"
                max="100"
                value={form.positionSizePct}
                onChange={(e) => update('positionSizePct', e.target.value)}
                placeholder="e.g. 5"
                className="input"
              />
            </Field>
            <Field label="Sell Price ($)">
              <input
                type="number"
                step="any"
                value={form.sellPrice}
                onChange={(e) => update('sellPrice', e.target.value)}
                placeholder="0.00"
                className="input"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Buy Date & Time">
              <input
                type="datetime-local"
                value={form.buyDatetime}
                onChange={(e) => update('buyDatetime', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Sell Date & Time">
              <input
                type="datetime-local"
                value={form.sellDatetime}
                onChange={(e) => update('sellDatetime', e.target.value)}
                className="input"
              />
            </Field>
          </div>
        </Section>

        {/* ── Buy notes & photos ─────────────────────────────────────────────── */}
        <Section title="Entry Notes">
          <Field label="Buy Notes">
            <textarea
              value={form.buyNotes}
              onChange={(e) => update('buyNotes', e.target.value)}
              rows={5}
              placeholder="Why did you enter this trade? What was the setup?"
              className="input resize-y"
            />
          </Field>

          <div className="mt-4">
            <label className="label">Buy Photos</label>
            <PhotoGrid
              photos={form.buyPhotos}
              onRemove={(idx) => removePhoto('buyPhotos', idx)}
              onAdd={() => handleAddPhotos('buyPhotos')}
            />
          </div>
        </Section>

        {/* ── Sell notes & photos ────────────────────────────────────────────── */}
        <Section title="Exit Notes">
          <Field label="Sell Notes">
            <textarea
              value={form.sellNotes}
              onChange={(e) => update('sellNotes', e.target.value)}
              rows={5}
              placeholder="Why did you exit? Did the trade go as planned?"
              className="input resize-y"
            />
          </Field>

          <div className="mt-4">
            <label className="label">Sell Photos</label>
            <PhotoGrid
              photos={form.sellPhotos}
              onRemove={(idx) => removePhoto('sellPhotos', idx)}
              onAdd={() => handleAddPhotos('sellPhotos')}
            />
          </div>
        </Section>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="Delete Entry?"
          message="This action cannot be undone. Are you sure you want to permanently delete this journal entry?"
          confirmLabel="Delete"
          confirmClassName="btn-danger"
          onConfirm={() => onDelete(form.id)}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Section({
  title,
  children
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-6">
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
        <span className="flex-1 h-px bg-gray-800" />
        {title}
        <span className="flex-1 h-px bg-gray-800" />
      </h3>
      {children}
    </div>
  )
}

function Field({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  )
}

function PhotoGrid({
  photos,
  onRemove,
  onAdd
}: {
  photos: string[]
  onRemove: (idx: number) => void
  onAdd: () => void
}) {
  return (
    <div className="flex flex-wrap gap-3 items-start">
      {photos.map((photo, idx) => (
        <div key={idx} className="relative group w-28 h-28 flex-shrink-0">
          <img
            src={`app://localhost/${photo}`}
            alt={`photo-${idx + 1}`}
            className="w-full h-full object-cover rounded-lg border border-gray-700"
          />
          <button
            onClick={() => onRemove(idx)}
            className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
          >
            ×
          </button>
        </div>
      ))}
      <button
        onClick={onAdd}
        className="w-28 h-28 flex flex-col items-center justify-center border-2 border-dashed border-gray-700 hover:border-blue-500 rounded-lg text-gray-500 hover:text-blue-400 transition-colors text-xs gap-1"
      >
        <span className="text-2xl leading-none">+</span>
        <span>Add Photos</span>
      </button>
    </div>
  )
}
