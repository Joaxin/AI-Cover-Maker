// src/core/templates/nature/hy-japandi.ts
// HY 系列 · 侘寂侘风（4:5 竖版）｜ 对标 Japandi / Wabi-sabi 的静谧留白与矿物暖色
import type { Template } from '@/types/types'
import { SANS, SONG, SERIF, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { japandiArt } from '../_fx/artK'

export const hyJapandiTemplates: Template[] = [
  {
    id: 'hy-japandi', name: '侘寂静物', version: '2.0.0', category: 'nature',
    tags: ['hy', 'japandi', 'wabi sabi', 'minimal', 'warm', '4:5', 'zen'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23F2EDE4"/><circle cx="50" cy="52" r="30" fill="%23DCD2C4"/><circle cx="50" cy="52" r="30" fill="none" stroke="%23B8AC9B" stroke-width="1"/><rect x="0" y="88" width="100" height="1" fill="%23B8AC9B"/><rect x="40" y="100" width="20" height="20" fill="%23B4463A"/><rect x="14" y="18" width="26" height="2" fill="%234A443C"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸色', default: '#F2EDE4', options: ['#F2EDE4', '#F7F4EE', '#EDE7DC', '#EFE3D2'] },
        ink: { label: '墨色', default: '#4A443C', options: ['#4A443C', '#3A3630', '#2E2A26', '#453A30'] },
        muted: { label: '淡影', default: '#B8AC9B', options: ['#B8AC9B', '#C4BAA9', '#A69A88', '#B09A80'] },
        orb: { label: '月轮', default: '#DCD2C4', options: ['#DCD2C4', '#E3DCD0', '#D3C7B6', '#DECDB2'] },
        seal: { label: '朱印', default: '#B4463A', options: ['#B4463A', '#A63A2E', '#C25E4A', '#9A4A30'] }
      },
      fonts: { display: fontTok('英文', SERIF, [SERIF, SANS, MONO]), cjk: fontTok('中文', SONG, [SONG, HEI, SANS]), mono: fontTok('等宽', MONO, [MONO, SANS, SERIF]) }
    },
    presets: [
      { name: '宣纸月轮', colors: { bg: '#F2EDE4', ink: '#4A443C', muted: '#B8AC9B', orb: '#DCD2C4', seal: '#B4463A' } },
      { name: '亚麻晨雾', colors: { bg: '#F7F4EE', ink: '#3A3630', muted: '#C4BAA9', orb: '#E3DCD0', seal: '#A63A2E' } },
      { name: '粗陶茶室', colors: { bg: '#EDE7DC', ink: '#2E2A26', muted: '#A69A88', orb: '#D3C7B6', seal: '#C25E4A' } },
      { name: '枯山黄昏', colors: { bg: '#EFE3D2', ink: '#453A30', muted: '#B09A80', orb: '#DECDB2', seal: '#9A4A30' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'jp-art', type: 'image', src: japandiArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1100 } },
      { id: 'jp-hy', type: 'text', content: 'HY', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.42, letterSpacing: 4, x: 90, y: 84, width: 220, height: 32, zIndex: 9 },
      { id: 'jp-kicker', type: 'text', content: 'QUIET MORNING', fontFamily: { $t: 'fonts.display' }, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.5, letterSpacing: 6, textAlign: 'right', x: 690, y: 84, width: 300, height: 32, zIndex: 9, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'jp-title', type: 'text', content: '山静日长', fontFamily: { $t: 'fonts.cjk' }, fontSize: 104, fontWeight: '500', color: { $t: 'colors.ink' }, letterSpacing: 16, x: 90, y: 150, width: 640, height: 150, zIndex: 9, animation: { name: 'fadeIn', duration: 1400, easing: 'ease-out' }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 124 } } },
      { id: 'jp-en', type: 'text', content: 'Stillness, slowly.', fontFamily: { $t: 'fonts.display' }, fontSize: 42, color: { $t: 'colors.ink' }, opacity: 0.84, letterSpacing: 1, x: 94, y: 316, shadow: { offsetX: 0, offsetY: 0, blur: 14, color: 'rgba(242,237,228,0.95)' }, width: 560, height: 64, zIndex: 9, animation: { name: 'rise', duration: 1200, delay: 200 }, editable: { content: true } },
      { id: 'jp-seal', type: 'shape', shapeKind: 'rect', x: 914, y: 1196, width: 76, height: 76, borderRadius: 6, fill: { $t: 'colors.seal' }, opacity: 0.92, zIndex: 8 },
      { id: 'jp-note', type: 'text', content: '一枝山茶，一碗热茶，日子就慢下来了。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, color: { $t: 'colors.ink' }, opacity: 0.78, x: 90, y: 1212, width: 780, height: 46, zIndex: 9, animation: { name: 'rise', duration: 1000, delay: 340 }, editable: { content: true } },
      { id: 'jp-meta', type: 'text', content: 'HY · STUDIO NOTE', fontFamily: { $t: 'fonts.mono' }, fontSize: 18, color: { $t: 'colors.ink' }, opacity: 0.42, letterSpacing: 3, x: 90, y: 1274, width: 500, height: 28, zIndex: 9 },
      { id: 'jp-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(340, 13, 0.55)}")`, opacity: 0.055, mixBlendMode: 'multiply', zIndex: 12 }
    ]
  }
]
