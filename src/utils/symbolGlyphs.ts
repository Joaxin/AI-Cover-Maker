// src/utils/symbolGlyphs.ts —— 模板文案里的单色排版符号 → 内联 SVG 字形
//
// 背景：★→✓♡ 这类符号走系统符号字体/emoji 回退时字形随平台漂移、带「AI 味」，
// 且在没装对应字体的机器上会变成豆腐块或彩色 emoji。画布展示态把它们换成
// currentColor 的内联 SVG（与 Icon.vue 同一 24 viewBox 坐标系），
// Design JSON 与文案编辑保持原样：用户仍打字输入符号，画布自动变 SVG。
//
// 路径来源：star/check/x/arrow-*/play/pencil/move-* 复用 iconPaths.ts（Lucide 语义自绘子集，
// Lucide 为 ISC 许可证）；heart/music 为 Lucide 同名图标路径；其余为简单几何自绘
// （三角/菱形/圆/方/四角星/米字/双线箭头等）。
//
// 刻意不转换（保留字体字形，理由见各行注释）：
//   · U+00B7 中点 —— 普通间隔标点（模板里 1500+ 处），是正文节奏的一部分，
//     SVG 化会破坏字距手感并给 DOM 灌上千个节点；•◦ 这种列表圆点才转。
//   … 省略号、−≤≥∫∞√∂∇∮ 等数学符号 —— 公式排版语义，字体字形才是对的。
//   █▓▒░▮▍ 方块/阴影字符 —— 终端 ASCII-art 纹理（进度条/HUD/光标），靠等宽字格
//     无缝拼接，换成带边距的 SVG 会把整条打散；这是刻意的复古终端美学，不是 emoji 味。
//   ◕⌒⊃‿ 颜文字部件 —— 脸部笔画，没有干净的 SVG 等价物，硬换会拆散整张脸。

import { ICON_PATHS } from './iconPaths'

export interface GlyphShape {
  tag: 'path' | 'circle' | 'ellipse' | 'rect'
  d?: string
  cx?: number
  cy?: number
  r?: number
  rx?: number
  ry?: number
  x?: number
  y?: number
  width?: number
  height?: number
  /** 该形状单独实心（描边字形里的音符头、◉ 的内芯等） */
  fill?: boolean
  transform?: string
}

export interface SymbolGlyph {
  shapes: GlyphShape[]
  mode: 'fill' | 'stroke'
  /** 描边宽（24 坐标系）；fill 模式下 >0 表示同色描边圆角化尖角 */
  strokeWidth?: number
  /** 相对基准盒（0.95em）的光学缩放 */
  scale?: number
}

const paths = (ds: readonly string[]): GlyphShape[] => ds.map((d) => ({ tag: 'path', d }))
const circle = (r: number, fill = false): GlyphShape => ({ tag: 'circle', cx: 12, cy: 12, r, fill })

const HEART = 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'
const SPARKLE = 'M12 2c.7 5.8 4.2 9.3 10 10-5.8.7-9.3 4.2-10 10-.7-5.8-4.2-9.3-10-10C7.8 11.3 11.3 7.8 12 2Z'
const TRI_UP = 'M12 4.5 21.5 20h-19Z'
const TRI_DOWN = 'M12 19.5 2.5 4h19Z'
const DIAMOND = 'M12 3l7 9-7 9-7-9Z'
const SQUARE: GlyphShape = { tag: 'rect', x: 3, y: 3, width: 18, height: 18 }

export const SYMBOL_GLYPHS: Record<string, SymbolGlyph> = {
  // 星 / 闪光
  '★': { shapes: paths(ICON_PATHS.star), mode: 'fill', strokeWidth: 1 },
  '⭐': { shapes: paths(ICON_PATHS.star), mode: 'fill', strokeWidth: 1 },
  '☆': { shapes: paths(ICON_PATHS.star), mode: 'stroke', strokeWidth: 1.9 },
  '✦': { shapes: paths([SPARKLE]), mode: 'fill', scale: 0.9 },
  '✱': { shapes: paths(['M12 3v18', 'M4.2 7.5l15.6 9', 'M19.8 7.5l-15.6 9']), mode: 'stroke', strokeWidth: 3 },
  '✳': { shapes: paths(['M12 3v18', 'M3 12h18', 'M5.6 5.6l12.8 12.8', 'M18.4 5.6L5.6 18.4']), mode: 'stroke', strokeWidth: 2.4 },
  // 对 / 错
  '✓': { shapes: paths(ICON_PATHS.check), mode: 'stroke', strokeWidth: 2.4, scale: 0.8 },
  '✔': { shapes: paths(ICON_PATHS.check), mode: 'stroke', strokeWidth: 3.4, scale: 0.9 },
  '✗': { shapes: paths(ICON_PATHS.x), mode: 'stroke', strokeWidth: 2.4, scale: 0.9 },
  '✕': { shapes: paths(ICON_PATHS.x), mode: 'stroke', strokeWidth: 2.2, scale: 0.85 },
  // 心 / 音符
  '♡': { shapes: paths([HEART]), mode: 'stroke', strokeWidth: 2 },
  '♥': { shapes: paths([HEART]), mode: 'fill', strokeWidth: 1.5 },
  '❤': { shapes: paths([HEART]), mode: 'fill', strokeWidth: 1.5 },
  '♪': {
    shapes: [
      { tag: 'path', d: 'M15 3v12.5' },
      { tag: 'path', d: 'M15 3c3 .8 4.8 2.8 5.2 5.8C18.6 6.4 16.9 5.2 15 4.8Z', fill: true },
      { tag: 'ellipse', cx: 11, cy: 18, rx: 4, ry: 3, fill: true, transform: 'rotate(-18 11 18)' },
    ],
    mode: 'stroke', strokeWidth: 2,
  },
  '♫': {
    shapes: [
      { tag: 'path', d: 'M9 18V5l12-2v13' },
      { tag: 'circle', cx: 6, cy: 18, r: 3, fill: true },
      { tag: 'circle', cx: 18, cy: 16, r: 3, fill: true },
    ],
    mode: 'stroke', strokeWidth: 2,
  },
  // 几何标记
  '▲': { shapes: paths([TRI_UP]), mode: 'fill', strokeWidth: 2 },
  '▼': { shapes: paths([TRI_DOWN]), mode: 'fill', strokeWidth: 2 },
  '△': { shapes: paths(['M12 5 21 19.5H3Z']), mode: 'stroke', strokeWidth: 2 },
  '▽': { shapes: paths(['M12 19.5 3 5h18Z']), mode: 'stroke', strokeWidth: 2 },
  '▶': { shapes: paths(ICON_PATHS.play), mode: 'fill', strokeWidth: 1.5 },
  '▸': { shapes: paths(ICON_PATHS.play), mode: 'fill', strokeWidth: 1.5, scale: 0.62 },
  '●': { shapes: [circle(7, true)], mode: 'fill' },
  '○': { shapes: [circle(8.6)], mode: 'stroke', strokeWidth: 2 },
  '◉': { shapes: [circle(8.6), circle(3.4, true)], mode: 'stroke', strokeWidth: 2 },
  '◦': { shapes: [circle(4.2)], mode: 'stroke', strokeWidth: 2 },
  '•': { shapes: [circle(3.6, true)], mode: 'fill', scale: 0.55 },
  '◆': { shapes: paths([DIAMOND]), mode: 'fill', strokeWidth: 1 },
  '◇': { shapes: paths([DIAMOND]), mode: 'stroke', strokeWidth: 2 },
  '■': { shapes: [{ ...SQUARE }], mode: 'fill' },
  '□': { shapes: [{ ...SQUARE }], mode: 'stroke', strokeWidth: 2 },
  '✎': { shapes: paths(ICON_PATHS.pencil), mode: 'stroke', strokeWidth: 2, scale: 0.9 },
  // 箭头
  '→': { shapes: paths(ICON_PATHS['arrow-right']), mode: 'stroke', strokeWidth: 2.2 },
  '←': { shapes: paths(ICON_PATHS['arrow-left']), mode: 'stroke', strokeWidth: 2.2 },
  '↑': { shapes: paths(ICON_PATHS['arrow-up']), mode: 'stroke', strokeWidth: 2.2 },
  '↓': { shapes: paths(ICON_PATHS['arrow-down']), mode: 'stroke', strokeWidth: 2.2 },
  '↗': { shapes: paths(['M7 17 17 7', 'M8 7h9v9']), mode: 'stroke', strokeWidth: 2.2 },
  '↘': { shapes: paths(['M7 7l10 10', 'M17 8v9H8']), mode: 'stroke', strokeWidth: 2.2 },
  '↖': { shapes: paths(['M17 17 7 7', 'M16 7H7v9']), mode: 'stroke', strokeWidth: 2.2 },
  '↙': { shapes: paths(['M17 7 7 17', 'M7 8v9h9']), mode: 'stroke', strokeWidth: 2.2 },
  '↔': { shapes: paths(ICON_PATHS['move-horizontal']), mode: 'stroke', strokeWidth: 2.2 },
  '↕': { shapes: paths(ICON_PATHS['move-vertical']), mode: 'stroke', strokeWidth: 2.2 },
  '⇒': { shapes: paths(['M3 8.5h8V4l10 8-10 8v-4.5H3Z']), mode: 'stroke', strokeWidth: 2 },
  '⇐': { shapes: paths(['M21 8.5h-8V4L3 12l10 8v-4.5h8Z']), mode: 'stroke', strokeWidth: 2 },
}

/** ①–⑩：圆圈描边 + SVG 内数字（数字仍走继承字体，圈不再靠符号字体） */
const CIRCLED_DIGIT = /[①-⑩]/

export const SYMBOL_CHARS = new Set(Object.keys(SYMBOL_GLYPHS))
export const isSymbolChar = (ch: string): boolean => SYMBOL_CHARS.has(ch) || CIRCLED_DIGIT.test(ch)

/** 符号字形在画布上的推进宽（em）：SymbolText 的盒宽，体检脚本估宽与此同口径 */
export const SYMBOL_ADVANCE_EM = 0.95
/** 等宽字体里符号字格只有 0.6em，SVG 盒按此比例收窄，免得 HP 条之类被撑长撞字（①–⑩ 例外，字格仍是 1em） */
export const SYMBOL_MONO_SCALE = 0.63

export type TextSegment =
  | { type: 'text'; text: string }
  | { type: 'glyph'; char: string; glyph: SymbolGlyph }
  | { type: 'circled'; char: string; digit: string }

const HAS_SYMBOL = new RegExp(`[${[...SYMBOL_CHARS].join('')}①-⑩]`)
export const hasSymbols = (text: string): boolean => HAS_SYMBOL.test(text)

/**
 * 把文案切成「纯文本段 / 符号字形段」。无符号时返回单段原文，
 * 渲染层据此走与改造前完全一致的纯文本节点。
 * 符号后的变体选择符 U+FE0F（❤️⭐️ 的尾巴）一并吃掉，不留孤儿字符。
 */
export function segmentSymbols(text: string): TextSegment[] {
  if (!text || !hasSymbols(text)) return text ? [{ type: 'text', text }] : []
  const segs: TextSegment[] = []
  let buf = ''
  const flush = () => { if (buf) { segs.push({ type: 'text', text: buf }); buf = '' } }
  const chars = [...text]
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const glyph = SYMBOL_GLYPHS[ch]
    if (glyph) {
      flush()
      segs.push({ type: 'glyph', char: ch, glyph })
      if (chars[i + 1] === '\uFE0F') i++
    } else if (CIRCLED_DIGIT.test(ch)) {
      flush()
      segs.push({ type: 'circled', char: ch, digit: String(ch.codePointAt(0)! - 0x2460 + 1) })
    } else {
      buf += ch
    }
  }
  flush()
  return segs
}
