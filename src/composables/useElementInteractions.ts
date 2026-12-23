// src/composables/useElementInteractions.ts —— 元素交互（自 TemplateRenderer.vue 纯搬移，行为不变）
// Move（多选/编组/吸附）/ 细元素热区 / Alt 循环拾取 / Resize / Rotate / 选中控制柄样式。
// props 传渲染器 props 对象本身（reactive proxy，勿解构）；坐标换算、内容适配、编组索引、
// 网格步长与 dragDepth 由渲染器注入，emit 与搬移前同签名。
import { computed, onUnmounted, ref, type ComputedRef, type Ref } from 'vue'
import type { CanvasGuide, ResolvedTemplate } from '@/types/types'
import { rotAABB } from '@/utils/geometry'
import { coalescePointer, type PointerPt } from './usePointerCoalesce'
import { anchorMap, getTopLeft, isInert, safeNum } from './useElementStyle'

export interface ElementInteractionsDeps {
  props: {
    template: ResolvedTemplate; selectedIds: string[]; panMode: boolean
    scale: number; viewWidth: number; viewHeight: number
    guides: CanvasGuide[]; grid: boolean
  }
  emit: {
    (e: 'select-element', payload: { id: string | null; additive: boolean }): void
    (e: 'update-elements', updates: Array<{ id: string; x: number; y: number }>): void
    (e: 'update-element-transform', payload: { id: string; x?: number; y?: number; width?: number; height?: number; rotation?: number }): void
  }
  screenToNative: (clientX: number, clientY: number) => { x: number; y: number }
  contentScale: ComputedRef<number>
  contentOffset: ComputedRef<{ x: number; y: number }>
  groupIndex: ComputedRef<Map<string, string>>
  gridPx: ComputedRef<number>
  dragDepth: Ref<number>
}

export function useElementInteractions(deps: ElementInteractionsDeps) {
  const { props, emit, screenToNative, contentScale, contentOffset, groupIndex, gridPx, dragDepth } = deps
  const moveCoalesce = coalescePointer(applyMoveMove)
  const resizeCoalesce = coalescePointer(applyResizeMove)
  const rotateCoalesce = coalescePointer(applyRotateMove)

  // ===== 控制柄定义（旋转态缩放数学见 startResize） =====
  const HANDLES = [
    { key: 'nw', left: '0%', top: '0%', cursor: 'nwse-resize', sign: { x: -1, y: -1 }, fixed: { x: 1, y: 1 } },
    { key: 'n', left: '50%', top: '0%', cursor: 'ns-resize', sign: { x: 0, y: -1 }, fixed: { x: 0.5, y: 1 } },
    { key: 'ne', left: '100%', top: '0%', cursor: 'nesw-resize', sign: { x: 1, y: -1 }, fixed: { x: 0, y: 1 } },
    { key: 'e', left: '100%', top: '50%', cursor: 'ew-resize', sign: { x: 1, y: 0 }, fixed: { x: 0, y: 0.5 } },
    { key: 'se', left: '100%', top: '100%', cursor: 'nwse-resize', sign: { x: 1, y: 1 }, fixed: { x: 0, y: 0 } },
    { key: 's', left: '50%', top: '100%', cursor: 'ns-resize', sign: { x: 0, y: 1 }, fixed: { x: 0.5, y: 0 } },
    { key: 'sw', left: '0%', top: '100%', cursor: 'nesw-resize', sign: { x: -1, y: 1 }, fixed: { x: 1, y: 0 } },
    { key: 'w', left: '0%', top: '50%', cursor: 'ew-resize', sign: { x: -1, y: 0 }, fixed: { x: 1, y: 0.5 } }
  ]
  // 控制柄保持恒定屏幕尺寸（抵消 zoom 与内容适配缩放）
  const hs = computed(() => Math.min(40, 12 / (props.scale * contentScale.value)))
  const rotGap = computed(() => 28 / (props.scale * contentScale.value))
  function handleStyle(h: any) {
    return { left: h.left, top: h.top, width: hs.value + 'px', height: hs.value + 'px', transform: 'translate(-50%,-50%)', cursor: h.cursor }
  }
  const rotHandleStyle = computed(() => ({
    left: '50%', top: '0%', width: hs.value * 1.4 + 'px', height: hs.value * 1.4 + 'px',
    transform: `translate(-50%,-50%) translateY(${-rotGap.value}px)`, cursor: 'grab'
  }))
  const lockBadgeStyle = computed(() => ({
    left: '0%', top: '0%', transform: 'translate(-50%,-50%)', fontSize: hs.value * 1.3 + 'px'
  }))

  function rotatePoint(p: { x: number; y: number }, rot: number, origin: { x: number; y: number }) {
    const c = Math.cos(rot), s = Math.sin(rot)
    return { x: origin.x + p.x * c - p.y * s, y: origin.y + p.x * s + p.y * c }
  }

  // ===== Move（支持多选整体拖拽 + 参考线/元素/画布边缘吸附） =====
  const snap = ref<{ v: number | null; h: number | null }>({ v: null, h: null })
  let moveState: any = null
  function handlePointerDown(e: PointerEvent, el: any) {
    // 平移待命态：这一下是拖画布，不是拖元素（pointerdown 早于 mousedown，必须在这里拦）
    if (props.panMode) return
    if (e.button !== 0) return
    e.preventDefault()
    const additive = e.shiftKey
    const wasSelected = props.selectedIds.includes(el.id)
    let moveIds: string[]
    let maybeRemove = false
    if (additive) {
      if (wasSelected) { moveIds = [...props.selectedIds]; maybeRemove = true }
      else { moveIds = [...props.selectedIds, el.id]; emit('select-element', { id: el.id, additive: true }) }
    } else {
      if (!wasSelected) emit('select-element', { id: el.id, additive: false })
      moveIds = wasSelected ? [...props.selectedIds] : [el.id]
    }
    // 同组联动：条码/装订孔这类「一个视觉单元拆成 N 个元素」的装饰，拖一根 = 拖整组。
    // 组来自 buildGroups：模板显式写的 group 优先，没写的按 id 前缀推断（≥3 个成员才成组）。
    // 单独改某一根仍可走 Alt+点击 循环拾取（那里按单元素命中，不走组）。
    const gid = groupIndex.value.get(el.id)
    if (gid) {
      const members = props.template.elements
        .filter(x => groupIndex.value.get(x.id) === gid && !x.locked)
        .map(x => x.id)
      moveIds = [...new Set([...moveIds, ...members])]
    }
    if (el.locked) {
      // 锁定元素不可拖动；但 Shift+点击取消选中原本靠 onMoveUp 的 deselect 路径，此处短路后要自己补发
      if (additive && wasSelected) emit('select-element', { id: el.id, additive: true })
      return
    }
    const start = screenToNative(e.clientX, e.clientY)
    const starts: Record<string, { x: number; y: number }> = {}
    moveIds.forEach(id => {
      const elem = props.template.elements.find(x => x.id === id)
      if (elem && !elem.locked) starts[id] = { x: safeNum(elem.x, 0), y: safeNum(elem.y, 0) }
    })
    moveState = { moveIds: Object.keys(starts), start, starts, didMove: false, additive, maybeRemove, elId: el.id }
    dragDepth.value++
    window.addEventListener('pointermove', onMoveMove)
    window.addEventListener('pointerup', onMoveUp)
  }
  function onMoveMove(e: PointerEvent) { moveCoalesce.schedule(e) }
  function applyMoveMove(e: PointerPt) {
    if (!moveState) return
    const p = screenToNative(e.clientX, e.clientY)
    let dx = p.x - moveState.start.x, dy = p.y - moveState.start.y
    // 判定阈值=2 屏幕像素折算到设计像素：固定 2 设计像素在高 zoom 下会把 Shift+点击误判成拖动
    const mvTh = 2 / (props.scale * contentScale.value)
    if (Math.abs(dx) > mvTh || Math.abs(dy) > mvTh) moveState.didMove = true
    // 中心吸附（画布中心辅助线）——包围盒与下面的候选线一律用视觉盒（吃旋转），与对齐/幽灵同口径
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    moveState.moveIds.forEach((id: string) => {
      const elem = props.template.elements.find(x => x.id === id)
      const st = moveState.starts[id]
      if (!elem || !st) return
      const b = rotAABB({ ...elem, x: st.x, y: st.y })
      minX = Math.min(minX, b.left + dx); maxX = Math.max(maxX, b.right + dx)
      minY = Math.min(minY, b.top + dy); maxY = Math.max(maxY, b.bottom + dy)
    })
    const cs = contentScale.value, off = contentOffset.value
    const th = 5 / (props.scale * cs)
    // 吸附候选：画布四边/中心 + 用户参考线 + 其它元素的左中右/上中下，统一到元素所在的坐标系
    const n2x = (vx: number) => (vx - off.x) / cs
    const n2y = (vy: number) => (vy - off.y) / cs
    const candV = [0, props.viewWidth / 2, props.viewWidth].map(n2x)
    const candH = [0, props.viewHeight / 2, props.viewHeight].map(n2y)
    for (const g of props.guides) { if (g.axis === 'v') candV.push(n2x(g.pos)); else candH.push(n2y(g.pos)) }
    if (props.grid) {
      // 网格也参与吸附：只取包围盒 ± 一个阈值内的线，否则细网格会让拖动"到哪都吸"
      const gs = gridPx.value
      const vMinX = (minX - th) * cs + off.x, vMaxX = Math.min(props.viewWidth, (maxX + th) * cs + off.x)
      for (let v = Math.max(0, Math.ceil(vMinX / gs) * gs); v <= vMaxX; v += gs) candV.push(n2x(v))
      const vMinY = (minY - th) * cs + off.y, vMaxY = Math.min(props.viewHeight, (maxY + th) * cs + off.y)
      for (let v = Math.max(0, Math.ceil(vMinY / gs) * gs); v <= vMaxY; v += gs) candH.push(n2y(v))
    }
    for (const el of props.template.elements) {
      if (moveState.moveIds.includes(el.id)) continue
      const b = rotAABB(el)
      candV.push(b.left, b.cx, b.right)
      candH.push(b.top, b.cy, b.bottom)
    }
    const pickBest = (points: number[], cands: number[]) => {
      let best: { delta: number; at: number } | null = null
      for (const at of cands) for (const p of points) {
        const d = at - p
        if (Math.abs(d) <= th && (!best || Math.abs(d) < Math.abs(best.delta))) best = { delta: d, at }
      }
      return best
    }
    const bx = pickBest([minX, (minX + maxX) / 2, maxX], candV)
    const by = pickBest([minY, (minY + maxY) / 2, maxY], candH)
    if (bx) dx += bx.delta
    if (by) dy += by.delta
    snap.value = { v: bx ? bx.at * cs + off.x : null, h: by ? by.at * cs + off.y : null }
    const updates = moveState.moveIds.map((id: string) => ({
      id, x: Math.round(moveState.starts[id].x + dx), y: Math.round(moveState.starts[id].y + dy)
    }))
    emit('update-elements', updates)
  }
  function onMoveUp() {
    moveCoalesce.flush() // 落点先落地，didMove 判定才与最后一帧位置一致
    dragDepth.value = Math.max(0, dragDepth.value - 1)
    snap.value = { v: null, h: null }
    // shift+click 已选元素且未拖动 → 取消选择
    if (moveState && moveState.additive && moveState.maybeRemove && !moveState.didMove) {
      emit('select-element', { id: moveState.elId, additive: true })
    }
    moveState = null
    window.removeEventListener('pointermove', onMoveMove)
    window.removeEventListener('pointerup', onMoveUp)
  }

  // ===== 细元素热区：2px 高的线条/分隔线按盒子点，几乎点不中；热区垫到 ~10 屏幕px（只扩可点范围，不画任何东西、不进导出） =====
  // 10 而非 14：分隔线通常紧贴其上的文字（间距 <14px），热区过大会把文字边缘的点击抢给线
  const MIN_HIT_SCREEN_PX = 10
  // content-wrapper 自带 scale、scaler 还有 zoom（props.scale），子层一律设计像素口径，
  // 故热区要按两层缩放一起反算（B4：只除 contentScale 时缩到 25% 热区只剩 2.5 屏幕px）
  function hitPadNative() { return MIN_HIT_SCREEN_PX / ((props.scale || 1) * (contentScale.value || 1)) }
  function isThinHit(el: any) {
    if (el.type === 'text' || isInert(el) || el.locked) return false
    const w = safeNum(el.width, 0), h = safeNum(el.height, 0)
    return !!w && !!h && Math.min(w, h) < hitPadNative()
  }

  // ===== Alt+点击：在重叠元素间循环拾取。capture 先于元素自身 handler，故 inert（pointer-events:none）层也能被选中 =====
  const altPickCache = ref<{ x: number; y: number; ids: string[] } | null>(null)
  function hitIdsAt(p: { x: number; y: number }, pad = hitPadNative() / 2): string[] {
    return [...props.template.elements]
      .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))
      .filter(el => {
        const w = safeNum(el.width, 0), h = safeNum(el.height, 0)
        if (!w || !h) return false
        const tl = getTopLeft(el)
        const c = { x: tl.x + w / 2, y: tl.y + h / 2 }
        const lp = rotatePoint(p, -(safeNum(el.rotation, 0) * Math.PI) / 180, c)
        // 与 CSS 热区同口径：短边不足时按 pad 外扩，否则细线在 Alt 循环里永远点不到
        return Math.abs(lp.x - c.x) <= w / 2 + Math.max(0, pad - w / 2) && Math.abs(lp.y - c.y) <= h / 2 + Math.max(0, pad - h / 2)
      })
      .map(el => el.id)
  }
  function onAltPick(e: PointerEvent) {
    if (!e.altKey || e.button !== 0) return
    e.preventDefault(); e.stopPropagation()
    const p = screenToNative(e.clientX, e.clientY)
    const cache = altPickCache.value
    let ids: string[]
    if (cache && Math.hypot(p.x - cache.x, p.y - cache.y) < 12) ids = cache.ids
    else {
      // 先按真实盒子循环，免得热区把循环列表撑长；一处都没命中才放宽到热区口径
      ids = hitIdsAt(p, 0)
      if (!ids.length) ids = hitIdsAt(p)
      altPickCache.value = { x: p.x, y: p.y, ids }
    }
    if (!ids.length) { emit('select-element', { id: null, additive: false }); return }
    const cur = props.selectedIds.length === 1 ? props.selectedIds[0] : ''
    emit('select-element', { id: ids[(ids.indexOf(cur) + 1) % ids.length], additive: false })
  }

  // ===== Resize（以"对角固定点"为原点，在旋转局部坐标系中计算，旋转态下依然正确） =====
  const MIN_SIZE = 10
  let resizeState: any = null
  function startResize(e: PointerEvent, el: any, h: any) {
    if (el.locked || props.panMode) return
    const rot = (safeNum(el.rotation, 0) * Math.PI) / 180
    const tl = getTopLeft(el)
    const w = safeNum(el.width, MIN_SIZE), ht = safeNum(el.height, MIN_SIZE)
    const center = { x: tl.x + w / 2, y: tl.y + ht / 2 }
    const fixedRel = { x: (h.fixed.x - 0.5) * w, y: (h.fixed.y - 0.5) * ht }
    const fixed = rotatePoint(fixedRel, rot, center)
    resizeState = { id: el.id, handle: h, rot, fixed, anchor: anchorMap[el.anchor || 'top-left'] || anchorMap['top-left'], w, h: ht }
    dragDepth.value++
    window.addEventListener('pointermove', onResizeMove)
    window.addEventListener('pointerup', onResizeEnd)
  }
  function onResizeMove(e: PointerEvent) { resizeCoalesce.schedule(e) }
  function applyResizeMove(e: PointerPt) {
    if (!resizeState) return
    const p = screenToNative(e.clientX, e.clientY)
    const { handle, rot, fixed, anchor, w, h } = resizeState
    const dx = p.x - fixed.x, dy = p.y - fixed.y
    const c = Math.cos(-rot), s = Math.sin(-rot)
    const lx = dx * c - dy * s, ly = dx * s + dy * c
    let newW = w, newH = h
    if (handle.sign.x !== 0) newW = Math.max(MIN_SIZE, handle.sign.x * lx)
    if (handle.sign.y !== 0) newH = Math.max(MIN_SIZE, handle.sign.y * ly)
    const cOff = { x: (0.5 - handle.fixed.x) * newW, y: (0.5 - handle.fixed.y) * newH }
    const newCenter = rotatePoint(cOff, rot, fixed)
    // x/y/width/height 存的是未旋转的布局盒（rotation 只是绕中心的视觉 transform），
    // 故布局左上角 = 中心 − 半宽高，不能再乘旋转，否则对角固定点会瞬移
    const newTl = { x: newCenter.x - newW / 2, y: newCenter.y - newH / 2 }
    emit('update-element-transform', {
      id: resizeState.id,
      x: Math.round(newTl.x - newW * anchor[0]),
      y: Math.round(newTl.y - newH * anchor[1]),
      width: Math.round(newW), height: Math.round(newH)
    })
  }
  function onResizeEnd() {
    resizeCoalesce.flush()
    dragDepth.value = Math.max(0, dragDepth.value - 1)
    resizeState = null
    window.removeEventListener('pointermove', onResizeMove)
    window.removeEventListener('pointerup', onResizeEnd)
  }

  // ===== Rotate（Shift = 15° 吸附） =====
  let rotateState: any = null
  function startRotate(e: PointerEvent, el: any) {
    if (el.locked || props.panMode) return
    const tl = getTopLeft(el)
    rotateState = { id: el.id, center: { x: tl.x + safeNum(el.width, 0) / 2, y: tl.y + safeNum(el.height, 0) / 2 } }
    dragDepth.value++
    window.addEventListener('pointermove', onRotateMove)
    window.addEventListener('pointerup', onRotateEnd)
  }
  function onRotateMove(e: PointerEvent) { rotateCoalesce.schedule(e) }
  function applyRotateMove(e: PointerPt) {
    if (!rotateState) return
    const p = screenToNative(e.clientX, e.clientY)
    const dx = p.x - rotateState.center.x, dy = p.y - rotateState.center.y
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    if (e.shiftKey) deg = Math.round(deg / 15) * 15
    // 与属性面板滑杆同域 [-180,180)：否则手柄转出 180° 后滑杆一拖就跳变
    deg = (((deg + 180) % 360) + 360) % 360 - 180
    emit('update-element-transform', { id: rotateState.id, rotation: Math.round(deg) })
  }
  function onRotateEnd() {
    rotateCoalesce.flush()
    dragDepth.value = Math.max(0, dragDepth.value - 1)
    rotateState = null
    window.removeEventListener('pointermove', onRotateMove)
    window.removeEventListener('pointerup', onRotateEnd)
  }

  onUnmounted(() => {
    moveCoalesce.cancel(); resizeCoalesce.cancel(); rotateCoalesce.cancel()
    window.removeEventListener('pointermove', onMoveMove)
    window.removeEventListener('pointerup', onMoveUp)
    window.removeEventListener('pointermove', onResizeMove)
    window.removeEventListener('pointerup', onResizeEnd)
    window.removeEventListener('pointermove', onRotateMove)
    window.removeEventListener('pointerup', onRotateEnd)
  })

  return {
    HANDLES, handleStyle, rotHandleStyle, lockBadgeStyle,
    snap, handlePointerDown, hitPadNative, isThinHit, onAltPick, startResize, startRotate
  }
}
