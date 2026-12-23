// src/core/templates/film/hy-08-cinematic-bar.ts
// 宽银幕电影感（cinematic letterbox）：上下遮幅黑条 + 中央电影感渐变区块与暖光晕 + 巨型片名 + 演员表式小字。
// 1920×1080（16:9）；主色全部走 tokens.colors；四套预设覆盖全部被引用色 token。
import type { Template } from '@/types/types'
import { HEI, SANS, MONO, grainSoft, fontTok } from '../_fx/trend'
import { svgUri } from '../_fx/common'
import { cinematicBarArt } from '../_fx/artI'

export const hy08CinematicBarTemplates: Template[] = [
  {
    // 影院银幕黎明山湖 + 放映光束 + 座椅剪影，上下遮幅
    id: 'hy-08-cinematic-bar', name: '宽银幕电影', version: '2.0.0', category: 'film',
    tags: ['hy', 'cinematic', 'letterbox', 'film-title', 'grain', 'credits', '16:9'],
    thumbnail: svgUri('<rect width="160" height="90" fill="%230B0B0F"/><rect x="28" y="14" width="104" height="42" fill="%23E08A4A"/><circle cx="80" cy="42" r="12" fill="%23FFE9A8"/><path d="M28 48l26-14 20 8 22-12 20 10 16-6v22H28Z" fill="%2338202C"/><rect x="52" y="62" width="56" height="11" rx="2" fill="%23F5F1EA"/><rect width="160" height="9" fill="%23000000"/><rect y="81" width="160" height="9" fill="%23000000"/>', 160, 90),
    tokens: {
      colors: {
        bg: { label: '海报底', default: '#0B0B0F', options: ['#0B0B0F', '#080C12', '#0E0808', '#0E0A07'] },
        bar: { label: '遮幅黑条', default: '#000000', options: ['#000000', '#000305', '#000000', '#050302'] },
        ink: { label: '片名', default: '#F5F1EA', options: ['#F5F1EA', '#EAF1F6', '#F6EAEA', '#F7EFE4'] },
        muted: { label: '演职员小字', default: '#9A958C', options: ['#9A958C', '#7E8C99', '#9C8484', '#9A8C7C'] },
        warm: { label: '暖光', default: '#E0A85A', options: ['#E0A85A', '#5BA8E0', '#E05B5B', '#C98A4A'] },
        accent: { label: '标签', default: '#F2C879', options: ['#F2C879', '#8FCBF2', '#F2847C', '#E0A85A'] }
      },
      fonts: { title: fontTok('中文片名', HEI, [HEI, '"Songti SC", SimSun, serif', SANS]), latin: fontTok('西文标题', SANS, [SANS, MONO, '"Didot", Didot, "Bodoni MT", Georgia, serif']), mono: fontTok('技术标记', MONO, [MONO, SANS]), meta: fontTok('演职员小字', HEI, [HEI, SANS, '"Songti SC", SimSun, serif']), cjk: fontTok('中文标签', HEI, [HEI, SANS, '"Songti SC", SimSun, serif']) }
    },
    presets: [
      { name: '暗夜金', colors: { bg: '#0B0B0F', bar: '#000000', ink: '#F5F1EA', muted: '#9A958C', warm: '#E0A85A', accent: '#F2C879' } },
      { name: '冷蓝', colors: { bg: '#080C12', bar: '#000305', ink: '#EAF1F6', muted: '#7E8C99', warm: '#5BA8E0', accent: '#8FCBF2' } },
      { name: '血色', colors: { bg: '#0E0808', bar: '#000000', ink: '#F6EAEA', muted: '#9C8484', warm: '#E05B5B', accent: '#F2847C' } },
      { name: '暖棕', colors: { bg: '#0E0A07', bar: '#050302', ink: '#F7EFE4', muted: '#9A8C7C', warm: '#C98A4A', accent: '#E0A85A' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'hy-art', type: 'image', src: cinematicBarArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'hy-bar-top', type: 'shape', shapeKind: 'rect', x: 0, y: 0, width: 1920, height: 108, fill: { $t: 'colors.bar' }, zIndex: 8 },
      { id: 'hy-bar-bottom', type: 'shape', shapeKind: 'rect', x: 0, y: 972, width: 1920, height: 108, fill: { $t: 'colors.bar' }, zIndex: 8 },
      { id: 'hy-top-l', type: 'text', content: 'HY PICTURES 出品', fontFamily: { $t: 'fonts.mono' }, fontSize: 26, letterSpacing: 5, color: { $t: 'colors.muted' }, x: 96, y: 38, width: 640, height: 36, zIndex: 9, editable: { content: true } },
      { id: 'hy-top-r', type: 'text', content: '剧情 · 悬疑', fontFamily: { $t: 'fonts.cjk' }, fontSize: 28, letterSpacing: 6, color: { $t: 'colors.accent' }, textAlign: 'right', x: 1324, y: 36, width: 500, height: 38, zIndex: 9, editable: { content: true } },
      { id: 'hy-rule', type: 'shape', shapeKind: 'rect', x: 896, y: 706, width: 128, height: 5, fill: { $t: 'colors.accent' }, zIndex: 6 },
      { id: 'hy-title', type: 'text', content: '长夜将尽', fontFamily: { $t: 'fonts.title' }, fontSize: 152, fontWeight: '900', letterSpacing: 26, color: { $t: 'colors.ink' }, textAlign: 'center', x: 460, y: 736, width: 1000, height: 182, zIndex: 6, shadow: { offsetX: 0, offsetY: 8, blur: 36, color: { $t: 'colors.bar' } }, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 110, max: 190 } } },
      { id: 'hy-title-latin', type: 'text', content: 'WHEN THE NIGHT ENDS', fontFamily: { $t: 'fonts.latin' }, fontSize: 32, letterSpacing: 14, color: { $t: 'colors.accent' }, textAlign: 'center', x: 460, y: 922, width: 1000, height: 42, zIndex: 6, editable: { content: true } },
      { id: 'hy-credits', type: 'text', content: '导演 陈屿 · 主演 周砚 苏禾 林岸 · 原创配乐 林岫', fontFamily: { $t: 'fonts.meta' }, fontSize: 28, letterSpacing: 3, color: { $t: 'colors.muted' }, textAlign: 'center', x: 360, y: 1010, width: 1200, height: 40, zIndex: 9, editable: { content: true } },
      { id: 'hy-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(360, 19, 0.5)}")`, opacity: 0.07, mixBlendMode: 'overlay', zIndex: 30 }
    ]
  }
]
