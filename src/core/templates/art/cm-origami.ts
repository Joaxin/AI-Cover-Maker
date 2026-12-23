// src/core/templates/art/cm-origami.ts
// CM 系列 · 折纸几何（艺术 / 构成封面）｜ 折纸鹤主体见 _fx/artF.ts origamiArt
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { origamiArt } from '../_fx/artF'

export const cmOrigamiTemplates: Template[] = [
  {
    id: 'cm-origami', name: '折纸几何', version: '1.0.0', category: 'art',
    tags: ['cm', 'origami', 'paper', 'fold', 'art', 'cover'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%23FBF7F0"/><circle cx="72" cy="26" r="20" fill="%23EFDFBE"/><polygon points="52,34 76,10 84,32 66,40" fill="%23FFFFFF" stroke="%23B39468"/><polygon points="84,32 96,20 88,38" fill="%23EAD9B8"/><rect x="8" y="18" width="32" height="5" fill="%232B2620"/><rect x="8" y="28" width="22" height="3" fill="%232B2620" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#FBF7F0', options: ['#FBF7F0', '#F7F0E2', '#F4EFE6', '#FAF3E6'] },
        ink: { label: '文字', default: '#2B2620', options: ['#2B2620', '#33291D', '#1F1B16', '#3A2E22'] },
        accent: { label: '强调', default: '#D9534A', options: ['#D9534A', '#C94A42', '#E0604F', '#D9532E'] },
        c1: { label: '辅助1', default: '#33549E', options: ['#33549E', '#2E4A8C', '#3E5FA8', '#33548C'] },
        c2: { label: '辅助2', default: '#E0A83C', options: ['#E0A83C', '#D9A441', '#E8B33D', '#C98F2A'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '和纸暖调', colors: { bg: '#FBF7F0', ink: '#2B2620', accent: '#D9534A', c1: '#33549E', c2: '#E0A83C' } },
      { name: '米色素朴', colors: { bg: '#F7F0E2', ink: '#33291D', accent: '#C94A42', c1: '#2E4A8C', c2: '#D9A441' } },
      { name: '宣纸晨光', colors: { bg: '#F4EFE6', ink: '#1F1B16', accent: '#E0604F', c1: '#3E5FA8', c2: '#E8B33D' } },
      { name: '杏纸午后', colors: { bg: '#FAF3E6', ink: '#3A2E22', accent: '#D9532E', c1: '#33548C', c2: '#C98F2A' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 折纸鹤主体：大鹤 + 双小鹤 + Miura 折痕和纸 + 铅笔
      { id: 'cm-og-art', type: 'image', src: origamiArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'cm-og-kicker', type: 'text', content: 'ORIGAMI · 折纸构成', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 120, y: 150, width: 900, height: 40, zIndex: 6, animation: { name: 'fadeIn', duration: 600 } },
      { id: 'cm-og-title', type: 'text', content: '一张纸\n折成鹤', fontFamily: { $t: 'fonts.cjk' }, fontSize: 164, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.12, letterSpacing: 6, x: 112, y: 240, width: 860, height: 400, zIndex: 7, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 120, max: 190 } } },
      { id: 'cm-og-rule', type: 'shape', shapeKind: 'rect', x: 124, y: 660, width: 120, height: 5, fill: { $t: 'colors.c2' }, zIndex: 7 },
      { id: 'cm-og-sub', type: 'text', content: '不剪一刀，只靠折痕站立。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 38, color: { $t: 'colors.ink' }, opacity: 0.82, x: 120, y: 700, width: 860, height: 58, zIndex: 7, animation: { name: 'rise', duration: 900, delay: 200 }, editable: { content: true } },
      { id: 'cm-og-foot', type: 'text', content: '谷折 · 山折 · 一张正方形', fontFamily: { $t: 'fonts.cjk' }, fontSize: 26, color: { $t: 'colors.ink' }, opacity: 0.55, letterSpacing: 3, x: 120, y: 792, width: 700, height: 38, zIndex: 7, editable: { content: true } },
      { id: 'cm-og-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 10 }
    ]
  }
]
