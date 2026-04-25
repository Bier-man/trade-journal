import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Window controls
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close')
  },

  // Profile management
  profiles: {
    list: () => ipcRenderer.invoke('profiles:list'),
    create: (name: string) => ipcRenderer.invoke('profiles:create', name),
    rename: (id: string, name: string) => ipcRenderer.invoke('profiles:rename', id, name),
    delete: (id: string) => ipcRenderer.invoke('profiles:delete', id),
    getActive: () => ipcRenderer.invoke('profiles:getActive'),
    setActive: (id: string) => ipcRenderer.invoke('profiles:setActive', id)
  },

  // Journal entries
  journal: {
    list: (profileId: string) => ipcRenderer.invoke('journal:list', profileId),
    get: (profileId: string, id: string) => ipcRenderer.invoke('journal:get', profileId, id),
    upsert: (profileId: string, entry: object) => ipcRenderer.invoke('journal:upsert', profileId, entry),
    delete: (profileId: string, id: string) => ipcRenderer.invoke('journal:delete', profileId, id)
  },

  // File / shell
  dialog: {
    openPhotos: () => ipcRenderer.invoke('dialog:openPhotos')
  },
  shell: {
    openPath: (filePath: string) => ipcRenderer.invoke('shell:openPath', filePath)
  }
}

contextBridge.exposeInMainWorld('api', api)

export type API = typeof api
