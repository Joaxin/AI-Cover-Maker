// src/utils/htmlExporter.ts
// 单文件 HTML 导出：克隆画布 DOM + 内联同源样式表，CSS 动画原样保留（零第三方依赖）。
// 图片（本地与外部）尽量 fetch 成 data URL 内嵌；内嵌不了的外部引用（跨域无 CORS、
// CSS 里的字体/背景 url、<link>/<iframe> 等）必须明确列给用户——
// 否则文件看着「自包含」，离线打开才发现缺图缺字体，是最难排查的那种残缺。

import { watermarkActive, watermarkOverlayStyle, type WatermarkPrefs } from './watermark'

const EDITOR_DECORATIONS = ['.sel-outline', '.resize-handle', '.rot-handle', '.lock-badge', '.guide-line']
const EDITOR_CLASSES = ['cursor-move', 'locked-el']
/** 单个外部资源的 fetch 超时：慢服务器不能把整个导出挂死 */
const FETCH_TIMEOUT_MS = 8000

function collectSameOriginCss(): { css: string; skipped: number } {
  const chunks: string[] = []
  let skipped = 0
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = (sheet as CSSStyleSheet).cssRules
      if (rules) for (const rule of Array.from(rules)) chunks.push(rule.cssText)
    } catch {
      /* 跨域样式表无法读取规则，计入 skipped 由调用方出声 */
      skipped++
    }
  }
  // CSS 内容里出现 </style 会提前截断导出文件，浏览器宽容写法（大写/转义引号）也要盖到
  const css = chunks.join('\n').replace(/<\/style/gi, '<\\/style')
  return { css, skipped }
}

function buildStageClone(node: HTMLElement, width: number, height: number): HTMLElement {
  const clone = node.cloneNode(true) as HTMLElement
  for (const sel of EDITOR_DECORATIONS) {
    clone.querySelectorAll(sel).forEach((n) => n.remove())
  }
  clone.querySelectorAll(EDITOR_CLASSES.map((c) => `.${c}`).join(',')).forEach((n) => {
    EDITOR_CLASSES.forEach((c) => n.classList.remove(c))
  })
  clone.style.position = 'absolute'
  clone.style.inset = '0'
  clone.style.width = `${width}px`
  clone.style.height = `${height}px`
  clone.style.overflow = 'hidden'
  return clone
}

async function toDataUrl(src: string): Promise<string> {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = ctrl ? setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS) : undefined
  try {
    const res = await fetch(src, ctrl ? { signal: ctrl.signal } : undefined)
    // 404 的 HTML 错误页也会被 fetch 成功返回，不查 ok 就会把错误页当图片内嵌
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const blob = await res.blob()
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

type ResourceKind = 'embedded' | 'fetchable' | 'external' | 'ignore'

/**
 * 资源分类：
 * - embedded：data: 已内嵌 / #片段引用，离线可用
 * - fetchable：blob:、相对路径、同源、外部 http(s)——都尝试 fetch 内嵌
 *   （外部图若对方开了 CORS 就能真自包含；没开会在失败后进提示清单）
 * - external：不适合 fetch 内嵌的引用（link/iframe/音视频等由调用处直接登记）
 * - ignore：空值、about:/javascript: 等非资源引用
 */
function classifyUrl(raw: string): ResourceKind {
  const url = raw.trim()
  if (!url || url.startsWith('#')) return 'ignore'
  if (/^data:/i.test(url)) return 'embedded'
  if (/^(about|javascript|mailto|tel):/i.test(url)) return 'ignore'
  if (/^blob:/i.test(url)) return 'fetchable'
  try {
    const abs = new URL(url, location.href)
    if (abs.protocol === 'http:' || abs.protocol === 'https:') return 'fetchable'
    return 'ignore'
  } catch {
    return 'ignore'
  }
}

function isExternalUrl(raw: string): boolean {
  try {
    const abs = new URL(raw.trim(), location.href)
    return (abs.protocol === 'http:' || abs.protocol === 'https:') && abs.origin !== location.origin
  } catch {
    return false
  }
}

interface InlineResult {
  /** 本地/同源图内嵌失败数（与旧口径一致，App 的 toast 在用） */
  failedImages: number
  /** 未能内嵌、离线打开可能缺失的资源清单（外部引用 + 内嵌失败的本地引用），已去重 */
  externalResources: string[]
}

const URL_RE = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/g

function extractCssUrls(css: string): string[] {
  const urls: string[] = []
  // 先剥注释，免得注释里举例的 url() 被误报成外部资源
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of clean.matchAll(URL_RE)) {
    const u = (m[1] ?? m[2] ?? m[3] ?? '').trim()
    if (u) urls.push(u)
  }
  for (const m of clean.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']/g)) {
    if (m[1]) urls.push(m[1].trim())
  }
  return urls
}

/**
 * srcset 候选拆分（按规范的词法：URL 收至空白为止，逗号可以出现在 URL 本体里，
 * 如 Cloudinary 的 w_100,h_100 变换参数、data: 的分隔逗号；不能简单 split(',')）。
 */
function parseSrcset(srcset: string): Array<{ url: string; descriptor: string }> {
  const out: Array<{ url: string; descriptor: string }> = []
  let i = 0
  const n = srcset.length
  while (i < n) {
    while (i < n && /[\s,]/.test(srcset[i])) i++
    if (i >= n) break
    const start = i
    while (i < n && !/\s/.test(srcset[i])) i++
    let url = srcset.slice(start, i)
    if (url.endsWith(',')) {
      url = url.replace(/,+$/, '')
      if (url) out.push({ url, descriptor: '' })
      continue
    }
    while (i < n && /\s/.test(srcset[i])) i++
    const dStart = i
    while (i < n && srcset[i] !== ',') i++
    const descriptor = srcset.slice(dStart, i).trim()
    if (url) out.push({ url, descriptor })
  }
  return out
}

async function inlineResources(root: HTMLElement, css: string): Promise<InlineResult> {
  const unresolved = new Set<string>()
  let failedImages = 0
  // 同一 URL 只 fetch 一次（装饰图常在多处复用）
  const cache = new Map<string, Promise<string>>()
  const fetchOnce = (url: string) => {
    let p = cache.get(url)
    if (!p) { p = toDataUrl(url); cache.set(url, p) }
    return p
  }
  // 尝试内嵌一个 URL：成功返回 data URL；失败登记清单并返回 null
  const tryInline = async (url: string): Promise<string | null> => {
    const kind = classifyUrl(url)
    if (kind === 'embedded' || kind === 'ignore') return null
    try {
      return await fetchOnce(url)
    } catch (err) {
      unresolved.add(url)
      if (!isExternalUrl(url)) failedImages++
      console.warn('资源内联失败，导出文件离线打开可能缺失:', url, err)
      return null
    }
  }
  // 不尝试内嵌、只登记的引用（音视频本体、link、iframe、script 等）
  const noteOnly = (url: string | null) => {
    if (!url) return
    const kind = classifyUrl(url)
    if (kind === 'fetchable') unresolved.add(url.trim())
  }

  const tasks: Array<Promise<void>> = []

  // <img src/srcset>、<source src/srcset>、<video poster>：图片类，尽量内嵌
  const inlineAttr = (el: Element, attr: string) => {
    const val = el.getAttribute(attr)
    if (!val) return
    tasks.push(tryInline(val).then((d) => { if (d) el.setAttribute(attr, d) }))
  }
  const inlineSrcset = (el: Element) => {
    const val = el.getAttribute('srcset')
    if (!val) return
    const candidates = parseSrcset(val)
    if (!candidates.length) return
    tasks.push((async () => {
      let changed = false
      const parts = await Promise.all(candidates.map(async (c) => {
        const d = await tryInline(c.url)
        if (d) changed = true
        return `${d || c.url}${c.descriptor ? ` ${c.descriptor}` : ''}`
      }))
      // 一个都没内嵌成功就别重写原文，免得解析口径差异把原本可用的 srcset 改坏
      if (changed) el.setAttribute('srcset', parts.join(', '))
    })())
  }
  root.querySelectorAll('img').forEach((img) => { inlineAttr(img, 'src'); inlineSrcset(img) })
  root.querySelectorAll('source').forEach((s) => {
    // <picture> 里的 source 是图片可内嵌；<video>/<audio> 里的本体太大，只登记
    if (s.parentElement?.tagName === 'PICTURE') { inlineAttr(s, 'src'); inlineSrcset(s) }
    else noteOnly(s.getAttribute('src'))
  })
  root.querySelectorAll('video').forEach((v) => { inlineAttr(v, 'poster'); noteOnly(v.getAttribute('src')) })
  root.querySelectorAll('audio').forEach((a) => noteOnly(a.getAttribute('src')))
  root.querySelectorAll('link[href]').forEach((l) => noteOnly(l.getAttribute('href')))
  // SVG <image> 同样是图片，尽量内嵌（href 与旧版 xlink:href 都看）
  root.querySelectorAll('image').forEach((im) => {
    inlineAttr(im, 'href')
    inlineAttr(im, 'xlink:href')
  })
  root.querySelectorAll('iframe[src], script[src], embed[src], object[data]').forEach((el) => {
    noteOnly(el.getAttribute('src') || el.getAttribute('data'))
  })

  // 内联 style 里的全部 url()（background / mask / border-image…不止第一张背景图）
  root.querySelectorAll<HTMLElement>('[style]').forEach((el) => {
    const styleText = el.getAttribute('style') || ''
    const urls = extractCssUrls(styleText)
    if (!urls.length) return
    tasks.push((async () => {
      const replacements = new Map<string, string>()
      await Promise.all(Array.from(new Set(urls)).map(async (u) => {
        const d = await tryInline(u)
        if (d) replacements.set(u, d)
      }))
      if (!replacements.size) return
      el.setAttribute('style', styleText.replace(URL_RE, (whole, dq, sq, bare) => {
        const u = (dq ?? sq ?? bare ?? '').trim()
        const d = replacements.get(u)
        return d ? `url("${d}")` : whole
      }))
    })())
  })

  await Promise.all(tasks)

  // 收集到的样式表里的 url()/@import（@font-face 字体、CSS 背景等）不逐个内嵌：
  // 字体文件体积与跨域都不可控，保守登记清单让用户知道离线会缺什么。
  for (const u of extractCssUrls(css)) {
    if (classifyUrl(u) === 'fetchable') unresolved.add(u)
  }

  return { failedImages, externalResources: Array.from(unresolved) }
}

export interface HtmlExportStats {
  skippedStylesheets: number
  failedImages: number
  /** 未能内嵌的外部/本地引用清单：离线打开可能缺图/缺字体，调用方应明确提示用户 */
  externalResources: string[]
}

function buildHtmlDoc(clone: HTMLElement, width: number, height: number, title: string, css: string, skipped: number, inline: InlineResult): { doc: string; stats: HtmlExportStats } {
  const safeTitle = title.replace(/[<>&]/g, '')
  const doc = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeTitle}</title>
<style>${css}</style>
<style>
html,body{margin:0;min-height:100%;background:#0b0c0e}
body{display:flex;align-items:center;justify-content:center;min-height:100vh;overflow:auto}
#stage{position:relative;flex:0 0 auto;width:${width}px;height:${height}px;transform-origin:center center;box-shadow:0 24px 80px rgba(0,0,0,.55)}
</style>
</head>
<body>
<div id="stage">${clone.outerHTML}</div>
<script>
(function(){
  var W=${width},H=${height},stage=document.getElementById('stage');
  function fit(){
    var s=Math.min((window.innerWidth-48)/W,(window.innerHeight-48)/H);
    stage.style.transform='scale('+s+')';
  }
  window.addEventListener('resize',fit);fit();
})();
</script>
</body>
</html>`
  return { doc, stats: { skippedStylesheets: skipped, failedImages: inline.failedImages, externalResources: inline.externalResources } }
}

export interface HtmlExportOptions {
  width: number
  height: number
  title?: string
  /**
   * 有未能内嵌的外部资源时的提示回调。提供时由调用方提示（toast 等）；
   * 不提供则本模块用 alert 列清单——绝不静默产出离线残缺的文件。
   */
  onExternalResources?: (resources: string[]) => void
  /** 全局水印（prefs）：启用时以 DOM 叠加层带进 HTML，与位图导出同一布局口径 */
  watermark?: WatermarkPrefs | null
}

function warnExternalResources(resources: string[], options: HtmlExportOptions) {
  if (!resources.length) return
  if (options.onExternalResources) { options.onExternalResources(resources); return }
  const shown = resources.slice(0, 10).map((u) => `• ${u.length > 120 ? `${u.slice(0, 117)}…` : u}`)
  const more = resources.length > shown.length ? `\n…等共 ${resources.length} 个` : ''
  alert(
    `HTML 已导出，但以下 ${resources.length} 个资源未能内嵌（外部链接或本地文件），离线打开可能缺图/缺字体：\n` +
    `${shown.join('\n')}${more}\n联网打开可正常显示；如需完全离线，请把这些图片换成本地上传后重新导出。`,
  )
}

export async function exportHtml(
  node: HTMLElement,
  filename: string,
  options: HtmlExportOptions,
  download?: (finalName: string, blob: Blob) => Promise<boolean>
): Promise<HtmlExportStats | null> {
  try {
    const clone = buildStageClone(node, options.width, options.height)
    // 水印只在导出克隆上叠加：画布 DOM 与 Design JSON 里永远没有它。
    // 文字走 textContent 而非拼 HTML，用户输入什么都只是文字。
    if (watermarkActive(options.watermark)) {
      const mark = document.createElement('div')
      mark.className = 'export-watermark'
      mark.textContent = options.watermark.text.trim()
      for (const [k, v] of Object.entries(watermarkOverlayStyle(options.watermark, options.width, options.height))) {
        mark.style.setProperty(k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), v)
      }
      clone.appendChild(mark)
    }
    const { css, skipped } = collectSameOriginCss()
    const inline = await inlineResources(clone, css)
    const { doc, stats } = buildHtmlDoc(clone, options.width, options.height, options.title || filename, css, skipped, inline)
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' })
    const finalName = filename.replace(/\.[^.]+$/, '') + `-${options.width}x${options.height}.html`
    // 先尝试 File System Access（用户手选位置）；返回 false / 不支持则降级为 <a download>
    let handled = false
    if (download) {
      try { handled = await download(finalName, blob) } catch { handled = false }
    }
    if (!handled) {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.download = finalName
      link.href = url
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setTimeout(() => URL.revokeObjectURL(url), 2000)
    }
    warnExternalResources(stats.externalResources, options)
    return stats
  } catch (err) {
    console.error('HTML 导出失败:', err)
    alert('HTML 导出失败，请查看控制台')
    return null
  }
}
