<template>
  <!-- Tab 5c: 批量变体（一个版式 × N 个主题产出模板数组） -->
  <div class="space-y-2.5">
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium text-gray-300"><Icon name="shuffle" :size="16" /> 批量变体</span>
      <span class="text-[11px] text-gray-500">一个版式 × N 个主题 = 一套系列封面</span>
    </div>
    <p class="text-xs text-gray-400 leading-relaxed">
      以当前打开的模板为母版，让 AI 保持版式不动、只换文案与配色，一次产出 N 个变体。
      产出是<b class="text-gray-200">一个 JSON 数组</b>：整份贴回「<Icon name="download" :size="14" /> 导入」，逐份校验通过后一键整批存入「我的模板」。
    </p>
    <p v-if="!currentTemplate" class="text-xs text-amber-300">未选中模板——先在侧栏打开一个你想要的版式，再回来填主题。</p>
    <template v-else>
      <div class="text-xs text-gray-500">母版：<span class="text-gray-300">{{ currentTemplate.name }}</span> <code class="text-gray-500">{{ currentTemplate.id }}</code></div>
      <div>
        <label class="block text-xs text-gray-400 mb-1">主题清单（一行一个主题 = 产出一个变体）</label>
        <textarea v-model="varThemes" rows="4" placeholder="双十一预售&#10;双十二返场&#10;圣诞礼遇季&#10;年货节"
                  class="input w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 focus:border-amber-500 resize-y"></textarea>
        <p v-if="varThemesCount" class="text-[11px] text-gray-500 mt-1">共 {{ varThemesCount }} 个主题 <Icon name="arrow-right" :size="14" /> {{ varThemesCount }} 个变体<span v-if="varOverRoom" class="text-amber-400">（「我的模板」只剩 {{ userTplRoom }} 个空位，超出部分会被丢）</span></p>
      </div>
      <div>
        <label class="block text-xs text-gray-400 mb-1">附加要求（可选：统一加的活动标、禁改的元素…）</label>
        <input v-model="varExtra" type="text" placeholder="例：每个变体右上角主标题前加「限时」；金额位留空只写 ¥"
               class="input w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 focus:border-amber-500" />
      </div>
      <button @click="$emit('copy-variant')" :disabled="!varThemesCount"
              class="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-gray-700 disabled:cursor-not-allowed text-gray-950 font-semibold py-2 rounded text-sm font-medium">
        <Icon name="copy" :size="14" /> 复制批量提示词<span class="text-[11px] opacity-70">（含母版全文，约 {{ varChars.toLocaleString() }} 字符）</span>
      </button>
      <p v-if="varCopied" class="text-green-400 text-xs text-center"><Icon name="check-circle" :size="14" /> 已复制：粘给 AI 后把整个数组贴回「<Icon name="download" :size="14" /> 导入」</p>
      <p v-else-if="!varThemesCount" class="text-[11px] text-gray-500 text-center">先在主题清单里填至少一行</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { Template } from '../../types/types'

// 表单字段双向绑定：状态本体在父级 useDeveloperVariant，切 tab 不丢已填主题
const varThemes = defineModel<string>('varThemes', { required: true })
const varExtra = defineModel<string>('varExtra', { required: true })

defineProps<{
  currentTemplate: Template | null
  varThemesCount: number
  userTplRoom: number
  varOverRoom: boolean
  varChars: number
  varCopied: boolean
}>()

defineEmits<{ (e: 'copy-variant'): void }>()
</script>
