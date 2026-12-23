// src/utils/userTemplates.ts
// 「另存为我的模板」与「编辑自动暂存」的本地存储层（两个 localStorage 键，读写都容错，全程零后端）。
// blob: 内联防线见 blobInline.ts、模板烘焙见 bakeTemplate.ts；此处 re-export 保持既有 import 路径不变。
import type { Template, UserOverrides } from '@/types/types'
import { inlineBlobUrlsSync } from './blobInline'

export { MAX_PERSIST_IMAGE_CHARS, containsBlobUrl, inlineBlobUrlsSync, registerBlobImage, inlineBlobUrls, forgetBlobImage, releaseBlobInlineCopy, FORGOTTEN_BLOB_URL_LIMIT } from './blobInline'
export type { BlobInlineResult, BlobRegisterStatus } from './blobInline'
export { bakeTemplate } from './bakeTemplate'
export type { BakeView } from './bakeTemplate'

const LIB_KEY = 'cover-maker.userTemplates'
const SAVE_KEY = 'cover-maker.autosave'
/**
 * 「我的模板」整串读不出来时的落难备份键：原始 JSON 原样挪到这里再返回空库。
 * 不挪的话，用户下一次「另存为我的模板」会用 [新模板] 覆盖 LIB_KEY，原始数据就真没了。
 */
const CORRUPT_KEY = 'cover-maker.userTemplates.corrupt'
/** 我的模板列表上限：每张缩略图是内联 jpeg，防手滑存爆 5MB 配额 */
export const USER_TPL_LIMIT = 30

// ===== 我的模板库 =====
/** 上次读取失败的原因；由 takeUserTemplatesLoadError() 取走，取走即清空 */
let lastLoadError: string | null = null

/** 取走（并清空）上次读库失败的原因，正常时为 null。启动后调用一次即可 */
export function takeUserTemplatesLoadError(): string | null {
  const e = lastLoadError
  lastLoadError = null
  return e
}

/** 损坏备份还在不在；返回值是备份串长度（字节数近似），没有则 null。供 UI 提示「有东西可捞」 */
export function peekCorruptBackup(): number | null {
  try {
    const raw = localStorage.getItem(CORRUPT_KEY)
    return raw ? raw.length : null
  } catch { return null }
}

/** 取出并删除损坏备份的原始串，供「导出备份文件」用 */
export function takeCorruptBackup(): string | null {
  try {
    const raw = localStorage.getItem(CORRUPT_KEY)
    if (!raw) return null
    localStorage.removeItem(CORRUPT_KEY)
    return raw
  } catch { return null }
}

export function loadUserTemplates(): Template[] {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(LIB_KEY)
    if (!raw) return []
    const arr: unknown = JSON.parse(raw)
    if (!Array.isArray(arr)) {
      lastLoadError = '「我的模板」存的数据不是列表格式'
      return []
    }
    // 单条脏数据在这里被逐条剔除，不会连坐——所以整库消失只可能是整串解析失败
    return arr.filter((t: unknown): t is Template => {
      if (!t || typeof t !== 'object') return false
      const rec = t as Record<string, unknown>
      return typeof rec.id === 'string' && typeof rec.name === 'string'
        && typeof rec.canvas === 'object' && rec.canvas !== null && Array.isArray(rec.elements) // B7：typeof null 也是 object，须显式剔除
    })
  } catch {
    // 整串坏了（写入被截断 / 被别的程序改坏）：先挪进备份键，再返回空库，避免下一次保存覆盖掉
    if (raw) {
      try { localStorage.setItem(CORRUPT_KEY, raw) } catch { /* 备份也写不下就只留提示 */ }
    }
    lastLoadError = '「我的模板」读取失败（本机存储里的数据损坏）'
    return []
  }
}

/**
 * 写盘结果：ok=已保存（msg 可能是预警）；失败时 ok=false 且 msg 是原因。
 * 默认拒绝写入含 blob: 临时图片的列表（刷新即失效，不能静默存）。allowEphemeralUrls 只给
 * 删除/重命名/带警告导入这类「处理存量数据」的路径用——否则一张旧坏图会把整个库锁死删不掉；
 * 即使放行，已缓存能内联的 blob 也会先换成 data URL。
 */
export function saveUserTemplates(list: Template[], opts?: { allowEphemeralUrls?: boolean }): { ok: boolean; msg: string | null } {
  const inlined = inlineBlobUrlsSync(list)
  if (inlined.unresolved.length && !opts?.allowEphemeralUrls) {
    return { ok: false, msg: '有图片还是临时地址（blob:），刷新就会失效，已阻止保存；请重新上传该图后再存' }
  }
  try {
    const json = JSON.stringify(inlined.value)
    localStorage.setItem(LIB_KEY, json)
    // 5MB 配额撞墙前先出声，给用户留出「导出 JSON 备份 + 删几个」的窗口
    if (json.length > 3.2 * 1024 * 1024) return { ok: true, msg: '「我的模板」已接近浏览器存储上限，建议用「全部导出」备份后删掉不用的' }
    return { ok: true, msg: null }
  } catch {
    return { ok: false, msg: '本地存储写入失败（可能超出浏览器配额，试试删除部分「我的模板」或用「全部导出」备份）' }
  }
}

export function uniqueUserId(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base
  let n = 2
  while (taken.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}

// ===== 编辑自动暂存（草稿箱）：刷新后可一键恢复未导出的改动；按模板 id 各存一份，互不覆盖 =====
/** 草稿箱上限（落盘与内存横幅列表共用同一口径） */
export const AUTOSAVE_LIMIT = 12
/** 草稿的画布状态：overrides 里的坐标是相对这套尺寸/算法/锚点的，缺了它恢复时会套错坐标系 */
export interface AutosaveView {
  designSize: { w: number; h: number }
  canvasRatio: string
  ratioAlgorithm: 'expand' | 'crop' | 'scale'
  ratioAnchor: { x: number; y: number }
}

export interface Autosave {
  tpl: Template
  seed: number | string
  overrides: UserOverrides
  at: number
  /** 旧草稿没有这个字段：恢复时按模板原生尺寸/比例走默认，不丢弃草稿 */
  view?: AutosaveView
}

export function hasEdits(overrides?: UserOverrides): boolean {
  const o = overrides || {}
  return !!(Object.keys(o.elements || {}).length || o.added?.length || o.deleted?.length
    || o.order?.length || o.locked?.length || Object.keys(o.tokens || {}).length)
}

/** view 字段逐项校验：坏了就丢 view（按原生尺寸恢复），不连坐整份草稿 */
function normalizeAutosaveView(v: unknown): AutosaveView | undefined {
  if (!v || typeof v !== 'object') return undefined
  const rec = v as Record<string, unknown>
  const designSize = rec.designSize && typeof rec.designSize === 'object' ? rec.designSize as Record<string, unknown> : undefined
  const w = Number(designSize?.w), h = Number(designSize?.h)
  if (!(w > 0) || !(h > 0)) return undefined
  const algo: AutosaveView['ratioAlgorithm'] =
    rec.ratioAlgorithm === 'expand' || rec.ratioAlgorithm === 'crop' || rec.ratioAlgorithm === 'scale'
      ? rec.ratioAlgorithm : 'crop'
  const ratioAnchor = rec.ratioAnchor && typeof rec.ratioAnchor === 'object' ? rec.ratioAnchor as Record<string, unknown> : undefined
  const ax = Number(ratioAnchor?.x), ay = Number(ratioAnchor?.y)
  return {
    designSize: { w, h },
    canvasRatio: typeof rec.canvasRatio === 'string' && rec.canvasRatio ? rec.canvasRatio : 'custom',
    ratioAlgorithm: algo,
    ratioAnchor: { x: Number.isFinite(ax) ? Math.min(1, Math.max(0, ax)) : 0.5, y: Number.isFinite(ay) ? Math.min(1, Math.max(0, ay)) : 0.5 }
  }
}

/** 草稿是否值得保留：有元素/token 改动，或只改了画布尺寸/比例（与模板原生尺寸不同） */
export function hasAutosaveEdits(a: Pick<Autosave, 'tpl' | 'overrides' | 'view'>): boolean {
  if (hasEdits(a.overrides)) return true
  const view = normalizeAutosaveView(a.view)
  if (!view) return false
  const nw = a.tpl?.canvas?.defaultWidth || a.tpl?.canvas?.virtualWidth || 1000
  const nh = a.tpl?.canvas?.defaultHeight || a.tpl?.canvas?.virtualHeight || 1000
  return view.designSize.w !== nw || view.designSize.h !== nh
}

export function loadAutosaves(): Autosave[] {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    // 兼容旧单份格式（{} 而非 []）：当作一条草稿读入；逐条形状在下方 filter 里再验
    const list = (Array.isArray(parsed) ? parsed : [parsed]) as Autosave[]
    return list
      .filter(a => a && typeof a === 'object' && a.tpl && Array.isArray(a.tpl.elements))
      .map(a => ({ ...a, view: normalizeAutosaveView(a.view) }))
      .filter(a => hasAutosaveEdits(a))
      .sort((a, b) => (b.at || 0) - (a.at || 0))
      .slice(0, AUTOSAVE_LIMIT)
  } catch { return [] }
}

/** null=成功，字符串=失败原因（草稿含大图超出配额时要出声，不能静默失效）。
 * 含未内联 blob: 时拒绝写入且不覆盖旧草稿——存进去刷新也是坏图，还会把上一份好草稿顶掉。
 * 写满（配额）时按字节淘汰重试（#15）：从最旧的其它草稿开始逐份丢弃并重试，
 * 当前编辑永远最后才放弃——旧实现一次写满就整份放弃，当前改动反而最先丢；
 * 淘汰只在重试写成功时才真正落盘，全失败时旧草稿原样保留（setItem 失败不改旧值）。 */
export function writeAutosave(a: Autosave): string | null {
  const inlined = inlineBlobUrlsSync(a)
  if (inlined.unresolved.length) return '草稿里有临时图片（过大或已失效），未能自动暂存，关页面前记得导出成品'
  // loadAutosaves 已按 at 新→旧排序：队尾即最旧，淘汰从队尾开始
  const rest = loadAutosaves().filter(x => x.tpl.id !== a.tpl.id).slice(0, AUTOSAVE_LIMIT - 1)
  for (let keep = rest.length; keep >= 0; keep--) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify([inlined.value, ...rest.slice(0, keep)]))
      return null
    } catch { /* 写满：少带一份最旧草稿再试，直到只剩当前这份 */ }
  }
  return '草稿过大（上传图片？），未能自动暂存，关页面前记得导出或另存'
}

/** 不带 id = 清空全部草稿；带 id = 只丢该模板那一份 */
export function clearAutosave(tplId?: string) {
  try {
    if (!tplId) localStorage.removeItem(SAVE_KEY)
    else localStorage.setItem(SAVE_KEY, JSON.stringify(loadAutosaves().filter(x => x.tpl.id !== tplId)))
  } catch { /* ignore */ }
}
