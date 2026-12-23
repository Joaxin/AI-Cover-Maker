// src/composables/useElementOps.ts
// 选择与元素操作：点选（含同组联动）/拖拽回写/变换回写/属性写入（高频 rAF 合并入口在 App，
// 这里按 key 调度）/删除/复制/剪贴板/锁定/图层/对齐/分布/微调/线宽。
// 自 App.vue 纯搬移，行为不变；全部走 overrides 通道，自动纳入 Undo/Redo。
// pruneOwnedBlobUrls 由图片素材域提供，App 以惰性转发注入（删除元素时才调用）。
import { ref, type Ref } from 'vue'
import { rotAABB } from '../utils/geometry'
import type { Template, ResolvedTemplate, UserOverrides } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

export function useElementOps(deps: {
  selectedIds: Ref<string[]>
  selectedId: Ref<string | null>
  lastPickedId: Ref<string | null>
  groupIndex: Ref<Map<string, string>>
  activeTemplate: Ref<Template | null>
  displayTemplate: Ref<ResolvedTemplate | null>
  overrides: Ref<UserOverrides>
  clipboard: Ref<any[]>
  anySelectedLocked: Ref<boolean>
  selectedShape: Ref<any>
  designSize: Ref<{ w: number; h: number }>
  schedulePropUpdate: (key: string, apply: () => void) => void
  pendingPropUpdates: Map<string, () => void>
  toastMine: NotifyFn
  pruneOwnedBlobUrls: () => void
}) {
  const {
    selectedIds, selectedId, lastPickedId, groupIndex, activeTemplate, displayTemplate,
    overrides, clipboard, anySelectedLocked, selectedShape, designSize,
    schedulePropUpdate, pendingPropUpdates, toastMine, pruneOwnedBlobUrls,
  } = deps
// ===== 选择与元素操作（全部走 Overrides，自动纳入 Undo/Redo） =====
function handleSelectElement(payload: { id: string | null; additive: boolean }) {
  if (payload.id === null) { selectedIds.value = []; return }
  if (payload.additive) {
    const set = new Set(selectedIds.value)
    if (set.has(payload.id)) set.delete(payload.id); else set.add(payload.id)
    selectedIds.value = [...set]
  } else {
    // 同组联动：点组内任一元素 = 选中整组（条码/装订孔等「一个视觉单元拆成 N 个元素」的装饰）。
      // Shift+点击（additive 分支）保持逐个加减，作为单独改某一根的逃生口。
      lastPickedId.value = payload.id
      const gid = groupIndex.value.get(payload.id)
      if (gid) {
        selectedIds.value = (activeTemplate.value?.elements || [])
          .filter(e => groupIndex.value.get(e.id) === gid)
          .map(e => e.id)
      } else {
        selectedIds.value = [payload.id]
      }
  }
}
// 编组选中后想单独改某一根：把选择收缩回刚点中的那一个元素
function shrinkToPicked() {
  if (lastPickedId.value) selectedIds.value = [lastPickedId.value]
}
function pickElement(id: string) { handleSelectElement({ id: id || null, additive: false }) }
function handleElementsMove(updates: Array<{ id: string; x: number; y: number }>) {
  if (!updates.length) return
  const newOverrides = { ...overrides.value }
  const els = (newOverrides.elements ??= {})
  updates.forEach(u => { els[u.id] = { ...(els[u.id] || {}), x: u.x, y: u.y } })
  overrides.value = newOverrides
}
function handleTransformUpdate(payload: { id: string; x?: number; y?: number; width?: number; height?: number; rotation?: number }) {
  const { id, ...rest } = payload
  const newOverrides = { ...overrides.value }
  if (!newOverrides.elements) newOverrides.elements = {}
  newOverrides.elements[id] = { ...(newOverrides.elements[id] || {}), ...rest }
  overrides.value = newOverrides
}
function setElProp(key: string, val: any, coalesce = false) {
  const id = selectedId.value
  if (!id) return
  // 取色器拖动是高频 input：color/fill 一律合并（色板单点也只延迟一帧，pointerup 即 flush）
  if (coalesce || key === 'color' || key === 'fill') {
    schedulePropUpdate(`el:${id}:${key}`, () => {
      const next = { ...overrides.value }
      if (!next.elements) next.elements = {}
      next.elements[id] = { ...(next.elements[id] || {}), [key]: val }
      overrides.value = next
    })
    return
  }
  pendingPropUpdates.delete(`el:${id}:${key}`) // 立即写入作废同键待落地旧值
  const newOverrides = { ...overrides.value }
  if (!newOverrides.elements) newOverrides.elements = {}
  newOverrides.elements[id] = { ...(newOverrides.elements[id] || {}), [key]: val }
  overrides.value = newOverrides
}
function setElProps(id: string, patch: Record<string, any>) {
  const newOverrides = { ...overrides.value }
  if (!newOverrides.elements) newOverrides.elements = {}
  newOverrides.elements[id] = { ...(newOverrides.elements[id] || {}), ...patch }
  overrides.value = newOverrides
}
// Bug 1 防御：NaN 一律不写入（数字输入框清空时不会产生坏状态）
function setNumProp(key: string, e: Event) {
  const target = e.target as HTMLInputElement
  const v = parseFloat(target.value)
  if (!Number.isFinite(v)) return
  let val = Math.round(v)
  if (key === 'width' || key === 'height' || key === 'fontSize') val = Math.max(1, val)
  // 只有滑杆合并；数字框逐字输入立即落地，不与输入框的 :value 打架
  setElProp(key, val, target.type === 'range')
}
function setFloatProp(key: string, e: Event) {
  const target = e.target as HTMLInputElement
  const v = parseFloat(target.value)
  if (!Number.isFinite(v)) return
  setElProp(key, v, target.type === 'range')
}
function deleteSelected() {
  const ids = editableSelected('删除')
  if (!ids.length) return
  const addedIds = new Set((overrides.value.added || []).map((e: any) => e.id))
  const deleted = new Set(overrides.value.deleted || [])
  const added = (overrides.value.added || []).filter((e: any) => !ids.includes(e.id))
  ids.forEach(id => { if (!addedIds.has(id)) deleted.add(id) })
  const newOverrides: UserOverrides = { ...overrides.value, deleted: [...deleted], added }
  if (newOverrides.order) newOverrides.order = newOverrides.order.filter(id => !ids.includes(id))
  if (newOverrides.locked) newOverrides.locked = newOverrides.locked.filter(id => !ids.includes(id))
  overrides.value = newOverrides
  selectedIds.value = selectedIds.value.filter(id => !ids.includes(id))
  pruneOwnedBlobUrls()
}
function maxZ() { return (displayTemplate.value?.elements || []).reduce((m, e) => Math.max(m, e.zIndex || 0), 0) }
function makeCopy(src: any, suffix: string, z: number) {
  const copy = JSON.parse(JSON.stringify(src))
  copy.id = `${src.id}-${suffix}-${Math.random().toString(36).slice(2, 7)}`
  copy.x = Math.round((copy.x || 0) + 24)
  copy.y = Math.round((copy.y || 0) + 24)
  copy.zIndex = z
  return copy
}
function duplicateSelected() {
  const els = displayTemplate.value?.elements || []
  const ids = editableSelected('复制')
  if (!ids.length) return
  const added = [...(overrides.value.added || [])]
  const newSel: string[] = []
  let z = maxZ()
  ids.forEach(id => {
    const src = els.find(e => e.id === id)
    if (!src) return
    const copy = makeCopy(src, 'copy', ++z)
    added.push(copy)
    newSel.push(copy.id)
  })
  overrides.value = { ...overrides.value, added }
  selectedIds.value = newSel
}
function copySelected() {
  const els = displayTemplate.value?.elements || []
  const copies = editableSelected('拷贝')
    .map(id => els.find(e => e.id === id))
    .filter(Boolean)
    .map(e => JSON.parse(JSON.stringify(e)))
  // 空拷不清旧剪贴板：复制失败不该让用户丢掉上一次 Ctrl+C 的内容
  if (copies.length) clipboard.value = copies
}
function pasteClipboard() {
  if (!clipboard.value.length) return
  const added = [...(overrides.value.added || [])]
  const newSel: string[] = []
  let z = maxZ()
  clipboard.value.forEach(src => {
    const copy = makeCopy(src, 'p', ++z)
    added.push(copy)
    newSel.push(copy.id)
  })
  overrides.value = { ...overrides.value, added }
  selectedIds.value = newSel
}
function toggleLockSelected() {
  const locked = new Set(overrides.value.locked || [])
  if (anySelectedLocked.value) selectedIds.value.forEach(id => locked.delete(id))
  else selectedIds.value.forEach(id => locked.add(id))
  overrides.value = { ...overrides.value, locked: [...locked] }
}
function currentOrder(): string[] {
  return [...(displayTemplate.value?.elements || [])].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0)).map(e => e.id)
}
function reorderSelected(mode: 'front' | 'forward' | 'backward' | 'back') {
  const ids = editableSelected('图层')
  if (!ids.length) return
  const order = currentOrder()
  const sel = new Set(ids)
  let newOrder: string[]
  if (mode === 'front') {
    newOrder = [...order.filter(id => !sel.has(id)), ...order.filter(id => sel.has(id))]
  } else if (mode === 'back') {
    newOrder = [...order.filter(id => sel.has(id)), ...order.filter(id => !sel.has(id))]
  } else {
    newOrder = [...order]
    const idxs = order.map((id, i) => sel.has(id) ? i : -1).filter(i => i >= 0)
    if (mode === 'forward') {
      idxs.sort((a, b) => b - a).forEach(i => { if (i < newOrder.length - 1) [newOrder[i], newOrder[i + 1]] = [newOrder[i + 1], newOrder[i]] })
    } else {
      idxs.sort((a, b) => a - b).forEach(i => { if (i > 0) [newOrder[i], newOrder[i - 1]] = [newOrder[i - 1], newOrder[i]] })
    }
  }
  overrides.value = { ...overrides.value, order: newOrder }
}
// 编辑动作统一取「可编辑（未锁定）的选中项」；若因锁定全部落空则出声（静默跳过＝用户以为按钮坏了）
function editableSelected(action: string): string[] {
  const els = displayTemplate.value?.elements || []
  const isLocked = (id: string) => !!els.find(e => e.id === id)?.locked
  const editable = selectedIds.value.filter(id => !isLocked(id))
  const skipped = selectedIds.value.length - editable.length
  if (skipped > 0) toastMine(editable.length ? `${action}：已跳过 ${skipped} 个锁定元素` : `${action}：选中元素均已锁定，请先解锁`, { icon: 'lock' })
  return editable
}
type AlignMode = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom'
// 把一批元素按包围盒平移到目标框（含画布/所选外框两种目标）；未旋转元素结果与旧版逐像素一致
function shiftToBox(id: string, el: any, box: ReturnType<typeof rotAABB>, mode: AlignMode, ref: { left: number; right: number; top: number; bottom: number }) {
  let dx = 0, dy = 0
  if (mode === 'left') dx = ref.left - box.left
  else if (mode === 'right') dx = ref.right - box.right
  else if (mode === 'hcenter') dx = (ref.left + ref.right) / 2 - box.cx
  else if (mode === 'top') dy = ref.top - box.top
  else if (mode === 'bottom') dy = ref.bottom - box.bottom
  else if (mode === 'vcenter') dy = (ref.top + ref.bottom) / 2 - box.cy
  setElProps(id, { x: Math.round((Number(el.x) || 0) + dx), y: Math.round((Number(el.y) || 0) + dy) })
}
function alignSelected(mode: AlignMode) {
  const ids = editableSelected('对齐')
  const els = displayTemplate.value?.elements || []
  const { w: cw, h: ch } = designSize.value
  ids.forEach(id => {
    const el = els.find(e => e.id === id); if (!el) return
    shiftToBox(id, el, rotAABB(el), mode, { left: 0, right: cw, top: 0, bottom: ch })
  })
}
// 对齐所选：以最外圈选中元素的包围盒为参考框，把每个元素贴到框的对应边/中线
function alignToSelection(mode: AlignMode) {
  const els = displayTemplate.value?.elements || []
  const items = editableSelected('对齐所选')
    .map(id => ({ id, el: els.find(e => e.id === id) }))
    .filter((x): x is { id: string; el: any } => !!x.el)
  if (items.length < 2) return // 全锁定/单一可编辑的情况：editableSelected 或按钮出现条件已兜底
  const boxes = items.map(it => rotAABB(it.el))
  const ref = {
    left: Math.min(...boxes.map(b => b.left)), right: Math.max(...boxes.map(b => b.right)),
    top: Math.min(...boxes.map(b => b.top)), bottom: Math.max(...boxes.map(b => b.bottom))
  }
  items.forEach((it, i) => shiftToBox(it.id, it.el, boxes[i], mode, ref))
}
// 分布：两端元素不动，中间元素按「视觉盒心」等间距重排（≥3 个可编辑）。横/纵各轴独立。
function distributeSelected(axis: 'h' | 'v') {
  const els = displayTemplate.value?.elements || []
  const items = editableSelected('分布')
    .map(id => ({ id, el: els.find(e => e.id === id), box: null as any }))
    .filter((x): x is { id: string; el: any; box: any } => !!x.el)
  if (items.length < 3) { toastMine('分布需选中 ≥3 个可编辑元素'); return }
  items.forEach(it => { it.box = rotAABB(it.el) })
  const key = (b: any) => (axis === 'h' ? b.cx : b.cy)
  items.sort((a, b) => key(a.box) - key(b.box))
  const first = key(items[0].box), last = key(items[items.length - 1].box)
  const step = (last - first) / (items.length - 1)
  items.forEach((it, i) => {
    if (i === 0 || i === items.length - 1) return
    const d = (first + step * i) - key(it.box)
    if (Math.abs(d) < 0.5) return
    if (axis === 'h') setElProps(it.id, { x: Math.round((Number(it.el.x) || 0) + d) })
    else setElProps(it.id, { y: Math.round((Number(it.el.y) || 0) + d) })
  })
}
function nudgeSelected(dx: number, dy: number) {
  const els = displayTemplate.value?.elements || []
  let moved = 0
  selectedIds.value.forEach(id => {
    const el = els.find(e => e.id === id)
    if (!el || el.locked) return
    moved++
    // 外部导入的 JSON 里 x/y 可能是字符串，直接 + 会变成 "120" + 2 = "1202"
    setElProps(id, { x: Math.round((Number(el.x) || 0) + dx), y: Math.round((Number(el.y) || 0) + dy) })
  })
  // 全被锁定时空按没任何反馈，用户会以为按钮坏了
  if (!moved && selectedIds.value.length) toastMine('选中元素已锁定，先解锁才能移动', { icon: 'lock' })
}
// 微调步长：与方向键（2px / Shift 10px）同一套动作，给不想记快捷键的人按按钮
const nudgeStep = ref(2)
// 线条粗细的唯一来源是 height；老数据里并存的 border.width 同步改掉，免得两个口径再次分叉
function setLineWidth(e: Event) {
  const n = Math.round(Number((e.target as HTMLInputElement).value))
  const id = selectedId.value
  if (!Number.isFinite(n) || n <= 0 || !id) return
  const b: any = (selectedShape.value as any)?.border
  const patch: Record<string, any> = { height: n }
  if (b && typeof b === 'object' && b.width !== undefined) patch.border = { ...b, width: n }
  schedulePropUpdate(`el:${id}:lineWidth`, () => setElProps(id, patch))
}
  return {
    handleSelectElement, shrinkToPicked, pickElement,
    handleElementsMove, handleTransformUpdate,
    setElProp, setElProps, setNumProp, setFloatProp,
    deleteSelected, duplicateSelected, copySelected, pasteClipboard,
    toggleLockSelected, reorderSelected,
    alignSelected, alignToSelection, distributeSelected,
    nudgeSelected, nudgeStep, setLineWidth,
  }
}
