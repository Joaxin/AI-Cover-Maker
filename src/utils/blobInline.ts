// src/utils/blobInline.ts
// blob: 临时图片的持久化防线（原 userTemplates.ts 拆出，纯搬移）：落盘/出 JSON 前把 blob: 内联成 data URL。
// ===== blob: 临时图片的持久化防线 =====
// blob: URL 只在当前页面会话内有效。上传图在画布上继续用 blob:（短、省内存，历史快照不被大图撑爆），
// 但任何要落盘/出 JSON 的数据都必须先把 blob: 换成 data URL；换不了（过大/已失效）就明确报错，
// 绝不把刷新即死的 URL 静默存进草稿/我的模板/烘焙 JSON。
/** 单张图持久化副本的 data URL 字符上限（约 1.8MB 二进制）；localStorage 总配额约 5MB，还要给草稿/缩略图留位置 */
export const MAX_PERSIST_IMAGE_CHARS = 2_400_000
const BLOB_URL_RE = /blob:[^\s"')]+/g
/** blob URL 转可持久化 data URL；null = 已确认无法内联（过大或失效），别反复重试 */
const blobDataUrlCache = new Map<string, string | null>()
/** 在途登记：存完整 status 而非仅 data，并发调用方才能拿到 compressed/too-large 区分（B8） */
const blobInlinePending = new Map<string, Promise<BlobRegisterStatus>>()
/** 已确认无人再引用的 blob URL（调用方 revoke 后登记）：内联副本一并释放，且在途的登记不得再把副本写回缓存。
 * 封顶（#15）：只加不删的 Set 在长会话里无界增长；FIFO 淘汰最旧登记是安全的——
 * 被淘汰的 URL 早已 revoke，万一再被登记也只是多一份内联副本（fetch 已失效 URL 会失败并缓存 null），
 * 不会复活死图。 */
export const FORGOTTEN_BLOB_URL_LIMIT = 256
const forgottenBlobUrls = new Set<string>()

export interface BlobInlineResult<T> { value: T; replaced: number; unresolved: string[] }

export function containsBlobUrl(value: unknown): boolean {
  if (typeof value === 'string') return value.includes('blob:')
  if (Array.isArray(value)) return value.some(containsBlobUrl)
  if (value && typeof value === 'object') return Object.values(value as Record<string, unknown>).some(containsBlobUrl)
  return false
}

function collectBlobUrls(value: unknown, out: Set<string>) {
  if (typeof value === 'string') {
    for (const m of value.matchAll(BLOB_URL_RE)) out.add(m[0])
  } else if (Array.isArray(value)) value.forEach(v => collectBlobUrls(v, out))
  else if (value && typeof value === 'object') Object.values(value as Record<string, unknown>).forEach(v => collectBlobUrls(v, out))
}

/** 同步内联（只用已缓存的转换结果）：给 beforeunload 和落盘前的最后防线用。未解决的 blob 原样保留并在 unresolved 里报出，调用方必须据此拒绝持久化 */
export function inlineBlobUrlsSync<T>(value: T): BlobInlineResult<T> {
  if (!containsBlobUrl(value)) return { value, replaced: 0, unresolved: [] }
  const unresolved = new Set<string>()
  let replaced = 0
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') {
      return v.replace(BLOB_URL_RE, (url) => {
        const data = blobDataUrlCache.get(url)
        if (data) { replaced++; return data }
        unresolved.add(url)
        return url
      })
    }
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') {
      const o: Record<string, unknown> = {}
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) o[k] = walk(val)
      return o
    }
    return v
  }
  // walk 只替换字符串叶子、结构原样保留，输出与输入同形
  return { value: walk(value) as T, replaced, unresolved: [...unresolved] }
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result ?? ''))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}

/** 大图生成持久化副本：最长边压到 1920 再编码。原图在画布上仍是 blob 原件，只有落盘副本被压缩 */
async function downscaleToDataUrl(blob: Blob): Promise<string | null> {
  try {
    const bmp = await createImageBitmap(blob)
    const scale = Math.min(1, 1920 / Math.max(bmp.width, bmp.height, 1))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bmp.width * scale))
    canvas.height = Math.max(1, Math.round(bmp.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    bmp.close?.()
    // png/webp 先保格式（透明不丢）；还超上限才退 jpeg（透明会变底色，调用方会提示副本已压缩）
    const preferred = blob.type === 'image/png' || blob.type === 'image/webp' ? blob.type : 'image/jpeg'
    let data = canvas.toDataURL(preferred, 0.87)
    if (data.length > MAX_PERSIST_IMAGE_CHARS && preferred !== 'image/jpeg') data = canvas.toDataURL('image/jpeg', 0.85)
    if (data.length > MAX_PERSIST_IMAGE_CHARS) data = canvas.toDataURL('image/jpeg', 0.72)
    return data.length <= MAX_PERSIST_IMAGE_CHARS ? data : null
  } catch { return null }
}

export type BlobRegisterStatus = 'ok' | 'compressed' | 'too-large' | 'failed'
/** 上传时登记 blob 对应的文件：提前算好可持久化副本并缓存，beforeunload 同步落盘才来得及 */
export function registerBlobImage(blobUrl: string, blob: Blob): Promise<BlobRegisterStatus> {
  if (forgottenBlobUrls.has(blobUrl)) return Promise.resolve('failed')
  const cached = blobDataUrlCache.get(blobUrl)
  if (cached) return Promise.resolve('ok')
  if (cached === null) return Promise.resolve('too-large')
  const pending = blobInlinePending.get(blobUrl)
  if (pending) return pending
  const job = (async (): Promise<{ data: string | null; status: BlobRegisterStatus }> => {
    try {
      // svg/gif 压缩会丢矢量/动画：原样内联，超上限就明确报 too-large，不偷偷栅格化
      const compressible = /^image\/(jpeg|png|webp)$/.test(blob.type)
      if (blob.size * 4 / 3 <= MAX_PERSIST_IMAGE_CHARS) {
        const data = await readAsDataUrl(blob)
        return data.length <= MAX_PERSIST_IMAGE_CHARS ? { data, status: 'ok' } : { data: null, status: 'too-large' }
      }
      if (!compressible) return { data: null, status: 'too-large' }
      const data = await downscaleToDataUrl(blob)
      return data ? { data, status: 'compressed' } : { data: null, status: 'too-large' }
    } catch { return { data: null, status: 'failed' } }
  })()
  const tracked = job.then(({ data, status }) => {
    if (!forgottenBlobUrls.has(blobUrl)) blobDataUrlCache.set(blobUrl, data)
    return status
  })
  blobInlinePending.set(blobUrl, tracked)
  return tracked.finally(() => { if (blobInlinePending.get(blobUrl) === tracked) blobInlinePending.delete(blobUrl) })
}

/** 异步内联：对还没缓存的 blob 现场 fetch 回字节再转换（粘贴/导入进来的 blob 也覆盖）。unresolved 非空 = 不能持久化 */
export async function inlineBlobUrls<T>(value: T): Promise<BlobInlineResult<T>> {
  const urls = new Set<string>()
  collectBlobUrls(value, urls)
  await Promise.all([...urls].map(async (url) => {
    if (blobDataUrlCache.has(url)) return
    try {
      const blob = await (await fetch(url)).blob()
      await registerBlobImage(url, blob)
    } catch { if (!forgottenBlobUrls.has(url)) blobDataUrlCache.set(url, null) }
  }))
  return inlineBlobUrlsSync(value)
}

/**
 * 释放一个已确认无人引用的 blob URL 的内联副本（可达约 2.4M 字符/张）。
 * 调用方负责先 revokeObjectURL 且保证画布/历史/剪贴板都不再引用它——
 * 释放后该 URL 不会再被内联（刷新即失效的语义与 revoke 一致）。
 */
export function forgetBlobImage(blobUrl: string): void {
  // 重复登记先删再加，刷新其 FIFO 位置（刚释放的更可能还有在途登记要拦）
  forgottenBlobUrls.delete(blobUrl)
  forgottenBlobUrls.add(blobUrl)
  while (forgottenBlobUrls.size > FORGOTTEN_BLOB_URL_LIMIT) {
    const oldest = forgottenBlobUrls.values().next().value as string
    forgottenBlobUrls.delete(oldest)
  }
  blobDataUrlCache.delete(blobUrl)
  const pending = blobInlinePending.get(blobUrl)
  if (pending) void pending.then(() => blobDataUrlCache.delete(blobUrl))
}

/**
 * 只释放内联副本、不登记「已忘记」（#15 手贴 blob: 回收）：手贴的 blob URL 不是
 * 我们 createObjectURL 的，无权 revoke（可能还被别处引用）；但登记时算好的 data URL
 * 副本（可达约 2.4M 字符）归我们管，无人引用后必须释放，否则每贴一张漏一份。
 * 不进 forgotten 册：同一 URL 日后被重新贴回时还能重新 fetch 登记，不误伤。
 */
export function releaseBlobInlineCopy(blobUrl: string): void {
  blobDataUrlCache.delete(blobUrl)
  const pending = blobInlinePending.get(blobUrl)
  // 在途登记落定后再删一次，防它把副本写回；万一期间同 URL 被重新贴回，
  // 下次落盘 inlineBlobUrls 会重新 fetch 登记，自愈，不丢图
  if (pending) void pending.then(() => blobDataUrlCache.delete(blobUrl))
}
