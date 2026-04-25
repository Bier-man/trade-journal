import { useState, useEffect, useCallback } from 'react'
import { JournalEntry } from '../../types'

interface Props {
  profileId: string | null
}

interface Stats {
  totalTrades: number
  closedTrades: number
  winRate: number | null
  avgGainPct: number | null
  gainYOY: number | null
  gainOverall: number | null
  bestTrade: { asset: string; pct: number } | null
  worstTrade: { asset: string; pct: number } | null
}

function computeStats(entries: JournalEntry[]): Stats {
  const closed = entries.filter(e => e.sellPrice !== null && e.buyPrice !== null && e.buyPrice > 0)

  if (closed.length === 0) {
    return {
      totalTrades: entries.length,
      closedTrades: 0,
      winRate: null,
      avgGainPct: null,
      gainYOY: null,
      gainOverall: null,
      bestTrade: null,
      worstTrade: null
    }
  }

  const pcts = closed.map(e => ((e.sellPrice! - e.buyPrice!) / e.buyPrice!) * 100)

  const wins = pcts.filter(p => p >= 0).length
  const winRate = (wins / closed.length) * 100
  const avgGainPct = pcts.reduce((a, b) => a + b, 0) / pcts.length

  const currentYear = new Date().getFullYear()
  const yoyEntries = closed.filter(e => {
    const d = e.buyDatetime || e.createdAt
    return new Date(d).getFullYear() === currentYear
  })
  const yoyPcts = yoyEntries.map(e => ((e.sellPrice! - e.buyPrice!) / e.buyPrice!) * 100)
  const gainYOY = yoyPcts.length > 0 ? yoyPcts.reduce((a, b) => a + b, 0) / yoyPcts.length : null

  const gainOverall = avgGainPct

  const maxIdx = pcts.indexOf(Math.max(...pcts))
  const minIdx = pcts.indexOf(Math.min(...pcts))

  return {
    totalTrades: entries.length,
    closedTrades: closed.length,
    winRate,
    avgGainPct,
    gainYOY,
    gainOverall,
    bestTrade: { asset: closed[maxIdx].asset || 'Untitled', pct: pcts[maxIdx] },
    worstTrade: { asset: closed[minIdx].asset || 'Untitled', pct: pcts[minIdx] }
  }
}

export default function OverviewTab({ profileId }: Props) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(false)

  const load = useCallback(async (pid: string) => {
    setLoading(true)
    try {
      const list = await window.api.journal.list(pid)
      setEntries(list)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!profileId) { setEntries([]); return }
    load(profileId)
  }, [profileId, load])

  if (!profileId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-[#8b949e] text-sm">No profile selected.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-[#8b949e] text-sm">Loading…</p>
      </div>
    )
  }

  const stats = computeStats(entries)

  return (
    <div className="h-full overflow-y-auto p-6">
      <h2 className="text-lg font-semibold text-[#e6edf3] mb-1">Overview</h2>
      <p className="text-xs text-[#8b949e] mb-6">
        {stats.totalTrades} total {stats.totalTrades === 1 ? 'trade' : 'trades'} · {stats.closedTrades} closed
      </p>

      {stats.totalTrades === 0 ? (
        <div className="flex items-center justify-center h-48">
          <p className="text-[#8b949e] text-sm">No trades recorded yet. Head to the Journal tab to add your first trade.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard
            label="Total Trades"
            value={String(stats.totalTrades)}
            sub={`${stats.closedTrades} closed`}
          />
          <StatCard
            label="Win Rate"
            value={stats.winRate !== null ? `${stats.winRate.toFixed(1)}%` : '—'}
            valueColor={stats.winRate !== null ? (stats.winRate >= 50 ? 'text-[#3fb950]' : 'text-[#f85149]') : undefined}
            sub={stats.closedTrades > 0 ? `${Math.round((stats.winRate ?? 0) / 100 * stats.closedTrades)} / ${stats.closedTrades} trades` : undefined}
          />
          <StatCard
            label="Avg Gain / Loss"
            value={stats.avgGainPct !== null ? `${stats.avgGainPct >= 0 ? '+' : ''}${stats.avgGainPct.toFixed(2)}%` : '—'}
            valueColor={stats.avgGainPct !== null ? (stats.avgGainPct >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]') : undefined}
            sub="per closed trade"
          />
          <StatCard
            label={`Gain ${new Date().getFullYear()} (YOY)`}
            value={stats.gainYOY !== null ? `${stats.gainYOY >= 0 ? '+' : ''}${stats.gainYOY.toFixed(2)}%` : '—'}
            valueColor={stats.gainYOY !== null ? (stats.gainYOY >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]') : undefined}
            sub="avg across year's trades"
          />
          <StatCard
            label="Gain Overall"
            value={stats.gainOverall !== null ? `${stats.gainOverall >= 0 ? '+' : ''}${stats.gainOverall.toFixed(2)}%` : '—'}
            valueColor={stats.gainOverall !== null ? (stats.gainOverall >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]') : undefined}
            sub="avg across all trades"
          />
          {stats.bestTrade && (
            <StatCard
              label="Best Trade"
              value={`+${stats.bestTrade.pct.toFixed(2)}%`}
              valueColor="text-[#3fb950]"
              sub={stats.bestTrade.asset}
            />
          )}
          {stats.worstTrade && (
            <StatCard
              label="Worst Trade"
              value={`${stats.worstTrade.pct.toFixed(2)}%`}
              valueColor="text-[#f85149]"
              sub={stats.worstTrade.asset}
            />
          )}
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  valueColor
}: {
  label: string
  value: string
  sub?: string
  valueColor?: string
}) {
  return (
    <div className="bg-surface-800 border border-surface-600 rounded-lg p-4 flex flex-col gap-1">
      <div className="text-[#8b949e] text-xs uppercase tracking-wider">{label}</div>
      <div className={`text-2xl font-semibold ${valueColor ?? 'text-[#e6edf3]'}`}>{value}</div>
      {sub && <div className="text-[10px] text-[#8b949e]">{sub}</div>}
    </div>
  )
}
