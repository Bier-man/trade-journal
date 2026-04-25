import {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  protocol,
  shell
} from 'electron'
import { join } from 'path'
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  copyFileSync
} from 'fs'

// Must be called before app.ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: { secure: true, standard: true, supportFetchAPI: true }
  }
])

// ─── Types ────────────────────────────────────────────────────────────────────

interface Profile {
  id: string
  name: string
  createdAt: string
}

interface AppSettings {
  activeProfileId: string | null
  profiles: Profile[]
}

interface JournalEntry {
  id: string
  asset: string
  buyPrice: string
  stopLoss: string
  proposedExit: string
  positionSizePct: string
  sellPrice: string
  buyDatetime: string
  sellDatetime: string
  buyNotes: string
  sellNotes: string
  buyPhotos: string[]
  sellPhotos: string[]
  createdAt: string
  updatedAt: string
}

// ─── Storage helpers ──────────────────────────────────────────────────────────

function getUserData(): string {
  return app.getPath('userData')
}

function getSettingsPath(): string {
  return join(getUserData(), 'settings.json')
}

function getEntriesPath(profileId: string): string {
  return join(getUserData(), 'profiles', profileId, 'entries.json')
}

function readSettings(): AppSettings {
  const p = getSettingsPath()
  if (!existsSync(p)) {
    return { activeProfileId: null, profiles: [] }
  }
  try {
    return JSON.parse(readFileSync(p, 'utf-8')) as AppSettings
  } catch {
    return { activeProfileId: null, profiles: [] }
  }
}

function writeSettings(settings: AppSettings): void {
  writeFileSync(getSettingsPath(), JSON.stringify(settings, null, 2), 'utf-8')
}

function readEntries(profileId: string): JournalEntry[] {
  const p = getEntriesPath(profileId)
  if (!existsSync(p)) return []
  try {
    return JSON.parse(readFileSync(p, 'utf-8')) as JournalEntry[]
  } catch {
    return []
  }
}

function writeEntries(profileId: string, entries: JournalEntry[]): void {
  const dir = join(getUserData(), 'profiles', profileId)
  mkdirSync(dir, { recursive: true })
  writeFileSync(getEntriesPath(profileId), JSON.stringify(entries, null, 2), 'utf-8')
}

function ensurePhotosDir(profileId: string): string {
  const dir = join(getUserData(), 'profiles', profileId, 'photos')
  mkdirSync(dir, { recursive: true })
  return dir
}

// ─── IPC handlers ─────────────────────────────────────────────────────────────

ipcMain.handle('get-settings', (): AppSettings => {
  return readSettings()
})

ipcMain.handle('save-settings', (_event, settings: AppSettings): boolean => {
  writeSettings(settings)
  return true
})

ipcMain.handle('get-entries', (_event, profileId: string): JournalEntry[] => {
  return readEntries(profileId)
})

ipcMain.handle(
  'save-entry',
  (_event, profileId: string, entry: JournalEntry): boolean => {
    const entries = readEntries(profileId)
    const idx = entries.findIndex((e) => e.id === entry.id)
    const now = new Date().toISOString()
    if (idx >= 0) {
      entries[idx] = { ...entry, updatedAt: now }
    } else {
      entries.unshift({ ...entry, createdAt: now, updatedAt: now })
    }
    writeEntries(profileId, entries)
    return true
  }
)

ipcMain.handle(
  'delete-entry',
  (_event, profileId: string, entryId: string): boolean => {
    const entries = readEntries(profileId).filter((e) => e.id !== entryId)
    writeEntries(profileId, entries)
    return true
  }
)

ipcMain.handle('pick-photos', async (event): Promise<string[]> => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return []
  const result = await dialog.showOpenDialog(win, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      {
        name: 'Images',
        extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp']
      }
    ]
  })
  return result.filePaths
})

ipcMain.handle(
  'copy-photo',
  (_event, profileId: string, sourcePath: string): string => {
    const photosDir = ensurePhotosDir(profileId)
    const ext = sourcePath.split('.').pop()?.toLowerCase() || 'jpg'
    const filename = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
    const destPath = join(photosDir, filename)
    copyFileSync(sourcePath, destPath)
    // Return forward-slash relative path (used as app://localhost/{path})
    return `profiles/${profileId}/photos/${filename}`
  }
)

ipcMain.handle('open-external', (_event, url: string): void => {
  shell.openExternal(url)
})

// ─── Protocol handler ─────────────────────────────────────────────────────────

function getMimeType(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() || ''
  const map: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    bmp: 'image/bmp'
  }
  return map[ext] || 'application/octet-stream'
}

// ─── Window ───────────────────────────────────────────────────────────────────

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0d1117',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    },
    title: 'Trade Journal',
    show: false
  })

  win.once('ready-to-show', () => win.show())

  if (process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// ─── App lifecycle ────────────────────────────────────────────────────────────

app.whenReady().then(() => {
  // Serve user-data files via app://localhost/<relative-path>
  protocol.handle('app', (request) => {
    try {
      const url = new URL(request.url)
      const relativePath = decodeURIComponent(url.pathname.slice(1))
      const filePath = join(getUserData(), relativePath)
      if (!existsSync(filePath)) {
        return new Response('Not Found', { status: 404 })
      }
      const data = readFileSync(filePath)
      return new Response(data, {
        headers: { 'Content-Type': getMimeType(filePath) }
      })
    } catch {
      return new Response('Error', { status: 500 })
    }
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
