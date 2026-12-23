<!-- src/components/panels/CloneCard.vue -->
<!-- AI 复刻同款卡。hasTemplate 走窄 prop（不订阅每帧换身份的 displayTemplate），
     其余字段经 ctx 在本卡读取——只订阅本卡真正读的字段（性能 Round2 #9）。 -->
<template>
  <div class="border border-gray-800 rounded-lg p-4 bg-gray-900/50 space-y-2">
    <div class="flex items-center justify-between">
      <span class="text-xs font-medium text-gray-300"><Icon name="bot" :size="14" /> AI 复刻同款</span>
      <span v-if="ctx.cloneSrcFolded" class="text-[11px] text-gray-500">已折 {{ ctx.cloneSrcFolded }} 张图为占位符</span>
    </div>
    <div class="flex flex-wrap gap-1.5">
      <button v-for="p in CLONE_PRESETS" :key="p.chip" @click="ctx.cloneIntent = p.text"
              class="inline-flex items-center gap-1 px-2 py-1 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-[11px] text-gray-400 hover:text-gray-200 transition-colors duration-150"
              :title="p.text"><Icon :name="p.icon" :size="14" /> {{ p.chip }}</button>
    </div>
    <textarea v-model="ctx.cloneIntent" rows="2" placeholder="要改什么？"
              class="input w-full bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-300 focus:border-amber-500 resize-y"></textarea>
    <button @click="ctx.copyClonePrompt" :disabled="!hasTemplate"
            class="btn btn-primary w-full">
      <Icon :name="ctx.cloneCopied ? 'check-circle' : 'copy'" :size="14" /> {{ ctx.cloneCopied ? '已复制，粘给 AI 生成' : '复制提示词' }}
    </button>
    <p v-if="ctx.cloneWarn" class="text-red-400 text-[11px] leading-relaxed">{{ ctx.cloneWarn }}</p>
    <p class="text-[11px] text-gray-500 leading-relaxed">生成后到 <Icon name="settings" :size="14" /> 高级功能 <Icon name="arrow-right" :size="14" /> 导入，粘贴回来校验预览即可；图片会自动回灌原图。</p>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import { CLONE_PRESETS } from '../../composables/useClonePrompt'
import type { PropertiesPanelCtx } from './panelCtx'

defineProps<{
  ctx: PropertiesPanelCtx
  hasTemplate: boolean
}>()
</script>
