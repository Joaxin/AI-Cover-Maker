// src/composables/useTemplateLibrary.ts
// 模板库：分类/过滤双视图、全文搜索（名称/标签/文案）、后台 idle 分片补齐与插队、
// 收藏置顶、过滤视图滚动懒渲染。自 App.vue 纯搬移，行为不变；
// 五个 watcher（搜索/过滤/视图插队 + 懒渲染重置）注册顺序与原 App 一致。
// 首屏加载仍在 App onMounted：经 enqueueBackgroundTemplates/backgroundTemplatesDone/
// invalidateSearchIndex 与这里的后台加载器和搜索索引衔接。
import { ref, computed, nextTick, watch, type Ref } from 'vue'
import { loadTemplatesByCategory, CATEGORY_REGISTRY } from '../core'
import { createBackgroundLoader } from '../core/templateLoader'
import { savePrefs } from '../utils/prefs'
import type { Prefs } from '../utils/prefs'
import type { getCategories, getCategoryGroups } from '../core'
import type { Template, TemplateCategory } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

export function useTemplateLibrary(deps: {
  prefs: Prefs
  categories: ReturnType<typeof getCategories>
  categoryGroups: ReturnType<typeof getCategoryGroups>
  templateCache: Ref<Record<string, Template[]>>
  expandedCategories: Ref<Set<string>>
  expandedGroups: Ref<Set<string>>
  openGroup: (id: string) => void
  toastMine: NotifyFn
}) {
  const { prefs, categories, categoryGroups, templateCache, expandedCategories, expandedGroups, openGroup, toastMine } = deps
const libraryView = ref<'grouped' | 'filter'>('grouped')
const filterCategory = ref<string>('all')
const filteredTemplates = computed<Template[]>(() =>
  filterCategory.value === 'all'
    ? categories.flatMap(cat => getTemplatesByCategory(cat.id))
    : getTemplatesByCategory(filterCategory.value as TemplateCategory))

// ===== 模板库搜索：317 张靠左翻找不到，而文案本身写得最有辨识度，所以连正文一起搜 =====
const searchQuery = ref('')
const searchInputRef = ref<HTMLInputElement | null>(null)
const searchActive = computed(() => !!searchQuery.value.trim())
const SEARCH_LIMIT = 60
type SearchEntry = { tpl: Template; head: string; copy: string[]; all: string }
// 模板源码是静态的，索引一次建好常驻；隐藏状态在查询时过滤，避免索引跟着 prefs 失效
let searchIndex: SearchEntry[] | null = null
function buildSearchIndex(): SearchEntry[] {
  if (searchIndex) return searchIndex
  searchIndex = categories.flatMap(cat =>
    (templateCache.value[cat.id] || []).map(tpl => {
      const copy = (tpl.elements as any[])
        .filter(e => e.type === 'text')
        .map(e => String(e.content ?? '').replace(/\s+/g, ' ').trim())
        .filter(Boolean)
      const head = `${tpl.name} ${tpl.id} ${(tpl.tags || []).join(' ')} ${cat.name}`.toLowerCase()
      return { tpl, head, copy, all: `${head} ${copy.join(' ').toLowerCase()}` }
    }))
  return searchIndex
}
function snippetOf(line: string, needle: string): string {
  const at = line.toLowerCase().indexOf(needle)
  if (at < 0) return line.slice(0, 28)
  const from = Math.max(0, at - 10)
  return `${from ? '…' : ''}${line.slice(from, from + 30)}${from + 30 < line.length ? '…' : ''}`
}
const searchResults = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return []
  const tokens = q.split(/\s+/).filter(Boolean)
  const hidden = new Set(prefs.hiddenTemplates)
  const hits: { tpl: Template; snippet: string; score: number }[] = []
  for (const entry of buildSearchIndex()) {
    if (hidden.has(entry.tpl.id)) continue
    if (!tokens.every(t => entry.all.includes(t))) continue
    // 名称/标签/分类命中排前面；只靠正文命中的给出命中片段，让用户知道为什么搜到了它
    if (tokens.every(t => entry.head.includes(t))) {
      hits.push({ tpl: entry.tpl, snippet: CATEGORY_REGISTRY[entry.tpl.category]?.name || entry.tpl.category, score: 0 })
    } else {
      const line = entry.copy.find(c => c.toLowerCase().includes(tokens[tokens.length - 1])) || entry.copy[0] || ''
      hits.push({ tpl: entry.tpl, snippet: `「${snippetOf(line, tokens[tokens.length - 1])}」`, score: 1 })
    }
  }
  hits.sort((a, b) => a.score - b.score)
  return hits.slice(0, SEARCH_LIMIT).map(h => ({ tpl: h.tpl, snippet: h.snippet }))
})

// ===== 模板后台补齐：idle 分片 + 并发上限 4，用户切分类/搜索插队 =====
// 首帧只等第一分类（见 onMounted），其余 33 分类不再 Promise.all 全量抢首交互资源；
// 每到一个分类就作废搜索索引随到随显，全部补齐后再作废一次（与旧逻辑同口径）。
const bgTemplateLoader = createBackgroundLoader<Template[]>(
  (key) => loadTemplatesByCategory(key as TemplateCategory),
  (key, list) => { templateCache.value[key] = list; searchIndex = null },
  // batchMs：后台分类到达攒 300ms 合并通知，左栏一帧只重渲染一次（插队/搜索立即 flush）
  { concurrency: 4, batchMs: 300 },
)
function prioritizeCategory(cat: string) {
  if (!templateCache.value[cat]) bgTemplateLoader.prioritize(cat)
}
function prioritizeCategories(cats: string[]) {
  bgTemplateLoader.prioritizeMany(cats.filter((c) => !templateCache.value[c]))
}
// 搜索要全量结果：开始输入就转紧急补齐（仍限并发），别让用户对着残缺结果等 idle
watch(searchQuery, (q) => { if (q.trim()) bgTemplateLoader.prioritizeAll() })
watch(filterCategory, (cat) => {
  if (cat !== 'all') prioritizeCategory(cat)
  else if (libraryView.value === 'filter') bgTemplateLoader.prioritizeAll()
})
watch(libraryView, (v) => {
  if (v !== 'filter') return
  if (filterCategory.value === 'all') bgTemplateLoader.prioritizeAll()
  else prioritizeCategory(filterCategory.value)
})

// ===== 收藏：常用风格置顶（存 prefs，跨刷新） =====
const starSectionOpen = ref(true)
function isStarred(id: string) { return prefs.stars.includes(id) }
function toggleStar(id: string) {
  const on = isStarred(id)
  prefs.stars = on ? prefs.stars.filter(x => x !== id) : [...prefs.stars, id]
  savePrefs({ stars: prefs.stars })
  toastMine(on ? '已取消收藏' : '已收藏，置顶在侧栏「收藏」', { icon: 'star', filled: !on })
}
// 按收藏先后排序，且尊重「隐藏模板」设置
const starTemplates = computed<Template[]>(() => {
  if (!prefs.stars.length) return []
  const all = categories.flatMap(cat => getTemplatesByCategory(cat.id))
  const byId = new Map(all.map(t => [t.id, t]))
  return prefs.stars.map(id => byId.get(id)).filter((t): t is Template => !!t)
})

// ===== 过滤视图懒渲染：滚动增量加载 =====
const FILTER_PAGE = 40
const visibleCount = ref(FILTER_PAGE)
const pagedTemplates = computed(() => filteredTemplates.value.slice(0, visibleCount.value))
const filterScrollRef = ref<HTMLElement | null>(null)
const filterSentinelRef = ref<HTMLElement | null>(null)
function fillFilterViewport() {
  const sc = filterScrollRef.value, sn = filterSentinelRef.value
  if (!sc || !sn || visibleCount.value >= filteredTemplates.value.length) return
  if (sn.getBoundingClientRect().top < sc.getBoundingClientRect().bottom + 200) {
    visibleCount.value += FILTER_PAGE
    nextTick(fillFilterViewport)
  }
}
function setupFilterLazy() { visibleCount.value = FILTER_PAGE; nextTick(fillFilterViewport) }
function onFilterScroll(e: Event) {
  const el = e.target as HTMLElement
  if (el.scrollHeight - el.scrollTop - el.clientHeight < 300 && visibleCount.value < filteredTemplates.value.length) {
    visibleCount.value += FILTER_PAGE
    nextTick(fillFilterViewport)
  }
}
watch(libraryView, v => { if (v === 'filter') setupFilterLazy() })
watch(filterCategory, () => { if (libraryView.value === 'filter') setupFilterLazy() })
function getTemplatesByCategory(catId: TemplateCategory) {
  const list = templateCache.value[catId] || []
  return prefs.hiddenTemplates.length ? list.filter(t => !prefs.hiddenTemplates.includes(t.id)) : list
}
function toggleCategory(id: string) {
  if (expandedCategories.value.has(id)) expandedCategories.value.delete(id)
  else { expandedCategories.value.add(id); prioritizeCategory(id) } // 用户正要看它，插队加载
}
function toggleGroup(id: string) {
  if (expandedGroups.value.has(id)) expandedGroups.value.delete(id)
  else {
    openGroup(id)
    const group = categoryGroups.find((g) => g.id === id)
    if (group) prioritizeCategories(group.categories.map((c) => c.id))
  }
}
  return {
    libraryView, filterCategory, filteredTemplates,
    searchQuery, searchInputRef, searchActive, SEARCH_LIMIT, searchResults,
    starSectionOpen, isStarred, toggleStar, starTemplates,
    visibleCount, pagedTemplates, filterScrollRef, filterSentinelRef, onFilterScroll,
    getTemplatesByCategory, toggleCategory, toggleGroup,
    enqueueBackgroundTemplates: (keys: string[]) => bgTemplateLoader.enqueue(keys),
    backgroundTemplatesDone: bgTemplateLoader.done,
    invalidateSearchIndex: () => { searchIndex = null },
  }
}
