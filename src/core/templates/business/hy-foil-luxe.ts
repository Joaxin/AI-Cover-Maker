// src/core/templates/business/hy-foil-luxe.ts
// HY 系列 · 金属箔轻奢（4:5）｜ 烫金星盘器物主体见 _fx/artF.ts foilLuxeArt
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { foilAstrolabeArt } from '../_fx/artP5'

export const hyFoilLuxeTemplates: Template[] = [
  {
    id: 'hy-foil-luxe', name: '金属箔轻奢', version: '1.0.0', category: 'business',
    tags: ['hy', 'luxe', 'foil', 'gold', 'serif', '4:5', 'premium'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%230E1116"/><rect x="10" y="10" width="80" height="105" fill="none" stroke="%23C9A24B" stroke-width="1" opacity="0.7"/><circle cx="50" cy="52" r="27" fill="none" stroke="%23E8CE8A" stroke-width="2.4"/><circle cx="50" cy="52" r="17" fill="none" stroke="%23C9A24B" stroke-width="1.4"/><path d="M50 52 L38 34 M50 52 L60 68" stroke="%23E8CE8A" stroke-width="2.4"/><rect x="30" y="96" width="40" height="5" fill="%23F3ECDD"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#0E1116', options: ['#0E1116', '#11141A', '#0C0F14', '#12161C'] },
        ink: { label: '文字', default: '#F3ECDD', options: ['#F3ECDD', '#EFE6D2', '#F6F0E0', '#EAE0C8'] },
        fog: { label: '灰字', default: '#9A958A', options: ['#9A958A', '#948E80', '#A39C8E', '#8E8878'] },
        foil: { label: '箔金', default: '#C9A24B', options: ['#C9A24B', '#D0AA54', '#BE9842', '#D6B25E'] },
        line: { label: '描边', default: '#B8902F', options: ['#B8902F', '#C09A38', '#AA8428', '#C6A244'] }
      },
      fonts: { display: fontTok('无衬线', SANS, [SANS, MONO]), serif: fontTok('衬线', SERIF, [SERIF, HEI]), cjk: fontTok('中文', HEI, [HEI, SERIF]), mono: fontTok('等宽', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '暗夜金', colors: { bg: '#0E1116', ink: '#F3ECDD', fog: '#9A958A', foil: '#C9A24B', line: '#B8902F' } },
      { name: '墨黑金', colors: { bg: '#11141A', ink: '#EFE6D2', fog: '#948E80', foil: '#D0AA54', line: '#C09A38' } },
      { name: '深海金', colors: { bg: '#0C0F14', ink: '#F6F0E0', fog: '#A39C8E', foil: '#BE9842', line: '#AA8428' } },
      { name: '石墨金', colors: { bg: '#12161C', ink: '#EAE0C8', fog: '#8E8878', foil: '#D6B25E', line: '#C6A244' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 烫金星盘主体（等比缩放，悬环刻度指针底座）
      { id: 'fl-art', type: 'image', src: foilAstrolabeArt(), x: 90, y: 24, width: 900, height: 1125, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      // 双层金属描边框 + 四角转角线
      { id: 'fl-frame-o', type: 'shape', shapeKind: 'rect', x: 56, y: 56, width: 968, height: 1238, fill: 'transparent', border: { width: 1, color: { $t: 'colors.line' } }, opacity: 0.5, zIndex: 3 },
      { id: 'fl-frame-i', type: 'shape', shapeKind: 'rect', x: 72, y: 72, width: 936, height: 1206, fill: 'transparent', border: { width: 1, color: { $t: 'colors.line' } }, opacity: 0.3, zIndex: 3 },
      { id: 'fl-c-tl-h', type: 'shape', shapeKind: 'line', x: 56, y: 56, width: 120, height: 2, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      { id: 'fl-c-tl-v', type: 'shape', shapeKind: 'line', x: 56, y: 56, width: 2, height: 120, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      { id: 'fl-c-tr-h', type: 'shape', shapeKind: 'line', x: 904, y: 56, width: 120, height: 2, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      { id: 'fl-c-tr-v', type: 'shape', shapeKind: 'line', x: 1022, y: 56, width: 2, height: 120, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      { id: 'fl-c-bl-h', type: 'shape', shapeKind: 'line', x: 56, y: 1282, width: 120, height: 2, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      { id: 'fl-c-bl-v', type: 'shape', shapeKind: 'line', x: 56, y: 1162, width: 2, height: 120, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      { id: 'fl-c-br-h', type: 'shape', shapeKind: 'line', x: 904, y: 1282, width: 120, height: 2, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      { id: 'fl-c-br-v', type: 'shape', shapeKind: 'line', x: 1022, y: 1162, width: 2, height: 120, fill: { $t: 'colors.foil' }, opacity: 0.7, zIndex: 4 },
      // 文字
      { id: 'fl-kicker', type: 'text', content: 'ANNUAL REVIEW · 年度回顾', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, fontWeight: '600', color: { $t: 'colors.foil' }, letterSpacing: 7, textAlign: 'center', x: 90, y: 104, width: 900, height: 36, zIndex: 5, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'fl-title-scrim', type: 'shape', shapeKind: 'rect', x: 210, y: 856, width: 660, height: 196, fill: 'rgba(8,10,16,0.62)', borderRadius: 18, zIndex: 2 },
      { id: 'fl-title', type: 'text', content: '致静水流深', fontFamily: { $t: 'fonts.cjk' }, fontSize: 84, fontWeight: '600', color: { $t: 'colors.ink' }, letterSpacing: 8, textAlign: 'center', lineHeight: 1.1, x: 90, y: 876, width: 900, height: 104, zIndex: 6, animation: { name: 'fadeInUp', duration: 880, delay: 160 }, editable: { content: true, fontSize: { type: 'range', min: 76, max: 112 } } },
      { id: 'fl-gold', type: 'shape', shapeKind: 'rect', x: 490, y: 990, width: 100, height: 3, fill: { $t: 'colors.foil' }, zIndex: 5 },
      { id: 'fl-sub', type: 'text', content: '在不确定性中，守住确定的价值。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, color: { $t: 'colors.ink' }, opacity: 0.82, textAlign: 'center', x: 90, y: 1006, width: 900, height: 40, zIndex: 6, animation: { name: 'rise', duration: 800, delay: 260 }, editable: { content: true } },
      // 底部三栏：行事准则（无编造数字）
      { id: 'fl-d1', type: 'shape', shapeKind: 'line', x: 390, y: 1086, width: 2, height: 104, fill: { $t: 'colors.ink' }, opacity: 0.18, zIndex: 4 },
      { id: 'fl-d2', type: 'shape', shapeKind: 'line', x: 688, y: 1086, width: 2, height: 104, fill: { $t: 'colors.ink' }, opacity: 0.18, zIndex: 4 },
      { id: 'fl-c1', type: 'text', content: '长期', fontFamily: { $t: 'fonts.cjk' }, fontSize: 52, fontWeight: '800', color: { $t: 'colors.foil' }, letterSpacing: 8, textAlign: 'center', x: 90, y: 1082, width: 300, height: 72, zIndex: 6, animation: { name: 'fadeInUp', duration: 760, delay: 340 }, editable: { content: true } },
      { id: 'fl-c1l', type: 'text', content: '不追逐短期波动', fontFamily: { $t: 'fonts.cjk' }, fontSize: 23, color: { $t: 'colors.fog' }, textAlign: 'center', x: 90, y: 1158, width: 300, height: 34, zIndex: 6, editable: { content: true } },
      { id: 'fl-c2', type: 'text', content: '审慎', fontFamily: { $t: 'fonts.cjk' }, fontSize: 52, fontWeight: '800', color: { $t: 'colors.foil' }, letterSpacing: 8, textAlign: 'center', x: 390, y: 1082, width: 300, height: 72, zIndex: 6, animation: { name: 'fadeInUp', duration: 760, delay: 400 }, editable: { content: true } },
      { id: 'fl-c2l', type: 'text', content: '先算清，再出手', fontFamily: { $t: 'fonts.cjk' }, fontSize: 23, color: { $t: 'colors.fog' }, textAlign: 'center', x: 390, y: 1158, width: 300, height: 34, zIndex: 6, editable: { content: true } },
      { id: 'fl-c3', type: 'text', content: '守信', fontFamily: { $t: 'fonts.cjk' }, fontSize: 52, fontWeight: '800', color: { $t: 'colors.foil' }, letterSpacing: 8, textAlign: 'center', x: 690, y: 1082, width: 300, height: 72, zIndex: 6, animation: { name: 'fadeInUp', duration: 760, delay: 460 }, editable: { content: true } },
      { id: 'fl-c3l', type: 'text', content: '答应的事，做到', fontFamily: { $t: 'fonts.cjk' }, fontSize: 23, color: { $t: 'colors.fog' }, textAlign: 'center', x: 690, y: 1158, width: 300, height: 34, zIndex: 6, editable: { content: true } },
      { id: 'fl-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(300, 11, 0.5)}")`, opacity: 0.04, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
