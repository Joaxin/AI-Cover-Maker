// src/core/templates/magazine/hy-02-editorial-serif.ts
// HY 署名批 → 杂志风（magazine） ｜ 大刊衬线编辑感 Editorial Serif（1080×1350 竖版 4:5）
import type { Template } from '@/types/types'
import { SERIF, HEI, grain, fontTok } from '../_fx/trend'
import { pauseInteriorArt } from '../_fx/artD'

export const hyEditorialSerifTemplates: Template[] = [
  {
    id: 'hy-02-editorial-serif', name: '大刊衬线', version: '2.0.0', category: 'magazine',
    tags: ['hy', 'editorial', 'serif', 'magazine', 'vogue', 'kinfolk', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23F4F1EA"/><rect x="8" y="10" width="84" height="1.5" fill="%231A1714"/><text x="10" y="42" font-family="Georgia" font-size="28" fill="%231A1714">Slow</text><rect x="10" y="52" width="58" height="2" fill="%23B5432F"/><text x="10" y="74" font-family="sans-serif" font-size="9" fill="%231A1714" opacity="0.7">慢下来</text><rect x="10" y="100" width="80" height="1.5" fill="%231A1714"/><text x="68" y="118" font-family="Georgia" font-size="26" fill="%23B5432F" opacity="0.4">07</text></svg>',
    tokens: {
      colors: {
        bg: { label: '纸底', default: '#F4F1EA', options: ['#F4F1EA', '#EFE7D8', '#EDEBE6', '#EFE3CF'] },
        ink: { label: '墨色', default: '#1A1714', options: ['#1A1714', '#2B2118', '#1B1B1B', '#3A2C1A'] },
        rule: { label: '线色', default: '#1A1714', options: ['#1A1714', '#2B2118', '#1B1B1B', '#3A2C1A'] },
        accent: { label: '点缀', default: '#B5432F', options: ['#B5432F', '#A8431F', '#9C5A3C', '#B5762E'] },
        body: { label: '正文', default: 'rgba(26,23,20,0.72)', options: ['rgba(26,23,20,0.72)', 'rgba(43,33,24,0.72)', 'rgba(27,27,27,0.72)', 'rgba(58,44,26,0.72)'] }
      },
      fonts: { serif: fontTok('衬线英文', SERIF, [SERIF, HEI]), cjk: fontTok('中文细黑', HEI, [HEI, SERIF]) }
    },
    presets: [
      { name: '米白墨', colors: { bg: '#F4F1EA', ink: '#1A1714', rule: '#1A1714', accent: '#B5432F', body: 'rgba(26,23,20,0.72)' } },
      { name: '米杏暖纸', colors: { bg: '#EFE7D8', ink: '#2B2118', rule: '#2B2118', accent: '#A8431F', body: 'rgba(43,33,24,0.72)' } },
      { name: '雾灰赭石', colors: { bg: '#EDEBE6', ink: '#1B1B1B', rule: '#1B1B1B', accent: '#9C5A3C', body: 'rgba(27,27,27,0.72)' } },
      { name: '沙金暖', colors: { bg: '#EFE3CF', ink: '#3A2C1A', rule: '#3A2C1A', accent: '#B5762E', body: 'rgba(58,44,26,0.72)' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ed-frame', type: 'shape', shapeKind: 'rect', x: 44, y: 44, width: 992, height: 1262, fill: 'transparent', border: { width: 1, style: 'solid', color: { $t: 'colors.rule' } }, opacity: 0.5, zIndex: 1 },
      { id: 'ed-rule-top', type: 'shape', shapeKind: 'rect', x: 88, y: 84, width: 904, height: 2, fill: { $t: 'colors.rule' }, zIndex: 3 },
      { id: 'ed-rule-mast', type: 'shape', shapeKind: 'rect', x: 88, y: 224, width: 904, height: 2, fill: { $t: 'colors.rule' }, zIndex: 3 },
      { id: 'ed-mark-tr', type: 'shape', shapeKind: 'circle', x: 956, y: 96, width: 16, height: 16, fill: { $t: 'colors.accent' }, zIndex: 4 },
      // 自创刊名（撤「杂志名」占位）
      { id: 'ed-mast-zh', type: 'text', content: '停顿', fontFamily: { $t: 'fonts.serif' }, fontSize: 72, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 14, x: 88, y: 100, width: 320, height: 92, zIndex: 5, editable: { content: true }, animation: { name: 'fadeIn', duration: 600 } },
      { id: 'ed-mast-en', type: 'text', content: 'PAUSE MONTHLY', fontFamily: { $t: 'fonts.serif' }, fontSize: 24, fontWeight: '400', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 8, x: 92, y: 188, width: 520, height: 34, zIndex: 5, editable: { content: true } },
      { id: 'ed-issue', type: 'text', content: '第 07 期 · ISSUE 07', fontFamily: { $t: 'fonts.cjk' }, fontSize: 24, fontWeight: '500', color: { $t: 'colors.accent' }, opacity: 0.9, letterSpacing: 4, textAlign: 'right', x: 492, y: 116, width: 460, height: 34, zIndex: 5 },
      { id: 'ed-kicker', type: 'text', content: '封面故事 · COVER STORY', fontFamily: { $t: 'fonts.cjk' }, fontSize: 24, fontWeight: '500', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 88, y: 254, width: 904, height: 34, zIndex: 5, animation: { name: 'slideInLeft', duration: 700, delay: 200 } },
      { id: 'ed-title', type: 'text', content: 'Slow\nLiving', fontFamily: { $t: 'fonts.serif' }, fontSize: 152, fontWeight: '400', color: { $t: 'colors.ink' }, lineHeight: 0.98, letterSpacing: -2, x: 88, y: 296, width: 904, height: 330, zIndex: 6, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 110, max: 180 } } },
      { id: 'ed-title-rule', type: 'shape', shapeKind: 'rect', x: 88, y: 612, width: 320, height: 3, fill: { $t: 'colors.accent' }, zIndex: 5 },
      { id: 'ed-sub', type: 'text', content: '在加速的时代里，我们练习把节奏慢下来。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 34, fontWeight: '300', color: { $t: 'colors.body' }, lineHeight: 1.6, letterSpacing: 1, x: 88, y: 634, width: 904, height: 56, zIndex: 5, animation: { name: 'rise', duration: 800, delay: 240 }, editable: { content: true } },
      // 室内静物主体：窗光、扶手椅、茶壶与蜷睡的猫（SVG 手绘，见 _fx/artD）
      { id: 'ed-art', type: 'image', src: pauseInteriorArt(), objectFit: 'fill', x: 88, y: 708, width: 904, height: 469, zIndex: 2, animation: { name: 'fadeIn', duration: 1000, delay: 200 } },
      { id: 'ed-art-frame', type: 'shape', shapeKind: 'rect', x: 88, y: 708, width: 904, height: 469, border: { width: 2, style: 'solid', color: { $t: 'colors.rule' } }, opacity: 0.65, zIndex: 3 },
      { id: 'ed-lead', type: 'text', content: '本期三篇长文，关于停顿、关于手艺，也关于如何与空白好好相处。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 26, fontWeight: '400', color: { $t: 'colors.body' }, lineHeight: 1.6, letterSpacing: 1, x: 88, y: 1196, width: 904, height: 44, zIndex: 5, animation: { name: 'fadeIn', duration: 800, delay: 360 }, editable: { content: true } },
      { id: 'ed-foot', type: 'text', content: '月刊 · 春季号 · 编辑部出品', fontFamily: { $t: 'fonts.cjk' }, fontSize: 23, fontWeight: '400', color: { $t: 'colors.body' }, letterSpacing: 2, x: 88, y: 1252, width: 640, height: 34, zIndex: 5, editable: { content: true } },
      { id: 'ed-price', type: 'text', content: '封面 · 生活', fontFamily: { $t: 'fonts.cjk' }, fontSize: 23, fontWeight: '600', color: { $t: 'colors.accent' }, letterSpacing: 3, textAlign: 'right', x: 692, y: 1252, width: 300, height: 34, zIndex: 5 },
      { id: 'ed-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(280, 6, 0.5)}")`, opacity: 0.035, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
