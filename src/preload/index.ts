import { contextBridge, ipcRenderer } from 'electron'
import type { AppSettings, JournalEntry } from '../types'

contextBridge.exposeInMainWorld('api', {
  getSettings: (): Promise<AppSettings> =>
    ipcRenderer.invoke('get-settings'),

  saveSettings: (settings: AppSettings): Promise<boolean> =>
    ipcRenderer.invoke('save-settings', settings),

  getEntries: (profileId: string): Promise<JournalEntry[]> =>
    ipcRenderer.invoke('get-entries', profileId),

  saveEntry: (profileId: string, entry: JournalEntry): Promise<boolean> =>
    ipcRenderer.invoke('save-entry', profileId, entry),

  deleteEntry: (profileId: string, entryId: string): Promise<boolean> =>
    ipcRenderer.invoke('delete-entry', profileId, entryId),

  pickPhotos: (): Promise<string[]> =>
    ipcRenderer.invoke('pick-photos'),

  copyPhoto: (profileId: string, sourcePath: string): Promise<string> =>
    ipcRenderer.invoke('copy-photo', profileId, sourcePath)
})
