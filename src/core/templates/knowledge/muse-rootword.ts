// muse-rootword.ts —— 词根词缀（4:5 知识封面）
// 设计主张：标题仍是最大主体——「词根词缀」横排砸满幅宽；下方一棵
// SVG 词根树（根系、枝干、挂满词缀小牌、字母落叶，见 _fx/museArt）
// 做记忆点。封面不讲教学，钩子一句带过。
import type { Template } from '@/types/types'
import { DISPLAY, HEI, MONO, fontTok } from '../_fx/common'
import { rootTreeArt } from '../_fx/museArt'

export const museRootwordTemplates: Template[] = [
  {
    id: 'muse-rootword', name: '词根词缀', version: '2.0.0', category: 'knowledge',
    tags: ['muse', 'knowledge', 'english', 'vocabulary', 'root', 'svg', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%23F7F3E9"/><text x="8" y="34" font-family="Arial" font-size="24" font-weight="900" fill="%23201C14">词根<tspan fill="%23C8402A">词缀</tspan></text><circle cx="54" cy="76" r="26" fill="%234A6B45"/><rect x="50" y="92" width="8" height="26" fill="%234A3826"/><path d="M54 118 L34 132 M54 118 L74 132 M54 118 L54 134" stroke="%234A3826" stroke-width="3"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸面', default: '#F7F3E9', options: ['#F7F3E9', '#FFFFFF', '#EEF1E8', '#F3EFE2'] },
        ink: { label: '标题', default: '#201C14', options: ['#201C14', '#1E222B', '#26301F', '#26221A'] },
        accent: { label: '强调', default: '#C8402A', options: ['#C8402A', '#B5452E', '#2E7D4F', '#C8402A'] }
      },
      fonts: { heading: fontTok('标题', DISPLAY, [DISPLAY, HEI]), mono: fontTok('小字', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '纸面朱红', colors: { bg: '#F7F3E9', ink: '#201C14', accent: '#C8402A' } },
      { name: '冷白', colors: { bg: '#FFFFFF', ink: '#1E222B', accent: '#B5452E' } },
      { name: '苔原绿', colors: { bg: '#EEF1E8', ink: '#26301F', accent: '#2E7D4F' } },
      { name: '暖纸', colors: { bg: '#F3EFE2', ink: '#26221A', accent: '#C8402A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'mr-art', type: 'image', src: rootTreeArt('#201C14', '#C8402A'), objectFit: 'fill', x: 97, y: 252, width: 886, height: 1107, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'mr-kicker', type: 'text', content: 'ENGLISH WORD ROOTS', fontFamily: { $t: 'fonts.mono' }, fontSize: 27, letterSpacing: 10, textAlign: 'center', color: { $t: 'colors.accent' }, x: 140, y: 64, width: 800, height: 42, zIndex: 4 },
      { id: 'mr-title-1', type: 'text', content: '词根', fontFamily: { $t: 'fonts.heading' }, fontSize: 226, fontWeight: '900', letterSpacing: 4, textAlign: 'right', color: { $t: 'colors.ink' }, x: 60, y: 118, width: 472, height: 300, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true } },
      { id: 'mr-title-2', type: 'text', content: '词缀', fontFamily: { $t: 'fonts.heading' }, fontSize: 226, fontWeight: '900', letterSpacing: 4, color: { $t: 'colors.accent' }, x: 548, y: 118, width: 472, height: 300, zIndex: 4, animation: { name: 'fadeInUp', duration: 800, delay: 140 }, editable: { content: true } },
      { id: 'mr-hook', type: 'text', content: '背单词的捷径，藏在构词里', fontFamily: { $t: 'fonts.heading' }, fontSize: 42, fontWeight: '700', letterSpacing: 3, textAlign: 'center', color: { $t: 'colors.ink' }, opacity: 0.85, x: 190, y: 452, width: 700, height: 62, zIndex: 4, editable: { content: true } }
    ]
  }
]
