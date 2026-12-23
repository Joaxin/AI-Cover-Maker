// muse-bili.ts —— 十年靴子（16:9 B站/YouTube）
// 设计主张：右半幅一双 SVG 手绘登山靴——皮面分片、交叉鞋带、磨损补丁、
// 锯齿鞋底与虚线路线（见 _fx/museArt）；左三行巨字只讲一个反差。
import type { Template } from '@/types/types'
import { DISPLAY, HEI, fontTok } from '../_fx/common'
import { bootArt } from '../_fx/museArt'

export const museBiliTemplates: Template[] = [
  {
    id: 'muse-bili-boots', name: '十年靴子', version: '2.0.0', category: 'video',
    tags: ['muse', 'video', 'bilibili', 'youtube', 'svg', '16:9', 'bold'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%23171310"/><path d="M126 14 L140 12 L144 58 L96 62 C88 60 86 52 94 48 C108 42 120 32 126 14 Z" fill="%237A4E2C"/><rect x="94" y="60" width="52" height="8" fill="%232E1C0E"/><text x="10" y="34" font-family="Arial" font-size="17" font-weight="900" fill="%23F5EFE4">十年</text><text x="10" y="56" font-family="Arial" font-size="17" font-weight="900" fill="%23F2C230">还没坏</text><rect x="0" y="82" width="160" height="8" fill="%23F2C230"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#171310', options: ['#171310', '#101418', '#1E1710', '#201812'] },
        ink: { label: '标题', default: '#F5EFE4', options: ['#F5EFE4', '#FFFFFF', '#F7EBD8', '#F3EDE2'] },
        accent: { label: '强调', default: '#F2C230', options: ['#F2C230', '#FF6B35', '#E8B33D', '#F2C230'] }
      },
      fonts: { heading: fontTok('标题', DISPLAY, [DISPLAY, HEI]), body: fontTok('副题', HEI, [HEI, DISPLAY]) }
    },
    presets: [
      { name: '深棕黄', colors: { bg: '#171310', ink: '#F5EFE4', accent: '#F2C230' } },
      { name: '冷黑橙', colors: { bg: '#101418', ink: '#FFFFFF', accent: '#FF6B35' } },
      { name: '咖啡金', colors: { bg: '#1E1710', ink: '#F7EBD8', accent: '#E8B33D' } },
      { name: '暖黑黄', colors: { bg: '#201812', ink: '#F3EDE2', accent: '#F2C230' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'mb-art', type: 'image', src: bootArt('#F2C230'), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'mb-badge', type: 'shape', shapeKind: 'rect', x: 96, y: 92, width: 196, height: 62, borderRadius: 8, fill: { $t: 'colors.accent' }, zIndex: 4 },
      { id: 'mb-badge-text', type: 'text', content: '实测记录', fontFamily: { $t: 'fonts.body' }, fontSize: 34, fontWeight: '900', letterSpacing: 4, textAlign: 'center', color: { $t: 'colors.bg' }, x: 96, y: 103, width: 196, height: 48, zIndex: 5, editable: { content: true } },
      { id: 'mb-title-1', type: 'text', content: '一双靴子', fontFamily: { $t: 'fonts.heading' }, fontSize: 190, fontWeight: '900', letterSpacing: -2, color: { $t: 'colors.ink' }, x: 96, y: 216, width: 1020, height: 230, zIndex: 4, animation: { name: 'slideInLeft', duration: 700 }, editable: { content: true } },
      { id: 'mb-title-2', type: 'text', content: '穿了十年', fontFamily: { $t: 'fonts.heading' }, fontSize: 190, fontWeight: '900', letterSpacing: -2, color: { $t: 'colors.ink' }, x: 96, y: 440, width: 1020, height: 230, zIndex: 4, animation: { name: 'slideInLeft', duration: 700, delay: 120 }, editable: { content: true } },
      { id: 'mb-title-3', type: 'text', content: '还没坏', fontFamily: { $t: 'fonts.heading' }, fontSize: 190, fontWeight: '900', letterSpacing: -2, color: { $t: 'colors.accent' }, x: 96, y: 664, width: 820, height: 230, zIndex: 4, animation: { name: 'slideInLeft', duration: 700, delay: 240 }, editable: { content: true } },
      { id: 'mb-sub', type: 'text', content: '皮具修复师的保养清单 · 一年只做四件事', fontFamily: { $t: 'fonts.body' }, fontSize: 40, fontWeight: '700', letterSpacing: 2, color: { $t: 'colors.ink' }, opacity: 0.82, x: 96, y: 930, width: 1020, height: 56, zIndex: 4, editable: { content: true } },
      { id: 'mb-bar', type: 'shape', shapeKind: 'rect', x: 0, y: 1036, width: 1920, height: 44, fill: { $t: 'colors.accent' }, zIndex: 6 }
    ]
  }
]
