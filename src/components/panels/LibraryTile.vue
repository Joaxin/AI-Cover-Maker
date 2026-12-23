<!-- src/components/panels/LibraryTile.vue -->
<!-- 模板库单张卡片（自 LibraryPanel 抽出）。抽组件的性能意义：
     thumbFor 只在本组件的 computed 里调一次，本 tile 只订阅自己那张缩略图的键；
     某张图到达时只有对应 tile 重渲染，左栏其余几百张不动。
     父组件只传 tpl/selected/starred 等稳定 props，回调走 emit 回父组件的稳定函数。
     content-visibility:auto 让屏外 tile 跳过渲染/布局，contain-intrinsic-size 给
     占位高度防滚动条跳动（auto 关键字会记住首次渲染的真实高度）。 -->
<template>
  <!-- 折叠分类行内迷你图 -->
  <img v-if="variant === 'mini'" :key="tpl.id" :src="src" :data-thumb-id="tpl.id" :title="tpl.name" :alt="tpl.name"
       @click.stop="emit('pick', tpl)"
       class="w-6 h-[30px] object-contain rounded-sm bg-gray-800 border cursor-pointer transition-colors duration-150"
       :class="selected ? 'border-amber-500' : 'border-gray-800 hover:border-gray-600'" />
  <!-- 过滤视图：名称在卡片内 -->
  <div v-else-if="variant === 'filter'" class="library-tile relative group" :style="intrinsicStyle">
    <button @click="emit('pick', tpl)"
            class="w-full text-left bg-gray-800 rounded-lg overflow-hidden border-2 transition-colors duration-150 hover:border-amber-500/70 cursor-pointer"
            :class="{ 'border-amber-500 ring-2 ring-amber-500/40': selected }">
      <div class="thumb-frame" :style="frameStyle">
        <img :key="tpl.id" :src="src" :data-thumb-id="tpl.id" class="thumb-img w-full h-full object-contain" :alt="tpl.name" />
      </div>
      <div class="px-2 py-1 text-xs text-gray-300 truncate">{{ tpl.name }}</div>
    </button>
    <button @click.stop="emit('toggleStar', tpl.id)" :title="starred ? '取消收藏' : '收藏（置顶到「收藏」）'"
            class="absolute top-1 left-1 w-5 h-5 grid place-items-center rounded bg-gray-900/85 border text-[11px] transition-colors cursor-pointer"
            :class="starred ? 'border-amber-500 text-amber-400' : 'border-gray-700 text-gray-500 hover:text-amber-300 opacity-25 group-hover:opacity-100'"><Icon name="star" :size="14" :filled="starred" /></button>
  </div>
  <!-- 搜索 / 分类 / 收藏 / 我的模板：名称在帧下，搜索多一行命中片段 -->
  <div v-else class="library-tile relative group" :class="{ 'ut-tile': variant === 'user' }" :style="intrinsicStyle">
    <button @click="emit('pick', tpl)" class="w-full text-left cursor-pointer">
      <div class="thumb-frame rounded transition-colors duration-150" :style="frameStyle"
           :class="[variant === 'search' ? 'border-2' : 'border',
                    selected ? 'border-amber-500 ring-2 ring-amber-500/40' : 'border-gray-800 group-hover:border-amber-500/70']">
        <img :key="tpl.id" :src="src" :data-thumb-id="tpl.id" :alt="tpl.name" class="thumb-img w-full h-full object-contain" />
      </div>
      <div v-if="variant === 'search'" class="text-[11px] text-gray-300 truncate group-hover:text-white">{{ tpl.name }}</div>
      <div v-else class="text-[11px] text-gray-500 truncate group-hover:text-gray-300">{{ tpl.name }}</div>
      <div v-if="variant === 'search'" class="text-[11px] text-gray-500 truncate" :title="snippet">{{ snippet }}</div>
    </button>
    <template v-if="variant === 'user'">
      <button @click.stop="emit('remove', tpl)" title="删除"
              class="absolute top-1 right-1 hidden group-hover:flex w-5 h-5 items-center justify-center rounded bg-gray-900/85 border border-gray-700 text-[11px] text-gray-300 hover:text-white hover:border-red-500 cursor-pointer"><Icon name="x" :size="14" /></button>
      <button @click.stop="emit('exportTpl', tpl)" title="导出备份文件"
              class="absolute top-1 right-7 hidden group-hover:flex w-5 h-5 items-center justify-center rounded bg-gray-900/85 border border-gray-700 text-[11px] text-gray-300 hover:text-white hover:border-amber-500/70 cursor-pointer"><Icon name="download" :size="14" /></button>
    </template>
    <button v-else-if="starMode === 'remove'" @click.stop="emit('toggleStar', tpl.id)" title="取消收藏"
            class="absolute top-1 left-1 w-5 h-5 grid place-items-center rounded bg-gray-900/85 border border-amber-500 text-amber-400 cursor-pointer"><Icon name="star" :size="14" filled /></button>
    <button v-else @click.stop="emit('toggleStar', tpl.id)" :title="starred ? '取消收藏' : '收藏（置顶到「收藏」）'"
            class="absolute top-1 left-1 w-5 h-5 grid place-items-center rounded bg-gray-900/85 border text-[11px] transition-colors cursor-pointer"
            :class="starred ? 'border-amber-500 text-amber-400' : 'border-gray-700 text-gray-500 hover:text-amber-300 opacity-25 group-hover:opacity-100'"><Icon name="star" :size="14" :filled="starred" /></button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../Icon.vue'
import { thumbFrameStyle } from '../../composables/useThumbnails'
import type { Template } from '@/types/types'

const props = withDefaults(defineProps<{
  tpl: Template
  /** 取图函数（App 的 thumbFor）：只在本 tile 的 computed 里调一次 */
  thumbFor: (tpl: Template) => string
  selected: boolean
  starred?: boolean
  variant: 'search' | 'grouped' | 'user' | 'filter' | 'mini'
  /** 搜索命中片段（variant=search） */
  snippet?: string
  /** 收藏按钮形态：toggle=收藏/取消切换，remove=收藏区内只取消 */
  starMode?: 'toggle' | 'remove'
}>(), { starred: false, snippet: '', starMode: 'toggle' })

const emit = defineEmits<{
  pick: [tpl: Template]
  toggleStar: [id: string]
  remove: [tpl: Template]
  exportTpl: [tpl: Template]
}>()

/** 本 tile 唯一订阅点：只跟踪自己这张缩略图，别的图到达不唤醒本 tile */
const src = computed(() => props.thumbFor(props.tpl))
const frameStyle = computed(() => thumbFrameStyle(props.tpl))
/** content-visibility 占位高度估算（按变体行数粗估，渲染过一次后浏览器记住真实高度） */
const intrinsicStyle = computed(() => ({
  containIntrinsicSize: props.variant === 'search' ? 'auto 172px' : props.variant === 'filter' ? 'auto 156px' : 'auto 144px',
}))
</script>

<style scoped>
/* 屏外 tile 跳过内容渲染与布局（424 张列表滚动长任务大减）；
   contain-intrinsic-size 由 intrinsicStyle 按变体注入占位高度，防滚动条跳动 */
.library-tile {
  content-visibility: auto;
}
</style>
