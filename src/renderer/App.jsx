import React, { useState, useEffect } from 'react'
import Shelf from './components/Shelf.jsx'
import Reader from './components/Reader.jsx'

export default function App() {
  const [books, setBooks] = useState([])
  const [currentBook, setCurrentBook] = useState(null)
  const [theme, setTheme] = useState(() => localStorage.getItem('reader-theme') || 'light')

  const refreshBooks = async () => {
    const list = await window.api.listBooks()
    setBooks(list)
  }

  useEffect(() => { refreshBooks() }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('reader-theme', theme)
  }, [theme])

  return (
    <div className="app">
      {currentBook ? (
        <Reader
          book={currentBook}
          theme={theme}
          onToggleTheme={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
          onBack={() => { refreshBooks(); setCurrentBook(null) }}
        />
      ) : (
        <Shelf books={books} onOpen={setCurrentBook} onImported={refreshBooks} />
      )}
    </div>
  )
}
