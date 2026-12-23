// src/core/templates/simple/hy-05-mesh-gradient.ts
// 一扇半开的窗（1:1）：窗外远山与花枝探进来，窗台一杯水，
// 阳光斜落在地板上。原柔雾光斑全部撤掉，主体见 _fx/artH。
import type { Template } from '@/types/types'
import { SANS, HEI, SONG, MONO, SERIF, fontTok } from '../_fx/common'
import { windowArt } from '../_fx/artH'

export const hy05MeshGradientTemplates: Template[] = [
  {
    id: 'hy-05-mesh-gradient', name: '半开的窗', version: '2.0.0', category: 'simple',
    tags: ['simple', 'window', 'spring', 'still-life', 'svg', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FBF1F4"/><rect x="56" y="14" width="38" height="62" fill="%23FBEEDC" stroke="%236E4529" stroke-width="4"/><path d="M56 14 L40 22 L40 70 L56 76 Z" fill="%23DCE8E4" stroke="%236E4529" stroke-width="3"/><circle cx="84" cy="30" r="7" fill="%23E8A15C"/><circle cx="72" cy="44" r="6" fill="%23D96C85"/><text x="7" y="38" font-family="Arial" font-size="15" font-weight="800" fill="%233A2A33">推开</text><text x="7" y="58" font-family="Arial" font-size="15" font-weight="800" fill="%233A2A33">这扇窗</text></svg>',
    tokens: {
      colors: {
        bg: { label: '墙面', default: '#FBF1F4', options: ['#FBF1F4', '#FBF3E8', '#F7EDE4', '#FDF6EE'] },
        ink: { label: '文字', default: '#3A2A33', options: ['#3A2A33', '#3D2B1F', '#43302A', '#372A26'] },
        c1: { label: '花色', default: '#D96C85', options: ['#D96C85', '#C95D74', '#D97B6C', '#C96F4A'] },
        c2: { label: '日色', default: '#E8A15C', options: ['#E8A15C', '#E0954F', '#D98A4A', '#E8B06B'] },
        c3: { label: '山色', default: '#B97E63', options: ['#B97E63', '#A96F55', '#C08A6B', '#9E6A52'] },
        c4: { label: '窗光', default: '#FBEEDC', options: ['#FBEEDC', '#F7E3C8', '#FBE8D8', '#F5E0CC'] }
      },
      fonts: { display: fontTok('英文', SANS, [SANS, MONO, SERIF]), cjk: fontTok('中文', HEI, [HEI, SONG, SERIF]), serif: fontTok('衬线', SERIF, [SERIF, SONG, SANS]) }
    },
    presets: [
      { name: '晨光粉墙', colors: { bg: '#FBF1F4', ink: '#3A2A33', c1: '#D96C85', c2: '#E8A15C', c3: '#B97E63', c4: '#FBEEDC' } },
      { name: '蜜桃暖墙', colors: { bg: '#FBF3E8', ink: '#3D2B1F', c1: '#C95D74', c2: '#E0954F', c3: '#A96F55', c4: '#F7E3C8' } },
      { name: '陶土浅墙', colors: { bg: '#F7EDE4', ink: '#43302A', c1: '#D97B6C', c2: '#D98A4A', c3: '#C08A6B', c4: '#FBE8D8' } },
      { name: '奶油窗光', colors: { bg: '#FDF6EE', ink: '#372A26', c1: '#C96F4A', c2: '#E8B06B', c3: '#9E6A52', c4: '#F5E0CC' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'mg-art', type: 'image', src: windowArt('#3A2A33', '#D96C85'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'mg-kicker', type: 'text', content: '第 05 期 · 窗边', fontFamily: { $t: 'fonts.display' }, fontSize: 25, letterSpacing: 5, color: { $t: 'colors.c1' }, fontWeight: '700', x: 66, y: 84, width: 360, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'mg-title', type: 'text', content: '推开\n这扇窗', fontFamily: { $t: 'fonts.cjk' }, fontSize: 110, fontWeight: '900', lineHeight: 1.18, color: { $t: 'colors.ink' }, x: 62, y: 150, width: 380, height: 280, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 80, max: 140 }, position: true } },
      { id: 'mg-sub', type: 'text', content: '早饭还没吃，先和春天\n打个照面。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 33, lineHeight: 1.55, color: { $t: 'colors.ink' }, opacity: 0.78, x: 66, y: 468, width: 330, height: 110, zIndex: 4, editable: { content: true, position: true } },
      { id: 'mg-foot', type: 'text', content: 'WINDOW SEAT · 靠窗的位置', fontFamily: { $t: 'fonts.display' }, fontSize: 22, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.55, x: 66, y: 986, width: 480, height: 32, zIndex: 4, editable: { content: true } }
    ]
  }
]
