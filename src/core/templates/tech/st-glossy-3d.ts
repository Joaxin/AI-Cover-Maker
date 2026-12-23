// src/core/templates/tech/st-glossy-3d.ts
// ST 系列 · 光泽立体渲染（4:5 竖版）：摄影棚里的无线耳机产品渲染——
// 打开的充电仓 + 两只耳机 + 展台与拱门背景，柔光高光与接触阴影。
// 隐性 ST 标记：模板 id 用 st- 前缀、元素 id 用 st-g3- 前缀、tags 含 st、右下角 ST 渲染 小字。
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { earbudsArt } from '../_fx/artA'

export const stGlossy3dTemplates: Template[] = [
  {
    id: 'st-glossy-3d', name: '光泽立体渲染', version: '2.0.0', category: 'tech',
    tags: ['st', 'glossy', '3d', 'render', 'earbuds', 'product', 'pastel', '4:5', 'tech'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23F4F2FA"/><path d="M18 92 L18 40 A32 32 0 0 1 82 40 L82 92 Z" fill="%23E7E0F2"/><rect x="30" y="56" width="40" height="30" rx="10" fill="%23A5B4FC"/><circle cx="24" cy="44" r="10" fill="%23FBFAFD"/><circle cx="78" cy="38" r="10" fill="%23FBFAFD"/><rect x="14" y="104" width="46" height="5" fill="%23221E3A"/><rect x="14" y="114" width="30" height="3" fill="%23221E3A" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#F4F2FA', options: ['#F4F2FA', '#FBF7F2', '#F0F5FF', '#F7F0F4'] },
        ink: { label: '文字', default: '#221E3A', options: ['#221E3A', '#2A2440', '#1E2A3A', '#33222E'] },
        body1: { label: '仓体', default: '#A5B4FC', options: ['#A5B4FC', '#B4C0F8', '#9FB8F0', '#B8A8E8'] },
        body2: { label: '棚景', default: '#C4B5FD', options: ['#C4B5FD', '#CDBFF5', '#B8C8F0', '#D8B8DC'] },
        body3: { label: '耳塞', default: '#F9A8D4', options: ['#F9A8D4', '#F5B8C8', '#F2B8D8', '#EFA8C0'] },
        accent: { label: '点缀', default: '#FB7185', options: ['#FB7185', '#F4728C', '#EE6A7E', '#F27D72'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, MONO, HEI]), cjk: fontTok('中文', HEI, [HEI, SANS, MONO]), mono: fontTok('等宽标注', MONO, [MONO, SANS, HEI]) }
    },
    presets: [
      { name: '柔光淡紫', colors: { bg: '#F4F2FA', ink: '#221E3A', body1: '#A5B4FC', body2: '#C4B5FD', body3: '#F9A8D4', accent: '#FB7185' } },
      { name: '奶白粉紫', colors: { bg: '#FBF7F2', ink: '#2A2440', body1: '#B4C0F8', body2: '#CDBFF5', body3: '#F5B8C8', accent: '#F4728C' } },
      { name: '雾蓝淡紫', colors: { bg: '#F0F5FF', ink: '#1E2A3A', body1: '#9FB8F0', body2: '#B8C8F0', body3: '#F2B8D8', accent: '#EE6A7E' } },
      { name: '粉雾淡紫', colors: { bg: '#F7F0F4', ink: '#33222E', body1: '#B8A8E8', body2: '#D8B8DC', body3: '#EFA8C0', accent: '#F27D72' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'st-g3-art', type: 'image', src: earbudsArt('#A5B4FC', '#FB7185'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'st-g3-toplabel', type: 'text', content: 'PRODUCT RENDER / 2026', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.6, letterSpacing: 2, x: 84, y: 56, width: 560, height: 30, zIndex: 10, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'st-g3-meta', type: 'text', content: 'VOL.01 · 4:5', fontFamily: { $t: 'fonts.mono' }, fontSize: 18, color: { $t: 'colors.ink' }, opacity: 0.55, letterSpacing: 2, textAlign: 'right', x: 580, y: 58, width: 416, height: 28, zIndex: 10, animation: { name: 'fadeIn', duration: 600, delay: 120 } },
      { id: 'st-g3-rule', type: 'shape', shapeKind: 'line', x: 84, y: 1036, width: 912, height: 3, fill: { $t: 'colors.ink' }, opacity: 0.18, zIndex: 10 },
      { id: 'st-g3-kicker', type: 'text', content: 'SOFT 3D · RENDER SERIES', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 2, x: 84, y: 1056, width: 560, height: 32, zIndex: 10, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'st-g3-title', type: 'text', content: 'SOFT RENDER', fontFamily: { $t: 'fonts.display' }, fontSize: 104, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.05, letterSpacing: -2, x: 84, y: 1096, width: 912, height: 112, zIndex: 11, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 124 } } },
      { id: 'st-g3-sub', type: 'text', content: '耳机也要有光泽，还有重量', fontFamily: { $t: 'fonts.cjk' }, fontSize: 34, color: { $t: 'colors.ink' }, opacity: 0.85, x: 84, y: 1236, width: 640, height: 46, zIndex: 10, animation: { name: 'rise', duration: 900, delay: 180 }, editable: { content: true } },
      { id: 'st-g3-stmark', type: 'text', content: 'ST 渲染', fontFamily: { $t: 'fonts.mono' }, fontSize: 16, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.5, letterSpacing: 4, textAlign: 'right', x: 640, y: 1252, width: 356, height: 26, zIndex: 10, animation: { name: 'fadeIn', duration: 800, delay: 400 } },
      { id: 'st-g3-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(300, 11, 0.5)}")`, opacity: 0.04, mixBlendMode: 'multiply', zIndex: 12 }
    ]
  }
]
