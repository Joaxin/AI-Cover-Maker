// src/utils/thumbCache.ts —— 真实渲染缩略图的持久化缓存（IndexedDB）
//
// 为什么单独用 IndexedDB：项目已有 5 个 localStorage key 共享同一 5MB 池（prefs / 我的模板 /
// 草稿箱等），400+ 张缩略图塞进去必然挤爆「我的模板」的存储空间。IndexedDB 是独立配额，
// 且存的是 data URL 字符串，读写都很轻。
// 任何一步失败（无痕模式 / 配额 / 隐私设置）都必须静默降级——缩略图只是加速层，
// 拿不到就回落到模板自带的手绘 SVG，绝不能影响主流程。

const DB_NAME = 'cover-maker-thumbs'
const STORE = 'thumbs'
const DB_VERSION = 1

// ===== 缓存键：id + 模板内容指纹 =====
// 只按 id 缓存时，模板资产更新（同 id 换设计）或用户模板同 id 覆盖后，
// IndexedDB 里的旧图会永久冒充新设计。键里带上 canvas/tokens/elements 的
// 内容哈希，内容一变键就变，旧图自然失效（并在写入时顺手清掉旧键）。
// RENDER_VERSION：渲染口径变化（截图尺寸/种子/渲染器行为）时手动 +1，全库重生成。
const RENDER_VERSION = 3 // v3：文案排版符号改内联 SVG 渲染（SymbolText），旧缩略图里的字体符号作废

function stableStringify(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null'
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`
  const keys = Object.keys(v as Record<string, unknown>).sort()
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify((v as Record<string, unknown>)[k])}`).join(',')}}`
}

/** cyrb53：够快、碰撞率低，纯做缓存指纹不需要密码学强度 */
function hash53(str: string, seed = 0): string {
  let h1 = 0xdeadbeef ^ seed
  let h2 = 0x41c6ce57 ^ seed
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36)
}

// 模板对象按不可变使用（更新 = 换新对象），故按对象引用缓存指纹，
// 避免每次渲染对含大 data URI 的 elements 全量序列化+哈希。
const keyMemo = new WeakMap<object, { fingerprint: string; key: string }>()

export interface ThumbKeySource {
  id: string
  canvas?: unknown
  tokens?: unknown
  elements?: unknown
}

/**
 * 缩略图缓存键。只纳入真正影响画面的字段：canvas（尺寸/背景）、tokens、elements；
 * name/category/thumbnail 等改动不触发重生成。
 */
export function thumbCacheKey(tpl: ThumbKeySource): string {
  const canvas = tpl.canvas as { defaultWidth?: number; virtualWidth?: number; defaultHeight?: number; virtualHeight?: number } | undefined
  const els = Array.isArray(tpl.elements) ? tpl.elements : []
  // 廉价指纹先行：同对象被原地改了尺寸/元素数也能察觉并重算哈希
  const fingerprint = `${els.length}|${canvas?.defaultWidth || canvas?.virtualWidth || 0}x${canvas?.defaultHeight || canvas?.virtualHeight || 0}`
  const memo = keyMemo.get(tpl)
  if (memo && memo.fingerprint === fingerprint) return memo.key
  const digest = hash53(stableStringify({ v: RENDER_VERSION, canvas: tpl.canvas ?? null, tokens: tpl.tokens ?? null, elements: tpl.elements ?? null }))
  const key = `${tpl.id}#${digest}`
  keyMemo.set(tpl, { fingerprint, key })
  return key
}

let dbPromise: Promise<IDBDatabase | null> | null = null

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    if (typeof indexedDB === 'undefined') { resolve(null); return }
    let req: IDBOpenDBRequest
    try { req = indexedDB.open(DB_NAME, DB_VERSION) } catch { resolve(null); return }
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null)
    req.onblocked = () => resolve(null)
  })
  return dbPromise
}

// 内存层：同一张卡片会被反复求值（滚动、筛选、重渲染），每次都回 IDB 太浪费。
// 上限 120 张 LRU：全库 424 张 dataURL 常驻内存只进不出是长会话增长大头；
// 淘汰的图还在 IndexedDB 里，重新滚到时 hydrate 回来即可，不丢数据。
// peek/get 命中都刷新 LRU 顺序（正在被看的图不被淘汰）；memory 是普通 Map，
// peek 在渲染期刷新顺序不触发任何响应式副作用。
export const THUMB_MEMORY_CAP = 120
const memory = new Map<string, string>()
const inflightReads = new Map<string, Promise<string | null>>()

function touchMemory(id: string, value: string): void {
  memory.delete(id)
  memory.set(id, value)
  while (memory.size > THUMB_MEMORY_CAP) {
    const oldest = memory.keys().next().value as string
    memory.delete(oldest)
  }
}

/** 同步探一下内存层（非响应式，仅供首次渲染兜底） */
export function peekThumb(id: string): string | undefined {
  const hit = memory.get(id)
  if (hit) touchMemory(id, hit)
  return hit
}

/** 模板内容变了旧键作废时，同步清掉内存层旧图（IndexedDB 旧键由 putThumb 顺手清） */
export function dropThumbMemory(id: string): void {
  memory.delete(id)
}

/** 内存层当前条数（测试/诊断用） */
export function thumbMemorySize(): number {
  return memory.size
}

export async function getThumb(id: string): Promise<string | null> {
  const hit = memory.get(id)
  if (hit) { touchMemory(id, hit); return hit }
  const pending = inflightReads.get(id)
  if (pending) return pending
  const p = (async () => {
    const db = await openDb()
    if (!db) return null
    try {
      const value = await new Promise<string | null>((resolve) => {
        const tx = db.transaction(STORE, 'readonly')
        const rq = tx.objectStore(STORE).get(id)
        rq.onsuccess = () => resolve(typeof rq.result === 'string' ? rq.result : null)
        rq.onerror = () => resolve(null)
      })
      if (value) touchMemory(id, value)
      return value
    } catch {
      return null
    } finally {
      inflightReads.delete(id)
    }
  })()
  inflightReads.set(id, p)
  return p
}

export async function putThumb(id: string, dataUrl: string): Promise<void> {
  const baseId = id.split('#')[0]
  for (const k of Array.from(memory.keys())) {
    if (k !== id && (k === baseId || k.startsWith(`${baseId}#`))) memory.delete(k)
  }
  touchMemory(id, dataUrl)
  const db = await openDb()
  if (!db) return
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, 'readwrite')
      const store = tx.objectStore(STORE)
      store.put(dataUrl, id)
      // 顺手清掉同模板的旧键（含旧版纯 id 键与上一版内容键），免得 IDB 里越积越多孤儿图
      const cursorReq = store.openCursor()
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result
        if (!cursor) return
        const k = String(cursor.key)
        if (k !== id && (k === baseId || k.startsWith(`${baseId}#`))) cursor.delete()
        cursor.continue()
      }
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    })
  } catch {
    // 写失败不影响本次显示（内存层已有），下次进入会重新生成
  }
}
