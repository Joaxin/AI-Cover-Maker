<template>
  <!-- Tab 4: 导出当前模板 -->
  <div>
    <label class="block text-sm font-medium text-gray-300 mb-2"><Icon name="upload" :size="16" /> 导出源模板（不含你的改动）</label>
    <div class="flex gap-3">
      <button @click="$emit('download-ts')" :disabled="!currentTemplate" class="flex-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-45 disabled:cursor-not-allowed text-white py-2 rounded text-sm font-medium"><Icon name="download" :size="14" /> 下载 .ts</button>
      <button @click="$emit('copy-json')" :disabled="!currentTemplate" class="flex-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-45 disabled:cursor-not-allowed text-white py-2 rounded text-sm font-medium"><Icon name="copy" :size="14" /> 复制 JSON</button>
    </div>
    <p v-if="copySuccess" class="text-green-400 text-xs mt-2 text-center"><Icon name="check-circle" :size="14" /> 已复制到剪贴板</p>

    <label class="block text-sm font-medium text-gray-300 mt-5 mb-1"><Icon name="flask" :size="16" /> 导出我的编辑（烘焙版）</label>
    <p class="text-xs text-gray-500 leading-relaxed mb-2">上面导的是原始源模板；这里把 seed 随机值、配色/字体覆盖、移动/改字/增删图层全部固化成一份新模板——导出后可直接在「<Icon name="download" :size="14" /> 导入」页喂回来，或存入侧栏「我的模板」。</p>
    <div class="flex gap-3">
      <button @click="$emit('bake-download')" :disabled="!currentTemplate" class="flex-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-45 text-gray-100 py-2 rounded text-sm font-medium"><Icon name="download" :size="14" /> 下载烘焙 JSON</button>
      <button @click="$emit('bake-copy')" :disabled="!currentTemplate" class="flex-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-45 text-white py-2 rounded text-sm font-medium"><Icon name="copy" :size="14" /> 复制</button>
      <button @click="$emit('save-user')" :disabled="!currentTemplate" class="btn btn-primary flex-1"><Icon name="save" :size="14" /> 存为我的模板</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { Template } from '../../types/types'

defineProps<{
  currentTemplate: Template | null
  copySuccess: boolean
}>()

defineEmits<{
  (e: 'download-ts'): void
  (e: 'copy-json'): void
  (e: 'bake-download'): void
  (e: 'bake-copy'): void
  (e: 'save-user'): void
}>()
</script>
