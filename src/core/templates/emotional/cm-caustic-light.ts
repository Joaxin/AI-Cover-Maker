// src/core/templates/emotional/cm-caustic-light.ts
// CM 系列 · 水光折射（情绪 / 光影封面）｜ 池底 caustic 亮纹网 + 扶梯排水口
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { causticArt } from '../_fx/artG'

export const cmCausticLightTemplates: Template[] = [
  {
    id: 'cm-caustic-light', name: '水光折射', version: '2.0.0', category: 'emotional',
    tags: ['cm', 'caustic', 'light', 'water', 'emotional', 'cover'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%23083540"/><g fill="none" stroke="%2367E8F9" stroke-width="1.6"><ellipse cx="24" cy="16" rx="15" ry="8"/><ellipse cx="52" cy="12" rx="17" ry="9"/><ellipse cx="80" cy="18" rx="15" ry="8"/><ellipse cx="36" cy="36" rx="18" ry="9"/><ellipse cx="68" cy="40" rx="16" ry="8"/></g><path d="M90 52V14q0-6 7-6" fill="none" stroke="%23CFE8EA" stroke-width="3"/><rect x="8" y="44" width="38" height="4" fill="%23EAF6F5"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#06262B', options: ['#06262B', '#0B2438', '#10242B', '#07202E'] },
        ink: { label: '文字', default: '#EAF6F5', options: ['#EAF6F5', '#F0FBFF', '#E8F0FF', '#E6FFFA'] },
        accent: { label: '强调', default: '#38BDF8', options: ['#38BDF8', '#22D3EE', '#2DD4BF', '#67E8F9'] },
        c1: { label: '辅助1', default: '#67E8F9', options: ['#67E8F9', '#5EEAD4', '#7DD3FC', '#A5F3FC'] },
        c2: { label: '辅助2', default: '#A7F3D0', options: ['#A7F3D0', '#BBF7D0', '#C7F9E9', '#D9F99D'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '深海青光', colors: { bg: '#06262B', ink: '#EAF6F5', accent: '#38BDF8', c1: '#67E8F9', c2: '#A7F3D0' } },
      { name: '夜空靛蓝', colors: { bg: '#0B2438', ink: '#F0FBFF', accent: '#38BDF8', c1: '#7DD3FC', c2: '#A7F3D0' } },
      { name: '松石冷调', colors: { bg: '#10242B', ink: '#E8F0FF', accent: '#22D3EE', c1: '#5EEAD4', c2: '#BBF7D0' } },
      { name: '深潭蓝绿', colors: { bg: '#07202E', ink: '#E6FFFA', accent: '#2DD4BF', c1: '#67E8F9', c2: '#BBF7D0' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cm-cl-art', type: 'image', src: causticArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'cm-cl-kicker', type: 'text', content: 'CAUSTICS · 池底水光', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.78, letterSpacing: 6, x: 120, y: 170, width: 1200, height: 40, zIndex: 5, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'cm-cl-title', type: 'text', content: 'Light\nbends.', fontFamily: { $t: 'fonts.display' }, fontSize: 150, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.05, letterSpacing: -3, x: 120, y: 290, width: 1200, height: 340, zIndex: 6, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 190 } } },
      { id: 'cm-cl-sub', type: 'text', content: '泳池底的光纹，一秒钟换了三次形状', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, color: { $t: 'colors.ink' }, opacity: 0.9, x: 124, y: 700, width: 1300, height: 56, zIndex: 6, animation: { name: 'rise', duration: 900, delay: 200 }, editable: { content: true } },
      { id: 'cm-cl-cta', type: 'shape', shapeKind: 'rect', x: 120, y: 812, width: 320, height: 84, fill: { $t: 'colors.ink' }, borderRadius: 42, zIndex: 6, animation: { name: 'fadeInUp', duration: 800, delay: 320 } },
      { id: 'cm-cl-cta-t', type: 'text', content: '看它动起来', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, fontWeight: '700', color: { $t: 'colors.bg' }, textAlign: 'center', lineHeight: 2.8, x: 120, y: 812, width: 320, height: 84, zIndex: 7, editable: { content: true } },
      { id: 'cm-cl-badge', type: 'text', content: 'POOL · NO.12', fontFamily: { $t: 'fonts.display' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.c1' }, letterSpacing: 4, textAlign: 'right', x: 1420, y: 120, width: 380, height: 36, zIndex: 5, editable: { content: true } },
      { id: 'cm-cl-decor', type: 'text', content: '12', fontFamily: { $t: 'fonts.display' }, fontSize: 320, fontWeight: '800', color: { $t: 'colors.ink' }, opacity: 0.05, textAlign: 'right', x: 1140, y: 500, width: 740, height: 540, zIndex: 4 },
      { id: 'cm-cl-watermark', type: 'text', content: 'CM · AQUA REEL', fontFamily: { $t: 'fonts.display' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.35, letterSpacing: 4, x: 120, y: 1000, width: 600, height: 30, zIndex: 8 },
      { id: 'cm-cl-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.05, mixBlendMode: 'screen', zIndex: 9 }
    ]
  }
]
