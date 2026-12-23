// src/core/templates/magazine/hy-editorial-serif.ts
// HY 署名批 → 杂志风（magazine） ｜ 衬线编辑排版（1080×1350 竖版）
import type { Template } from '@/types/types'
import { SONG, HEI, SERIF, grain, fontTok } from '../_fx/trend'
import { slowStreetArt } from '../_fx/artD'

export const hyEditorialSerifTemplates: Template[] = [
  {
    id: 'hy-editorial-serif', name: '杂志衬线 · 编辑排版', version: '2.0.0', category: 'magazine',
    tags: ['hy', 'editorial', 'serif', 'magazine', 'minimal', '1:1.25'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F4F1EA"/><text x="14" y="40" font-family="Georgia" font-size="26" fill="%231A1714">缓慢</text><rect x="14" y="50" width="72" height="2" fill="%231A1714"/><text x="14" y="74" font-family="sans-serif" font-size="11" fill="%231A1714" opacity="0.7">留白给呼吸</text><text x="70" y="92" font-family="Georgia" font-size="30" fill="%23B5432F" opacity="0.4">07</text></svg>',
    tokens: {
      colors: {
        bg: { label: '纸', default: '#F4F1EA', options: ['#F4F1EA', '#EFE7D8', '#EDEBE6', '#F1EAD9'] },
        ink: { label: '墨', default: '#1A1714', options: ['#1A1714', '#1B1B1B', '#14110D', '#2B2118'] },
        rule: { label: '线', default: '#1A1714', options: ['#1A1714', '#1B1B1B', '#14110D', '#2B2118'] },
        body: { label: '正文', default: 'rgba(26,23,20,0.72)', options: ['rgba(26,23,20,0.72)', 'rgba(27,27,27,0.7)', 'rgba(20,17,13,0.72)', 'rgba(43,33,24,0.72)'] },
        accent: { label: '点缀', default: '#B5432F', options: ['#B5432F', '#8A5A2B', '#9C5A3C', '#A8431F'] }
      },
      fonts: { serif: fontTok('衬线', SERIF, [SERIF, SONG]), cjk: fontTok('中文', HEI, [HEI, SONG]) }
    },
    presets: [
      { name: '纸白墨黑', colors: { bg: '#F4F1EA', ink: '#1A1714', rule: '#1A1714', body: 'rgba(26,23,20,0.72)', accent: '#B5432F' } },
      { name: '米杏深棕', colors: { bg: '#EFE7D8', ink: '#1B1B1B', rule: '#1B1B1B', body: 'rgba(27,27,27,0.7)', accent: '#8A5A2B' } },
      { name: '雾灰赭石', colors: { bg: '#EDEBE6', ink: '#14110D', rule: '#14110D', body: 'rgba(20,17,13,0.72)', accent: '#9C5A3C' } },
      { name: '暖纸赭红', colors: { bg: '#F1EAD9', ink: '#2B2118', rule: '#2B2118', body: 'rgba(43,33,24,0.72)', accent: '#A8431F' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ed-dot', type: 'shape', shapeKind: 'circle', x: 60, y: 104, width: 18, height: 18, fill: { $t: 'colors.accent' }, zIndex: 3 },
      // 自创刊名（撤借用刊名）
      { id: 'ed-eyebrow', type: 'text', content: '慢生活手记 · 第 07 期', fontFamily: { $t: 'fonts.cjk' }, fontSize: 24, fontWeight: '500', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 96, y: 96, width: 920, height: 36, zIndex: 3, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'ed-title', type: 'text', content: '缓慢生活', fontFamily: { $t: 'fonts.cjk' }, fontSize: 140, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 6, x: 60, y: 148, width: 960, height: 190, zIndex: 4, animation: { name: 'fadeInUp', duration: 700 }, editable: { content: true, fontSize: { type: 'range', min: 90, max: 180 } } },
      { id: 'ed-rule', type: 'shape', shapeKind: 'rect', x: 60, y: 362, width: 960, height: 2, fill: { $t: 'colors.rule' }, zIndex: 3, animation: { name: 'slideInLeft', duration: 700, delay: 200 } },
      { id: 'ed-body', type: 'text', content: '在加速的世界里，留一点空白给呼吸。\n清晨的老街、花摊与一辆载花的自行车。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 31, fontWeight: '400', color: { $t: 'colors.body' }, lineHeight: 1.65, x: 60, y: 388, width: 920, height: 110, zIndex: 4, animation: { name: 'fadeIn', duration: 700, delay: 360 }, editable: { content: true } },
      // 户外街景主体：老街立面、遮阳棚、花摊与骑行者（与 hy-02 室内静物差异化）
      { id: 'ed-art', type: 'image', src: slowStreetArt(), objectFit: 'fill', x: 60, y: 524, width: 960, height: 569, zIndex: 2, animation: { name: 'fadeIn', duration: 1000, delay: 200 } },
      { id: 'ed-art-frame', type: 'shape', shapeKind: 'rect', x: 60, y: 524, width: 960, height: 569, border: { width: 2, style: 'solid', color: { $t: 'colors.rule' } }, opacity: 0.6, zIndex: 3 },
      { id: 'ed-byline', type: 'text', content: '文 / 编辑部 · 插画 / 编辑部', fontFamily: { $t: 'fonts.cjk' }, fontSize: 24, color: { $t: 'colors.body' }, letterSpacing: 2, x: 60, y: 1136, width: 620, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'ed-page', type: 'text', content: '07', fontFamily: { $t: 'fonts.serif' }, fontSize: 84, fontWeight: '700', color: { $t: 'colors.accent' }, opacity: 0.85, textAlign: 'right', x: 840, y: 1108, width: 180, height: 110, zIndex: 3 },
      { id: 'ed-foot-rule', type: 'shape', shapeKind: 'rect', x: 60, y: 1216, width: 960, height: 2, fill: { $t: 'colors.rule' }, opacity: 0.5, zIndex: 3 },
      { id: 'ed-foot', type: 'text', content: 'SLOW DAYS · 一本关于日常的刊物', fontFamily: { $t: 'fonts.serif' }, fontSize: 22, color: { $t: 'colors.body' }, letterSpacing: 4, x: 60, y: 1240, width: 800, height: 32, zIndex: 4 },
      { id: 'ed-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(280, 6, 0.5)}")`, opacity: 0.035, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
