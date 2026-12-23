// src/core/templates/chinese/hy-ink-wash.ts
// HY 系列 · 水墨留痕（4:5 竖版）｜ 宣纸底 + 水墨山河主体（见 _fx/artC）+ 朱印
import type { Template } from '@/types/types'
import { SONG, MONO, fontTok } from '../_fx/trend'
import { inkWashArt } from '../_fx/artC'

export const hyInkWashTemplates: Template[] = [
  {
    id: 'hy-ink-wash', name: '水墨留痕', version: '2.0.0', category: 'chinese',
    tags: ['hy', 'chinese', 'ink', 'calligraphy', 'seal', '4:5', 'oriental'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23EFE7DA"/><circle cx="78" cy="30" r="9" fill="%23B4463A"/><path d="M0 78 L18 48 L34 70 L50 42 L68 72 L84 52 L100 74 L100 125 L0 125 Z" fill="%234A463E"/><path d="M0 102 Q26 84 44 100 L44 125 L0 125 Z" fill="%23242421"/><path d="M100 100 Q74 82 58 100 L58 125 L100 125 Z" fill="%23242421"/><text x="16" y="30" font-family="serif" font-size="14" font-weight="700" fill="%23242421">墨里山河</text></svg>',
    tokens: {
      colors: {
        bg: { label: '宣纸', default: '#EFE7DA', options: ['#EFE7DA', '#F2ECE1', '#E7E1D3', '#EDE4D2'] },
        ink: { label: '墨色', default: '#242421', options: ['#242421', '#1A1A18', '#332F2A', '#2A2822'] },
        wash: { label: '淡墨', default: '#8A8478', options: ['#8A8478', '#9C968A', '#756F64', '#847C6E'] },
        seal: { label: '朱印', default: '#B4463A', options: ['#B4463A', '#A63A2E', '#C25E4A', '#9C3A32'] },
        accent: { label: '点缀', default: '#5A6B5D', options: ['#5A6B5D', '#6B7762', '#4A5A4E', '#64755F'] }
      },
      fonts: { brush: fontTok('书法标题', SONG, [SONG]), cjk: fontTok('中文', SONG, [SONG]), mono: fontTok('等宽标注', MONO, [MONO]) }
    },
    presets: [
      { name: '宣纸素墨', colors: { bg: '#EFE7DA', ink: '#242421', wash: '#8A8478', seal: '#B4463A', accent: '#5A6B5D' } },
      { name: '陈年老宣', colors: { bg: '#F2ECE1', ink: '#1A1A18', wash: '#9C968A', seal: '#A63A2E', accent: '#6B7762' } },
      { name: '烟灰麻纸', colors: { bg: '#E7E1D3', ink: '#332F2A', wash: '#756F64', seal: '#C25E4A', accent: '#4A5A4E' } },
      { name: '暖宣淡墨', colors: { bg: '#EDE4D2', ink: '#2A2822', wash: '#847C6E', seal: '#9C3A32', accent: '#64755F' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'iw-art', type: 'image', src: inkWashArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1100 } },
      { id: 'iw-kicker', type: 'text', content: '水 墨 · 一 卷', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, letterSpacing: 8, textAlign: 'center', color: { $t: 'colors.ink' }, opacity: 0.62, x: 340, y: 84, width: 400, height: 46, zIndex: 5, editable: { content: true } },
      { id: 'iw-title', type: 'text', content: '墨里山河', fontFamily: { $t: 'fonts.brush' }, fontSize: 144, fontWeight: '900', letterSpacing: 18, textAlign: 'center', color: { $t: 'colors.ink' }, x: 40, y: 146, width: 800, height: 210, zIndex: 5, animation: { name: 'fadeInUp', duration: 1000 }, editable: { content: true } },
      { id: 'iw-en', type: 'text', content: 'INK, MOUNTAINS AND RIVERS', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, letterSpacing: 4, textAlign: 'center', color: { $t: 'colors.ink' }, opacity: 0.58, x: 190, y: 372, width: 700, height: 42, zIndex: 5, editable: { content: true } },
      { id: 'iw-note-bg', type: 'shape', shapeKind: 'rect', x: 228, y: 1238, width: 624, height: 70, borderRadius: 35, fill: '#242421', opacity: 0.52, zIndex: 4 },
    { id: 'iw-note', type: 'text', content: '留白是无声的水声，墨落才有山。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, letterSpacing: 3, textAlign: 'center', color: '#EFE7DA', x: 190, y: 1246, width: 700, height: 54, zIndex: 5, shadow: { offsetX: 0, offsetY: 3, blur: 10, color: 'rgba(30,28,24,0.7)' }, editable: { content: true } },
      { id: 'iw-seal', type: 'shape', shapeKind: 'rect', x: 928, y: 1188, width: 88, height: 88, borderRadius: 8, fill: { $t: 'colors.seal' }, zIndex: 5 },
      { id: 'iw-seal-text', type: 'text', content: '山\n河', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, fontWeight: '900', lineHeight: 1.15, textAlign: 'center', color: '#EFE7DA', x: 928, y: 1196, width: 88, height: 76, zIndex: 6, editable: { content: true } }
    ]
  }
]
