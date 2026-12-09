import { contextBridge, ipcRenderer } from 'electron';
import type { ProjectHubApi } from '@shared/types/ipc';

const api: ProjectHubApi = {
  projects: {
    list: (filter) => ipcRenderer.invoke('projects:list', filter),
    getById: (id) => ipcRenderer.invoke('projects:getById', id),
    create: (input) => ipcRenderer.invoke('projects:create', input),
    update: (id, input) => ipcRenderer.invoke('projects:update', id, input),
    archive: (id) => ipcRenderer.invoke('projects:archive', id),
    hardDelete: (id) => ipcRenderer.invoke('projects:hardDelete', id)
  },
  categories: {
    list: (group) => ipcRenderer.invoke('categories:list', group),
    create: (input) => ipcRenderer.invoke('categories:create', input),
    update: (id, input) => ipcRenderer.invoke('categories:update', id, input),
    remove: (id) => ipcRenderer.invoke('categories:remove', id)
  },
  launchers: {
    list: () => ipcRenderer.invoke('launchers:list'),
    upsert: (input) => ipcRenderer.invoke('launchers:upsert', input),
    remove: (id) => ipcRenderer.invoke('launchers:remove', id),
    openFolder: (folderPath) => ipcRenderer.invoke('launchers:openFolder', folderPath),
    openWithLauncher: (launcherId, folderPath) =>
      ipcRenderer.invoke('launchers:openWithLauncher', launcherId, folderPath),
    validatePath: (targetPath) => ipcRenderer.invoke('launchers:validatePath', targetPath)
  },
  dashboard: {
    getSummary: () => ipcRenderer.invoke('dashboard:getSummary')
  },
  settings: {
    getAll: () => ipcRenderer.invoke('settings:getAll'),
    update: (partial) => ipcRenderer.invoke('settings:update', partial)
  },
  importExport: {
    previewExcel: (filePath) => ipcRenderer.invoke('importExport:previewExcel', filePath),
    importExcel: (filePath) => ipcRenderer.invoke('importExport:importExcel', filePath)
  },
  dialog: {
    selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
    selectFile: (filters) => ipcRenderer.invoke('dialog:selectFile', filters)
  }
};

contextBridge.exposeInMainWorld('projectHub', api);
