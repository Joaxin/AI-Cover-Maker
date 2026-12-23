// src/composables/useEditorKeyboard.ts
// 全局键盘：Esc 关弹窗、? 快捷键帮助、撤销/重做、Tab 层级遍历、视图键、删除/复制/粘贴/复制一份、方向键微调。
// 自 App.vue 纯搬移，行为不变；监听仍由 App 在末个 onMounted 注册（空格平移键在视口域先注册，
// 两者先后与原 App 一致），这里只提供 handleKeydown 本体。
import type { Ref } from 'vue'
import type { PrefFlag } from '../utils/prefs'

export function useEditorKeyboard(deps: {
  assetHelp: Ref<boolean>
  svgSizeHelp: Ref<boolean>
  selectHelp: Ref<boolean>
  hotkeysOpen: Ref<boolean>
  showRatioDialog: Ref<boolean>
  pendingRatio: Ref<string>
  canvasRatio: Ref<string>
  showBatchModal: Ref<boolean>
  batchBusy: Ref<boolean>
  showExportModal: Ref<boolean>
  exportBusy: Ref<boolean>
  showDevModal: Ref<boolean>
  svgEditor: Ref<{ id: string; src: string } | null>
  tabOrder: Ref<string[]>
  selectedId: Ref<string | null>
  selectedIds: Ref<string[]>
  searchInputRef: Ref<HTMLInputElement | null>
  canvasScale: Ref<number>
  focusMode: Ref<boolean>
  undo: () => void
  redo: () => void
  handleSelectElement: (payload: { id: string | null; additive: boolean }) => void
  zoom: (delta: number) => void
  fitScreen: () => void
  togglePref: (k: PrefFlag) => void
  setFocusMode: (on: boolean) => void
  deleteSelected: () => void
  copySelected: () => void
  pasteClipboard: () => void
  duplicateSelected: () => void
  nudgeSelected: (dx: number, dy: number) => void
}) {
  const {
    assetHelp, svgSizeHelp, selectHelp, hotkeysOpen, showRatioDialog, pendingRatio, canvasRatio,
    showBatchModal, batchBusy, showExportModal, exportBusy, showDevModal, svgEditor,
    tabOrder, selectedId, selectedIds, searchInputRef, canvasScale, focusMode,
    undo, redo, handleSelectElement, zoom, fitScreen, togglePref, setFocusMode,
    deleteSelected, copySelected, pasteClipboard, duplicateSelected, nudgeSelected,
  } = deps
// ===== 键盘 =====
function isTypingTarget(e: KeyboardEvent) {
  const t = e.target as HTMLElement
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
}
// 真正在编辑文字的场合（文本框/textarea/富文本）：数字键以外 Ctrl+Z/C/V 等交还原生行为
function isTextEditing(e: KeyboardEvent) {
  const t = e.target as HTMLElement
  if (!t) return false
  if (t.isContentEditable || t.tagName === 'TEXTAREA') return true
  if (t.tagName === 'INPUT') return !['range', 'checkbox', 'radio', 'button', 'color', 'file'].includes((t as HTMLInputElement).type)
  return false
}
function handleKeydown(e: KeyboardEvent) {
  // Esc 先关弹窗，别让「退出专注模式」或无响应把用户困在里面；带输入缓冲的开发者/SVG 窗口不劫持（防丢草稿）
  // 放在打字判断之前：批量弹窗里光标常停在 textarea，Esc 也要能关（E2 对话框自己拦了冒泡，不受影响）
  if (e.key === 'Escape') {
    if (assetHelp.value || svgSizeHelp.value || selectHelp.value || hotkeysOpen.value) { assetHelp.value = false; svgSizeHelp.value = false; selectHelp.value = false; hotkeysOpen.value = false; return }
    if (showRatioDialog.value) { showRatioDialog.value = false; pendingRatio.value = canvasRatio.value; return }
    if (showBatchModal.value) { if (!batchBusy.value) showBatchModal.value = false; return }
    if (showExportModal.value) { if (!exportBusy.value) showExportModal.value = false; return }
  }
  // 批量导出中键盘不穿透：Ctrl+Z/Y 会走 undo/redo 并解除历史暂停，
  // 击穿批量防历史污染的守卫，seed/比例被改后 finally 也恢复不回来
  if (batchBusy.value) return
  // 输入框内撤销的是文字，画布不抢（range 滑杆除外，拖完仍可 Ctrl+Z 撤销画布）
  if (isTextEditing(e)) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return }
  if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return }
  if (isTypingTarget(e)) return
  if (e.key === 'Tab') {
    // 层级遍历选人（含 inert 层）；弹窗打开时不劫持 Tab，保留原生焦点导航
    if (showDevModal.value || showExportModal.value || showBatchModal.value || showRatioDialog.value || svgEditor.value || assetHelp.value || svgSizeHelp.value || selectHelp.value || hotkeysOpen.value) return
    const ids = tabOrder.value
    if (!ids.length) return
    e.preventDefault()
    const cur = selectedId.value ? ids.indexOf(selectedId.value) : -1
    const next = cur === -1 ? (e.shiftKey ? ids.length - 1 : 0) : (cur + (e.shiftKey ? -1 : 1) + ids.length) % ids.length
    handleSelectElement({ id: ids[next], additive: false })
    return
  }
  // ?（Shift+/）开关快捷键帮助：已过 isTypingTarget，输入框里打 ? 不触发；
  // 其它弹窗开着时不叠开帮助层（Esc 仍按上方顺序先关它们）
  if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing) {
    if (showDevModal.value || showExportModal.value || showBatchModal.value || showRatioDialog.value || svgEditor.value) return
    e.preventDefault(); hotkeysOpen.value = !hotkeysOpen.value; return
  }
  // 键盘通道的视图/定位键：都在 isTypingTarget 之后，输入框里打字不会误触
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const s = searchInputRef.value
    if (s) { e.preventDefault(); s.focus(); s.select() }
    return
  }
  if ((e.key === '+' || e.key === '=') && !e.ctrlKey && !e.metaKey) { zoom(0.1); return }
  if ((e.key === '-' || e.key === '_') && !e.ctrlKey && !e.metaKey) { zoom(-0.1); return }
  if (e.key === '0' && !e.ctrlKey && !e.metaKey) { canvasScale.value = 1; return }
  if (e.key === '1' && !e.ctrlKey && !e.metaKey) { fitScreen(); return }
  if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { togglePref('rulers'); return }
  if (e.key === '.' && !e.ctrlKey && !e.metaKey && !e.altKey) { setFocusMode(!focusMode.value); return }
  if (e.key === 'Escape' && focusMode.value) { setFocusMode(false); return }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.value.length) { e.preventDefault(); deleteSelected(); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') { copySelected(); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') { pasteClipboard(); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); return }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedIds.value.length) {
    e.preventDefault()
    const d = e.shiftKey ? 10 : 2
    const dx = e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0
    const dy = e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0
    nudgeSelected(dx, dy)
  }
}
  return { handleKeydown }
}
