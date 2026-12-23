// src/core/templates/acg/hy-anime-sky.ts
// HY 系列 · 动画天空主视觉（竖版 1080x1440）：少女乘纸飞机穿云看夕阳，围巾飞扬
// （SVG 场景见 _fx/artB animeSkyArt）
import type { Template } from '@/types/types'
import { SANS, HEI, IMPACT, MONO, fontTok } from '../_fx/trend'
import { animeSkyArt } from '../_fx/artB'

export const hyAnimeSkyTemplates: Template[] = [
  {
    id: 'hy-anime-sky', name: '动画天空主视觉', version: '2.0.0', category: 'acg',
    tags: ['hy', 'anime', 'sky', 'clouds', 'key visual', '1080x1440', 'acg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="120" viewBox="0 0 90 120"><rect width="90" height="120" fill="%233E6396"/><rect y="82" width="90" height="38" fill="%23F6B26B"/><path d="M8 88 L78 56 L46 94 Z" fill="%23FFFFFF"/><circle cx="46" cy="58" r="9" fill="%23FFE3D0"/><text x="7" y="26" font-family="Arial" font-size="13" font-weight="900" fill="%23FFFFFF">乘纸飞机</text><text x="7" y="44" font-family="Arial" font-size="13" font-weight="900" fill="%23FFFFFF">去看夕阳</text></svg>',
    tokens: {
      colors: {
        bg: { label: '夜空', default: '#12305E', options: ['#12305E', '#16305E', '#0F2A5C', '#1B3462'] },
        glow: { label: '夕照', default: '#FFB86B', options: ['#FFB86B', '#FF9671', '#FFD98A', '#FFA87E'] },
        ink: { label: '文字', default: '#FFFFFF', options: ['#FFFFFF', '#FFF7ED', '#FFF3E6', '#FFE9D6'] }
      },
      fonts: { display: fontTok('英文标题', IMPACT, [IMPACT, SANS, MONO]), cjk: fontTok('中文', HEI, [HEI, SANS, MONO]), mono: fontTok('等宽标注', MONO, [MONO, SANS, IMPACT]) }
    },
    presets: [
      { name: '黄昏飞行', colors: { bg: '#12305E', glow: '#FFB86B', ink: '#FFFFFF' } },
      { name: '晚霞橙', colors: { bg: '#16305E', glow: '#FF9671', ink: '#FFF7ED' } },
      { name: '金色云海', colors: { bg: '#0F2A5C', glow: '#FFD98A', ink: '#FFF3E6' } },
      { name: '暮云暖', colors: { bg: '#1B3462', glow: '#FFA87E', ink: '#FFE9D6' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1440, defaultWidth: 1080, defaultHeight: 1440, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'as-art', type: 'image', src: animeSkyArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1440, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'as-kicker', type: 'text', content: 'SUMMER SIGNAL · EP.07', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, fontWeight: '700', color: { $t: 'colors.glow' }, letterSpacing: 6, x: 84, y: 84, width: 640, height: 36, zIndex: 10, editable: { content: true } },
      { id: 'as-title', type: 'text', content: '乘纸飞机\n去看夕阳', fontFamily: { $t: 'fonts.cjk' }, fontSize: 124, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 6, lineHeight: 1.2, x: 80, y: 140, width: 700, height: 320, zIndex: 10, shadow: { color: 'rgba(10,24,48,0.55)', blur: 22, offsetX: 0, offsetY: 6 }, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 80, max: 150 }, position: true } },
      { id: 'as-en', type: 'text', content: 'PAPER PLANE SUNSET', fontFamily: { $t: 'fonts.display' }, fontSize: 34, color: { $t: 'colors.glow' }, letterSpacing: 8, x: 86, y: 472, width: 720, height: 46, zIndex: 10, editable: { content: true } },
      { id: 'as-sub', type: 'text', content: '在被夕阳染透之前，我们一直在飞。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, fontWeight: '700', color: '#12305E', x: 84, y: 1306, width: 820, height: 52, zIndex: 10, editable: { content: true, position: true } }
    ]
  }
]
