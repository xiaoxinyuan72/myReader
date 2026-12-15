// 滚动进度计算：存比例而非像素，规避字号/窗口变化导致的错位
export function calcProgress(scrollTop, scrollHeight, clientHeight) {
  const max = scrollHeight - clientHeight
  if (max <= 0) return 0
  return Math.min(1, Math.max(0, scrollTop / max))
}

export function restoreScrollTop(progress, scrollHeight, clientHeight) {
  const max = scrollHeight - clientHeight
  if (max <= 0) return 0
  return Math.min(1, Math.max(0, progress)) * max
}
