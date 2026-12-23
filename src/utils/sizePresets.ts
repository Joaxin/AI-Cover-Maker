// src/utils/sizePresets.ts —— 画布比例与平台尺寸预设（单一真值）。
// 比例下拉与平台尺寸下拉都说人话：场景名在前、比例/像素在后，用户按「发到哪」选，
// 不用先把 21:9、3:4 翻译成平台。useCanvasRatio 只管切换管线，定义全在这里。

export interface RatioOption {
  /** 比例值，'custom' 为自定义尺寸；其余形如 '21:9'，与历史草稿里的 canvasRatio 同口径 */
  value: string
  /** 下拉文案：场景名 + 比例 */
  label: string
}

/** 比例下拉选项（顺序：横幅 → 横版 → 方图 → 竖版 → 自定义） */
export const RATIO_OPTIONS: RatioOption[] = [
  { value: '21:9', label: '公众号封面 21:9' },
  { value: '2:1', label: '博客横幅 2:1' },
  { value: '16:9', label: 'B站封面 16:9' },
  { value: '4:3', label: '横版配图 4:3' },
  { value: '1:1', label: '方图 1:1' },
  { value: '4:5', label: '图文竖版 4:5' },
  { value: '3:4', label: '小红书竖版 3:4' },
  { value: '9:16', label: '竖屏视频 9:16' },
  { value: 'custom', label: '自定义尺寸' },
]

export interface PlatformSize {
  /** 场景名（说人话，不带像素） */
  name: string
  /** 该平台封面的常用比例说法，仅作下拉标注 */
  ratio: string
  w: number
  h: number
}

/** 平台标准像素（2026-09 口径）：选中即按精确像素走「自定义」管线套用 */
export const PLATFORM_SIZES: PlatformSize[] = [
  { name: '公众号头图', ratio: '2.35:1', w: 900, h: 383 },
  { name: 'B站封面', ratio: '16:9', w: 2560, h: 1440 },
  { name: '博客/OG 分享图', ratio: '1.91:1', w: 1200, h: 630 },
  { name: 'GitHub 社交预览', ratio: '2:1', w: 1280, h: 640 },
  { name: '小红书竖版', ratio: '3:4', w: 1242, h: 1656 },
  { name: '小红书方图', ratio: '1:1', w: 1080, h: 1080 },
  { name: '抖音竖版', ratio: '3:4', w: 1080, h: 1440 },
]

/** 平台尺寸下拉文案：场景名 + 比例 + 精确像素 */
export function platformSizeLabel(p: PlatformSize): string {
  return `${p.name} ${p.ratio} · ${p.w}×${p.h}`
}

function parseRatio(ratio: string): [number, number] | null {
  const m = ratio.match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/)
  if (!m) return null
  const rw = Number(m[1]), rh = Number(m[2])
  return rw > 0 && rh > 0 ? [rw, rh] : null
}

/**
 * 由像素尺寸反推比例值：与已知比例的宽高比差 <0.01 才认，取最接近的一个；
 * 都不像则 'custom'（如公众号 1800×766=2.35:1 与 21:9 差 0.017，保持自定义、像素不被改写）。
 */
export function ratioFromSize(w: number, h: number): string {
  if (!(w > 0) || !(h > 0)) return 'custom'
  const actual = w / h
  let best = 'custom', bestDiff = 0.01
  for (const opt of RATIO_OPTIONS) {
    const parsed = parseRatio(opt.value)
    if (!parsed) continue
    const diff = Math.abs(actual - parsed[0] / parsed[1])
    if (diff < bestDiff) { best = opt.value; bestDiff = diff }
  }
  return best
}

/**
 * 比例 → 设计尺寸：宽锚定 refW（模板原生宽），高按比例算。
 * 任意 'a:b' 都能算（含历史草稿里已下线的比例值）；'custom' 用调用方给的自定义像素。
 */
export function sizeForRatioValue(
  ratio: string,
  refW: number,
  custom: { w: number; h: number },
): { w: number; h: number } {
  if (ratio === 'custom') return { w: custom.w || 1000, h: custom.h || 1000 }
  const parsed = parseRatio(ratio)
  if (!parsed) return { w: refW, h: refW }
  return { w: refW, h: Math.round(refW * parsed[1] / parsed[0]) }
}

/** 比例值 → 说人话的标签（切比例确认框等处用）；未知值原样返回 */
export function ratioLabel(ratio: string): string {
  return RATIO_OPTIONS.find(o => o.value === ratio)?.label ?? ratio
}
