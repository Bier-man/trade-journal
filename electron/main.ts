import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import { join, basename } from 'path'
import Database from 'better-sqlite3'
import Store from 'electron-store'
import fs from 'fs'

// ── App-level settings store ──────────────────────────────────────────────────
interface AppSettings {
  activeProfileId: string | null
  profiles: Array<{ id: string; name: string; createdAt: string }>
}

const appStore = new Store<AppSettings>({
  defaults: {
    activeProfileId: null,
    profiles: []
  }
})

// ── DB cache: one connection per profile ──────────────────────────────────────
const dbCache = new Map<string, Database.Database>()

function getProfileDbPath(profileId: string): string {
  const dataDir = join(app.getPath('userData'), 'profiles')
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
  return join(dataDir, `${profileId}.db`)
}

function getDb(profileId: string): Database.Database {
  if (dbCache.has(profileId)) return dbCache.get(profileId)!

  const db = new Database(getProfileDbPath(profileId))
  db.pragma('journal_mode = WAL')

  db.exec(`
    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      asset TEXT NOT NULL DEFAULT '',
      buy_price REAL,
      stop_loss REAL,
      proposed_exit REAL,
      position_size_pct REAL,
      sell_price REAL,
      buy_datetime TEXT,
      sell_datetime TEXT,
      buy_notes TEXT DEFAULT '',
      sell_notes TEXT DEFAULT '',
      buy_photo_paths TEXT DEFAULT '[]',
      sell_photo_paths TEXT DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `)

  dbCache.set(profileId, db)
  return db
}

// ── Window ────────────────────────────────────────────────────────────────────
let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0d1117',
    titleBarStyle: 'hidden',
    frame: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  mainWindow.on('closed', () => { mainWindow = null })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// ── Window controls IPC ───────────────────────────────────────────────────────
ipcMain.on('window:minimize', () => mainWindow?.minimize())
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize()
  else mainWindow?.maximize()
})
ipcMain.on('window:close', () => mainWindow?.close())

// ── Profile IPC ───────────────────────────────────────────────────────────────
ipcMain.handle('profiles:list', () => appStore.get('profiles'))

ipcMain.handle('profiles:create', (_e, name: string) => {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const profile = { id, name, createdAt: now }
  const profiles = appStore.get('profiles')
  profiles.push(profile)
  appStore.set('profiles', profiles)
  if (!appStore.get('activeProfileId')) appStore.set('activeProfileId', id)
  getDb(id)
  return profile
})

ipcMain.handle('profiles:rename', (_e, id: string, name: string) => {
  const profiles = appStore.get('profiles').map(p => p.id === id ? { ...p, name } : p)
  appStore.set('profiles', profiles)
  return profiles.find(p => p.id === id)
})

ipcMain.handle('profiles:delete', (_e, id: string) => {
  const profiles = appStore.get('profiles').filter(p => p.id !== id)
  appStore.set('profiles', profiles)
  if (appStore.get('activeProfileId') === id) {
    appStore.set('activeProfileId', profiles[0]?.id ?? null)
  }
  const db = dbCache.get(id)
  if (db) { db.close(); dbCache.delete(id) }
  const dbPath = getProfileDbPath(id)
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath)
  return { activeProfileId: appStore.get('activeProfileId') }
})

ipcMain.handle('profiles:getActive', () => appStore.get('activeProfileId'))

ipcMain.handle('profiles:setActive', (_e, id: string) => {
  appStore.set('activeProfileId', id)
  return id
})

// ── Journal IPC ───────────────────────────────────────────────────────────────
ipcMain.handle('journal:list', (_e, profileId: string) => {
  const db = getDb(profileId)
  const rows = db.prepare('SELECT * FROM journal_entries ORDER BY created_at DESC').all()
  return rows.map(deserializeEntry)
})

ipcMain.handle('journal:get', (_e, profileId: string, id: string) => {
  const db = getDb(profileId)
  const row = db.prepare('SELECT * FROM journal_entries WHERE id = ?').get(id)
  return row ? deserializeEntry(row) : null
})

ipcMain.handle('journal:upsert', (_e, profileId: string, entry: Record<string, unknown>) => {
  const db = getDb(profileId)
  const now = new Date().toISOString()
  const id = (entry.id as string) || crypto.randomUUID()
  db.prepare(`
    INSERT INTO journal_entries
      (id, asset, buy_price, stop_loss, proposed_exit, position_size_pct,
       sell_price, buy_datetime, sell_datetime, buy_notes, sell_notes,
       buy_photo_paths, sell_photo_paths, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      asset=excluded.asset, buy_price=excluded.buy_price,
      stop_loss=excluded.stop_loss, proposed_exit=excluded.proposed_exit,
      position_size_pct=excluded.position_size_pct, sell_price=excluded.sell_price,
      buy_datetime=excluded.buy_datetime, sell_datetime=excluded.sell_datetime,
      buy_notes=excluded.buy_notes, sell_notes=excluded.sell_notes,
      buy_photo_paths=excluded.buy_photo_paths, sell_photo_paths=excluded.sell_photo_paths,
      updated_at=excluded.updated_at
  `).run(
    id,
    entry.asset ?? '',
    entry.buyPrice ?? null,
    entry.stopLoss ?? null,
    entry.proposedExit ?? null,
    entry.positionSizePct ?? null,
    entry.sellPrice ?? null,
    entry.buyDatetime ?? null,
    entry.sellDatetime ?? null,
    entry.buyNotes ?? '',
    entry.sellNotes ?? '',
    JSON.stringify(entry.buyPhotoPaths ?? []),
    JSON.stringify(entry.sellPhotoPaths ?? []),
    (entry.createdAt as string) ?? now,
    now
  )
  return { ...entry, id, updatedAt: now }
})

ipcMain.handle('journal:delete', (_e, profileId: string, id: string) => {
  const db = getDb(profileId)
  db.prepare('DELETE FROM journal_entries WHERE id = ?').run(id)
  return true
})

// ── File picker IPC ───────────────────────────────────────────────────────────
ipcMain.handle('dialog:openPhotos', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] }]
  })
  if (result.canceled) return []

  const dataDir = join(app.getPath('userData'), 'photos')
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

  return result.filePaths.map(srcPath => {
    const filename = `${Date.now()}_${basename(srcPath)}`
    const destPath = join(dataDir, filename)
    fs.copyFileSync(srcPath, destPath)
    return destPath
  })
})

ipcMain.handle('shell:openPath', (_e, filePath: string) => shell.openPath(filePath))

// ── Helpers ───────────────────────────────────────────────────────────────────
function deserializeEntry(row: Record<string, unknown>) {
  return {
    id: row.id,
    asset: row.asset,
    buyPrice: row.buy_price,
    stopLoss: row.stop_loss,
    proposedExit: row.proposed_exit,
    positionSizePct: row.position_size_pct,
    sellPrice: row.sell_price,
    buyDatetime: row.buy_datetime,
    sellDatetime: row.sell_datetime,
    buyNotes: row.buy_notes,
    sellNotes: row.sell_notes,
    buyPhotoPaths: JSON.parse((row.buy_photo_paths as string) || '[]'),
    sellPhotoPaths: JSON.parse((row.sell_photo_paths as string) || '[]'),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}
