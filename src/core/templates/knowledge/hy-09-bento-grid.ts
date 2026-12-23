// src/core/templates/knowledge/hy-09-bento-grid.ts
// 便当盒网格（知识钩子封面）：真便当盒俯视插画（分格里装书、闹钟、
// 灯泡、清单、纸飞机，见 _fx/artE），清单内容留正文，封面只给钩子。
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { bentoArt } from '../_fx/artE'

export const hy09BentoGridTemplates: Template[] = [
  {
    schemaVersion: 1,
    id: 'hy-09-bento-grid', name: '便当盒网格', version: '2.0.0', category: 'knowledge',
    tags: ['hy', 'bento', 'grid', 'checklist', 'knowledge', '1:1', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23EEF2F7"/><rect x="8" y="10" width="62" height="10" fill="%2316233A"/><rect x="8" y="26" width="50" height="10" fill="%232F6FED"/><rect x="12" y="48" width="76" height="44" rx="6" fill="%235A3A26"/><rect x="17" y="53" width="32" height="15" fill="%23FDF6E3"/><rect x="53" y="53" width="30" height="15" fill="%23F6D9A8"/><rect x="17" y="72" width="32" height="15" fill="%23F3D9C8"/><rect x="53" y="72" width="30" height="15" fill="%23D8E4F0"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#EEF2F7', options: ['#EEF2F7', '#FDF3E7', '#E8F5EE', '#F7F3E9'] },
        ink: { label: '主文字', default: '#16233A', options: ['#16233A', '#3A2412', '#123528', '#26221A'] },
        muted: { label: '灰字', default: '#6B7C93', options: ['#6B7C93', '#94755A', '#5F7F6E', '#8A8177'] },
        accent: { label: '强调色', default: '#2F6FED', options: ['#2F6FED', '#F08A24', '#12A374', '#C8402A'] },
        accent2: { label: '次强调', default: '#7FB2FF', options: ['#7FB2FF', '#FFC46B', '#7FD9B6', '#E8A33D'] },
        surface: { label: '卡片面', default: '#FFFFFF', options: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFDF4'] }
      },
      fonts: { display: fontTok('数字英文', SANS, [SANS, MONO]), cjk: fontTok('中文体', HEI, [HEI, SANS]), mono: fontTok('等宽', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '雾蓝', colors: { bg: '#EEF2F7', ink: '#16233A', muted: '#6B7C93', accent: '#2F6FED', accent2: '#7FB2FF', surface: '#FFFFFF' } },
      { name: '暖橙', colors: { bg: '#FDF3E7', ink: '#3A2412', muted: '#94755A', accent: '#F08A24', accent2: '#FFC46B', surface: '#FFFFFF' } },
      { name: '薄荷', colors: { bg: '#E8F5EE', ink: '#123528', muted: '#5F7F6E', accent: '#12A374', accent2: '#7FD9B6', surface: '#FFFFFF' } },
      { name: '暖纸朱红', colors: { bg: '#F7F3E9', ink: '#26221A', muted: '#8A8177', accent: '#C8402A', accent2: '#E8A33D', surface: '#FFFDF4' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'bento-art', type: 'image', src: bentoArt('#16233A', '#2F6FED'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'hd-kicker', type: 'text', content: '高效学习 · 干货清单', fontFamily: { $t: 'fonts.cjk' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 88, y: 66, width: 520, height: 36, zIndex: 6, animation: { name: 'slideInLeft', duration: 700 }, editable: { content: true } },
      { id: 'hd-kicker-en', type: 'text', content: 'BENTO KNOWLEDGE', fontFamily: { $t: 'fonts.mono' }, fontSize: 21, fontWeight: '600', color: { $t: 'colors.muted' }, letterSpacing: 3, textAlign: 'right', x: 600, y: 68, width: 392, height: 34, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 120 } },
      { id: 'hd-title', type: 'text', content: '复杂的事，\n一格一格装', fontFamily: { $t: 'fonts.cjk' }, fontSize: 96, fontWeight: '900', color: { $t: 'colors.ink' }, lineHeight: 1.16, x: 84, y: 116, width: 760, height: 240, zIndex: 6, animation: { name: 'fadeInUp', duration: 900, delay: 60 }, editable: { content: true, fontSize: { type: 'range', min: 72, max: 112 } } },
      { id: 'hd-hook', type: 'text', content: '六个格子，装下一整套方法', fontFamily: { $t: 'fonts.cjk' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.accent' }, x: 88, y: 352, width: 640, height: 50, zIndex: 6, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
      { id: 'ft-pill', type: 'shape', shapeKind: 'rect', x: 88, y: 984, width: 380, height: 68, fill: { $t: 'colors.accent' }, borderRadius: 34, zIndex: 6, animation: { name: 'fadeInUp', duration: 700, delay: 400 } },
      { id: 'ft-pill-t', type: 'text', content: '收藏这份清单', fontFamily: { $t: 'fonts.cjk' }, fontSize: 28, fontWeight: '700', color: '#FFFFFF', textAlign: 'center', lineHeight: 2.43, x: 88, y: 984, width: 380, height: 68, zIndex: 7, editable: { content: true } },
      { id: 'ft-note', type: 'text', content: 'SIX CELLS · ONE METHOD', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, fontWeight: '600', color: { $t: 'colors.muted' }, letterSpacing: 3, textAlign: 'right', x: 560, y: 1006, width: 432, height: 32, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 500 } },
      { id: 'bg-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1080, background: `url("${grainSoft(300, 27, 0.5)}")`, opacity: 0.06, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
