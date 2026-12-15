import React, { useState, useEffect, useRef, useMemo } from 'react'
import { calcProgress, restoreScrollTop } from '../progress.js'

const FONT_MIN = 12, FONT_MAX = 32
const LINE_MIN = 1.4, LINE_MAX = 2.4

export default function Reader({ book, theme, onToggleTheme, onBack }) {
  const [content, setContent] = useState('')
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('reader-font') || 18))
  const [lineHeight, setLineHeight] = useState(() => Number(localStorage.getItem('reader-line') || 1.8))
  const [showToc, setShowToc] = useState(false)
  const scrollRef = useRef(null)
  const saveTimer = useRef(null)

  useEffect(() => {
    window.api.getContent(book.id).then(text => {
      setContent(text)
      const scroller = scrollRef.current
      if (scroller && book.progress > 0) {
        requestAnimationFrame(() => {
          scroller.scrollTop = restoreScrollTop(book.progress, scroller.scrollHeight, scroller.clientHeight)
        })
      }
    })
  }, [book.id])

  useEffect(() => { localStorage.setItem('reader-font', fontSize) }, [fontSize])
  useEffect(() => { localStorage.setItem('reader-line', lineHeight) }, [lineHeight])

  const paragraphs = useMemo(() => content.split(/\n+/).filter(p => p.trim()), [content])

  const handleScroll = () => {
    const scroller = scrollRef.current
    if (!scroller) return
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      const progress = calcProgress(scroller.scrollTop, scroller.scrollHeight, scroller.clientHeight)
      window.api.saveProgress(book.id, progress)
    }, 300)
  }

  const jumpTo = offset => {
    const scroller = scrollRef.current
    if (!scroller) return
    const ratio = content.length > 0 ? offset / content.length : 0
    scroller.scrollTop = restoreScrollTop(ratio, scroller.scrollHeight, scroller.clientHeight)
    setShowToc(false)
  }

  const handleKeyDown = e => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      scrollRef.current?.scrollBy({ top: 400, behavior: 'smooth' })
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      scrollRef.current?.scrollBy({ top: -400, behavior: 'smooth' })
    } else if (e.key === 'Escape') {
      onBack()
    }
  }

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  })

  return (
    <div className="reader">
      <header className="reader-header">
        <button className="btn-ghost" onClick={onBack}>← 书架</button>
        <span className="reader-title" title={book.name}>{book.name}</span>
        <div className="reader-actions">
          <button className="btn-ghost" onClick={onToggleTheme}>{theme === 'light' ? '夜间' : '日间'}</button>
          <button className="btn-ghost" onClick={() => setShowToc(v => !v)}>目录</button>
        </div>
      </header>

      <div className="reader-toolbar">
        <label>字号
          <input type="range" min={FONT_MIN} max={FONT_MAX} value={fontSize}
            onChange={e => setFontSize(Number(e.target.value))} />
          <span>{fontSize}</span>
        </label>
        <label>行距
          <input type="range" min={LINE_MIN} max={LINE_MAX} step={0.1} value={lineHeight}
            onChange={e => setLineHeight(Number(e.target.value))} />
          <span>{lineHeight.toFixed(1)}</span>
        </label>
      </div>

      {showToc && (
        <aside className="toc">
          <div className="toc-title">目录</div>
          {book.chapters.length === 0 ? (
            <div className="toc-empty">未识别到章节</div>
          ) : (
            book.chapters.map((ch, i) => (
              <button className="toc-item" key={i} onClick={() => jumpTo(ch.offset)}>{ch.title}</button>
            ))
          )}
        </aside>
      )}

      <div className="reader-content" ref={scrollRef} onScroll={handleScroll}
        style={{ fontSize: `${fontSize}px`, lineHeight }}>
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </div>
  )
}
