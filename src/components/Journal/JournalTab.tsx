import { useState, useEffect, useCallback } from 'react'
import { JournalEntry } from '../../types'
import Sidebar from './Sidebar'
import EntryForm from './EntryForm'
import EntryView from './EntryView'

type Mode = 'idle' | 'view' | 'edit' | 'new'

interface Props {
  profileId: string | null
}

export default function JournalTab({ profileId }: Props) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('idle')
  const [loading, setLoading] = useState(false)

  const loadEntries = useCallback(async (pid: string) => {
    setLoading(true)
    try {
      const list = await window.api.journal.list(pid)
      setEntries(list)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!profileId) {
      setEntries([])
      setSelectedId(null)
      setMode('idle')
      return
    }
    loadEntries(profileId).then(() => {
      setSelectedId(null)
      setMode('idle')
    })
  }, [profileId, loadEntries])

  const selectedEntry = entries.find(e => e.id === selectedId) ?? null

  function handleSelect(id: string) {
    setSelectedId(id)
    setMode('view')
  }

  function handleAdd() {
    setSelectedId(null)
    setMode('new')
  }

  async function handleSave(data: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) {
    if (!profileId) return
    const payload = selectedId
      ? { ...data, id: selectedId }
      : data
    const saved = await window.api.journal.upsert(profileId, payload)
    await loadEntries(profileId)
    setSelectedId(saved.id as string)
    setMode('view')
  }

  async function handleDelete() {
    if (!profileId || !selectedId) return
    if (!confirm('Delete this trade entry? This cannot be undone.')) return
    await window.api.journal.delete(profileId, selectedId)
    await loadEntries(profileId)
    setSelectedId(null)
    setMode('idle')
  }

  if (!profileId) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-[#8b949e] text-sm mb-3">No profile selected.</p>
          <p className="text-[#8b949e] text-xs">Open Settings (⚙) to create a profile.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full">
      <Sidebar
        entries={entries}
        selectedId={selectedId}
        onSelect={handleSelect}
        onAdd={handleAdd}
      />

      <section className="flex-1 overflow-hidden flex flex-col">
        {loading && (
          <div className="flex-1 flex items-center justify-center">
            <span className="text-[#8b949e] text-sm">Loading…</span>
          </div>
        )}

        {!loading && mode === 'idle' && (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-[#8b949e] text-sm">Select or create a trade entry.</p>
          </div>
        )}

        {!loading && mode === 'new' && (
          <EntryForm
            entry={null}
            onSave={handleSave}
            onCancel={() => setMode('idle')}
          />
        )}

        {!loading && mode === 'edit' && selectedEntry && (
          <EntryForm
            entry={selectedEntry}
            onSave={handleSave}
            onDelete={handleDelete}
            onCancel={() => setMode('view')}
          />
        )}

        {!loading && mode === 'view' && selectedEntry && (
          <EntryView
            entry={selectedEntry}
            onEdit={() => setMode('edit')}
            onDelete={handleDelete}
          />
        )}

        {!loading && mode === 'view' && !selectedEntry && (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-[#8b949e] text-sm">Select or create a trade entry.</p>
          </div>
        )}
      </section>
    </div>
  )
}
