// src/core/templates/film/hy-filmstrip-edit.ts —— 胶片编辑排版 Filmstrip Edit（4:5）
// 电影感封面：上下黑边 letterbox + 两侧胶片齿孔 + 中央暗场 + 衬线大标题 + 演职员小字 + 偏色光漏 + 强颗粒。
// HY 标记：id / 导出名 / tags 带 hy，底栏嵌入「HY 影像 / REEL 07」。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SONG, SERIF, grain, fontTok } from '../_fx/trend'
import { svgUri } from '../_fx/common'
import { filmstripArt } from '../_fx/artI'


export const hyFilmstripEditTemplates: Template[] = [
  {
    // 胶片齿孔框内片场：摄影机、导演椅、场记板、雨窗布景
    id: 'hy-filmstrip-edit', name: '胶片编辑排版', version: '2.0.0', category: 'film',
    tags: ['hy', 'film', 'filmstrip', 'cinematic', 'serif', 'editorial', '4:5'],
    thumbnail: svgUri('<rect width="100" height="125" fill="%230E0E12"/><rect x="28" y="34" width="44" height="48" fill="%233D4A57"/><circle cx="62" cy="46" r="6" fill="%23F5EFE1"/><rect x="58" y="72" width="30" height="20" rx="3" fill="%23050508"/><rect x="16" y="80" width="24" height="10" rx="2" fill="%235C2A22"/><rect x="34" y="100" width="32" height="16" rx="2" fill="%23111116" stroke="%23F2F0EA" stroke-width="2"/><rect width="8" height="125" fill="%23050508"/><rect x="92" width="8" height="125" fill="%23050508"/><rect x="30" y="12" width="40" height="11" rx="2" fill="%23F2F0EA"/>', 100, 125),
    tokens: {
      colors: {
        bg: { label: '底色', default: '#0E0E12', options: ['#0E0E12', '#101622', '#120E16', '#0B1410'] },
        ink: { label: '文字', default: '#F2F0EA', options: ['#F2F0EA', '#E6ECF5', '#F2EAF2', '#EAF2EC'] },
        leak: { label: '光漏', default: '#FF6B4A', options: ['#FF6B4A', '#38BDF8', '#C084FC', '#3DD6C0'] },
        frame: { label: '齿孔', default: '#EDEDED', options: ['#EDEDED', '#DCE6F5', '#F2EAF2', '#DCF2EA'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, SONG, HEI]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '暖光漏', colors: { bg: '#0E0E12', ink: '#F2F0EA', leak: '#FF6B4A', frame: '#EDEDED' } },
      { name: '冷蓝漏', colors: { bg: '#101622', ink: '#E6ECF5', leak: '#38BDF8', frame: '#DCE6F5' } },
      { name: '紫调漏', colors: { bg: '#120E16', ink: '#F2EAF2', leak: '#C084FC', frame: '#F2EAF2' } },
      { name: '青绿漏', colors: { bg: '#0B1410', ink: '#EAF2EC', leak: '#3DD6C0', frame: '#DCF2EA' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'fs-art', type: 'image', src: filmstripArt(), x: 0, y: 0, width: 1080, height: 1350, objectFit: 'fill', zIndex: 1, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'fs-kicker', type: 'text', content: '出品方 · 篇章', fontFamily: { $t: 'fonts.mono' }, fontSize: 27, letterSpacing: 8, color: { $t: 'colors.leak' }, textAlign: 'center', x: 240, y: 84, width: 600, height: 38, zIndex: 6, editable: { content: true } },
      { id: 'fs-title', type: 'text', content: '幕间之息', fontFamily: { $t: 'fonts.heading' }, fontSize: 132, fontWeight: '700', letterSpacing: 20, color: { $t: 'colors.ink' }, textAlign: 'center', x: 140, y: 146, width: 800, height: 160, zIndex: 6, shadow: { offsetX: 0, offsetY: 6, blur: 30, color: { $t: 'colors.bg' } }, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 160 } } },
      { id: 'fs-sub', type: 'text', content: '雨夜的长镜头，停在一盏未灭的灯上', fontFamily: { $t: 'fonts.heading' }, fontSize: 33, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.88, textAlign: 'center', x: 140, y: 334, width: 800, height: 46, zIndex: 6, editable: { content: true } },
      { id: 'fs-cast', type: 'text', content: '导演 陈屿 / 摄影 林岫 / 剪辑 沈澈', fontFamily: { $t: 'fonts.mono' }, fontSize: 29, letterSpacing: 3, color: { $t: 'colors.ink' }, textAlign: 'center', x: 140, y: 1208, width: 800, height: 42, zIndex: 6, editable: { content: true } },
      { id: 'fs-foot', type: 'text', content: 'HY 影像 · 片场手记', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, letterSpacing: 6, color: { $t: 'colors.leak' }, textAlign: 'center', x: 240, y: 1270, width: 600, height: 36, zIndex: 6, editable: { content: true } },
      { id: 'fs-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(320, 29, 0.5)}")`, opacity: 0.08, mixBlendMode: 'overlay', zIndex: 30 }
    ]
  }
]
