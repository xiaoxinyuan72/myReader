const { ipcMain, dialog } = require('electron')
const { randomUUID } = require('node:crypto')
const { importTxt } = require('./importer.cjs')
const { getBooks, addBook, updateBook, removeBook, writeContent, readContent } = require('./store.cjs')

function registerIpcHandlers() {
  ipcMain.handle('dialog:openTxt', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Text files', extensions: ['txt'] }]
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('book:import', async (_event, filePath, encodingOverride) => {
    const imported = importTxt(filePath, encodingOverride)
    const book = {
      id: randomUUID(),
      name: filePath.split(/[\\/]/).pop(),
      encoding: imported.encoding,
      chapters: imported.chapters,
      progress: 0,
      createdAt: Date.now(),
      lastReadAt: Date.now()
    }
    writeContent(book.id, imported.content)
    addBook(book)
    return { book, confident: imported.confident }
  })

  ipcMain.handle('book:list', async () => getBooks())

  ipcMain.handle('book:content', async (_event, id) => readContent(id))

  ipcMain.handle('book:progress', async (_event, id, progress) => {
    updateBook(id, { progress, lastReadAt: Date.now() })
  })

  ipcMain.handle('book:delete', async (_event, id) => removeBook(id))
}

module.exports = { registerIpcHandlers }
