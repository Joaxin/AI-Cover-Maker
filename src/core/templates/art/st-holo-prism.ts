// src/core/templates/art/st-holo-prism.ts
// ST 系列 · 光棱折射（4:5 竖版封面）｜ 深色底 + 玻璃棱镜 + 硬边光谱折射带 + 星芒
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, SERIF, IMPACT, grainSoft, star, starfield, triangle, aura, SONG, fontTok } from '../_fx/trend'
import { holoPrismArt } from '../_fx/artP1'

export const stHoloPrismTemplates: Template[] = [
  {
    id: 'st-holo-prism', name: '光棱折射', version: '1.0.0', category: 'art',
    tags: ['st', 'prism', 'holo', 'refraction', 'spectral', '4:5', 'optics', 'dark', 'glass'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%230B0F1E"/><circle cx="50" cy="46" r="36" fill="%231B2A55"/><rect x="4" y="38" width="28" height="6" fill="%23FFFFFF" opacity="0.14"/><rect x="4" y="41" width="30" height="2" fill="%23FFFFFF" opacity="0.9"/><polygon points="50,20 72,60 28,60" fill="%23FFFFFF" opacity="0.16"/><polygon points="50,20 72,60 28,60" fill="none" stroke="%23FFFFFF" stroke-opacity="0.55" stroke-width="1.2"/><rect x="64" y="46" width="30" height="2.6" fill="%23FF4D6D" transform="rotate(9 64 46)"/><rect x="65" y="50" width="26" height="2.4" fill="%23FFB13D" transform="rotate(15 65 50)"/><rect x="66" y="54" width="22" height="2.2" fill="%233D9BFF" transform="rotate(21 66 54)"/><rect x="67" y="58" width="18" height="2" fill="%239D4DFF" transform="rotate(27 67 58)"/><circle cx="88" cy="18" r="1.5" fill="%23FFFFFF" opacity="0.9"/><circle cx="12" cy="22" r="1" fill="%23FFFFFF" opacity="0.7"/><circle cx="92" cy="72" r="1.2" fill="%23FFFFFF" opacity="0.6"/><circle cx="18" cy="80" r="1" fill="%23FFFFFF" opacity="0.5"/><rect x="10" y="102" width="48" height="4.5" fill="%23EEF2FA"/><rect x="10" y="111" width="30" height="2.6" fill="%23EEF2FA" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#0B0F1E', options: ['#0B0F1E', '#060D18', '#07130F', '#140D0A', '#101425'] },
        ink: { label: '文字', default: '#EEF2FA', options: ['#EEF2FA', '#E8F1FF', '#EAFBF2', '#FBF0E4', '#FFFFFF'] },
        spectral1: { label: '光谱·红端', default: '#FF4D6D', options: ['#FF4D6D', '#FF6B9D', '#FF7A59', '#FF5A3C', '#F2506E'] },
        spectral2: { label: '光谱·黄端', default: '#FFB13D', options: ['#FFB13D', '#FFE066', '#FFD93D', '#FFC93C', '#FFCF5C'] },
        spectral3: { label: '光谱·蓝端', default: '#3D9BFF', options: ['#3D9BFF', '#4DD8FF', '#43F5A5', '#6FB7FF', '#39C6FF'] },
        accent: { label: '光谱·紫端', default: '#9D4DFF', options: ['#9D4DFF', '#7A5CFF', '#B84DFF', '#C77DFF', '#8A5BFF'] },
        glass: { label: '棱镜高光', default: '#FFFFFF', options: ['#FFFFFF', '#F5F9FF', '#FFF8F0', '#EAF6FF'] },
        glow: { label: '环境辉光', default: '#1B2A55', options: ['#1B2A55', '#0E2A4D', '#123A2E', '#3A2418', '#232A4A'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, IMPACT, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS, SONG]), mono: fontTok('序号标记', MONO, [MONO, SANS, HEI]) }
    },
    presets: [
      { name: '深靛默认', colors: { bg: '#0B0F1E', ink: '#EEF2FA', spectral1: '#FF4D6D', spectral2: '#FFB13D', spectral3: '#3D9BFF', accent: '#9D4DFF', glass: '#FFFFFF', glow: '#1B2A55' } },
      { name: '幽蓝深空', colors: { bg: '#060D18', ink: '#E8F1FF', spectral1: '#FF6B9D', spectral2: '#FFE066', spectral3: '#4DD8FF', accent: '#7A5CFF', glass: '#FFFFFF', glow: '#0E2A4D' } },
      { name: '墨绿极光', colors: { bg: '#07130F', ink: '#EAFBF2', spectral1: '#FF7A59', spectral2: '#FFD93D', spectral3: '#43F5A5', accent: '#B84DFF', glass: '#FFFFFF', glow: '#123A2E' } },
      { name: '暖褐暗房', colors: { bg: '#140D0A', ink: '#FBF0E4', spectral1: '#FF5A3C', spectral2: '#FFC93C', spectral3: '#6FB7FF', accent: '#C77DFF', glass: '#FFFFFF', glow: '#3A2418' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 环境辉光：棱镜周围的同心柔光
      ...aura('st-hp-aura', 540, 470, 420, 'colors.glow', 6),
      // 星尘（仅上部区域，避开底部文字）
      // 暗角，收拢视线
      // 背景大字（豁免位：低透明度水印）
      // 入射白光（左侧近水平射入棱镜）
      // 光学光圈（描边圆环）
      // 折射光谱带：5 条硬边细带，角度错开 8°~28°
      // 玻璃棱镜（三角形 + 微倾斜）
      // 棱镜内部高光细线
      // 棱尖反光点
      // 细发丝框
      { id: 'st-hp-scene', type: 'image', src: holoPrismArt('#FF4D6D', '#FFB13D', '#3D9BFF'), objectFit: 'fill', x: 60, y: 116, width: 960, height: 760, zIndex: 2 },
      { id: 'st-hp-frame', type: 'shape', shapeKind: 'rect', x: 40, y: 40, width: 1000, height: 1270, fill: 'transparent', border: { width: 1, color: { $t: 'colors.ink' } }, opacity: 0.16, zIndex: 9, animation: { name: 'fadeIn', duration: 1200, delay: 600 } },
      // 星芒点缀
      // 眉标短rule
      { id: 'st-hp-rule', type: 'shape', shapeKind: 'rect', x: 90, y: 975, width: 110, height: 2, fill: { $t: 'colors.ink' }, opacity: 0.35, borderRadius: 1, zIndex: 11, animation: { name: 'fadeIn', duration: 700, delay: 400 } },
      // 文字层（统一左对齐 x=90）
      { id: 'st-hp-kicker', type: 'text', content: 'PRISMATIC REFRACTION', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 5, x: 90, y: 920, width: 620, height: 44, zIndex: 11, animation: { name: 'fadeIn', duration: 700, delay: 500 }, editable: { content: true } },
      { id: 'st-hp-title', type: 'text', content: 'REFRACT', fontFamily: { $t: 'fonts.display' }, fontSize: 150, fontWeight: '800', color: { $t: 'colors.glass' }, letterSpacing: 4, lineHeight: 1.05, x: 90, y: 985, width: 900, height: 205, shadow: { offsetX: 0, offsetY: 0, blur: 26, color: { $t: 'colors.spectral3' } }, zIndex: 12, animation: { name: 'fadeInUp', duration: 950, delay: 650 }, editable: { content: true, fontSize: { type: 'range', min: 120, max: 170 } } },
      { id: 'st-hp-sub', type: 'text', content: '一块玻璃，把下午分成了七份', fontFamily: { $t: 'fonts.cjk' }, fontSize: 40, fontWeight: '500', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 2, x: 90, y: 1195, width: 760, height: 56, zIndex: 12, animation: { name: 'rise', duration: 850, delay: 850 }, editable: { content: true } },
      // ST 隐性标记：小字号、低透明度、右下角不显眼处
      { id: 'st-hp-mark-watermark', type: 'text', content: 'NO.ST-01', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, fontWeight: '400', color: { $t: 'colors.ink' }, opacity: 0.42, letterSpacing: 3, textAlign: 'right', x: 760, y: 1240, width: 230, height: 34, zIndex: 11, animation: { name: 'fadeIn', duration: 650, delay: 1000 }, editable: { content: true } },
      // 全画面玻璃颗粒
      { id: 'st-hp-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(320, 11, 0.5)}")`, opacity: 0.05, zIndex: 15 }
    ]
  }
]
