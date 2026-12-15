const Store = require('electron-store')
const fs = require('node:fs')
const path = require('node:path')
const { app } = require('electron')

const store = new Store({ name: 'books' })

function booksDir() {
  const dir = path.join(app.getPath('userData'), 'books')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  return dir
}

function contentPath(id) {
  return path.join(booksDir(), `${id}.txt`)
}

function getBooks() {
  return store.get('books', [])
}

function addBook(book) {
  const books = getBooks()
  books.push(book)
  store.set('books', books)
}

function updateBook(id, patch) {
  const books = getBooks().map(b => b.id === id ? { ...b, ...patch } : b)
  store.set('books', books)
}

function removeBook(id) {
  store.set('books', getBooks().filter(b => b.id !== id))
  const p = contentPath(id)
  if (fs.existsSync(p)) fs.unlinkSync(p)
}

function writeContent(id, content) {
  fs.writeFileSync(contentPath(id), content, 'utf-8')
}

function readContent(id) {
  const p = contentPath(id)
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf-8') : ''
}

module.exports = { getBooks, addBook, updateBook, removeBook, writeContent, readContent }
