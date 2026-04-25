import type { JournalEntry } from '../../../../../types'

interface Props {
  entries: JournalEntry[]
}

interface TradeStats {
  pct: number
  entry: JournalEntry
}

function computeStats(entries: JournalEntry[]) {
  // Only count trades with both buy and sell prices
  const completed: TradeStats[] = entries
    .filter((e) => e.buyPrice && e.sellPrice)
    .map((e) => {
      const buy = parseFloat(e.buyPrice)
      const sell = parseFloat(e.sellPrice)
      return { pct: ((sell - buy) / buy) * 100, entry: e }
    })
    .filter((t) => !isNaN(t.pct))

  const total = completed.length
  const wins = completed.filter((t) => t.pct > 0).length
  const losses = completed.filter((t) => t.pct < 0).length
  const winRate = total > 0 ? (wins / total) * 100 : 0
  const avgGain =
    total > 0 ? completed.reduce((s, t) => s + t.pct, 0) / total : 0
  const totalGain = completed.reduce((s, t) => s + t.pct, 0)

  // Year-to-date
  const currentYear = new Date().getFullYear()
  const ytdTrades = completed.filter((t) => {
    const dateStr = t.entry.sellDatetime || t.entry.buyDatetime || t.entry.createdAt
    return new Date(dateStr).getFullYear() === currentYear
  })
  const ytdGain = ytdTrades.reduce((s, t) => s + t.pct, 0)

  const best = completed.length
    ? completed.reduce((a, b) => (a.pct > b.pct ? a : b))
    : null
  const worst = completed.length
    ? completed.reduce((a, b) => (a.pct < b.pct ? a : b))
    : null

  // Avg win / avg loss
  const winList = completed.filter((t) => t.pct > 0)
  const lossList = completed.filter((t) => t.pct < 0)
  const avgWin =
    winList.length > 0
      ? winList.reduce((s, t) => s + t.pct, 0) / winList.length
      : 0
  const avgLoss =
    lossList.length > 0
      ? lossList.reduce((s, t) => s + t.pct, 0) / lossList.length
      : 0

  return {
    total,
    wins,
    losses,
    winRate,
    avgGain,
    totalGain,
    ytdGain,
    ytdTradeCount: ytdTrades.length,
    best,
    worst,
    avgWin,
    avgLoss,
    currentYear
  }
}

function fmt(n: number, decimals = 2): string {
  return n.toFixed(decimals)
}

function sign(n: number): string {
  return n >= 0 ? '+' : ''
}

export default function StatsPanel({ entries }: Props) {
  const s = computeStats(entries)

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-3">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gray-700"
        >
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
        <p className="text-base">No trade data yet</p>
        <p className="text-sm">
          Add journal entries to see your performance overview.
        </p>
      </div>
    )
  }

  return (
    <div className="p-6 overflow-y-auto h-full">
      <h2 className="text-lg font-bold text-white mb-1">Portfolio Overview</h2>
      <p className="text-gray-500 text-sm mb-6">
        {s.total} completed trade{s.total !== 1 ? 's' : ''} out of{' '}
        {entries.length} logged
      </p>

      {/* ── Primary stats row ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard
          label="Total Trades"
          value={String(s.total)}
          sub={`${s.wins}W / ${s.losses}L`}
        />
        <StatCard
          label="Win Rate"
          value={`${fmt(s.winRate, 1)}%`}
          color={s.winRate >= 50 ? 'green' : 'red'}
          sub={`${s.wins} wins`}
        />
        <StatCard
          label="Avg Gain / Trade"
          value={`${sign(s.avgGain)}${fmt(s.avgGain)}%`}
          color={s.avgGain >= 0 ? 'green' : 'red'}
        />
        <StatCard
          label="Overall Gain"
          value={`${sign(s.totalGain)}${fmt(s.totalGain)}%`}
          color={s.totalGain >= 0 ? 'green' : 'red'}
          sub="sum of all % gains"
        />
      </div>

      {/* ── Secondary stats row ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard
          label={`Gain YTD (${s.currentYear})`}
          value={`${sign(s.ytdGain)}${fmt(s.ytdGain)}%`}
          color={s.ytdGain >= 0 ? 'green' : 'red'}
          sub={`${s.ytdTradeCount} trades this year`}
        />
        <StatCard
          label="Avg Win"
          value={s.avgWin ? `+${fmt(s.avgWin)}%` : '—'}
          color="green"
        />
        <StatCard
          label="Avg Loss"
          value={s.avgLoss ? `${fmt(s.avgLoss)}%` : '—'}
          color="red"
        />
        <StatCard
          label="Risk / Reward"
          value={
            s.avgWin && s.avgLoss
              ? `1 : ${fmt(Math.abs(s.avgWin / s.avgLoss), 2)}`
              : '—'
          }
        />
      </div>

      {/* ── Best / Worst ──────────────────────────────────────────────────────── */}
      {(s.best || s.worst) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {s.best && (
            <TradeHighlight
              label="Best Trade"
              asset={s.best.entry.asset}
              pct={s.best.pct}
              date={s.best.entry.sellDatetime || s.best.entry.buyDatetime}
              color="green"
            />
          )}
          {s.worst && (
            <TradeHighlight
              label="Worst Trade"
              asset={s.worst.entry.asset}
              pct={s.worst.pct}
              date={s.worst.entry.sellDatetime || s.worst.entry.buyDatetime}
              color="red"
            />
          )}
        </div>
      )}

      {/* ── Recent trades table ───────────────────────────────────────────────── */}
      {s.total > 0 && (
        <div>
          <h3 className="label mb-3">Recent Completed Trades</h3>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left text-gray-400 text-xs font-semibold px-4 py-2">
                    Asset
                  </th>
                  <th className="text-right text-gray-400 text-xs font-semibold px-4 py-2">
                    Buy
                  </th>
                  <th className="text-right text-gray-400 text-xs font-semibold px-4 py-2">
                    Sell
                  </th>
                  <th className="text-right text-gray-400 text-xs font-semibold px-4 py-2">
                    P/L
                  </th>
                  <th className="text-right text-gray-400 text-xs font-semibold px-4 py-2">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries
                  .filter((e) => e.buyPrice && e.sellPrice)
                  .slice(0, 15)
                  .map((e) => {
                    const buy = parseFloat(e.buyPrice)
                    const sell = parseFloat(e.sellPrice)
                    const pct = ((sell - buy) / buy) * 100
                    const win = pct > 0
                    return (
                      <tr
                        key={e.id}
                        className="border-b border-gray-800 last:border-0 hover:bg-gray-800/40"
                      >
                        <td className="px-4 py-2 text-white font-medium">
                          {e.asset || '—'}
                        </td>
                        <td className="px-4 py-2 text-right text-gray-300">
                          ${e.buyPrice}
                        </td>
                        <td className="px-4 py-2 text-right text-gray-300">
                          ${e.sellPrice}
                        </td>
                        <td
                          className={`px-4 py-2 text-right font-semibold ${
                            win ? 'text-green-400' : 'text-red-400'
                          }`}
                        >
                          {sign(pct)}
                          {fmt(pct)}%
                        </td>
                        <td className="px-4 py-2 text-right text-gray-500 text-xs">
                          {e.sellDatetime
                            ? new Date(e.sellDatetime).toLocaleDateString()
                            : '—'}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  color,
  sub
}: {
  label: string
  value: string
  color?: 'green' | 'red'
  sub?: string
}) {
  const valueColor =
    color === 'green'
      ? 'text-green-400'
      : color === 'red'
        ? 'text-red-400'
        : 'text-white'

  return (
    <div className="card p-4">
      <div className="label mb-2">{label}</div>
      <div className={`text-2xl font-bold ${valueColor}`}>{value}</div>
      {sub && <div className="text-gray-600 text-xs mt-1">{sub}</div>}
    </div>
  )
}

function TradeHighlight({
  label,
  asset,
  pct,
  date,
  color
}: {
  label: string
  asset: string
  pct: number
  date: string
  color: 'green' | 'red'
}) {
  const isGreen = color === 'green'
  return (
    <div
      className={`card p-4 border ${isGreen ? 'border-green-800/50' : 'border-red-800/50'}`}
    >
      <div className="label mb-1">{label}</div>
      <div className="flex items-center justify-between">
        <span className="text-white font-semibold">{asset || 'Unknown'}</span>
        <span
          className={`text-lg font-bold ${isGreen ? 'text-green-400' : 'text-red-400'}`}
        >
          {pct > 0 ? '+' : ''}
          {fmt(pct)}%
        </span>
      </div>
      {date && (
        <div className="text-gray-600 text-xs mt-1">
          {new Date(date).toLocaleDateString()}
        </div>
      )}
    </div>
  )
}
