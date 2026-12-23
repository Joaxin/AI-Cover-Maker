// src/composables/useCanvasRatio.ts
// 画布比例与设计尺寸：平台预设、比例切换（expand/crop/scale + 锚点）、自定义尺寸、
// 切比例后满幅背景/贴边条自动拓展。自 App.vue 纯搬移，行为不变；
// 设计尺寸/比例等状态 ref 由 App 持有并注入（历史/自动暂存/导出共用同一份）。
import { nextTick, type Ref } from 'vue'
import { clampDesignSize, MAX_SIDE, MAX_AREA } from '../utils/exportBounds'
import { RATIO_OPTIONS, PLATFORM_SIZES, platformSizeLabel, ratioFromSize, ratioLabel, sizeForRatioValue } from '../utils/sizePresets'
import { savePrefs } from '../utils/prefs'
import type { Prefs } from '../utils/prefs'
import type { ResolvedTemplate, UserOverrides } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

export function useCanvasRatio(deps: {
  prefs: Prefs
  designSize: Ref<{ w: number; h: number }>
  canvasRatio: Ref<string>
  pendingRatio: Ref<string>
  nativeRatio: Ref<string>
  ratioAlgorithm: Ref<'expand' | 'crop' | 'scale'>
  ratioAnchor: Ref<{ x: number; y: number }>
  showRatioDialog: Ref<boolean>
  customW: Ref<number>
  customH: Ref<number>
  nativeSize: Ref<{ w: number; h: number }>
  displayTemplate: Ref<ResolvedTemplate | null>
  overrides: Ref<UserOverrides>
  rescaleGuides: (oldW: number, oldH: number, newW: number, newH: number) => void
  fitScreen: () => void
  toastMine: NotifyFn
}) {
  const {
    prefs, designSize, canvasRatio, pendingRatio, nativeRatio, ratioAlgorithm, ratioAnchor,
    showRatioDialog, customW, customH, nativeSize, displayTemplate, overrides,
    rescaleGuides, fitScreen, toastMine,
  } = deps
// ===== 比例 =====
// 预设定义（场景名/平台像素/比例换算）在 utils/sizePresets，这里只管切换管线
function applyPlatformPreset(e: Event) {
  const sel = e.target as HTMLSelectElement
  const p = PLATFORM_SIZES.find(x => `${x.w}x${x.h}` === sel.value)
  sel.value = ''
  if (!p) return
  customW.value = p.w
  customH.value = p.h
  applyCustomSize()
  toastMine(`${platformSizeLabel(p)} 已套用`, { icon: 'ruler' })
}
function sizeForRatio(ratio: string, refW: number): { w: number; h: number } {
  return sizeForRatioValue(ratio, refW, { w: customW.value, h: customH.value })
}
function handleRatioChange(e?: Event) {
  if (pendingRatio.value === canvasRatio.value) return
  if (pendingRatio.value === 'custom') {
    customW.value = designSize.value.w
    customH.value = designSize.value.h
    return
  }
  // 记住了算法就直接套用；选比例时按住 Alt 仍可弹框改设置
  const altHeld = (e as { altKey?: boolean } | undefined)?.altKey
  if (prefs.ratioAlgo && !altHeld) {
    applyRatioChange(prefs.ratioAlgo)
    toastMine(`已按记住的「${ALGO_CN[prefs.ratioAlgo]}」切到 ${pendingRatio.value}（想换算法：按住 Alt 再选比例）`, { icon: 'ruler' })
    return
  }
  showRatioDialog.value = true
}
const ALGO_CN: Record<'expand' | 'crop' | 'scale', string> = { expand: '同色扩展', crop: '对等裁切', scale: '等距缩放' }
function applyRatioChange(algorithm: 'expand' | 'crop' | 'scale', anchor?: { x: number; y: number }, remember?: boolean) {
  if (remember !== undefined) savePrefs({ ratioAlgo: remember ? algorithm : '' })
  const oldV = ratioVisRect()  // 切换前的可视矩形，贴边条靠它判断原本贴哪条边
  const oldW = designSize.value.w, oldH = designSize.value.h
  canvasRatio.value = pendingRatio.value
  ratioAlgorithm.value = algorithm
  ratioAnchor.value = algorithm === 'crop' && anchor ? anchor : { x: 0.5, y: 0.5 }
  const targetSize = pendingRatio.value === nativeRatio.value
    ? { ...nativeSize.value }
    : sizeForRatio(pendingRatio.value, nativeSize.value.w)
  // 原生宽 6000 切 9:16 得 6000×10667，绕过 clamp 会超单边与面积上限，导出易爆内存
  const clampedSize = clampDesignSize(targetSize.w, targetSize.h)
  if (clampedSize.clamped) toastMine(`该比例下画布 ${Math.round(targetSize.w)}×${Math.round(targetSize.h)} 超出安全上限，已等比压到 ${clampedSize.w}×${clampedSize.h}`, { icon: 'alert-triangle' })
  designSize.value = { w: clampedSize.w, h: clampedSize.h }
  rescaleGuides(oldW, oldH, designSize.value.w, designSize.value.h)
  showRatioDialog.value = false
  autoExtendBackgrounds(oldV)
  // Bug 2：比例变化带动设计尺寸变化，再自动重算视口并居中
  nextTick(() => fitScreen())
}
function applyCustomSize() {
  if (!(customW.value > 0) || !(customH.value > 0)) { toastMine('先在宽 / 高框里填大于 0 的像素数', { icon: 'alert-triangle' }); return }
  const sz = clampDesignSize(customW.value, customH.value)
  if (sz.clamped) toastMine(`自定义尺寸超出安全上限，已压到 ${sz.w}×${sz.h}（单边 ≤${MAX_SIDE}px、总面积 ≤${MAX_AREA / 1e6}MP，否则导出易爆内存）`, { icon: 'alert-triangle' })
  const oldV = ratioVisRect()
  const oldW = designSize.value.w, oldH = designSize.value.h
  canvasRatio.value = 'custom'
  // 顶部比例下拉同步显示「自定义」，不再与画布实际尺寸各说各话
  pendingRatio.value = 'custom'
  designSize.value = { w: sz.w, h: sz.h }
  rescaleGuides(oldW, oldH, designSize.value.w, designSize.value.h)
  autoExtendBackgrounds(oldV)
  toastMine(`已套用 ${designSize.value.w} × ${designSize.value.h}`, { icon: 'ruler' })
  nextTick(() => fitScreen())
}

// 当前视口映射回原生坐标系的可视矩形（与 TemplateRenderer contentOffset 同一套公式）
function ratioVisRect() {
  const nw = nativeSize.value.w, nh = nativeSize.value.h
  const vw = designSize.value.w, vh = designSize.value.h
  const s = ratioAlgorithm.value === 'scale' ? Math.min(vw / nw, vh / nh) : 1
  const ox = (vw - nw * s) * ratioAnchor.value.x, oy = (vh - nh * s) * ratioAnchor.value.y
  return { x: -ox / s, y: -oy / s, w: vw / s, h: vh / s }
}
// 切比例自动拓展：1. 满幅背景/纹理/渐变层拉伸补满新可视区 2. 贴边横条（胶片条/危险条纹/地脚线）吸附原贴的边 3. 贴边竖条（电影齿孔/侧栏条）纵向拉伸补满、水平位不动。普通内容不动。
// 走 overrides 通道，属性面板/撤销/导出天然一致。oldV=切换可视矩形，缺省用当前（贴边判定需要切换前的位置关系）
function autoExtendBackgrounds(oldV?: { x: number; y: number; w: number; h: number }) {
  const t = displayTemplate.value
  if (!t) return
  const v = ratioVisRect()
  const ref = oldV || v
  const nw = nativeSize.value.w, nh = nativeSize.value.h
  const patches: Record<string, { x: number; y: number; width: number; height: number }> = {}
  let bgN = 0, barN = 0, sideN = 0
  for (const el of t.elements as any[]) {
    if (el.type !== 'image' && el.type !== 'shape' && el.type !== 'overlay') continue
    // 渲染层把 'top-left' 与缺省视为同义（el.anchor || 'top-left'），这里同口径：显式写 top-left 不算锚定
    if (el.locked || (el.anchor && el.anchor !== 'top-left') || (el.rotation && Math.abs(el.rotation) > 0.01)) continue
    const x = Number(el.x) || 0, y = Number(el.y) || 0, w = Number(el.width) || 0, h = Number(el.height) || 0
    if (w <= 0 || h <= 0) continue
    const fullW = w >= 0.85 * nw && x <= 0.15 * nw && x + w >= 0.85 * nw
    const fullH = h >= 0.85 * nh && y <= 0.15 * nh && y + h >= 0.85 * nh
    if (fullW && fullH) {
      // 满幅背景层：包围盒拉伸补满新可视区
      const nx = Math.min(x, v.x), ny = Math.min(y, v.y)
      const nx2 = Math.max(x + w, v.x + v.w), ny2 = Math.max(y + h, v.y + v.h)
      if (nx > x - 1.5 && ny > y - 1.5 && nx2 < x + w + 1.5 && ny2 < y + h + 1.5) continue
      patches[el.id] = { x: Math.round(nx), y: Math.round(ny), width: Math.round(nx2 - nx), height: Math.round(ny2 - ny) }
      bgN++
      continue
    }
    if (fullW && h <= 0.2 * nh) {
      // 贴边横条：判断切换前贴哪条横边（≤2px 算贴），保持到该边的原距离映射到新可视区
      const distTop = y - ref.y, distBot = ref.y + ref.h - (y + h)
      if (distTop > 2 && distBot > 2) continue
      const ny = distTop <= distBot ? v.y + distTop : v.y + v.h - distBot - h
      if (Math.abs(ny - y) < 1.5) continue
      patches[el.id] = { x: Math.round(x), y: Math.round(ny), width: Math.round(w), height: Math.round(h) }
      barN++
      continue
    }
    if (fullH && w <= 0.2 * nw) {
      // 贴边竖条：横向位置与宽度原样保留（天然跟左右边），只把高度拉满新可视区
      const ny = Math.min(y, v.y), ny2 = Math.max(y + h, v.y + v.h)
      if (ny > y - 1.5 && ny2 < y + h + 1.5) continue
      patches[el.id] = { x: Math.round(x), y: Math.round(ny), width: Math.round(w), height: Math.round(ny2 - ny) }
      sideN++
    }
  }
  const ids = Object.keys(patches)
  if (!ids.length) return
  const next: UserOverrides = { ...overrides.value, elements: { ...(overrides.value.elements || {}) } }
  for (const id of ids) next.elements![id] = { ...(next.elements![id] || {}), ...patches[id] }
  overrides.value = next
  const acts: string[] = []
  if (bgN) acts.push(`拉伸 ${bgN} 个满幅背景层`)
  if (barN) acts.push(`吸附 ${barN} 个贴边条`)
  if (sideN) acts.push(`拉长 ${sideN} 条竖贴边条`)
  toastMine(`已自动${acts.join('、')}贴合新画布（Ctrl+Z 可撤销）`, { icon: 'shapes' })
}
  return {
    RATIO_OPTIONS, PLATFORM_SIZES, platformSizeLabel, applyPlatformPreset, ratioFromSize, sizeForRatio, ratioLabel,
    handleRatioChange, applyRatioChange, applyCustomSize,
  }
}
