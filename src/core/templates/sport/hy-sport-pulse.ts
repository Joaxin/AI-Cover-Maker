// src/core/templates/sport/hy-sport-pulse.ts
// HY 系列 · 动能海报（4:5 竖版）｜ 对标运动品牌主视觉：斜切块面 + 速度线 + 超大字重
import type { Template } from '@/types/types'
import { SANS, HEI, IMPACT, MONO, grainSoft, fontTok } from '../_fx/trend'
import { sportArt } from '../_fx/artK'

export const hySportPulseTemplates: Template[] = [
  {
    id: 'hy-sport-pulse', name: '动能海报', version: '2.0.0', category: 'sport',
    tags: ['hy', 'sport', 'dynamic', 'diagonal', 'impact', '4:5', 'poster'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23101010"/><polygon points="0,40 100,10 100,42 0,72" fill="%23E63946"/><polygon points="0,88 100,58 100,66 0,96" fill="%23F4A261" opacity="0.9"/><rect x="12" y="100" width="52" height="9" fill="%23FFFFFF"/><rect x="12" y="114" width="30" height="5" fill="%23FFFFFF" opacity="0.6"/><rect x="70" y="100" width="20" height="20" fill="%23E63946"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底黑', default: '#101010', options: ['#101010', '#141014', '#1A1A1A', '#0E0E12'] },
        ink: { label: '文字', default: '#FFFFFF', options: ['#FFFFFF', '#F1FAEE', '#EAEAEA', '#FFFFFF'] },
        burst: { label: '爆发色', default: '#E63946', options: ['#E63946', '#FF5A1F', '#D90429', '#E4572E'] },
        flare: { label: '副焰色', default: '#F4A261', options: ['#F4A261', '#FFD166', '#FF7B54', '#F2C230'] },
        muted: { label: '低注目', default: '#6E6E6E', options: ['#6E6E6E', '#5A5A5A', '#8A8A8A', '#B0B0B0'] }
      },
      fonts: { display: fontTok('英文标题', IMPACT, [IMPACT, SANS, MONO]), cjk: fontTok('中文', HEI, [HEI, SANS, MONO]), mono: fontTok('等宽标注', MONO, [MONO, SANS, IMPACT]) }
    },
    presets: [
      { name: '烈焰破风', colors: { bg: '#101010', ink: '#FFFFFF', burst: '#E63946', flare: '#F4A261', muted: '#6E6E6E' } },
      { name: '午夜竞速', colors: { bg: '#141014', ink: '#F1FAEE', burst: '#FF5A1F', flare: '#FFD166', muted: '#5A5A5A' } },
      { name: '极地训练', colors: { bg: '#1A1A1A', ink: '#EAEAEA', burst: '#D90429', flare: '#FF7B54', muted: '#8A8A8A' } },
      { name: '炭黑冲刺', colors: { bg: '#0E0E12', ink: '#FFFFFF', burst: '#E4572E', flare: '#F2C230', muted: '#7A7A7A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'sp-art', type: 'image', src: sportArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'sp-hy', type: 'text', content: 'HY', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.75, letterSpacing: 4, x: 90, y: 44, width: 220, height: 34, zIndex: 10 },
      { id: 'sp-kicker', type: 'text', content: 'TRAINING  /  SS26', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.75, letterSpacing: 4, textAlign: 'right', x: 690, y: 44, width: 300, height: 32, zIndex: 10, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'sp-t1', type: 'text', content: 'NO', fontFamily: { $t: 'fonts.display' }, fontSize: 132, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 4, lineHeight: 1.0, x: 90, y: 872, width: 520, height: 150, zIndex: 10, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 104, max: 160 } } },
      { id: 'sp-t2', type: 'text', content: 'LIMITS', fontFamily: { $t: 'fonts.display' }, fontSize: 168, fontWeight: '700', color: { $t: 'colors.burst' }, letterSpacing: 2, lineHeight: 1.0, x: 86, y: 1016, width: 920, height: 190, zIndex: 10, animation: { name: 'fadeInUp', duration: 800, delay: 120 }, editable: { content: true, fontSize: { type: 'range', min: 130, max: 186 } } },
      { id: 'sp-sub', type: 'text', content: '把每一次呼吸都跑成节拍。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, fontWeight: '700', color: { $t: 'colors.ink' }, x: 90, y: 1224, width: 720, height: 52, zIndex: 10, animation: { name: 'rise', duration: 900, delay: 260 }, editable: { content: true } },
      { id: 'sp-meta', type: 'text', content: '07 / PUSH HARDER', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, fontWeight: '700', color: { $t: 'colors.flare' }, letterSpacing: 3, textAlign: 'right', x: 690, y: 1284, width: 300, height: 32, zIndex: 10, editable: { content: true } },
      { id: 'sp-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(300, 37, 0.5)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 12 }
    ]
  }
]
