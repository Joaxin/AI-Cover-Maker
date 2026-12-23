// src/core/templates/nature/cm-mycelium.ts
// CM 系列 · 菌丝网络（自然 / 生命网络封面）｜ 隐性 CM 标记
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { myceliumArt } from '../_fx/artK'

export const cmMyceliumTemplates: Template[] = [
  {
    id: 'cm-mycelium', name: '菌丝网络', version: '2.0.0', category: 'nature',
    tags: ['cm', 'mycelium', 'network', 'nature', 'cover'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%230E1B14"/><line x1="30" y1="40" x2="55" y2="20" stroke="%237EE787" stroke-width="1.4"/><line x1="55" y1="20" x2="80" y2="38" stroke="%2356D364" stroke-width="1.4"/><circle cx="30" cy="40" r="4" fill="%237EE787"/><circle cx="55" cy="20" r="5" fill="%2356D364"/><circle cx="80" cy="38" r="4" fill="%23A7F3D0"/><rect x="8" y="46" width="40" height="3" fill="%23E8F5EC"/><rect x="8" y="51" width="24" height="3" fill="%23E8F5EC" opacity="0.5"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#0E1B14', options: ['#0E1B14', '#0C1712', '#10180F', '#0B1418'] },
        ink: { label: '文字', default: '#E8F5EC', options: ['#E8F5EC', '#EAF6EE', '#E6F5F0', '#DFF3E8'] },
        accent: { label: '强调', default: '#7EE787', options: ['#7EE787', '#86EFAC', '#4ADE80', '#A3E635'] },
        c1: { label: '辅助1', default: '#56D364', options: ['#56D364', '#34D399', '#22C55E', '#4ADE80'] },
        c2: { label: '辅助2', default: '#A7F3D0', options: ['#A7F3D0', '#BBF7D0', '#C7F9E9', '#D9F99D'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '林下嫩绿', colors: { bg: '#0E1B14', ink: '#E8F5EC', accent: '#7EE787', c1: '#56D364', c2: '#A7F3D0' } },
      { name: '苔原深青', colors: { bg: '#0C1712', ink: '#EAF6EE', accent: '#86EFAC', c1: '#34D399', c2: '#BBF7D0' } },
      { name: '苗圃新绿', colors: { bg: '#10180F', ink: '#E6F5F0', accent: '#4ADE80', c1: '#22C55E', c2: '#C7F9E9' } },
      { name: '湖畔芽黄', colors: { bg: '#0B1418', ink: '#DFF3E8', accent: '#A3E635', c1: '#4ADE80', c2: '#D9F99D' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cm-my-art', type: 'image', src: myceliumArt(), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'cm-my-kicker', type: 'text', content: 'MYCELIUM · 菌丝网络', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 120, y: 180, width: 900, height: 40, zIndex: 5, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'cm-my-title', type: 'text', content: 'Quiet\nnetwork.', fontFamily: { $t: 'fonts.display' }, fontSize: 150, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.05, letterSpacing: -3, x: 120, y: 300, width: 900, height: 360, zIndex: 6, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 120, max: 180 } } },
      { id: 'cm-my-sub', type: 'text', content: '一朵蘑菇的地下，藏着整片森林的信。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, color: { $t: 'colors.ink' }, opacity: 0.88, x: 120, y: 700, width: 880, height: 60, zIndex: 6, animation: { name: 'rise', duration: 900, delay: 200 }, editable: { content: true } },
      { id: 'cm-my-cta', type: 'shape', shapeKind: 'rect', x: 120, y: 806, width: 320, height: 84, fill: { $t: 'colors.ink' }, borderRadius: 42, zIndex: 6, animation: { name: 'fadeInUp', duration: 800, delay: 320 } },
      { id: 'cm-my-cta-t', type: 'text', content: '走进森林', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, fontWeight: '700', color: { $t: 'colors.bg' }, textAlign: 'center', lineHeight: 2.8, x: 120, y: 806, width: 320, height: 84, zIndex: 7, editable: { content: true } },
      { id: 'cm-my-badge', type: 'text', content: 'NEW · 2.5', fontFamily: { $t: 'fonts.display' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 4, textAlign: 'right', x: 1560, y: 96, width: 300, height: 36, zIndex: 5, animation: { name: 'fadeIn', duration: 600, delay: 120 } },
      { id: 'cm-my-watermark', type: 'text', content: 'CM · UNDERGROUND', fontFamily: { $t: 'fonts.display' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.35, letterSpacing: 4, x: 120, y: 1000, width: 600, height: 30, zIndex: 8 },
      { id: 'cm-my-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.05, mixBlendMode: 'screen', zIndex: 9 }
    ]
  }
]
