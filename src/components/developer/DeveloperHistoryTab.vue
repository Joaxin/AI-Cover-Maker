<template>
  <!-- Tab 2: 修改历史 -->
  <div>
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm font-medium text-gray-300"><Icon name="history" :size="16" /> 修改历史</span>
      <span class="text-[11px] text-gray-500">当前模板会话内有效，切换模板后清空</span>
    </div>
    <div v-if="!history.length" class="empty-state empty-state--sm">暂无历史记录</div>
    <ul v-else class="space-y-1.5">
      <li v-for="(snap, i) in history" :key="i">
        <button @click="$emit('jump', i)"
                class="w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg transition duration-150"
                :class="i === historyIndex ? 'bg-amber-500/10 ring-1 ring-amber-500/60' : 'bg-gray-800/40 hover:bg-gray-800'">
          <span class="text-[11px] text-gray-500 w-6 shrink-0">#{{ i + 1 }}</span>
          <span class="text-xs flex-1" :class="i === historyIndex ? 'text-white' : 'text-gray-300'">
            {{ snap.desc || (i === 0 ? '初始状态' : '状态更新') }}
            <span v-if="i === historyIndex" class="ml-1.5 text-[11px] text-amber-300"><Icon name="arrow-left" :size="14" /> 当前</span>
            <span v-if="i > historyIndex" class="ml-1.5 text-[11px] text-gray-500">（重做分支）</span>
          </span>
          <span class="text-[11px] text-gray-500 shrink-0">{{ fmtTime(snap.at) }}</span>
        </button>
      </li>
    </ul>
    <p class="text-[11px] text-gray-500 mt-3">点击任意一条即可回到该状态；在新状态下继续编辑会截断之后的重做分支。</p>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'

defineProps<{
  history: any[]
  historyIndex: number
}>()

defineEmits<{ (e: 'jump', index: number): void }>()

function fmtTime(at?: number) {
  if (!at) return ''
  const d = new Date(at)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}
</script>
