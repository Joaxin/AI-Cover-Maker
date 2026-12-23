<!-- src/components/panels/PropertiesPanel.vue -->
<!-- 右侧属性栏（元素/文案/风格三页签）：状态与动作全部由 App 经 ctx 注入（见 panelCtx.ts），
     本组件只做壳层组装与面板本地状态（最近色/字体、阴影派生）；各卡片拆为子组件并只收
     窄 props，拖拽/打字/取色时未变卡片被 Vue 跳过 patch，不再整片重渲染（性能 Round2 #9）。
     根节点仍是 aside.panel-right，DOM 层级与拆分前一致（颜色行多一层无样式包裹 div）。 -->
<template>
<!-- 右侧：属性面板 -->
<aside v-show="!ctx.focusMode || ctx.focusPanel" :class="[ctx.sidebarClass, ctx.focusMode ? 'fixed inset-y-0 right-0 z-30 shadow-2xl' : 'shrink-0']" class="panel-right bg-gray-900 border-l border-gray-800 flex flex-col overflow-hidden">
  <div v-memo="[]" class="p-4 border-b border-gray-800 flex justify-between items-center">
    <h2 class="text-lg font-semibold"><Icon name="sliders" :size="18" /> 属性控制</h2>
    <button @click="ctx.showDevModal = true" class="btn btn-secondary btn-sm" title="备份、AI 复刻、模板管理与历史"><Icon name="settings" :size="14" /> 高级功能</button>
    <button class="panel-close-btn" @click="ctx.closePanels" title="关闭属性面板"><Icon name="x" :size="16" /></button>
  </div>
  <!-- 分区：元素（选中即直达）/ 风格（配色·字体·种子） -->
  <div v-memo="[ctx.propTabs, ctx.propTab]" class="flex gap-1 px-4 pt-2 border-b border-gray-800">
    <button v-for="t in ctx.propTabs" :key="t.id" @click="ctx.switchPropTab(t.id)"
            class="flex-1 px-2 py-2 text-xs rounded-t border-b-2 transition-colors cursor-pointer"
            :class="ctx.propTab === t.id ? 'text-white border-amber-500 bg-gray-800/60' : 'text-gray-400 border-transparent hover:text-gray-200'">
      <Icon :name="t.icon" :size="14" /> {{ t.label }}
    </button>
  </div>
  <div :ref="ctx.setPropScrollRef" class="nice-scroll flex-1 overflow-y-auto p-4 space-y-4">

    <template v-if="ctx.propTab === 'copy'">
      <div v-memo="[ctx.copyEditedCount, ctx.copySlots.length]" class="border border-gray-700 bg-gray-800/30 rounded-lg p-3 space-y-1.5">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-gray-100"><Icon name="file-text" :size="16" /> 文案槽</h3>
          <span class="ml-auto text-[11px] text-gray-500 shrink-0">已改 {{ ctx.copyEditedCount }} / {{ ctx.copySlots.length }}</span>
        </div>
        <p class="text-[11px] text-gray-400 leading-relaxed">从上到下依次填词即可出图，<kbd class="bg-gray-800 border border-gray-600 rounded px-1 text-[11px] text-gray-300">Tab</kbd> 跳下一条。</p>
        <details class="fold-note">
          <summary>用法说明</summary>
          <p class="pt-1">光标进入某行会自动在画布上选中对应元素，不用回画布点；改动只作用于当前画面。带 <span class="text-amber-300"><Icon name="image" :size="14" />位</span> 的行是模板留的图片坑位：点行尾 <span class="text-amber-300"><Icon name="image" :size="14" /></span> 就地换成图片框，再上传图 / 选素材库；普通文字行同样可用。Ctrl+Z 退回文字。</p>
        </details>
      </div>
      <div v-if="!ctx.copySlots.length" class="empty-state">
        <span class="empty-icon"><Icon name="file-text" :size="18" /></span>
        <span>当前画面没有文本元素（纯图形 / 图片模板）<br />切到「元素」页签直接编辑图形与图片</span>
      </div>
      <CopySlotRow v-for="(row, i) in ctx.copySlots" :key="row.id" :ctx="ctx" :index="i"
                   :id="row.id" :role="row.role" :content="row.content" :image-slot="row.imageSlot"
                   :edited="row.edited" :selected="ctx.selectedId === row.id" />
    </template>

    <template v-if="ctx.propTab === 'element'">
    <!-- 选元素下拉：透明/被覆盖而点不中的层，从这里直接选 -->
    <ElementPicker :ctx="ctx" :selected-id="ctx.selectedId" :options="stablePickable" />
    <!-- Transform（单选，与 Canvas 双向同步） -->
    <TransformCard v-if="ctx.selectedEl" :ctx="ctx" :el-id="ctx.selectedEl.id"
                   :x="ctx.selectedEl.x" :y="ctx.selectedEl.y"
                   :width="ctx.selectedEl.width" :height="ctx.selectedEl.height"
                   :rotation="ctx.selectedEl.rotation" :locked="ctx.selectedEl.locked" />

    <ShadowCard v-if="shadowEl" :actions="actions" :has-shadow="!!shadow"
                :offset-x="shadow?.offsetX ?? 0" :offset-y="shadow?.offsetY ?? 0" :blur="shadow?.blur ?? 0"
                :color="shadow?.color ?? DEFAULT_SHADOW.color" :hex="shadowHex" :alpha="shadowAlpha"
                :recent-colors="recentColors" />

    <!-- 图片属性（Image Element 一等公民：替换 / Fit / objectFit） -->
    <ImagePropsCard v-if="ctx.selectedText === null && ctx.selectedEl && ctx.selectedEl.type === 'image'"
                    :ctx="ctx" :el-id="ctx.selectedEl.id" :src="ctx.selectedEl.src"
                    :is-svg="ctx.isSvgSrc(ctx.selectedEl.src)"
                    :object-fit="ctx.selectedEl.objectFit" :object-position="ctx.selectedEl.objectPosition"
                    :border-radius="ctx.selectedEl.borderRadius"
                    :width="ctx.selectedEl.width" :height="ctx.selectedEl.height" />

    <!-- 文本属性（读取 resolved 值，双向同步） -->
    <TextPropsCard v-if="ctx.selectedText" :ctx="ctx" :actions="actions"
                   :id="ctx.selectedText.id" :content="ctx.selectedText.content"
                   :font-family="ctx.selectedText.fontFamily" :font-weight="ctx.selectedText.fontWeight"
                   :font-size="ctx.selectedText.fontSize" :text-align="ctx.selectedText.textAlign"
                   :letter-spacing="ctx.selectedText.letterSpacing" :line-height="ctx.selectedText.lineHeight"
                   :color="ctx.selectedText.color" :image-slot="ctx.selectedText.imageSlot"
                   :text-colors="ctx.textColors" :recent-colors="recentColors"
                   :recent-font-options="recentFontOptions" :font-groups="stableFontGroups"
                   :base-fonts-stack="ctx.BASE_FONTS_STACK" />

    <!-- 形状属性（线条 / 色块 / 圆形此前完全没有可调卡，只剩折叠的 Transform） -->
    <ShapePropsCard v-else-if="ctx.selectedShape" :ctx="ctx" :actions="actions"
                    :icon="ctx.elIcon(ctx.selectedShape)" :summary="ctx.elSummary(ctx.selectedShape)"
                    :fill="ctx.selectedShape.fill" :shape-kind="ctx.selectedShape.shapeKind"
                    :height="ctx.selectedShape.height" :border-radius="ctx.selectedShape.borderRadius"
                    :opacity="ctx.selectedShape.opacity" :custom-color-css="ctx.shapeColorCss(ctx.selectedShape)"
                    :text-colors="ctx.textColors" :recent-colors="recentColors" />

    <!-- 多选面板 -->
    <MultiSelectCard v-else-if="ctx.selectedIds.length > 1" :ctx="ctx"
                     :count="ctx.selectedIds.length" :group="ctx.selectedGroup" />

    <!-- 未选中时的引导 -->
    <div v-if="!ctx.selectedIds.length" v-memo="[]" class="border border-dashed border-gray-700 rounded-lg p-4 text-xs text-gray-500 space-y-1">
      <p>在画布上点击任意元素，即可在此编辑位置、尺寸、文字与图片。</p>
      <p>只想逐条换文案？切到「<Icon name="file-text" :size="14" /> 文案」页签，从上到下填完即可出图。</p>
      <p>装饰层点不中？用上方「选元素」下拉、Alt+点击循环拾取，或 Tab / Shift+Tab 按层级遍历。</p>
      <p>配色 / 字体 / 种子请切到「<Icon name="palette" :size="14" /> 风格」。</p>
    </div>
    </template>

    <template v-if="ctx.propTab === 'style'">
    <StyleCard :ctx="ctx" :actions="actions" :recent-colors="recentColors" :recent-font-options="recentFontOptions" />
    <!-- AI 复刻同款 -->
    <CloneCard :ctx="ctx" :has-template="!!ctx.displayTemplate" />
    </template>
  </div>

  <div v-memo="[!ctx.displayTemplate]" class="p-4 border-t border-gray-800 bg-gray-900/50">
    <button @click="ctx.saveAsMyTemplate" :disabled="!ctx.displayTemplate"
            class="btn btn-secondary btn-lg mb-2 w-full" title="把当前画面（含全部改动）存入侧栏「我的模板」"><Icon name="save" :size="14" /> 另存为我的模板</button>
    <button @click="ctx.showBatchModal = true" :disabled="!ctx.displayTemplate"
            class="btn btn-secondary btn-lg mb-2 w-full" title="贴表格一行一条，一次导出 N 张"><Icon name="layers" :size="14" /> 批量出图（一行一条 <Icon name="arrow-right" :size="14" /> N 张）</button>
    <button @click="ctx.showExportModal = true" :disabled="!ctx.displayTemplate"
            class="btn btn-primary btn-lg w-full">
      <Icon name="upload" :size="14" /> 导出高清封面
    </button>
  </div>
</aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../Icon.vue'
import CopySlotRow from './CopySlotRow.vue'
import ElementPicker from './ElementPicker.vue'
import TransformCard from './TransformCard.vue'
import ShadowCard from './ShadowCard.vue'
import ImagePropsCard from './ImagePropsCard.vue'
import TextPropsCard from './TextPropsCard.vue'
import ShapePropsCard from './ShapePropsCard.vue'
import MultiSelectCard from './MultiSelectCard.vue'
import StyleCard from './StyleCard.vue'
import CloneCard from './CloneCard.vue'
import { loadPrefs, recordRecentColor, recordRecentFont } from '../../utils/prefs'
import { stableList, type PropertiesPanelCtx, type PropertiesPanelActions } from './panelCtx'
import type { buildFontGroups } from '../../utils/fontRegistry'

export type { PropertiesPanelCtx } from './panelCtx'

const props = defineProps<{ ctx: PropertiesPanelCtx }>()

// ===== 身份稳定化（性能 Round2 #9）：上游 computed 随 displayTemplate 每帧换身份、
// 内容却只随真实数据变化的派生值，先稳定身份再下传，子组件才跳得过 patch =====
// 元素下拉选项：id+label 序列不变时复用同一数组
let pickableCache: { id: string; label: string }[] | null = null
const stablePickable = computed(() => {
  pickableCache = stableList(pickableCache, props.ctx.pickableElements, (a, b) => a.id === b.id && a.label === b.label)
  return pickableCache
})
// 元素字体分组：App 侧 elementFontGroups 是 buildFontGroups(当前字体) 的纯函数结果，
// 当前字体不变时内容恒定——按字体值备忘，拖拽/打字不逐帧重建整表 option
let fontGroupsCache: { fontFamily: string | undefined; groups: ReturnType<typeof buildFontGroups> } | null = null
const stableFontGroups = computed(() => {
  const fontFamily = props.ctx.selectedText?.fontFamily as string | undefined
  if (fontGroupsCache && fontGroupsCache.fontFamily === fontFamily) return fontGroupsCache.groups
  const groups = props.ctx.elementFontGroups
  fontGroupsCache = { fontFamily, groups }
  return groups
})

// ===== 最近使用颜色/字体（A7）：prefs 持久化，实际应用时才记录 =====
// 取色器拖动走 @input 实时预览、@change（关取色器）才记录，中间色不刷屏最近列表；
// 色板/最近行点击即应用即记录。打开面板、悬停、预览一律不记录。
const recentColors = ref<string[]>(loadPrefs().recentColors)
const recentFonts = ref<string[]>(loadPrefs().recentFonts)
function noteColor(c: string) { if (c) recentColors.value = recordRecentColor(c) }
function noteFont(stack: string) { if (stack) recentFonts.value = recordRecentFont(stack) }
function applyElColor(key: 'color' | 'fill', c: string) { props.ctx.setElProp(key, c); noteColor(c) }
function applyTokenColor(path: string, c: string) { props.ctx.setToken(path, c); noteColor(c) }
function applyElementFont(stack: string) { props.ctx.setElProp('fontFamily', stack); noteFont(stack) }
function applyTokenFont(path: string, stack: string) { props.ctx.setToken(path, stack); noteFont(stack) }
/** 屏幕取色在 usePalette 内记录，回来后重读 prefs 刷新本行 */
async function pickScreen(path: string) {
  await props.ctx.pickFromScreen(path)
  recentColors.value = loadPrefs().recentColors
}
/** 最近字体下拉项：标签优先取字体注册表短名，注册表外取首个族名（身份按输入备忘） */
let recentFontOptionsCache: {
  fonts: string[]
  groups: ReturnType<typeof buildFontGroups>
  options: { stack: string; label: string }[]
} | null = null
const recentFontOptions = computed(() => {
  const groups = stableFontGroups.value
  if (recentFontOptionsCache && recentFontOptionsCache.fonts === recentFonts.value && recentFontOptionsCache.groups === groups) {
    return recentFontOptionsCache.options
  }
  const labelOf = new Map<string, string>()
  for (const g of groups) for (const f of g.fonts) if (!labelOf.has(f.stack)) labelOf.set(f.stack, f.label)
  const options = recentFonts.value.map(stack => ({
    stack,
    label: labelOf.get(stack) || stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '') || stack,
  }))
  recentFontOptionsCache = { fonts: recentFonts.value, groups, options }
  return options
})

// ===== 阴影滑杆（A6）：整对象覆盖走 setElProp('shadow', …)，与其它属性同一历史/暂存通道 =====
interface ShadowVal { offsetX: number; offsetY: number; blur: number; color: string }
const DEFAULT_SHADOW: ShadowVal = { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0, 0, 0, 0.35)' }
/** 仅文字/图片/形状有 shadow 字段（types.ts 三个 Element 接口）；overlay 渐变层不给开关 */
const shadowEl = computed<any>(() => {
  const el = props.ctx.selectedEl
  return el && (el.type === 'text' || el.type === 'image' || el.type === 'shape') ? el : null
})
const shadow = computed<ShadowVal | null>(() => {
  const sh = shadowEl.value?.shadow
  if (!sh || typeof sh !== 'object') return null
  const num = (v: unknown, fb: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fb)
  return {
    offsetX: num(sh.offsetX, 0), offsetY: num(sh.offsetY, 0), blur: Math.max(0, num(sh.blur, 0)),
    color: typeof sh.color === 'string' && sh.color ? sh.color : DEFAULT_SHADOW.color,
  }
})
function writeShadow(next: ShadowVal | null, coalesce = false) { props.ctx.setElProp('shadow', next, coalesce) }
function toggleShadow(on: boolean) { writeShadow(on ? { ...DEFAULT_SHADOW } : null) }
function setShadowNum(key: 'offsetX' | 'offsetY' | 'blur', e: Event) {
  if (!shadow.value) return
  const target = e.target as HTMLInputElement
  const v = parseFloat(target.value)
  if (!Number.isFinite(v)) return
  const val = key === 'blur' ? Math.max(0, Math.round(v)) : Math.round(v)
  writeShadow({ ...shadow.value, [key]: val }, target.type === 'range')
}
// 阴影色常带 alpha（rgba(0,0,0,0.5)），原生取色器只认 #rrggbb：拆成 hex + 不透明度两路调，
// 合成回 rgba，避免一打开取色器就把半透明阴影变实色。
function shadowHexOf(color: string): string {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i)
  if (hex) return (hex[1].length === 3 ? '#' + [...hex[1]].map(c => c + c).join('') : color.slice(0, 7)).toLowerCase()
  const nums = color.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? []
  if (nums.length === 3) return '#' + nums.map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')
  return '#000000'
}
function shadowAlphaOf(color: string): number {
  const hex8 = color.match(/^#[0-9a-f]{6}([0-9a-f]{2})$/i)
  if (hex8) return Math.round(parseInt(hex8[1], 16) / 255 * 100)
  const rgba = color.match(/rgba?\([^)]*[,/]\s*([\d.]+)\s*\)/i)
  if (rgba) { const a = parseFloat(rgba[1]); if (Number.isFinite(a)) return Math.round(Math.max(0, Math.min(1, a)) * 100) }
  return 100
}
function composeShadowColor(hex: string, alphaPct: number): string {
  if (alphaPct >= 100) return hex
  const n = parseInt(hex.slice(1), 16)
  const a = Math.round(alphaPct) / 100
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}
const shadowHex = computed(() => shadowHexOf(shadow.value?.color || DEFAULT_SHADOW.color))
const shadowAlpha = computed(() => shadowAlphaOf(shadow.value?.color || DEFAULT_SHADOW.color))
function onShadowColorInput(e: Event) {
  if (!shadow.value) return
  writeShadow({ ...shadow.value, color: composeShadowColor((e.target as HTMLInputElement).value, shadowAlpha.value) }, true)
}
function onShadowColorChange() { if (shadow.value) noteColor(shadow.value.color) }
function setShadowAlpha(e: Event) {
  if (!shadow.value) return
  const v = parseFloat((e.target as HTMLInputElement).value)
  if (!Number.isFinite(v)) return
  writeShadow({ ...shadow.value, color: composeShadowColor(shadowHex.value, Math.max(0, Math.min(100, v))) }, true)
}
function applyShadowColor(c: string) {
  if (!shadow.value) return
  writeShadow({ ...shadow.value, color: c })
  noteColor(c)
}

// 面板本地动作打包下传：setup 建一次、身份稳定（见 panelCtx 收窄纪律）
const actions: PropertiesPanelActions = {
  noteColor,
  applyElColor,
  applyTokenColor,
  applyElementFont,
  applyTokenFont,
  customElColorInput: (key, c) => props.ctx.setElProp(key, c),
  customTokenColorInput: (path, c) => props.ctx.setToken(path, c),
  pickScreen,
  revertToken: (path) => props.ctx.revertToken(path),
  toggleShadow,
  setShadowNum,
  onShadowColorInput,
  onShadowColorChange,
  setShadowAlpha,
  applyShadowColor,
}
</script>
