<template>
  <div v-if="el.type === 'text'" class="element-text whitespace-pre-wrap select-none" :style="getTextStyle(el)"><SymbolText :text="el.content" :shadow="el.shadow || null" :bold="isBoldText(el)" :letter-spacing="el.letterSpacing || 0" :mono="isMonoText(el)" /></div>
  <img v-else-if="el.type === 'image'" :src="el.src" class="element-image block select-none" :class="{ 'img-broken': broken }" :style="getImageStyle(el)" draggable="false"
       @error="emit('image-broken', true)" @load="emit('image-broken', false)" />
  <div v-else-if="el.type === 'shape'" class="element-sh" :style="getShapeStyle(el)"></div>
  <div v-else-if="el.type === 'overlay'" class="element-overlay" :style="getOverlayStyle(el)"></div>
</template>

<script setup lang="ts">
// ElementContent —— 单个元素的内容层（text/image/shape/overlay，自 TemplateRenderer.vue 纯搬移）。
// 多根 fragment 是刻意的：不新增包裹节点，渲染出的 DOM 与搬移前逐节点一致
// （.element-text 仍是 .element-anim 的直属子节点，导出/溢出检测/HTML 导出选择器不受影响）。
// 主画布与越界幽灵层共用本组件，杜绝两处内容分支漂移；幽灵层不传 broken、不监听
// image-broken，其图片 error/load 与搬移前一样无副作用。
import SymbolText from '../SymbolText.vue'
import type { ResolvedElement } from '@/types/types'
import { getImageStyle, getOverlayStyle, getShapeStyle, getTextStyle, isBoldText, isMonoText } from '@/composables/useElementStyle'

withDefaults(defineProps<{
  el: ResolvedElement
  /** 图片加载失败占位（仅主画布传入） */
  broken?: boolean
}>(), { broken: false })

const emit = defineEmits<{
  (e: 'image-broken', broken: boolean): void
}>()
</script>

<style scoped>
/* 缺图占位：纯渐变实现，不含 url()，导出时不会被当作待取资源 */
.img-broken {
  background-color: #e2e8f0;
  background-image: repeating-linear-gradient(45deg,
    rgba(220, 38, 38, 0.22) 0 12px, rgba(220, 38, 38, 0) 12px 24px);
}
</style>
