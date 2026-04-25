import { JournalEntry } from '../../types'

interface Props {
  entries: JournalEntry[]
  selectedId: string | null
  onSelect: (id: string) => void
  onAdd: () => void
}

export default function Sidebar({ entries, selectedId, onSelect, onAdd }: Props) {
  return (
    <aside className="w-64 shrink-0 border-r border-surface-600 flex flex-col bg-surface-800">
      <div className="p-3 border-b border-surface-600 shrink-0">
        <button
          onClick={onAdd}
          className="w-full flex items-center justify-center gap-2 py-2 rounded bg-[#238636] hover:bg-[#2ea043] text-white text-sm font-medium transition-colors"
        >
          <span className="text-base leading-none">+</span>
          ADD TRADE
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="p-4 text-center text-[#8b949e] text-xs mt-8">
            No entries yet. Click ADD TRADE to get started.
          </div>
        ) : (
          <ul className="py-1">
            {entries.map(entry => (
              <SidebarEntry
                key={entry.id}
                entry={entry}
                selected={entry.id === selectedId}
                onClick={() => onSelect(entry.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}

function SidebarEntry({
  entry,
  selected,
  onClick
}: {
  entry: JournalEntry
  selected: boolean
  onClick: () => void
}) {
  const isClosed = entry.sellPrice !== null
  const pnlPct =
    isClosed && entry.buyPrice
      ? (((entry.sellPrice! - entry.buyPrice) / entry.buyPrice) * 100).toFixed(2)
      : null
  const isWin = pnlPct !== null && parseFloat(pnlPct) >= 0

  return (
    <li>
      <button
        onClick={onClick}
        className={`w-full text-left px-3 py-2.5 border-b border-surface-700 transition-colors ${
          selected
            ? 'bg-surface-700 border-l-2 border-l-[#58a6ff]'
            : 'hover:bg-surface-700'
        }`}
      >
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-sm font-semibold text-[#e6edf3] truncate">
            {entry.asset || <span className="text-[#8b949e] font-normal italic">Untitled</span>}
          </span>
          {pnlPct !== null && (
            <span className={`text-xs font-medium ml-2 shrink-0 ${isWin ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
              {isWin ? '+' : ''}{pnlPct}%
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-[#8b949e]">
          {entry.buyPrice !== null && (
            <span>B: ${entry.buyPrice.toLocaleString()}</span>
          )}
          {entry.sellPrice !== null && (
            <span>S: ${entry.sellPrice.toLocaleString()}</span>
          )}
          {entry.buyPrice === null && entry.sellPrice === null && (
            <span className="italic">Draft</span>
          )}
        </div>
        {entry.buyDatetime && (
          <div className="text-[10px] text-[#8b949e] mt-0.5">
            {new Date(entry.buyDatetime).toLocaleDateString()}
          </div>
        )}
      </button>
    </li>
  )
}
