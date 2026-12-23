<!-- src/components/panels/ShapePropsCard.vue -->
<!-- 形状属性卡（线条 / 色块 / 圆形）。数据走窄 props：拖拽改 x/y 时整卡跳过 patch，
     取色时只有本卡重渲染（性能 Round2 #9）。 -->
<template>
  <div class="border border-gray-700 bg-gray-800/30 rounded-lg p-4 space-y-4">
    <div class="flex justify-between items-center">
      <h3 class="text-sm font-semibold text-gray-100"><Icon :name="icon" :size="16" /> {{ summary }}属性</h3>
      <button @click="ctx.selectedIds = []" class="text-xs text-gray-500 hover:text-gray-300">取消选中</button>
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">填充颜色</label>
      <ColorSwatchRow :colors="textColors" :current="fill" :recent-colors="recentColors"
                      :custom-bg="customColorCss" :custom-value="customColorCss"
                      container-class="flex flex-wrap gap-2 items-center"
                      custom-class="relative w-6 h-6 rounded border border-gray-600 overflow-hidden cursor-pointer"
                      :on-pick="pickFill" :on-custom-input="customFillInput" :on-custom-change="actions.noteColor" />
      <p v-if="!fill || fill === 'transparent'" class="text-[11px] text-gray-500 mt-1">
        这条元素当前没填充色（靠描边显示）：点色块会给它铺上实色，Ctrl+Z 可退回。
      </p>
    </div>
    <div v-if="shapeKind === 'line'">
      <label class="block text-xs text-gray-400 mb-1">线条粗细 ({{ Math.round(height) || 2 }}px)</label>
      <input type="range" min="1" max="24" step="1" :value="Math.round(height) || 2"
             @input="ctx.setLineWidth($event)" class="w-full accent-amber-500" />
    </div>
    <div v-if="shapeKind !== 'circle'">
      <label class="block text-xs text-gray-400 mb-1">圆角 ({{ Math.round(borderRadius ?? NaN) || 0 }}px)</label>
      <input type="range" min="0" max="999" step="1" :value="Math.round(borderRadius ?? NaN) || 0"
             @input="ctx.setNumProp('borderRadius', $event)" class="w-full accent-amber-500" />
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">不透明度 ({{ Math.round((opacity ?? 1) * 100) }}%)</label>
      <input type="range" min="0" max="1" step="0.05" :value="opacity ?? 1"
             @input="ctx.setFloatProp('opacity', $event)" class="w-full accent-amber-500" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import ColorSwatchRow from './ColorSwatchRow.vue'
import type { IconName } from '../../utils/iconPaths'
import type { PropertiesPanelCtx, PropertiesPanelActions } from './panelCtx'

const props = defineProps<{
  ctx: PropertiesPanelCtx
  actions: PropertiesPanelActions
  icon: IconName
  summary: string
  fill?: string
  shapeKind?: string
  height: number
  borderRadius?: number
  opacity?: number
  /** 取色框生效色（父组件经 shapeColorCss 归一：透底回落描边色、大写 hex 转小写） */
  customColorCss: string
  textColors: string[]
  recentColors: string[]
}>()

const pickFill = (c: string) => props.actions.applyElColor('fill', c)
const customFillInput = (c: string) => props.actions.customElColorInput('fill', c)
</script>
