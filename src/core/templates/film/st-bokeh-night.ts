// src/core/templates/film/st-bokeh-night.ts
// ST 系列 · 夜拍散焦光斑（4:5 胶片封面）｜ 对标 AI 生成图像里最有电影感的"夜拍散景"审美：
// 深底、暖色弥散光斑大小错落、一道 115° 镜头光晕扫过左上、极淡胶片颗粒，安静温暖不花哨。
// ST 标记以低透明度小字嵌在右上角不显眼处（id 含 watermark 豁免词）。
import type { Template } from '@/types/types'
import { SANS, SERIF, HEI, SONG, MONO, IMPACT, grainSoft, fontTok } from '../_fx/trend'
import { svgUri } from '../_fx/common'
import { bokehNightArt } from '../_fx/artI'

export const stBokehNightTemplates: Template[] = [
  {
    // 夜街景深：店面、路灯列、撑伞人、前景虚焦光斑
    id: 'st-bokeh-night', name: '夜拍散焦光斑', version: '2.0.0', category: 'film',
    tags: ['st', 'bokeh', 'night', 'cinematic', 'light', '4:5', 'film', 'warm', 'grain', 'vertical'],
    thumbnail: svgUri('<rect width="100" height="125" fill="%2312100D"/><rect x="4" y="52" width="34" height="30" fill="%23F4C87E"/><circle cx="84" cy="34" r="14" fill="%23E8A85C" opacity="0.5"/><circle cx="12" cy="20" r="16" fill="%23E8A85C" opacity="0.4"/><path d="M52 66a11 11 0 0 1 22 0Z" fill="%237E96B8"/><rect x="10" y="98" width="20" height="2" fill="%237E96B8"/><rect x="10" y="105" width="56" height="8" rx="2" fill="%23F3E7D3"/><rect x="10" y="117" width="38" height="5" rx="2" fill="%23F3E7D3" opacity="0.6"/>', 100, 125),
    tokens: {
      colors: {
        bg: { label: '夜色底', default: '#12100D', options: ['#12100D', '#0B101C', '#170D0E', '#0C120E'] },
        ink: { label: '月色文字', default: '#F3E7D3', options: ['#F3E7D3', '#E8EEF7', '#F2E3D8', '#EDE6D4'] },
        bokeh1: { label: '光斑·暖金', default: '#E8A85C', options: ['#E8A85C', '#D9A86C', '#D98E5A', '#D9A961'] },
        bokeh2: { label: '光斑·铜橙', default: '#C96A3E', options: ['#C96A3E', '#B85C46', '#A94F38', '#B0663A'] },
        bokeh3: { label: '光斑·香槟', default: '#F4DFB4', options: ['#F4DFB4', '#E9D9B8', '#EFD3A6', '#F0DFC0'] },
        accent: { label: '冷点缀', default: '#7E96B8', options: ['#7E96B8', '#9DB8D9', '#8A7BA8', '#6FA08C'] }
      },
      fonts: { display: fontTok('英文标题', SERIF, [SERIF, SANS, IMPACT]), cjk: fontTok('中文副题', HEI, [HEI, SONG, SANS]), mono: fontTok('等宽元数据', MONO, [MONO, SANS, HEI]) }
    },
    presets: [
      { name: '琥珀夜', colors: { bg: '#12100D', ink: '#F3E7D3', bokeh1: '#E8A85C', bokeh2: '#C96A3E', bokeh3: '#F4DFB4', accent: '#7E96B8' } },
      { name: '蓝调时刻', colors: { bg: '#0B101C', ink: '#E8EEF7', bokeh1: '#D9A86C', bokeh2: '#B85C46', bokeh3: '#E9D9B8', accent: '#9DB8D9' } },
      { name: '酒红夜', colors: { bg: '#170D0E', ink: '#F2E3D8', bokeh1: '#D98E5A', bokeh2: '#A94F38', bokeh3: '#EFD3A6', accent: '#8A7BA8' } },
      { name: '松林夜', colors: { bg: '#0C120E', ink: '#EDE6D4', bokeh1: '#D9A961', bokeh2: '#B0663A', bokeh3: '#F0DFC0', accent: '#6FA08C' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'st-bk-art', type: 'image', src: bokehNightArt(), x: 0, y: 0, width: 1080, height: 1350, objectFit: 'fill', zIndex: 1, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'st-bk-rule', type: 'shape', shapeKind: 'line', x: 96, y: 1002, width: 170, height: 3, fill: { $t: 'colors.accent' }, zIndex: 8 },
      { id: 'st-bk-kicker', type: 'text', content: 'CINEMATIC NIGHT', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', letterSpacing: 7, color: { $t: 'colors.accent' }, x: 96, y: 1028, width: 760, height: 40, zIndex: 10, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'st-bk-title', type: 'text', content: 'AFTER DARK', fontFamily: { $t: 'fonts.display' }, fontSize: 100, fontWeight: '700', letterSpacing: 3, color: { $t: 'colors.ink' }, x: 92, y: 1082, width: 900, height: 122, zIndex: 11, shadow: { offsetX: 0, offsetY: 6, blur: 30, color: { $t: 'colors.bg' } }, animation: { name: 'fadeInUp', duration: 900, delay: 120 }, editable: { content: true, fontSize: { type: 'range', min: 72, max: 124 } } },
      { id: 'st-bk-sub', type: 'text', content: '夜色失焦，光斑温柔。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 40, letterSpacing: 2, color: { $t: 'colors.ink' }, opacity: 0.9, x: 96, y: 1216, width: 880, height: 56, zIndex: 12, editable: { content: true } },
      { id: 'st-bk-meta', type: 'text', content: '夜街 · 雨后 · 长镜头', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.66, x: 96, y: 1284, width: 700, height: 36, zIndex: 13, editable: { content: true } },
      { id: 'st-bk-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(300, 11, 0.5)}")`, opacity: 0.06, mixBlendMode: 'overlay', zIndex: 30 }
    ]
  }
]
