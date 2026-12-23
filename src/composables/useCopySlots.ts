// src/composables/useCopySlots.ts
// 文案槽批量编辑：全部文本元素按阅读顺序摊平逐条填词、文案框自动增高、
// 文字槽一键转图片槽。自 App.vue 纯搬移，行为不变；
// copySlots 的增高 watcher 在此注册——App 须在 useHistory 之后调用本 composable，
// 以保持与原 App 相同的 watcher 注册顺序（history 在前、文案增高在后）。
import { computed, nextTick, watch, onMounted, type Ref } from 'vue'
import { imgPlaceholder } from '../utils/imgPlaceholder'
import type { ResolvedTemplate, UserOverrides } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'
import type { PropTabId } from './usePropTabs'

export function useCopySlots(deps: {
  displayTemplate: Ref<ResolvedTemplate | null>
  overrides: Ref<UserOverrides>
  selectedId: Ref<string | null>
  selectedIds: Ref<string[]>
  setElProps: (id: string, patch: Record<string, any>) => void
  toastMine: NotifyFn
  propTab: Ref<PropTabId>
}) {
  const { displayTemplate, overrides, selectedId, selectedIds, setElProps, toastMine, propTab } = deps
// ===== 文案槽批量编辑：把全部文本元素按阅读顺序摊平，逐条填完即出图 =====
function slotRole(el: any): string {
  const size = Number(el.fontSize) || 0
  if (size >= 96) return '主标题'
  if (size >= 48) return '副标题'
  if (size >= 28) return '正文'
  return '小字/标注'
}
const copySlots = computed(() => {
  const els = displayTemplate.value?.elements || []
  return els
    .filter((e: any) => e.type === 'text')
    .slice()
    .sort((a: any, b: any) => (a.y - b.y) || (a.x - b.x))
    .map((e: any) => ({
      id: e.id,
      role: slotRole(e),
      content: String(e.content ?? ''),
      imageSlot: typeof e.imageSlot === 'string' ? e.imageSlot : '',
      edited: overrides.value.elements?.[e.id]?.content !== undefined
    }))
})
const copyEditedCount = computed(() => copySlots.value.filter(r => r.edited).length)
// 选中但不跳页签：给画布实时高亮，同时让用户留在文案槽
function pickFromCopy(id: string) {
  if (selectedId.value === id) return
  selectedIds.value = [id]
}
function setSlotContent(id: string, val: string) { setElProps(id, { content: val }) }
// 撤销单条：必须删掉 content 键（写 undefined 会让文本渲染成空）
function revertSlot(id: string) {
  const patch = { ...(overrides.value.elements?.[id] || {}) }
  delete (patch as any).content
  const els = { ...(overrides.value.elements || {}) }
  if (Object.keys(patch).length) els[id] = patch
  else delete els[id]
  overrides.value = { ...overrides.value, elements: els }
}
// Tab 在文案框之间环绕跳转（此前承诺了但没实现，末行会窜进右栏按钮）
function moveSlotFocus(e: Event | KeyboardEvent, dir: number) {
  const cur = e.currentTarget as HTMLTextAreaElement
  const els = Array.from(document.querySelectorAll<HTMLTextAreaElement>('[data-copy-slot]'))
  if (!els.length) return
  const i = els.indexOf(cur)
  els[(i + dir + els.length) % els.length]?.focus()
}
// 文案框随内容自动增高（封顶 ~10 行，再多就滚动）
function growSlot(el: HTMLTextAreaElement) {
  el.style.height = 'auto'
  el.style.height = Math.min(Math.max(el.scrollHeight, 48), 260) + 'px'
}
function growSlots(els: HTMLTextAreaElement[]) {
  // 读写分离：先全部写 height:auto，再统一读 scrollHeight，最后统一写回——
  // 逐个「写后读」会让每个框都强制一次同步布局
  els.forEach(el => { el.style.height = 'auto' })
  const heights = els.map(el => Math.min(Math.max(el.scrollHeight, 48), 260))
  els.forEach((el, i) => { el.style.height = heights[i] + 'px' })
}
function growAllSlots() {
  growSlots(Array.from(document.querySelectorAll<HTMLTextAreaElement>('[data-copy-slot]')))
}
// 注意：watch 注册时即同步求值一次源（依赖收集），copySlots 的 watch 必须排在 displayTemplate 声明之后，见派生状态区

// ===== 文字槽转图片槽：模板里「这里放主子的脸」只是压在虚线形状上的提示语，一键换成能灌图的图片元素 =====
function slotGeomFor(el: any) {
  const els = displayTemplate.value?.elements || []
  // 只认同源未删的坑位形状：用户把虚线框删了，就退回文字自身的框，不再往不存在的矩形里塞图
  const slot = typeof el?.imageSlot === 'string'
    ? els.find((e: any) => e.id === el.imageSlot && e.type !== 'text')
    : null
  const src = slot || el
  const w = Math.max(24, Math.round(Number(src.width) || 24))
  const h = Math.max(24, Math.round(Number(src.height) || 24))
  return {
    x: Math.round(Number(src.x) || 0), y: Math.round(Number(src.y) || 0), w, h,
    // anchor 必须跟几何同源：x/y 是相对锚点的坐标，漏掉锚点会让带锚点的坑位整块跑位
    anchor: src.anchor,
    radius: slot?.shapeKind === 'circle' ? Math.round(Math.min(w, h) / 2) : Math.round(Number(slot?.borderRadius ?? el?.borderRadius) || 0),
    zIndex: Math.round(Number(el.zIndex) || 1),
    animation: slot?.animation ? JSON.parse(JSON.stringify(slot.animation)) : undefined,
    hit: !!slot,
  }
}
/** 占位图：中灰底 + 虚线框 + 用途文字，与「AI 复刻同款」给图片坑位定的约定同一口径（实现见 utils/imgPlaceholder） */
function slotPlaceholder(w: number, h: number, r: number, label: string) {
  return imgPlaceholder(w, h, r, label)
}
// srcOverride：拖放/粘贴直接填坑时传入已走上传管线的图片地址，跳过占位图与提示 toast（调用方出声）
function textToImage(id: string, srcOverride?: string): boolean {
  const el = (displayTemplate.value?.elements || []).find((e: any) => e.id === id) as any
  if (!el || el.type !== 'text') return false
  if (el.locked) { toastMine('这条文字已锁定，先解锁再换成图片', { icon: 'lock' }); return false }
  const g = slotGeomFor(el)
  const label = String(el.content ?? '').replace(/\s+/g, ' ').trim() || '图片位'
  const img: any = {
    id: `${id}-img-${Math.random().toString(36).slice(2, 7)}`,
    type: 'image', src: srcOverride || slotPlaceholder(g.w, g.h, g.radius, label),
    x: g.x, y: g.y, width: g.w, height: g.h,
    objectFit: 'cover', borderRadius: g.radius, zIndex: g.zIndex,
  }
  if (g.anchor) img.anchor = g.anchor
  if (g.animation) img.animation = g.animation
  const next: UserOverrides = { ...overrides.value }
  if (overrides.value.order) next.order = overrides.value.order.filter(o => o !== id)
  const ownAdded = (overrides.value.added || []).find((e: any) => e.id === id)
  if (ownAdded) {
    // 用户自己加的字：直接从 added 里换掉，不写 deleted（模板本来就没有这条）
    next.added = (overrides.value.added || []).filter((e: any) => e.id !== id).concat(img)
  } else {
    next.deleted = [...new Set([...(overrides.value.deleted || []), id])]
    next.added = [...(overrides.value.added || []), img]
    if (next.order) next.order = [...next.order, img.id]
  }
  if (next.elements?.[id]) {
    const restEls: Record<string, any> = {}
    for (const [k, v] of Object.entries(next.elements)) if (k !== id) restEls[k] = v
    if (Object.keys(restEls).length) next.elements = restEls
    else delete (next as any).elements
  }
  overrides.value = next
  selectedIds.value = [img.id]
  propTab.value = 'element'
  if (!srcOverride)
    toastMine(g.hit ? '已换成图片：下方「替换图片」上传或选素材库，Ctrl+Z 退回文字' : '已按文字位置生成图片框：下方上传或选素材库，Ctrl+Z 退回', { icon: 'image' })
  return true
}
// 文案框增高：watch 注册即求值源，必须挂在 displayTemplate 之后（否则 setup 期 TDZ 白屏）
// 守卫：copySlots 随 displayTemplate 每帧换新身份，拖形状/改颜色也会触发 watch——
// 槽集合与内容都没变时直接返回，不再对全部文案框做强制同步布局；
// 只有内容变的槽只增高那一个框，集合变化（换模板/增删文本）才全量增高。
watch(copySlots, (slots, prev) => {
  if (!prev) { nextTick(growAllSlots); return }
  const prevContent = new Map(prev.map(r => [r.id, r.content]))
  if (slots.length !== prev.length || slots.some(r => !prevContent.has(r.id))) {
    nextTick(growAllSlots); return
  }
  const changed = new Set(slots.filter(r => prevContent.get(r.id) !== r.content).map(r => r.id))
  if (!changed.size) return
  nextTick(() => growSlots(
    Array.from(document.querySelectorAll<HTMLTextAreaElement>('[data-copy-slot]'))
      .filter(el => changed.has(el.dataset.copySlot || '')),
  ))
})
onMounted(() => nextTick(growAllSlots))
  return {
    copySlots, copyEditedCount, pickFromCopy, setSlotContent, revertSlot,
    moveSlotFocus, growSlot, growAllSlots, textToImage,
  }
}
