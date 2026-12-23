// src/core/templates/art/hy4-watercolor.ts —— 水彩晕染 Watercolor（4:5）
// 水彩纸上的锦鲤与荷：湿边色晕、荷叶荷花、颜料盘与毛笔（见 _fx/artF.ts watercolorArt）。
// HY4 标记：id / 导出名 / tags 带 hy4。
import type { Template } from '@/types/types'
import { HEI, MONO, SERIF, grain, fontTok } from '../_fx/trend'
import { watercolorArt } from '../_fx/artF'

export const hy4WatercolorTemplates: Template[] = [
  {
    id: 'hy4-watercolor', name: '水彩晕染', version: '1.0.0', category: 'art',
    tags: ['hy4', 'art', 'watercolor', 'koi', 'lotus', 'serif', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%23FBF9F5"/><ellipse cx="54" cy="56" rx="44" ry="38" fill="%23A8C7C0" opacity="0.6"/><path d="M26 60 Q54 40 84 58 Q54 76 26 60 Z" fill="%23FDF6EC"/><circle cx="58" cy="58" r="9" fill="%23D9532E"/><circle cx="28" cy="42" r="15" fill="%237FA87A"/><rect x="14" y="108" width="46" height="6" fill="%233C3A38"/><rect x="14" y="120" width="30" height="4" fill="%233C3A38" opacity="0.5"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸白', default: '#FBF9F5', options: ['#FBF9F5', '#F8F5EE', '#FCFAF4', '#F6F3EA'] },
        ink: { label: '墨色', default: '#3C3A38', options: ['#3C3A38', '#38342F', '#423E38', '#332F2A'] },
        washA: { label: '晕染一', default: '#E8A49C', options: ['#E8A49C', '#E5A8A0', '#ECB0A4', '#E09C94'] },
        washB: { label: '晕染二', default: '#8FB8B0', options: ['#8FB8B0', '#86AEA6', '#9ABEB4', '#7FA8A0'] },
        washC: { label: '晕染三', default: '#F0C98E', options: ['#F0C98E', '#EBC284', '#F4D29A', '#E6BC7C'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, HEI]), note: fontTok('小字', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '晨雾纸白', colors: { bg: '#FBF9F5', ink: '#3C3A38', washA: '#E8A49C', washB: '#8FB8B0', washC: '#F0C98E' } },
      { name: '藕荷浅纸', colors: { bg: '#F8F5EE', ink: '#38342F', washA: '#E5A8A0', washB: '#86AEA6', washC: '#EBC284' } },
      { name: '新纸初湿', colors: { bg: '#FCFAF4', ink: '#423E38', washA: '#ECB0A4', washB: '#9ABEB4', washC: '#F4D29A' } },
      { name: '旧纸微黄', colors: { bg: '#F6F3EA', ink: '#332F2A', washA: '#E09C94', washB: '#7FA8A0', washC: '#E6BC7C' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 水彩主体：锦鲤绕荷 + 湿边色晕 + 颜料盘毛笔
      { id: 'hy4-wc-art', type: 'image', src: watercolorArt(), x: 0, y: 0, width: 1080, height: 1350, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'hy4-wc-kicker', type: 'text', content: 'WATERCOLOR · 水彩', fontFamily: { $t: 'fonts.note' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.66, letterSpacing: 6, x: 90, y: 76, width: 700, height: 36, zIndex: 8, animation: { name: 'slideInLeft', duration: 700 } },
      { id: 'hy4-wc-title', type: 'text', content: '湿润的\n边界', fontFamily: { $t: 'fonts.heading' }, fontSize: 96, fontWeight: '700', color: { $t: 'colors.ink' }, lineHeight: 1.1, letterSpacing: 4, x: 90, y: 968, width: 460, height: 224, zIndex: 8, animation: { name: 'fadeInUp', duration: 900, delay: 180 }, editable: { content: true, fontSize: { type: 'range', min: 76, max: 112 } } },
      { id: 'hy4-wc-sub', type: 'text', content: '颜色在水里相遇，才有了过渡。', fontFamily: { $t: 'fonts.heading' }, fontSize: 30, color: { $t: 'colors.ink' }, opacity: 0.78, letterSpacing: 2, x: 90, y: 1212, width: 640, height: 44, zIndex: 8, animation: { name: 'rise', duration: 800, delay: 360 }, editable: { content: true } },
      { id: 'hy4-wc-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(340, 31, 0.45)}")`, opacity: 0.06, mixBlendMode: 'multiply', zIndex: 20 }
    ]
  }
]
