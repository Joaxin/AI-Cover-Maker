<template>
  <!-- Tab 6: 模板管理（应用内隐藏/恢复内置模板） -->
  <div>
    <div class="flex items-center justify-between mb-2 gap-2 flex-wrap">
      <span class="text-sm font-medium text-gray-300"><Icon name="folder" :size="16" /> 模板管理</span>
      <div class="flex items-center gap-2 flex-wrap">
        <label class="flex items-center gap-1.5 text-[11px] text-gray-400 select-none cursor-pointer" title="调整模板列表中每行之间的垂直距离">
          距离
          <input type="range" min="0" max="20" step="1" v-model.number="rowGap" class="w-20 accent-amber-500" />
          <span class="text-gray-500 w-9 text-right tabular-nums">{{ rowGap }}px</span>
        </label>
        <button @click="$emit('toggle-all-groups')" class="px-2.5 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200">{{ allCollapsed ? '展开全部' : '收起全部' }}</button>
        <button @click="$emit('hide-all', (manageTemplates || []).map(t => t.id))" class="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200">全部隐藏</button>
        <button v-if="hiddenIds.length" @click="$emit('unhide-all')" class="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200">全部恢复（{{ hiddenIds.length }}）</button>
      </div>
    </div>
    <p class="text-xs text-gray-500 leading-relaxed mb-3">隐藏只从模板列表移除，不删代码文件、随时可恢复；当前打开中的模板隐藏后仍可继续编辑导出。</p>
    <p v-if="manageLoading" class="text-xs text-gray-500">加载模板列表…</p>
    <div v-else class="space-y-4">
      <div class="flex items-center gap-2">
        <input v-model="manageFilter" type="text" placeholder="搜索模板名 / id…"
               class="input flex-1 min-w-0 bg-gray-800 border border-gray-700 rounded px-2.5 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:border-gray-500" />
        <button @click="showHiddenOnly = !showHiddenOnly"
                class="px-2.5 py-1.5 rounded text-xs border transition-colors shrink-0"
                :class="showHiddenOnly ? 'border-amber-500 bg-amber-500/15 text-amber-200' : 'border-gray-700 bg-gray-800 text-gray-400 hover:text-white hover:border-gray-500'">
          只看已隐藏
        </button>
        <select v-model="sortMode" class="input bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-300 shrink-0" title="排序方式">
          <option value="default">默认排序</option>
          <option value="category">按分类</option>
          <option value="name">按名称</option>
        </select>
        <span v-if="manageFilter || showHiddenOnly" class="text-[11px] text-gray-500 shrink-0">命中 {{ filteredCount }} 个</span>
      </div>
      <div v-if="selectedCount" class="flex items-center gap-2 text-xs">
        <span class="text-gray-400">已选 <span class="text-gray-200">{{ selectedCount }}</span> 个</span>
        <button @click="$emit('export-selected-paths')" class="btn btn-primary btn-sm">导出选中路径</button>
        <button @click="$emit('clear-selection')" class="px-2 py-1 rounded border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500">清空</button>
      </div>
      <div v-for="grp in filteredGroups" :key="grp.name">
        <button @click="$emit('toggle-group', grp.name)" class="flex items-center gap-1 text-xs font-semibold text-gray-400 mb-1.5 hover:text-gray-200 select-none">
          <span class="w-3 inline-block text-center text-gray-500"><Icon :name="collapsed[grp.name] ? 'chevron-right' : 'chevron-down'" :size="14" /></span>
          {{ grp.name }} <span class="text-gray-500 font-normal">({{ grp.items.length }})</span>
        </button>
        <div v-if="!collapsed[grp.name] || manageFilter || showHiddenOnly" class="flex flex-col" :style="{ gap: rowGap + 'px' }">
          <div v-for="t in grp.items" :key="t.id"
               class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs"
               :class="isHidden(t.id) ? 'bg-gray-800/20 text-gray-500' : 'bg-gray-800/60 text-gray-300'">
            <input type="checkbox" :checked="selected.has(t.id)" @change="$emit('toggle-select', t.id)" class="shrink-0 accent-amber-500 cursor-pointer" :title="`选择 ${t.name} 以便导出 .ts 源码路径`" />
            <span class="flex-1 min-w-0 truncate">{{ isHidden(t.id) ? '· ' : '' }}{{ t.name }}<span v-if="currentTemplate?.id === t.id" class="ml-1.5 text-[11px] text-amber-300"><Icon name="arrow-left" :size="14" /> 打开中</span></span>
            <code class="text-[11px] text-gray-500 shrink-0 max-w-[140px] truncate">{{ t.id }}</code>
            <button @click="$emit('toggle-hidden', t.id)"
                    class="shrink-0 px-2 py-0.5 rounded border transition-colors cursor-pointer"
                    :class="isHidden(t.id) ? 'border-green-700 text-green-300 hover:bg-green-900/30' : 'border-gray-600 text-gray-400 hover:text-white hover:border-gray-400'">
              {{ isHidden(t.id) ? '恢复' : '隐藏' }}
            </button>
          </div>
        </div>
      </div>
      <!-- 我的模板（本地库）：重命名/删除入口 -->
      <div v-if="userTemplates.length">
        <h4 class="text-xs font-semibold text-gray-400 mb-1.5"><Icon name="bookmark" :size="14" class="text-amber-300" /> 我的模板 <span class="text-gray-500 font-normal">({{ userTemplates.length }})</span></h4>
        <div class="flex flex-col" :style="{ gap: rowGap + 'px' }">
          <div v-for="t in userTemplates" :key="t.id"
               class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-gray-800/60 text-xs text-gray-300">
            <span class="flex-1 min-w-0 truncate">{{ t.name }}<span v-if="currentTemplate?.id === t.id" class="ml-1.5 text-[11px] text-amber-300"><Icon name="arrow-left" :size="14" /> 打开中</span></span>
            <code class="text-[11px] text-gray-500 shrink-0 max-w-[140px] truncate">{{ t.id }}</code>
            <button @click="$emit('rename-user', t)" class="shrink-0 px-2 py-0.5 rounded border border-gray-600 text-gray-400 hover:text-white hover:border-gray-400 cursor-pointer">重命名</button>
            <button @click="$emit('delete-user', t)" class="shrink-0 px-2 py-0.5 rounded border border-red-800 text-red-300 hover:bg-red-900/30 cursor-pointer">删除</button>
          </div>
        </div>
        <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">存在本浏览器 localStorage，清理浏览器数据会丢；长期保存请去「<Icon name="upload" :size="14" /> 导出」页下载烘焙 JSON。</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { Template } from '../../types/types'

// 展示控制双向绑定：状态本体在父级 useDeveloperManage，切 tab 不丢筛选/行距/折叠/多选
const rowGap = defineModel<number>('rowGap', { required: true })
const manageFilter = defineModel<string>('manageFilter', { required: true })
const showHiddenOnly = defineModel<boolean>('showHiddenOnly', { required: true })
const sortMode = defineModel<'default' | 'category' | 'name'>('sortMode', { required: true })

const props = defineProps<{
  manageTemplates: Template[] | null
  manageLoading: boolean
  hiddenIds: string[]
  currentTemplate: Template | null
  userTemplates: Template[]
  collapsed: Record<string, boolean>
  allCollapsed: boolean
  filteredGroups: { name: string; items: Template[] }[]
  filteredCount: number
  selected: Set<string>
  selectedCount: number
}>()

defineEmits<{
  (e: 'toggle-all-groups'): void
  (e: 'toggle-group', name: string): void
  (e: 'export-selected-paths'): void
  (e: 'clear-selection'): void
  (e: 'toggle-select', id: string): void
  (e: 'hide-all', ids: string[]): void
  (e: 'unhide-all'): void
  (e: 'toggle-hidden', id: string): void
  (e: 'rename-user', t: Template): void
  (e: 'delete-user', t: Template): void
}>()

const isHidden = (id: string) => props.hiddenIds.includes(id)
</script>
