// src/core/templates/art/cm-stained-glass.ts
// CM 系列 · 彩窗玻璃（艺术 / 叙事封面）｜ 玫瑰窗主体见 _fx/artF.ts stainedGlassArt
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { stainedGlassArt } from '../_fx/artF'

export const cmStainedGlassTemplates: Template[] = [
  {
    id: 'cm-stained-glass', name: '彩窗玻璃', version: '1.0.0', category: 'art',
    tags: ['cm', 'stained', 'glass', 'window', 'art', 'cover'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%231E1812"/><circle cx="74" cy="27" r="21" fill="%23B03040" stroke="%2317130F" stroke-width="2"/><circle cx="74" cy="27" r="13" fill="%232456A8" stroke="%2317130F" stroke-width="2"/><circle cx="74" cy="27" r="6" fill="%23E8B33D" stroke="%2317130F" stroke-width="2"/><rect x="8" y="18" width="34" height="5" fill="%23F6ECD4"/><rect x="8" y="28" width="24" height="3" fill="%23F6ECD4" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#1E1812', options: ['#1E1812', '#241C14', '#181310', '#201A16'] },
        ink: { label: '文字', default: '#F6ECD4', options: ['#F6ECD4', '#F2E6CC', '#F8F0DC', '#EFE2C4'] },
        accent: { label: '强调', default: '#C04555', options: ['#C04555', '#B03040', '#C9554A', '#A83A4A'] },
        c1: { label: '辅助1', default: '#5B84C4', options: ['#5B84C4', '#4A74B8', '#6B90CC', '#5278B0'] },
        c2: { label: '辅助2', default: '#E8B33D', options: ['#E8B33D', '#E0A83C', '#F0C65C', '#D9A441'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '玫瑰圣堂', colors: { bg: '#1E1812', ink: '#F6ECD4', accent: '#C04555', c1: '#5B84C4', c2: '#E8B33D' } },
      { name: '石墙午后', colors: { bg: '#241C14', ink: '#F2E6CC', accent: '#B03040', c1: '#4A74B8', c2: '#E0A83C' } },
      { name: '晚祷时分', colors: { bg: '#181310', ink: '#F8F0DC', accent: '#C9554A', c1: '#6B90CC', c2: '#F0C65C' } },
      { name: '回廊深处', colors: { bg: '#201A16', ink: '#EFE2C4', accent: '#A83A4A', c1: '#5278B0', c2: '#D9A441' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 玫瑰窗主体：石框 + 铅条网络 + 彩玻璃 + 尖拱窗 + 地面窗光
      { id: 'cm-sg-art', type: 'image', src: stainedGlassArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'cm-sg-kicker', type: 'text', content: 'STAINED GLASS · 彩窗叙事', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.c2' }, letterSpacing: 6, x: 120, y: 150, width: 900, height: 40, zIndex: 5, animation: { name: 'fadeIn', duration: 600 } },
      { id: 'cm-sg-title', type: 'text', content: '玫瑰窗', fontFamily: { $t: 'fonts.cjk' }, fontSize: 196, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 14, x: 104, y: 240, width: 900, height: 260, zIndex: 6, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 140, max: 220 } } },
      { id: 'cm-sg-en', type: 'text', content: 'Sacred light.', fontFamily: { $t: 'fonts.display' }, fontSize: 58, fontWeight: '700', color: { $t: 'colors.accent' }, x: 120, y: 528, width: 800, height: 80, zIndex: 6, animation: { name: 'fadeInUp', duration: 900, delay: 140 }, editable: { content: true } },
      { id: 'cm-sg-rule', type: 'shape', shapeKind: 'rect', x: 124, y: 646, width: 120, height: 5, fill: { $t: 'colors.c2' }, zIndex: 6 },
      { id: 'cm-sg-sub', type: 'text', content: '铅条是骨，彩玻璃是肉，光一进来就活了。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, color: { $t: 'colors.ink' }, opacity: 0.85, x: 120, y: 686, width: 840, height: 56, zIndex: 6, animation: { name: 'rise', duration: 900, delay: 220 }, editable: { content: true } },
      { id: 'cm-sg-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.04, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
