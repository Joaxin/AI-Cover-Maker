// 剪贴板复制统一入口：全仓 13 处复制样板（try writeText + 成功置位 2s + 失败提示）收敛到这里。
// 成功/失败的提示文案各处不同，仍由调用方决定；本模块只管写入本身与「已复制」闪烁置位。

/** 写入剪贴板，成功返回 true；失败默认 console.error 留痕，quiet 时静默（如导出附带复制）。 */
export async function copyText(text: string, opts?: { quiet?: boolean }): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    if (!opts?.quiet) console.error('复制失败', err)
    return false
  }
}

/** 「已复制」按钮态：置 true 后 ms 毫秒自动复位（各处原样板均为 2000ms）。 */
export function flashCopied(flag: { value: boolean }, ms = 2000) {
  flag.value = true
  setTimeout(() => { flag.value = false }, ms)
}

/** 浏览器是否支持把图片写进剪贴板（ClipboardItem + clipboard.write，须安全上下文） */
export function isImageClipboardSupported(): boolean {
  return typeof navigator !== 'undefined'
    && typeof ClipboardItem !== 'undefined'
    && typeof navigator.clipboard?.write === 'function'
    && (typeof window === 'undefined' || window.isSecureContext !== false)
}

/**
 * 把一张 PNG 写进剪贴板。入参必须是 Promise<Blob> 且本函数须在用户手势的
 * 同步调用栈里被调用：Safari 只认「手势内构造 ClipboardItem、值传 Promise」
 * 的写法，先 await 渲染完再 write 会因手势过期被拒。渲染在 Promise 里慢慢跑即可。
 * 个别旧 Chromium 不收 Promise 值，失败后用已解析的 Blob 再试一次兜底。
 */
export async function copyImageBlob(blobPromise: Promise<Blob>): Promise<boolean> {
  if (!isImageClipboardSupported()) {
    blobPromise.catch(() => { /* 不支持时渲染结果无人消费，吞掉避免 unhandled rejection */ })
    return false
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })])
    return true
  } catch (err) {
    try {
      const blob = await blobPromise
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      return true
    } catch {
      console.error('复制图片失败', err)
      return false
    }
  }
}
