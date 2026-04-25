import { useState, useEffect, useCallback } from 'react'
import type { AppSettings, JournalEntry, Profile } from '../../../types'
import JournalTab from './components/Journal/JournalTab'
import StatsPanel from './components/Overview/StatsPanel'
import SettingsDrawer from './components/Settings/SettingsDrawer'

type Tab = 'journal' | 'overview'

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('journal')
  const [settings, setSettings] = useState<AppSettings>({
    activeProfileId: null,
    profiles: []
  })
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [showSettings, setShowSettings] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // ─── Bootstrap ──────────────────────────────────────────────────────────────

  useEffect(() => {
    ;(async () => {
      let s = await window.api.getSettings()

      // Create a default profile on first launch
      if (s.profiles.length === 0) {
        const defaultProfile: Profile = {
          id: crypto.randomUUID(),
          name: 'Default',
          createdAt: new Date().toISOString()
        }
        s = { activeProfileId: defaultProfile.id, profiles: [defaultProfile] }
        await window.api.saveSettings(s)
      }

      // Ensure activeProfileId is valid
      if (
        s.activeProfileId === null ||
        !s.profiles.find((p) => p.id === s.activeProfileId)
      ) {
        s = { ...s, activeProfileId: s.profiles[0].id }
        await window.api.saveSettings(s)
      }

      setSettings(s)
      const e = await window.api.getEntries(s.activeProfileId!)
      setEntries(e)
      setLoaded(true)
    })()
  }, [])

  // ─── Actions ────────────────────────────────────────────────────────────────

  const refreshEntries = useCallback(async () => {
    if (!settings.activeProfileId) return
    const e = await window.api.getEntries(settings.activeProfileId)
    setEntries(e)
  }, [settings.activeProfileId])

  const switchProfile = useCallback(
    async (profileId: string) => {
      const updated = { ...settings, activeProfileId: profileId }
      await window.api.saveSettings(updated)
      setSettings(updated)
      const e = await window.api.getEntries(profileId)
      setEntries(e)
    },
    [settings]
  )

  const handleSettingsChange = useCallback(
    async (updated: AppSettings) => {
      await window.api.saveSettings(updated)
      setSettings(updated)
      if (updated.activeProfileId) {
        const e = await window.api.getEntries(updated.activeProfileId)
        setEntries(e)
      }
    },
    []
  )

  // ─── Loading ─────────────────────────────────────────────────────────────────

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-950 text-gray-400 text-sm">
        Loading…
      </div>
    )
  }

  const activeProfile = settings.profiles.find(
    (p) => p.id === settings.activeProfileId
  )

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white select-none overflow-hidden">
      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <header className="flex items-center gap-1 px-3 h-11 bg-gray-900 border-b border-gray-800 flex-shrink-0 drag-region">
        {/* Tabs */}
        <nav className="flex items-end gap-0.5 h-full pt-1.5">
          {(['journal', 'overview'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={[
                'px-5 py-1.5 text-sm font-medium rounded-t transition-colors capitalize no-drag',
                activeTab === tab
                  ? 'bg-gray-950 text-white'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              ].join(' ')}
            >
              {tab === 'journal' ? 'Journal' : 'Overview'}
            </button>
          ))}
        </nav>

        <div className="flex-1" />

        {/* Profile switcher */}
        {settings.profiles.length > 0 && (
          <div className="relative no-drag">
            <select
              value={settings.activeProfileId ?? ''}
              onChange={(e) => switchProfile(e.target.value)}
              className="bg-gray-800 text-white text-sm px-3 py-1 rounded border border-gray-700 appearance-none pr-7 cursor-pointer hover:border-gray-500 transition-colors focus:outline-none focus:border-blue-500"
            >
              {settings.profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
              ▾
            </span>
          </div>
        )}

        {/* Settings */}
        <button
          onClick={() => setShowSettings(true)}
          title="Settings"
          className="no-drag ml-1 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
      </header>

      {/* ── Main content ────────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'journal' && (
          <JournalTab
            profileId={settings.activeProfileId!}
            entries={entries}
            onRefresh={refreshEntries}
          />
        )}
        {activeTab === 'overview' && <StatsPanel entries={entries} />}
      </main>

      {/* ── Settings drawer ──────────────────────────────────────────────────── */}
      {showSettings && (
        <SettingsDrawer
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSettingsChange={handleSettingsChange}
          onSwitchProfile={switchProfile}
        />
      )}
    </div>
  )
}
