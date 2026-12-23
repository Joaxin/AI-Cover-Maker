// src/utils/exporter.ts
// 位图导出管线：modern-screenshot 捕获 DOM →（可选）水印 canvas 合成 → 落盘/下载。
// renderCoverDataUrl 只渲染不落盘，供「复制图片」复用同一条管线。
//
// 性能三件套（round2 #4/#5/#14，行为等价、成品视觉不变）：
// #4 克隆节点剥离 --* 自定义属性：Tailwind v4 把 :root 变量抄到每个克隆元素，
//    中间 SVG 膨胀三成。克隆体的普通属性都是 getComputedStyle 的已解析值
//    （颜色/阴影/渐变里的 var() 早已展开），--* 本身只剩体积，故在
//    onCloneEachNode 里逐节点摘掉。伪元素样式由库另写进 svgStyles 类，
//    其 width/color 等同样是已解析值，不依赖被摘的变量（.el-thin::after
//    的 --hitpad 即如此），且伪元素数量极少，不处理。
// #5 createContext 复用：按 尺寸×倍率×格式×背景（+字体集）缓存上下文，
//    重复导出/批量省掉 sandbox iframe、默认样式表与图片请求缓存的重建。
// #14 字体 cssText 模块级缓存：实际用到的内置族 woff2 只 fetch+base64 一次，
//    组装好的 @font-face cssText 传入导出，库不再逐次扫样式表+抓字体。
import type { Context, Options } from 'modern-screenshot'
// #13 动态 import：截图库只在真导出时下载，不进首屏主包
const loadScreenshot = () => import('modern-screenshot')
import {
  BUNDLED_FONT_FACES, BUNDLED_FONT_FAMILIES, ensureBundledFontsLoaded,
  parseFontFamilies, selectBundledFontFaces, type BundledFontFace
} from '@/fonts/bundledFonts'
import {
  dataUrlMatchesFormat, formatExt, formatMime, type ImageExportFormat
} from './exportFormat'
import { applyWatermarkToDataUrl, type WatermarkPrefs } from './watermark'

export type { ImageExportFormat }

export interface ExportOptions {
  format: ImageExportFormat
  quality: number
  width: number
  height: number
  /** 高清倍率：输出像素 = 设计尺寸 × scale */
  scale?: number
  backgroundColor?: string
  /** 全局水印（prefs）：启用且文字非空时导出后合成，不进 Design JSON */
  watermark?: WatermarkPrefs | null
}

/** 浏览器编码不出目标格式（如旧 Safari 编 WebP 静默回退 PNG）时抛此错，调用方据此给人话提示 */
export class UnsupportedExportFormatError extends Error {
  readonly format: ImageExportFormat
  constructor(format: ImageExportFormat) {
    super(`当前浏览器无法编码 ${format.toUpperCase()}`)
    this.name = 'UnsupportedExportFormatError'
    this.format = format
  }
}

// 覆盖 modern-screenshot 内置的透明 1x1 默认占位：取不到的图必须显眼，不能伪装成设计的一部分
const MISSING_IMAGE_PLACEHOLDER = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23e2e8f0"/><g stroke="%23dc2626" stroke-width="16" opacity="0.22"><path d="M-20 320 L320 -20 M60 320 L400 -20 M140 320 L400 60 M-20 240 L240 -20" /></g><text x="200" y="158" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" fill="%2364748b" text-anchor="middle">IMAGE MISSING</text></svg>'

// ===== #4 剥离克隆节点自定义属性 =====

/** 只依赖 CSSStyleDeclaration 的最小面，方便单测用假对象钉住。返回摘掉的条数。 */
export interface StrippableStyle {
  readonly length: number
  item(index: number): string
  removeProperty(name: string): string
}

export function stripCustomProperties(style: StrippableStyle): number {
  // 先收集再删：边遍历边删会让 item(i) 错位漏删
  const names: string[] = []
  for (let i = 0; i < style.length; i++) {
    const name = style.item(i)
    if (name.startsWith('--')) names.push(name)
  }
  for (const name of names) style.removeProperty(name)
  return names.length
}

function stripCloneCustomProperties(cloned: Node): void {
  const style = (cloned as { style?: StrippableStyle }).style
  if (style) stripCustomProperties(style)
}

// ===== #14 字体 cssText 缓存 =====

/** font-family 计算值里命中的内置族（大小写不敏感，返回规范族名，去重保序）。 */
export function bundledFamiliesInStack(stack: string): string[] {
  const bundled = new Map(BUNDLED_FONT_FAMILIES.map(f => [f.toLowerCase(), f]))
  const out: string[] = []
  for (const family of parseFontFamilies(stack)) {
    const hit = bundled.get(family.toLowerCase())
    if (hit && !out.includes(hit)) out.push(hit)
  }
  return out
}

/**
 * 按族选 @font-face：同族全部字重都带上，与库原行为一致
 * （库按 fontFamilies 命中族名整族嵌入，不分字重）。顺序按 BUNDLED_FONT_FACES。
 */
export function selectBundledFaces(families: readonly string[]): BundledFontFace[] {
  const wanted = new Set(families.map(f => f.toLowerCase()))
  return BUNDLED_FONT_FACES.filter(f => wanted.has(f.family.toLowerCase()))
}

/** 用已内联的 dataURL 组装 @font-face cssText（与 bundledFontFaceCss 同口径）。 */
export function buildFontCssText(
  faces: readonly BundledFontFace[],
  dataUrlByFile: ReadonlyMap<string, string>
): string {
  return faces.map(f => [
    '@font-face {',
    `  font-family: '${f.family}';`,
    `  src: url(${dataUrlByFile.get(f.file)}) format('woff2');`,
    `  font-weight: ${f.weight};`,
    '  font-style: normal;',
    '  font-display: swap;',
    // unicode-range 分片（#11）：不带描述符两片同族同字重会互相覆盖，rest/core 字形必丢一头
    ...(f.unicodeRange ? [`  unicode-range: ${f.unicodeRange};`] : []),
    '}'
  ].join('\n')).join('\n')
}

export interface FontCssTextCache {
  /** faces 为空返回 null（走库默认路径）；任一文件抓取失败返回 null 且不缓存失败，下次重试。 */
  get(faces: readonly BundledFontFace[]): Promise<string | null>
  /** 已缓存的字体文件数（单测/诊断用） */
  cachedFileCount(): number
}

/**
 * 模块级字体缓存。失效策略：字体文件随部署版本走、文件名不变，
 * 页面会话内视为不可变（与库 fetch 的 force-cache 同口径）；抓取失败
 * 不入缓存，下一次导出重试。baseUrl 变化（子路径部署切换需刷新页面）
 * 不在本缓存生命周期内发生，fetchDataUrl 闭包已绑定当前 base。
 */
export function createFontCssTextCache(
  fetchDataUrl: (file: string) => Promise<string>
): FontCssTextCache {
  const fileCache = new Map<string, Promise<string>>()
  const textCache = new Map<string, Promise<string | null>>()
  const loadFile = (file: string): Promise<string> => {
    let pending = fileCache.get(file)
    if (!pending) {
      pending = fetchDataUrl(file)
      fileCache.set(file, pending)
      // 失败不缓存：摘掉让下次重试，别把一次网络抖动固化成整会话回退
      pending.catch(() => { if (fileCache.get(file) === pending) fileCache.delete(file) })
    }
    return pending
  }
  return {
    get(faces) {
      if (!faces.length) return Promise.resolve(null)
      const key = faces.map(f => f.file).join('|')
      let pending = textCache.get(key)
      if (!pending) {
        pending = Promise.all(faces.map(async f => [f.file, await loadFile(f.file)] as const))
          .then(pairs => buildFontCssText(faces, new Map(pairs)))
          .catch(() => null)
        textCache.set(key, pending)
        pending.then(text => {
          if (text === null && textCache.get(key) === pending) textCache.delete(key)
        })
      }
      return pending
    },
    cachedFileCount: () => fileCache.size
  }
}

function fontBaseUrl(): string {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'
  return base.endsWith('/') ? base : `${base}/`
}

const fontCssTextCache = createFontCssTextCache(async (file) => {
  const res = await fetch(`${fontBaseUrl()}fonts/${file}`, { cache: 'force-cache' })
  if (!res.ok) throw new Error(`字体抓取失败 ${file}: ${res.status}`)
  const blob = await res.blob()
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error(`字体读取失败 ${file}`))
    reader.readAsDataURL(blob)
  })
})

/**
 * 扫画布实际用到的内置族：只看带直属文本的元素（与 ensureBundledFontsLoaded
 * 同口径），外加 inline style 里写了内置族名的元素（伪元素 content 的字体
 * 挂在宿主元素上、宿主未必有直属文本）。继承来的栈在文本元素计算值里可见。
 */
export function collectUsedBundledFamilies(root: HTMLElement): string[] {
  const found: string[] = []
  const elements = [root, ...Array.from(root.querySelectorAll('*'))]
  for (const el of elements) {
    if (found.length >= BUNDLED_FONT_FAMILIES.length) break
    const ownText = Array.from(el.childNodes)
      .some(n => n.nodeType === 3 && (n.textContent || '').trim())
    if (!ownText) {
      const inline = el.getAttribute?.('style') || ''
      if (!BUNDLED_FONT_FAMILIES.some(f => inline.includes(f))) continue
    }
    for (const family of bundledFamiliesInStack(getComputedStyle(el).fontFamily)) {
      if (!found.includes(family)) found.push(family)
    }
  }
  return found
}

// ===== #5 上下文复用 =====

/** 上下文缓存键：尺寸×倍率×格式×背景。quality 不进键——复用时直接改 ctx.quality（编码时才读）。 */
export function exportContextKey(o: {
  width: number; height: number; scale: number
  format: ImageExportFormat; backgroundColor: string
}): string {
  return `${o.width}x${o.height}@${o.scale}|${o.format}|${o.backgroundColor}`
}

export interface ContextHandle<C> {
  context: C
  /** true = 命中缓存复用；false = 新建（含忙碌时的一次性上下文） */
  reused: boolean
  /** 渲染结束必须调用；failed=true 时销毁并逐出（上下文内部状态可能已污染） */
  release: (failed?: boolean) => void
}

export interface ExportContextCache<C> {
  acquire(
    key: string,
    node: object,
    fontKey: string,
    create: () => Promise<C>
  ): Promise<ContextHandle<C>>
  size(): number
  disposeAll(): void
}

/**
 * 导出上下文 LRU 缓存。失效条件：
 * - 节点身份变化（canvasRoot 重挂载/换节点）：旧上下文克隆的是旧节点，销毁重建；
 * - 字体集变化（fontKey 不同，cssText 固化在上下文里）：销毁重建；
 * - 渲染抛错：内部 svgStyles/tasks 可能半成品，逐出销毁，下次新建；
 * - 空闲超过 idleTtlMs：销毁释放 sandbox iframe 与图片请求缓存，
 *   同时把「同 URL 图片内容已变」的陈旧窗口封顶在 TTL 内；
 * - 超出 maxEntries：逐出最久未用的空闲上下文并销毁。
 * 同键并发（批量与单张理论上可重叠）不排队等待：走一次性上下文，
 * 用完即毁，行为与未复用时一致，也不会互相踩内部状态。
 */
export function createExportContextCache<C>(opts: {
  maxEntries: number
  idleTtlMs: number
  destroy: (context: C) => void
}): ExportContextCache<C> {
  interface Entry {
    context: C
    node: object
    fontKey: string
    busy: boolean
    timer: ReturnType<typeof setTimeout> | null
  }
  const entries = new Map<string, Entry>()
  const destroyEntry = (key: string, entry: Entry) => {
    if (entry.timer) clearTimeout(entry.timer)
    if (entries.get(key) === entry) entries.delete(key)
    try { opts.destroy(entry.context) } catch { /* ignore */ }
  }
  const armIdleTimer = (key: string, entry: Entry) => {
    if (entry.timer) clearTimeout(entry.timer)
    entry.timer = setTimeout(() => destroyEntry(key, entry), opts.idleTtlMs)
    // Node 下别让空闲定时器拖住进程退出（浏览器 setTimeout 返回 number，无 unref）
    ;(entry.timer as { unref?: () => void }).unref?.()
  }
  return {
    async acquire(key, node, fontKey, create) {
      let entry = entries.get(key)
      const mismatched = !!entry && (entry.node !== node || entry.fontKey !== fontKey)
      if (mismatched && !entry!.busy) { destroyEntry(key, entry!); entry = undefined }
      // 同键忙碌中（含旧节点/旧字体集还在渲染）：本次走一次性，别拆正在渲染的
      if (entry?.busy) {
        const context = await create()
        let released = false
        return {
          context, reused: false,
          release: () => {
            if (released) return
            released = true
            try { opts.destroy(context) } catch { /* ignore */ }
          }
        }
      }
      let reused = true
      if (!entry) {
        reused = false
        const context = await create()
        entry = { context, node, fontKey, busy: false, timer: null }
        entries.set(key, entry)
        // LRU 逐出：Map 插入序即最近使用序，只逐空闲的
        while (entries.size > opts.maxEntries) {
          let evicted = false
          for (const [k, e] of entries) {
            if (k !== key && !e.busy) { destroyEntry(k, e); evicted = true; break }
          }
          if (!evicted) break
        }
      } else {
        // 命中挪到队尾（最近使用），并停掉空闲销毁计时
        entries.delete(key)
        entries.set(key, entry)
        if (entry.timer) { clearTimeout(entry.timer); entry.timer = null }
      }
      const held = entry
      held.busy = true
      let released = false
      return {
        context: held.context,
        reused,
        release: (failed = false) => {
          if (released) return
          released = true
          held.busy = false
          if (failed) destroyEntry(key, held)
          else armIdleTimer(key, held)
        }
      }
    },
    size: () => entries.size,
    disposeAll() {
      for (const [key, entry] of [...entries]) destroyEntry(key, entry)
    }
  }
}

// 上限 3：单张/复制/批量常见组合就两三个；每个上下文挂 sandbox iframe +
// 默认样式表 + 图片 dataURL 缓存，无上限即长会话泄漏（ThumbForge 同教训）。
// 空闲 60s 销毁：批量行间隔与连点重导都在窗内，闲置后内存全还。
const contextCache = createExportContextCache<Context<HTMLElement>>({
  maxEntries: 3,
  idleTtlMs: 60_000,
  destroy: (ctx) => { void loadScreenshot().then(m => m.destroyContext(ctx)) }
})

/**
 * 复用前把上下文内部缓存对齐到「与新建等价」：
 * - fontFamilies 清空：克隆时按当前文本重新收集，避免历史族名累积让
 *   字体嵌入越滚越大（cssText 路径下也避免无文本时白塞整包字体）；
 * - requests（图片 URL→dataURL）只留当前画布仍引用的，摘掉已换走的图，
 *   既封顶内存，也避免同键位换图后还吃旧缓存。收集不到的引用
 *   （类名背景图等）被摘只损失一次重抓，不影响成品。
 */
function pruneContextCaches(ctx: Context<HTMLElement>, node: HTMLElement): void {
  ctx.fontFamilies.clear()
  if (!ctx.requests.size) return
  const live = new Set<string>()
  const add = (raw: string | null | undefined) => {
    if (!raw) return
    try { live.add(new URL(raw, document.baseURI).href) } catch { live.add(raw) }
  }
  node.querySelectorAll('img').forEach(img => add(img.src))
  node.querySelectorAll('image').forEach(img => add(img.getAttribute('href')))
  node.querySelectorAll('[style]').forEach(el => {
    const style = el.getAttribute('style') || ''
    for (const m of style.matchAll(/url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/g)) {
      add((m[1] ?? m[2] ?? m[3] ?? '').trim())
    }
  })
  for (const key of [...ctx.requests.keys()]) {
    let normalized = key
    try { normalized = new URL(key, document.baseURI).href } catch { /* 保持原样 */ }
    if (!live.has(normalized)) ctx.requests.delete(key)
  }
}

/** 只渲染成 dataURL（含水印合成），不触发下载。复制图片/批量/单张共用。 */
export async function renderCoverDataUrl(node: HTMLElement, options: ExportOptions): Promise<string> {
  const scale = options.scale && options.scale > 0 ? options.scale : 1
  const backgroundColor = options.backgroundColor || '#ffffff'
  // 先把画布实际用到的内置族逐个 load 完（懒加载的字体可能还没下载），
  // 再等全部字体就绪，确保导出图不回退系统字体、与画布一致
  try {
    await ensureBundledFontsLoaded(node)
    if (document.fonts?.ready) await document.fonts.ready
  } catch { /* ignore */ }

  // #14：实际用到的内置族组装 cssText（模块级缓存，重复导出零 fetch/base64）。
  // 抓取失败或没用到内置族时为 undefined，走库默认扫样式表路径，成品不变。
  let fontCssText: string | undefined
  let fontKey = 'lib'
  try {
    const faces = selectBundledFontFaces(collectUsedBundledFamilies(node), node.textContent || '')
    if (faces.length) {
      fontCssText = (await fontCssTextCache.get(faces)) ?? undefined
      if (fontCssText) fontKey = faces.map(f => f.file).join('|')
    }
  } catch { fontCssText = undefined; fontKey = 'lib' }

  const config: Options = {
    width: options.width,   // 设计真实尺寸，与 Canvas Zoom 无关
    height: options.height,
    scale,                  // 高清倍率：输出 = width*scale × height*scale
    backgroundColor,
    quality: options.quality,
    type: formatMime(options.format),
    // debug 下库会 warn 出取不到的具体 URL
    // 经 cast 读：tests 工程不含 vite/client 类型声明，直读 import.meta.env 会让单测 import 本文件时类型报错
    debug: Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV),
    fetch: { placeholderImage: MISSING_IMAGE_PLACEHOLDER },
    ...(fontCssText ? { font: { cssText: fontCssText } } : {}),
    onCloneEachNode: stripCloneCustomProperties
  }
  const shot = await loadScreenshot()
  const render = options.format === 'jpeg' ? shot.domToJpeg : options.format === 'webp' ? shot.domToWebp : shot.domToPng
  const key = exportContextKey({ width: options.width, height: options.height, scale, format: options.format, backgroundColor })
  const handle = await contextCache.acquire(key, node, fontKey, () =>
    shot.createContext(node, { ...config, autoDestruct: false }))
  const ctx = handle.context
  // quality/type 在编码时才读，复用时按本次参数对齐（type 已进缓存键，这里双保险：
  // domToJpeg(ctx) 传上下文时不会改 type，靠创建时的 type 必须与格式一致）
  ctx.quality = options.quality
  ctx.type = formatMime(options.format)
  pruneContextCaches(ctx, node)
  let raw: string
  try {
    raw = await render(ctx)
  } catch (err) {
    handle.release(true)
    throw err
  }
  handle.release()
  // 编码器不支持目标格式时会静默回退 PNG：宁可明确失败，也不能把 PNG 字节装进 .webp
  if (!dataUrlMatchesFormat(raw, options.format)) throw new UnsupportedExportFormatError(options.format)
  const dataUrl = await applyWatermarkToDataUrl(raw, options.watermark, formatMime(options.format), options.quality)
  if (!dataUrlMatchesFormat(dataUrl, options.format)) throw new UnsupportedExportFormatError(options.format)
  return dataUrl
}

export async function exportCover(
  node: HTMLElement,
  filename: string,
  options: ExportOptions,
  download?: (finalName: string, blob: Blob) => Promise<boolean>
) {
  const scale = options.scale && options.scale > 0 ? options.scale : 1
  try {
    const dataUrl = await renderCoverDataUrl(node, options)

    const finalName = filename.replace(/\.[^.]+$/, '') + `-${options.width * scale}x${options.height * scale}.${formatExt(options.format)}`
    // 先尝试 File System Access（用户手选位置）；返回 false / 不支持则降级为 <a download>
    const blob = await (await fetch(dataUrl)).blob()
    let handled = false
    if (download) {
      try { handled = await download(finalName, blob) } catch { handled = false }
    }
    if (!handled) {
      const link = document.createElement('a')
      link.download = finalName
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
    // 顺带返回 dataUrl：调用方可拿它缩一张 toast 拇指图（makeThumb），不影响下载本身
    return dataUrl
  } catch (err) {
    // 不弹浏览器 alert（阻塞式、黑话「查看控制台」）：抛给调用方，由界面用人话提示；批量导出靠它统计失败行
    console.error('导出失败:', err)
    throw err
  }
}
