// src/core/templates/knowledge/cm-contour-map.ts
// 等高线地形（知识钩子封面）：右侧真等高线地形图（双峰、鞍部、河谷、
// 之字山路，见 _fx/artE），左侧大标题只抛问题，不讲读图方法。
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { contourArt } from '../_fx/artE'

export const cmContourMapTemplates: Template[] = [
  {
    id: 'cm-contour-map', name: '等高线地形', version: '2.0.0', category: 'knowledge',
    tags: ['cm', 'contour', 'topo', 'map', 'knowledge', 'cover', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%23FBF7F0"/><path d="M62 8 q16 4 14 18 q-2 16 -18 16 q-18 0 -16 -18 q2 -14 20 -16 Z" fill="%23B7C98F"/><path d="M63 16 q9 2 8 10 q-1 9 -10 9 q-10 0 -9 -10 q1 -8 11 -9 Z" fill="%23C49A63"/><path d="M62 22 l5 8 h-10 Z" fill="%23E07A5F"/><rect x="8" y="16" width="34" height="7" fill="%231F2937"/><rect x="8" y="28" width="26" height="7" fill="%231F2937"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#FBF7F0', options: ['#FBF7F0', '#F4F1EA', '#F7F3E9', '#EEF1E8'] },
        ink: { label: '文字', default: '#1F2937', options: ['#1F2937', '#111827', '#26301F', '#26221A'] },
        accent: { label: '强调', default: '#E07A5F', options: ['#E07A5F', '#E76F51', '#C8402A', '#D96C47'] },
        c1: { label: '辅助1', default: '#81B29A', options: ['#81B29A', '#6A994E', '#7A9B6D', '#5C7350'] },
        c2: { label: '辅助2', default: '#F2CC8F', options: ['#F2CC8F', '#F4A261', '#E9C46A', '#EAD2AC'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '陶土纸感', colors: { bg: '#FBF7F0', ink: '#1F2937', accent: '#E07A5F', c1: '#81B29A', c2: '#F2CC8F' } },
      { name: '墨绿档案', colors: { bg: '#F4F1EA', ink: '#111827', accent: '#E76F51', c1: '#6A994E', c2: '#F4A261' } },
      { name: '苔原纸面', colors: { bg: '#EEF1E8', ink: '#26301F', accent: '#C8402A', c1: '#7A9B6D', c2: '#E9C46A' } },
      { name: '暖纸典籍', colors: { bg: '#F7F3E9', ink: '#26221A', accent: '#D96C47', c1: '#5C7350', c2: '#EAD2AC' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cm-ct-art', type: 'image', src: contourArt('#1F2937', '#E07A5F'), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'cm-ct-kicker', type: 'text', content: 'CARTOGRAPHY · 地理可视化', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 110, y: 170, width: 760, height: 42, zIndex: 5, animation: { name: 'fadeIn', duration: 600 } },
      { id: 'cm-ct-title', type: 'text', content: '这座山，\n有多陡？', fontFamily: { $t: 'fonts.cjk' }, fontSize: 142, fontWeight: '900', color: { $t: 'colors.ink' }, lineHeight: 1.18, x: 104, y: 248, width: 780, height: 360, zIndex: 6, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 110, max: 168 } } },
      { id: 'cm-ct-sub', type: 'text', content: '等高线越密的地方，坡越陡——地图没说谎。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 37, fontWeight: '600', color: { $t: 'colors.ink' }, opacity: 0.82, lineHeight: 1.45, x: 110, y: 648, width: 720, height: 110, zIndex: 6, animation: { name: 'rise', duration: 900, delay: 200 }, editable: { content: true } },
      { id: 'cm-ct-cta', type: 'shape', shapeKind: 'rect', x: 110, y: 806, width: 372, height: 88, fill: { $t: 'colors.ink' }, borderRadius: 44, zIndex: 6, animation: { name: 'fadeInUp', duration: 800, delay: 320 } },
      { id: 'cm-ct-cta-t', type: 'text', content: '看懂一张地形图', fontFamily: { $t: 'fonts.cjk' }, fontSize: 32, fontWeight: '700', color: { $t: 'colors.bg' }, textAlign: 'center', lineHeight: 2.75, x: 110, y: 806, width: 372, height: 88, zIndex: 7, editable: { content: true } },
      { id: 'cm-ct-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
