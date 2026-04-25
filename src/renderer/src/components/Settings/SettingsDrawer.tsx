import { useState, useRef, useEffect } from 'react'
import type { AppSettings, Profile } from '../../../../../types'
import ConfirmModal from '../ConfirmModal'

interface Props {
  settings: AppSettings
  onClose: () => void
  onSettingsChange: (settings: AppSettings) => Promise<void>
  onSwitchProfile: (profileId: string) => Promise<void>
}

export default function SettingsDrawer({
  settings,
  onClose,
  onSettingsChange,
  onSwitchProfile
}: Props) {
  const [profiles, setProfiles] = useState<Profile[]>(settings.profiles)
  const [activeId, setActiveId] = useState<string | null>(settings.activeProfileId)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null)
  const editInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus()
      editInputRef.current.select()
    }
  }, [editingId])

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  async function persist(newProfiles: Profile[], newActiveId: string | null) {
    const updated: AppSettings = {
      ...settings,
      profiles: newProfiles,
      activeProfileId: newActiveId
    }
    await onSettingsChange(updated)
    setProfiles(newProfiles)
    setActiveId(newActiveId)
  }

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleAddProfile = async () => {
    const newProfile: Profile = {
      id: crypto.randomUUID(),
      name: 'New Profile',
      createdAt: new Date().toISOString()
    }
    const newProfiles = [...profiles, newProfile]
    await persist(newProfiles, activeId)
    // Open edit immediately for the new profile
    setEditingId(newProfile.id)
    setEditName(newProfile.name)
  }

  const startEdit = (p: Profile) => {
    setEditingId(p.id)
    setEditName(p.name)
  }

  const saveEdit = async () => {
    if (!editingId) return
    const trimmed = editName.trim() || 'Unnamed'
    const newProfiles = profiles.map((p) =>
      p.id === editingId ? { ...p, name: trimmed } : p
    )
    await persist(newProfiles, activeId)
    setEditingId(null)
  }

  const cancelEdit = () => setEditingId(null)

  const handleSwitch = async (id: string) => {
    await onSwitchProfile(id)
    setActiveId(id)
  }

  const handleDelete = async (id: string) => {
    if (profiles.length <= 1) return
    const newProfiles = profiles.filter((p) => p.id !== id)
    const newActiveId = activeId === id ? newProfiles[0].id : activeId
    await persist(newProfiles, newActiveId)
    if (newActiveId !== activeId) {
      await onSwitchProfile(newActiveId!)
    }
    setDeleteTargetId(null)
  }

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div
      className="fixed inset-0 z-40 flex"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* Backdrop */}
      <div className="flex-1 bg-black/40" onClick={onClose} />

      {/* Drawer */}
      <aside className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 flex-shrink-0">
          <h2 className="text-white font-semibold">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white w-7 h-7 flex items-center justify-center rounded hover:bg-gray-800 text-xl leading-none transition-colors"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* ── Profiles section ──────────────────────────────────────────────── */}
          <div className="mb-2">
            <div className="flex items-center justify-between mb-3">
              <span className="label">Profiles</span>
              <span className="text-gray-600 text-xs">
                {profiles.length} profile{profiles.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="space-y-2">
              {profiles.map((profile) => {
                const isActive = profile.id === activeId
                const isEditing = editingId === profile.id

                return (
                  <div
                    key={profile.id}
                    className={[
                      'rounded-lg border transition-colors',
                      isActive
                        ? 'border-blue-600 bg-blue-950/30'
                        : 'border-gray-700 bg-gray-800'
                    ].join(' ')}
                  >
                    {isEditing ? (
                      /* Edit mode */
                      <div className="flex items-center gap-2 px-3 py-2">
                        <input
                          ref={editInputRef}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit()
                            if (e.key === 'Escape') cancelEdit()
                          }}
                          className="flex-1 bg-gray-700 text-white px-2 py-1 rounded border border-gray-600 focus:outline-none focus:border-blue-500 text-sm"
                          maxLength={50}
                        />
                        <button
                          onClick={saveEdit}
                          className="text-green-400 hover:text-green-300 text-xs font-semibold"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="text-gray-500 hover:text-gray-300 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      /* Display mode */
                      <div className="flex items-center gap-2 px-3 py-2.5">
                        {/* Active indicator dot */}
                        <div
                          className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            isActive ? 'bg-blue-500' : 'bg-gray-700'
                          }`}
                        />

                        {/* Profile name (click to switch) */}
                        <button
                          onClick={() => handleSwitch(profile.id)}
                          className={`flex-1 text-left text-sm font-medium truncate ${
                            isActive ? 'text-white' : 'text-gray-300 hover:text-white'
                          }`}
                        >
                          {profile.name}
                          {isActive && (
                            <span className="ml-2 text-blue-400 text-xs font-normal">
                              active
                            </span>
                          )}
                        </button>

                        {/* Actions */}
                        <button
                          onClick={() => startEdit(profile)}
                          title="Rename"
                          className="text-gray-500 hover:text-gray-300 text-xs px-1 py-0.5 rounded hover:bg-gray-700 transition-colors"
                        >
                          Rename
                        </button>
                        {profiles.length > 1 && (
                          <button
                            onClick={() => setDeleteTargetId(profile.id)}
                            title="Delete profile"
                            className="text-gray-600 hover:text-red-400 text-xs px-1 py-0.5 rounded hover:bg-gray-700 transition-colors"
                          >
                            Del
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Add profile button */}
            <button
              onClick={handleAddProfile}
              className="mt-3 w-full py-2 border border-dashed border-gray-700 hover:border-gray-500 rounded-lg text-gray-500 hover:text-gray-300 text-sm transition-colors"
            >
              + Add Profile
            </button>

            <p className="text-gray-600 text-xs mt-3 leading-relaxed">
              Profiles keep journal entries separate. Use them to track
              different exchanges or strategies.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-800 flex-shrink-0">
          <p className="text-gray-600 text-xs">Trade Journal v1.0.0</p>
        </div>
      </aside>

      {/* Delete profile confirmation */}
      {deleteTargetId && (
        <ConfirmModal
          title="Delete Profile?"
          message={`Are you sure you want to delete "${
            profiles.find((p) => p.id === deleteTargetId)?.name ?? 'this profile'
          }"? Journal entries on disk are not removed but will become inaccessible.`}
          confirmLabel="Delete Profile"
          confirmClassName="btn-danger"
          onConfirm={() => handleDelete(deleteTargetId)}
          onCancel={() => setDeleteTargetId(null)}
        />
      )}
    </div>
  )
}
