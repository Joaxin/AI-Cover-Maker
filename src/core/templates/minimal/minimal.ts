// src/core/templates/minimal/minimal.ts
// 雪山与缆车 / 半开的门与一只猫（均为 1:1）。
// 原大面积虚空与半黑半白空块撤掉，主体见 _fx/artH。
import { HEI, SONG, MONO, fontTok } from '../_fx/common'
import { swissMountainArt, doorCatArt } from '../_fx/artH'
import type { Template } from '@/types/types'
export const minimalTemplates: Template[] = [
{
  id: 'minimal-swiss-grid', name: '雪山缆车', version: '2.0.0', category: 'minimal',
  tags: ['minimal', 'swiss', 'mountain', 'cable-car', 'svg', '1:1'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FFFFFF"/><rect x="8" y="8" width="84" height="84" fill="none" stroke="%23111111"/><circle cx="78" cy="24" r="9" fill="%23D92323"/><path d="M8 92 L46 46 L92 92 Z" fill="%233A3A3A"/><path d="M46 46 L56 58 L50 60 L46 66 L42 59 L36 60 Z" fill="%23FFFFFF"/><rect x="50" y="58" width="16" height="13" fill="%23D92323"/><text x="13" y="28" font-family="Arial" font-size="13" font-weight="800" fill="%23111111">山在那里</text></svg>',
  tokens: {
    colors: {
      bg: { label: '纸面', default: '#FFFFFF', options: ['#FFFFFF', '#FDFCF7', '#FAFAF8', '#F7F5F0'] },
      primary: { label: '墨黑', default: '#111111', options: ['#111111', '#1C1917', '#161616', '#201D1A'] },
      accent: { label: '瑞士红', default: '#D92323', options: ['#D92323', '#C81E1E', '#E02B20', '#B91C1C'] }
    },
    fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('小字', MONO, [MONO, HEI]) }
  },
  presets: [
    { name: '纯白瑞士红', colors: { bg: '#FFFFFF', primary: '#111111', accent: '#D92323' } },
    { name: '宣纸深红', colors: { bg: '#FDFCF7', primary: '#1C1917', accent: '#C81E1E' } },
    { name: '素白亮红', colors: { bg: '#FAFAF8', primary: '#161616', accent: '#E02B20' } },
    { name: '暖纸暗红', colors: { bg: '#F7F5F0', primary: '#201D1A', accent: '#B91C1C' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'sw-art', type: 'image', src: swissMountainArt('#111111', '#D92323'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'sw-no', type: 'text', content: 'N° 01 · ALPINE', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, letterSpacing: 4, fontWeight: '700', color: { $t: 'colors.accent' }, x: 120, y: 112, width: 420, height: 34, zIndex: 4, editable: { content: true } },
    { id: 'sw-title', type: 'text', content: '山在那里\n缆车慢慢爬', fontFamily: { $t: 'fonts.heading' }, fontSize: 92, fontWeight: '900', lineHeight: 1.2, color: { $t: 'colors.primary' }, x: 116, y: 164, width: 540, height: 240, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 116 }, position: true } },
    { id: 'sw-sub', type: 'text', content: '不用爬到顶，风景在半路就开始了。', fontFamily: { $t: 'fonts.heading' }, fontSize: 30, color: { $t: 'colors.primary' }, opacity: 0.78, x: 120, y: 424, width: 520, height: 46, zIndex: 4, editable: { content: true, position: true } },
    { id: 'sw-foot', type: 'text', content: 'LESS IS MORE · 海拔 2847 米', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, letterSpacing: 3, color: { $t: 'colors.primary' }, opacity: 0.6, x: 80, y: 940, width: 560, height: 32, zIndex: 4, editable: { content: true } }
  ]
},
{
  id: 'minimal-split-geometry', name: '门与猫', version: '2.0.0', category: 'minimal',
  tags: ['minimal', 'door', 'cat', 'black-and-white', 'svg', '1:1'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="50" height="100" fill="%23121212"/><rect x="50" width="50" height="100" fill="%23F5F3EE"/><rect x="38" y="18" width="24" height="62" fill="%23F7DFA8" stroke="%238A5A3B" stroke-width="3"/><path d="M38 18 L24 24 L24 74 L38 80 Z" fill="%233E4A4A"/><circle cx="51" cy="66" r="7" fill="%23121212"/><path d="M42 80 C42 70 60 70 60 80 Z" fill="%23121212"/><text x="7" y="14" font-family="Arial" font-size="11" font-weight="800" fill="%23F5F3EE">门开一条缝</text></svg>',
  tokens: {
    colors: {
      bg: { label: '白墙', default: '#F5F3EE', options: ['#F5F3EE', '#FFFFFF', '#F7F2E8', '#EFEAE0'] },
      ink: { label: '黑墙', default: '#121212', options: ['#121212', '#161616', '#1A1714', '#0F0F0F'] },
      line: { label: '地垫红', default: '#C8402A', options: ['#C8402A', '#B5452E', '#D14A30', '#A62B1F'] }
    },
    fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('小字', MONO, [MONO, HEI]) }
  },
  presets: [
    { name: '黑白对撞', colors: { bg: '#F5F3EE', ink: '#121212', line: '#C8402A' } },
    { name: '纯粹明暗', colors: { bg: '#FFFFFF', ink: '#161616', line: '#B5452E' } },
    { name: '暖白墨黑', colors: { bg: '#F7F2E8', ink: '#1A1714', line: '#D14A30' } },
    { name: '旧墙深墨', colors: { bg: '#EFEAE0', ink: '#0F0F0F', line: '#A62B1F' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'sp-art', type: 'image', src: doorCatArt('#121212', '#C8402A'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'left-vertical-title', type: 'text', content: '回\n家\n的\n人', fontFamily: { $t: 'fonts.heading' }, fontSize: 40, fontWeight: '700', lineHeight: 1.5, color: { $t: 'colors.bg' }, opacity: 0.85, x: 72, y: 430, width: 52, height: 280, zIndex: 4, editable: { content: true, position: true } },
    { id: 'sp-title', type: 'text', content: '门开一条缝', fontFamily: { $t: 'fonts.heading' }, fontSize: 64, fontWeight: '900', color: { $t: 'colors.bg' }, x: 72, y: 66, width: 360, height: 88, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 46, max: 80 }, position: true } },
    { id: 'sp-title-2', type: 'text', content: '猫先探头', fontFamily: { $t: 'fonts.heading' }, fontSize: 64, fontWeight: '900', color: { $t: 'colors.ink' }, x: 664, y: 66, width: 300, height: 88, zIndex: 4, animation: { name: 'fadeInUp', duration: 800, delay: 150 }, editable: { content: true, position: true } },
    { id: 'right-desc', type: 'text', content: '它等了一天，\n就等你回来。', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, lineHeight: 1.55, color: { $t: 'colors.ink' }, opacity: 0.8, x: 676, y: 196, width: 280, height: 116, zIndex: 4, editable: { content: true, position: true } },
    { id: 'sp-foot', type: 'text', content: 'CONTRAST · 门里门外', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.6, textAlign: 'right', x: 560, y: 934, width: 380, height: 32, zIndex: 4, editable: { content: true } }
  ]
}
]
