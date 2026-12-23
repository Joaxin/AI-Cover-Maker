// src/utils/debounce.ts —— 尾随防抖（trailing debounce）
//
// 用途：搜索输入即时回显、过滤计算防抖（LibraryPanel）。只保留最后一次调用，
// 静默 waitMs 后才真正执行；clear/ Esc 这类「立即生效」动作走 cancel + 直接赋值，
// 不被防抖拖住。纯逻辑无 DOM 依赖，可在 node 下单测。
export interface Debounced<A extends unknown[]> {
  (...args: A): void
  /** 取消尚未执行的调用 */
  cancel(): void
  /** 立即执行尚未执行的调用（无待执行时无操作） */
  flush(): void
  /** 是否有待执行的调用 */
  pending(): boolean
}

export function debounce<A extends unknown[]>(fn: (...args: A) => void, waitMs: number): Debounced<A> {
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastArgs: A | null = null

  const debounced = ((...args: A) => {
    lastArgs = args
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = undefined
      const run = lastArgs
      lastArgs = null
      if (run) fn(...run)
    }, waitMs)
  }) as Debounced<A>

  debounced.cancel = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
    lastArgs = null
  }
  debounced.flush = () => {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
    const run = lastArgs
    lastArgs = null
    if (run) fn(...run)
  }
  debounced.pending = () => timer !== undefined
  return debounced
}
