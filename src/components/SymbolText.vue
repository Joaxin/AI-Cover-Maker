<template><template v-for="(seg, i) in segments" :key="i"><template v-if="seg.type === 'text'">{{ seg.text }}</template><svg v-else class="sym-glyph" :data-sym="seg.char" viewBox="0 0 24 24" aria-hidden="true" :style="glyphStyle(seg)"><template v-if="seg.type === 'circled'"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" :stroke-width="bold ? 2.2 : 1.8" /><text x="12" y="12.5" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-size="13" font-weight="600">{{ seg.digit }}</text></template><component v-else v-for="(s, j) in seg.glyph.shapes" :key="j" :is="s.tag" v-bind="shapeAttrs(seg.glyph, s)" /></svg></template></template>

<script setup lang="ts">
// SymbolText —— 画布文本的展示态渲染：单色排版符号（★→✓♡…）换成内联 SVG 字形，
// 其余文字原样走文本节点。无符号时输出与改造前逐字节一致的纯文本。
// 多根 fragment 是刻意的：文本段仍是 .element-text 的直属文本节点，
// ensureBundledFontsLoaded 靠直属文本收集待加载字体，不能多包一层 span。
// 模板写成一行也是刻意的：whitespace-pre-wrap 下段间多一个空白文本节点就是多一个空格。
import { computed } from 'vue'
import { segmentSymbols, SYMBOL_ADVANCE_EM, SYMBOL_MONO_SCALE, type GlyphShape, type SymbolGlyph, type TextSegment } from '../utils/symbolGlyphs'

const props = withDefaults(defineProps<{
  text?: string
  /** 元素文字投影：text-shadow 罩不住 SVG 形状，用等价 drop-shadow 补上 */
  shadow?: { offsetX: number; offsetY: number; blur: number; color: string } | null
  /** 粗体文案里描边字形同步加粗，免得 ✓ 在 900 字重标题里细得像没吃饱 */
  bold?: boolean
  /** 元素 letterSpacing(px)：Chrome 不给 inline-block 后面加字距，用 margin-right 等价补回 */
  letterSpacing?: number
  /** 等宽字体：符号字格 0.6em，字形盒同步收窄 */
  mono?: boolean
}>(), { text: '', shadow: null, bold: false, letterSpacing: 0, mono: false })

const segments = computed(() => segmentSymbols(props.text ?? ''))

function glyphStyle(seg: TextSegment) {
  const scale = (seg.type === 'glyph' ? (seg.glyph.scale ?? 1) * (props.mono ? SYMBOL_MONO_SCALE : 1) : 1)
  const size = `${(SYMBOL_ADVANCE_EM * scale).toFixed(3)}em`
  // 关键尺寸全写内联样式：HTML 导出克隆 DOM 时即使 scoped 样式表没被收集，
  // 符号也不会塌成默认 300×150 的 svg 盒子
  const style: Record<string, string> = {
    display: 'inline-block',
    width: size,
    height: size,
    // 基线对齐：字形盒底沉到基线下 0.12em，与 CJK 字面在行内的视觉中心对齐；
    // 盒高 0.95em 不超过最小行高（模板最低 0.98），不会把行盒撑高
    verticalAlign: '-0.12em',
  }
  if (props.letterSpacing) style.marginRight = `${props.letterSpacing}px`
  if (props.shadow) {
    const s = props.shadow
    style.filter = `drop-shadow(${s.offsetX}px ${s.offsetY}px ${s.blur}px ${s.color})`
  }
  return style
}

function shapeAttrs(glyph: SymbolGlyph, s: GlyphShape) {
  const attrs: Record<string, string | number> = {}
  if (s.d) attrs.d = s.d
  if (s.cx !== undefined) attrs.cx = s.cx
  if (s.cy !== undefined) attrs.cy = s.cy
  if (s.r !== undefined) attrs.r = s.r
  if (s.rx !== undefined) attrs.rx = s.rx
  if (s.ry !== undefined) attrs.ry = s.ry
  if (s.x !== undefined) attrs.x = s.x
  if (s.y !== undefined) attrs.y = s.y
  if (s.width !== undefined) attrs.width = s.width
  if (s.height !== undefined) attrs.height = s.height
  if (s.transform) attrs.transform = s.transform
  attrs['stroke-linecap'] = 'round'
  attrs['stroke-linejoin'] = 'round'
  if (s.fill || glyph.mode === 'fill') {
    attrs.fill = 'currentColor'
    // fill 字形带一圈同色描边圆角化尖角（▲▶♥）；strokeWidth 缺省即纯填充
    const sw = s.fill ? 0 : (glyph.strokeWidth ?? 0)
    attrs.stroke = sw ? 'currentColor' : 'none'
    if (sw) attrs['stroke-width'] = sw
  } else {
    attrs.fill = 'none'
    attrs.stroke = 'currentColor'
    attrs['stroke-width'] = (glyph.strokeWidth ?? 2) + (props.bold ? 0.5 : 0)
  }
  return attrs
}
</script>

<style scoped>
.sym-glyph { flex: none; }
</style>
