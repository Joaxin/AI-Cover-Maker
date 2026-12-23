// muse-editorial.ts —— 留白编辑部（4:5）
// 设计主张：版心本身成为画面——网格、裁切标记、叠放的稿纸、校对红圈、
// 铅字盘与包豪斯圆构成一幅编辑部静物（SVG 手绘，见 _fx/museArt），
// 标题只占左上，留白是构图的一部分而非空白。
import type { Template } from '@/types/types'
import { HEI, MONO, SONG, fontTok } from '../_fx/common'
import { editorialArt } from '../_fx/museArt'

const M = 110

export const museEditorialTemplates: Template[] = [
  {
    id: 'muse-editorial', name: '留白编辑部', version: '2.0.0', category: 'minimal',
    tags: ['muse', 'minimal', 'editorial', 'essay', 'svg', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%23F7F5F0"/><path d="M62 38 A24 24 0 0 1 110 38 Z" fill="%23C8402A"/><circle cx="86" cy="38" r="24" fill="none" stroke="%231A1A17" stroke-width="2"/><rect x="14" y="76" width="46" height="32" fill="%23FFFFFF" stroke="%231A1A17"/><text x="11" y="34" font-family="Arial" font-size="16" font-weight="800" fill="%231A1A17">克制</text><text x="11" y="54" font-family="Arial" font-size="16" font-weight="800" fill="%231A1A17">是修辞</text></svg>',
    tokens: {
      colors: {
        bg: { label: '纸面', default: '#F7F5F0', options: ['#F7F5F0', '#FFFFFF', '#EFE9DC', '#ECEAE4'] },
        ink: { label: '墨色', default: '#1A1A17', options: ['#1A1A17', '#22252B', '#2E2A23', '#26261F'] },
        accent: { label: '点缀', default: '#C8402A', options: ['#C8402A', '#B5452E', '#A62B1F', '#C96F4A'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('页脚小字', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '纸面朱红', colors: { bg: '#F7F5F0', ink: '#1A1A17', accent: '#C8402A' } },
      { name: '冷白', colors: { bg: '#FFFFFF', ink: '#22252B', accent: '#B5452E' } },
      { name: '旧纸', colors: { bg: '#EFE9DC', ink: '#2E2A23', accent: '#A62B1F' } },
      { name: '雾灰陶土', colors: { bg: '#ECEAE4', ink: '#26261F', accent: '#C96F4A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'me-art', type: 'image', src: editorialArt('#1A1A17', '#C8402A'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'me-kicker', type: 'text', content: 'ESSAY · 随笔第七期', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, letterSpacing: 6, color: { $t: 'colors.ink' }, opacity: 0.62, x: M, y: 118, width: 560, height: 36, zIndex: 4 },
      { id: 'me-title', type: 'text', content: '克制\n是一种修辞', fontFamily: { $t: 'fonts.heading' }, fontSize: 138, fontWeight: '900', lineHeight: 1.14, letterSpacing: -2, color: { $t: 'colors.ink' }, x: M, y: 210, width: 760, height: 380, zIndex: 4, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 110, max: 180 } } },
      { id: 'me-sub', type: 'text', content: '删掉一半形容词，句子反而站得更直。', fontFamily: { $t: 'fonts.heading' }, fontSize: 36, letterSpacing: 2, color: { $t: 'colors.ink' }, opacity: 0.78, x: M, y: 616, width: 780, height: 56, zIndex: 4, editable: { content: true } },
      { id: 'me-foot-1', type: 'text', content: '本期话题 · 写作与删减', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.66, x: M, y: 1186, width: 520, height: 36, zIndex: 4 },
      { id: 'me-foot-2', type: 'text', content: 'NO.07 / 2026 · 约六分钟', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.66, x: M, y: 1230, width: 520, height: 36, zIndex: 4 }
    ]
  }
]
