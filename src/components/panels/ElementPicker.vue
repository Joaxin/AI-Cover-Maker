<!-- src/components/panels/ElementPicker.vue -->
<!-- 选元素下拉：透明/被覆盖而点不中的层，从这里直接选。options 由父组件稳定身份
     （内容不变时同一数组），拖拽时整表 option 跳过 patch（性能 Round2 #9）。 -->
<template>
  <div class="border border-gray-700 rounded-lg p-3 bg-gray-800/30 flex items-center gap-2">
    <span class="text-xs text-gray-400 shrink-0"><Icon name="target" :size="14" /> 选元素</span>
    <select :value="selectedId || ''" @change="ctx.pickElement(($event.target as HTMLSelectElement).value)"
            class="input flex-1 min-w-0 bg-gray-800 border border-gray-700 rounded p-1.5 text-xs text-gray-200 focus:border-amber-500">
      <option value="">— 未选中 · Tab 可遍历 —</option>
      <option v-for="p in options" :key="p.id" :value="p.id">{{ p.label }}</option>
    </select>
    <button @click="ctx.selectHelp = true" title="怎么选中想改的元素？"
            class="w-6 h-6 shrink-0 rounded-full border border-gray-600 text-gray-400 hover:text-white hover:border-gray-400 text-xs leading-none">?</button>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { PropertiesPanelCtx } from './panelCtx'

defineProps<{
  ctx: PropertiesPanelCtx
  selectedId: string | null
  options: { id: string; label: string }[]
}>()
</script>
