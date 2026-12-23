<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icon">
    <path v-for="(d, i) in ICON_PATHS[name]" :key="i" :d="d" :fill="filled ? 'currentColor' : 'none'" />
  </svg>
</template>

<script setup lang="ts">
import { ICON_PATHS, type IconName } from '../utils/iconPaths'

// 线性图标：尺寸只用 14（小按钮/行内）/ 16（默认）/ 18（标题）三档；
// 画布锁徽标等随缩放场景可传 '1em' 跟随字号。颜色一律 currentColor，实心仅收藏星标等状态位。
withDefaults(defineProps<{ name: IconName; size?: number | string; filled?: boolean }>(), { size: 16 })
</script>

<style scoped>
.icon { display: inline-block; vertical-align: -0.125em; flex-shrink: 0; }
</style>
