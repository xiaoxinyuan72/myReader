const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  openTxt: () => ipcRenderer.invoke('dialog:openTxt'),
  importBook: (filePath, encoding) => ipcRenderer.invoke('book:import', filePath, encoding),
  listBooks: () => ipcRenderer.invoke('book:list'),
  getContent: (id) => ipcRenderer.invoke('book:content', id),
  saveProgress: (id, progress) => ipcRenderer.invoke('book:progress', id, progress),
  deleteBook: (id) => ipcRenderer.invoke('book:delete', id)
})
