<template>
  <!-- Tab 5: 反推提示词（image 到 Design JSON 规范） -->
  <div>
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm font-medium text-gray-300"><Icon name="repeat" :size="16" /> 反推提示词</span>
      <button @click="$emit('copy-prompt')" :disabled="!promptReady" class="px-3 py-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-45 rounded text-xs text-gray-200"><Icon name="copy" :size="14" /> 复制全文</button>
    </div>
    <p class="text-xs text-gray-400 leading-relaxed mb-3">
      <template v-if="isDev">
        用途：把这份规范连同目标图片一起发给具备视觉能力的模型，让它产出本工具能直接吃的模板 JSON；再到「导入」页校验预览，最后粘回
        <code class="text-amber-300">src/core/templates/{{ currentTemplate?.category || '<分类>' }}/*.ts</code>。
      </template>
      <template v-else>
        用途：把这份规范连同目标图片一起发给具备视觉能力的模型，让它产出本工具能直接吃的模板 JSON；再到「<Icon name="download" :size="14" /> 导入」页校验预览，或存为侧栏「我的模板」长期使用。
      </template>
    </p>
    <p v-if="promptLoading" class="text-xs text-gray-500">正在读取规范…</p>
    <div v-else-if="promptError" class="text-xs space-y-2">
      <p class="text-red-400">读取失败：{{ promptError }}</p>
      <button @click="$emit('load-prompt')" class="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200">重试</button>
    </div>
    <template v-else-if="promptText !== null">
      <pre class="text-[11px] leading-snug text-gray-400 bg-gray-950/60 rounded-lg p-2.5 max-h-64 overflow-auto whitespace-pre-wrap break-all">{{ promptPreview }}</pre>
      <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">
        <template v-if="isDev">
          全文 {{ promptChars.toLocaleString() }} 字符，复制得到完整规范。源文件：<code class="text-gray-400">image-to-json/skills/image-to-JSON-skills.md</code> —— 内容是构建期内联的，改了那份 .md 要重新构建才会反映到这里（只有一份真值，面板里不改它）。
        </template>
        <template v-else>
          全文 {{ promptChars.toLocaleString() }} 字符，复制得到完整规范。此规范在构建期内联进页面（单一真值 = 仓库里的 <code class="text-gray-400">image-to-json/skills/image-to-JSON-skills.md</code>），面板里不直接编辑它；贡献模板请到 GitHub 仓库提交。
        </template>
      </p>
    </template>
    <p v-if="promptCopied" class="text-green-400 text-xs mt-2 text-center"><Icon name="check-circle" :size="14" /> 已复制到剪贴板</p>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { Template } from '../../types/types'

defineProps<{
  currentTemplate: Template | null
  isDev: boolean
  promptLoading: boolean
  promptError: string
  promptText: string | null
  promptPreview: string
  promptChars: number
  promptReady: boolean
  promptCopied: boolean
}>()

defineEmits<{
  (e: 'copy-prompt'): void
  (e: 'load-prompt'): void
}>()
</script>
