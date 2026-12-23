// muse-xhs.ts —— 林子里读书（3:4 小红书）
// 设计主张：一整幅 SVG 森林场景——三层针叶林、光束、吊床上摊开的书、
// 马克杯热气与蘑菇（见 _fx/museArt）；标题落在上方暖光里，手写字收尾。
import type { Template } from '@/types/types'
import { HAND, HEI, fontTok } from '../_fx/common'
import { forestArt } from '../_fx/museArt'

export const museXhsTemplates: Template[] = [
  {
    id: 'muse-xhs-forest', name: '林子里读书', version: '2.0.0', category: 'handdrawn',
    tags: ['muse', 'handdrawn', 'xiaohongshu', 'life', 'svg', 'forest', '3:4'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="144" viewBox="0 0 108 144"><rect width="108" height="144" fill="%23F7E8C3"/><circle cx="82" cy="30" r="13" fill="%23F6CE54"/><path d="M0 108 L18 62 L36 108 L54 56 L72 108 L90 62 L108 108 L108 144 L0 144 Z" fill="%234A5D43"/><path d="M18 116 Q54 134 90 114 L90 122 Q54 142 18 124 Z" fill="%23D8A03C"/><text x="12" y="26" font-family="serif" font-size="14" font-weight="700" fill="%233A3428">去林子里</text></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#F6F0E4', options: ['#F6F0E4', '#F9F1E8', '#EEF2E6', '#F7E9E4'] },
        ink: { label: '手写墨', default: '#3A3428', options: ['#3A3428', '#33302A', '#2F3A2C', '#43302B'] },
        accent: { label: '点缀', default: '#D8A03C', options: ['#D8A03C', '#C96F4A', '#7A9B6D', '#C97B84'] }
      },
      fonts: { hand: fontTok('手写字', HAND, [HAND, HEI]) }
    },
    presets: [
      { name: '暖纸芥末', colors: { bg: '#F6F0E4', ink: '#3A3428', accent: '#D8A03C' } },
      { name: '奶油陶土', colors: { bg: '#F9F1E8', ink: '#43302B', accent: '#C96F4A' } },
      { name: '苔原绿', colors: { bg: '#EEF2E6', ink: '#2F3A2C', accent: '#7A9B6D' } },
      { name: '藕粉', colors: { bg: '#F7E9E4', ink: '#33302A', accent: '#C97B84' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1440, defaultWidth: 1080, defaultHeight: 1440, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'mx-art', type: 'image', src: forestArt('#D8A03C'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1440, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'mx-tag', type: 'shape', shapeKind: 'rect', x: 196, y: 56, width: 688, height: 252, borderRadius: 26, fill: '#FFF8E8', opacity: 0.92, rotation: -1.2, zIndex: 3, shadow: { offsetX: 0, offsetY: 12, blur: 30, color: 'rgba(58,52,40,0.25)' } },
      { id: 'mx-title', type: 'text', content: '去林子里\n读完一本书', fontFamily: { $t: 'fonts.hand' }, fontSize: 104, fontWeight: '700', lineHeight: 1.2, letterSpacing: 2, textAlign: 'center', color: { $t: 'colors.ink' }, rotation: -1.2, x: 196, y: 78, width: 688, height: 240, zIndex: 5, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true } },
      { id: 'mx-note', type: 'text', content: '风把书页吹得哗哗响，那就读慢一点。', fontFamily: { $t: 'fonts.hand' }, fontSize: 42, letterSpacing: 1, textAlign: 'center', color: '#FFF8E8', x: 140, y: 1330, width: 800, height: 58, zIndex: 5, shadow: { offsetX: 0, offsetY: 2, blur: 8, color: 'rgba(30,40,26,0.6)' }, editable: { content: true } },
      { id: 'mx-date', type: 'text', content: '周六 · 晴 · 松林边', fontFamily: { $t: 'fonts.hand' }, fontSize: 32, letterSpacing: 4, textAlign: 'center', color: { $t: 'colors.accent' }, x: 340, y: 1392, width: 400, height: 44, zIndex: 5, editable: { content: true } }
    ]
  }
]
