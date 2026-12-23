// src/core/templates/film/hy-cinematic-wide.ts
// 电影宽幅片头（cinematic scope）：上下遮幅黑条 + 中间 2.39:1 画面区 + 居中超大片名 + 演职员表小字堆叠。
// 1920×1080（16:9）；全色走 tokens.colors，四套预设覆盖全部色 token。
import type { Template } from '@/types/types'
import { HEI, SANS, MONO, grain, SONG, SERIF, fontTok } from '../_fx/trend'
import { svgUri } from '../_fx/common'
import { cinematicWideArt } from '../_fx/artI'

export const hyCinematicWideTemplates: Template[] = [
  {
    // 雾中列车驶出站台，片名压左下，上下遮幅
    id: 'hy-cinematic-wide', name: '宽幅片头', version: '2.0.0', category: 'film',
    tags: ['hy', 'cinematic', 'letterbox', 'scope', 'film-title', 'grain', '16:9'],
    thumbnail: svgUri('<rect width="160" height="90" fill="%23232B36"/><rect x="52" y="30" width="96" height="26" rx="5" fill="%232E3A46"/><rect x="66" y="37" width="72" height="10" rx="2" fill="%23F6C87E"/><circle cx="58" cy="52" r="5" fill="%23FFF3C4"/><path d="M0 90l44-24h116v24Z" fill="%23141C25"/><rect x="10" y="64" width="52" height="12" rx="2" fill="%23F5F1EA"/><rect width="160" height="8" fill="%23000000"/><rect y="82" width="160" height="8" fill="%23000000"/>', 160, 90),
    tokens: {
      colors: {
        bg: { label: '海报底', default: '#0A0A0C', options: ['#0A0A0C', '#080A0C', '#0C0908', '#07080E'] },
        bar: { label: '遮幅黑条', default: '#000000', options: ['#000000', '#05060A', '#0B0705', '#04050B'] },
        frame: { label: '画面底', default: '#14161B', options: ['#14161B', '#101720', '#1A1411', '#11142A'] },
        ink: { label: '片名', default: '#F5F1EA', options: ['#F5F1EA', '#EAF1F4', '#F8F0E4', '#EAECF8'] },
        muted: { label: '小字', default: '#8E8B84', options: ['#8E8B84', '#77868F', '#958B7D', '#7E84A6'] },
        warm: { label: '暖光', default: '#E0A253', options: ['#E0A253', '#7FB2C9', '#E8853A', '#8FA6FF'] }
      },
      fonts: { title: fontTok('中文片名', HEI, [HEI, SANS, SONG]), latin: fontTok('西文标题', SANS, [SANS, MONO, SERIF]), mono: fontTok('技术标记', MONO, [MONO, SANS]), meta: fontTok('演职员小字', HEI, [HEI, SANS, SONG]) }
    },
    presets: [
      { name: '夜行暖金', colors: { bg: '#0A0A0C', bar: '#000000', frame: '#14161B', ink: '#F5F1EA', muted: '#8E8B84', warm: '#E0A253' } },
      { name: '暗房青灰', colors: { bg: '#080A0C', bar: '#05060A', frame: '#101720', ink: '#EAF1F4', muted: '#77868F', warm: '#7FB2C9' } },
      { name: '琥珀放映', colors: { bg: '#0C0908', bar: '#0B0705', frame: '#1A1411', ink: '#F8F0E4', muted: '#958B7D', warm: '#E8853A' } },
      { name: '午夜靛蓝', colors: { bg: '#07080E', bar: '#04050B', frame: '#11142A', ink: '#EAECF8', muted: '#7E84A6', warm: '#8FA6FF' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'hy-art', type: 'image', src: cinematicWideArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'hy-bar-top', type: 'shape', shapeKind: 'rect', x: 0, y: 0, width: 1920, height: 96, fill: { $t: 'colors.bar' }, zIndex: 8 },
      { id: 'hy-bar-bottom', type: 'shape', shapeKind: 'rect', x: 0, y: 984, width: 1920, height: 96, fill: { $t: 'colors.bar' }, zIndex: 8 },
      { id: 'hy-topbar-l', type: 'text', content: 'HY PICTURES PRESENTS', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, letterSpacing: 5, color: { $t: 'colors.muted' }, x: 96, y: 34, width: 700, height: 36, zIndex: 9, editable: { content: true } },
      { id: 'hy-topbar-r', type: 'text', content: '屿山影业 荣誉出品', fontFamily: { $t: 'fonts.meta' }, fontSize: 27, letterSpacing: 5, color: { $t: 'colors.warm' }, textAlign: 'right', x: 1224, y: 32, width: 600, height: 38, zIndex: 9, editable: { content: true } },
      { id: 'hy-title', type: 'text', content: '雾中列车', fontFamily: { $t: 'fonts.title' }, fontSize: 156, fontWeight: '900', letterSpacing: 18, color: { $t: 'colors.ink' }, x: 104, y: 764, width: 900, height: 188, zIndex: 6, shadow: { offsetX: 0, offsetY: 8, blur: 36, color: { $t: 'colors.bar' } }, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 112, max: 196 } } },
      { id: 'hy-title-latin', type: 'text', content: 'THE TRAIN IN THE FOG', fontFamily: { $t: 'fonts.latin' }, fontSize: 31, letterSpacing: 12, color: { $t: 'colors.warm' }, x: 112, y: 1008, width: 860, height: 42, zIndex: 9, editable: { content: true } },
      { id: 'hy-credits', type: 'text', content: '导演 陈屿 · 主演 周砚 苏禾', fontFamily: { $t: 'fonts.meta' }, fontSize: 28, letterSpacing: 3, color: { $t: 'colors.muted' }, textAlign: 'right', x: 1124, y: 1010, width: 700, height: 40, zIndex: 9, editable: { content: true } },
      { id: 'hy-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grain(360, 23, 0.5)}")`, opacity: 0.07, mixBlendMode: 'overlay', zIndex: 30 }
    ]
  }
]
