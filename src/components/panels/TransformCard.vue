<!-- src/components/panels/TransformCard.vue -->
<!-- Transform 数值卡（单选，与 Canvas 双向同步）。数据走窄 props：拖拽时只有本卡
     随 x/y 重渲染，面板其余部分被 props 比较跳过（性能 Round2 #9）。
     X/Y 显示节流：拖拽高频更新时输入框数值至多约 100ms 刷新一次（leading+trailing，
     停手后必达最终值）；只节流显示，不影响落点精度、历史与暂存（写入通道不变）。
     输入框聚焦编辑时立即同步，绝不与用户键入打架；切换选中元素立即同步。 -->
<template>
  <div class="border border-gray-700 rounded-lg p-4 space-y-3 bg-gray-800/30">
    <div class="flex justify-between items-center">
      <h3 class="text-sm font-semibold text-gray-200 cursor-pointer select-none" @click="ctx.transformOpen = !ctx.transformOpen" :title="ctx.transformOpen ? '收起数值编辑' : '展开 X/Y/尺寸/旋转'">
        <span class="text-gray-500"><Icon :name="ctx.transformOpen ? 'chevron-down' : 'chevron-right'" :size="14" /></span> <Icon name="ruler" :size="16" /> Transform
      </h3>
      <button @click="ctx.selectedIds = []" class="text-xs text-gray-500 hover:text-gray-300">取消选中</button>
    </div>
    <template v-if="ctx.transformOpen">
    <div v-if="locked" class="text-xs text-amber-400"><Icon name="lock" :size="14" /> 已锁定，不可编辑几何属性</div>
    <div class="grid grid-cols-2 gap-2" v-else>
      <label class="text-xs text-gray-400 flex flex-col gap-1">X
        <input type="number" :value="Math.round(dispX)" @input="ctx.setNumProp('x', $event)"
               @focus="focused = 'x'" @blur="onBlur"
               class="input bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500" />
      </label>
      <label class="text-xs text-gray-400 flex flex-col gap-1">Y
        <input type="number" :value="Math.round(dispY)" @input="ctx.setNumProp('y', $event)"
               @focus="focused = 'y'" @blur="onBlur"
               class="input bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500" />
      </label>
      <label class="text-xs text-gray-400 flex flex-col gap-1">Width
        <input type="number" min="1" :value="Math.round(width)" @input="ctx.setNumProp('width', $event)" class="input bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500" />
      </label>
      <label class="text-xs text-gray-400 flex flex-col gap-1">Height
        <input type="number" min="1" :value="Math.round(height)" @input="ctx.setNumProp('height', $event)" class="input bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500" />
      </label>
    </div>
    <label v-if="!locked" class="text-xs text-gray-400 flex flex-col gap-1">Rotation（{{ rotation || 0 }}°）
      <div class="flex items-center gap-2">
        <input type="range" min="-180" max="180" step="1" :value="rotation || 0"
               @input="ctx.setNumProp('rotation', $event)" class="flex-1 accent-amber-500" />
        <input type="number" :value="rotation || 0" @input="ctx.setNumProp('rotation', $event)"
               class="input w-16 bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500" />
      </div>
    </label>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import Icon from '../Icon.vue'
import type { PropertiesPanelCtx } from './panelCtx'

const props = defineProps<{
  ctx: PropertiesPanelCtx
  elId: string
  x: number
  y: number
  width: number
  height: number
  rotation?: number
  locked?: boolean
}>()

// X/Y 显示节流（约 100ms）：leading 立即显示、窗口内变化只记最新值、trailing 到期补达。
// 聚焦编辑与切换元素走立即同步，避免显示值与键入/新选中元素脱节。
const THROTTLE_MS = 100
const dispX = ref(props.x)
const dispY = ref(props.y)
const focused = ref<'x' | 'y' | null>(null)
let lastSyncAt = 0
let trailingTimer: ReturnType<typeof setTimeout> | null = null

function syncNow() {
  dispX.value = props.x
  dispY.value = props.y
  lastSyncAt = Date.now()
  if (trailingTimer) { clearTimeout(trailingTimer); trailingTimer = null }
}
function onBlur() {
  focused.value = null
  syncNow()
}
watch(() => props.elId, syncNow)
watch(() => [props.x, props.y] as const, () => {
  // 聚焦中的轴立即跟随键入；另一轴仍可节流，但同卡一起同步成本可忽略且显示一致
  if (focused.value) { syncNow(); return }
  const wait = THROTTLE_MS - (Date.now() - lastSyncAt)
  if (wait <= 0) { syncNow(); return }
  if (!trailingTimer) {
    trailingTimer = setTimeout(() => { trailingTimer = null; syncNow() }, wait)
  }
})
onBeforeUnmount(() => { if (trailingTimer) clearTimeout(trailingTimer) })
</script>
