import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const iconv = require('iconv-lite')
const { importTxt } = require('../src/main/importer.cjs')

let passed = 0
function test(name, fn) {
  try { fn(); console.log(`PASS: ${name}`); passed++ }
  catch (e) { console.error(`FAIL: ${name}\n  ${e.message}`); process.exitCode = 1 }
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-e2e-'))

test('端到端：GBK 小说文件导入不乱码且章节识别正确', () => {
  const raw = '第一章  beginnings\n这是正文内容。\n第二章 远行\n更多正文。\n第三章 归途\n完。'
  const file = path.join(tmpDir, 'test-novel.txt')
  fs.writeFileSync(file, iconv.encode(raw, 'gbk'))

  const result = importTxt(file)
  assert.equal(result.encoding, 'gbk', '应识别为 gbk')
  assert.equal(result.confident, true)
  assert.ok(result.content.includes('第一章  beginnings'), '中文不应乱码')
  assert.ok(result.content.includes('更多正文'), '正文完整')
  assert.deepEqual(result.chapters.map(c => c.title), [
    '第一章  beginnings', '第二章 远行', '第三章 归途'
  ])
})

test('端到端：手动指定编码覆盖自动检测结果', () => {
  const raw = '序章\n手动编码内容'
  const file = path.join(tmpDir, 'manual.txt')
  fs.writeFileSync(file, iconv.encode(raw, 'gbk'))
  const result = importTxt(file, 'gbk')
  assert.ok(result.content.includes('手动编码内容'))
})

fs.rmSync(tmpDir, { recursive: true, force: true })
console.log(`\n${passed} 项 e2e 测试通过`)
