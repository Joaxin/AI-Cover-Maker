<!-- src/components/panels/ColorSwatchRow.vue -->
<!-- 颜色行（最近色 + 色板 + 自定义取色 [+ 屏幕取色]）：文字色/填充色/风格 token 三处共用，
     视觉差异（间距、自定义框边框、title）由 props 还原原样。数据走窄 props：取色拖动时
     只有当前色真变的那行重渲染（性能 Round2 #9）。记录最近色的时机由调用方经回调决定，
     与原实现一致：色板点击即记录、取色器 @change（关闭时）才记录。 -->
<template>
  <div>
    <RecentColorRow :colors="recentColors" :current="current" @pick="onPick" />
    <div :class="containerClass">
      <button v-for="c in colors" :key="c" @click="onPick(c)" :title="showSwatchTitle ? c : undefined"
              class="w-6 h-6 rounded border-2 transition duration-150"
              :class="current === c ? 'border-white scale-110' : 'border-gray-600'"
              :style="{ background: c }"></button>
      <div :class="customClass" :style="{ background: customBg }" :title="customTitle">
        <input type="color" :value="customValue" @input="onCustomInput(($event.target as HTMLInputElement).value)" @change="onCustomChange(($event.target as HTMLInputElement).value)"
               class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
        <div class="absolute inset-0 flex items-center justify-center text-[11px] text-white mix-blend-difference pointer-events-none">+</div>
      </div>
      <button v-if="eyeDropper" @click="onPickScreen"
              class="w-6 h-6 shrink-0 rounded border border-gray-600 text-gray-400 hover:text-white hover:border-gray-400 transition-colors text-xs cursor-pointer"
              title="从屏幕取色"><Icon name="crosshair" :size="14" /></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import RecentColorRow from './RecentColorRow.vue'

defineProps<{
  /** 色板颜色（身份稳定数组） */
  colors: string[]
  /** 当前生效色：色板高亮与最近行高亮的比较基准 */
  current?: string | null
  recentColors: string[]
  /** 自定义取色框的底色与 input 值（调用方已做 hex 归一/兜底） */
  customBg: string
  customValue: string
  containerClass: string
  customClass: string
  customTitle?: string
  showSwatchTitle?: boolean
  eyeDropper?: boolean
  onPick: (color: string) => void
  onCustomInput: (color: string) => void
  onCustomChange: (color: string) => void
  onPickScreen?: () => void
}>()
</script>
