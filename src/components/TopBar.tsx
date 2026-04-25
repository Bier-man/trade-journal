import { useState, useRef, useEffect } from 'react'
import { Profile, Tab } from '../types'

interface Props {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  profiles: Profile[]
  activeProfile: Profile | null
  onSwitchProfile: (id: string) => void
  onOpenSettings: () => void
}

export default function TopBar({
  activeTab,
  onTabChange,
  profiles,
  activeProfile,
  onSwitchProfile,
  onOpenSettings
}: Props) {
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className="drag-region flex items-center h-10 bg-surface-800 border-b border-surface-600 px-3 shrink-0">
      {/* Window traffic lights placeholder (frameless window) */}
      <div className="no-drag flex items-center gap-1.5 mr-4">
        <button
          onClick={() => window.api.window.close()}
          className="w-3 h-3 rounded-full bg-[#ff5f57] hover:brightness-90 transition-all"
          title="Close"
        />
        <button
          onClick={() => window.api.window.minimize()}
          className="w-3 h-3 rounded-full bg-[#febc2e] hover:brightness-90 transition-all"
          title="Minimize"
        />
        <button
          onClick={() => window.api.window.maximize()}
          className="w-3 h-3 rounded-full bg-[#28c840] hover:brightness-90 transition-all"
          title="Maximize"
        />
      </div>

      {/* Tab buttons */}
      <nav className="no-drag flex items-center gap-0.5">
        <TabButton active={activeTab === 'journal'} onClick={() => onTabChange('journal')}>
          Journal
        </TabButton>
        <TabButton active={activeTab === 'overview'} onClick={() => onTabChange('overview')}>
          Overview
        </TabButton>
      </nav>

      <div className="flex-1" />

      {/* Profile dropdown */}
      <div className="no-drag relative" ref={profileRef}>
        <button
          onClick={() => setProfileOpen(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1 rounded text-sm text-[#8b949e] hover:text-[#e6edf3] hover:bg-surface-700 transition-colors"
        >
          <span className="max-w-[120px] truncate">
            {activeProfile?.name ?? 'No Profile'}
          </span>
          <ChevronDown className="w-3.5 h-3.5 opacity-60" />
        </button>

        {profileOpen && profiles.length > 0 && (
          <div className="absolute right-0 top-full mt-1 w-48 bg-surface-700 border border-surface-600 rounded-md shadow-xl z-50 py-1">
            {profiles.map(p => (
              <button
                key={p.id}
                onClick={() => { onSwitchProfile(p.id); setProfileOpen(false) }}
                className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${
                  p.id === activeProfile?.id
                    ? 'text-[#e6edf3] bg-surface-600'
                    : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-surface-600'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Settings gear */}
      <button
        onClick={onOpenSettings}
        className="no-drag ml-1 p-1.5 rounded text-[#8b949e] hover:text-[#e6edf3] hover:bg-surface-700 transition-colors"
        title="Settings"
      >
        <GearIcon className="w-4 h-4" />
      </button>
    </header>
  )
}

function TabButton({
  active,
  onClick,
  children
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 text-sm font-medium rounded transition-colors ${
        active
          ? 'text-[#e6edf3] bg-surface-700'
          : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-surface-700'
      }`}
    >
      {children}
    </button>
  )
}

function GearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z" />
      <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.474l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115l.094-.319z" />
    </svg>
  )
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor">
      <path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" />
    </svg>
  )
}
