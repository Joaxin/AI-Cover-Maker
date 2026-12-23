// src/core/templates/retro/hy-chrome-y2k.ts —— 铬字雕塑 Y2K（1:1）
// 与 hy-chrome-lustre 差异化：本张是粉铬立体字形 Y2K 雕塑，贴纸格背景。
// HY 标记：id / 导出名 / tags 带 hy，脚注嵌入「HY CHROME SERIES / 2026」。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, grain, fontTok } from '../_fx/trend'
import { chromeSceneArt } from '../_fx/artP4'

export const hyChromeY2KTemplates: Template[] = [
  {
    id: 'hy-chrome-y2k', name: '铬字雕塑 · Y2K', version: '2.0.0', category: 'retro',
    tags: ['hy', 'retro', 'chrome', 'y2k', 'sculpture', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F6E2EA"/><path d="M14 34 L30 34 L40 52 L50 34 L66 34 L48 64 L48 84 L32 84 L32 64 Z" fill="%23E190A6" stroke="%235A2740" stroke-width="3"/><circle cx="82" cy="26" r="10" fill="none" stroke="%23C56E88" stroke-width="4"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#F6E2EA', options: ['#F6E2EA', '#F9E7EE', '#F3DCE6', '#FBEAF0'] },
        ink: { label: '文字', default: '#5A2740', options: ['#5A2740', '#632C46', '#52223A', '#6B304A'] },
        accentA: { label: '粉铬', default: '#C56E88', options: ['#C56E88', '#BE6480', '#CE7A94', '#B45A76'] },
        accentB: { label: '深粉铬', default: '#A24E68', options: ['#A24E68', '#9A4660', '#AA5672', '#92405A'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SANS, SERIF]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '玫瑰铬', colors: { bg: '#F6E2EA', ink: '#5A2740', accentA: '#C56E88', accentB: '#A24E68' } },
      { name: '樱花铬', colors: { bg: '#F9E7EE', ink: '#632C46', accentA: '#BE6480', accentB: '#9A4660' } },
      { name: '蜜桃铬', colors: { bg: '#F3DCE6', ink: '#52223A', accentA: '#CE7A94', accentB: '#AA5672' } },
      { name: '蔷薇铬', colors: { bg: '#FBEAF0', ink: '#6B304A', accentA: '#B45A76', accentB: '#92405A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cr-art', type: 'image', src: chromeSceneArt('#5A2740', '#C56E88', '#A24E68'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'cr-kicker', type: 'text', content: 'CHROME TYPE · 千禧年', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accentB' }, letterSpacing: 7, x: 72, y: 76, width: 700, height: 36, zIndex: 8, animation: { name: 'slideInLeft', duration: 700 } },
      { id: 'cr-title', type: 'text', content: '铬字雕塑', fontFamily: { $t: 'fonts.heading' }, fontSize: 118, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 8, x: 68, y: 124, width: 680, height: 150, zIndex: 8, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 92, max: 136 } } },
      { id: 'cr-sub', type: 'text', content: '2000 年的未来，摆在展台上。', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 2, x: 72, y: 292, width: 600, height: 50, zIndex: 8, animation: { name: 'rise', duration: 800, delay: 360 }, editable: { content: true } },
      { id: 'cr-foot', type: 'text', content: 'HY CHROME SERIES / 2026', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, color: { $t: 'colors.ink' }, opacity: 0.65, letterSpacing: 5, x: 72, y: 1006, width: 540, height: 30, zIndex: 8 },
      { id: 'cr-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1080, background: `url("${grain(300, 11, 0.55)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
