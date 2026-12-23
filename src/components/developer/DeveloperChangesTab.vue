<template>
  <!-- Tab 1: 改动摘要 -->
  <div>
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm font-medium text-gray-300"><Icon name="file-text" :size="16" /> 当前模板改动</span>
      <button @click="$emit('copy-summary')" :disabled="!changeItems.length" class="px-3 py-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-45 rounded text-xs text-gray-200"><Icon name="copy" :size="14" /> 复制改动摘要</button>
    </div>
    <div v-if="!currentTemplate" class="empty-state empty-state--sm">未选中模板，先在左侧打开一个版式</div>
    <div v-else-if="!changeItems.length" class="empty-state empty-state--sm">暂无改动。移动/编辑元素后这里会列出对应 TS 源文件的修改指引。</div>
    <div v-else class="space-y-2">
      <p class="text-xs text-gray-400">源文件：<code class="text-amber-300">{{ sourceFile || '（导入的草稿模板，无内置源文件，请用「导出」页「复制 JSON」导出）' }}</code></p>
      <div v-for="(it, i) in changeItems" :key="i" class="card p-3">
        <div class="text-xs font-medium text-amber-300">{{ i + 1 }}. {{ it.label }}</div>
        <div class="text-xs text-gray-300 mt-1 leading-relaxed whitespace-pre-wrap">{{ it.detail }}</div>
        <div v-if="it.locate" class="text-[11px] text-gray-500 mt-1"><Icon name="chevron-right" :size="14" /> 定位：在源文件搜索 <code class="text-gray-400">{{ it.locate }}</code></div>
        <pre v-if="it.code" class="mt-2 text-[11px] leading-snug text-emerald-200/90 bg-gray-950/60 rounded-lg p-2 max-h-40 overflow-auto whitespace-pre-wrap break-all">{{ it.code }}</pre>
      </div>
    </div>
    <p v-if="summaryCopied" class="text-green-400 text-xs mt-2 text-center"><Icon name="check-circle" :size="14" /> 改动摘要已复制</p>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { Template } from '../../types/types'
import type { ChangeItem } from '../../utils/changeSummary'

defineProps<{
  currentTemplate: Template | null
  changeItems: ChangeItem[]
  sourceFile: string | null
  summaryCopied: boolean
}>()

defineEmits<{ (e: 'copy-summary'): void }>()
</script>
