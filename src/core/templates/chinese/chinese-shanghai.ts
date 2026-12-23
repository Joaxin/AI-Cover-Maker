// src/core/templates/chinese/chinese-shanghai.ts —— 老上海月份牌（旗袍人物与外滩见 _fx/artC）
import { SONG, STSONG, fontTok, SERIF } from '../_fx/common'
import { shanghaiArt } from '../_fx/artC'
import type { Template } from '@/types/types'

export const chineseShanghaiTemplate: Template = {
  id: 'chinese-shanghai-vintage', name: '老上海月份牌', version: '2.0.0', category: 'chinese', tags: ['chinese', 'shanghai', 'art-deco', 'vintage', 'poster'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FDF3DC"/><path d="M18 92 L18 44 A32 32 0 0 1 82 44 L82 92" fill="%23F2E3C2" stroke="%239F1239" stroke-width="2.4"/><circle cx="52" cy="38" r="9" fill="%23F6D2AE"/><path d="M42 48 Q52 42 62 48 L64 84 L40 84 Z" fill="%239F1239"/><text x="14" y="18" font-family="serif" font-size="11" font-weight="700" fill="%239F1239">夜半歌舞厅</text></svg>',
  tokens: {
    colors: {
      bg: { label: '米黄纸', default: '#FDF3DC', options: ['#FDF3DC', '#F9ECD2', '#F5E6C8', '#FBF0D8'] },
      primary: { label: '洋红', default: '#9F1239', options: ['#9F1239', '#881337', '#A63A4A', '#8C1D3A'] },
      accent: { label: '焦糖金', default: '#9C5A14', options: ['#9C5A14', '#B45309', '#8A4F10', '#A86A1E'] }
    },
    fonts: { heading: fontTok('标题字体', SONG, [SONG, STSONG, SERIF]) }
  },
  presets: [
    { name: '象牙洋红', colors: { bg: '#FDF3DC', primary: '#9F1239', accent: '#9C5A14' } },
    { name: '深红月份牌', colors: { bg: '#F9ECD2', primary: '#881337', accent: '#B45309' } },
    { name: '胭脂年代', colors: { bg: '#F5E6C8', primary: '#A63A4A', accent: '#8A4F10' } },
    { name: '琥珀留声', colors: { bg: '#FBF0D8', primary: '#8C1D3A', accent: '#A86A1E' } }
  ],
  canvas: {
    virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000,
    backgroundColor: { $t: 'colors.bg' }
  },
  elements: [
    { id: 'poster', type: 'image', src: shanghaiArt(), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'arc-badge', type: 'shape', shapeKind: 'circle', x: 74, y: 66, width: 96, height: 96, fill: { $t: 'colors.primary' }, zIndex: 5 },
    { id: 'arc-badge-text', type: 'text', content: '上海', fontFamily: { $t: 'fonts.heading' }, fontSize: 40, fontWeight: '900', textAlign: 'center', color: '#FDF3DC', x: 74, y: 92, width: 96, height: 56, zIndex: 6, editable: { content: true } },
    { id: 'title-main', type: 'text', content: '夜 半 歌 舞 厅', fontFamily: { $t: 'fonts.heading' }, fontSize: 88, fontWeight: '900', letterSpacing: 6, textAlign: 'center', color: { $t: 'colors.primary' }, x: 170, y: 56, width: 680, height: 124, zIndex: 5, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true } },
    { id: 'title-en', type: 'text', content: 'PARADANCE BALLROOM · 1930', fontFamily: SERIF, fontSize: 25, letterSpacing: 4, textAlign: 'center', color: { $t: 'colors.accent' }, x: 190, y: 188, width: 640, height: 40, zIndex: 5, editable: { content: true } },
    { id: 'slogan', type: 'text', content: '摩登时代 · 衣香鬓影 · 不夜之城', fontFamily: { $t: 'fonts.heading' }, fontSize: 38, fontWeight: '700', letterSpacing: 6, textAlign: 'center', color: { $t: 'colors.primary' }, x: 140, y: 922, width: 720, height: 58, zIndex: 5, editable: { content: true } }
  ]
}
