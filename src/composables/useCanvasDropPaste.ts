// src/composables/useCanvasDropPaste.ts
// A10 画布拖放换图 + 粘贴截图：
// - 拖图片文件到画布：命中图片元素/图片坑位（imageSlot 提示文字或其坑位形状）松手替换/填入，
//   落在空白处居中新增图片元素；非图片文件拒绝并 toast；全程 preventDefault，浏览器不开文件。
// - Ctrl+V / 菜单粘贴：剪贴板含图片时，选中图片元素/坑位则替换/填入，否则居中新增；
//   输入框/文本域/下拉/富文本聚焦时完全不拦截（文案输入、Design JSON 粘贴走原生流程）。
// - 无图片的粘贴回落到既有内部元素粘贴（pasteClipboard），Ctrl+V 旧行为不变（见 App 装配注释）。
// 图片落盘/blob 内联/压缩/失效提示全部复用 useImageAssets.ingestImageFile，不绕过既有管线；
// 所有写入走 overrides（setElProps / added / textToImage），自动进历史可撤销、进自动暂存。
// 命中判定在 App 层按元素几何（rotAABB）算，不动 TemplateRenderer 内部。
import { ref, computed, onMounted, onUnmounted, type Ref } from 'vue'
import { rotAABB } from '../utils/geometry'
import type { ResolvedTemplate, UserOverrides } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

// ===== 纯逻辑（单测覆盖：tests/canvasDropPaste.test.ts） =====

export interface FileLike { type?: string; name?: string }

const IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'bmp', 'ico', 'tif', 'tiff', 'heic', 'heif'])

/** 是否图片文件：MIME 为准；MIME 缺失/通用二进制时退回扩展名（部分系统拖 SVG/HEIC 不给 MIME） */
export function isImageFileLike(f: FileLike): boolean {
  const type = (f.type || '').toLowerCase()
  if (type.startsWith('image/')) return true
  if (type && type !== 'application/octet-stream') return false
  const ext = (f.name || '').split('.').pop()?.toLowerCase() || ''
  return IMAGE_EXTS.has(ext)
}

export function partitionImageFiles<T extends FileLike>(files: Iterable<T>): { images: T[]; rejected: T[] } {
  const images: T[] = [], rejected: T[] = []
  for (const f of files) (isImageFileLike(f) ? images : rejected).push(f)
  return { images, rejected }
}

/**
 * 粘贴是否应交还原生流程：文本输入框/文本域/下拉/富文本聚焦时不拦截。
 * range/checkbox/radio/button/color/file 这类非文本控件不算编辑中，粘贴截图仍可达画布
 * （与 useEditorKeyboard.isTextEditing 同口径，另加 SELECT 保守不劫持）。
 */
export function isEditablePasteTarget(t: unknown): boolean {
  const el = t as { tagName?: string; isContentEditable?: boolean; type?: string } | null
  if (!el || typeof el.tagName !== 'string') return false
  if (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true
  if (el.tagName === 'INPUT')
    return !['range', 'checkbox', 'radio', 'button', 'color', 'file'].includes((el.type || 'text').toLowerCase())
  return false
}

export interface NativeRect { x: number; y: number; w: number; h: number }
export interface DropHit {
  kind: 'image' | 'slot'
  /** 命中的元素（图片元素，或坑位提示文字/坑位形状） */
  el: any
  /** kind==='slot' 时的坑位提示文字元素（textToImage 的转换对象） */
  slotText: any | null
  rect: NativeRect
}

/**
 * 拖放落点命中：最上层（zIndex 大、后出现者优先）的图片元素或图片坑位。
 * 坑位 = 带 imageSlot 的提示文字，及其指向的坑位形状（两者任一被压中都算填坑）。
 * 铺满可视区（≥95% 宽高）的图片视为背景图，不作拖放目标——否则带背景图的模板
 * 永远加不了新图；换背景图走「选中它 + 粘贴/上传」。高亮文案会明示落点语义。
 */
export function hitImageTarget(elements: any[], point: { x: number; y: number }, visible: NativeRect): DropHit | null {
  const slotTextByShape = new Map<string, any>()
  for (const el of elements)
    if (el?.type === 'text' && typeof el.imageSlot === 'string' && el.imageSlot && !slotTextByShape.has(el.imageSlot))
      slotTextByShape.set(el.imageSlot, el)
  let best: (DropHit & { z: number; idx: number }) | null = null
  elements.forEach((el, idx) => {
    if (!el) return
    const isSlotText = el.type === 'text' && typeof el.imageSlot === 'string' && !!el.imageSlot
    const slotText = isSlotText ? el : (slotTextByShape.get(el.id) || null)
    if (el.type !== 'image' && !slotText) return
    const b = rotAABB(el)
    if (point.x < b.left || point.x > b.right || point.y < b.top || point.y > b.bottom) return
    if (el.type === 'image' && !slotText
      && b.right - b.left >= visible.w * 0.95 && b.bottom - b.top >= visible.h * 0.95) return
    const z = Number(el.zIndex) || 0
    if (best && (z < best.z || (z === best.z && idx < best.idx))) return
    best = {
      kind: slotText ? 'slot' : 'image', el, slotText,
      rect: { x: b.left, y: b.top, w: b.right - b.left, h: b.bottom - b.top },
      z, idx,
    }
  })
  if (!best) return null
  const { kind, el, slotText, rect } = best
  return { kind, el, slotText, rect }
}

/** 新增图片尺寸：等比塞进可视区 70% 内不超画布；小图放大到至少约 240 宽（不突破 70% 上限），大图等比缩小 */
export function fitNewImageSize(naturalW: number, naturalH: number, viewW: number, viewH: number): { width: number; height: number } {
  const nw = Number.isFinite(naturalW) && naturalW > 0 ? naturalW : 800
  const nh = Number.isFinite(naturalH) && naturalH > 0 ? naturalH : 600
  const maxW = Math.max(1, viewW * 0.7), maxH = Math.max(1, viewH * 0.7)
  const minW = Math.min(240, viewW * 0.5)
  // 上限 scaleFit（塞进 70%）；下限只把过小图放大到 minW 宽，不把已够大的图继续放大
  const scale = Math.min(Math.min(maxW / nw, maxH / nh), Math.max(1, minW / nw))
  return { width: Math.max(1, Math.round(nw * scale)), height: Math.max(1, Math.round(nh * scale)) }
}

/** 从剪贴板 DataTransfer 提取图片文件（截图走 items 的 image/* file；个别来源只给 files） */
export function extractClipboardImageFiles(dt: { items?: any; files?: any } | null | undefined): File[] {
  if (!dt) return []
  const out: File[] = []
  if (dt.items) {
    for (const item of Array.from(dt.items as ArrayLike<any>)) {
      if (item?.kind === 'file' && isImageFileLike({ type: item.type })) {
        const f = item.getAsFile?.()
        if (f) out.push(f)
      }
    }
  }
  if (!out.length && dt.files) out.push(...partitionImageFiles(Array.from(dt.files as ArrayLike<File>)).images)
  return out
}

/** 拖拽物是否含文件（dragover 阶段只能看 types/items，看不到 files 本体） */
export function hasFileDrag(dt: { types?: any } | null | undefined): boolean {
  return !!dt?.types && Array.from(dt.types as ArrayLike<string>).includes('Files')
}

/** 拖拽物里是否已知含图片（items 的 type 在 dragover 阶段可读；type 缺失时按未知处理，不误报拒绝） */
export function dragMayContainImage(dt: { items?: any } | null | undefined): boolean {
  if (!dt?.items) return true
  const items = Array.from(dt.items as ArrayLike<any>).filter(i => i?.kind === 'file')
  if (!items.length) return true
  return items.some(i => !i.type || isImageFileLike({ type: i.type }))
}

// ===== composable =====

export type DropHintKind = 'replace' | 'slot' | 'add' | 'reject'

export function useCanvasDropPaste(deps: {
  displayTemplate: Ref<ResolvedTemplate | null>
  overrides: Ref<UserOverrides>
  selectedIds: Ref<string[]>
  selectedEl: Ref<any>
  designSize: Ref<{ w: number; h: number }>
  canvasScale: Ref<number>
  canvasOffset: Ref<{ x: number; y: number }>
  ratioAlgorithm: Ref<string>
  ratioAnchor: Ref<{ x: number; y: number }>
  rendererRef: Ref<{ viewportRef: HTMLElement | null } | null>
  ingestImageFile: (f: File) => Promise<string>
  pruneOwnedBlobUrls: () => void
  setElProps: (id: string, patch: Record<string, any>) => void
  textToImage: (id: string, srcOverride?: string) => boolean
  pasteClipboard: () => void
  /** 弹窗/批量导出等期间不接管粘贴（画布在弹窗后不可见，改了也看不见） */
  isBlocked: () => boolean
  toastMine: NotifyFn
}) {
  const {
    displayTemplate, overrides, selectedIds, selectedEl, designSize, canvasScale, canvasOffset,
    ratioAlgorithm, ratioAnchor, rendererRef, ingestImageFile, pruneOwnedBlobUrls,
    setElProps, textToImage, pasteClipboard, isBlocked, toastMine,
  } = deps

  // 元素坐标是模板原生系；设计尺寸（view）与原生系之间隔着内容适配变换，
  // 与 TemplateRenderer.screenToNative 同口径复算（只读其公式，不改渲染器）。
  const nativeSize = computed(() => {
    const c = displayTemplate.value?.canvas
    return {
      w: c?.defaultWidth || c?.virtualWidth || designSize.value.w,
      h: c?.defaultHeight || c?.virtualHeight || designSize.value.h,
    }
  })
  const contentTransform = computed(() => {
    const s = ratioAlgorithm.value === 'scale'
      ? Math.min(designSize.value.w / nativeSize.value.w, designSize.value.h / nativeSize.value.h)
      : 1
    const a = ratioAnchor.value || { x: 0.5, y: 0.5 }
    return { s, ox: (designSize.value.w - nativeSize.value.w * s) * a.x, oy: (designSize.value.h - nativeSize.value.h * s) * a.y }
  })
  /** 当前设计尺寸下真正可见的原生坐标矩形（crop/expand 时与原生画布不同） */
  const visibleNativeRect = computed<NativeRect>(() => {
    const { s, ox, oy } = contentTransform.value
    return { x: -ox / s, y: -oy / s, w: designSize.value.w / s, h: designSize.value.h / s }
  })

  function screenToNative(clientX: number, clientY: number): { x: number; y: number } | null {
    const vp = rendererRef.value?.viewportRef
    if (!vp) return null
    const rect = vp.getBoundingClientRect()
    // getBoundingClientRect 是边框盒，scaler 定位于内边距盒，须减边框（同渲染器口径）
    const vx = clientX - rect.left - vp.clientLeft
    const vy = clientY - rect.top - vp.clientTop
    const cx = (vx - canvasOffset.value.x) / canvasScale.value
    const cy = (vy - canvasOffset.value.y) / canvasScale.value
    const { s, ox, oy } = contentTransform.value
    return { x: (cx - ox) / s, y: (cy - oy) / s }
  }

  // ===== 拖拽高亮状态（App 模板在 stage-frame 内渲染覆盖层） =====
  const dragActive = ref(false)
  const dropKind = ref<DropHintKind>('add')
  const dropRect = ref<NativeRect | null>(null)
  const dropRejectReason = ref<'locked' | 'non-image' | 'no-template'>('non-image')
  const dropLabel = computed(() => {
    if (dropKind.value === 'replace') return '松手替换这张图'
    if (dropKind.value === 'slot') return '松手填入图片坑位'
    if (dropKind.value === 'reject')
      return dropRejectReason.value === 'locked' ? '已锁定，先解锁再换图'
        : dropRejectReason.value === 'no-template' ? '先从左侧选一个模板' : '仅支持图片文件'
    return '松手添加为新图片'
  })
  const dropOverlayStyle = computed(() => {
    const r = dropRect.value || visibleNativeRect.value
    const { s, ox, oy } = contentTransform.value
    const k = canvasScale.value
    return {
      left: `${1 + canvasOffset.value.x + (ox + r.x * s) * k}px`,
      top: `${1 + canvasOffset.value.y + (oy + r.y * s) * k}px`,
      width: `${Math.max(0, r.w * s * k)}px`,
      height: `${Math.max(0, r.h * s * k)}px`,
    }
  })

  let dragDepth = 0
  function resetDrag() { dragDepth = 0; dragActive.value = false; dropRect.value = null }

  function hitAt(clientX: number, clientY: number): DropHit | null {
    const tpl = displayTemplate.value
    const point = screenToNative(clientX, clientY)
    if (!tpl || !point) return null
    return hitImageTarget(tpl.elements as any[], point, visibleNativeRect.value)
  }
  function isHitLocked(hit: DropHit): boolean {
    return hit.kind === 'slot' ? !!hit.slotText?.locked : !!hit.el?.locked
  }
  function updateHint(e: DragEvent) {
    if (!displayTemplate.value || !dragMayContainImage(e.dataTransfer)) {
      dropKind.value = 'reject'
      dropRejectReason.value = displayTemplate.value ? 'non-image' : 'no-template'
      dropRect.value = visibleNativeRect.value; return
    }
    const hit = hitAt(e.clientX, e.clientY)
    if (!hit) { dropKind.value = 'add'; dropRect.value = visibleNativeRect.value; return }
    dropRect.value = hit.rect
    if (isHitLocked(hit)) { dropKind.value = 'reject'; dropRejectReason.value = 'locked' }
    else dropKind.value = hit.kind === 'slot' ? 'slot' : 'replace'
  }

  function onCanvasDragEnter(e: DragEvent) {
    if (!hasFileDrag(e.dataTransfer)) return
    e.preventDefault()
    dragDepth++
    dragActive.value = true
    updateHint(e)
  }
  function onCanvasDragOver(e: DragEvent) {
    if (!hasFileDrag(e.dataTransfer)) return
    e.preventDefault() // 不 preventDefault 浏览器会直接打开文件，且 drop 不触发
    updateHint(e)
    if (e.dataTransfer) e.dataTransfer.dropEffect = dropKind.value === 'reject' ? 'none' : 'copy'
  }
  function onCanvasDragLeave(e: DragEvent) {
    if (!hasFileDrag(e.dataTransfer)) return
    dragDepth = Math.max(0, dragDepth - 1)
    if (!dragDepth) resetDrag()
  }
  function onCanvasDrop(e: DragEvent) {
    if (!hasFileDrag(e.dataTransfer)) return
    e.preventDefault()
    e.stopPropagation() // 已在画布处理，window 兜底守卫不再出声
    const hit = displayTemplate.value ? hitAt(e.clientX, e.clientY) : null
    const files = Array.from(e.dataTransfer?.files || [])
    resetDrag()
    void applyImageFiles(files, hit, 'drop')
  }

  // ===== 落图：替换 / 填坑 / 新增，统一走既有上传管线 =====
  async function readNaturalSize(f: File): Promise<{ w: number; h: number } | null> {
    try {
      const bmp = await createImageBitmap(f)
      const size = { w: bmp.width, h: bmp.height }
      bmp.close()
      if (size.w > 0 && size.h > 0) return size
    } catch { /* SVG 等 createImageBitmap 不认的走 Image 兜底 */ }
    return new Promise(resolve => {
      const url = URL.createObjectURL(f)
      const img = new Image()
      img.onload = () => { URL.revokeObjectURL(url); resolve(img.naturalWidth > 0 ? { w: img.naturalWidth, h: img.naturalHeight } : null) }
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null) }
      img.src = url
    })
  }

  async function applyImageFiles(files: File[], hit: DropHit | null, source: 'drop' | 'paste') {
    const { images, rejected } = partitionImageFiles(files)
    if (!images.length) {
      if (files.length) toastMine(`不是图片文件，已拒绝${rejected[0]?.name ? `：${rejected[0].name}` : ''}`, { icon: 'alert-triangle' })
      return
    }
    if (!displayTemplate.value) { toastMine('先从左侧选一个模板，再拖入或粘贴图片', { icon: 'image' }); return }
    if (hit && isHitLocked(hit)) {
      toastMine(hit.kind === 'slot' ? '图片坑位已锁定，先解锁再填图' : '这张图已锁定，先解锁再替换', { icon: 'lock' })
      return
    }
    const file = images[0]
    const extra = images.length - 1 + rejected.length
    const extraNote = extra > 0 ? `（其余 ${extra} 个文件未处理，一次只落一张）` : ''
    const tplId = displayTemplate.value.id
    const [src, natural] = await Promise.all([
      ingestImageFile(file),
      hit ? Promise.resolve(null) : readNaturalSize(file),
    ])
    // dev 落盘上传是异步的：期间切了模板就别把图写进新模板
    if (displayTemplate.value?.id !== tplId) {
      pruneOwnedBlobUrls()
      toastMine('模板已切换，这张图没有落下，请重新拖入或粘贴', { icon: 'alert-triangle' })
      return
    }
    if (hit?.kind === 'image') {
      setElProps(hit.el.id, { src })
      selectedIds.value = [hit.el.id]
      pruneOwnedBlobUrls()
      toastMine(`已替换图片，Ctrl+Z 可撤销${extraNote}`, { icon: 'image' })
    } else if (hit?.kind === 'slot' && hit.slotText) {
      if (textToImage(hit.slotText.id, src)) {
        pruneOwnedBlobUrls()
        toastMine(`已填入图片坑位，Ctrl+Z 可撤销${extraNote}`, { icon: 'image' })
      } else pruneOwnedBlobUrls()
    } else {
      const view = visibleNativeRect.value
      const { width, height } = fitNewImageSize(natural?.w || 0, natural?.h || 0, view.w, view.h)
      const els = displayTemplate.value.elements as any[]
      const el: any = {
        id: `${source === 'paste' ? 'paste' : 'drop'}-img-${Math.random().toString(36).slice(2, 7)}`,
        type: 'image', src,
        x: Math.round(view.x + (view.w - width) / 2),
        y: Math.round(view.y + (view.h - height) / 2),
        width, height, objectFit: 'cover', borderRadius: 8,
        zIndex: els.reduce((m, e) => Math.max(m, Number(e.zIndex) || 0), 0) + 1,
      }
      overrides.value = { ...overrides.value, added: [...(overrides.value.added || []), el] }
      selectedIds.value = [el.id]
      toastMine(`${source === 'paste' ? '已粘贴为新图片元素' : '已添加为新图片元素'}，可直接拖动缩放，Ctrl+Z 可撤销${extraNote}`, { icon: 'image' })
    }
  }

  // ===== 粘贴：图片接管，文本/空剪贴板回落内部元素粘贴 =====
  // Ctrl+V 的 keydown 阶段看不到剪贴板内容，App 把键盘的 pasteClipboard 入口改接到
  // armInternalPasteFallback：先武装一个短延时兜底，紧随其后的 paste 事件若到达就
  // 取消兜底并按剪贴板实际内容分发；paste 事件万一没来（个别浏览器/焦点情形），
  // 兜底照常执行内部元素粘贴，旧行为不丢。
  let pasteFallbackTimer: ReturnType<typeof setTimeout> | null = null
  function armInternalPasteFallback() {
    if (pasteFallbackTimer) clearTimeout(pasteFallbackTimer)
    pasteFallbackTimer = setTimeout(() => { pasteFallbackTimer = null; pasteClipboard() }, 400)
  }
  function selectedTarget(): DropHit | null {
    const el = selectedEl.value
    const tpl = displayTemplate.value
    if (!el || !tpl) return null
    const b = rotAABB(el)
    const rect = { x: b.left, y: b.top, w: b.right - b.left, h: b.bottom - b.top }
    if (el.type === 'image') return { kind: 'image', el, slotText: null, rect }
    if (el.type === 'text' && typeof el.imageSlot === 'string' && el.imageSlot)
      return { kind: 'slot', el, slotText: el, rect }
    const slotText = (tpl.elements as any[]).find(e => e?.type === 'text' && e.imageSlot === el.id)
    if (slotText) return { kind: 'slot', el, slotText, rect }
    return null
  }
  function onPaste(e: ClipboardEvent) {
    // 文案输入框/文本域/Design JSON 等原生粘贴流程：完全不拦截，也不取消兜底
    // （打字时键盘入口本就不会武装兜底，这里只是双保险）
    if (isEditablePasteTarget(e.target)) return
    if (pasteFallbackTimer) { clearTimeout(pasteFallbackTimer); pasteFallbackTimer = null }
    const files = extractClipboardImageFiles(e.clipboardData)
    if (!files.length) { pasteClipboard(); return } // 文本/空剪贴板：维持既有内部元素粘贴
    e.preventDefault()
    if (isBlocked()) { toastMine('当前有弹窗打开或正在批量导出，先关掉再粘贴图片', { icon: 'info' }); return }
    void applyImageFiles(files, selectedTarget(), 'paste')
  }

  // ===== 全局守卫：文件拖到画布外松手也不让浏览器打开文件 =====
  function onWindowDragOver(e: DragEvent) {
    if (hasFileDrag(e.dataTransfer)) e.preventDefault()
  }
  function onWindowDrop(e: DragEvent) {
    if (!hasFileDrag(e.dataTransfer)) return
    // 落在文件选择框上是原生选文件，不拦
    const t = e.target as HTMLElement | null
    if (t?.tagName === 'INPUT' && (t as HTMLInputElement).type === 'file') return
    e.preventDefault()
    resetDrag()
    if (partitionImageFiles(Array.from(e.dataTransfer?.files || [])).images.length)
      toastMine('把图片拖到画布上：压中图片/坑位是替换，落在空白处是新增', { icon: 'image' })
  }

  onMounted(() => {
    window.addEventListener('paste', onPaste)
    window.addEventListener('dragover', onWindowDragOver)
    window.addEventListener('drop', onWindowDrop)
  })
  onUnmounted(() => {
    window.removeEventListener('paste', onPaste)
    window.removeEventListener('dragover', onWindowDragOver)
    window.removeEventListener('drop', onWindowDrop)
    if (pasteFallbackTimer) clearTimeout(pasteFallbackTimer)
  })

  return {
    dragActive, dropKind, dropLabel, dropOverlayStyle,
    onCanvasDragEnter, onCanvasDragOver, onCanvasDragLeave, onCanvasDrop,
    armInternalPasteFallback,
  }
}
