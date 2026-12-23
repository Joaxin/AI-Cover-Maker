<!-- src/components/panels/StyleCard.vue -->
<!-- 风格页签：配色方案 + token 行 + 种子。token 行走窄 props（TokenStyleRow），
     取色拖动时本卡壳层重渲染、只有当前色真变的那行 patch（性能 Round2 #9）。 -->
<template>
  <!-- 风格变体 -->
  <div class="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
    <h3 class="text-sm font-semibold text-gray-200 mb-3"><Icon name="palette" :size="16" /> 风格变体</h3>
    <div v-if="ctx.colorTokenKeys.length" class="mb-4">
      <div class="flex items-baseline justify-between mb-1.5">
        <label class="text-xs text-gray-400">配色方案</label>
        <button @click="ctx.savePaletteAs" class="text-[11px] text-gray-400 hover:text-amber-300 transition-colors cursor-pointer"
                title="把当前配色存成一套变体（存在本机，刷新不丢）">+ 存为变体</button>
      </div>
      <div class="flex gap-1.5 flex-wrap">
        <button v-for="(p, i) in ctx.allPalettes" :key="p.name + '-' + i" @click="ctx.applyPreset(p)"
                class="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer"
                :class="[
                  ctx.isActivePreset(p) ? 'border-amber-400 bg-amber-500/15 text-amber-100' : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-500',
                  i >= ctx.authorPresetCount ? 'border-dashed' : ''
                ]"
                :title="ctx.paletteTitle(p)">
          <span class="flex -space-x-1">
            <span v-for="[k, c] in Object.entries(p.colors)" :key="k" class="w-3 h-3 rounded-full border border-black/30" :style="{ background: c }"></span>
          </span>
          {{ p.name }}
          <span v-if="i >= ctx.authorPresetCount" @click.stop.prevent="ctx.deletePalette(i - ctx.authorPresetCount)"
                class="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-300 transition-opacity"><Icon name="x" :size="14" /></span>
        </button>
      </div>
      <div v-if="ctx.showPaletteDiff" class="text-[11px] text-gray-500 mt-1.5">
        当前为自定义配色：与「{{ ctx.nearestPalette?.name }}」差 {{ ctx.nearestPalette?.diff }}/{{ ctx.nearestPalette?.total }} 处<span v-if="ctx.nearestPalette?.outsideTouched">，另有 {{ ctx.nearestPalette?.outsideTouched }} 色不在该方案内</span>
      </div>
      <div v-if="ctx.savedPaletteView" class="mt-2 border border-gray-700 rounded p-2 bg-gray-800/40 space-y-1">
        <div class="flex items-baseline gap-2">
          <span class="text-xs text-gray-300">已存「{{ ctx.savedPaletteView.name }}」</span>
          <button @click="ctx.copySavedPalette"
                  class="ml-auto shrink-0 px-2 py-0.5 rounded border border-gray-600 text-[11px] text-gray-300 hover:bg-gray-700 transition-colors cursor-pointer"
                  :class="ctx.paletteCopied ? 'text-green-300 border-green-700' : ''">{{ ctx.paletteCopied ? '已复制' : '复制' }}</button>
        </div>
        <div v-for="r in ctx.savedPaletteView.rows" :key="r.label" class="flex items-center gap-2 text-[11px]">
          <span class="w-3 h-3 rounded-full border border-black/30 shrink-0" :style="{ background: r.hex }"></span>
          <span class="text-gray-400 flex-1">{{ r.label }}</span>
          <span class="font-mono text-gray-300">{{ r.hex }}</span>
        </div>
        <div class="text-[11px] text-gray-500 leading-relaxed">这套已存在本机，刷新不丢；换设备时复制这行带走即可。</div>
      </div>
    </div>
    <div v-if="ctx.activeTemplate?.tokens">
      <div v-for="(group, gKey) in ctx.activeTemplate.tokens" :key="gKey" class="mb-3">
        <TokenStyleRow v-for="(def, kKey) in group" :key="kKey"
                       :actions="actions" :path="`${gKey}.${kKey}`" :group-key="String(gKey)"
                       :label="def.label || String(kKey)" :value="ctx.getTokenVal(`${gKey}.${kKey}`)"
                       :edited="ctx.isTokenEdited(`${gKey}.${kKey}`)"
                       :is-custom="ctx.isCustomColor(String(kKey), def)"
                       :options="def.options" :recent-colors="recentColors"
                       :recent-font-options="recentFontOptions" :eye-dropper-ok="ctx.eyeDropperOk" />
      </div>
    </div>
    <div v-else class="text-xs text-gray-500 italic">当前模板无全局风格变体</div>
    <div v-if="ctx.colorTokenKeys.length" class="text-[11px] text-gray-500 leading-relaxed pt-1 border-t border-gray-800 mt-1">
      临时改色只作用于当前画面；<span v-if="ctx.currentUserPalettes.length">已存的 {{ ctx.currentUserPalettes.length }} 套「我的 · 变体」在本机，刷新不丢</span><span v-else>尚无自存变体</span>。
    </div>
  </div>

  <!-- Seed -->
  <div v-if="ctx.hasRandom" class="pt-2 border-t border-gray-800">
    <div class="flex items-center gap-2">
      <label class="text-xs text-gray-400 shrink-0">种子</label>
      <input type="text" v-model="ctx.seed" class="input flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:border-amber-500" />
      <button @click="ctx.randomizeSeed" class="btn btn-primary btn-sm shrink-0" title="随机换一个种子"><Icon name="dices" :size="14" /></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'
import TokenStyleRow from './TokenStyleRow.vue'
import type { PropertiesPanelCtx, PropertiesPanelActions } from './panelCtx'

defineProps<{
  ctx: PropertiesPanelCtx
  actions: PropertiesPanelActions
  recentColors: string[]
  recentFontOptions: { stack: string; label: string }[]
}>()
</script>
