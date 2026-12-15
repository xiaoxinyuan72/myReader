const fs = require('node:fs')
const jschardet = require('jschardet')
const iconv = require('iconv-lite')

const CHAPTER_PATTERNS = [
  /^第[零一二三四五六七八九十百千\d]+[章节回部篇].*$/m,
  /^Chapter\s+\d+.*$/im
]

function detectEncoding(buffer) {
  const detected = jschardet.detect(buffer)
  if (!detected || !detected.encoding || detected.confidence < 0.5) {
    return { encoding: 'utf-8', confident: false }
  }
  let enc = detected.encoding.toLowerCase()
  if (enc === 'ascii') enc = 'utf-8'
  if (enc === 'gb2312') enc = 'gbk'
  return { encoding: enc, confident: true }
}

function decodeBuffer(buffer, encoding) {
  const enc = iconv.encodingExists(encoding) ? encoding : 'utf-8'
  return iconv.decode(buffer, enc)
}

function extractChapters(text) {
  const chapters = []
  const lines = text.split('\n')
  let offset = 0
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed && CHAPTER_PATTERNS.some(re => re.test(trimmed))) {
      chapters.push({ title: trimmed, offset })
    }
    offset += line.length + 1
  }
  return chapters
}

function importTxt(filePath, encodingOverride) {
  const buffer = fs.readFileSync(filePath)
  const detected = encodingOverride
    ? { encoding: encodingOverride, confident: true }
    : detectEncoding(buffer)
  const content = decodeBuffer(buffer, detected.encoding)
  const chapters = extractChapters(content)
  return { content, encoding: detected.encoding, confident: detected.confident, chapters }
}

module.exports = { detectEncoding, decodeBuffer, extractChapters, importTxt }
