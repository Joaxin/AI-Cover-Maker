// src/core/templates/retro/hy-chrome-lustre.ts —— 铬球静物 Chrome Lustre（1:1）
// 与 hy-chrome-y2k 差异化：本张是银蓝铬球群落在棋盘地面，球面映窗格与地平线。
// HY 标记：id / 导出名 / tags 带 hy，脚注嵌入「HY CHROME LUSTRE / 2026」。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, grain, fontTok } from '../_fx/trend'
import { chromeSpheresArt } from '../_fx/artJ'

export const hyChromeLustreTemplates: Template[] = [
  {
    id: 'hy-chrome-lustre', name: '铬球静物', version: '2.0.0', category: 'retro',
    tags: ['hy', 'retro', 'chrome', 'spheres', 'still life', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23E9EEF8"/><circle cx="58" cy="56" r="30" fill="%23AFC2DE"/><path d="M28 48 Q58 62 88 48 L88 58 Q58 72 28 58 Z" fill="%2333405E"/><ellipse cx="46" cy="40" rx="10" ry="6" fill="%23FFFFFF"/><circle cx="24" cy="72" r="13" fill="%23AFC2DE"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#E9EEF8', options: ['#E9EEF8', '#E4EAF4', '#EDF1F8', '#E0E8F2'] },
        ink: { label: '文字', default: '#33405E', options: ['#33405E', '#2E3A56', '#3A4A66', '#2A3650'] },
        accentA: { label: '铬蓝', default: '#7388B4', options: ['#7388B4', '#6B80AA', '#7E94BE', '#6478A2'] },
        accentB: { label: '深铬', default: '#4E628C', options: ['#4E628C', '#465C84', '#566A94', '#405678'] }
      },
      fonts: { heading: fontTok('标题', SANS, [SANS, HEI, SERIF]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '银河铬', colors: { bg: '#E9EEF8', ink: '#33405E', accentA: '#7388B4', accentB: '#4E628C' } },
      { name: '雾银蓝', colors: { bg: '#E4EAF4', ink: '#2E3A56', accentA: '#6B80AA', accentB: '#465C84' } },
      { name: '冰川铬', colors: { bg: '#EDF1F8', ink: '#3A4A66', accentA: '#7E94BE', accentB: '#566A94' } },
      { name: '珍珠灰', colors: { bg: '#E0E8F2', ink: '#2A3650', accentA: '#6478A2', accentB: '#405678' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cl-art', type: 'image', src: chromeSpheresArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'cl-kicker', type: 'text', content: 'LIQUID METAL · 液态金属', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accentB' }, letterSpacing: 7, x: 72, y: 76, width: 700, height: 36, zIndex: 8, animation: { name: 'slideInLeft', duration: 700 } },
      { id: 'cl-title', type: 'text', content: 'CHROME', fontFamily: { $t: 'fonts.heading' }, fontSize: 132, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 2, x: 66, y: 124, width: 760, height: 160, zIndex: 8, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 100, max: 150 } } },
      { id: 'cl-sub', type: 'text', content: '一颗球，装下整扇窗。', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 2, x: 72, y: 306, width: 560, height: 50, zIndex: 8, animation: { name: 'rise', duration: 800, delay: 360 }, editable: { content: true } },
      { id: 'cl-foot', type: 'text', content: 'HY CHROME LUSTRE / 2026', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, color: { $t: 'colors.ink' }, opacity: 0.65, letterSpacing: 5, x: 72, y: 1006, width: 520, height: 30, zIndex: 8 },
      { id: 'cl-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1080, background: `url("${grain(300, 11, 0.55)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
