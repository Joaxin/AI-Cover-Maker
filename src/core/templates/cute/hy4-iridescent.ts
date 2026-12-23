// src/core/templates/cute/hy4-iridescent.ts —— 虹彩珠光 Iridescent（9:16）
// 打开的贝壳托着珍珠：放射肋纹、海草、气泡与光柱，文案与画面对齐。
// HY4 标记：id / 导出名 / tags 带 hy4，底部胶囊嵌入「HY4 · PEARL」。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, grain, fontTok } from '../_fx/trend'
import { shellPearlArt } from '../_fx/artJ'

export const hy4IridescentTemplates: Template[] = [
  {
    id: 'hy4-iridescent', name: '虹彩珠光', version: '2.0.0', category: 'cute',
    tags: ['hy4', 'cute', 'iridescent', 'pearl', 'shell', 'soft', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="192" viewBox="0 0 108 192"><rect width="108" height="192" fill="%23F6DCE9"/><path d="M54 128 L14 88 A56 56 0 0 1 94 88 Z" fill="%23F4B8D0"/><circle cx="54" cy="112" r="19" fill="%23FFF7FA"/><path d="M10 128 Q54 162 98 128 Q54 142 10 128 Z" fill="%23FBDCE9"/><rect x="24" y="166" width="60" height="8" rx="4" fill="%234A4460"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#F6DCE9', options: ['#F6DCE9', '#F9E2EC', '#F3D8E4', '#FBE9F0'] },
        ink: { label: '文字', default: '#4A4460', options: ['#4A4460', '#52455E', '#433E58', '#5A4256'] },
        iris1: { label: '虹彩一', default: '#FF9FD0', options: ['#FF9FD0', '#F79AC4', '#FFA8C8', '#F28FB8'] },
        iris2: { label: '虹彩二', default: '#9BD8FF', options: ['#9BD8FF', '#8FD0F2', '#A8DFF2', '#94CDE8'] },
        iris3: { label: '虹彩三', default: '#E8B7CC', options: ['#E8B7CC', '#E2A8C2', '#EFC3D4', '#DFA0BC'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, HEI, SANS]), note: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '樱贝粉', colors: { bg: '#F6DCE9', ink: '#4A4460', iris1: '#FF9FD0', iris2: '#9BD8FF', iris3: '#E8B7CC' } },
      { name: '雾粉贝', colors: { bg: '#F9E2EC', ink: '#52455E', iris1: '#F79AC4', iris2: '#8FD0F2', iris3: '#E2A8C2' } },
      { name: '奶油贝', colors: { bg: '#F3D8E4', ink: '#433E58', iris1: '#FFA8C8', iris2: '#A8DFF2', iris3: '#EFC3D4' } },
      { name: '蔷薇贝', colors: { bg: '#FBE9F0', ink: '#5A4256', iris1: '#F28FB8', iris2: '#94CDE8', iris3: '#DFA0BC' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'hy4-ir-art', type: 'image', src: shellPearlArt('#FF9FD0', '#9BD8FF', '#4A4460'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'hy4-ir-kicker', type: 'text', content: 'IRIDESCENT / 虹彩珠光', fontFamily: { $t: 'fonts.note' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.72, letterSpacing: 8, textAlign: 'center', x: 140, y: 150, width: 800, height: 38, zIndex: 10, animation: { name: 'fadeIn', duration: 700 } },
      { id: 'hy4-ir-title', type: 'text', content: '贝壳里\n藏着月亮', fontFamily: { $t: 'fonts.heading' }, fontSize: 112, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.16, letterSpacing: 4, textAlign: 'center', x: 140, y: 226, width: 800, height: 280, zIndex: 10, animation: { name: 'fadeInUp', duration: 900, delay: 200 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 128 } } },
      { id: 'hy4-ir-sub', type: 'text', content: '光落在珍珠上，就有了颜色。', fontFamily: { $t: 'fonts.heading' }, fontSize: 35, color: { $t: 'colors.ink' }, opacity: 0.78, letterSpacing: 2, textAlign: 'center', x: 140, y: 540, width: 800, height: 52, zIndex: 10, animation: { name: 'rise', duration: 800, delay: 380 }, editable: { content: true } },
      { id: 'hy4-ir-pill', type: 'shape', shapeKind: 'rect', x: 390, y: 1786, width: 300, height: 72, fill: '#FFFFFF', opacity: 0.72, borderRadius: 36, zIndex: 9 },
      { id: 'hy4-ir-pill-t', type: 'text', content: 'HY4 · PEARL', fontFamily: { $t: 'fonts.note' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 5, textAlign: 'center', x: 390, y: 1808, width: 300, height: 34, zIndex: 11 },
      { id: 'hy4-ir-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grain(320, 13, 0.45)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
