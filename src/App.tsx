import { useState, useEffect, useCallback } from 'react'
import { Profile, Tab } from './types'
import TopBar from './components/TopBar'
import JournalTab from './components/Journal/JournalTab'
import OverviewTab from './components/Overview/OverviewTab'
import SettingsDrawer from './components/Settings/SettingsDrawer'

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('journal')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfiles = useCallback(async () => {
    try {
      const [profileList, activeId] = await Promise.all([
        window.api.profiles.list(),
        window.api.profiles.getActive()
      ])
      setProfiles(profileList)
      setActiveProfileId(activeId)
    } catch (err) {
      console.error('Failed to load profiles:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProfiles()
  }, [loadProfiles])

  const handleSwitchProfile = useCallback(async (id: string) => {
    await window.api.profiles.setActive(id)
    setActiveProfileId(id)
  }, [])

  const activeProfile = profiles.find(p => p.id === activeProfileId) ?? null

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-surface-900">
        <div className="text-surface-500 text-sm">Loading…</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-surface-900 text-[#e6edf3] select-none">
      <TopBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        profiles={profiles}
        activeProfile={activeProfile}
        onSwitchProfile={handleSwitchProfile}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 overflow-hidden">
        {activeTab === 'journal' && (
          <JournalTab profileId={activeProfileId} />
        )}
        {activeTab === 'overview' && (
          <OverviewTab profileId={activeProfileId} />
        )}
      </main>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onProfilesChange={(updated, newActiveId) => {
          setProfiles(updated)
          if (newActiveId !== undefined) setActiveProfileId(newActiveId)
        }}
      />
    </div>
  )
}
