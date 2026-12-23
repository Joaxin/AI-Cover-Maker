<!-- src/components/panels/FontSelect.vue -->
<!-- 字体下拉（最近使用 + 分组）：元素字体与风格 token 字体共用。groups/recentOptions
     须为身份稳定的数组（调用方稳定化），字体值不变时整表选项被跳过 patch，
     不随打字/拖拽逐帧 diff 数十个 option（性能 Round2 #9）。 -->
<template>
  <select :value="value" @change="onChange(($event.target as HTMLSelectElement).value)"
          class="input w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-gray-200 focus:border-amber-500">
    <optgroup v-if="recentOptions.length" label="最近使用">
      <option v-for="f in recentOptions" :key="'recent-' + f.stack" :value="f.stack" :style="isBundledFontStack(f.stack) ? undefined : { fontFamily: f.stack }">{{ f.label }}</option>
    </optgroup>
    <optgroup v-for="g in groups" :key="g.id" :label="g.label">
      <option v-for="f in g.fonts" :key="f.stack" :value="f.stack" :style="isBundledFontStack(f.stack) ? undefined : { fontFamily: f.stack }">{{ f.label }}</option>
    </optgroup>
  </select>
</template>

<script setup lang="ts">
import { isBundledFontStack } from '../../fonts/bundledFonts'
import type { buildFontGroups } from '../../utils/fontRegistry'

defineProps<{
  value?: string
  groups: ReturnType<typeof buildFontGroups>
  recentOptions: { stack: string; label: string }[]
  onChange: (stack: string) => void
}>()
</script>
