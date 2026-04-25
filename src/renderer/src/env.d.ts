/// <reference types="vite/client" />

import type { AppSettings, JournalEntry } from '../../../types'

interface Window {
  api: {
    getSettings(): Promise<AppSettings>
    saveSettings(settings: AppSettings): Promise<boolean>
    getEntries(profileId: string): Promise<JournalEntry[]>
    saveEntry(profileId: string, entry: JournalEntry): Promise<boolean>
    deleteEntry(profileId: string, entryId: string): Promise<boolean>
    pickPhotos(): Promise<string[]>
    copyPhoto(profileId: string, sourcePath: string): Promise<string>
  }
}
