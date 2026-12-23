// muse-truss.ts —— 结构之美（4:5 杂志）
// 设计主张：桁架桥工程线稿本身就是画面——上下弦、斜杆、节点板螺栓、
// 桥面小火车、石砌桥墩与尺寸标注（SVG 制图，见 _fx/museArt），
// 刊名压在下方纸面，像一本真的建筑画报。
import type { Template } from '@/types/types'
import { SONG, HEI, MONO, fontTok } from '../_fx/common'
import { trussArt } from '../_fx/museArt'

export const museTrussTemplates: Template[] = [
  {
    id: 'muse-truss', name: '结构之美', version: '2.0.0', category: 'magazine',
    tags: ['muse', 'magazine', 'architecture', 'engineering', 'svg', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%23F4EFE6"/><rect x="6" y="30" width="96" height="6" fill="%23221D16"/><rect x="6" y="70" width="96" height="6" fill="%23221D16"/><path d="M10 36 L30 70 M30 36 L54 70 M54 36 L78 70 M78 36 L98 70" stroke="%23221D16" stroke-width="3"/><circle cx="10" cy="33" r="5" fill="%239A4A2A"/><circle cx="54" cy="33" r="5" fill="%239A4A2A"/><circle cx="98" cy="33" r="5" fill="%239A4A2A"/><text x="10" y="116" font-family="serif" font-size="16" font-weight="900" fill="%23221D16">结构之美</text></svg>',
    tokens: {
      colors: {
        bg: { label: '纸面', default: '#F4EFE6', options: ['#F4EFE6', '#FFFFFF', '#EDE6DA', '#F1EAD9'] },
        ink: { label: '标题', default: '#221D16', options: ['#221D16', '#1E222B', '#2E2418', '#262019'] },
        accent: { label: '锈红', default: '#9A4A2A', options: ['#9A4A2A', '#7A3B22', '#B05A30', '#9A4A2A'] }
      },
      fonts: { heading: fontTok('刊名', SONG, [SONG, HEI]), mono: fontTok('小注', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '画报纸面', colors: { bg: '#F4EFE6', ink: '#221D16', accent: '#9A4A2A' } },
      { name: '冷白刊', colors: { bg: '#FFFFFF', ink: '#1E222B', accent: '#7A3B22' } },
      { name: '旧刊', colors: { bg: '#EDE6DA', ink: '#2E2418', accent: '#B05A30' } },
      { name: '暖纸', colors: { bg: '#F1EAD9', ink: '#262019', accent: '#9A4A2A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'mz-art', type: 'image', src: trussArt('#221D16', '#9A4A2A'), objectFit: 'fill', x: 0, y: -96, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'mz-issue', type: 'text', content: '建筑画报 · 第十二期', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, letterSpacing: 6, color: { $t: 'colors.ink' }, opacity: 0.72, x: 72, y: 34, width: 560, height: 40, zIndex: 4 },
      { id: 'mz-plate', type: 'shape', shapeKind: 'rect', x: 0, y: 1052, width: 1080, height: 298, fill: { $t: 'colors.bg' }, opacity: 0.9, zIndex: 3 },
      { id: 'mz-rule', type: 'shape', shapeKind: 'rect', x: 72, y: 1092, width: 64, height: 8, fill: { $t: 'colors.accent' }, zIndex: 4 },
      { id: 'mz-title', type: 'text', content: '结构之美', fontFamily: { $t: 'fonts.heading' }, fontSize: 124, fontWeight: '900', letterSpacing: 10, color: { $t: 'colors.ink' }, x: 72, y: 1124, width: 720, height: 170, zIndex: 4, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true } },
      { id: 'mz-en', type: 'text', content: 'THE ANATOMY OF A BRIDGE', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, letterSpacing: 6, color: { $t: 'colors.accent' }, x: 76, y: 1296, width: 720, height: 38, zIndex: 4 },
      { id: 'mz-note', type: 'text', content: '铆钉、桁架\n与一百年的风', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, lineHeight: 1.45, letterSpacing: 3, textAlign: 'right', color: { $t: 'colors.ink' }, opacity: 0.75, x: 700, y: 1148, width: 308, height: 110, zIndex: 4, editable: { content: true } }
    ]
  }
]
