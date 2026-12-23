// src/core/templates/business/hy-foil-emboss.ts —— 烫金压凹 Foil Emboss（4:5）
// 描金花瓶牡丹纹样主体（见 _fx/artF.ts foilEmbossArt）+ 烫金字（亮层+暗层叠出金属高光）。
// HY 标记：id / 导出名 / tags 带 hy。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, SONG, grain, fontTok } from '../_fx/trend'
import { foilEmbossArt } from '../_fx/artF'

export const hyFoilEmbossTemplates: Template[] = [
  {
    id: 'hy-foil-emboss', name: '烫金压凹', version: '1.0.0', category: 'business',
    tags: ['hy', 'business', 'foil', 'emboss', 'luxury', 'serif', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%23181410"/><path d="M28 92 L28 44 Q28 16 54 16 Q80 16 80 44 L80 92" fill="none" stroke="%23E6C878" stroke-width="1.6"/><circle cx="54" cy="42" r="13" fill="none" stroke="%23E6C878" stroke-width="1.6"/><path d="M42 92 c-4 -12 2 -20 12 -20 c10 0 16 8 12 20 c-3 8 -21 8 -24 0 Z" fill="none" stroke="%23E6C878" stroke-width="1.6"/><rect x="30" y="112" width="48" height="5" fill="%23E6C878"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸底', default: '#181410', options: ['#181410', '#1C1610', '#141210', '#1A1410'] },
        foil: { label: '烫金', default: '#E6C878', options: ['#E6C878', '#E0BE6E', '#ECCF8A', '#DDB868'] },
        foilDeep: { label: '金暗', default: '#8A6A2E', options: ['#8A6A2E', '#7E622A', '#967434', '#84642C'] },
        ink: { label: '文字', default: '#EDE4D2', options: ['#EDE4D2', '#EADFC8', '#F0E8D8', '#E6DAC2'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, SONG, HEI]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '哑光金', colors: { bg: '#181410', foil: '#E6C878', foilDeep: '#8A6A2E', ink: '#EDE4D2' } },
      { name: '深棕金', colors: { bg: '#1C1610', foil: '#E0BE6E', foilDeep: '#7E622A', ink: '#EADFC8' } },
      { name: '炭黑金', colors: { bg: '#141210', foil: '#ECCF8A', foilDeep: '#967434', ink: '#F0E8D8' } },
      { name: '可可金', colors: { bg: '#1A1410', foil: '#DDB868', foilDeep: '#84642C', ink: '#E6DAC2' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'fe-vignette', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.4) 100%)', zIndex: 1 },
      // —— 双线凹凸细框 ——
      { id: 'fe-frame-out', type: 'shape', shapeKind: 'rect', x: 64, y: 56, width: 952, height: 1238, fill: 'transparent', borderRadius: 8, border: { width: 2, color: { $t: 'colors.foil' } }, opacity: 0.5, zIndex: 3 },
      { id: 'fe-frame-in', type: 'shape', shapeKind: 'rect', x: 78, y: 70, width: 924, height: 1210, fill: 'transparent', borderRadius: 6, border: { width: 1, color: { $t: 'colors.foilDeep' } }, opacity: 0.5, zIndex: 3 },
      // —— 烫金器物纹样：描金花瓶牡丹（等比缩放）——
      { id: 'fe-art', type: 'image', src: foilEmbossArt(), x: 110, y: 64, width: 860, height: 1075, objectFit: 'fill', zIndex: 2, editable: { position: true, size: { type: 'scale' } } },
      { id: 'fe-kicker', type: 'text', content: '烫金压凹 · 请柬', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.75, letterSpacing: 10, textAlign: 'center', x: 140, y: 96, width: 800, height: 34, zIndex: 8, animation: { name: 'fadeIn', duration: 800 } },
      // —— 烫金主标（暗层 + 亮层，ghost 豁免 CLASH）——
      { id: 'fe-title-ghost', type: 'text', content: '鎏金一刻', fontFamily: { $t: 'fonts.heading' }, fontSize: 88, fontWeight: '700', color: { $t: 'colors.foilDeep' }, letterSpacing: 16, x: 90, y: 1148, width: 900, height: 120, textAlign: 'center', zIndex: 6, animation: { name: 'fadeInUp', duration: 900 } },
      { id: 'fe-title', type: 'text', content: '鎏金一刻', fontFamily: { $t: 'fonts.heading' }, fontSize: 88, fontWeight: '700', color: { $t: 'colors.foil' }, letterSpacing: 16, x: 90, y: 1142, width: 900, height: 120, textAlign: 'center', zIndex: 7, animation: { name: 'fadeInUp', duration: 900, delay: 80 }, editable: { content: true, fontSize: { type: 'range', min: 68, max: 104 } } },
      { id: 'fe-sub', type: 'text', content: '把时间，压成一片可触摸的光泽。', fontFamily: { $t: 'fonts.heading' }, fontSize: 29, color: { $t: 'colors.ink' }, opacity: 0.84, letterSpacing: 3, textAlign: 'center', x: 140, y: 1252, width: 800, height: 44, zIndex: 8, animation: { name: 'rise', duration: 800, delay: 280 }, editable: { content: true } },
      { id: 'fe-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(300, 19, 0.55)}")`, opacity: 0.06, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
