export interface Profile {
  id: string
  name: string
  createdAt: string
}

export interface JournalEntry {
  id: string
  asset: string
  buyPrice: number | null
  stopLoss: number | null
  proposedExit: number | null
  positionSizePct: number | null
  sellPrice: number | null
  buyDatetime: string | null
  sellDatetime: string | null
  buyNotes: string
  sellNotes: string
  buyPhotoPaths: string[]
  sellPhotoPaths: string[]
  createdAt: string
  updatedAt: string
}

export type Tab = 'journal' | 'overview'

// Extend the global Window interface to include our API
declare global {
  interface Window {
    api: {
      window: {
        minimize: () => void
        maximize: () => void
        close: () => void
      }
      profiles: {
        list: () => Promise<Profile[]>
        create: (name: string) => Promise<Profile>
        rename: (id: string, name: string) => Promise<Profile>
        delete: (id: string) => Promise<{ activeProfileId: string | null }>
        getActive: () => Promise<string | null>
        setActive: (id: string) => Promise<string>
      }
      journal: {
        list: (profileId: string) => Promise<JournalEntry[]>
        get: (profileId: string, id: string) => Promise<JournalEntry | null>
        upsert: (profileId: string, entry: Partial<JournalEntry>) => Promise<JournalEntry>
        delete: (profileId: string, id: string) => Promise<boolean>
      }
      dialog: {
        openPhotos: () => Promise<string[]>
      }
      shell: {
        openPath: (filePath: string) => Promise<void>
      }
    }
  }
}
