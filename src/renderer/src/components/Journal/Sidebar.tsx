import type { JournalEntry } from '../../../../../types'

interface Props {
  entries: JournalEntry[]
  selectedId: string | null
  onSelect: (id: string) => void
  onAdd: () => void
}

export default function Sidebar({ entries, selectedId, onSelect, onAdd }: Props) {
  return (
    <aside className="w-60 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* ADD button */}
      <div className="p-3 border-b border-gray-800 flex-shrink-0">
        <button
          onClick={onAdd}
          className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-2 px-4 rounded text-sm transition-colors tracking-wide"
        >
          ADD +
        </button>
      </div>

      {/* Entry list */}
      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <p className="p-4 text-gray-600 text-xs text-center leading-relaxed">
            No journal entries yet.
            <br />
            Click ADD + to get started.
          </p>
        ) : (
          entries.map((entry) => (
            <EntryPreview
              key={entry.id}
              entry={entry}
              selected={entry.id === selectedId}
              onSelect={onSelect}
            />
          ))
        )}
      </div>
    </aside>
  )
}

interface PreviewProps {
  entry: JournalEntry
  selected: boolean
  onSelect: (id: string) => void
}

function EntryPreview({ entry, selected, onSelect }: PreviewProps) {
  const buyNum = parseFloat(entry.buyPrice)
  const sellNum = parseFloat(entry.sellPrice)
  const pct =
    entry.buyPrice && entry.sellPrice && !isNaN(buyNum) && !isNaN(sellNum)
      ? (((sellNum - buyNum) / buyNum) * 100).toFixed(2)
      : null

  const isWin = pct !== null && parseFloat(pct) > 0

  return (
    <button
      onClick={() => onSelect(entry.id)}
      className={[
        'w-full text-left px-3 py-3 border-b border-gray-800 transition-colors',
        selected
          ? 'bg-gray-800 border-l-2 border-l-blue-500'
          : 'hover:bg-gray-800/60'
      ].join(' ')}
    >
      {/* Asset name */}
      <div className="flex items-center justify-between">
        <span className="font-semibold text-white text-sm truncate">
          {entry.asset || <span className="text-gray-500 italic">Unnamed</span>}
        </span>
        {pct && (
          <span
            className={`text-xs font-semibold ml-2 flex-shrink-0 ${
              isWin ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {isWin ? '+' : ''}
            {pct}%
          </span>
        )}
      </div>

      {/* Prices */}
      <div className="mt-1 space-y-0.5">
        <div className="flex items-center gap-1.5">
          <span className="text-gray-500 text-xs w-8">BUY:</span>
          <span className="text-green-400 text-xs">
            {entry.buyPrice ? `$${entry.buyPrice}` : '—'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-gray-500 text-xs w-8">SELL:</span>
          <span className="text-red-400 text-xs">
            {entry.sellPrice ? `$${entry.sellPrice}` : '—'}
          </span>
        </div>
      </div>

      {/* Date */}
      {entry.buyDatetime && (
        <div className="text-gray-600 text-xs mt-1">
          {new Date(entry.buyDatetime).toLocaleDateString()}
        </div>
      )}
    </button>
  )
}
