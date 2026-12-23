<template>
  <ModalShell :show="show" size="m" flush title="高级功能" @close="$emit('close')">
      <template #title><Icon name="settings" :size="18" /> 高级功能</template>
      <!-- Tabs -->
      <div class="flex gap-1 px-5 border-b border-gray-800 shrink-0 overflow-x-auto nice-scroll">
        <button v-for="t in tabs" :key="t.id" @click="activeTab = t.id"
                class="px-3 py-2 text-sm rounded-t border-b-2 transition-colors duration-150"
                :class="activeTab === t.id ? 'text-white border-amber-500 bg-gray-800/60' : 'text-gray-400 border-transparent hover:text-gray-200'">
          <Icon :name="t.icon" :size="14" /> {{ t.label }}
          <span v-if="t.id === 'changes' && changeItems.length" class="ml-1 text-[11px] bg-amber-500/20 text-amber-300 rounded-full px-1.5 py-0.5">{{ changeItems.length }}</span>
          <span v-if="t.id === 'history' && history.length" class="ml-1 text-[11px] bg-gray-700 text-gray-300 rounded-full px-1.5 py-0.5">{{ history.length }}</span>
        </button>
      </div>

      <div class="px-5 py-4 flex-1 overflow-y-auto min-h-0">
        <DeveloperChangesTab v-if="activeTab === 'changes'"
          :current-template="currentTemplate" :change-items="changeItems" :source-file="sourceFile"
          :summary-copied="summaryCopied" @copy-summary="copySummary" />
        <DeveloperHistoryTab v-else-if="activeTab === 'history'"
          :history="history" :history-index="historyIndex" @jump="$emit('jump', $event)" />
        <DeveloperImportTab v-else-if="activeTab === 'import'"
          v-model:import-text="importText" :unsaved-note="unsavedNote" :errors="errors"
          :pending-import="pendingImport" :pending-batch="pendingBatch" :batch-saved="batchSaved"
          :repair-copied="repairCopied" @handle-import="handleImport" @confirm-import="confirmImport"
          @cancel-import="cancelImport" @confirm-batch="confirmBatch" @copy-repair="copyRepair"
          @import-file="onImportFile" @import-drop="onImportDrop" />
        <DeveloperExportTab v-else-if="activeTab === 'export'"
          :current-template="currentTemplate" :copy-success="copySuccess"
          @download-ts="downloadTs" @copy-json="copyJson"
          @bake-download="$emit('bake-download')" @bake-copy="$emit('bake-copy')" @save-user="$emit('save-user')" />
        <DeveloperPromptTab v-else-if="activeTab === 'prompt'"
          :current-template="currentTemplate" :is-dev="isDev" :prompt-loading="promptLoading"
          :prompt-error="promptError" :prompt-text="promptText" :prompt-preview="promptPreview"
          :prompt-chars="promptChars" :prompt-ready="promptReady" :prompt-copied="promptCopied"
          @copy-prompt="copyPrompt" @load-prompt="loadPrompt" />
        <DeveloperGenerateTab v-else-if="activeTab === 'generate'"
          v-model:gen-scene="genScene" v-model:gen-keywords="genKeywords" v-model:gen-images="genImages"
          v-model:gen-extra="genExtra" v-model:gen-source="genSource"
          :gen-images-count="genImagesCount" :gen-has-content="genHasContent" :gen-chars="genChars"
          :gen-copied="genCopied" :prompt-loading="promptLoading" :prompt-error="promptError"
          @load-prompt="loadPrompt" @copy-generate="copyGenerate" />
        <DeveloperVariantTab v-else-if="activeTab === 'variant'"
          :current-template="currentTemplate" v-model:var-themes="varThemes" v-model:var-extra="varExtra"
          :var-themes-count="varThemesCount" :user-tpl-room="userTplRoom" :var-over-room="varOverRoom"
          :var-chars="varChars" :var-copied="varCopied" @copy-variant="copyVariant" />
        <DeveloperManageTab v-else-if="activeTab === 'manage'"
          :manage-templates="manageTemplates" :manage-loading="manageLoading" :hidden-ids="hiddenIds"
          :current-template="currentTemplate" :user-templates="userTemplates" :collapsed="collapsed"
          :all-collapsed="allCollapsed" :filtered-groups="filteredGroups" :filtered-count="filteredCount"
          :selected="selected" :selected-count="selectedCount"
          v-model:row-gap="rowGap" v-model:manage-filter="manageFilter"
          v-model:show-hidden-only="showHiddenOnly" v-model:sort-mode="sortMode"
          @toggle-all-groups="toggleAllGroups" @toggle-group="toggleGroup"
          @export-selected-paths="exportSelectedPaths" @clear-selection="clearSelection"
          @toggle-select="toggleSelect" @hide-all="$emit('hide-all', $event)" @unhide-all="$emit('unhide-all')"
          @toggle-hidden="$emit('toggle-hidden', $event)" @rename-user="$emit('rename-user', $event)"
          @delete-user="$emit('delete-user', $event)" />
      </div>
  </ModalShell>
</template>

<script setup lang="ts">
// 高级功能弹窗：壳（ModalShell size=m）+ tabs 导航 + 各 tab 子组件（src/components/developer/）。
// 各 tab 的状态与逻辑在 src/composables/useDeveloper*.ts，实例在此父级持有——
// tab 子组件走 v-if 卸载时状态不丢（导入文本/表单/筛选/折叠/多选/规范缓存），与拆分前一致。
import { ref, watch } from 'vue'
import ModalShell from './ModalShell.vue'
import Icon from './Icon.vue'
import type { Template, UserOverrides } from '../types/types'
import type { IconName } from '../utils/iconPaths'
import DeveloperChangesTab from './developer/DeveloperChangesTab.vue'
import DeveloperHistoryTab from './developer/DeveloperHistoryTab.vue'
import DeveloperImportTab from './developer/DeveloperImportTab.vue'
import DeveloperExportTab from './developer/DeveloperExportTab.vue'
import DeveloperPromptTab from './developer/DeveloperPromptTab.vue'
import DeveloperGenerateTab from './developer/DeveloperGenerateTab.vue'
import DeveloperVariantTab from './developer/DeveloperVariantTab.vue'
import DeveloperManageTab from './developer/DeveloperManageTab.vue'
import { useDeveloperChanges } from '../composables/useDeveloperChanges'
import { useDeveloperImport } from '../composables/useDeveloperImport'
import { useDeveloperExport } from '../composables/useDeveloperExport'
import { useDeveloperPrompt } from '../composables/useDeveloperPrompt'
import { useDeveloperGenerate } from '../composables/useDeveloperGenerate'
import { useDeveloperVariant } from '../composables/useDeveloperVariant'
import { useDeveloperManage } from '../composables/useDeveloperManage'

const props = defineProps<{
  show: boolean
  currentTemplate: Template | null
  overrides: UserOverrides
  history: any[]
  historyIndex: number
  hiddenIds: string[]
  unsavedNote: string | null
  userTemplates: Template[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'import', data: any): void
  (e: 'import-batch', data: Template[]): void
  (e: 'jump', index: number): void
  (e: 'toggle-hidden', id: string): void
  (e: 'unhide-all'): void
  (e: 'hide-all', ids: string[]): void
  (e: 'bake-download'): void
  (e: 'bake-copy'): void
  (e: 'save-user'): void
  (e: 'rename-user', t: Template): void
  (e: 'delete-user', t: Template): void
}>()

type TabId = 'changes' | 'history' | 'import' | 'export' | 'prompt' | 'generate' | 'variant' | 'manage'
const tabs: { id: TabId; label: string; icon: IconName }[] = [
  { id: 'changes', label: '改动摘要', icon: 'file-text' },
  { id: 'history', label: '修改历史', icon: 'history' },
  { id: 'import', label: '导入', icon: 'download' },
  { id: 'export', label: '导出', icon: 'upload' },
  { id: 'prompt', label: '反推提示词', icon: 'repeat' },
  { id: 'generate', label: '场景生成', icon: 'target' },
  { id: 'variant', label: '批量变体', icon: 'shuffle' },
  { id: 'manage', label: '模板管理', icon: 'folder' }
]
const activeTab = ref<TabId>('changes')

const { changeItems, sourceFile, summaryCopied, copySummary } = useDeveloperChanges({
  currentTemplate: () => props.currentTemplate,
  overrides: () => props.overrides
})
const { importText, errors, pendingImport, pendingBatch, batchSaved, repairCopied,
        handleImport, confirmImport, cancelImport, confirmBatch, copyRepair, onImportFile, onImportDrop } = useDeveloperImport({
  unsavedNote: () => props.unsavedNote,
  onImport: data => emit('import', data),
  onImportBatch: data => emit('import-batch', data)
})
const { copySuccess, downloadTs, copyJson } = useDeveloperExport({
  currentTemplate: () => props.currentTemplate
})
const prompt = useDeveloperPrompt()
const { isDev, promptText, promptLoading, promptError, promptCopied, promptReady, promptChars, promptPreview, loadPrompt, copyPrompt } = prompt
const { genScene, genKeywords, genImages, genExtra, genSource, genCopied,
        genImagesCount, genHasContent, genChars, copyGenerate } = useDeveloperGenerate({
  promptReady: () => prompt.promptReady.value,
  displayPrompt: () => prompt.displayPrompt.value
})
const { varThemes, varExtra, varCopied, varThemesCount, userTplRoom, varOverRoom, varChars, copyVariant } = useDeveloperVariant({
  currentTemplate: () => props.currentTemplate,
  userTemplates: () => props.userTemplates
})
const { manageTemplates, manageLoading, rowGap, collapsed, toggleGroup, allCollapsed, toggleAllGroups,
        manageFilter, showHiddenOnly, sortMode, filteredGroups, filteredCount,
        selected, selectedCount, toggleSelect, clearSelection, exportSelectedPaths, loadManage } = useDeveloperManage({
  hiddenIds: () => props.hiddenIds
})

watch(activeTab, id => { if (id === 'prompt' || id === 'generate') loadPrompt(); if (id === 'manage') loadManage() })
</script>
