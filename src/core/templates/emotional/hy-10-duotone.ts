// src/core/templates/emotional/hy-10-duotone.ts
// HY 系列 · 双色调情绪影像（1080×1920 9:16）｜拱窗前的侧脸，暗部青 / 亮部橙
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { duotoneArt } from '../_fx/artG'

export const hy10DuotoneTemplates: Template[] = [
  {
    id: 'hy-10-duotone', name: '双色调情绪', version: '2.0.0', category: 'emotional',
    tags: ['hy', 'duotone', '双色调', 'film', '情绪', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%2308171F"/><path d="M14 108V52Q14 22 50 22Q86 22 86 52V108Z" fill="%230E4E63"/><circle cx="38" cy="46" r="10" fill="%2304141C"/><path d="M58 40Q70 52 64 68Q72 74 62 80L66 108H30Q34 70 44 52Q50 40 58 40Z" fill="%2304141C"/><path d="M64 68Q72 74 62 80" fill="none" stroke="%23F0A868" stroke-width="3"/><rect x="10" y="126" width="62" height="8" rx="4" fill="%23E8F4F6"/><rect x="10" y="142" width="44" height="6" rx="3" fill="%23E8F4F6" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底片底色', default: '#08171F', options: ['#08171F', '#06141C', '#0C1E26', '#071A18'] },
        ink: { label: '文字', default: '#E8F4F6', options: ['#E8F4F6', '#FFF1E2', '#EAF2F0', '#E6F6EF'] },
        accent: { label: '暗部色', default: '#0E4E63', options: ['#0E4E63', '#0A3D52', '#14586E', '#0E4A44'] },
        accent2: { label: '亮部色', default: '#F0A868', options: ['#F0A868', '#FFB057', '#F2C49B', '#E8B14C'] },
        surface: { label: '面板', default: '#123240', options: ['#123240', '#0E2A38', '#16323E', '#102E2A'] }
      },
      fonts: { display: fontTok('英文', SANS, [SANS, MONO]), cjk: fontTok('中文', HEI, [HEI, SANS]), mono: fontTok('等宽', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '午夜青', colors: { bg: '#08171F', ink: '#E8F4F6', accent: '#0E4E63', accent2: '#F0A868', surface: '#123240' } },
      { name: '深海橙', colors: { bg: '#06141C', ink: '#FFF1E2', accent: '#0A3D52', accent2: '#FFB057', surface: '#0E2A38' } },
      { name: '青灰暖阳', colors: { bg: '#0C1E26', ink: '#EAF2F0', accent: '#14586E', accent2: '#F2C49B', surface: '#16323E' } },
      { name: '墨绿琥珀', colors: { bg: '#071A18', ink: '#E6F6EF', accent: '#0E4A44', accent2: '#E8B14C', surface: '#102E2A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'dt-art', type: 'image', src: duotoneArt(), x: 0, y: 0, width: 1080, height: 1920, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'dt-kicker', type: 'text', content: 'DUOTONE / 情绪冲印', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.8, letterSpacing: 5, lineHeight: 1.2, x: 96, y: 112, width: 640, height: 40, zIndex: 10, animation: { name: 'fadeIn', duration: 700 }, editable: { content: true } },
      { id: 'dt-no', type: 'text', content: 'No. 10 / 2026', fontFamily: { $t: 'fonts.display' }, fontSize: 20, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.65, letterSpacing: 4, lineHeight: 1.2, textAlign: 'right', x: 640, y: 116, width: 344, height: 34, zIndex: 10, editable: { content: true } },
      { id: 'dt-watermark', type: 'text', content: '10', fontFamily: { $t: 'fonts.display' }, fontSize: 200, fontWeight: '800', color: { $t: 'colors.accent2' }, opacity: 0.09, lineHeight: 1.2, textAlign: 'right', x: 640, y: 940, width: 344, height: 240, zIndex: 5 },
      { id: 'dt-cap', type: 'text', content: '底片 NO.10 · 双色冲印', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, fontWeight: '600', color: { $t: 'colors.ink' }, opacity: 0.72, letterSpacing: 2, lineHeight: 1.2, x: 96, y: 1252, width: 560, height: 34, zIndex: 10, animation: { name: 'fadeIn', duration: 700, delay: 200 }, editable: { content: true } },
      { id: 'dt-title', type: 'text', content: '侧脸被光\n切成两半', fontFamily: { $t: 'fonts.cjk' }, fontSize: 96, fontWeight: '700', color: { $t: 'colors.ink' }, lineHeight: 1.3, letterSpacing: 2, x: 96, y: 1316, width: 888, height: 270, zIndex: 11, animation: { name: 'fadeInUp', duration: 860, delay: 140 }, editable: { content: true, fontSize: { type: 'range', min: 72, max: 116 } } },
      { id: 'dt-en', type: 'text', content: 'ONE FACE, TWO LIGHTS', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.accent2' }, opacity: 0.9, letterSpacing: 3, lineHeight: 1.2, x: 96, y: 1608, width: 888, height: 44, zIndex: 11, editable: { content: true } },
      { id: 'dt-sub', type: 'text', content: '左边是夜里，右边还没下班', fontFamily: { $t: 'fonts.cjk' }, fontSize: 38, fontWeight: '500', color: { $t: 'colors.ink' }, opacity: 0.88, lineHeight: 1.4, x: 96, y: 1672, width: 888, height: 60, zIndex: 11, animation: { name: 'rise', duration: 800, delay: 260 }, editable: { content: true } },
      { id: 'dt-pill', type: 'shape', shapeKind: 'rect', x: 96, y: 1768, width: 372, height: 96, fill: { $t: 'colors.surface' }, borderRadius: 48, zIndex: 10 },
      { id: 'dt-pill-t', type: 'text', content: '存下这张', fontFamily: { $t: 'fonts.cjk' }, fontSize: 32, fontWeight: '700', color: { $t: 'colors.ink' }, lineHeight: 3, letterSpacing: 2, textAlign: 'center', x: 96, y: 1768, width: 372, height: 96, zIndex: 11, editable: { content: true } },
      { id: 'dt-foot', type: 'text', content: 'STUDIO HY · DUOTONE SERIES', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, fontWeight: '600', color: { $t: 'colors.ink' }, opacity: 0.6, letterSpacing: 2, lineHeight: 1.2, textAlign: 'right', x: 520, y: 1804, width: 464, height: 30, zIndex: 11, editable: { content: true } },
      { id: 'dt-scan', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, rgba(0,0,0,0) 1px, rgba(0,0,0,0) 4px)', opacity: 0.6, zIndex: 13 },
      { id: 'dt-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grainSoft(300, 23, 0.55)}")`, opacity: 0.09, mixBlendMode: 'multiply', zIndex: 14 }
    ]
  }
]
