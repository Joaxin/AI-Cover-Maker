// src/composables/useCanvasViewport.ts
// 画布视口交互：缩放/平移（中键、空格、Shift+滚轮）、滚轮 rAF 合并、窗口 resize 重居中、
// 全屏专注模式与参考线（按模板存内存）。自 App.vue 纯搬移，行为不变；
// 状态 ref 在此创建，rendererRef/designSize/activeTemplate/toastMine 由 App 注入。
// 生命周期：空格键/resize/fullscreenchange 监听在此注册与注销（原分别在 App 首个与末个
// onMounted 里，均为不同事件，注册先后不影响行为）；wheel/pan/resize 的 rAF 在卸载时取消。
import { ref, computed, nextTick, onMounted, onUnmounted, type Ref } from 'vue'
import type { Template, CanvasGuide } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

export function useCanvasViewport(deps: {
  rendererRef: Ref<{ viewportRef: HTMLElement | null } | null>
  designSize: Ref<{ w: number; h: number }>
  activeTemplate: Ref<Template | null>
  toastMine: NotifyFn
}) {
  const { rendererRef, designSize, activeTemplate, toastMine } = deps
const canvasScale = ref(0.5)
const canvasOffset = ref({ x: 0, y: 0 })
const isPanning = ref(false)
const spaceHeld = ref(false)
let panStart = { x: 0, y: 0, ox: 0, oy: 0 }
/** 全屏专注编辑：隐藏两侧栏/顶部工具条，进浏览器全屏，底部浮条常驻常用操作 */
const focusMode = ref(false)
/** 全屏模式下滑出的属性面板（元素编辑）：默认关，点底部「属性」开。
 * 全屏内是悬浮层（fixed 右侧），开/关都不改变画布布局——改布局会让渲染器把
 * "画布自己挪了"误算进元素坐标（单击变拖拽，元素瞬移） */
const focusPanel = ref(false)
function openFocusPanelNow() { if (focusMode.value) focusPanel.value = true }
// ===== 参考线：按模板存在内存里（编辑器叠加层，刷新即清，不落盘也不进导出） =====
const guidesByTemplate = ref<Record<string, CanvasGuide[]>>({})
const currentGuides = computed<CanvasGuide[]>(() => guidesByTemplate.value[activeTemplate.value?.id || ''] || [])
function onGuidesUpdate(list: CanvasGuide[]) {
  const id = activeTemplate.value?.id
  if (id) guidesByTemplate.value[id] = list
}
function clearGuides() {
  const id = activeTemplate.value?.id
  if (id) guidesByTemplate.value[id] = []
}
// 参考线存的是设计像素（0..designSize），画布尺寸一变位置就漂——按比例同步缩放
function rescaleGuides(oldW: number, oldH: number, newW: number, newH: number) {
  const id = activeTemplate.value?.id
  const list = id ? guidesByTemplate.value[id] : null
  if (!id || !list || !list.length || oldW <= 0 || oldH <= 0 || newW <= 0 || newH <= 0) return
  guidesByTemplate.value[id] = list.map(g => ({ ...g, pos: Math.round(g.pos * (g.axis === 'v' ? newW / oldW : newH / oldH)) }))
}
// ===== Viewport（Bug 2 修复核心：统一坐标原点） =====
// fitScreen / 滚轮缩放全部以渲染器内部 .canvas-viewport 为原点 —— 这正是 canvasOffset 作用的坐标系
function viewportMetrics() {
  const vp = rendererRef.value?.viewportRef
  if (!vp) return null
  const rect = vp.getBoundingClientRect()
  const cs = getComputedStyle(vp)
  const bl = parseFloat(cs.borderLeftWidth) || 0
  const bt = parseFloat(cs.borderTopWidth) || 0
  const br = parseFloat(cs.borderRightWidth) || 0
  const bb = parseFloat(cs.borderBottomWidth) || 0
  return { left: rect.left + bl, top: rect.top + bt, w: rect.width - bl - br, h: rect.height - bt - bb }
}
function fitScreen() {
  const m = viewportMetrics()
  if (!m) return
  const { w, h } = designSize.value
  if (w <= 0 || h <= 0) return
  // 只改 zoom 与 offset，不改设计尺寸，不改元素几何
  const scale = Math.min(m.w / w, m.h / h) * 0.92
  canvasScale.value = Math.min(4, Math.max(0.02, scale))
  canvasOffset.value = {
    x: (m.w - w * canvasScale.value) / 2,
    y: (m.h - h * canvasScale.value) / 2
  }
}
function zoom(delta: number) { canvasScale.value = Math.min(4, Math.max(0.02, canvasScale.value + delta)) }
// 滚轮 rAF 合并：同一帧内的多个 wheel 累加 delta（只取最后一个会把缩放量吞掉），锚点取最后位置
type WheelAcc = { deltaX: number; deltaY: number; clientX: number; clientY: number; pan: boolean }
let wheelAcc: WheelAcc | null = null
let wheelRaf = 0
function flushWheel() {
  if (wheelRaf) { cancelAnimationFrame(wheelRaf); wheelRaf = 0 }
  const acc = wheelAcc; wheelAcc = null
  if (acc) applyWheel(acc)
}
function handleWheel(e: WheelEvent) {
  const pan = e.shiftKey && !e.ctrlKey && !e.metaKey
  // 模式切换（缩放与 Shift 平移互切）不跨模式累加：先把上一模式落地
  if (wheelAcc && wheelAcc.pan !== pan) flushWheel()
  if (wheelAcc) {
    // Shift 平移的每事件有效量是 deltaX||deltaY，累加时先折算，免得混合事件互相吞量
    wheelAcc.deltaX += pan ? (e.deltaX || e.deltaY) : e.deltaX; wheelAcc.deltaY += e.deltaY
    wheelAcc.clientX = e.clientX; wheelAcc.clientY = e.clientY
  } else {
    wheelAcc = { deltaX: pan ? (e.deltaX || e.deltaY) : e.deltaX, deltaY: e.deltaY, clientX: e.clientX, clientY: e.clientY, pan }
  }
  if (!wheelRaf) wheelRaf = requestAnimationFrame(flushWheel)
}
function applyWheel(acc: WheelAcc) {
  // Shift+滚轮 = 横向平移（放大后左右挪画布）；触控板双指横滑也走这条
  if (acc.pan) {
    canvasOffset.value.x -= acc.deltaX
    return
  }
  const m = viewportMetrics()
  if (!m) return
  const factor = Math.exp(-acc.deltaY * 0.0015)
  const newScale = Math.min(4, Math.max(0.02, canvasScale.value * factor))
  const mouseX = acc.clientX - m.left
  const mouseY = acc.clientY - m.top
  const ratio = newScale / canvasScale.value
  canvasOffset.value = {
    x: mouseX - (mouseX - canvasOffset.value.x) * ratio,
    y: mouseY - (mouseY - canvasOffset.value.y) * ratio
  }
  canvasScale.value = newScale
}
function handleMouseDown(e: MouseEvent) {
  // 中键拖拽 = 平移；空格 + 左键拖拽 = 平移（Figma/PS 习惯，照顾只有左键的场景）
  if (e.button === 1 || (e.button === 0 && spaceHeld.value)) {
    e.preventDefault()
    isPanning.value = true
    panStart = { x: e.clientX, y: e.clientY, ox: canvasOffset.value.x, oy: canvasOffset.value.y }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }
}
// 空格按下期间：容器变抓手光标，并屏蔽画布内元素的指针事件（否则会先触发元素拖动而不是平移）
function onSpaceKeyDown(e: KeyboardEvent) {
  if (e.code !== 'Space') return
  const t = e.target as HTMLElement | null
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
  // 交互控件聚焦时空格归原生（激活按钮/展开下拉），不进画布平移——否则键盘用户被空格困住，
  // 只能改用 Enter 激活按钮。用鼠标点一下画布空白处（焦点落回 body）即恢复空格平移。
  if (t?.closest('button, a[href], select, summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="tab"], [role="menuitem"]')) return
  e.preventDefault()
  spaceHeld.value = true
}
function onSpaceKeyUp(e: KeyboardEvent) {
  if (e.code === 'Space') spaceHeld.value = false
}
function onWindowBlur() { spaceHeld.value = false }
let panRaf = 0
let panLast: { x: number; y: number } | null = null
function flushPan() {
  if (panRaf) { cancelAnimationFrame(panRaf); panRaf = 0 }
  const last = panLast; panLast = null
  if (!last || !isPanning.value) return
  canvasOffset.value.x = panStart.ox + (last.x - panStart.x)
  canvasOffset.value.y = panStart.oy + (last.y - panStart.y)
}
function handleMouseMove(e: MouseEvent) {
  if (!isPanning.value) return
  panLast = { x: e.clientX, y: e.clientY }
  if (!panRaf) panRaf = requestAnimationFrame(flushPan)
}
function handleMouseUp() {
  flushPan() // 松手前落点先落地
  isPanning.value = false
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
}
// 窗口尺寸变化时自动重新居中，避免画布"丢失"
let resizeRaf = 0
function onWindowResize() {
  cancelAnimationFrame(resizeRaf)
  resizeRaf = requestAnimationFrame(() => fitScreen())
}

// ===== 全屏专注编辑 =====
function setFocusMode(on: boolean) {
  if (focusMode.value === on) return
  focusMode.value = on
  if (!on) focusPanel.value = false
  // 浏览器拒绝全屏（iframe/策略）不拦界面聚焦，至少侧栏顶栏还能藏
  try {
    if (on && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { /* ignore */ })
    else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => { /* ignore */ })
  } catch { /* ignore */ }
  if (on) toastMine('专注模式：点选元素即自动滑出属性面板；底部「属性」可随时开/收，选中后上方还有操作条；按 . 退出', { icon: 'maximize' })
  nextTick(() => fitScreen())
}
function onFullscreenChange() {
  // 浏览器原生 Esc 退出全屏时同步收起专注模式，防止"全屏没了但界面还收着"
  if (!document.fullscreenElement && focusMode.value) {
    focusMode.value = false
    focusPanel.value = false
    nextTick(() => fitScreen())
  }
}
function toggleFocusPanel() {
  focusPanel.value = !focusPanel.value
}
  onMounted(() => {
    window.addEventListener('keydown', onSpaceKeyDown)
    window.addEventListener('keyup', onSpaceKeyUp)
    window.addEventListener('blur', onWindowBlur)
    window.addEventListener('resize', onWindowResize)
    document.addEventListener('fullscreenchange', onFullscreenChange)
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', onSpaceKeyDown)
    window.removeEventListener('keyup', onSpaceKeyUp)
    window.removeEventListener('blur', onWindowBlur)
    window.removeEventListener('resize', onWindowResize)
    document.removeEventListener('fullscreenchange', onFullscreenChange)
    if (wheelRaf) cancelAnimationFrame(wheelRaf)
    if (panRaf) cancelAnimationFrame(panRaf)
    cancelAnimationFrame(resizeRaf)
  })
  return {
    canvasScale, canvasOffset, isPanning, spaceHeld, focusMode, focusPanel, openFocusPanelNow,
    currentGuides, onGuidesUpdate, clearGuides, rescaleGuides,
    fitScreen, zoom, handleWheel, handleMouseDown, setFocusMode, toggleFocusPanel,
  }
}
