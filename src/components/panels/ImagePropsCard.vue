<!-- src/components/panels/ImagePropsCard.vue -->
<!-- 图片属性卡（Image Element 一等公民：替换 / Fit / objectFit）。元素数据走窄 props，
     素材库等面板字段经 ctx 在本卡渲染时读取——只订阅本卡真正读的字段，
     拖拽改 x/y 时整卡跳过 patch（性能 Round2 #9）。 -->
<template>
  <div class="border border-gray-700 bg-gray-800/30 rounded-lg p-4 space-y-3">
    <div class="flex items-center gap-2">
      <h3 class="text-sm font-semibold text-gray-100"><Icon name="image" :size="16" /> 图片</h3>
      <button v-if="isSvg" @click="ctx.svgSizeHelp = true" class="w-5 h-5 shrink-0 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 text-[11px] leading-none"
              title="SVG 怎么改大小？">?</button>
    </div>
    <button v-if="isSvg" @click="ctx.svgEditor = { id: elId, src }"
            class="w-full px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded text-xs text-white">
      <Icon name="pencil" :size="14" /> 预览 / 编辑 SVG 源码（含让 AI 改图）
    </button>
    <div class="flex gap-2">
      <label class="btn btn-primary flex-1">
        <Icon name="upload" :size="14" /> 替换图片（上传）
        <input type="file" accept="image/*" class="hidden" @change="ctx.onImageUpload" />
      </label>
      <button @click="ctx.fitImageToCanvas()" class="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded text-xs">铺满画布</button>
    </div>
    <div class="flex gap-2">
      <input v-model="ctx.imageUrlInput" placeholder="或输入图片 URL…" class="input flex-1 min-w-0 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:border-amber-500" />
      <button @click="ctx.applyImageUrl()" class="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-xs shrink-0">应用</button>
      <button v-if="ctx.assetsOn" @click="ctx.saveUrlToAssets()" :disabled="!ctx.imageUrlInput.trim() || ctx.assetBusy"
              class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 disabled:opacity-45 rounded text-xs text-white shrink-0"
              title="把这张外链图存入素材库，不再依赖外链">存入</button>
    </div>

    <!-- 本地图库：dev 期上传落盘到 public/images/<分类>/，点缩略图即指向该路径 -->
    <div v-if="ctx.assetsOn" class="space-y-2 border-t border-gray-700/60 pt-3">
      <div class="flex items-center gap-2">
        <h4 @click="ctx.assetsOpen = !ctx.assetsOpen" class="text-xs text-gray-400 cursor-pointer select-none">
          <span class="text-gray-500"><Icon :name="ctx.assetsOpen ? 'chevron-down' : 'chevron-right'" :size="14" /></span> <Icon name="image" :size="14" /> 素材库<span v-if="ctx.assetTotal" class="text-gray-500"> · {{ ctx.assetTotal }}</span>
        </h4>
        <span class="flex-1"></span>
        <button @click="ctx.assetHelp = !ctx.assetHelp" class="w-5 h-5 shrink-0 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 text-[11px] leading-none" title="素材库是干什么的？">?</button>
      </div>
      <template v-if="ctx.assetsOpen">
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-400 shrink-0">存入</span>
          <select v-model="ctx.assetCategory" class="input flex-1 min-w-0 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-200 focus:border-amber-500">
            <option v-for="c in ctx.assetCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <button @click="ctx.loadAssets()" class="shrink-0 px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-xs" title="重新读取素材库"><Icon name="refresh-cw" :size="14" /></button>
        </div>
        <div v-if="ctx.assetTotal" class="nice-scroll max-h-48 overflow-y-auto space-y-2 pr-1">
          <div v-for="g in ctx.assetGroups" :key="g.category">
            <div class="text-[11px] text-gray-500 mb-1"><Icon name="folder" :size="14" /> {{ ctx.assetCatName(g.category) }} · {{ g.files.length }}</div>
            <div class="grid grid-cols-3 gap-1.5">
              <img v-for="a in g.files" :key="a.url" :src="a.url" :alt="a.name" :title="`/images/${g.category ? g.category + '/' : ''}${a.name}`"
                   @click="ctx.pickAsset(a.url)"
                   class="w-full h-14 object-cover rounded border cursor-pointer bg-gray-800 transition-colors duration-150"
                   :class="src === a.url ? 'border-amber-400' : 'border-gray-700 hover:border-gray-500'" />
            </div>
          </div>
        </div>
        <div v-else class="text-xs text-gray-500">素材库还是空的：上传第一张图后会出现在这里。</div>
      </template>
      <p v-if="ctx.assetBusy" class="text-xs text-gray-400">正在存入素材库…</p>
      <p v-else-if="ctx.assetNote" class="text-xs text-gray-500 break-all">{{ ctx.assetNote }}</p>
    </div>
    <p v-else class="text-xs text-gray-500">当前是打包版：上传的图片只在本会话有效，刷新后需重新上传。</p>
    <div class="grid grid-cols-2 gap-2">
      <label class="text-xs text-gray-400 flex flex-col gap-1">填充方式
        <select :value="objectFit || 'cover'" @change="ctx.setElProp('objectFit', ($event.target as HTMLSelectElement).value)" class="input bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500">
          <option value="cover">cover 裁切填满</option>
          <option value="contain">contain 完整显示</option>
          <option value="fill">fill 拉伸</option>
        </select>
      </label>
      <label class="text-xs text-gray-400 flex flex-col gap-1">焦点位置
        <select :value="objectPosition || 'center'" @change="ctx.setElProp('objectPosition', ($event.target as HTMLSelectElement).value)" class="input bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500">
          <option value="center">center</option>
          <option value="top">top</option>
          <option value="bottom">bottom</option>
          <option value="left">left</option>
          <option value="right">right</option>
          <option value="50% 25%">50% 25%</option>
          <option value="50% 75%">50% 75%</option>
        </select>
      </label>
    </div>
    <label class="text-xs text-gray-400 flex flex-col gap-1">圆角（{{ borderRadius || 0 }}px）
      <div class="flex items-center gap-2">
        <input type="range" min="0" :max="Math.max(1, Math.round(Math.min(width, height) / 2))" step="1"
               :value="borderRadius || 0" @input="ctx.setNumProp('borderRadius', $event)" class="flex-1 accent-amber-500" />
        <input type="number" min="0" :value="borderRadius || 0" @input="ctx.setNumProp('borderRadius', $event)"
               class="input w-16 bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-200 focus:border-amber-500" />
      </div>
    </label>
    <p class="text-xs text-gray-500">替换图片会保留位置 / 尺寸 / 旋转 / 层级。</p>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import type { PropertiesPanelCtx } from './panelCtx'

defineProps<{
  ctx: PropertiesPanelCtx
  elId: string
  src: string
  isSvg: boolean
  objectFit?: string
  objectPosition?: string
  borderRadius?: number
  width: number
  height: number
}>()
</script>
