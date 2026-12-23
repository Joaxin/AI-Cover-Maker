// 全局水印：只活在 prefs 与导出管线里，绝不进 Design JSON / 草稿 / 模板数据。
// 位图（PNG/JPEG/WebP/复制图片/批量）走导出后 canvas 合成；HTML 导出走 DOM 叠加层，
// 两条路共用同一份布局口径（computeWatermarkLayout），位置/字号/透明度一致。

export type WatermarkPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'

export const WATERMARK_POSITIONS: WatermarkPosition[] = [
  'top-left', 'top-right', 'bottom-left', 'bottom-right', 'center'
]

export interface WatermarkPrefs {
  enabled: boolean
  text: string
  position: WatermarkPosition
  /** 0.1–1，整体不透明度（底衬与文字一起淡） */
  opacity: number
  /** 字号相对画布短边的比例，0.015–0.08（短边口径：横竖版视觉大小一致） */
  sizeRatio: number
}

export const DEFAULT_WATERMARK: WatermarkPrefs = {
  enabled: false,
  text: '',
  position: 'bottom-right',
  opacity: 0.55,
  sizeRatio: 0.035
}

export const WATERMARK_TEXT_MAX = 60

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** prefs 里读出的水印配置不可信（旧版本/手改 localStorage）：逐字段钳制，坏值回默认 */
export function sanitizeWatermark(v: unknown): WatermarkPrefs {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { ...DEFAULT_WATERMARK }
  const p = v as Record<string, unknown>
  return {
    enabled: typeof p.enabled === 'boolean' ? p.enabled : DEFAULT_WATERMARK.enabled,
    text: typeof p.text === 'string' ? p.text.slice(0, WATERMARK_TEXT_MAX) : DEFAULT_WATERMARK.text,
    position: WATERMARK_POSITIONS.includes(p.position as WatermarkPosition)
      ? (p.position as WatermarkPosition)
      : DEFAULT_WATERMARK.position,
    opacity: typeof p.opacity === 'number' && Number.isFinite(p.opacity)
      ? clamp(p.opacity, 0.1, 1)
      : DEFAULT_WATERMARK.opacity,
    sizeRatio: typeof p.sizeRatio === 'number' && Number.isFinite(p.sizeRatio)
      ? clamp(p.sizeRatio, 0.015, 0.08)
      : DEFAULT_WATERMARK.sizeRatio
  }
}

/** 真正要不要画：开了开关但文字为空（或全空白）等于没开，别画一个空底衬 */
export function watermarkActive(wm: WatermarkPrefs | null | undefined): wm is WatermarkPrefs {
  return !!wm && wm.enabled && wm.text.trim().length > 0
}

export interface WatermarkLayout {
  fontSize: number
  /** 水印块距画布边缘的距离（px，输出像素口径） */
  pad: number
  /** 锚点：配合 align/baseline 决定水印块的落点（left=块左缘，right=块右缘，center=块中心） */
  x: number
  y: number
  align: 'left' | 'right' | 'center'
  baseline: 'top' | 'bottom' | 'middle'
}

export function computeWatermarkLayout(
  wm: WatermarkPrefs,
  width: number,
  height: number
): WatermarkLayout {
  const w = Math.max(1, width)
  const h = Math.max(1, height)
  const shortSide = Math.min(w, h)
  const fontSize = Math.max(10, Math.round(shortSide * wm.sizeRatio))
  const pad = Math.max(10, Math.round(shortSide * 0.03))
  switch (wm.position) {
    case 'top-left': return { fontSize, pad, x: pad, y: pad, align: 'left', baseline: 'top' }
    case 'top-right': return { fontSize, pad, x: w - pad, y: pad, align: 'right', baseline: 'top' }
    case 'bottom-left': return { fontSize, pad, x: pad, y: h - pad, align: 'left', baseline: 'bottom' }
    case 'center': return { fontSize, pad, x: w / 2, y: h / 2, align: 'center', baseline: 'middle' }
    case 'bottom-right':
    default: return { fontSize, pad, x: w - pad, y: h - pad, align: 'right', baseline: 'bottom' }
  }
}

/**
 * 长水印文案塞不进画布宽时等比缩字号（下限 8px），保证整块不溢出。
 * measuredWidth = 当前 fontSize 下的文字宽（含底衬内边距由调用方并入）。
 */
export function fitWatermarkFontSize(fontSize: number, measuredWidth: number, maxWidth: number): number {
  if (!(measuredWidth > maxWidth) || measuredWidth <= 0 || maxWidth <= 0) return fontSize
  return Math.max(8, Math.floor(fontSize * (maxWidth / measuredWidth)))
}

const WATERMARK_FONT_STACK = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif'

function drawWatermark(ctx: CanvasRenderingContext2D, wm: WatermarkPrefs, width: number, height: number) {
  const text = wm.text.trim()
  const layout = computeWatermarkLayout(wm, width, height)
  let fontSize = layout.fontSize
  const setFont = () => { ctx.font = `600 ${fontSize}px ${WATERMARK_FONT_STACK}` }
  setFont()
  // 底衬内边距随字号走；先量一遍，太宽就缩字号再量
  let padX = fontSize * 0.55
  let textWidth = ctx.measureText(text).width
  const fitted = fitWatermarkFontSize(fontSize, textWidth + padX * 2, width - layout.pad * 2)
  if (fitted !== fontSize) {
    fontSize = fitted
    padX = fontSize * 0.55
    setFont()
    textWidth = ctx.measureText(text).width
  }
  const padY = fontSize * 0.34
  const blockW = textWidth + padX * 2
  const blockH = fontSize + padY * 2
  const blockX = layout.align === 'left' ? layout.x : layout.align === 'right' ? layout.x - blockW : layout.x - blockW / 2
  const blockY = layout.baseline === 'top' ? layout.y : layout.baseline === 'bottom' ? layout.y - blockH : layout.y - blockH / 2

  ctx.save()
  ctx.globalAlpha = wm.opacity
  // 半透明深色底衬 + 白字：任何底色上都可读，又不抢画面
  ctx.fillStyle = 'rgba(12, 12, 14, 0.42)'
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') ctx.roundRect(blockX, blockY, blockW, blockH, blockH / 2)
  else ctx.rect(blockX, blockY, blockW, blockH)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, blockX + blockW / 2, blockY + blockH / 2 + fontSize * 0.04)
  ctx.restore()
}

/**
 * 把水印合成进一张已渲染好的位图 dataURL，按目标格式重新编码。
 * 未启用/文字为空时原样返回，零额外编码开销。
 */
export async function applyWatermarkToDataUrl(
  dataUrl: string,
  wm: WatermarkPrefs | null | undefined,
  mime: string,
  quality: number
): Promise<string> {
  if (!watermarkActive(wm)) return dataUrl
  const img = new Image()
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error('水印合成时图片加载失败'))
    img.src = dataUrl
  })
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('水印合成时 canvas 不可用')
  ctx.drawImage(img, 0, 0)
  drawWatermark(ctx, wm, canvas.width, canvas.height)
  return canvas.toDataURL(mime, quality)
}

/**
 * HTML 导出用的水印叠加层样式（与 canvas 版同一布局口径，尺寸为设计像素）。
 * 调用方把返回的样式逐条 set 到一个 div 上、textContent 填文字即可；
 * 文字走 textContent 不拼 HTML，天然防注入。
 */
export function watermarkOverlayStyle(
  wm: WatermarkPrefs,
  width: number,
  height: number
): Record<string, string> {
  const layout = computeWatermarkLayout(wm, width, height)
  const style: Record<string, string> = {
    position: 'absolute',
    zIndex: '9999',
    pointerEvents: 'none',
    maxWidth: `calc(100% - ${layout.pad * 2}px)`,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    boxSizing: 'border-box',
    padding: `${Math.round(layout.fontSize * 0.34)}px ${Math.round(layout.fontSize * 0.55)}px`,
    borderRadius: '999px',
    background: 'rgba(12, 12, 14, 0.42)',
    color: '#ffffff',
    opacity: String(wm.opacity),
    fontFamily: WATERMARK_FONT_STACK,
    fontSize: `${layout.fontSize}px`,
    fontWeight: '600',
    lineHeight: '1.2'
  }
  if (layout.align === 'left') style.left = `${layout.pad}px`
  else if (layout.align === 'right') style.right = `${layout.pad}px`
  else { style.left = '50%'; }
  if (layout.baseline === 'top') style.top = `${layout.pad}px`
  else if (layout.baseline === 'bottom') style.bottom = `${layout.pad}px`
  else style.top = '50%'
  const transforms: string[] = []
  if (layout.align === 'center') transforms.push('translateX(-50%)')
  if (layout.baseline === 'middle') transforms.push('translateY(-50%)')
  if (transforms.length) style.transform = transforms.join(' ')
  return style
}
