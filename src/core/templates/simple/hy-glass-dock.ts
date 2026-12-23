// src/core/templates/simple/hy-glass-dock.ts
// 一把木椅与一盏落地灯（4:5）：外套搭在椅背上，书搁在座面，
// 边桌一杯水。原毛玻璃白卡撤掉，主体见 _fx/artH。
import type { Template } from '@/types/types'
import { HEI, SONG, MONO, fontTok } from '../_fx/common'
import { chairLampArt } from '../_fx/artH'

export const hyGlassDockTemplates: Template[] = [
  {
    id: 'hy-glass-dock', name: '椅子与灯', version: '2.0.0', category: 'simple',
    tags: ['simple', 'chair', 'lamp', 'home', 'still-life', 'svg', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23F4EFE4"/><path d="M74 58 L82 36 L96 36 L100 58 Z" fill="%23F2E3C2"/><rect x="30" y="52" width="34" height="8" fill="%237A5230"/><rect x="30" y="66" width="34" height="7" fill="%237A5230"/><rect x="28" y="82" width="40" height="7" fill="%23B4552D"/><rect x="30" y="89" width="5" height="24" fill="%235C3D22"/><rect x="60" y="89" width="5" height="24" fill="%235C3D22"/><text x="8" y="26" font-family="Arial" font-size="14" font-weight="800" fill="%231B1F2A">把日子</text><text x="8" y="44" font-family="Arial" font-size="14" font-weight="800" fill="%231B1F2A">过成静物</text></svg>',
    tokens: {
      colors: {
        bg: { label: '墙面', default: '#F4EFE4', options: ['#F4EFE4', '#EFE9DC', '#F7F2E8', '#ECE5D6'] },
        ink: { label: '文字', default: '#1B1F2A', options: ['#1B1F2A', '#26221C', '#2E2A23', '#1F2620'] },
        glass: { label: '纸面', default: '#FBF8F1', options: ['#FBF8F1', '#F7F2E8', '#FFFFFF', '#F3EDE0'] },
        stroke: { label: '木色', default: '#7A5230', options: ['#7A5230', '#6E4A2C', '#8A5A3B', '#5C3D22'] },
        accent: { label: '点缀', default: '#B4552D', options: ['#B4552D', '#A64A28', '#C05F36', '#9E4A2A'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('小字', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '暖墙陶土', colors: { bg: '#F4EFE4', ink: '#1B1F2A', glass: '#FBF8F1', stroke: '#7A5230', accent: '#B4552D' } },
      { name: '旧纸深木', colors: { bg: '#EFE9DC', ink: '#26221C', glass: '#F7F2E8', stroke: '#6E4A2C', accent: '#A64A28' } },
      { name: '奶油浅木', colors: { bg: '#F7F2E8', ink: '#2E2A23', glass: '#FFFFFF', stroke: '#8A5A3B', accent: '#C05F36' } },
      { name: '灰暖墙面', colors: { bg: '#ECE5D6', ink: '#1F2620', glass: '#F3EDE0', stroke: '#5C3D22', accent: '#9E4A2A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'gd-art', type: 'image', src: chairLampArt('#1B1F2A', '#B4552D'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'gd-kicker', type: 'text', content: 'WEEKLY REVIEW · 本周回顾', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, letterSpacing: 4, color: { $t: 'colors.accent' }, fontWeight: '700', x: 96, y: 84, width: 620, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'gd-title', type: 'text', content: '把日子\n过成静物', fontFamily: { $t: 'fonts.heading' }, fontSize: 108, fontWeight: '900', lineHeight: 1.18, color: { $t: 'colors.ink' }, x: 92, y: 140, width: 520, height: 280, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 76, max: 136 }, position: true } },
      { id: 'gd-sub', type: 'text', content: '椅子空着，灯亮着，\n等你回来坐一会儿。', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, lineHeight: 1.55, color: { $t: 'colors.ink' }, opacity: 0.78, x: 560, y: 252, width: 440, height: 116, zIndex: 4, editable: { content: true, position: true } },
      { id: 'gd-foot', type: 'text', content: 'v2.5 · 家里的一角', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.55, x: 96, y: 1272, width: 420, height: 34, zIndex: 4, editable: { content: true } }
    ]
  }
]
