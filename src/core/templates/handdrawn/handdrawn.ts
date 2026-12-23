import { HAND, IMPACT_SANS, COURIER, fontTok, COMIC } from '../_fx/common'
import { sketchbookArt } from '../_fx/artC'
import { markerStickArt } from '../_fx/artP1'
import type { Template } from '@/types/types'

// 手绘涂鸦装饰（原创 SVG，纸感线稿）
const SCRIBBLE_UNDERLINE_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="420" height="40" viewBox="0 0 420 40"><path d="M6 26 C 90 6, 150 34, 230 16 S 360 8, 414 22" fill="none" stroke="%23dc2626" stroke-width="6" stroke-linecap="round"/></svg>'
const STAR_DOODLE_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><path d="M40 8 L49 31 L74 31 L54 46 L62 70 L40 55 L18 70 L26 46 L6 31 L31 31 Z" fill="none" stroke="%2378350f" stroke-width="4" stroke-linejoin="round"/></svg>'
const CURVED_ARROW_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120"><path d="M10 20 C 90 10, 130 60, 118 104" fill="none" stroke="%2378350f" stroke-width="4" stroke-linecap="round"/><path d="M104 88 L120 108 L134 84" fill="none" stroke="%2378350f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const TAPE_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="60" viewBox="0 0 160 60"><rect width="160" height="60" fill="%23fde68a" opacity="0.75"/><path d="M0 0 L18 30 L0 60 M160 0 L142 30 L160 60" fill="none" stroke="%23f59e0b" stroke-width="2" opacity="0.5"/></svg>'
// 纹理保持低透明度，避免与 colors.bg 预设冲突
const GRAPH_BG_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g stroke="%2364748b" stroke-width="1" opacity="0.22">'
  + Array.from({ length: 21 }, (_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="1000"/><line x1="0" y1="${i * 50}" x2="1000" y2="${i * 50}"/>`).join('')
  + '</g></svg>'
const KRAFT_DOT_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><pattern id="kraft" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="%23D97706" opacity="0.15"/></pattern><rect width="1000" height="1000" fill="url(%23kraft)"/></svg>'

// —— 以下辅助仅服务 handdrawn-marker-scribble：手绘笔触全部用 shape + token 色拼出，换色面板可跟随 ——
// 穿心放射笔画：3 条同中心、互差 60° 的长条 = 6 道光芒（米字星芒 / 闪光记号）
function msBurst(id: string, cx: number, cy: number, len: number, thick: number, color: { $t: string }, opacity: number, zIndex: number, rotation0 = 0) {
  return [0, 60, 120].map((d, i) => ({
    id: `${id}-${i}`, type: 'shape' as const, shapeKind: 'rect' as const,
    x: Math.round(cx - thick / 2), y: Math.round(cy - len / 2), width: thick, height: len,
    rotation: rotation0 + d, fill: color as any, opacity, borderRadius: thick / 2, zIndex
  }))
}
// 记号笔胶带条：半透明斜置矩形（四角各一条，允许少量出血）
function msTape(id: string, x: number, y: number, w: number, h: number, rotation: number, zIndex: number) {
  return { id, type: 'shape' as const, shapeKind: 'rect' as const, x, y, width: w, height: h, rotation, fill: { $t: 'colors.highlight' } as any, opacity: 0.55, borderRadius: 3, zIndex }
}

// —— 以下辅助仅服务 handdrawn-sketchbook：速写本页纹 / 螺旋装订孔 / 撕除线 ——
// 螺旋装订孔：左侧一列打孔小圆（换色面板跟随 bg + ink）
const SB_HOLES = Array.from({ length: 5 }, (_, i) => ({
  id: `sb-hole-${i}`, type: 'shape' as const, shapeKind: 'circle' as const,
  x: 40, y: 170 + i * 165, width: 28, height: 28,
  fill: { $t: 'colors.bg' } as any, border: { color: { $t: 'colors.ink' } as any, width: 3 },
  opacity: 0.9, zIndex: 2
}))
// 页面横线：正文背后的速写本格线，极低透明度不抢字
const SB_RULES = Array.from({ length: 4 }, (_, i) => ({
  id: `sb-rule-${i}`, type: 'shape' as const, shapeKind: 'rect' as const,
  x: 120, y: 300 + i * 150, width: 760, height: 2,
  fill: { $t: 'colors.annotation' } as any, opacity: 0.14, zIndex: 1
}))
// 撕除线（毛边）：顶部一列半圆缺口 + 一道虚线，像从本子上撕下来
const SB_RIP_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="820" height="22" viewBox="0 0 820 22"><g fill="%23ffffff" fill-opacity="0.5">'
  + Array.from({ length: 21 }, (_, i) => `<circle cx="${10 + i * 40}" cy="2" r="6"/>`).join('')
  + '</g><line x1="4" y1="14" x2="816" y2="14" stroke="%23000000" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="7 7"/></svg>'

export const handdrawnTemplates: Template[] = [
  {
    id: 'handdrawn-sketchbook', name: '草图本手绘随笔', version: '2.0.0', category: 'handdrawn', tags: ['handdrawn', 'sketch', 'pencil', 'doodle', 'kraft'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23E8D5AE"/><rect x="10" y="8" width="82" height="84" fill="%23FEF6E0"/><circle cx="56" cy="40" r="17" fill="none" stroke="%235B4632" stroke-width="2.4"/><path d="M42 30 L40 16 L52 24 M70 30 L72 16 L60 24" fill="none" stroke="%235B4632" stroke-width="2.4"/><ellipse cx="56" cy="70" rx="19" ry="16" fill="none" stroke="%235B4632" stroke-width="2.4"/><text x="16" y="22" font-family="serif" font-size="9" font-weight="700" fill="%235B4632">SKETCH</text></svg>',
    tokens: {
      colors: {
        bg: { label: '纸面', default: '#E8D5AE', options: ['#E8D5AE', '#EFE0BC', '#E3D0A4', '#F0E2C4'] },
        ink: { label: '主墨色', default: '#5B4632', options: ['#5B4632', '#4A3A28', '#6B5138', '#3E3226'] },
        body: { label: '正文色', default: '#6B5138', options: ['#6B5138', '#7A5F42', '#5C4630', '#4A3A28'] },
        accent: { label: '涂鸦强调', default: '#C0392B', options: ['#C0392B', '#B23A2E', '#C75146', '#A63A2E'] },
        annotation: { label: '注释色', default: '#9C6B3A', options: ['#9C6B3A', '#B07B45', '#8A5F30', '#A87848'] }
      },
      fonts: { hand: fontTok('手写字', HAND, [HAND, COMIC]) }
    },
    presets: [
      { name: '牛皮纸暖棕', colors: { bg: '#E8D5AE', ink: '#5B4632', body: '#6B5138', accent: '#C0392B', annotation: '#9C6B3A' } },
      { name: '米纸炭墨', colors: { bg: '#EFE0BC', ink: '#4A3A28', body: '#7A5F42', accent: '#B23A2E', annotation: '#B07B45' } },
      { name: '旧速写本', colors: { bg: '#E3D0A4', ink: '#6B5138', body: '#5C4630', accent: '#C75146', annotation: '#8A5F30' } },
      { name: '浅牛皮', colors: { bg: '#F0E2C4', ink: '#3E3226', body: '#4A3A28', accent: '#A63A2E', annotation: '#A87848' } }
    ],
    canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'page', type: 'image', src: sketchbookArt(), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'sketch-title', type: 'text', content: 'CREATIVE\nSKETCHBOOK', fontFamily: { $t: 'fonts.hand' }, fontSize: 54, fontWeight: '700', lineHeight: 1.18, letterSpacing: 2, color: { $t: 'colors.ink' }, rotation: -2, x: 196, y: 118, width: 440, height: 140, zIndex: 5, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true } },
      { id: 'sb-side-note', type: 'text', content: '第 47 次改稿\n先别撕这一页', fontFamily: { $t: 'fonts.hand' }, fontSize: 34, lineHeight: 1.4, color: { $t: 'colors.accent' }, rotation: -3, x: 196, y: 356, width: 260, height: 104, zIndex: 5, editable: { content: true } },
      { id: 'doodle-body', type: 'text', content: '画的不是猫，\n是它睡着的样子。', fontFamily: { $t: 'fonts.hand' }, fontSize: 34, lineHeight: 1.45, color: { $t: 'colors.body' }, x: 628, y: 756, width: 252, height: 112, zIndex: 5, editable: { content: true } },
      { id: 'footer-hand', type: 'text', content: 'sketched by hand · no.01', fontFamily: { $t: 'fonts.hand' }, fontSize: 28, letterSpacing: 2, color: { $t: 'colors.annotation' }, x: 196, y: 856, width: 420, height: 42, zIndex: 5, editable: { content: true } }
    ]
  },
  {
    id: 'handdrawn-marker-scribble', name: '记号笔涂鸦速写', version: '1.2.0', category: 'handdrawn', tags: ['handdrawn', 'marker', 'graffiti', 'scribble'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23ffffff"/><g stroke="%2364748b" stroke-width="0.5" opacity="0.25"><path d="M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100"/></g><rect x="4" y="4" width="92" height="92" rx="2" fill="none" stroke="%230f172a" stroke-width="1" stroke-dasharray="3 2" opacity="0.5"/><rect x="7" y="10" width="18" height="6" fill="%23fde68a" opacity="0.9" transform="rotate(-34 16 13)"/><rect x="76" y="8" width="18" height="6" fill="%23fde68a" opacity="0.9" transform="rotate(32 85 11)"/><rect x="6" y="86" width="18" height="6" fill="%23fde68a" opacity="0.9" transform="rotate(20 15 89)"/><rect x="78" y="86" width="18" height="6" fill="%23fde68a" opacity="0.9" transform="rotate(-28 87 89)"/><ellipse cx="24" cy="32" rx="13" ry="9" fill="none" stroke="%23dc2626" stroke-width="1.6" transform="rotate(-8 24 32)"/><rect x="8" y="46" width="84" height="11" fill="%23fef08a" opacity="0.9" transform="rotate(-1.5 50 51)"/><rect x="10" y="27" width="52" height="9" fill="%230f172a"/><rect x="10" y="48" width="46" height="6" fill="%23dc2626"/><path d="M10 62 C 26 58, 40 66, 56 61" fill="none" stroke="%23dc2626" stroke-width="3" stroke-linecap="round"/><rect x="10" y="66" width="42" height="3" fill="%23dc2626"/><rect x="12" y="70" width="34" height="2" fill="%23dc2626" opacity="0.55"/><g fill="%23dc2626"><rect x="82" y="60" width="3" height="17" rx="1.5" transform="rotate(22 83.5 68.5)"/><rect x="78" y="74" width="13" height="3" rx="1.5" transform="rotate(-10 84.5 75.5)"/><rect x="83" y="76" width="3" height="16" rx="1.5" transform="rotate(22 84.5 84)"/></g><path d="M70 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="%23dc2626"/><rect x="10" y="78" width="30" height="2" fill="%2364748b" opacity="0.5"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸面', default: '#FFFFFF', options: ['#FFFFFF', '#FAFAF9', '#FEF9C3', '#FDF6E3', '#F1F5F9'] },
        ink: { label: '主墨色', default: '#0F172A', options: ['#0F172A', '#1C1917', '#78350F', '#111827'] },
        accent: { label: '记号笔红', default: '#DC2626', options: ['#DC2626', '#EF4444', '#EA580C', '#7C3AED', '#0D9488'] },
        highlight: { label: '荧光底色', default: '#FEF08A', options: ['#FEF08A', '#BBF7D0', '#BFDBFE', '#FBCFE8', '#FDE047'] },
        annotation: { label: '注释色', default: '#64748B', options: ['#64748B', '#94A3B8', '#78716C'] }
      },
      fonts: { heading: fontTok('标题字体', IMPACT_SANS, [IMPACT_SANS, 'Arial Black, sans-serif', COURIER]) }
    },
    presets: [
      { name: '白纸红笔', colors: { bg: '#FFFFFF', ink: '#0F172A', accent: '#DC2626', highlight: '#FEF08A', annotation: '#64748B' } },
      { name: '牛皮马克', colors: { bg: '#FEF9C3', ink: '#1C1917', accent: '#EA580C', highlight: '#FDE047', annotation: '#78716C' } },
      { name: '紫夜荧光', colors: { bg: '#F1F5F9', ink: '#111827', accent: '#7C3AED', highlight: '#BFDBFE', annotation: '#94A3B8' } },
      { name: '米纸青笔', colors: { bg: '#FAFAF9', ink: '#78350F', accent: '#0D9488', highlight: '#BBF7D0', annotation: '#94A3B8' } }
    ],
    canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' }, backgroundImage: GRAPH_BG_SVG },
    elements: [
      // —— 纸面层：格纹底（canvas 图）+ 手写虚线框 + 一道涂满的草稿字 ——
      { id: 'ms-frame', type: 'shape', shapeKind: 'rect', x: 34, y: 34, width: 932, height: 932, border: { color: { $t: 'colors.ink' }, width: 4, style: 'dashed' }, borderRadius: 12, opacity: 0.34, rotation: -0.5, zIndex: 1 },
      { id: 'ms-ghost-title', type: 'text', content: 'RAW & REAL', fontFamily: { $t: 'fonts.heading' }, fontSize: 96, fontWeight: '900', color: { $t: 'colors.accent' }, opacity: 0.24, rotation: -1.8, x: 107, y: 198, width: 800, height: 120, zIndex: 1 },
      { id: 'marker-highlight', type: 'shape', shapeKind: 'rect', x: 80, y: 330, width: 840, height: 96, fill: { $t: 'colors.highlight' }, opacity: 0.85, rotation: -1.5, borderRadius: 6, zIndex: 1, animation: { name: 'zoomIn', duration: 600 } },
      { id: 'ms-greek-1', type: 'shape', shapeKind: 'rect', x: 662, y: 748, width: 246, height: 7, fill: { $t: 'colors.ink' }, opacity: 0.14, rotation: -1.2, borderRadius: 4, zIndex: 1 },
      // —— 标题区 ——
      { id: 'scribble-header', type: 'text', content: 'RAW & REAL', fontFamily: { $t: 'fonts.heading' }, fontSize: 96, fontWeight: '900', color: { $t: 'colors.ink' }, x: 100, y: 190, width: 800, height: 120, zIndex: 2, animation: { name: 'slideInLeft', duration: 700 }, editable: { content: true, fontSize: { type: 'range', min: 60, max: 130 }, position: true } },
      { id: 'scribble-sub', type: 'text', content: 'NO FILTERS. JUST THOUGHTS.', fontFamily: { $t: 'fonts.heading' }, fontSize: 48, fontWeight: '700', color: { $t: 'colors.accent' }, x: 100, y: 342, width: 800, height: 70, zIndex: 2, animation: { name: 'fadeIn', duration: 700, delay: 300 }, editable: { content: true, position: true } },
      { id: 'underline-red', type: 'image', src: SCRIBBLE_UNDERLINE_SVG, objectFit: 'contain', x: 100, y: 500, width: 420, height: 40, zIndex: 2, animation: { name: 'inkReveal', duration: 900, delay: 500 } },
      // 记号笔粗下划线：双层错位，模仿两遍笔触压不满的毛边
      { id: 'ms-stroke-1', type: 'shape', shapeKind: 'rect', x: 104, y: 546, width: 404, height: 15, fill: { $t: 'colors.accent' }, opacity: 0.9, rotation: -1.4, borderRadius: 8, zIndex: 2 },
      { id: 'ms-stroke-2', type: 'shape', shapeKind: 'rect', x: 114, y: 565, width: 348, height: 8, fill: { $t: 'colors.accent' }, opacity: 0.5, rotation: 1.3, borderRadius: 4, zIndex: 2 },
      { id: 'pencil-annotation', type: 'text', content: '// drawn with 0.5mm ballpoint pen on recycled paper', fontFamily: COURIER, fontSize: 20, fontWeight: '600', color: { $t: 'colors.annotation' }, x: 100, y: 820, width: 700, height: 40, zIndex: 2, editable: { content: true } },
      // —— 涂鸦层：圈圈 / 星芒 / 闪电 / 箭头 ——
      { id: 'ms-ring-raw', type: 'shape', shapeKind: 'circle', x: 88, y: 172, width: 198, height: 134, border: { color: { $t: 'colors.accent' }, width: 5, style: 'solid' }, opacity: 0.9, rotation: -7, zIndex: 3, animation: { name: 'wobble', duration: 3400, iterationCount: 'infinite' } },
      { id: 'circle-doodle', type: 'shape', shapeKind: 'circle', x: 620, y: 176, width: 260, height: 150, border: { color: { $t: 'colors.accent' }, width: 6, style: 'solid' }, rotation: -10, zIndex: 3, animation: { name: 'wobble', duration: 3000, iterationCount: 'infinite' } },
      ...msBurst('ms-spark', 908, 470, 84, 8, { $t: 'colors.accent' }, 0.85, 3, 12),
      { id: 'ms-bolt-1', group: 'ms-bolt-', type: 'shape', shapeKind: 'rect', x: 894, y: 566, width: 11, height: 46, fill: { $t: 'colors.accent' }, opacity: 0.9, rotation: 22, borderRadius: 5, zIndex: 3 },
      { id: 'ms-bolt-2', group: 'ms-bolt-', type: 'shape', shapeKind: 'rect', x: 872, y: 604, width: 42, height: 10, fill: { $t: 'colors.accent' }, opacity: 0.9, rotation: -10, borderRadius: 5, zIndex: 3 },
      { id: 'ms-bolt-3', group: 'ms-bolt-', type: 'shape', shapeKind: 'rect', x: 898, y: 612, width: 11, height: 44, fill: { $t: 'colors.accent' }, opacity: 0.9, rotation: 22, borderRadius: 5, zIndex: 3 },
      { id: 'arrow-doodle', type: 'image', src: CURVED_ARROW_SVG, objectFit: 'contain', x: 640, y: 660, width: 170, height: 130, rotation: 30, zIndex: 3, animation: { name: 'swing', duration: 2600, iterationCount: 'infinite' }, editable: { position: true, size: { type: 'scale' } } },
      // —— 手写作业：页眉小字 + 圈内批注 + 散落便签 ——
      { id: 'ms-kicker', type: 'text', content: 'MARKER NOTES NO.07 / 03:47 AM', fontFamily: COURIER, fontSize: 22, fontWeight: '700', color: { $t: 'colors.annotation' }, letterSpacing: 7, x: 102, y: 132, width: 640, height: 32, zIndex: 3 },
      { id: 'ms-note-circle', type: 'text', content: '三分钟内画完\n不许用橡皮', fontFamily: COMIC, fontSize: 30, fontWeight: '700', color: { $t: 'colors.accent' }, textAlign: 'center', lineHeight: 1.35, rotation: -10, x: 640, y: 208, width: 220, height: 88, zIndex: 4, editable: { content: true } },
      // 字号阶梯：46→40（星芒）、32→34（便签主句）拉开 9% 以上的档位差，避免 48≈46、34≈32、32≈30 挤成一团
      { id: 'stick-figures', type: 'image', src: markerStickArt('#0F172A', '#DC2626'), objectFit: 'fill', x: 462, y: 528, width: 520, height: 420, zIndex: 3 },
      { id: 'ms-note-1', type: 'text', content: '火柴人先站稳，再谈风格', fontFamily: COMIC, fontSize: 34, fontWeight: '700', color: { $t: 'colors.ink' }, rotation: -1.2, x: 102, y: 602, width: 520, height: 50, zIndex: 3, editable: { content: true, position: true } },
      { id: 'ms-note-2', type: 'text', content: '涂坏的那一格，常常是最好看的一格', fontFamily: COMIC, fontSize: 26, fontWeight: '600', color: { $t: 'colors.annotation' }, rotation: 0.9, x: 104, y: 658, width: 560, height: 40, zIndex: 3, editable: { content: true } },
      { id: 'ms-note-tail', type: 'text', content: '（背面也画满了，别撕）', fontFamily: COMIC, fontSize: 24, fontWeight: '600', color: { $t: 'colors.annotation' }, textAlign: 'right', rotation: -6, x: 626, y: 872, width: 300, height: 36, zIndex: 3, editable: { content: true } },
      // —— 四角胶带条（压在纸面上方）——
      msTape('ms-tape-tl', -12, 88, 170, 44, -36, 9),
      msTape('ms-tape-tr', 714, 10, 170, 44, 34, 9),
      msTape('ms-tape-bl', 44, 930, 170, 44, 20, 9),
      msTape('ms-tape-br', 782, 924, 170, 44, -28, 9)
    ]
  }
];
