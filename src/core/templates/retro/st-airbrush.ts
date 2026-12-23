// src/core/templates/retro/st-airbrush.ts
// ST 系列 · 九十年代喷枪（1080×1440）｜ 喷枪海报物件：海豚跃出海面、落日、棕榈
// ST 标记：id 用 st- 前缀 / 导出名 stAirbrushTemplates / tags 带 st，画面右下角嵌「ST AIRBRUSH 92」。
import type { Template } from '@/types/types'
import { SANS, HEI, SONG, MONO, IMPACT, grainSoft, fontTok } from '../_fx/trend'
import { airbrushDolphinArt } from '../_fx/artJ'

export const stAirbrushTemplates: Template[] = [
  {
    id: 'st-airbrush', name: '九十年代喷枪', version: '2.0.0', category: 'retro',
    tags: ['st', 'airbrush', '90s', 'dolphin', 'retro', '1080x1440', 'poster'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="133" viewBox="0 0 100 133"><rect width="100" height="133" fill="%23F7E8F3"/><circle cx="50" cy="72" r="28" fill="%23FFC46B"/><rect y="88" width="100" height="45" fill="%234FD8E8" opacity="0.7"/><path d="M18 84 Q44 58 78 76 Q60 84 44 90 Q28 94 18 84 Z" fill="%233E7FA8"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#F7E8F3', options: ['#F7E8F3', '#F9EAF0', '#F5E4F0', '#FAEEF2'] },
        ink: { label: '文字', default: '#3B2350', options: ['#3B2350', '#422A54', '#35204A', '#462E58'] },
        grad1: { label: '喷枪·热粉', default: '#FF5FA2', options: ['#FF5FA2', '#F7589A', '#FF6CAA', '#F24F96'] },
        grad2: { label: '喷枪·青', default: '#4FD8E8', options: ['#4FD8E8', '#46CEE0', '#5AE0EE', '#3EC4D8'] },
        grad3: { label: '喷枪·紫', default: '#9D6CFF', options: ['#9D6CFF', '#9462F5', '#A67AFF', '#8A58EC'] },
        accent: { label: '点缀·暖黄', default: '#FFC94D', options: ['#FFC94D', '#FFC23E', '#FFD15E', '#FFBA34'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, IMPACT, HEI]), cjk: fontTok('中文', HEI, [HEI, SANS, SONG]), mono: fontTok('标记', MONO, [MONO, SANS, HEI]) }
    },
    presets: [
      { name: '桃粉晴青', colors: { bg: '#F7E8F3', ink: '#3B2350', grad1: '#FF5FA2', grad2: '#4FD8E8', grad3: '#9D6CFF', accent: '#FFC94D' } },
      { name: '雾粉湖蓝', colors: { bg: '#F9EAF0', ink: '#422A54', grad1: '#F7589A', grad2: '#46CEE0', grad3: '#9462F5', accent: '#FFC23E' } },
      { name: '蜜桃薄荷', colors: { bg: '#F5E4F0', ink: '#35204A', grad1: '#FF6CAA', grad2: '#5AE0EE', grad3: '#A67AFF', accent: '#FFD15E' } },
      { name: '樱粉暮青', colors: { bg: '#FAEEF2', ink: '#462E58', grad1: '#F24F96', grad2: '#3EC4D8', grad3: '#8A58EC', accent: '#FFBA34' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1440, defaultWidth: 1080, defaultHeight: 1440, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'st-ab-art', type: 'image', src: airbrushDolphinArt('#FF5FA2', '#4FD8E8', '#9D6CFF'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1440, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'st-ab-kicker', type: 'text', content: 'SOFT FOCUS SERIES', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.8, letterSpacing: 8, x: 96, y: 88, width: 640, height: 44, zIndex: 11, animation: { name: 'fadeIn', duration: 700 }, editable: { content: true } },
      { id: 'st-ab-badge', type: 'shape', shapeKind: 'rect', x: 812, y: 80, width: 172, height: 54, borderRadius: 27, fill: { $t: 'colors.ink' }, zIndex: 11, animation: { name: 'fadeInUp', duration: 700, delay: 80 } },
      { id: 'st-ab-badge-t', type: 'text', content: 'VOL.92', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.bg' }, letterSpacing: 3, textAlign: 'center', lineHeight: 2.45, x: 812, y: 80, width: 172, height: 54, zIndex: 12, animation: { name: 'fadeIn', duration: 600, delay: 200 }, editable: { content: true } },
      { id: 'st-ab-title', type: 'text', content: 'AIRBRUSH', fontFamily: { $t: 'fonts.display' }, fontSize: 138, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 2, lineHeight: 1, x: 88, y: 150, width: 920, height: 162, zIndex: 12, shadow: { offsetX: 0, offsetY: 8, blur: 0, color: { $t: 'colors.grad1' } }, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 108, max: 158 } } },
      { id: 'st-ab-sub-cn', type: 'text', content: '海豚跃出九二年的夏天', fontFamily: { $t: 'fonts.cjk' }, fontSize: 40, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.9, letterSpacing: 3, x: 96, y: 336, width: 700, height: 58, zIndex: 12, animation: { name: 'rise', duration: 900, delay: 200 }, editable: { content: true } },
      { id: 'st-ab-info1', type: 'text', content: 'AIRBRUSH — EST.1992', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, color: '#FFFFFF', letterSpacing: 3, x: 96, y: 1306, width: 500, height: 36, zIndex: 11, animation: { name: 'rise', duration: 700, delay: 400 }, editable: { content: true } },
      { id: 'st-ab-mark', type: 'text', content: 'ST AIRBRUSH 92', fontFamily: { $t: 'fonts.mono' }, fontSize: 19, color: '#FFFFFF', opacity: 0.85, letterSpacing: 5, textAlign: 'right', x: 560, y: 1362, width: 424, height: 30, zIndex: 11, animation: { name: 'fadeIn', duration: 600, delay: 600 } },
      { id: 'st-ab-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1440, background: `url("${grainSoft(320, 41, 0.5)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
