<template>
  <!-- Tab 3: 导入模板 JSON -->
  <div class="space-y-2">
    <label class="block text-sm font-medium text-gray-300"><Icon name="download" :size="16" /> 导入模板 JSON</label>
    <div class="flex items-center gap-2">
      <label class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200 cursor-pointer shrink-0">
        <Icon name="file" :size="14" /> 选择 .json 文件
        <input type="file" accept=".json,application/json" class="hidden" @change="$emit('import-file', $event)" />
      </label>
      <span class="text-[11px] text-gray-500">或把 .json 文件直接拖进下方文本框</span>
    </div>
    <textarea v-model="importText" rows="6" @dragover.prevent @drop.prevent="$emit('import-drop', $event)"
              class="input w-full bg-gray-800 border border-gray-700 border-dashed rounded p-3 text-xs font-mono text-gray-300 focus:border-amber-500" placeholder="粘贴模板 JSON；「批量变体」的产出是整个 JSON 数组，也直接贴这里..."></textarea>
    <button @click="$emit('handle-import')" class="btn btn-primary w-full">校验并预览</button>
    <div v-if="pendingImport && unsavedNote" class="border border-amber-500/40 bg-amber-500/10 rounded p-2.5 space-y-2">
      <p class="text-xs text-amber-300"><Icon name="alert-triangle" :size="14" /> {{ unsavedNote }}</p>
      <div class="flex gap-2">
        <button @click="$emit('confirm-import')" class="btn btn-primary btn-sm flex-1">覆盖导入</button>
        <button @click="$emit('cancel-import')" class="flex-1 bg-gray-700 hover:bg-gray-600 py-1.5 rounded text-xs text-gray-200">取消</button>
      </div>
    </div>
    <div v-if="pendingBatch.length" class="border border-emerald-500/40 bg-emerald-500/10 rounded p-2.5 space-y-2">
      <p class="text-xs text-emerald-300"><Icon name="check-circle" :size="14" /> {{ pendingBatch.length }} 份模板全部通过校验（{{ pendingBatch.map(t => t.name).join('、') }}）——批量产出整批存入「我的模板」，不进画布</p>
      <button @click="$emit('confirm-batch')" class="btn btn-primary btn-sm w-full"><Icon name="save" :size="14" /> 全部存入我的模板</button>
    </div>
    <p v-else-if="batchSaved" class="text-green-400 text-xs text-center"><Icon name="check-circle" :size="14" /> 已存入，去侧栏「我的模板」查看</p>
    <div v-if="errors.length" class="text-red-400 text-xs space-y-1">
      <div v-for="(err, i) in errors" :key="i"><Icon name="x-circle" :size="14" /> {{ err }}</div>
      <button @click="$emit('copy-repair')" class="mt-1 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200"><Icon name="copy" :size="14" /> 复制修复提示词</button>
      <span v-if="repairCopied" class="text-green-400"> <Icon name="check-circle" :size="14" /> 已复制，粘回生成它的那个 AI 对话即可重修</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { Template } from '../../types/types'

// importText 双向绑定：状态本体在父级 useDeveloperImport，切 tab 不丢已粘贴文本
const importText = defineModel<string>('importText', { required: true })

defineProps<{
  unsavedNote: string | null
  errors: string[]
  pendingImport: any | null
  pendingBatch: Template[]
  batchSaved: boolean
  repairCopied: boolean
}>()

defineEmits<{
  (e: 'handle-import'): void
  (e: 'confirm-import'): void
  (e: 'cancel-import'): void
  (e: 'confirm-batch'): void
  (e: 'copy-repair'): void
  (e: 'import-file', event: Event): void
  (e: 'import-drop', event: DragEvent): void
}>()
</script>
