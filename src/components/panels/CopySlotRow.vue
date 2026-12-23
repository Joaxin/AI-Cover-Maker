<!-- src/components/panels/CopySlotRow.vue -->
<!-- 文案槽单行。数据走窄 props（原语）：逐字输入时 copySlots 整表重建，但只有内容
     真变的那行 props 变化、其余行被 Vue 跳过 patch（性能 Round2 #9）。 -->
<template>
  <div class="border rounded-lg p-2.5 transition-colors duration-150"
       :class="selected ? 'border-amber-500/60 bg-amber-500/10' : 'border-gray-700 bg-gray-800/30'">
    <div class="flex items-center gap-1.5 mb-1 cursor-pointer select-none" @click="ctx.pickFromCopy(id)">
      <span class="text-[11px] text-gray-500 w-4 shrink-0 text-right">{{ index + 1 }}</span>
      <span class="text-[11px] text-gray-400 flex-1 min-w-0 truncate" :title="id">{{ role }} · {{ id }}</span>
      <span v-if="edited" class="text-[11px] text-amber-300 shrink-0">已改</span>
      <span v-if="imageSlot" class="text-[11px] text-amber-300 shrink-0" title="模板留的图片坑位（这行字本来就是「把图放这里」的提示）"><Icon name="image" :size="14" />位</span>
      <button v-if="edited" tabindex="-1" @click.stop="ctx.revertSlot(id)" title="仅撤销这一条文案，回到模板原文"
              class="shrink-0 px-1.5 py-0.5 rounded border border-gray-600 text-[11px] text-gray-400 hover:text-white hover:border-gray-400 cursor-pointer"><Icon name="rotate-ccw" :size="14" /></button>
      <button tabindex="-1" @click.stop="ctx.textToImage(id)" :title="imageSlot ? '换成图片框，随即可上传（Ctrl+Z 退回）' : '按这行字生成图片框（Ctrl+Z 退回）'"
              class="shrink-0 px-1.5 py-0.5 rounded border border-gray-600 text-[11px] text-gray-300 hover:text-amber-300 hover:border-amber-500/70 cursor-pointer"><Icon name="image" :size="14" /></button>
      <span class="text-[11px] text-gray-500 shrink-0">{{ content.length }} 字</span>
    </div>
    <textarea :value="content" rows="2" :data-copy-slot="id"
              @focus="ctx.pickFromCopy(id)"
              @input="ctx.setSlotContent(id, ($event.target as HTMLTextAreaElement).value); ctx.growSlot($event.target as HTMLTextAreaElement)"
              @keydown.tab.prevent="ctx.moveSlotFocus($event, 1)"
              @keydown.shift.tab.prevent="ctx.moveSlotFocus($event, -1)"
              class="input w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-gray-200 resize-y overflow-hidden focus:border-amber-500"></textarea>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { PropertiesPanelCtx } from './panelCtx'

defineProps<{
  ctx: PropertiesPanelCtx
  index: number
  id: string
  role: string
  content: string
  imageSlot: string
  edited: boolean
  selected: boolean
}>()
</script>
