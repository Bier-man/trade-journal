import { useState } from 'react'
import { JournalEntry } from '../../types'

type FormData = Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>

interface Props {
  entry: JournalEntry | null  // null = new entry
  onSave: (data: FormData) => Promise<void>
  onDelete?: () => void
  onCancel?: () => void
}

function toFormData(entry: JournalEntry | null): FormData {
  if (!entry) {
    return {
      asset: '',
      buyPrice: null,
      stopLoss: null,
      proposedExit: null,
      positionSizePct: null,
      sellPrice: null,
      buyDatetime: null,
      sellDatetime: null,
      buyNotes: '',
      sellNotes: '',
      buyPhotoPaths: [],
      sellPhotoPaths: []
    }
  }
  return {
    asset: entry.asset,
    buyPrice: entry.buyPrice,
    stopLoss: entry.stopLoss,
    proposedExit: entry.proposedExit,
    positionSizePct: entry.positionSizePct,
    sellPrice: entry.sellPrice,
    buyDatetime: entry.buyDatetime,
    sellDatetime: entry.sellDatetime,
    buyNotes: entry.buyNotes,
    sellNotes: entry.sellNotes,
    buyPhotoPaths: entry.buyPhotoPaths,
    sellPhotoPaths: entry.sellPhotoPaths
  }
}

export default function EntryForm({ entry, onSave, onDelete, onCancel }: Props) {
  const [form, setForm] = useState<FormData>(() => toFormData(entry))
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function parseNum(s: string): number | null {
    const n = parseFloat(s)
    return isNaN(n) ? null : n
  }

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(form)
    } finally {
      setSaving(false)
    }
  }

  async function handlePickPhotos(field: 'buyPhotoPaths' | 'sellPhotoPaths') {
    const paths = await window.api.dialog.openPhotos()
    if (paths.length > 0) {
      setField(field, [...(form[field] as string[]), ...paths])
    }
  }

  function removePhoto(field: 'buyPhotoPaths' | 'sellPhotoPaths', idx: number) {
    setField(field, (form[field] as string[]).filter((_, i) => i !== idx))
  }

  const isNew = !entry

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-surface-600 shrink-0 bg-surface-800">
        <h2 className="text-sm font-semibold text-[#e6edf3] flex-1">
          {isNew ? 'New Trade Entry' : `Edit — ${entry.asset || 'Untitled'}`}
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="px-3 py-1.5 text-xs text-[#8b949e] hover:text-[#e6edf3] hover:bg-surface-700 rounded transition-colors"
          >
            Cancel
          </button>
        )}
        {!isNew && onDelete && (
          confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[#f85149]">Delete?</span>
              <button
                onClick={onDelete}
                className="px-2.5 py-1.5 text-xs bg-[#da3633] hover:bg-[#f85149] text-white rounded transition-colors"
              >
                Yes, delete
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1.5 text-xs text-[#8b949e] hover:text-[#e6edf3] hover:bg-surface-700 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="px-3 py-1.5 text-xs text-[#8b949e] hover:text-[#f85149] hover:bg-surface-700 rounded transition-colors"
            >
              Delete
            </button>
          )
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-3 py-1.5 text-xs bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-white rounded transition-colors font-medium"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* ── Entry Info ── */}
        <Section title="Entry">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Asset / Symbol" colSpan={2}>
              <input
                type="text"
                value={form.asset}
                onChange={e => setField('asset', e.target.value)}
                placeholder="e.g. AAPL, BTC"
                className={inputCls}
              />
            </Field>
            <Field label="Buy Price ($)">
              <input
                type="number"
                value={form.buyPrice ?? ''}
                onChange={e => setField('buyPrice', parseNum(e.target.value))}
                placeholder="0.00"
                step="any"
                className={inputCls}
              />
            </Field>
            <Field label="Buy Date / Time">
              <input
                type="datetime-local"
                value={form.buyDatetime?.slice(0, 16) ?? ''}
                onChange={e => setField('buyDatetime', e.target.value ? new Date(e.target.value).toISOString() : null)}
                className={inputCls}
              />
            </Field>
            <Field label="Stop Loss ($)">
              <input
                type="number"
                value={form.stopLoss ?? ''}
                onChange={e => setField('stopLoss', parseNum(e.target.value))}
                placeholder="0.00"
                step="any"
                className={inputCls}
              />
            </Field>
            <Field label="Proposed Exit ($)">
              <input
                type="number"
                value={form.proposedExit ?? ''}
                onChange={e => setField('proposedExit', parseNum(e.target.value))}
                placeholder="0.00"
                step="any"
                className={inputCls}
              />
            </Field>
            <Field label="Position Size (%)">
              <input
                type="number"
                value={form.positionSizePct ?? ''}
                onChange={e => setField('positionSizePct', parseNum(e.target.value))}
                placeholder="0"
                step="any"
                min="0"
                max="100"
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Buy Notes">
            <textarea
              value={form.buyNotes}
              onChange={e => setField('buyNotes', e.target.value)}
              rows={3}
              placeholder="Reason for entry, setup notes…"
              className={`${inputCls} resize-none`}
            />
          </Field>

          <PhotoField
            label="Buy Screenshots"
            paths={form.buyPhotoPaths}
            onAdd={() => handlePickPhotos('buyPhotoPaths')}
            onRemove={idx => removePhoto('buyPhotoPaths', idx)}
          />
        </Section>

        {/* ── Exit Info ── */}
        <Section title="Exit">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Sell Price ($)">
              <input
                type="number"
                value={form.sellPrice ?? ''}
                onChange={e => setField('sellPrice', parseNum(e.target.value))}
                placeholder="0.00"
                step="any"
                className={inputCls}
              />
            </Field>
            <Field label="Sell Date / Time">
              <input
                type="datetime-local"
                value={form.sellDatetime?.slice(0, 16) ?? ''}
                onChange={e => setField('sellDatetime', e.target.value ? new Date(e.target.value).toISOString() : null)}
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Sell Notes">
            <textarea
              value={form.sellNotes}
              onChange={e => setField('sellNotes', e.target.value)}
              rows={3}
              placeholder="Exit reason, lessons learned…"
              className={`${inputCls} resize-none`}
            />
          </Field>

          <PhotoField
            label="Sell Screenshots"
            paths={form.sellPhotoPaths}
            onAdd={() => handlePickPhotos('sellPhotoPaths')}
            onRemove={idx => removePhoto('sellPhotoPaths', idx)}
          />
        </Section>
      </div>
    </div>
  )
}

const inputCls = 'w-full bg-surface-900 border border-surface-500 rounded px-3 py-1.5 text-sm text-[#e6edf3] placeholder-[#8b949e] outline-none focus:border-[#58a6ff] transition-colors'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8b949e] mb-3 pb-1.5 border-b border-surface-600">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

function Field({ label, children, colSpan }: { label: string; children: React.ReactNode; colSpan?: number }) {
  return (
    <div className={colSpan === 2 ? 'col-span-2' : ''}>
      <label className="block text-xs text-[#8b949e] mb-1">{label}</label>
      {children}
    </div>
  )
}

function PhotoField({
  label,
  paths,
  onAdd,
  onRemove
}: {
  label: string
  paths: string[]
  onAdd: () => void
  onRemove: (idx: number) => void
}) {
  return (
    <div>
      <label className="block text-xs text-[#8b949e] mb-1">{label}</label>
      <div className="flex flex-wrap gap-2">
        {paths.map((p, i) => (
          <div key={i} className="relative group w-20 h-20 rounded overflow-hidden border border-surface-500">
            <img
              src={`file://${p}`}
              alt=""
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => onRemove(i)}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[#f85149] text-xs transition-opacity"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          onClick={onAdd}
          className="w-20 h-20 rounded border border-dashed border-surface-500 hover:border-[#58a6ff] flex flex-col items-center justify-center gap-1 text-[#8b949e] hover:text-[#58a6ff] transition-colors text-xs"
        >
          <span className="text-lg leading-none">+</span>
          <span>Add</span>
        </button>
      </div>
    </div>
  )
}
