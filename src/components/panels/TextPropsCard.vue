<!-- src/components/panels/TextPropsCard.vue -->
<!-- 文本属性卡（读取 resolved 值，双向同步）。数据走窄 props：拖拽改 x/y 时本卡
     props 不变、整卡跳过 patch；逐字改文案时只有本卡重渲染（性能 Round2 #9）。 -->
<template>
  <div class="border border-gray-700 bg-gray-800/30 rounded-lg p-4 space-y-4">
    <div class="flex justify-between items-center">
      <h3 class="text-sm font-semibold text-gray-100"><Icon name="pencil" :size="16" /> 文本属性</h3>
      <button @click="ctx.selectedIds = []" class="text-xs text-gray-500 hover:text-gray-300">取消选中</button>
    </div>
    <div class="flex items-center gap-2 flex-wrap">
      <button @click="ctx.textToImage(id)" :title="imageSlot ? '图片坑位：换成图片框后上传' : '按这段文字生成图片框'"
              class="px-2.5 py-1.5 rounded btn btn-secondary btn-sm">
        <Icon name="image" :size="14" /> 换成图片
      </button>
      <span v-if="imageSlot" class="text-[11px] text-gray-400"><Icon name="image" :size="14" />位 · 模板留的图片坑位</span>
      <span v-else class="text-[11px] text-gray-500">Ctrl+Z 可退回文字</span>
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">文本内容</label>
      <textarea :value="content" @input="ctx.setElProp('content', ($event.target as HTMLTextAreaElement).value)" rows="3"
                class="input w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-gray-200 resize-y focus:border-amber-500"></textarea>
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">字体</label>
      <FontSelect :value="fontFamily || baseFontsStack" :groups="fontGroups" :recent-options="recentFontOptions" :on-change="actions.applyElementFont" />
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-xs text-gray-400 mb-1">字重</label>
        <select :value="String(fontWeight || '400')" @change="ctx.setElProp('fontWeight', ($event.target as HTMLSelectElement).value)"
                class="input w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-gray-200 focus:border-amber-500">
          <option value="300">Light</option>
          <option value="400">Regular</option>
          <option value="500">Medium</option>
          <option value="700">Bold</option>
          <option value="900">Black</option>
        </select>
      </div>
      <div>
        <label class="block text-xs text-gray-400 mb-1">字号 ({{ fontSize }})</label>
        <input type="number" min="1" :value="fontSize" @input="ctx.setNumProp('fontSize', $event)"
               class="input w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-gray-200 focus:border-amber-500" />
      </div>
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">对齐</label>
      <div class="flex gap-1 bg-gray-800 rounded p-1">
        <button v-for="align in ['left', 'center', 'right']" :key="align" @click="ctx.setElProp('textAlign', align)"
                class="flex-1 py-1 rounded text-xs"
                :class="textAlign === align ? 'bg-amber-500/20 text-amber-200 font-medium' : 'text-gray-400 hover:text-white'">
          <Icon :name="align === 'left' ? 'align-left' : align === 'center' ? 'align-center' : 'align-right'" :size="14" />
        </button>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-xs text-gray-400 mb-1">字间距 ({{ letterSpacing || 0 }}px)</label>
        <input type="range" min="-5" max="20" step="0.5" :value="letterSpacing || 0"
               @input="ctx.setFloatProp('letterSpacing', $event)" class="w-full accent-amber-500" />
      </div>
      <div>
        <label class="block text-xs text-gray-400 mb-1">行高 ({{ lineHeight || 1.2 }})</label>
        <input type="range" min="0.8" max="3" step="0.1" :value="lineHeight || 1.2"
               @input="ctx.setFloatProp('lineHeight', $event)" class="w-full accent-amber-500" />
      </div>
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">文字颜色</label>
      <ColorSwatchRow :colors="textColors" :current="color" :recent-colors="recentColors"
                      :custom-bg="color || '#000000'" :custom-value="color || '#000000'"
                      container-class="flex flex-wrap gap-2 items-center"
                      custom-class="relative w-6 h-6 rounded border border-gray-600 overflow-hidden cursor-pointer"
                      :on-pick="pickColor" :on-custom-input="customColorInput" :on-custom-change="actions.noteColor" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import FontSelect from './FontSelect.vue'
import ColorSwatchRow from './ColorSwatchRow.vue'
import type { buildFontGroups } from '../../utils/fontRegistry'
import type { PropertiesPanelCtx, PropertiesPanelActions } from './panelCtx'

const props = defineProps<{
  ctx: PropertiesPanelCtx
  actions: PropertiesPanelActions
  id: string
  content?: string
  fontFamily?: string
  fontWeight?: string | number
  fontSize?: number
  textAlign?: string
  letterSpacing?: number
  lineHeight?: number
  color?: string
  imageSlot?: string
  textColors: string[]
  recentColors: string[]
  recentFontOptions: { stack: string; label: string }[]
  fontGroups: ReturnType<typeof buildFontGroups>
  baseFontsStack: string
}>()

// 稳定回调（setup 建一次）：内联箭头会每帧换身份、击穿 ColorSwatchRow 的跳过
const pickColor = (c: string) => props.actions.applyElColor('color', c)
const customColorInput = (c: string) => props.actions.customElColorInput('color', c)
</script>
