// src/composables/useResponsivePanels.ts —— 窄屏（<1100px）双侧栏抽屉化状态
//
// 设计约束：
// 1. 宽屏行为零变化：本 composable 只管 open/close 状态，抽屉样式全部在
//    style.css 的 @media (max-width: 1099px) 里，宽屏下状态类不产生任何视觉效果。
// 2. 折叠不丢编辑：面板永远不卸载（不用 v-if），窄屏仅 transform 移出视口 +
//    visibility:hidden，滚动位置、输入焦点外的全部编辑状态原样保留。
// 3. 窄屏默认双关、画布优先；从窄屏拉回宽屏时重置为关闭，下次进窄屏仍是画布优先，
//    不会突然弹出一块上次遗留的抽屉。
import { onMounted, onUnmounted, ref } from 'vue'

export const NARROW_QUERY = '(max-width: 1099px)'

export function useResponsivePanels() {
  const leftOpen = ref(false)
  const rightOpen = ref(false)
  const isNarrow = ref(false)

  let mq: MediaQueryList | null = null

  function closePanels() {
    leftOpen.value = false
    rightOpen.value = false
  }
  // 两抽屉互斥：窄屏同时开两边只剩一条画布缝，没有意义
  function toggleLeft() {
    leftOpen.value = !leftOpen.value
    if (leftOpen.value) rightOpen.value = false
  }
  function toggleRight() {
    rightOpen.value = !rightOpen.value
    if (rightOpen.value) leftOpen.value = false
  }

  function onMqChange(e: MediaQueryListEvent) {
    isNarrow.value = e.matches
    if (!e.matches) closePanels()
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !isNarrow.value) return
    if (!leftOpen.value && !rightOpen.value) return
    // 输入框里按 Esc 先让给输入框自己（清空/失焦等既有行为），不抢
    const t = e.target as HTMLElement | null
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
    closePanels()
  }

  // 在模板库里点中一张模板卡后自动收起左抽屉，直接看画布效果。
  // 用委托监听而不是改 pickTemplate：选模板的既有逻辑一行不动。
  // 只认缩略图本身（卡片按钮内的 img[data-thumb-id]），收藏星标/删除等小按钮不触发收起。
  function onDocClick(e: MouseEvent) {
    if (!isNarrow.value || !leftOpen.value) return
    const t = e.target as HTMLElement | null
    if (t?.closest('.panel-left img[data-thumb-id]')) leftOpen.value = false
  }

  onMounted(() => {
    mq = window.matchMedia(NARROW_QUERY)
    isNarrow.value = mq.matches
    mq.addEventListener('change', onMqChange)
    window.addEventListener('keydown', onKeydown)
    document.addEventListener('click', onDocClick)
  })
  onUnmounted(() => {
    mq?.removeEventListener('change', onMqChange)
    window.removeEventListener('keydown', onKeydown)
    document.removeEventListener('click', onDocClick)
  })

  return { leftOpen, rightOpen, isNarrow, toggleLeft, toggleRight, closePanels }
}
