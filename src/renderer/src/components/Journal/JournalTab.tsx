import { useState, useCallback } from 'react'
import type { JournalEntry } from '../../../../../types'
import Sidebar from './Sidebar'
import EntryForm from './EntryForm'
import EntryView from './EntryView'

interface Props {
  profileId: string
  entries: JournalEntry[]
  onRefresh: () => Promise<void>
}

function makeBlankEntry(): JournalEntry {
  return {
    id: crypto.randomUUID(),
    asset: '',
    buyPrice: '',
    stopLoss: '',
    proposedExit: '',
    positionSizePct: '',
    sellPrice: '',
    buyDatetime: '',
    sellDatetime: '',
    buyNotes: '',
    sellNotes: '',
    buyPhotos: [],
    sellPhotos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
}

export default function JournalTab({ profileId, entries, onRefresh }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null)

  const selectedEntry = entries.find((e) => e.id === selectedId) ?? null

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleAdd = useCallback(() => {
    const blank = makeBlankEntry()
    setEditingEntry(blank)
    setSelectedId(blank.id)
    setIsEditing(true)
  }, [])

  const handleSelectEntry = useCallback((id: string) => {
    setSelectedId(id)
    setIsEditing(false)
    setEditingEntry(null)
  }, [])

  const handleEdit = useCallback((entry: JournalEntry) => {
    setEditingEntry({ ...entry })
    setIsEditing(true)
  }, [])

  const handleSave = useCallback(
    async (entry: JournalEntry) => {
      await window.api.saveEntry(profileId, entry)
      await onRefresh()
      setSelectedId(entry.id)
      setIsEditing(false)
      setEditingEntry(null)
    },
    [profileId, onRefresh]
  )

  const handleDelete = useCallback(
    async (id: string) => {
      await window.api.deleteEntry(profileId, id)
      await onRefresh()
      setSelectedId(null)
      setIsEditing(false)
      setEditingEntry(null)
    },
    [profileId, onRefresh]
  )

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false)
    setEditingEntry(null)
    // If the entry was never saved, deselect it
    if (editingEntry && !entries.find((e) => e.id === editingEntry.id)) {
      setSelectedId(null)
    }
  }, [editingEntry, entries])

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-full">
      <Sidebar
        entries={entries}
        selectedId={selectedId}
        onSelect={handleSelectEntry}
        onAdd={handleAdd}
      />

      <div className="flex-1 overflow-y-auto bg-gray-950">
        {isEditing && editingEntry ? (
          <EntryForm
            key={editingEntry.id}
            entry={editingEntry}
            profileId={profileId}
            onSave={handleSave}
            onDelete={handleDelete}
            onCancel={handleCancelEdit}
          />
        ) : selectedEntry ? (
          <EntryView
            key={selectedEntry.id}
            entry={selectedEntry}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : (
          <EmptyState onAdd={handleAdd} />
        )}
      </div>
    </div>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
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
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="12" y1="18" x2="12" y2="12" />
        <line x1="9" y1="15" x2="15" y2="15" />
      </svg>
      <div className="text-center">
        <p className="text-base">No entry selected</p>
        <p className="text-sm mt-1">
          Select an entry from the left or{' '}
          <button
            onClick={onAdd}
            className="text-blue-400 hover:text-blue-300 underline"
          >
            add a new one
          </button>
        </p>
      </div>
    </div>
  )
}
