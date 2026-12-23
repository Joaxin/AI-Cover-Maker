// src/composables/useLibraryChrome.ts
// 侧栏外壳：显示设置（缩略图/侧栏宽度/网格，全部落在 prefs 单一存储键上）与
// 分类树展开状态（大类手风琴、当前模板分类定位）。自 App.vue 纯搬移，行为不变；
// watcher（切模板定位分类）与 onMounted（进入时展开）注册顺序与原 App 一致。
import { ref, computed, nextTick, watch, onMounted, type Ref } from 'vue'
import { savePrefs } from '../utils/prefs'
import type { Prefs, TileSize, SidebarSize, PrefFlag, GridStep, GridStyle } from '../utils/prefs'
import type { getCategories, getCategoryGroups } from '../core'
import type { Template } from '@/types/types'

export function useLibraryChrome(deps: {
  prefs: Prefs
  categories: ReturnType<typeof getCategories>
  categoryGroups: ReturnType<typeof getCategoryGroups>
  currentTemplate: Ref<Template | null>
  draftTemplate: Ref<Template | null>
  animationsStopped: Ref<boolean>
}) {
  const { prefs, categories, categoryGroups, currentTemplate, draftTemplate, animationsStopped } = deps
  const expandedGroups = ref(new Set<string>(categoryGroups.map(g => g.id)))
  const expandedCategories = ref(new Set<string>())
// ===== 显示设置：全部落在 prefs 单一存储键上 =====
const tileSizes: { id: TileSize; label: string }[] = [
  { id: 'sm', label: '小' }, { id: 'md', label: '中' }, { id: 'lg', label: '大' }
]
const sidebarSizes: { id: SidebarSize; label: string }[] = [
  { id: 'sm', label: '窄' }, { id: 'md', label: '中' }, { id: 'lg', label: '宽' }
]
const TILE_COLS: Record<TileSize, number> = { sm: 4, md: 3, lg: 2 }
const TILE_CLASS: Record<TileSize, string> = { sm: 'grid-cols-4', md: 'grid-cols-3', lg: 'grid-cols-2' }
// 三档宽度对应的 Tailwind 类必须原样出现在源码里，JIT 才会生成
const SIDEBAR_CLASS: Record<SidebarSize, string> = { sm: 'w-64', md: 'w-80', lg: 'w-96' }
const SIDEBAR_PX: Record<SidebarSize, number> = { sm: 256, md: 320, lg: 384 }
const GRID_STEPS: { id: GridStep; label: string }[] = [
  { id: 0, label: '跟随' }, { id: 10, label: '10' }, { id: 20, label: '20' },
  { id: 50, label: '50' }, { id: 100, label: '100' }
]
const GRID_STYLES: { id: GridStyle; label: string }[] = [
  { id: 'line', label: '细线' }, { id: 'dot', label: '点阵' }
]

const showDisplayMenu = ref(false)
const tileCols = computed(() => TILE_COLS[prefs.tile])
const tileColsClass = computed(() => TILE_CLASS[prefs.tile])
const sidebarClass = computed(() => SIDEBAR_CLASS[prefs.sidebar])
const sidebarPx = computed(() => SIDEBAR_PX[prefs.sidebar])

function setTileSize(s: TileSize) { prefs.tile = s; savePrefs({ tile: s }) }
function setSidebarSize(s: SidebarSize) { prefs.sidebar = s; savePrefs({ sidebar: s }) }
function setGridStep(s: GridStep) { prefs.gridStep = s; savePrefs({ gridStep: s }) }
function setGridStyle(s: GridStyle) { prefs.gridStyle = s; savePrefs({ gridStyle: s }) }
function toggleTemplateHidden(id: string) {
  const cur = prefs.hiddenTemplates
  prefs.hiddenTemplates = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]
  savePrefs({ hiddenTemplates: prefs.hiddenTemplates })
}
function unhideAllTemplates() {
  prefs.hiddenTemplates = []
  savePrefs({ hiddenTemplates: [] })
}
function hideAllTemplates(ids: string[]) {
  prefs.hiddenTemplates = [...new Set(ids)]
  savePrefs({ hiddenTemplates: prefs.hiddenTemplates })
}
function togglePref(k: PrefFlag) {
  prefs[k] = !prefs[k]
  savePrefs({ [k]: prefs[k] } as Partial<Prefs>)
  if (k === 'animPaused') animationsStopped.value = prefs.animPaused
  if (k === 'expandAll') applyExpandAll()
  if (k === 'groupAccordion') applyGroupAccordion()
}
function applyExpandAll() {
  if (prefs.expandAll) categories.forEach(cat => expandedCategories.value.add(cat.id))
  else expandedCategories.value.clear()
}
onMounted(() => { applyExpandAll(); applyGroupAccordion() })

function toggleAnimations() {
  animationsStopped.value = !animationsStopped.value
  prefs.animPaused = animationsStopped.value
  savePrefs({ animPaused: animationsStopped.value })
}
const libraryScrollRef = ref<HTMLElement | null>(null)
const activeCategory = computed(() => (draftTemplate.value || currentTemplate.value)?.category || '')
const groupOfCategory = (cat: string) => categoryGroups.find(g => g.categories.some(c => c.id === cat))?.id || ''
/** 大类展开的唯一入口：手风琴开启时只留目标大类，否则叠加 */
function openGroup(id: string) {
  if (prefs.groupAccordion) expandedGroups.value = new Set(id ? [id] : [])
  else if (id) expandedGroups.value.add(id)
}
function applyGroupAccordion() {
  if (prefs.groupAccordion) {
    const id = groupOfCategory(activeCategory.value) || categoryGroups[0]?.id || ''
    expandedGroups.value = new Set(id ? [id] : [])
  } else expandedGroups.value = new Set(categoryGroups.map(g => g.id))
}
function revealCategory(cat: string) {
  if (!cat) return
  const gid = groupOfCategory(cat)
  if (gid) openGroup(gid)
  expandedCategories.value.add(cat)
  nextTick(() => libraryScrollRef.value?.querySelector(`[data-cat="${cat}"]`)?.scrollIntoView({ block: 'nearest' }))
}
watch(() => currentTemplate.value?.id, () => revealCategory(activeCategory.value))
  return {
    expandedGroups, expandedCategories, libraryScrollRef, activeCategory,
    tileSizes, sidebarSizes, GRID_STEPS, GRID_STYLES, showDisplayMenu,
    tileCols, tileColsClass, sidebarClass, sidebarPx,
    setTileSize, setSidebarSize, setGridStep, setGridStyle,
    toggleTemplateHidden, unhideAllTemplates, hideAllTemplates,
    togglePref, toggleAnimations, openGroup,
  }
}
