// src/composables/useDeveloperManage.ts
// DeveloperModal「模板管理」tab 的状态与逻辑（自 DeveloperModal.vue 纯搬移，行为不变）：
// 全量列表加载、分组折叠、搜索/只看已隐藏/排序、行距、多选导出路径。
// 实例由 DeveloperModal 父级持有，切 tab 筛选/折叠/多选不丢。
import { ref, computed, reactive, type Ref, type ComputedRef } from 'vue'
import type { Template, TemplateCategory } from '../types/types'
import { downloadTextFile } from '../utils/templateIO'
import { flashToast } from '../utils/flashToast'
import { copyText } from '../utils/clipboard'
import { getTemplateSourcePath, loadAllTemplates, CATEGORY_REGISTRY } from '../core'

export interface DeveloperManageApi {
  manageTemplates: Ref<Template[] | null>
  manageLoading: Ref<boolean>
  isHidden: (id: string) => boolean
  rowGap: Ref<number>
  collapsed: Record<string, boolean>
  toggleGroup: (name: string) => void
  allCollapsed: ComputedRef<boolean>
  toggleAllGroups: () => void
  manageFilter: Ref<string>
  showHiddenOnly: Ref<boolean>
  sortMode: Ref<'default' | 'category' | 'name'>
  filteredGroups: ComputedRef<{ name: string; items: Template[] }[]>
  filteredCount: ComputedRef<number>
  selected: Set<string>
  selectedCount: ComputedRef<number>
  toggleSelect: (id: string) => void
  clearSelection: () => void
  exportSelectedPaths: () => void
  loadManage: () => Promise<void>
}

export function useDeveloperManage(deps: {
  hiddenIds: () => string[]
}): DeveloperManageApi {
  // ===== 模板管理：全量内置模板 + 隐藏开关 =====
  const manageTemplates = ref<Template[] | null>(null)
  const manageLoading = ref(false)
  const isHidden = (id: string) => deps.hiddenIds().includes(id)
  const manageGroups = computed(() => {
    const byCat = new Map<string, Template[]>()
    for (const t of manageTemplates.value || []) {
      if (!byCat.has(t.category)) byCat.set(t.category, [])
      byCat.get(t.category)!.push(t)
    }
    return [...byCat.entries()].map(([cat, items]) => ({ name: CATEGORY_REGISTRY[cat as TemplateCategory]?.name || cat, items }))
  })
  // 模板列表展示控制：行距（距离）+ 分组展开/收起
  const rowGap = ref(4)
  const collapsed = reactive<Record<string, boolean>>({})
  const toggleGroup = (name: string) => { collapsed[name] = !collapsed[name] }
  const allCollapsed = computed(() => manageGroups.value.length > 0 && manageGroups.value.every(g => collapsed[g.name]))
  const toggleAllGroups = () => {
    const next = !allCollapsed.value
    for (const g of manageGroups.value) collapsed[g.name] = next
  }
  // 搜索 + 只看已隐藏 筛选
  const manageFilter = ref('')
  const showHiddenOnly = ref(false)
  const sortMode = ref<'default' | 'category' | 'name'>('default')
  const filteredGroups = computed(() => {
    const q = manageFilter.value.trim().toLowerCase()
    const hiddenOnly = showHiddenOnly.value
    const mode = sortMode.value
    let groups = manageGroups.value
      .map(g => {
        let items = g.items
        if (hiddenOnly) items = items.filter(t => isHidden(t.id))
        if (q) items = items.filter(t => t.name.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
        if (mode === 'category' || mode === 'name') items = [...items].sort((a, b) => a.name.localeCompare(b.name, 'zh'))
        return { ...g, items }
      })
      .filter(g => g.items.length > 0)
    if (mode === 'category') groups = [...groups].sort((a, b) => a.name.localeCompare(b.name, 'zh'))
    return groups
  })
  const filteredCount = computed(() => filteredGroups.value.reduce((n, g) => n + g.items.length, 0))
  // 多选：导出选中模板的 .ts 源码路径
  const selected = reactive(new Set<string>())
  const selectedCount = computed(() => selected.size)
  const toggleSelect = (id: string) => { if (selected.has(id)) selected.delete(id); else selected.add(id) }
  const clearSelection = () => { selected.clear() }
  function exportSelectedPaths() {
    const lines = [...selected].map(id => getTemplateSourcePath(id)).filter((p): p is string => !!p)
    if (!lines.length) { flashToast('选中模板没有可用的源文件路径', 2600, 'alert-triangle'); return }
    const content = lines.join('\n')
    downloadTextFile('selected-template-paths.txt', content)
    void copyText(content, { quiet: true })
    flashToast(`已导出 ${lines.length} 个模板的 .ts 源码路径（已下载并复制到剪贴板）`)
    clearSelection()
  }
  async function loadManage() {
    if (manageTemplates.value !== null || manageLoading.value) return
    manageLoading.value = true
    try { manageTemplates.value = await loadAllTemplates() }
    catch {
      // B3：加载失败要出声且不抛未捕获 rejection；manageTemplates 保持 null，再进本 tab 会重试
      flashToast('模板列表加载失败，请切走再切回本页重试', 3200, 'alert-triangle')
    } finally { manageLoading.value = false }
  }

  return { manageTemplates, manageLoading, isHidden, rowGap, collapsed, toggleGroup, allCollapsed, toggleAllGroups, manageFilter, showHiddenOnly, sortMode, filteredGroups, filteredCount, selected, selectedCount, toggleSelect, clearSelection, exportSelectedPaths, loadManage }
}
