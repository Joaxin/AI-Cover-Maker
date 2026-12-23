<!-- src/components/panels/RecentColorRow.vue -->
<!-- 最近使用颜色行：各取色入口（文字/填充/风格 token/阴影）顶部共用。
     只负责展示与回抛点击，记录时机在调用方（实际应用时才 recordRecentColor）。 -->
<template>
  <div v-if="colors.length" class="flex flex-wrap gap-1.5 items-center mb-1.5">
    <span class="text-[11px] text-gray-500 shrink-0 inline-flex items-center gap-1"><Icon name="history" :size="12" />最近</span>
    <button v-for="c in colors" :key="c" @click="emit('pick', c)" :title="c"
            class="w-5 h-5 rounded border-2 transition duration-150 cursor-pointer"
            :class="current && current.toLowerCase() === c.toLowerCase() ? 'border-white scale-110' : 'border-gray-600 hover:border-gray-400'"
            :style="{ background: c }"></button>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'

defineProps<{ colors: string[]; current?: string | null }>()
const emit = defineEmits<{ (e: 'pick', color: string): void }>()
</script>
