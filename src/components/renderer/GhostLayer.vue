<template>
  <div class="ghost-layer" :style="clipStyle">
    <div class="content-wrapper" :style="contentWrapperStyle">
      <div v-for="el in els" :key="'gh-' + el.id" class="element-pos absolute" :style="{ ...getPosStyle(el), opacity: .22, filter: 'saturate(.6)' }">
        <div class="element-rot" :style="getRotStyle(el)">
          <div class="element-anim" :class="getAnimClass(el)" :style="getAnimStyle(el)">
            <ElementContent :el="el" />
          </div>
        </div>
      </div>
    </div>
    <div class="ghost-hint">画布外 · 将被裁掉</div>
  </div>
</template>

<script setup lang="ts">
// GhostLayer —— 越界幽灵预览（自 TemplateRenderer.vue 纯搬移，行为不变）。
// canvas-root 之外的兄弟节点，永远不会被 exportCover 截到；clip 反向绕序挖掉画布可视区。
// 会被画布裁掉的元素部分以 22% 透明度浮现在画框外；不截屏、不响应点击。
// 模板不写注释节点：注释+根 div 会成 fragment，多出锚点注释节点，DOM 与搬移前不一致。
// 显隐由父级 v-if 控制（与搬移前根节点 v-if 同义）；内容分支与主画布共用 ElementContent。
import { toRef } from 'vue'
import ElementContent from './ElementContent.vue'
import type { ResolvedElement } from '@/types/types'
import { getPosStyle, getRotStyle, useElementStyle } from '@/composables/useElementStyle'

const props = withDefaults(defineProps<{
  els: ResolvedElement[]
  clipStyle: { clipPath: string }
  contentWrapperStyle: Record<string, string>
  freeze?: boolean
  animPaused?: boolean
}>(), { freeze: false, animPaused: false })

const { getAnimClass, getAnimStyle } = useElementStyle(() => props.freeze, toRef(props, 'animPaused'))
</script>

<style scoped>
/* 与 TemplateRenderer 的 .element-anim 同规则：scoped 样式不跨组件边界，
   幽灵层内的 anim 层须在本组件再声明一次，高度链 pos→rot→anim→内容层才不断 */
.element-anim { width: 100%; height: 100%; }
/* 越界幽灵层：与 canvas-root 同坐标空间，clip 挖掉画布区后只剩画框外的元素副本可见 */
.ghost-layer { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 4; }
.ghost-hint { position: absolute; top: -26px; right: 0; font-size: 12px; line-height: 1.4; color: #94a3b8; background: rgba(15, 23, 42, 0.88); border: 1px dashed #475569; border-radius: 4px; padding: 1px 7px; white-space: nowrap; }
</style>
