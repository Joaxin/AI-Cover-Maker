<!-- src/components/panels/ShadowCard.vue -->
<!-- 阴影卡（文字/图片/形状 schema 均支持 shadow；overlay 无此字段不显示）。
     写入走 setElProp('shadow', …) 同一 override 通道：可撤销、进暂存；
     关闭写 null 而非 undefined（JSON 暂存会丢 undefined 键，刷新后模板阴影会复活）。
     数据走窄 props（原语）：拖拽改 x/y 时整卡跳过 patch（性能 Round2 #9）。 -->
<template>
  <div class="border border-gray-700 bg-gray-800/30 rounded-lg p-4 space-y-3">
    <div class="flex items-center gap-2">
      <h3 class="text-sm font-semibold text-gray-100"><Icon name="layers" :size="16" /> 阴影</h3>
      <span v-if="hasShadow" class="w-8 h-5 rounded bg-gray-200 shrink-0" :style="{ boxShadow: `${offsetX}px ${offsetY}px ${blur}px ${color}` }" title="阴影预览"></span>
      <span class="flex-1"></span>
      <button role="switch" :aria-checked="hasShadow" @click="actions.toggleShadow(!hasShadow)"
              class="relative w-10 h-[22px] rounded-full transition-colors cursor-pointer shrink-0"
              :class="hasShadow ? 'bg-amber-500' : 'bg-gray-700 hover:bg-gray-600'"
              :title="hasShadow ? '关闭阴影（移除，Ctrl+Z 可退回）' : '添加阴影'">
        <span class="absolute top-[3px] w-4 h-4 rounded-full bg-white transition-all" :class="hasShadow ? 'left-[21px]' : 'left-[3px]'"></span>
      </button>
    </div>
    <template v-if="hasShadow">
      <label v-for="row in SHADOW_ROWS" :key="row.key" class="text-xs text-gray-400 flex flex-col gap-1">{{ row.label }}（{{ rowValue(row.key) }}px）
        <div class="flex items-center gap-2">
          <input type="range" :min="row.min" :max="row.max" step="1" :value="rowValue(row.key)"
                 @input="actions.setShadowNum(row.key, $event)" class="flex-1 accent-amber-500" />
          <input type="number" :min="row.min" :value="rowValue(row.key)" @input="actions.setShadowNum(row.key, $event)"
                 class="input w-16 bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500" />
        </div>
      </label>
      <div>
        <label class="block text-xs text-gray-400 mb-1">阴影颜色</label>
        <RecentColorRow :colors="recentColors" :current="color" @pick="actions.applyShadowColor" />
        <div class="flex items-center gap-2">
          <div class="relative w-6 h-6 rounded border border-gray-600 overflow-hidden cursor-pointer shrink-0" :style="{ background: color }">
            <input type="color" :value="hex" @input="actions.onShadowColorInput" @change="actions.onShadowColorChange"
                   class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
            <div class="absolute inset-0 flex items-center justify-center text-[11px] text-white mix-blend-difference pointer-events-none">+</div>
          </div>
          <span class="text-[11px] font-mono text-gray-500 truncate">{{ color }}</span>
        </div>
        <label class="text-xs text-gray-400 flex flex-col gap-1 mt-2">不透明度（{{ alpha }}%）
          <input type="range" min="0" max="100" step="1" :value="alpha" @input="actions.setShadowAlpha" @change="actions.onShadowColorChange" class="w-full accent-amber-500" />
        </label>
      </div>
    </template>
    <p v-else class="text-xs text-gray-500">无阴影。打开开关即添加（偏移 0/4、模糊 12），再拖滑杆微调。</p>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import RecentColorRow from './RecentColorRow.vue'
import type { PropertiesPanelActions } from './panelCtx'

const props = defineProps<{
  actions: PropertiesPanelActions
  hasShadow: boolean
  offsetX: number
  offsetY: number
  blur: number
  color: string
  /** 取色器 hex 与不透明度（父组件自 color 拆解，见 PropertiesPanel 阴影逻辑） */
  hex: string
  alpha: number
  recentColors: string[]
}>()

const SHADOW_ROWS: { key: 'offsetX' | 'offsetY' | 'blur'; label: string; min: number; max: number }[] = [
  { key: 'offsetX', label: '水平偏移 X', min: -60, max: 60 },
  { key: 'offsetY', label: '垂直偏移 Y', min: -60, max: 60 },
  { key: 'blur', label: '模糊', min: 0, max: 100 },
]
function rowValue(key: 'offsetX' | 'offsetY' | 'blur'): number {
  return key === 'offsetX' ? props.offsetX : key === 'offsetY' ? props.offsetY : props.blur
}
</script>
