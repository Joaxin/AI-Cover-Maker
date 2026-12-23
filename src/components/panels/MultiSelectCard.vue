<!-- src/components/panels/MultiSelectCard.vue -->
<!-- 多选面板。count/group 走窄 props，编组 AI 改图字段经 ctx 在本卡读取——
     只订阅本卡真正读的字段，整组拖动时本卡不重渲染（性能 Round2 #9）。 -->
<template>
  <div class="border border-gray-700 rounded-lg p-4 bg-gray-800/30 space-y-2">
    <h3 class="text-sm font-semibold text-gray-200"><Icon name="shapes" :size="16" /> 已选中 {{ count }} 个元素</h3>
    <p class="text-xs text-gray-500">可整体拖动、对齐、复制、删除。Shift+点击 可增减选择。</p>
    <p v-if="group" class="text-[11px] text-amber-300"><Icon name="link" :size="14" /> 编组「{{ group }}」：这是一个整体装饰单元，已按整组选中。</p>
    <div v-if="group" class="pt-1 space-y-1.5">
      <input v-model="ctx.groupIntent" class="input w-full bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-300 focus:border-amber-500" placeholder="想怎么改这组装饰？一句话写给 AI" />
      <button @click="ctx.copyGroupPrompt()" class="btn btn-secondary w-full"><Icon :name="ctx.groupCopied ? 'check-circle' : 'bot'" :size="14" /> {{ ctx.groupCopied ? '已复制，去 AI 粘贴' : '复制 AI 提示词（改这组样式）' }}</button>
      <button @click="ctx.groupPasteOpen = !ctx.groupPasteOpen" class="w-full text-[11px] text-gray-400 hover:text-gray-200"><Icon :name="ctx.groupPasteOpen ? 'chevron-down' : 'download'" :size="14" /> {{ ctx.groupPasteOpen ? '收起导入' : 'AI 改完了？粘贴回来直接应用' }}</button>
      <div v-if="ctx.groupPasteOpen" class="space-y-1.5">
        <textarea v-model="ctx.groupPasteText" rows="6" class="input w-full bg-gray-900 border border-gray-700 rounded px-2 py-1.5 text-[11px] font-mono text-gray-300 focus:border-amber-500" placeholder="把 AI 输出的整份内容（含第一行 #import-contract 头）原样粘进来"></textarea>
        <button @click="ctx.validateGroupPaste()" class="w-full bg-gray-800 hover:bg-gray-700 rounded py-1.5 text-xs"><Icon name="search" :size="14" /> 校验并预览改动</button>
        <div v-if="ctx.groupPaste && !ctx.groupPaste.ok" class="space-y-1">
          <div class="text-[11px] text-red-300 bg-red-950/40 border border-red-900 rounded p-2 space-y-0.5">
            <div v-for="(er, i) in ctx.groupPaste.errors" :key="i">{{ er }}</div>
          </div>
          <button @click="ctx.copyGroupRepair()" class="w-full bg-gray-800 hover:bg-gray-700 rounded py-1.5 text-xs"><Icon name="wrench" :size="14" /> 复制修复提示词（粘回同一个 AI 改一次）</button>
        </div>
        <div v-if="ctx.groupPaste && ctx.groupPaste.ok" class="space-y-1.5">
          <div class="text-[11px] text-emerald-300 bg-emerald-950/30 border border-emerald-900/60 rounded p-2 space-y-0.5 max-h-40 overflow-y-auto nice-scroll">
            <div class="text-emerald-400">将改动 {{ ctx.groupPaste.lines?.length || 0 }} 个元素{{ ctx.groupPaste.tokenLines?.length ? ` + ${ctx.groupPaste.tokenLines.length} 个颜色` : '' }}：</div>
            <div v-for="(l, i) in ctx.groupPaste.lines" :key="i" class="text-gray-300 font-mono">{{ l }}</div>
            <div v-if="ctx.groupPaste.more" class="text-gray-500">…还有 {{ ctx.groupPaste.more }} 个元素有改动</div>
            <div v-for="(l, i) in ctx.groupPaste.tokenLines" :key="'t' + i" class="text-gray-400 font-mono"><Icon name="palette" :size="14" /> {{ l }}</div>
          </div>
          <button @click="ctx.applyGroupPaste()" class="w-full bg-emerald-800/60 hover:bg-emerald-700/70 rounded py-1.5 text-xs text-emerald-100"><Icon name="check-circle" :size="14" /> 应用到画布（Ctrl+Z 可整体退回）</button>
        </div>
      </div>
      <p class="text-[11px] text-gray-500">复制 <Icon name="arrow-right" :size="14" /> 粘给任意 AI <Icon name="arrow-right" :size="14" /> 回来粘贴 <Icon name="arrow-right" :size="14" /> 预览 <Icon name="arrow-right" :size="14" /> 应用。不再绕「高级功能」。</p>
    </div>
    <div class="flex gap-2 pt-1">
      <button v-if="group" @click="ctx.shrinkToPicked()" class="flex-1 bg-gray-800 hover:bg-gray-700 rounded py-1.5 text-xs"><Icon name="scissors" :size="14" /> 只选这一根</button>
      <button @click="ctx.duplicateSelected()" class="flex-1 bg-gray-800 hover:bg-gray-700 rounded py-1.5 text-xs"><Icon name="copy-plus" :size="14" /> 复制</button>
      <button @click="ctx.deleteSelected()" class="btn btn-danger btn-sm flex-1"><Icon name="trash" :size="14" /> 删除</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { PropertiesPanelCtx } from './panelCtx'

defineProps<{
  ctx: PropertiesPanelCtx
  count: number
  group: string | null
}>()
</script>
