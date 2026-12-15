import assert from 'node:assert/strict'
import { calcProgress, restoreScrollTop } from '../src/renderer/progress.js'

let passed = 0
function test(name, fn) {
  try { fn(); console.log(`PASS: ${name}`); passed++ }
  catch (e) { console.error(`FAIL: ${name}\n  ${e.message}`); process.exitCode = 1 }
}

test('中段滚动计算出正确比例', () => {
  assert.equal(calcProgress(500, 2000, 1000), 0.5)
})

test('顶部为 0', () => {
  assert.equal(calcProgress(0, 2000, 1000), 0)
})

test('底部为 1', () => {
  assert.equal(calcProgress(1000, 2000, 1000), 1)
})

test('内容不足一屏时为 0（避免除零）', () => {
  assert.equal(calcProgress(0, 800, 1000), 0)
})

test('超出范围被钳制', () => {
  assert.equal(calcProgress(9999, 2000, 1000), 1)
  assert.equal(calcProgress(-100, 2000, 1000), 0)
})

test('按比例还原滚动位置', () => {
  assert.equal(restoreScrollTop(0.5, 2000, 1000), 500)
})

test('还原与计算互为逆运算', () => {
  const top = calcProgress(300, 5000, 800)
  assert.equal(restoreScrollTop(top, 5000, 800), 300)
})

console.log(`\n${passed} 项 progress 测试通过`)
