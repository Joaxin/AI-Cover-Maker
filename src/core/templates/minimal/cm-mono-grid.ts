// src/core/templates/minimal/cm-mono-grid.ts
// 一台打字机（16:9）：纸页、滑架、色带轮与四排圆键占右半，
// 左半网格虚空给标题。原 SaaS 腔网格线撤掉，主体见 _fx/artH。
import type { Template } from '@/types/types'
import { HEI, SONG, MONO, fontTok } from '../_fx/common'
import { typewriterArt } from '../_fx/artH'

export const cmMonoGridTemplates: Template[] = [
  {
    id: 'cm-mono-grid', name: '打字机', version: '2.0.0', category: 'minimal',
    tags: ['minimal', 'typewriter', 'mono', 'writing', 'svg', '16:9'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%23F4F4F2"/><rect x="96" y="8" width="44" height="40" fill="%23FBF8F1" stroke="%231A1A1A" stroke-width="2"/><path d="M88 76 L94 52 L146 52 L152 76 Z" fill="%232B2B2B"/><circle cx="104" cy="64" r="4" fill="%23FBF8F1"/><circle cx="118" cy="64" r="4" fill="%23FBF8F1"/><circle cx="132" cy="64" r="4" fill="%23FBF8F1"/><rect x="108" y="54" width="24" height="5" fill="%23FF5C00"/><text x="8" y="38" font-family="Arial" font-size="16" font-weight="800" fill="%231A1A1A">打字机</text><text x="8" y="58" font-family="Arial" font-size="16" font-weight="800" fill="%231A1A1A">不删改</text></svg>',
    tokens: {
      colors: {
        bg: { label: '纸面', default: '#F4F4F2', options: ['#F4F4F2', '#EFEFEA', '#F7F4EC', '#ECEAE4'] },
        ink: { label: '墨色', default: '#1A1A1A', options: ['#1A1A1A', '#222222', '#2B2620', '#1E1E1E'] },
        accent: { label: '橙标', default: '#FF5C00', options: ['#FF5C00', '#F4511E', '#E85A17', '#FF6B35'] },
        c1: { label: '机身灰', default: '#555555', options: ['#555555', '#4A4A4A', '#5E564C', '#4E4E4E'] },
        c2: { label: '浅灰', default: '#CCCCCC', options: ['#CCCCCC', '#C4C4C0', '#D2CBC0', '#C9C9C9'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('等宽小字', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '纸白橙标', colors: { bg: '#F4F4F2', ink: '#1A1A1A', accent: '#FF5C00', c1: '#555555', c2: '#CCCCCC' } },
      { name: '灰纸深橙', colors: { bg: '#EFEFEA', ink: '#222222', accent: '#F4511E', c1: '#4A4A4A', c2: '#C4C4C0' } },
      { name: '暖纸赭橙', colors: { bg: '#F7F4EC', ink: '#2B2620', accent: '#E85A17', c1: '#5E564C', c2: '#D2CBC0' } },
      { name: '雾灰亮橙', colors: { bg: '#ECEAE4', ink: '#1E1E1E', accent: '#FF6B35', c1: '#4E4E4E', c2: '#C9C9C9' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cm-art', type: 'image', src: typewriterArt('#1A1A1A', '#FF5C00'), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'cm-kicker', type: 'text', content: 'MONOSPACE · 等宽字阵', fontFamily: { $t: 'fonts.mono' }, fontSize: 27, letterSpacing: 5, color: { $t: 'colors.accent' }, fontWeight: '700', x: 112, y: 176, width: 640, height: 38, zIndex: 4, editable: { content: true } },
      { id: 'cm-title', type: 'text', content: '打字机\n不删改', fontFamily: { $t: 'fonts.heading' }, fontSize: 128, fontWeight: '900', lineHeight: 1.2, color: { $t: 'colors.ink' }, x: 108, y: 248, width: 560, height: 330, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 88, max: 160 }, position: true } },
      { id: 'cm-sub', type: 'text', content: '打错一个字，就让它留在纸上。', fontFamily: { $t: 'fonts.heading' }, fontSize: 38, color: { $t: 'colors.ink' }, opacity: 0.78, x: 112, y: 612, width: 720, height: 54, zIndex: 4, editable: { content: true, position: true } },
      { id: 'cm-num', type: 'text', content: '07', fontFamily: { $t: 'fonts.mono' }, fontSize: 76, fontWeight: '700', color: { $t: 'colors.accent' }, x: 112, y: 700, width: 180, height: 96, zIndex: 4, editable: { content: true } },
      { id: 'cm-foot', type: 'text', content: 'CM · SYS/GRID', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, letterSpacing: 4, color: { $t: 'colors.ink' }, opacity: 0.55, x: 112, y: 828, width: 420, height: 34, zIndex: 4, editable: { content: true } }
    ]
  }
]
