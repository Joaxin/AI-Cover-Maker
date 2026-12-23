// src/core/templates/simple/trend-aura-gradient.ts
// 月下的一条小船（4:5）：实心月盘、山脊、海面波纹与帆船。
// 原光晕圆与居中堆叠撤掉，主体见 _fx/artH。
import type { Template } from '@/types/types'
import { HEI, SONG, MONO, fontTok } from '../_fx/common'
import { moonBoatArt } from '../_fx/artH'

export const trendAuraGradientTemplates: Template[] = [
  {
    id: 'trend-aura-gradient', name: '月下小船', version: '2.0.0', category: 'simple',
    tags: ['simple', 'moon', 'boat', 'night', 'sea', 'svg', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23111820"/><circle cx="76" cy="28" r="14" fill="%23F2E8D2"/><path d="M0 78 L26 64 L52 76 L78 66 L100 76 L100 125 L0 125 Z" fill="%230C1218"/><path d="M40 104 L40 76 L58 104 Z" fill="%23F2E8D2"/><path d="M22 106 h44 l-8 8 h-28 Z" fill="%23E8A33D"/><text x="7" y="26" font-family="Arial" font-size="14" font-weight="800" fill="%23F2E8D2">月亮升起</text><text x="7" y="44" font-family="Arial" font-size="14" font-weight="800" fill="%23F2E8D2">船还没靠岸</text></svg>',
    tokens: {
      colors: {
        bg: { label: '夜色', default: '#111820', options: ['#111820', '#0E141C', '#141C26', '#10161E'] },
        ink: { label: '文字', default: '#F2E8D2', options: ['#F2E8D2', '#EDE2C8', '#F5EEDC', '#E8DCC0'] },
        glowA: { label: '月影', default: '#E8A33D', options: ['#E8A33D', '#D98F2E', '#F0B04A', '#D98A3D'] },
        glowB: { label: '船帆', default: '#F2E8D2', options: ['#F2E8D2', '#EDE2C8', '#F5EEDC', '#E8DCC0'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('小字', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '夜海月影', colors: { bg: '#111820', ink: '#F2E8D2', glowA: '#E8A33D', glowB: '#F2E8D2' } },
      { name: '更深的夜', colors: { bg: '#0E141C', ink: '#EDE2C8', glowA: '#D98F2E', glowB: '#EDE2C8' } },
      { name: '微亮海面', colors: { bg: '#141C26', ink: '#F5EEDC', glowA: '#F0B04A', glowB: '#F5EEDC' } },
      { name: '暖月夜航', colors: { bg: '#10161E', ink: '#E8DCC0', glowA: '#D98A3D', glowB: '#E8DCC0' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ag-art', type: 'image', src: moonBoatArt('#111820', '#E8A33D'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'ag-kicker', type: 'text', content: '第 09 期 · 夜航', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, letterSpacing: 5, color: { $t: 'colors.glowA' }, fontWeight: '700', x: 88, y: 84, width: 420, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'ag-title', type: 'text', content: '月亮升起\n船还没靠岸', fontFamily: { $t: 'fonts.heading' }, fontSize: 108, fontWeight: '900', lineHeight: 1.2, color: { $t: 'colors.ink' }, x: 84, y: 146, width: 600, height: 280, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 76, max: 134 }, position: true } },
      { id: 'ag-sub', type: 'text', content: '夜里赶路的人，心里都有一盏船灯。', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, color: { $t: 'colors.ink' }, opacity: 0.82, x: 88, y: 452, width: 620, height: 50, zIndex: 4, editable: { content: true, position: true } },
      { id: 'ag-foot', type: 'text', content: 'SLOW LIGHT · 2026.09', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.6, textAlign: 'center', x: 340, y: 1276, width: 400, height: 34, zIndex: 4, editable: { content: true } }
    ]
  }
]
