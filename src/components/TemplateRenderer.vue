<template>
  <div class="canvas-viewport" :class="{ panning: isPanning || panMode, 'panning-active': isPanning }" ref="viewportRef"
       @pointerdown.self="emit('select-element', { id: null, additive: false })">
    <div class="canvas-scaler" :style="scalerStyle">
      <div ref="canvasRootRef" class="canvas-root" :style="canvasRootStyle"
           @pointerdown.self="emit('select-element', { id: null, additive: false })">
        <div v-if="template.canvas.backgroundImage" class="absolute inset-0 bg-cover bg-center"
             :style="{ backgroundImage: `url(${template.canvas.backgroundImage})`, pointerEvents: 'none' }"></div>
        <div class="content-wrapper" :style="contentWrapperStyle" @pointerdown.capture="onAltPick"
             @pointerdown.self="emit('select-element', { id: null, additive: false })">
          <div v-for="el in sortedElements" :key="el.id"
               class="element-pos absolute"
               :class="[isInert(el) ? 'pointer-events-none' : [{ 'cursor-move': !el.locked, 'locked-el': el.locked }], isThinHit(el) ? 'el-thin' : '']"
               :data-el-id="el.id" :style="[getPosStyle(el), isThinHit(el) ? { '--hitpad': hitPadNative() + 'px' } : {}]"
               @pointerdown.stop="handlePointerDown($event, el)">
            <div class="element-rot" :style="getRotStyle(el)">
              <!-- 内容层：选中与否结构完全一致，杜绝选中导致的重渲染差异 -->
              <div class="element-anim" :class="getAnimClass(el)" :style="getAnimStyle(el)">
                <ElementContent :el="el" :broken="brokenImageIds.has(el.id)" @image-broken="markImageBroken(el.id, $event)" />
              </div>
              <!-- 选中覆盖层：纯装饰 + 控制柄，不影响内容布局 -->
              <template v-if="isSelected(el.id)">
                <div class="sel-outline" :class="{ locked: el.locked }"></div>
                <template v-if="!el.locked && singleSelId === el.id">
                  <div v-for="h in HANDLES" :key="h.key" class="resize-handle"
                       :style="handleStyle(h)" @pointerdown.stop.prevent="startResize($event, el, h)"></div>
                  <div class="rot-handle" :style="rotHandleStyle" @pointerdown.stop.prevent="startRotate($event, el)"></div>
                </template>
                <div v-if="el.locked" class="lock-badge" :style="lockBadgeStyle"><Icon name="lock" size="1em" /></div>
              </template>
            </div>
          </div>
        </div>
      </div>
      <!-- 越界幽灵层：canvas-root 之外的兄弟节点，永远不会被 exportCover 截到；clip 反向绕序挖掉画布可视区 -->
      <GhostLayer v-if="ghostEls.length" :els="ghostEls" :clip-style="ghostClipStyle" :content-wrapper-style="contentWrapperStyle" :freeze="freeze" :anim-paused="animPaused" />
      <!-- 参考线覆盖层：刻意挂在 canvas-root 之外。导出只截 canvasRootRef，线因此不会被烧进成品 -->
      <div class="chrome-layer" :style="{ width: viewWidth + 'px', height: viewHeight + 'px', '--hairline': hairline, '--hit': hitline, '--gstep': gridPx + 'px', '--dotr': dotRadius }">
        <div v-if="grid" class="grid-layer" :class="gridStyle"></div>
        <div v-if="centerLine" class="guide-line center guide-v" :style="{ left: viewWidth / 2 + 'px' }"></div>
        <div v-if="centerLine" class="guide-line center guide-h" :style="{ top: viewHeight / 2 + 'px' }"></div>
        <div v-for="g in guides" :key="g.id" class="guide-hit" :class="g.axis"
             :style="g.axis === 'v' ? { left: g.pos + 'px' } : { top: g.pos + 'px' }"
             @pointerdown.stop.prevent="startGuideDrag($event, g)"></div>
        <div v-if="pending" class="guide-line pending" :class="pending.axis === 'v' ? 'guide-v' : 'guide-h'"
             :style="pending.axis === 'v' ? { left: pending.pos + 'px' } : { top: pending.pos + 'px' }"></div>
        <div v-if="snap.v !== null" class="guide-line snap guide-v" :style="{ left: snap.v + 'px' }"></div>
        <div v-if="snap.h !== null" class="guide-line snap guide-h" :style="{ top: snap.h + 'px' }"></div>
      </div>
    </div>
    <!-- 标尺：位于被缩放层之外，所以刻度和文字恒定清晰；刻度位置 = offsetX + 设计值 * scale -->
    <template v-if="rulers">
      <div class="ruler ruler-top" @pointerdown.stop.prevent="startRulerDrag($event, 'h')">
        <div class="r-band" :style="{ left: offsetX + 'px', width: viewWidth * scale + 'px' }"></div>
        <div v-for="t in ticksX" :key="'tx' + t.v" class="r-tick" :class="{ minor: t.minor }" :style="{ left: t.px + 'px' }"></div>
        <div v-for="t in labelsX" :key="'lx' + t.v" class="r-label" :style="{ left: t.px + 'px' }">{{ t.v }}</div>
      </div>
      <div class="ruler ruler-left" @pointerdown.stop.prevent="startRulerDrag($event, 'v')">
        <div class="r-band" :style="{ top: offsetY + 'px', height: viewHeight * scale + 'px' }"></div>
        <div v-for="t in ticksY" :key="'ty' + t.v" class="r-tick" :class="{ minor: t.minor }" :style="{ top: t.px + 'px' }"></div>
        <div v-for="t in labelsY" :key="'ly' + t.v" class="r-label" :style="{ top: t.px + 'px' }">{{ t.v }}</div>
      </div>
      <div class="ruler-corner">px</div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import Icon from './Icon.vue'
import ElementContent from './renderer/ElementContent.vue'
import GhostLayer from './renderer/GhostLayer.vue'
import type { ResolvedTemplate, CanvasGuide } from '@/types/types'
import type { GridStep, GridStyle } from '@/utils/prefs'
import { rotAABB } from '@/utils/geometry'
import { buildGroups } from '@/utils/grouping'
import { getPosStyle, getRotStyle, isInert, useElementStyle } from '@/composables/useElementStyle'
import { useBrokenImages } from '@/composables/useBrokenImages'
import { useCanvasGuides } from '@/composables/useCanvasGuides'
import { useElementInteractions } from '@/composables/useElementInteractions'

const props = withDefaults(defineProps<{
  template: ResolvedTemplate
  scale?: number
  offsetX?: number
  offsetY?: number
  selectedIds?: string[]
  freeze?: boolean
  isPanning?: boolean
  /** 平移待命态（空格按住 / 中键已按下）：此期间点画布只平移，不选中、不拖动元素 */
  panMode?: boolean
  viewWidth?: number
  viewHeight?: number
  ratioAlgorithm?: 'expand' | 'crop' | 'scale'
  /** 内容在视口中的贴边锚点：0=贴起始边，0.5=居中（默认），1=贴对边。crop 用它实现"保顶/保底" */
  contentAnchor?: { x: number; y: number }
  centerLine?: boolean
  rulers?: boolean
  guides?: CanvasGuide[]
  grid?: boolean
  gridStep?: GridStep
  gridStyle?: GridStyle
}>(), {
  scale: 1, offsetX: 0, offsetY: 0, selectedIds: () => [], freeze: false, isPanning: false, panMode: false,
  viewWidth: 1000, viewHeight: 1000, ratioAlgorithm: 'crop',
  contentAnchor: () => ({ x: 0.5, y: 0.5 }),
  centerLine: false, rulers: false, guides: () => [],
  grid: false, gridStep: 0, gridStyle: 'line'
})

const emit = defineEmits<{
  (e: 'select-element', payload: { id: string | null; additive: boolean }): void
  (e: 'update-elements', updates: Array<{ id: string; x: number; y: number }>): void
  (e: 'update-element-transform', payload: { id: string; x?: number; y?: number; width?: number; height?: number; rotation?: number }): void
  (e: 'update-guides', guides: CanvasGuide[]): void
  (e: 'broken-images', ids: string[]): void
}>()

const viewportRef = ref<HTMLElement | null>(null)
const canvasRootRef = ref<HTMLElement | null>(null)
/** id → 组名：决定哪些元素被当作同一个视觉单元一起选中/拖动 */
const groupIndex = computed(() => buildGroups(props.template.elements))
defineExpose({ canvasRootRef, viewportRef })

// ===== 交互期间暂停无限动画 =====
// 336/424 模板含无限动画（max 130 个）：拖拽/平移/滚轮缩放时它们逐帧重绘与拖拽渲染抢主线程。
// 只切 animation-play-state（不摘 anim class）：动画相位保留，松手即从原地续播，不跳变、不重启。
const dragDepth = ref(0)
const wheelPause = ref(false)
let wheelPauseTimer: number | undefined
const animPaused = computed(() => dragDepth.value > 0 || props.isPanning || wheelPause.value)
function onWheelPause() {
  wheelPause.value = true
  if (wheelPauseTimer !== undefined) clearTimeout(wheelPauseTimer)
  // 滚轮无 pointerup 收尾：停滚 160ms 后自动恢复
  wheelPauseTimer = setTimeout(() => { wheelPause.value = false }, 160) as unknown as number
}
onMounted(() => viewportRef.value?.addEventListener('wheel', onWheelPause, { passive: true }))

// ===== 原生设计尺寸（来自模板自身，支持任意比例） =====
const nativeW = computed(() => props.template.canvas.defaultWidth || props.template.canvas.virtualWidth || 1000)
const nativeH = computed(() => props.template.canvas.defaultHeight || props.template.canvas.virtualHeight || 1000)

// ===== 内容适配（expand / crop / scale） =====
const contentScale = computed(() => {
  if (props.ratioAlgorithm === 'scale') return Math.min(props.viewWidth / nativeW.value, props.viewHeight / nativeH.value)
  return 1
})
const contentOffset = computed(() => {
  const s = contentScale.value
  const a = props.contentAnchor || { x: 0.5, y: 0.5 }
  return { x: (props.viewWidth - nativeW.value * s) * a.x, y: (props.viewHeight - nativeH.value * s) * a.y }
})

const scalerStyle = computed(() => ({
  transform: `translate(${props.offsetX}px, ${props.offsetY}px) scale(${props.scale})`,
  width: `${props.viewWidth}px`, height: `${props.viewHeight}px`,
  transformOrigin: 'top left', position: 'absolute' as const, top: '0', left: '0'
}))
const canvasRootStyle = computed(() => ({
  width: `${props.viewWidth}px`, height: `${props.viewHeight}px`,
  position: 'relative' as const, overflow: 'hidden' as const,
  backgroundColor: props.template.canvas.backgroundColor || '#000'
}))
const contentWrapperStyle = computed(() => ({
  position: 'absolute' as const, top: '0', left: '0',
  width: `${nativeW.value}px`, height: `${nativeH.value}px`,
  transform: `translate(${contentOffset.value.x}px, ${contentOffset.value.y}px) scale(${contentScale.value})`,
  transformOrigin: 'top left'
}))

// ===== 屏幕坐标 → 原生设计坐标（统一换算，含 zoom 与内容适配） =====
// getBoundingClientRect 是边框盒，而 scaler 绝对定位于内边距盒 → 必须减去 .canvas-viewport 的 1px 边框
function screenToViewport(clientX: number, clientY: number) {
  const vp = viewportRef.value!
  const rect = vp.getBoundingClientRect()
  return { x: clientX - rect.left - vp.clientLeft, y: clientY - rect.top - vp.clientTop }
}
function screenToNative(clientX: number, clientY: number) {
  const v = screenToViewport(clientX, clientY)
  const cx = (v.x - props.offsetX) / props.scale
  const cy = (v.y - props.offsetY) / props.scale
  return {
    x: (cx - contentOffset.value.x) / contentScale.value,
    y: (cy - contentOffset.value.y) / contentScale.value
  }
}

// ===== 选择 =====
const singleSelId = computed(() => props.selectedIds.length === 1 ? props.selectedIds[0] : null)
function isSelected(id: string) { return props.selectedIds.includes(id) }

const sortedElements = computed(() => [...props.template.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0)))

// ===== 越界幽灵预览：会被画布裁掉的元素部分，以 22% 透明度浮现在画框外（不截屏、不响应点击） =====
const visibleNativeRect = computed(() => {
  const s = contentScale.value
  const o = contentOffset.value
  return { x: -o.x / s, y: -o.y / s, w: props.viewWidth / s, h: props.viewHeight / s }
})
const ghostEls = computed(() => {
  const v = visibleNativeRect.value
  const out: any[] = []
  for (const el of sortedElements.value) {
    const b = rotAABB(el)
    if (b.right - b.left <= 0 && b.bottom - b.top <= 0) continue
    if (b.left >= v.x - 1 && b.top >= v.y - 1 && b.right <= v.x + v.w + 1 && b.bottom <= v.y + v.h + 1) continue
    out.push(el)
  }
  return out
})
// 反向绕序挖洞：洞=画布可视区，洞外的一切元素副本可见
const ghostClipStyle = computed(() => {
  const B = 60000
  const w = props.viewWidth, h = props.viewHeight
  return { clipPath: `polygon(${-B}px ${-B}px, ${-B}px ${B}px, ${B}px ${B}px, ${B}px ${-B}px, ${-B}px ${-B}px, 0 0, ${w}px 0, ${w}px ${h}px, 0 ${h}px, 0 0)` }
})

// ===== 拆分后的逻辑装配（纯搬移：实现见各 composable / renderer 子组件，行为不变）=====
// 参考线/标尺/网格、元素交互（Move/Alt/Resize/Rotate）、动画样式、缺图状态。
// props 传对象本身保持响应性；gridPx 由参考线线产出、被 Move 吸附消费，故先装配它。
const { hairline, hitline, pending, gridPx, dotRadius, ticksX, ticksY, labelsX, labelsY, startRulerDrag, startGuideDrag } =
  useCanvasGuides({ props, emit, screenToViewport, dragDepth })
const { HANDLES, handleStyle, rotHandleStyle, lockBadgeStyle, snap, handlePointerDown, hitPadNative, isThinHit, onAltPick, startResize, startRotate } =
  useElementInteractions({ props, emit, screenToNative, contentScale, contentOffset, groupIndex, gridPx, dragDepth })
const { getAnimClass, getAnimStyle } = useElementStyle(() => props.freeze, animPaused)
const { brokenImageIds, markImageBroken } = useBrokenImages(() => props.template.id, ids => emit('broken-images', ids))

onUnmounted(() => {
  viewportRef.value?.removeEventListener('wheel', onWheelPause)
  if (wheelPauseTimer !== undefined) clearTimeout(wheelPauseTimer)
})
</script>

<style scoped>
.cursor-move { cursor: move; }
/* 撑满中间层：.element-anim 若留 auto 高度，子层(.element-sh/.element-overlay)的 height:100%
   因父高不确定而退化成 auto → 空 div 塌成 0px，导致所有 shape/overlay 在成品里完全不可见。
   补上 100% 后高度链闭合：pos(px) → rot(100%) → anim(100%) → 内容层(100%)。
   副作用也是修复：image 的 object-fit:cover 此前因高度 auto 而不生效，现在按声明盒裁切。 */
.element-anim { width: 100%; height: 100%; }
.element-pos.locked-el { cursor: not-allowed; }
/* 细元素热区：透明的居中垫高层，只放大可点范围，不 painting、不进导出 */
.el-thin::after {
  content: ''; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: var(--hitpad, 10px); height: var(--hitpad, 10px); min-width: 100%; min-height: 100%;
}
.sel-outline {
  position: absolute; inset: 0; pointer-events: none; z-index: 25;
  border: 1.5px solid #f59e0b;
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.25), 0 0 12px rgba(59, 130, 246, 0.38);
  transition: box-shadow .18s ease;
}
.sel-outline.locked { border-color: #f59e0b; box-shadow: 0 0 0 1px rgba(245, 158, 11, 0.25), 0 0 12px rgba(245, 158, 11, 0.3); }
/* 悬浮选中元素：光晕略盛，把手全亮——平时收敛，靠近才邀请抓取 */
.element-rot:hover .sel-outline { box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.35), 0 0 16px rgba(59, 130, 246, 0.5); }
.resize-handle {
  position: absolute; z-index: 30; background: #fff; border: 1px solid #f59e0b;
  border-radius: 2px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4); pointer-events: auto;
  opacity: .4; transition: opacity .16s ease;
}
.rot-handle {
  position: absolute; z-index: 30; background: #fff; border: 1.5px solid #f59e0b;
  border-radius: 50%; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4); pointer-events: auto;
  opacity: .4; transition: opacity .16s ease;
}
.element-rot:hover .resize-handle, .element-rot:hover .rot-handle { opacity: 1; }
.lock-badge { position: absolute; z-index: 31; pointer-events: none; }
/* 参考线覆盖层：在被缩放层内、导出根（canvas-root）外，所以线不进导出；线宽用 --hairline 反向抵消缩放 */
.chrome-layer { position: absolute; top: 0; left: 0; overflow: hidden; pointer-events: none; z-index: 39; }
/* 网格：与参考线同层（导出根之外），线宽用 --hairline 反缩放，故任意 zoom 下都是 1 物理像素 */
.grid-layer { position: absolute; inset: 0; z-index: 38; pointer-events: none; }
.grid-layer.line {
  background-image:
    linear-gradient(to right, rgba(148, 163, 184, 0.3) var(--hairline, 1px), transparent var(--hairline, 1px)),
    linear-gradient(to bottom, rgba(148, 163, 184, 0.3) var(--hairline, 1px), transparent var(--hairline, 1px));
  background-size: var(--gstep, 50px) 100%, 100% var(--gstep, 50px);
}
.grid-layer.dot {
  background-image: radial-gradient(circle at center, rgba(148, 163, 184, 0.55) var(--dotr, 1.2px), transparent var(--dotr, 1.2px));
  background-size: var(--gstep, 50px) var(--gstep, 50px);
  /* 点画在每个平铺单元的中心，平移半格才落到 k*step 上，与线格和吸附位置一致 */
  background-position: calc(var(--gstep, 50px) / -2) calc(var(--gstep, 50px) / -2);
}
.guide-line { position: absolute; z-index: 40; pointer-events: none; background: #f472b6; }
.guide-v { top: 0; bottom: 0; width: var(--hairline, 1px); }
.guide-h { left: 0; right: 0; height: var(--hairline, 1px); }
.guide-line.center { background: #a78bfa; }
.guide-line.snap { background: #fb7185; box-shadow: 0 0 4px rgba(251, 113, 133, 0.8); }
.guide-line.pending { background: #22d3ee; }
/* 用户参考线：整条可拖，命中带恒为 8 屏幕像素；拖回标尺即删除 */
.guide-hit { position: absolute; z-index: 41; pointer-events: auto; }
.guide-hit.v { top: 0; bottom: 0; width: var(--hit, 8px); transform: translateX(-50%); cursor: ew-resize; }
.guide-hit.h { left: 0; right: 0; height: var(--hit, 8px); transform: translateY(-50%); cursor: ns-resize; }
.guide-hit::before { content: ''; position: absolute; background: #22d3ee; }
.guide-hit.v::before { top: 0; bottom: 0; left: 50%; width: var(--hairline, 1px); transform: translateX(-50%); }
.guide-hit.h::before { left: 0; right: 0; top: 50%; height: var(--hairline, 1px); transform: translateY(-50%); }
.guide-hit:hover::before { box-shadow: 0 0 0 2px rgba(34, 211, 238, 0.45); }
/* 标尺：条从视口 0 点起算，刻度值直接是 offsetX + 设计值 * scale */
.ruler { position: absolute; z-index: 45; background: rgba(17, 24, 39, 0.94); overflow: hidden; user-select: none; }
.ruler-top { left: 0; right: 0; top: 0; height: 26px; border-bottom: 1px solid #374151; cursor: ns-resize; }
.ruler-left { top: 0; bottom: 0; left: 0; width: 26px; border-right: 1px solid #374151; cursor: ew-resize; }
.ruler-corner {
  position: absolute; z-index: 46; left: 0; top: 0; width: 26px; height: 26px;
  background: rgba(17, 24, 39, 0.94); border-right: 1px solid #374151; border-bottom: 1px solid #374151;
  color: #6b7280; font-size: 9px; display: flex; align-items: center; justify-content: center; pointer-events: none;
}
.r-band { position: absolute; background: rgba(71, 85, 105, 0.35); }
.ruler-top .r-band { top: 0; bottom: 0; }
.ruler-left .r-band { left: 0; right: 0; }
.r-tick { position: absolute; background: #4b5563; }
.ruler-top .r-tick { bottom: 0; width: 1px; height: 8px; }
.ruler-left .r-tick { right: 0; height: 1px; width: 8px; }
.r-tick.minor { height: 4px !important; width: 4px !important; background: #374151; }
.r-label { position: absolute; color: #9ca3af; font-size: 9px; line-height: 1; white-space: nowrap; pointer-events: none; }
.ruler-top .r-label { top: 3px; margin-left: 2px; }
.ruler-left .r-label { left: 3px; margin-top: 1px; }
</style>
