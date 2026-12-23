// src/core/templates/art/cm-fractal.ts
// CM 系列 · 分形绽放（艺术 / 生成感封面）｜ 真分形主体见 _fx/artF.ts fractalArt
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { fractalArt } from '../_fx/artF'

export const cmFractalTemplates: Template[] = [
  {
    id: 'cm-fractal', name: '分形绽放', version: '1.0.0', category: 'art',
    tags: ['cm', 'fractal', 'bloom', 'generative', 'art', 'cover'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%230E1B16"/><path d="M72 52 V34 M72 34 L60 20 M72 34 L84 18 M60 20 L52 10 M60 20 L66 8 M84 18 L78 7 M84 18 L93 9" stroke="%238FB573" stroke-width="2.4" fill="none"/><circle cx="52" cy="10" r="3" fill="%23E4572E"/><circle cx="93" cy="9" r="3" fill="%23E4572E"/><circle cx="66" cy="8" r="2.6" fill="%23E8B33D"/><rect x="8" y="20" width="34" height="5" fill="%23F0EAD6"/><rect x="8" y="30" width="24" height="3" fill="%23F0EAD6" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#0E1B16', options: ['#0E1B16', '#12241C', '#0B1712', '#16241A'] },
        ink: { label: '文字', default: '#F0EAD6', options: ['#F0EAD6', '#EFE6CC', '#F4EFE0', '#EDE3C8'] },
        accent: { label: '强调', default: '#E8B33D', options: ['#E8B33D', '#E0A83C', '#F0C65C', '#D9A441'] },
        c1: { label: '辅助1', default: '#8FB573', options: ['#8FB573', '#7FA86B', '#9CBE82', '#86AC7E'] },
        c2: { label: '辅助2', default: '#E4572E', options: ['#E4572E', '#D9532E', '#E86A3D', '#C94F28'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '深林绽放', colors: { bg: '#0E1B16', ink: '#F0EAD6', accent: '#E8B33D', c1: '#8FB573', c2: '#E4572E' } },
      { name: '墨绿迭代', colors: { bg: '#12241C', ink: '#EFE6CC', accent: '#E0A83C', c1: '#7FA86B', c2: '#D9532E' } },
      { name: '夜林深处', colors: { bg: '#0B1712', ink: '#F4EFE0', accent: '#F0C65C', c1: '#9CBE82', c2: '#E86A3D' } },
      { name: '苔原萌发', colors: { bg: '#16241A', ink: '#EDE3C8', accent: '#D9A441', c1: '#86AC7E', c2: '#C94F28' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 真分形主体：递归分叉花树 + Koch 雪花 + Sierpinski 三角
      { id: 'cm-fr-art', type: 'image', src: fractalArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'cm-fr-kicker', type: 'text', content: 'FRACTAL · 生成艺术', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 120, y: 150, width: 900, height: 40, zIndex: 5, animation: { name: 'fadeIn', duration: 600 } },
      { id: 'cm-fr-title', type: 'text', content: '分形绽放', fontFamily: { $t: 'fonts.cjk' }, fontSize: 172, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 10, x: 112, y: 252, width: 980, height: 230, zIndex: 6, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 130, max: 200 } } },
      { id: 'cm-fr-en', type: 'text', content: 'Bloom, recursively.', fontFamily: { $t: 'fonts.display' }, fontSize: 56, fontWeight: '700', color: { $t: 'colors.c1' }, letterSpacing: 1, x: 120, y: 508, width: 900, height: 76, zIndex: 6, animation: { name: 'fadeInUp', duration: 900, delay: 140 }, editable: { content: true } },
      { id: 'cm-fr-rule', type: 'shape', shapeKind: 'rect', x: 124, y: 624, width: 120, height: 5, fill: { $t: 'colors.c2' }, zIndex: 6 },
      { id: 'cm-fr-sub', type: 'text', content: '同一条规则迭代九次，长成一棵开花的树。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, color: { $t: 'colors.ink' }, opacity: 0.85, x: 120, y: 664, width: 920, height: 56, zIndex: 6, animation: { name: 'rise', duration: 900, delay: 220 }, editable: { content: true } },
      { id: 'cm-fr-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.05, mixBlendMode: 'screen', zIndex: 9 }
    ]
  }
]
