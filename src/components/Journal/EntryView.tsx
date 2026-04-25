import { JournalEntry } from '../../types'

interface Props {
  entry: JournalEntry
  onEdit: () => void
  onDelete: () => void
}

export default function EntryView({ entry, onEdit, onDelete }: Props) {
  const isClosed = entry.sellPrice !== null
  const pnlPct =
    isClosed && entry.buyPrice
      ? (((entry.sellPrice! - entry.buyPrice) / entry.buyPrice) * 100)
      : null
  const isWin = pnlPct !== null && pnlPct >= 0

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-surface-600 shrink-0 bg-surface-800">
        <div className="flex-1 flex items-center gap-3">
          <h2 className="text-sm font-semibold text-[#e6edf3]">
            {entry.asset || <span className="text-[#8b949e] font-normal italic">Untitled</span>}
          </h2>
          {pnlPct !== null && (
            <span className={`text-sm font-semibold ${isWin ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
              {isWin ? '+' : ''}{pnlPct.toFixed(2)}%
            </span>
          )}
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            isClosed
              ? (isWin ? 'bg-[#3fb950]/15 text-[#3fb950]' : 'bg-[#f85149]/15 text-[#f85149]')
              : 'bg-[#e3b341]/15 text-[#e3b341]'
          }`}>
            {isClosed ? (isWin ? 'WIN' : 'LOSS') : 'OPEN'}
          </span>
        </div>
        <button
          onClick={onDelete}
          className="px-3 py-1.5 text-xs text-[#8b949e] hover:text-[#f85149] hover:bg-surface-700 rounded transition-colors"
        >
          Delete
        </button>
        <button
          onClick={onEdit}
          className="px-3 py-1.5 text-xs bg-surface-700 hover:bg-surface-600 text-[#e6edf3] rounded transition-colors font-medium"
        >
          Edit
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* ── Entry Info ── */}
        <Section title="Entry">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <StatRow label="Asset" value={entry.asset || '—'} />
            <StatRow label="Buy Price" value={fmt$(entry.buyPrice)} />
            <StatRow label="Buy Date" value={fmtDate(entry.buyDatetime)} />
            <StatRow label="Stop Loss" value={fmt$(entry.stopLoss)} />
            <StatRow label="Proposed Exit" value={fmt$(entry.proposedExit)} />
            <StatRow label="Position Size" value={entry.positionSizePct !== null ? `${entry.positionSizePct}%` : '—'} />
          </div>

          {entry.buyNotes && (
            <div className="mt-3">
              <div className="text-xs text-[#8b949e] mb-1">Buy Notes</div>
              <p className="text-sm text-[#e6edf3] whitespace-pre-wrap bg-surface-900 rounded p-3 border border-surface-600">
                {entry.buyNotes}
              </p>
            </div>
          )}

          {entry.buyPhotoPaths.length > 0 && (
            <PhotoGallery paths={entry.buyPhotoPaths} label="Buy Screenshots" />
          )}
        </Section>

        {/* ── Exit Info ── */}
        {(entry.sellPrice !== null || entry.sellDatetime || entry.sellNotes || entry.sellPhotoPaths.length > 0) && (
          <Section title="Exit">
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <StatRow label="Sell Price" value={fmt$(entry.sellPrice)} />
              <StatRow label="Sell Date" value={fmtDate(entry.sellDatetime)} />
              {pnlPct !== null && (
                <StatRow
                  label="P&L"
                  value={`${isWin ? '+' : ''}${pnlPct.toFixed(2)}% ($${Math.abs((entry.sellPrice! - entry.buyPrice!) * 1).toFixed(2)} / share)`}
                  valueClass={isWin ? 'text-[#3fb950]' : 'text-[#f85149]'}
                />
              )}
            </div>

            {entry.sellNotes && (
              <div className="mt-3">
                <div className="text-xs text-[#8b949e] mb-1">Sell Notes</div>
                <p className="text-sm text-[#e6edf3] whitespace-pre-wrap bg-surface-900 rounded p-3 border border-surface-600">
                  {entry.sellNotes}
                </p>
              </div>
            )}

            {entry.sellPhotoPaths.length > 0 && (
              <PhotoGallery paths={entry.sellPhotoPaths} label="Sell Screenshots" />
            )}
          </Section>
        )}

        {/* ── Metadata ── */}
        <Section title="Record">
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <StatRow label="Created" value={fmtDate(entry.createdAt)} />
            <StatRow label="Updated" value={fmtDate(entry.updatedAt)} />
          </div>
        </Section>
      </div>
    </div>
  )
}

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

function StatRow({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div>
      <div className="text-xs text-[#8b949e] mb-0.5">{label}</div>
      <div className={`text-sm font-medium text-[#e6edf3] ${valueClass ?? ''}`}>{value}</div>
    </div>
  )
}

function PhotoGallery({ paths, label }: { paths: string[]; label: string }) {
  return (
    <div className="mt-3">
      <div className="text-xs text-[#8b949e] mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {paths.map((p, i) => (
          <button
            key={i}
            onClick={() => window.api.shell.openPath(p)}
            className="w-24 h-24 rounded overflow-hidden border border-surface-500 hover:border-[#58a6ff] transition-colors"
            title="Click to open full size"
          >
            <img src={`file://${p}`} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}

function fmt$(n: number | null): string {
  if (n === null) return '—'
  return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`
}

function fmtDate(s: string | null): string {
  if (!s) return '—'
  return new Date(s).toLocaleString()
}
