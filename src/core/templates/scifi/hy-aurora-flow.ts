// src/core/templates/scifi/hy-aurora-flow.ts
// HY 系列 · 极光帘幕（9:16）｜ 垂帘极光 + 雪山松林 + 冰湖倒影 + 木屋暖窗
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grain, fontTok } from '../_fx/trend'
import { auroraArt } from '../_fx/artJ'

export const hyAuroraFlowTemplates: Template[] = [
  {
    id: 'hy-aurora-flow', name: '极光帘幕', version: '2.0.0', category: 'scifi',
    tags: ['hy', 'aurora', 'curtain', 'snow', 'dark', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%23071224"/><path d="M0 34 Q30 18 55 36 T100 30 L100 66 Q60 54 30 70 T0 62 Z" fill="%232DD4BF" opacity="0.7"/><path d="M0 118 L26 92 L48 112 L70 90 L100 114 L100 178 L0 178 Z" fill="%23C9DCEA"/><rect x="14" y="132" width="20" height="16" fill="%234A3226"/><rect x="19" y="137" width="6" height="6" fill="%23FFC46B"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#071224', options: ['#071224', '#081A26', '#061420', '#0A1C22'] },
        ink: { label: '文字', default: '#EAF2FF', options: ['#EAF2FF', '#E6FBF4', '#EAF6F2', '#E2F2EC'] },
        aurora1: { label: '极光1', default: '#2DD4BF', options: ['#2DD4BF', '#34D399', '#2EC4A6', '#3ED6B8'] },
        aurora2: { label: '极光2', default: '#3EC6B8', options: ['#3EC6B8', '#2FB8A8', '#46CDB4', '#38BFAE'] },
        aurora3: { label: '极光3', default: '#7FE7C4', options: ['#7FE7C4', '#8FE9C8', '#74DFB8', '#86E4BE'] }
      },
      fonts: { display: fontTok('英文', SANS, [SANS, MONO]), cjk: fontTok('中文', HEI, [HEI, SANS]), mono: fontTok('等宽', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '青绿极夜', colors: { bg: '#071224', ink: '#EAF2FF', aurora1: '#2DD4BF', aurora2: '#3EC6B8', aurora3: '#7FE7C4' } },
      { name: '翠湖夜', colors: { bg: '#081A26', ink: '#E6FBF4', aurora1: '#34D399', aurora2: '#2FB8A8', aurora3: '#8FE9C8' } },
      { name: '冰原青', colors: { bg: '#061420', ink: '#EAF6F2', aurora1: '#2EC4A6', aurora2: '#46CDB4', aurora3: '#74DFB8' } },
      { name: '松林夜', colors: { bg: '#0A1C22', ink: '#E2F2EC', aurora1: '#3ED6B8', aurora2: '#38BFAE', aurora3: '#86E4BE' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'af-art', type: 'image', src: auroraArt('#2DD4BF', '#EAF2FF'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'af-kicker', type: 'text', content: 'AURORA / NORTH 68°', fontFamily: { $t: 'fonts.mono' }, fontSize: 28, fontWeight: '600', color: { $t: 'colors.ink' }, opacity: 0.88, letterSpacing: 6, x: 90, y: 110, width: 700, height: 40, zIndex: 6, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'af-title', type: 'text', content: '极光之下', fontFamily: { $t: 'fonts.cjk' }, fontSize: 138, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 10, x: 86, y: 168, width: 760, height: 190, zIndex: 6, shadow: { offsetX: 0, offsetY: 4, blur: 26, color: 'rgba(7,18,36,0.65)' }, animation: { name: 'fadeInUp', duration: 880, delay: 160 }, editable: { content: true, fontSize: { type: 'range', min: 104, max: 156 } } },
      { id: 'af-bar', type: 'shape', shapeKind: 'rect', x: 90, y: 1668, width: 560, height: 148, fill: '#071224', opacity: 0.62, borderRadius: 24, zIndex: 4 },
      { id: 'af-bt1', type: 'text', content: '极夜 64 天', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, fontWeight: '700', color: { $t: 'colors.ink' }, x: 132, y: 1696, width: 480, height: 50, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 400 }, editable: { content: true } },
      { id: 'af-bt2', type: 'text', content: '光，是这里唯一的时钟。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 29, color: { $t: 'colors.ink' }, opacity: 0.78, x: 132, y: 1756, width: 480, height: 42, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 460 }, editable: { content: true } },
      { id: 'af-foot', type: 'text', content: 'STUDIO HY · AURORA', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.75, letterSpacing: 3, textAlign: 'right', x: 600, y: 1840, width: 390, height: 32, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 520 }, editable: { content: true } },
      { id: 'af-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grain(320, 9, 0.5)}")`, opacity: 0.04, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
