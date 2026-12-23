<!-- src/components/panels/LibraryPanel.vue -->
<!-- 左侧模板库栏：自 App.vue 纯搬移（模板逐字，仅绑定改走 ctx 前缀、模板 ref 改函数 ref）。
     状态与动作全部由 App 经 ctx 注入（见 panelCtx.ts），本组件不持有业务状态；
     根节点仍是 aside.panel-left，DOM 层级与原 App 一致（style.css 的 .app-shell > .panel-left 不受影响）。 -->
<template>
<!-- 左侧：模板库 -->
<aside :ref="ctx.setLibraryRef" v-show="!ctx.focusMode" :class="ctx.sidebarClass" class="panel-left shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col overflow-hidden">
  <div class="relative p-4 pb-2 flex items-center gap-2">
    <h2 class="font-semibold text-lg flex-1 min-w-0 flex items-center gap-2">
      <BrandMark :size="28" class="shrink-0" />
      <span class="truncate">封面工厂</span>
    </h2>
    <button class="panel-close-btn" @click="ctx.closePanels" title="关闭模板库"><Icon name="x" :size="16" /></button>
    <button @click="ctx.showDisplayMenu = !ctx.showDisplayMenu"
            class="shrink-0 w-7 h-7 grid place-items-center rounded border text-sm transition-colors duration-150"
            :class="ctx.showDisplayMenu ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'"
            title="显示设置"><Icon name="layout-grid" :size="16" /></button>
    <div v-if="ctx.showDisplayMenu" class="absolute right-4 top-full z-30 w-64 bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-2xl space-y-3">
      <div>
        <div class="text-[11px] text-gray-500 font-semibold mb-1.5">模板库</div>
        <div class="space-y-2">
          <div>
            <div class="text-xs text-gray-300 mb-1">缩略图大小</div>
            <div class="flex gap-1 bg-gray-900 rounded p-1">
              <button v-for="s in ctx.tileSizes" :key="s.id" @click="ctx.setTileSize(s.id)"
                      class="flex-1 py-1 rounded text-xs transition-colors duration-150"
                      :class="ctx.prefs.tile === s.id ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-gray-400 hover:text-gray-200'">{{ s.label }}</button>
            </div>
          </div>
          <div>
            <div class="text-xs text-gray-300 mb-1">侧栏宽度</div>
            <div class="flex gap-1 bg-gray-900 rounded p-1">
              <button v-for="s in ctx.sidebarSizes" :key="s.id" @click="ctx.setSidebarSize(s.id)"
                      class="flex-1 py-1 rounded text-xs transition-colors duration-150"
                      :class="ctx.prefs.sidebar === s.id ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-gray-400 hover:text-gray-200'">{{ s.label }}</button>
            </div>
          </div>
          <button @click="ctx.togglePref('expandAll')"
                  class="flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer">
            <span class="w-3.5 h-3.5 shrink-0 grid place-items-center rounded border text-[11px]"
                  :class="ctx.prefs.expandAll ? 'bg-amber-500 border-amber-500 text-gray-950' : 'border-gray-600 text-transparent'"><Icon name="check" :size="14" /></span>
            进入时展开全部分类
          </button>
          <button @click="ctx.togglePref('groupAccordion')"
                  class="flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer"
                  title="一次只展开一个大类">
            <span class="w-3.5 h-3.5 shrink-0 grid place-items-center rounded border text-[11px]"
                  :class="ctx.prefs.groupAccordion ? 'bg-amber-500 border-amber-500 text-gray-950' : 'border-gray-600 text-transparent'"><Icon name="check" :size="14" /></span>
            打开大类时折叠其他大类
          </button>
        </div>
      </div>
      <div class="border-t border-gray-700 pt-2">
        <div class="text-[11px] text-gray-500 font-semibold mb-1.5">画布</div>
        <div class="space-y-2">
          <button @click="ctx.togglePref('rulers')"
                  class="flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer"
                  title="标尺 (R)：往画布里拖可拉出参考线">
            <span class="w-3.5 h-3.5 shrink-0 grid place-items-center rounded border text-[11px]"
                  :class="ctx.prefs.rulers ? 'bg-amber-500 border-amber-500 text-gray-950' : 'border-gray-600 text-transparent'"><Icon name="check" :size="14" /></span>
            标尺 (R)
          </button>
          <button @click="ctx.togglePref('grid')"
                  class="flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer"
                  title="辅助网格，不进导出">
            <span class="w-3.5 h-3.5 shrink-0 grid place-items-center rounded border text-[11px]"
                  :class="ctx.prefs.grid ? 'bg-amber-500 border-amber-500 text-gray-950' : 'border-gray-600 text-transparent'"><Icon name="check" :size="14" /></span>
            显示网格
          </button>
          <template v-if="ctx.prefs.grid">
            <div>
              <div class="text-xs text-gray-300 mb-1">网格间距 <span class="text-gray-500">（导出像素）</span></div>
              <div class="flex gap-1 bg-gray-900 rounded p-1">
                <button v-for="s in ctx.GRID_STEPS" :key="s.id" @click="ctx.setGridStep(s.id)"
                        class="flex-1 py-1 rounded text-xs transition-colors duration-150"
                        :class="ctx.prefs.gridStep === s.id ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-gray-400 hover:text-gray-200'"
                        :title="s.id === 0 ? '跟随标尺主刻度：缩放时疏密自动' : s.id + ' 导出像素'">{{ s.label }}</button>
              </div>
            </div>
            <div>
              <div class="text-xs text-gray-300 mb-1">网格样式</div>
              <div class="flex gap-1 bg-gray-900 rounded p-1">
                <button v-for="s in ctx.GRID_STYLES" :key="s.id" @click="ctx.setGridStyle(s.id)"
                        class="flex-1 py-1 rounded text-xs transition-colors duration-150"
                        :class="ctx.prefs.gridStyle === s.id ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-gray-400 hover:text-gray-200'">{{ s.label }}</button>
              </div>
            </div>
          </template>
          <button @click="ctx.togglePref('guides')"
                  class="flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer"
                  title="常驻显示画布中心线">
            <span class="w-3.5 h-3.5 shrink-0 grid place-items-center rounded border text-[11px]"
                  :class="ctx.prefs.guides ? 'bg-amber-500 border-amber-500 text-gray-950' : 'border-gray-600 text-transparent'"><Icon name="check" :size="14" /></span>
            画布中线常显
          </button>
          <button @click="ctx.togglePref('animPaused')"
                  class="flex items-center gap-2 text-xs text-gray-300 hover:text-white transition-colors cursor-pointer">
            <span class="w-3.5 h-3.5 shrink-0 grid place-items-center rounded border text-[11px]"
                  :class="ctx.prefs.animPaused ? 'bg-amber-500 border-amber-500 text-gray-950' : 'border-gray-600 text-transparent'"><Icon name="check" :size="14" /></span>
            打开时暂停动效
          </button>
          <div v-if="ctx.currentGuides.length" class="flex items-center gap-2 text-xs text-gray-400">
            <span class="flex-1">参考线 {{ ctx.currentGuides.length }} 条</span>
            <button @click="ctx.clearGuides" class="px-2 py-0.5 rounded border border-gray-600 text-gray-300 hover:bg-gray-700 transition-colors cursor-pointer">清除</button>
          </div>
        </div>
      </div>
      <div class="text-[11px] text-gray-500 leading-relaxed">侧栏 {{ ctx.sidebarPx }}px · 缩略图 {{ ctx.tileCols }} 列，设置会记住。网格与参考线不进导出。</div>
    </div>
  </div>
  <div v-if="ctx.showDisplayMenu" class="fixed inset-0 z-20" @click="ctx.showDisplayMenu = false"></div>
  <div class="px-4 pb-3 flex items-center gap-2 border-b border-gray-800">
    <div class="flex bg-gray-800 rounded-lg p-0.5 text-xs shrink-0">
      <button @click="ctx.libraryView = 'grouped'"
              class="px-2 py-1 rounded-md transition-colors cursor-pointer"
              :class="ctx.libraryView === 'grouped' ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-gray-400 hover:text-gray-200'">分类视图</button>
      <button @click="ctx.libraryView = 'filter'"
              class="px-2 py-1 rounded-md transition-colors cursor-pointer"
              :class="ctx.libraryView === 'filter' ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-gray-400 hover:text-gray-200'">过滤视图</button>
    </div>
    <select v-if="ctx.libraryView === 'filter'" v-model="ctx.filterCategory"
            class="input flex-1 min-w-0 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 cursor-pointer">
      <option value="all">全部分类</option>
      <optgroup v-for="group in ctx.categoryGroups" :key="group.id" :label="group.name">
        <option v-for="cat in group.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
      </optgroup>
    </select>
  </div>
  <!-- 搜索：命中 name / 标签 / 分类 / 元素 id / 封面文案（317 张模板靠翻找不到，从文案搜最直接） -->
  <div class="px-4 pb-3">
    <div class="relative">
      <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none flex"><Icon name="search" :size="14" /></span>
      <input v-model="searchInput" type="search" :ref="ctx.setSearchInputRef"
             placeholder="搜模板：名称 / 标签 / 封面文案…" title="按 / 直达搜索，Esc 清空退出"
             @keydown.escape="clearSearch(); ($event.target as HTMLInputElement).blur()"
             class="input w-full bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-7 py-1.5 text-xs text-gray-200 placeholder:text-gray-500 focus:border-amber-500" />
      <button v-if="searchInput" @click="clearSearch" title="清空搜索"
              class="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 grid place-items-center rounded text-[11px] text-gray-500 hover:text-white hover:bg-gray-700 cursor-pointer"><Icon name="x" :size="14" /></button>
    </div>
  </div>
  <!-- 搜索结果：与两个浏览视图互斥，输入非空即接管列表区 -->
  <div v-if="ctx.searchActive" class="nice-scroll flex-1 overflow-y-auto p-4 space-y-3">
    <div class="text-[11px] text-gray-500">
      命中 {{ ctx.searchResults.length }} 个模板<span v-if="ctx.searchResults.length >= ctx.SEARCH_LIMIT">（仅显示前 {{ ctx.SEARCH_LIMIT }} 个，再细化关键词）</span>
    </div>
    <div v-if="!ctx.searchResults.length" class="empty-state">
      <span class="empty-icon"><Icon name="search" :size="18" /></span>
      <span>没搜到「{{ ctx.searchQuery.trim() }}」<br />试试文案里的词，如「罐头」「掀底价」「只此青绿」</span>
      <button @click="clearSearch" class="btn btn-secondary btn-sm">清空搜索</button>
    </div>
    <div class="thumb-grid grid gap-2" :class="ctx.tileColsClass">
      <LibraryTile v-for="hit in ctx.searchResults" :key="hit.tpl.id" variant="search" :tpl="hit.tpl" :snippet="hit.snippet"
                   :thumb-for="ctx.thumbFor" :selected="isSelected(hit.tpl)" :starred="ctx.isStarred(hit.tpl.id)"
                   @pick="ctx.pickTemplate" @toggle-star="ctx.toggleStar" />
    </div>
  </div>
  <div :ref="ctx.setLibraryScrollRef" class="nice-scroll flex-1 overflow-y-auto p-4 space-y-4" v-else-if="ctx.libraryView === 'grouped'">
    <!-- 收藏：常用风格置顶，一次点中，不用每次重走分类树 -->
    <div v-if="ctx.starTemplates.length">
      <div class="sticky top-0 z-10 -mx-4 px-4 py-2 bg-gray-900 flex items-center gap-2 cursor-pointer select-none" @click="ctx.starSectionOpen = !ctx.starSectionOpen">
        <span class="text-[11px] text-gray-500 w-3 shrink-0"><Icon :name="ctx.starSectionOpen ? 'chevron-down' : 'chevron-right'" :size="14" /></span>
        <h2 class="text-[13px] font-semibold text-gray-200 flex-1 min-w-0 truncate"><Icon name="star" :size="16" filled class="text-amber-400" /> 收藏</h2>
        <span class="text-[11px] text-gray-500 shrink-0">{{ ctx.starTemplates.length }} 个</span>
      </div>
      <div v-if="ctx.starSectionOpen" class="mt-1 thumb-grid grid gap-1.5 pt-1" :class="ctx.tileColsClass">
        <LibraryTile v-for="t in ctx.starTemplates" :key="t.id" variant="grouped" star-mode="remove" :tpl="t"
                     :thumb-for="ctx.thumbFor" :selected="isSelected(t)"
                     @pick="ctx.pickTemplate" @toggle-star="ctx.toggleStar" />
      </div>
    </div>
    <!-- 我的模板：本地库（另存为的成品住这里，内置分类之上置顶） -->
    <div v-if="ctx.userTemplates.length">
      <div class="sticky top-0 z-10 -mx-4 px-4 py-2 bg-gray-900 flex items-center gap-2 select-none">
        <span class="text-[11px] text-gray-500 w-3 shrink-0 cursor-pointer" @click="ctx.userSectionOpen = !ctx.userSectionOpen"><Icon :name="ctx.userSectionOpen ? 'chevron-down' : 'chevron-right'" :size="14" /></span>
        <h2 class="text-[13px] font-semibold text-gray-200 flex-1 min-w-0 truncate cursor-pointer" @click="ctx.userSectionOpen = !ctx.userSectionOpen"><Icon name="bookmark" :size="16" class="text-amber-300" /> 我的模板</h2>
        <button @click.stop="ctx.importUserTplFileInput?.click()" title="从备份文件导入"
                class="text-[11px] text-gray-500 hover:text-gray-200 shrink-0 cursor-pointer">导入</button>
        <button @click.stop="ctx.exportAllUserTemplates()" title="把「我的模板」导出为一个备份文件"
                class="text-[11px] text-gray-500 hover:text-gray-200 shrink-0 cursor-pointer">全部导出</button>
        <input :ref="ctx.setImportUserTplFileInput" type="file" accept=".json,application/json" class="hidden" @change="ctx.onImportUserTplFile" />
        <span class="text-[11px] text-gray-500 shrink-0">{{ ctx.userTemplates.length }} 个</span>
      </div>
      <div v-if="ctx.userSectionOpen" class="mt-1 thumb-grid grid gap-1.5 pt-1" :class="ctx.tileColsClass">
        <LibraryTile v-for="t in ctx.userTemplates" :key="t.id" variant="user" :tpl="t"
                     :thumb-for="ctx.thumbFor" :selected="isSelected(t)"
                     @pick="ctx.pickTemplate" @remove="ctx.removeUserTemplate" @export-tpl="ctx.exportUserTemplateJson" />
      </div>
      <!-- 备份指引：localStorage 说没就没，出口就是「全部导出」+ 仓库 backups/ -->
      <details class="fold-note mt-1.5 px-1">
        <summary><Icon name="lightbulb" :size="14" /> 备份提醒：清浏览器数据会丢模板</summary>
        <p class="pt-1">定期点上方「全部导出」存一份备份文件，清浏览器数据也不丢。进阶：把备份放进仓库 <span class="text-gray-400">backups/user-templates/</span>，跑 <span class="text-gray-400">npm run 收模板备份 -- 文件.json</span> 校验后入库。</p>
      </details>
    </div>
    <!-- 空态引导：第一次不知道「存进去的模板会出现在哪」，这块就常驻提示（存过即消失） -->
    <div v-else class="text-[11px] text-gray-500 leading-relaxed px-1"><Icon name="save" :size="14" /> 调好画面后点右侧「另存为我的模板」，你的模板会出现在这里。</div>
    <div v-for="group in ctx.categoryGroups" :key="group.id">
      <div class="sticky top-0 z-10 -mx-4 px-4 py-2 bg-gray-900 flex items-center gap-2 cursor-pointer select-none" @click="ctx.toggleGroup(group.id)">
        <span class="text-[11px] text-gray-500 w-3 shrink-0"><Icon :name="ctx.expandedGroups.has(group.id) ? 'chevron-down' : 'chevron-right'" :size="14" /></span>
        <h2 class="text-[13px] font-semibold text-gray-200 flex-1 min-w-0 truncate">{{ group.name }}</h2>
        <span class="text-[11px] text-gray-500 shrink-0">{{ group.categories.length }} 个分类</span>
      </div>
      <div v-if="ctx.expandedGroups.has(group.id)" class="mt-1 space-y-1">
        <div v-for="cat in group.categories" :key="cat.id" :data-cat="cat.id" class="relative rounded-lg">
          <span v-if="cat.id === ctx.activeCategory" class="absolute left-0 top-2 bottom-2 w-0.5 rounded bg-amber-500"></span>
          <div @click="ctx.toggleCategory(cat.id)"
               class="flex items-center gap-2 pl-3 pr-2 h-9 rounded-lg cursor-pointer select-none transition-colors duration-150"
               :class="ctx.expandedCategories.has(cat.id) ? 'bg-gray-800/40' : 'hover:bg-gray-800/60'">
            <span class="text-[11px] text-gray-500 w-3 shrink-0"><Icon :name="ctx.expandedCategories.has(cat.id) ? 'chevron-down' : 'chevron-right'" :size="14" /></span>
            <h3 class="text-[13px] text-gray-200 flex-1 min-w-0 truncate">{{ cat.name }}</h3>
            <!-- 折叠态也露前 4 张线框图，缩进行内：thumbnail 是模板自带 data URI，不额外请求网络 -->
            <div v-if="!ctx.expandedCategories.has(cat.id)" class="flex gap-0.5 shrink-0">
              <LibraryTile v-for="t in ctx.getTemplatesByCategory(cat.id).slice(0, 4)" :key="t.id" variant="mini" :tpl="t"
                           :thumb-for="ctx.thumbFor" :selected="isSelected(t)" @pick="ctx.pickTemplate" />
            </div>
            <span class="text-[11px] text-gray-500 w-9 text-right shrink-0">{{ ctx.getTemplatesByCategory(cat.id).length }} 个</span>
          </div>
          <div v-if="ctx.expandedCategories.has(cat.id)" class="thumb-grid grid gap-1.5 pl-6 pb-2" :class="ctx.tileColsClass">
            <LibraryTile v-for="t in ctx.getTemplatesByCategory(cat.id)" :key="t.id" variant="grouped" :tpl="t"
                         :thumb-for="ctx.thumbFor" :selected="isSelected(t)" :starred="ctx.isStarred(t.id)"
                         @pick="ctx.pickTemplate" @toggle-star="ctx.toggleStar" />
          </div>
        </div>
      </div>
    </div>
  </div>
  <div :ref="ctx.setFilterScrollRef" class="nice-scroll flex-1 overflow-y-auto p-4" v-else @scroll="ctx.onFilterScroll">
    <div class="thumb-grid grid gap-2" :class="ctx.tileColsClass">
      <LibraryTile v-for="tpl in ctx.pagedTemplates" :key="tpl.id" variant="filter" :tpl="tpl"
                   :thumb-for="ctx.thumbFor" :selected="isSelected(tpl)" :starred="ctx.isStarred(tpl.id)"
                   @pick="ctx.pickTemplate" @toggle-star="ctx.toggleStar" />
    </div>
    <div v-if="ctx.visibleCount < ctx.filteredTemplates.length" :ref="ctx.setFilterSentinelRef"
         class="py-4 text-center text-xs text-gray-500">已显示 {{ ctx.visibleCount }} / {{ ctx.filteredTemplates.length }}，继续滚动加载…</div>
    <div v-if="ctx.filteredTemplates.length === 0" class="empty-state"><span class="empty-icon"><Icon name="folder" :size="18" /></span><span>该分类下暂无模板，换个分类看看</span></div>
  </div>
</aside>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import BrandMark from '../BrandMark.vue'
import Icon from '../Icon.vue'
import LibraryTile from './LibraryTile.vue'
import { debounce } from '../../utils/debounce'
import type { Prefs, TileSize, SidebarSize, PrefFlag, GridStep, GridStyle } from '../../utils/prefs'
import type { getCategoryGroups } from '../../core'
import type { Template, CanvasGuide } from '@/types/types'

/** App 注入的共享状态与动作（ref/computed 经 bindPanelCtx 解包，读写与原 App 内同义） */
export interface LibraryPanelCtx {
  focusMode: boolean
  sidebarClass: string
  closePanels: () => void
  showDisplayMenu: boolean
  tileSizes: { id: TileSize; label: string }[]
  prefs: Prefs
  setTileSize: (s: TileSize) => void
  sidebarSizes: { id: SidebarSize; label: string }[]
  setSidebarSize: (s: SidebarSize) => void
  togglePref: (k: PrefFlag) => void
  GRID_STEPS: { id: GridStep; label: string }[]
  setGridStep: (s: GridStep) => void
  GRID_STYLES: { id: GridStyle; label: string }[]
  setGridStyle: (s: GridStyle) => void
  currentGuides: CanvasGuide[]
  clearGuides: () => void
  sidebarPx: number
  tileCols: number
  tileColsClass: string
  libraryView: 'grouped' | 'filter'
  filterCategory: string
  categoryGroups: ReturnType<typeof getCategoryGroups>
  searchQuery: string
  searchActive: boolean
  searchResults: { tpl: Template; snippet: string }[]
  SEARCH_LIMIT: number
  currentTemplate: Template | null
  draftTemplate: Template | null
  pickTemplate: (tpl: Template) => Promise<void>
  thumbFor: (tpl: Template) => string
  toggleStar: (id: string) => void
  isStarred: (id: string) => boolean
  starTemplates: Template[]
  starSectionOpen: boolean
  userTemplates: Template[]
  userSectionOpen: boolean
  importUserTplFileInput: HTMLInputElement | null
  exportAllUserTemplates: () => void
  onImportUserTplFile: (e: Event) => void
  removeUserTemplate: (t: Template) => Promise<void>
  exportUserTemplateJson: (t: Template) => void
  expandedGroups: Set<string>
  toggleGroup: (id: string) => void
  activeCategory: string
  expandedCategories: Set<string>
  toggleCategory: (id: string) => void
  getTemplatesByCategory: (catId: Template['category']) => Template[]
  pagedTemplates: Template[]
  onFilterScroll: (e: Event) => void
  visibleCount: number
  filteredTemplates: Template[]
  setLibraryRef: (el: any) => void
  setSearchInputRef: (el: any) => void
  setLibraryScrollRef: (el: any) => void
  setImportUserTplFileInput: (el: any) => void
  setFilterScrollRef: (el: any) => void
  setFilterSentinelRef: (el: any) => void
}

const props = defineProps<{ ctx: LibraryPanelCtx }>()

/** tile 选中态（原各 tile 内联表达式收敛一处；读 ctx 依赖仍在本面板渲染期收集） */
function isSelected(tpl: Template): boolean {
  return props.ctx.currentTemplate?.id === tpl.id && !props.ctx.draftTemplate
}

// ===== 搜索防抖：输入框本地即时回显，过滤计算 100ms 防抖 =====
// 宽查询每字触发全库过滤 + 结果列表 DOM 更新约 37-81ms；防抖后连续输入只算最后一次。
// 清空/Esc 立即生效不走防抖；ctx.searchQuery 被外部改动时同步回输入框。
const searchInput = ref(props.ctx.searchQuery)
const applySearch = debounce((q: string) => { props.ctx.searchQuery = q }, 100)
watch(searchInput, (q) => applySearch(q))
watch(() => props.ctx.searchQuery, (q) => {
  if (q !== searchInput.value && !applySearch.pending()) searchInput.value = q
})
function clearSearch() {
  applySearch.cancel()
  searchInput.value = ''
  props.ctx.searchQuery = ''
}
</script>
