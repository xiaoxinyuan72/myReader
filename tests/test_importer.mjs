import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const iconv = require('iconv-lite')
const { decodeBuffer, extractChapters, detectEncoding } = require('../src/main/importer.cjs')

let passed = 0
function test(name, fn) {
  try { fn(); console.log(`PASS: ${name}`); passed++ }
  catch (e) { console.error(`FAIL: ${name}\n  ${e.message}`); process.exitCode = 1 }
}

test('UTF-8 解码正确', () => {
  const buf = Buffer.from('第一章 开端', 'utf-8')
  assert.equal(decodeBuffer(buf, 'utf-8'), '第一章 开端')
})

test('GBK 解码正确（模拟 GBK 文件）', () => {
  const buf = iconv.encode('第一章 你好世界', 'gbk')
  assert.equal(decodeBuffer(buf, 'gbk'), '第一章 你好世界')
})

test('未知编码回退到 UTF-8', () => {
  const buf = Buffer.from('hello', 'utf-8')
  assert.equal(decodeBuffer(buf, 'not-a-real-encoding'), 'hello')
})

test('识别中文章节标题', () => {
  const text = '开场白\n第一章 相遇\n正文内容\n第二章 别离\n结尾'
  const chapters = extractChapters(text)
  assert.deepEqual(chapters.map(c => c.title), ['第一章 相遇', '第二章 别离'])
})

test('识别英文章节标题（忽略大小写）', () => {
  const text = 'Preface\nChapter 1 Start\nbody\nchapter 2 End'
  const chapters = extractChapters(text)
  assert.deepEqual(chapters.map(c => c.title), ['Chapter 1 Start', 'chapter 2 End'])
})

test('章节 offset 对应字符偏移', () => {
  const text = '第一章 A\n正文\n第二章 B'
  const chapters = extractChapters(text)
  assert.equal(chapters[0].offset, 0)
  assert.equal(chapters[1].offset, '第一章 A\n正文\n'.length)
})

test('无章节时返回空数组', () => {
  assert.deepEqual(extractChapters('只是一段没有标题的正文。'), [])
})

test('detectEncoding 能识别 UTF-8', () => {
  const buf = iconv.encode('这是一段足够长的中文文本用于编码检测测试'.repeat(5), 'utf-8')
  const { encoding } = detectEncoding(buf)
  assert.equal(encoding, 'utf-8')
})

console.log(`\n${passed} 项 importer 测试通过`)
