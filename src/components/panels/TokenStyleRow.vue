<!-- src/components/panels/TokenStyleRow.vue -->
<!-- 风格 token 单行（颜色或字体）。数据走窄 props：取色拖动时只有当前色真变的那行
     重渲染，其余 token 行被 props 比较跳过（性能 Round2 #9）。
     字体分组 buildFontGroups 结果按 (当前值, options 身份) 备忘，不逐帧重建。 -->
<template>
  <div class="mb-2">
    <div class="flex items-baseline gap-2 mb-1">
      <label class="text-xs text-gray-400">{{ label }}</label>
      <template v-if="edited">
        <span class="text-[11px] text-amber-300 shrink-0">已改</span>
        <button @click="actions.revertToken(path)" :title="`仅还原这一${groupKey === 'fonts' ? '个字体' : '个颜色'}回模板原值`"
                class="shrink-0 px-1.5 py-0.5 rounded border border-gray-600 text-[11px] text-gray-400 hover:text-white hover:border-gray-400 cursor-pointer leading-none"><Icon name="rotate-ccw" :size="14" /></button>
      </template>
      <span v-if="groupKey === 'colors'" class="ml-auto text-[11px] font-mono text-gray-500">{{ value }}</span>
    </div>
    <ColorSwatchRow v-if="groupKey === 'colors'" :colors="options" :current="value" :recent-colors="recentColors"
                    :custom-bg="value || '#000000'" :custom-value="value || '#000000'"
                    container-class="flex gap-1 flex-wrap items-center"
                    :custom-class="`relative w-6 h-6 rounded border-2 overflow-hidden shrink-0 ${isCustom ? 'border-amber-400' : 'border-gray-600'}`"
                    :custom-title="'自定义取色（当前 ' + (value || '无') + '）'"
                    show-swatch-title :eye-dropper="eyeDropperOk"
                    :on-pick="pickColor" :on-custom-input="customColorInput" :on-custom-change="actions.noteColor" :on-pick-screen="pickScreen" />
    <FontSelect v-else-if="groupKey === 'fonts'" :value="value" :groups="fontGroups" :recent-options="recentFontOptions" :on-change="applyFont" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../Icon.vue'
import ColorSwatchRow from './ColorSwatchRow.vue'
import FontSelect from './FontSelect.vue'
import { buildFontGroups } from '../../utils/fontRegistry'
import type { PropertiesPanelActions } from './panelCtx'

const props = defineProps<{
  actions: PropertiesPanelActions
  /** token 路径，如 colors.bg / fonts.display */
  path: string
  groupKey: string
  label: string
  value?: string
  edited: boolean
  /** 当前色不在模板 options 内（自定义取色框描边提示） */
  isCustom: boolean
  options: string[]
  recentColors: string[]
  recentFontOptions: { stack: string; label: string }[]
  eyeDropperOk: boolean
}>()

const pickColor = (c: string) => props.actions.applyTokenColor(props.path, c)
const customColorInput = (c: string) => props.actions.customTokenColorInput(props.path, c)
const pickScreen = () => { void props.actions.pickScreen(props.path) }
const applyFont = (stack: string) => props.actions.applyTokenFont(props.path, stack)

// buildFontGroups 是 (当前值, options) 的纯函数：备忘后身份稳定，FontSelect 得以跳过 patch
let groupsCache: { value: string | undefined; options: string[]; groups: ReturnType<typeof buildFontGroups> } | null = null
const fontGroups = computed(() => {
  if (groupsCache && groupsCache.value === props.value && groupsCache.options === props.options) {
    return groupsCache.groups
  }
  const groups = buildFontGroups(props.value, props.options)
  groupsCache = { value: props.value, options: props.options, groups }
  return groups
})
</script>
