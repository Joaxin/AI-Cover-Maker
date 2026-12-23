// src/composables/useCanvasGuides.ts —— 标尺 / 参考线 / 网格（自 TemplateRenderer.vue 纯搬移，行为不变）
// 坐标一律用导出像素口径（0..viewWidth / 0..viewHeight）；props 传渲染器 props 对象本身
// （reactive proxy，勿解构），screenToViewport / dragDepth / emit 由渲染器注入。
import { computed, onUnmounted, ref, type Ref } from 'vue'
import type { CanvasGuide } from '@/types/types'
import type { GridStep } from '@/utils/prefs'
import { coalescePointer, type PointerPt } from './usePointerCoalesce'

export interface CanvasGuidesDeps {
  props: {
    scale: number; offsetX: number; offsetY: number
    viewWidth: number; viewHeight: number
    guides: CanvasGuide[]; gridStep: GridStep
    /** 平移待命态：此期间拖标尺/参考线不拉线（与元素拖拽同约定，B6） */
    panMode?: boolean
  }
  emit: (e: 'update-guides', guides: CanvasGuide[]) => void
  screenToViewport: (clientX: number, clientY: number) => { x: number; y: number }
  dragDepth: Ref<number>
}

export function useCanvasGuides(deps: CanvasGuidesDeps) {
  const { props, emit, screenToViewport, dragDepth } = deps
  const guideCoalesce = coalescePointer(applyGuideMove)
  // ===== 标尺与参考线（坐标一律用导出像素口径：0..viewWidth / 0..viewHeight） =====
  const RULER_PX = 26 // 与 .ruler-top/.ruler-left 的 26px 条宽保持一致
  const hairline = computed(() => 1 / props.scale + 'px')
  const hitline = computed(() => 8 / props.scale + 'px')
  const pending = ref<{ axis: 'v' | 'h'; pos: number } | null>(null)
  let guideSeq = 0
  let guideState: any = null

  function screenToCanvas(clientX: number, clientY: number) {
    const v = screenToViewport(clientX, clientY)
    return {
      x: (v.x - props.offsetX) / props.scale,
      y: (v.y - props.offsetY) / props.scale,
      sx: v.x,
      sy: v.y
    }
  }
  // 标尺落点仍在条上/画布外 → 视为取消或删除
  function guideValid(p: { x: number; y: number; sx: number; sy: number }, axis: 'v' | 'h') {
    if (axis === 'v') return p.sx >= RULER_PX && p.x >= 0 && p.x <= props.viewWidth
    return p.sy >= RULER_PX && p.y >= 0 && p.y <= props.viewHeight
  }
  function startRulerDrag(e: PointerEvent, axis: 'v' | 'h') {
    if (props.panMode) return
    const p = screenToCanvas(e.clientX, e.clientY)
    guideState = { axis, id: `g${Date.now()}${++guideSeq}`, temp: true, pos: Math.round(axis === 'v' ? p.x : p.y) }
    pending.value = { axis, pos: guideState.pos }
    dragDepth.value++
    window.addEventListener('pointermove', onGuideMove)
    window.addEventListener('pointerup', onGuideUp)
  }
  function startGuideDrag(e: PointerEvent, g: CanvasGuide) {
    if (props.panMode) return
    const p = screenToCanvas(e.clientX, e.clientY)
    guideState = { axis: g.axis, id: g.id, temp: false, grab: (g.axis === 'v' ? p.x : p.y) - g.pos }
    dragDepth.value++
    window.addEventListener('pointermove', onGuideMove)
    window.addEventListener('pointerup', onGuideUp)
  }
  function onGuideMove(e: PointerEvent) { guideCoalesce.schedule(e) }
  function applyGuideMove(e: PointerPt) {
    if (!guideState) return
    const p = screenToCanvas(e.clientX, e.clientY)
    const pos = Math.round((guideState.axis === 'v' ? p.x : p.y) - (guideState.grab || 0))
    guideState.pos = pos
    if (guideState.temp) pending.value = { axis: guideState.axis, pos }
    else emit('update-guides', props.guides.map(g => g.id === guideState.id ? { ...g, pos } : g))
  }
  function onGuideUp(e: PointerEvent) {
    guideCoalesce.flush() // st.pos 必须是最后一帧位置，落点有效性判定才准
    dragDepth.value = Math.max(0, dragDepth.value - 1)
    window.removeEventListener('pointermove', onGuideMove)
    window.removeEventListener('pointerup', onGuideUp)
    const st = guideState
    guideState = null
    pending.value = null
    if (!st) return
    const ok = guideValid(screenToCanvas(e.clientX, e.clientY), st.axis)
    if (st.temp) { if (ok) emit('update-guides', [...props.guides, { id: st.id, axis: st.axis, pos: st.pos }]) }
    else if (!ok) emit('update-guides', props.guides.filter(g => g.id !== st.id))
  }

  const RULER_STEPS = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000]
  // 主刻度间距（导出像素）：随 zoom 自适应到屏幕上至少 48px；网格「跟随刻度」也用它
  function majorStep() {
    return RULER_STEPS.find(s => s * props.scale >= 48) || RULER_STEPS[RULER_STEPS.length - 1]
  }
  const gridPx = computed(() => (props.gridStep > 0 ? props.gridStep : majorStep()))
  const dotRadius = computed(() => 1.2 / props.scale + 'px')
  function buildTicks(size: number, originPx: number) {
    const step = majorStep()
    const minor = step / 5
    const ticks: { v: number; px: number; minor?: boolean }[] = []
    const labels: { v: number; px: number }[] = []
    for (let v = 0; v <= size + 0.01; v += minor) {
      const px = originPx + v * props.scale
      const isMajor = Math.abs(v % step) < minor / 2
      ticks.push({ v: Math.round(v), px, minor: !isMajor })
      if (isMajor) labels.push({ v: Math.round(v), px })
    }
    return { ticks, labels }
  }
  const rulerX = computed(() => buildTicks(props.viewWidth, props.offsetX))
  const rulerY = computed(() => buildTicks(props.viewHeight, props.offsetY))
  const ticksX = computed(() => rulerX.value.ticks)
  const ticksY = computed(() => rulerY.value.ticks)
  const labelsX = computed(() => rulerX.value.labels)
  const labelsY = computed(() => rulerY.value.labels)

  onUnmounted(() => {
    guideCoalesce.cancel()
    window.removeEventListener('pointermove', onGuideMove)
    window.removeEventListener('pointerup', onGuideUp)
  })

  return { hairline, hitline, pending, gridPx, dotRadius, ticksX, ticksY, labelsX, labelsY, startRulerDrag, startGuideDrag }
}
