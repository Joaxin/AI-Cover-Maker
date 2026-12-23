// src/composables/useElementStyle.ts —— 元素样式计算（自 TemplateRenderer.vue 纯搬移，行为不变）
// 除动画两函数依赖 freeze / animPaused 外，其余皆为纯函数：入参元素、返回样式对象，
// 主画布、越界幽灵层与 ElementContent 共用同一口径，避免三处样式漂移。
import type { Ref } from 'vue'
import { ANCHOR_MAP } from '@/utils/geometry'

export const anchorMap: Record<string, [number, number]> = ANCHOR_MAP
// 数值防御：任何非法几何值都不允许把元素渲染成 0/NaN（Bug 1 的兜底防线）
export function safeNum(v: any, fallback: number) {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}
export function getTopLeft(el: any) {
  // B5：非法 anchor（旧数据/内部构造）回退 top-left，与 geometry.rotAABB 同口径，不崩渲染
  const m = anchorMap[el.anchor || 'top-left'] || anchorMap['top-left']
  const w = safeNum(el.width, 0), h = safeNum(el.height, 0)
  return { x: safeNum(el.x, 0) + w * m[0], y: safeNum(el.y, 0) + h * m[1] }
}

// 透明背景 CSS 仍会被点击命中，装饰层必须显式穿透
export function isInert(el: any): boolean {
  if (el.locked || el.editable) return false
  if (typeof el.opacity === 'number' && el.opacity <= 0.2) return true
  if (el.type === 'overlay') return true
  if (el.type === 'shape') {
    const f = el.shapeKind === 'line' ? (el.fill || el.border?.color) : el.fill
    return !f || f === 'transparent' || f.replace(/\s/g, '') === 'rgba(0,0,0,0)'
  }
  return false
}

// ===== 字体兜底（Bug 1 核心修复之一）：任何字体串都保证有 generic family 回退 =====
const GENERIC_FAMILIES = ['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'emoji', 'math', 'fangsong']
export function ensureFontStack(fontFamily?: string): string {
  const SYS = "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
  const clean = (fontFamily || '').trim()
  if (!clean) return SYS
  const parts = clean.split(',').map(s => s.trim()).filter(Boolean)
  const strip = (s: string) => s.replace(/^['"]|['"]$/g, '').toLowerCase()
  if (parts.some(p => GENERIC_FAMILIES.includes(strip(p)))) return parts.join(', ')
  if (/hei|gothic|yuan|黑|圆体|微软|苹方|pingfang|yahei/i.test(clean)) return [...parts, 'sans-serif'].join(', ')
  if (/song|ming|kai|didot|bodoni|georgia|times|garamond|宋|楷|明|仿宋|serif/i.test(clean)) return [...parts, 'serif'].join(', ')
  return [...parts, 'sans-serif'].join(', ')
}

// ===== 样式生成 =====
export function getPosStyle(el: any) {
  const [mx, my] = anchorMap[el.anchor || 'top-left'] || anchorMap['top-left']
  const x = safeNum(el.x, 0), y = safeNum(el.y, 0)
  const w = Math.max(0, safeNum(el.width, 0)), h = Math.max(0, safeNum(el.height, 0))
  return {
    left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`,
    marginLeft: `${w * mx}px`, marginTop: `${h * my}px`,
    zIndex: el.zIndex || 1, opacity: el.opacity !== undefined ? el.opacity : 1
  }
}
export function getRotStyle(el: any) {
  const r = safeNum(el.rotation, 0)
  return { transform: r ? `rotate(${r}deg)` : 'none', width: '100%', height: '100%' }
}
// 符号字形描边随字重加粗的判定（SymbolText 用）：'bold'/700+ 视为粗体
export function isBoldText(el: any) {
  const w = el.fontWeight
  return w === 'bold' || w === 'bolder' || (Number(w) >= 700)
}
// 等宽字体判定：符号 SVG 盒要按 0.6em 字格收窄（见 SymbolText mono）
export function isMonoText(el: any) {
  return /mono|courier|consolas|menlo/i.test(String(el.fontFamily || ''))
}
export function getTextStyle(el: any) {
  return {
    fontSize: `${Math.max(1, safeNum(el.fontSize, 16))}px`,
    fontWeight: el.fontWeight || 'normal',
    fontStyle: el.fontStyle || 'normal',
    color: el.color,
    textAlign: el.textAlign || 'left',
    lineHeight: el.lineHeight || 1.2,
    letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : 'normal',
    textTransform: el.textTransform || 'none',
    fontFamily: ensureFontStack(el.fontFamily),
    // 显式允许字重合成：缺少粗体字面时由浏览器合成，绝不降级为空白或普通字重
    fontSynthesis: 'weight style',
    textShadow: el.shadow ? `${el.shadow.offsetX}px ${el.shadow.offsetY}px ${el.shadow.blur}px ${el.shadow.color}` : 'none',
    width: '100%', height: '100%'
  }
}
export function getImageStyle(el: any) {
  return { width: '100%', height: '100%', objectFit: el.objectFit || 'cover', objectPosition: el.objectPosition || 'center', borderRadius: el.borderRadius ? `${el.borderRadius}px` : '0', boxShadow: el.shadow ? `${el.shadow.offsetX}px ${el.shadow.offsetY}px ${el.shadow.blur}px ${el.shadow.color}` : 'none' }
}
export function getShapeStyle(el: any) {
  const style: Record<string, string> = { width: '100%', height: '100%', backgroundColor: el.fill || 'transparent', borderRadius: el.borderRadius ? `${el.borderRadius}px` : '0' }
  if (el.border) style.border = `${el.border.width}px ${el.border.style || 'solid'} ${el.border.color}`
  if (el.shadow) style.boxShadow = `${el.shadow.offsetX}px ${el.shadow.offsetY}px ${el.shadow.blur}px ${el.shadow.color}`
  if (el.shapeKind === 'circle') style.borderRadius = '50%'
  // 线条粗细与盒子同源：过去硬写 border.width||2px，库里 99/101 条只声明 height 的线被压成 2px，模板写的 3~8px 全被忽略
  if (el.shapeKind === 'line' && !el.fill) style.backgroundColor = el.border?.color || '#000'
  return style
}
export function getOverlayStyle(el: any) {
  return { width: '100%', height: '100%', background: el.background, mixBlendMode: el.mixBlendMode || 'normal', borderRadius: el.borderRadius ? `${el.borderRadius}px` : '0' }
}

// 动画 class/style 依赖渲染器状态（freeze 开关 + 交互暂停），以 getter/ref 注入，
// 调用方拿到与搬移前同名的 getAnimClass / getAnimStyle，模板写法不变。
export function useElementStyle(freeze: () => boolean | undefined, animPaused: Ref<boolean | undefined>) {
  function getAnimClass(el: any) { return (freeze() || !el.animation) ? '' : `anim-${el.animation.name}` }
  function getAnimStyle(el: any) {
    if (freeze() || !el.animation) return {}
    return {
      animationDuration: `${el.animation.duration}ms`, animationDelay: `${el.animation.delay || 0}ms`,
      animationIterationCount: el.animation.iterationCount || 1, animationTimingFunction: el.animation.easing || 'ease',
      animationPlayState: animPaused.value ? 'paused' as const : 'running' as const
    }
  }
  return { getAnimClass, getAnimStyle }
}
