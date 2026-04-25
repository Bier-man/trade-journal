import { useState } from 'react'
import { Profile } from '../../types'

interface Props {
  open: boolean
  onClose: () => void
  profiles: Profile[]
  activeProfileId: string | null
  onProfilesChange: (profiles: Profile[], newActiveId?: string | null) => void
}

export default function SettingsDrawer({
  open,
  onClose,
  profiles,
  activeProfileId,
  onProfilesChange
}: Props) {
  const [newProfileName, setNewProfileName] = useState('')
  const [creating, setCreating] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  async function handleCreate() {
    const name = newProfileName.trim()
    if (!name) return
    setCreating(true)
    try {
      const created = await window.api.profiles.create(name)
      const updated = [...profiles, created]
      const activeId = activeProfileId ?? created.id
      onProfilesChange(updated, activeId === activeProfileId ? undefined : activeId)
      setNewProfileName('')
    } finally {
      setCreating(false)
    }
  }

  async function handleRename(id: string) {
    const name = renameValue.trim()
    if (!name) { setRenamingId(null); return }
    await window.api.profiles.rename(id, name)
    onProfilesChange(profiles.map(p => p.id === id ? { ...p, name } : p))
    setRenamingId(null)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this profile? All journal entries will be permanently removed.')) return
    const result = await window.api.profiles.delete(id)
    const updated = profiles.filter(p => p.id !== id)
    onProfilesChange(updated, result.activeProfileId)
  }

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`fixed top-10 right-0 h-[calc(100%-2.5rem)] w-80 bg-surface-800 border-l border-surface-600 z-50 flex flex-col shadow-2xl transition-transform duration-200 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-600 shrink-0">
          <h2 className="text-sm font-semibold text-[#e6edf3]">Settings</h2>
          <button
            onClick={onClose}
            className="text-[#8b949e] hover:text-[#e6edf3] transition-colors p-1 rounded hover:bg-surface-700"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Profiles section */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8b949e] mb-3">Profiles</h3>

            {/* Profile list */}
            <div className="space-y-1 mb-4">
              {profiles.length === 0 && (
                <p className="text-[#8b949e] text-xs italic">No profiles yet.</p>
              )}
              {profiles.map(p => (
                <div key={p.id} className={`flex items-center gap-2 p-2 rounded-md group ${p.id === activeProfileId ? 'bg-surface-700' : 'hover:bg-surface-700'}`}>
                  {renamingId === p.id ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={e => setRenameValue(e.target.value)}
                      onBlur={() => handleRename(p.id)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleRename(p.id)
                        if (e.key === 'Escape') setRenamingId(null)
                      }}
                      className="flex-1 bg-surface-900 border border-surface-500 rounded px-2 py-0.5 text-sm text-[#e6edf3] outline-none focus:border-[#58a6ff]"
                    />
                  ) : (
                    <span className="flex-1 text-sm text-[#e6edf3] truncate">{p.name}</span>
                  )}

                  {p.id === activeProfileId && (
                    <span className="text-[10px] text-[#58a6ff] font-medium px-1.5 py-0.5 bg-[#58a6ff]/10 rounded">Active</span>
                  )}

                  <button
                    onClick={() => { setRenamingId(p.id); setRenameValue(p.name) }}
                    title="Rename"
                    className="opacity-0 group-hover:opacity-100 text-[#8b949e] hover:text-[#e6edf3] transition-all p-1 rounded"
                  >
                    <PencilIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    title="Delete"
                    className="opacity-0 group-hover:opacity-100 text-[#8b949e] hover:text-[#f85149] transition-all p-1 rounded"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Create new profile */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New profile name…"
                value={newProfileName}
                onChange={e => setNewProfileName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleCreate() }}
                className="flex-1 bg-surface-900 border border-surface-500 rounded px-3 py-1.5 text-sm text-[#e6edf3] placeholder-[#8b949e] outline-none focus:border-[#58a6ff]"
              />
              <button
                onClick={handleCreate}
                disabled={creating || !newProfileName.trim()}
                className="px-3 py-1.5 bg-[#238636] hover:bg-[#2ea043] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm rounded transition-colors"
              >
                Create
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06z" />
    </svg>
  )
}

function PencilIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61zm1.414 1.06a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354l-1.086-1.086zM11.189 6.25 9.75 4.81 4.547 10.013a.25.25 0 0 0-.063.107l-.652 2.283 2.284-.651a.25.25 0 0 0 .107-.063L11.189 6.25z" />
    </svg>
  )
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M11 1.75V3h2.25a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75ZM4.496 6.675l.66 6.6a.25.25 0 0 0 .249.225h5.19a.25.25 0 0 0 .249-.225l.66-6.6a.75.75 0 0 1 1.492.149l-.66 6.6A1.748 1.748 0 0 1 10.595 15h-5.19a1.75 1.75 0 0 1-1.741-1.575l-.66-6.6a.75.75 0 1 1 1.492-.15ZM6.5 1.75V3h3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25Z" />
    </svg>
  )
}
