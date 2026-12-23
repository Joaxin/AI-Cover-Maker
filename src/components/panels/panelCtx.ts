// src/components/panels/panelCtx.ts
// 侧栏面板的共享状态传递：App 把 ref/computed/普通值/函数按名绑成一个 ctx 对象传给面板组件，
// 面板模板里以 ctx.xxx 读写。getter 直达 ref.value（渲染时正常收集依赖）、setter 写回 ref.value，
// 因此 v-model 与模板内赋值（ctx.searchQuery = ''）与原 App 内直接写 ref 完全同义；
// 嵌套对象原样返回、不套 reactive 代理，模板对象身份（如 pickTemplate(tpl)）不被改变。
//
// 依赖收窄纪律（性能 Round2 #9）：bindPanelCtx 的 getter 只在被读时收集依赖，根源不在绑定
// 本身，而在单个大组件渲染时把全部字段都读了一遍——任一字段变化都整片重渲染。收窄靠拆分：
//  1. 子组件的数据一律走窄 props（原语或身份稳定的数组/对象），父组件每帧重渲染时
//     props 未变的子组件被 Vue 跳过 patch；切忌把 selectedEl/displayTemplate 这类
//     每帧换身份的对象整包下传，也切忌在模板里写内联箭头回调（每帧新身份同样击穿跳过）。
//  2. ctx 对象本身身份稳定，可整包下传给子组件，但子组件只能在事件处理里读 ctx（不收集
//     渲染依赖）；确需在渲染里读的字段（如 v-model 的输入框值）即该子组件的真实依赖，
//     读了什么就只订阅什么。动作回调打包成 setup 里建一次的 actions 对象下传，身份稳定。
//  3. 上游 computed 每帧换身份但内容不变的列表（如 pickableElements），先经 stableList
//     稳定身份再下传。
import { isRef, type Ref } from 'vue'
import type { IconName } from '../../utils/iconPaths'
import type { PropTabId } from '../../composables/usePropTabs'
import type { AssetGroup } from '../../composables/useImageAssets'
import type { buildFontGroups } from '../../utils/fontRegistry'
import type { Template, ResolvedTemplate, PalettePreset } from '@/types/types'

/** ctx 字段的绑定来源：字段类型 T[K] 对应 Ref<T[K]>（含 computed）或普通值/函数本身 */
export type PanelBindings<T> = { [K in keyof T]: Ref<T[K]> | T[K] }

export function bindPanelCtx<T extends object>(bindings: PanelBindings<T>): T {
  const ctx: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(bindings as Record<string, unknown>)) {
    if (isRef(value)) {
      Object.defineProperty(ctx, key, {
        enumerable: true,
        get: () => value.value,
        set: (v: unknown) => { (value as Ref<unknown>).value = v },
      })
    } else {
      ctx[key] = value
    }
  }
  return ctx as T
}

/**
 * 列表身份稳定化：next 与 prev 逐项等价时返回 prev 本人，使下游 props 比较得以跳过重渲染。
 * 用于上游 computed 每帧重建、但内容只随真实数据变化的列表（元素下拉、文案槽等）。
 */
export function stableList<T>(prev: T[] | null, next: T[], equal: (a: T, b: T) => boolean): T[] {
  if (prev && prev.length === next.length && prev.every((v, i) => equal(v, next[i]))) return prev
  return next
}

/** App 注入的共享状态与动作（ref/computed 经 bindPanelCtx 解包，读写与原 App 内同义） */
export interface PropertiesPanelCtx {
  focusMode: boolean
  focusPanel: boolean
  sidebarClass: string
  showDevModal: boolean
  closePanels: () => void
  propTabs: { id: PropTabId; label: string; icon: IconName }[]
  propTab: PropTabId
  switchPropTab: (id: PropTabId) => void
  copyEditedCount: number
  copySlots: { id: string; role: string; content: string; imageSlot: string; edited: boolean }[]
  selectedId: string | null
  pickFromCopy: (id: string) => void
  revertSlot: (id: string) => void
  textToImage: (id: string) => void
  setSlotContent: (id: string, val: string) => void
  growSlot: (el: HTMLTextAreaElement) => void
  moveSlotFocus: (e: Event | KeyboardEvent, dir: number) => void
  pickableElements: { id: string; label: string }[]
  pickElement: (id: string) => void
  selectedIds: string[]
  selectedEl: any
  selectedText: any
  selectedShape: any
  elIcon: (e: any) => IconName
  elSummary: (e: any) => string
  transformOpen: boolean
  setNumProp: (key: string, e: Event) => void
  setFloatProp: (key: string, e: Event) => void
  setElProp: (key: string, val: any, coalesce?: boolean) => void
  shapeColorCss: (sh: any) => string
  isSvgSrc: (s: any) => boolean
  svgEditor: { id: string; src: string } | null
  setLineWidth: (e: Event) => void
  assetsOn: boolean
  assetsOpen: boolean
  assetHelp: boolean
  svgSizeHelp: boolean
  selectHelp: boolean
  assetCategories: { id: string; name: string }[]
  assetCategory: string
  assetBusy: boolean
  assetNote: string
  assetTotal: number
  assetGroups: AssetGroup[]
  assetCatName: (id: string) => string
  loadAssets: () => Promise<void>
  onImageUpload: (e: Event) => Promise<void>
  pickAsset: (url: string) => void
  imageUrlInput: string
  applyImageUrl: () => void
  saveUrlToAssets: () => Promise<void>
  fitImageToCanvas: () => void
  textColors: string[]
  elementFontGroups: ReturnType<typeof buildFontGroups>
  BASE_FONTS_STACK: string
  selectedGroup: string | null
  shrinkToPicked: () => void
  groupIntent: string
  groupCopied: boolean
  copyGroupPrompt: () => Promise<void>
  groupPasteOpen: boolean
  groupPasteText: string
  groupPaste: { ok: boolean; errors?: string[]; lines?: string[]; more?: number; tokenLines?: string[]; data?: any } | null
  validateGroupPaste: () => void
  applyGroupPaste: () => void
  copyGroupRepair: () => Promise<void>
  duplicateSelected: () => void
  deleteSelected: () => void
  activeTemplate: Template | null
  displayTemplate: ResolvedTemplate | null
  hasRandom: boolean
  seed: string | number
  randomizeSeed: () => void
  authorPresetCount: number
  allPalettes: PalettePreset[]
  isActivePreset: (p: PalettePreset) => boolean
  applyPreset: (p: PalettePreset) => void
  paletteTitle: (p: PalettePreset) => string
  currentUserPalettes: PalettePreset[]
  deletePalette: (i: number) => Promise<void>
  savePaletteAs: () => void
  savedPaletteView: { name: string; rows: { label: string; hex: string }[] } | null
  paletteCopied: boolean
  copySavedPalette: () => Promise<void>
  showPaletteDiff: boolean
  nearestPalette: { name: string; diff: number; total: number; outside: number; outsideTouched: number } | null
  colorTokenKeys: string[]
  getTokenVal: (path: string) => any
  setToken: (path: string, val: any) => void
  isTokenEdited: (path: string) => boolean
  revertToken: (path: string) => void
  isCustomColor: (kKey: string, def: { options?: string[] }) => boolean
  pickFromScreen: (path: string) => Promise<void>
  eyeDropperOk: boolean
  cloneIntent: string
  cloneCopied: boolean
  cloneSrcFolded: number
  cloneWarn: string
  copyClonePrompt: () => Promise<void>
  saveAsMyTemplate: () => Promise<void>
  showBatchModal: boolean
  showExportModal: boolean
  setPropScrollRef: (el: any) => void
}

/**
 * 面板本地动作（最近色/字体记录、阴影写入等）：由 PropertiesPanel 在 setup 里建一次、
 * 身份稳定地打包下传给子组件。切忌在模板里写内联箭头回调下传——每帧新身份会击穿
 * 子组件的 props 跳过（见文件头收窄纪律）。
 */
export interface PropertiesPanelActions {
  /** 记录最近使用颜色（实际应用时才调，预览不记） */
  noteColor: (c: string) => void
  /** 色板/最近行点选元素颜色：应用 + 记录 */
  applyElColor: (key: 'color' | 'fill', c: string) => void
  /** 色板/最近行点选 token 颜色：应用 + 记录 */
  applyTokenColor: (path: string, c: string) => void
  /** 元素字体下拉选择：应用 + 记录最近字体 */
  applyElementFont: (stack: string) => void
  /** token 字体下拉选择：应用 + 记录最近字体 */
  applyTokenFont: (path: string, stack: string) => void
  /** 自定义取色 input（高频预览，不记录）：元素 color/fill */
  customElColorInput: (key: 'color' | 'fill', c: string) => void
  /** 自定义取色 input（高频预览，不记录）：token 颜色 */
  customTokenColorInput: (path: string, c: string) => void
  /** 屏幕取色并刷新最近色行 */
  pickScreen: (path: string) => Promise<void>
  /** 还原单个 token 到模板原值 */
  revertToken: (path: string) => void
  /** 阴影开关 */
  toggleShadow: (on: boolean) => void
  /** 阴影偏移/模糊滑杆与数字框 */
  setShadowNum: (key: 'offsetX' | 'offsetY' | 'blur', e: Event) => void
  /** 阴影取色 input（预览）/ change（记录）/ 不透明度滑杆 / 最近行点选 */
  onShadowColorInput: (e: Event) => void
  onShadowColorChange: () => void
  setShadowAlpha: (e: Event) => void
  applyShadowColor: (c: string) => void
}
