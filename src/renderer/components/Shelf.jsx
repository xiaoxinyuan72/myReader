import React, { useState } from 'react'

export default function Shelf({ books, onOpen, onImported }) {
  const [importing, setImporting] = useState(false)

  const handleImport = async () => {
    setImporting(true)
    try {
      const filePath = await window.api.openTxt()
      if (!filePath) return
      const result = await window.api.importBook(filePath)
      if (!result.confident) {
        const enc = window.prompt('无法自动识别编码，请输入编码（如 gbk / utf-8）：', result.book.encoding)
        if (enc) {
          await window.api.deleteBook(result.book.id)
          await window.api.importBook(filePath, enc.trim())
        }
      }
      onImported()
    } finally {
      setImporting(false)
    }
  }

  const handleDelete = async (e, book) => {
    e.stopPropagation()
    if (window.confirm(`确定删除《${book.name}》吗？`)) {
      await window.api.deleteBook(book.id)
      onImported()
    }
  }

  const sorted = [...books].sort((a, b) => b.lastReadAt - a.lastReadAt)

  return (
    <div className="shelf">
      <header className="shelf-header">
        <h1>我的书架</h1>
        <button className="btn-primary" onClick={handleImport} disabled={importing}>
          {importing ? '导入中…' : '+ 导入 TXT'}
        </button>
      </header>
      {sorted.length === 0 ? (
        <div className="empty-state">
          <p>书架还是空的</p>
          <p className="muted">点击右上角「导入 TXT」开始添加书籍</p>
        </div>
      ) : (
        <div className="book-grid">
          {sorted.map(book => (
            <div className="book-card" key={book.id} onClick={() => onOpen(book)}>
              <div className="book-cover">{book.name.replace(/\.txt$/i, '').slice(0, 6)}</div>
              <div className="book-name" title={book.name}>{book.name}</div>
              <div className="book-progress">
                <div className="progress-bar"><div style={{ width: `${Math.round(book.progress * 100)}%` }} /></div>
                <span>{Math.round(book.progress * 100)}%</span>
              </div>
              <button className="btn-delete" onClick={e => handleDelete(e, book)}>删除</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
