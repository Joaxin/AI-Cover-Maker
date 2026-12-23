<template>
  <!-- 分工（中期档去重）：浮条只管文本排版——字号 / 文本对齐 / 还原此元素，就近贴着元素；
       位置微调、对齐画布、图层、复制删除归顶部操作条（那里有步长选择与多选语义），
       此前两处都有的方向微调垫已撤，功能不丢（操作条 + 方向键）。 -->
  <div v-if="selectedId && showToolbar" class="floating-toolbar" :style="toolbarStyle" @mousedown.stop @click.stop>
    <div v-if="hasPolicy('fontSize')" class="toolbar-group" title="字号">
      <button @click="adjustFontSize(-2)" class="toolbar-btn" title="减小字号">A-</button>
      <span class="text-xs text-gray-400 w-7 text-center tabular-nums">{{ localFontSize }}</span>
      <button @click="adjustFontSize(2)" class="toolbar-btn" title="增大字号">A+</button>
    </div>

    <div v-if="hasPolicy('textAlign')" class="toolbar-group" title="文本对齐（区别于操作条的对齐画布）">
      <button v-for="align in ['left', 'center', 'right']" :key="align" @click="setAlign(align)"
        class="toolbar-btn" :class="{ 'is-active': localAlign === align }"
        :title="align === 'left' ? '文本左对齐' : align === 'center' ? '文本居中' : '文本右对齐'">
        <Icon :name="align === 'left' ? 'align-left' : align === 'center' ? 'align-center' : 'align-right'" :size="14" />
      </button>
    </div>

    <div class="toolbar-sep"></div>
    <button @click="reset" class="toolbar-btn" title="还原此元素到模板原样（只清这一个元素的改动；整张重置在画布底部）"><Icon name="rotate-ccw" :size="14" /> 还原</button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
import type { ResolvedTemplate, UserOverrides } from '@/types/types'
import { getPolicy } from '../utils/editPolicy'
import Icon from './Icon.vue'

const props = defineProps<{
  selectedId: string | null
  template: ResolvedTemplate
  overrides: UserOverrides
  canvasScale: number
  nudgeStep?: number
}>()

// nudgeStep 已由顶部操作条独占（浮条不再做位置微调）；prop 保留兼容父级传参
const emit = defineEmits<{ (e: 'update:overrides', val: UserOverrides): void }>()

const toolbarStyle = ref<Record<string, string>>({})
const showToolbar = ref(false)
const localFontSize = ref(16)
const localAlign = ref('left')

function hasPolicy(key: string) {
  if (!props.selectedId) return false
  const el = props.template.elements.find(e => e.id === props.selectedId)
  if (!el) return false
  const policy = getPolicy(el.type, el.editable)
  return key in policy
}

function visualEl(): Element | null {
  // 外层 wrapper 是未旋转布局盒；旋转元素要取 .element-rot 的 rect 才贴视觉框
  return document.querySelector(`[data-el-id="${props.selectedId}"] .element-rot`)
    || document.querySelector(`[data-el-id="${props.selectedId}"]`)
}

function updatePosition() {
  if (!props.selectedId) return
  nextTick(() => {
    const el = visualEl()
    if (el) {
      const rect = el.getBoundingClientRect()
      toolbarStyle.value = {
        left: `${rect.left + rect.width / 2}px`,
        top: `${rect.top - 10}px`,
        transform: 'translate(-50%, -100%)'
      }
    }
  })
}

watch(() => [props.selectedId, props.canvasScale, props.overrides], () => {
  if (!props.selectedId) { showToolbar.value = false; return }
  const el = props.template.elements.find(e => e.id === props.selectedId)
  if (!el || el.type !== 'text') { showToolbar.value = false; return }

  showToolbar.value = true
  const currentOverrides = props.overrides.elements?.[props.selectedId] || {}
  localFontSize.value = currentOverrides.fontSize || (el as any).fontSize || 16
  localAlign.value = currentOverrides.textAlign || (el as any).textAlign || 'left'
  updatePosition()
}, { immediate: true, deep: true })

function commit() {
  const newOverrides = { ...props.overrides }
  if (!newOverrides.elements) newOverrides.elements = {}
  newOverrides.elements[props.selectedId!] = {
    ...newOverrides.elements[props.selectedId!],
    fontSize: localFontSize.value,
    textAlign: localAlign.value
  }
  emit('update:overrides', newOverrides)
}

function adjustFontSize(delta: number) {
  localFontSize.value = Math.max(8, Math.min(200, localFontSize.value + delta))
  commit()
}

function setAlign(align: string) { localAlign.value = align; commit() }

function reset() {
  const newOverrides = { ...props.overrides }
  if (newOverrides.elements) delete newOverrides.elements[props.selectedId!]
  emit('update:overrides', newOverrides)
}

let resizeObserver: ResizeObserver | null = null
watch(() => props.selectedId, (id) => {
  if (resizeObserver) resizeObserver.disconnect()
  if (id) {
    const el = visualEl()
    if (el) {
      resizeObserver = new ResizeObserver(updatePosition)
      resizeObserver.observe(el)
    }
  }
})
onUnmounted(() => resizeObserver?.disconnect())
</script>

