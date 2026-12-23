// src/core/templates/tech/hy-glass-aurora.ts
// 棱镜折射（9:16）：暗房桌面静物——白光射入三棱镜，右侧扇出光谱打在白卡上。
// 原「玻璃极光卡」重做，删编造的成功率数字。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SONG, grain, fontTok } from '../_fx/trend'
import { prismDarkroomArt } from '../_fx/artP1'

export const hyGlassAuroraTemplates: Template[] = [
  {
    id: 'hy-glass-aurora', name: '棱镜折射', version: '2.0.0', category: 'tech',
    tags: ['hy', 'prism', 'refraction', 'spectrum', 'still-life', 'dark-mode', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%23070B18"/><path d="M0 86 L34 94 L34 102 L0 100 Z" fill="%23FFF3D0" opacity="0.8"/><path d="M44 66 L64 122 L24 122 Z" fill="%23BFE3DE" opacity="0.55" stroke="%23EAF6F4" stroke-width="2"/><path d="M52 98 L88 88 L88 96 L52 102 Z" fill="%23D9534A" opacity="0.8"/><path d="M52 102 L88 96 L88 104 L52 104 Z" fill="%23FDBA74" opacity="0.8"/><path d="M52 104 L88 104 L88 112 L52 106 Z" fill="%232DD4BF" opacity="0.8"/><rect x="88" y="78" width="10" height="52" fill="%23F4EFE2"/></svg>',
    tokens: {
      colors: {
        bg: { label: '暗房底', default: '#070B18', options: ['#070B18', '#0A1226', '#07150F', '#0C1018'] },
        aurora1: { label: '折射青', default: '#2DD4BF', options: ['#2DD4BF', '#38BDF8', '#34D399', '#5EEAD4'] },
        aurora2: { label: '光束暖', default: '#FDBA74', options: ['#FDBA74', '#FDE68A', '#FCD34D', '#F5B84C'] },
        glass: { label: '棱镜面', default: '#E8F1FF', options: ['#E8F1FF', '#E6F0FF', '#E9FBF2', '#EDF2F4'] },
        edge: { label: '描边', default: 'rgba(232,241,255,0.34)', options: ['rgba(232,241,255,0.34)', 'rgba(230,240,255,0.32)', 'rgba(233,251,242,0.32)', 'rgba(237,242,244,0.34)'] },
        ink: { label: '主字', default: '#F2F7FF', options: ['#F2F7FF', '#F5F9FF', '#F1FBF6', '#F4F6F8'] },
        muted: { label: '次级字', default: '#93A9C8', options: ['#93A9C8', '#9BB0CE', '#93BCA4', '#A3B0BE'] },
        accent: { label: '暖强调', default: '#FDBA74', options: ['#FDBA74', '#FDE68A', '#FCD34D', '#F5B84C'] }
      },
      fonts: { heading: fontTok('中文标题', HEI, [HEI, SONG, SANS]), body: fontTok('中文正文', HEI, [HEI, SONG, SANS]), latin: fontTok('西文', SANS, [SANS, MONO]), num: fontTok('数字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '暗房青暖', colors: { bg: '#070B18', aurora1: '#2DD4BF', aurora2: '#FDBA74', glass: '#E8F1FF', edge: 'rgba(232,241,255,0.34)', ink: '#F2F7FF', muted: '#93A9C8', accent: '#FDBA74' } },
      { name: '深海折射', colors: { bg: '#0A1226', aurora1: '#38BDF8', aurora2: '#FDE68A', glass: '#E6F0FF', edge: 'rgba(230,240,255,0.32)', ink: '#F5F9FF', muted: '#9BB0CE', accent: '#FDE68A' } },
      { name: '苔绿暗房', colors: { bg: '#07150F', aurora1: '#34D399', aurora2: '#FCD34D', glass: '#E9FBF2', edge: 'rgba(233,251,242,0.32)', ink: '#F1FBF6', muted: '#93BCA4', accent: '#FCD34D' } },
      { name: '石墨暗房', colors: { bg: '#0C1018', aurora1: '#5EEAD4', aurora2: '#F5B84C', glass: '#EDF2F4', edge: 'rgba(237,242,244,0.34)', ink: '#F4F6F8', muted: '#A3B0BE', accent: '#F5B84C' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ga-art', type: 'image', src: prismDarkroomArt('#FDBA74', '#2DD4BF'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'ga-eyebrow', type: 'text', content: 'PRISM · 光学静物', fontFamily: { $t: 'fonts.latin' }, fontSize: 30, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.86, letterSpacing: 6, lineHeight: 1.2, x: 100, y: 108, width: 640, height: 44, zIndex: 7, animation: { name: 'fadeIn', duration: 620, delay: 60 }, editable: { content: true } },
      { id: 'ga-badge', type: 'shape', shapeKind: 'circle', x: 856, y: 96, width: 124, height: 124, fill: 'transparent', border: { width: 2, style: 'solid', color: { $t: 'colors.edge' } }, zIndex: 6, animation: { name: 'zoomIn', duration: 640, delay: 160 } },
      { id: 'ga-badge-t', type: 'text', content: '暗房', fontFamily: { $t: 'fonts.latin' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 3, lineHeight: 1.2, textAlign: 'center', x: 856, y: 145, width: 124, height: 30, zIndex: 7, animation: { name: 'fadeIn', duration: 520, delay: 240 }, editable: { content: true } },
      { id: 'ga-kicker', type: 'text', content: 'REFRACTION · 折射实验', fontFamily: { $t: 'fonts.latin' }, fontSize: 29, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, lineHeight: 1.2, x: 100, y: 196, width: 760, height: 44, zIndex: 7, animation: { name: 'fadeInUp', duration: 620, delay: 300 }, editable: { content: true } },
      { id: 'ga-title', type: 'text', content: '白光进来\n颜色出去', fontFamily: { $t: 'fonts.heading' }, fontSize: 116, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 2, lineHeight: 1.16, x: 100, y: 272, width: 820, height: 300, zIndex: 7, animation: { name: 'fadeInUp', duration: 900, delay: 380 }, editable: { content: true, fontSize: { type: 'range', min: 92, max: 128 } } },
      { id: 'ga-body', type: 'text', content: '一块玻璃，什么都没添加，\n只是把光分了个家。', fontFamily: { $t: 'fonts.body' }, fontSize: 38, color: { $t: 'colors.muted' }, letterSpacing: 1, lineHeight: 1.6, x: 100, y: 600, width: 760, height: 140, zIndex: 7, animation: { name: 'fadeInUp', duration: 840, delay: 540 }, editable: { content: true } },
      { id: 'ga-stat-n', type: 'text', content: '一束白光', fontFamily: { $t: 'fonts.heading' }, fontSize: 62, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 4, lineHeight: 1.3, x: 100, y: 1506, width: 620, height: 92, zIndex: 7, animation: { name: 'fadeInUp', duration: 720, delay: 700 }, editable: { content: true } },
      { id: 'ga-stat-l', type: 'text', content: '进来时是白的，出去就有了颜色', fontFamily: { $t: 'fonts.body' }, fontSize: 27, color: { $t: 'colors.muted' }, letterSpacing: 2, lineHeight: 1.4, x: 100, y: 1610, width: 760, height: 42, zIndex: 7, animation: { name: 'fadeIn', duration: 660, delay: 820 }, editable: { content: true } },
      { id: 'ga-cta', type: 'shape', shapeKind: 'rect', x: 100, y: 1696, width: 420, height: 104, fill: { $t: 'colors.ink' }, borderRadius: 52, zIndex: 6, animation: { name: 'fadeInUp', duration: 780, delay: 940 } },
      { id: 'ga-cta-t', type: 'text', content: '看看这块棱镜', fontFamily: { $t: 'fonts.heading' }, fontSize: 32, fontWeight: '700', color: { $t: 'colors.bg' }, letterSpacing: 3, lineHeight: 1.2, textAlign: 'center', x: 100, y: 1730, width: 420, height: 44, zIndex: 7, animation: { name: 'fadeIn', duration: 600, delay: 1040 }, editable: { content: true } },
      { id: 'ga-foot-l', type: 'text', content: 'AI COVER MAKER · PRISM', fontFamily: { $t: 'fonts.latin' }, fontSize: 22, color: { $t: 'colors.muted' }, letterSpacing: 2, lineHeight: 1.2, x: 100, y: 1846, width: 560, height: 30, zIndex: 7 },
      { id: 'ga-foot-r', type: 'text', content: 'HY · 2026', fontFamily: { $t: 'fonts.latin' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.muted' }, letterSpacing: 2, lineHeight: 1.2, textAlign: 'right', x: 620, y: 1846, width: 360, height: 30, zIndex: 7 },
      { id: 'ga-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grain(300, 23, 0.55)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
