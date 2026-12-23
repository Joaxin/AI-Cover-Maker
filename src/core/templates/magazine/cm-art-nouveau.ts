// src/core/templates/magazine/cm-art-nouveau.ts
// CM 系列 · 新艺术浪潮（杂志 / 装饰封面）｜ 隐性 CM 标记
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { nouveauArt } from '../_fx/artD'

export const cmArtNouveauTemplates: Template[] = [
  {
    id: 'cm-art-nouveau', name: '新艺术浪潮', version: '2.0.0', category: 'magazine',
    tags: ['cm', 'artnouveau', 'organic', 'gold', 'magazine', 'cover'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%23F3ECE0"/><path d="M40 54 A30 40 0 0 1 100 54 Z" fill="%23C9A227" opacity="0.7"/><circle cx="50" cy="22" r="10" fill="none" stroke="%238C6A4A" stroke-width="1.4"/><rect x="8" y="46" width="40" height="3" fill="%233A2E22"/><rect x="8" y="51" width="24" height="3" fill="%233A2E22" opacity="0.5"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#F3ECE0', options: ['#F3ECE0', '#EFE6D5', '#EDE8D8', '#F6EEDC'] },
        ink: { label: '文字', default: '#3A2E22', options: ['#3A2E22', '#2B231A', '#3E3626', '#43301E'] },
        accent: { label: '强调', default: '#C9A227', options: ['#C9A227', '#B8860B', '#D4AF37', '#C8A04B'] },
        c1: { label: '辅助1', default: '#8C6A4A', options: ['#8C6A4A', '#7A5C3E', '#9C7A52', '#6F5638'] },
        c2: { label: '辅助2', default: '#B5654A', options: ['#B5654A', '#A0522D', '#C06B4F', '#D08A6A'] }
      },
      fonts: { display: fontTok('英文标题', SERIF, [SERIF, SANS]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '金棕典雅', colors: { bg: '#F3ECE0', ink: '#3A2E22', accent: '#C9A227', c1: '#8C6A4A', c2: '#B5654A' } },
      { name: '米色古雅', colors: { bg: '#EFE6D5', ink: '#2B231A', accent: '#B8860B', c1: '#7A5C3E', c2: '#A0522D' } },
      { name: '鼠尾草纸', colors: { bg: '#EDE8D8', ink: '#3E3626', accent: '#B8860B', c1: '#7A8461', c2: '#B5654A' } },
      { name: '鸢尾米白', colors: { bg: '#F6EEDC', ink: '#43301E', accent: '#C9A227', c1: '#8C6A4A', c2: '#A0522D' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 新艺术人物主体：侧脸、发浪、鸢尾与马赛克拱（SVG 手绘，见 _fx/artD）
      { id: 'cm-an-art', type: 'image', src: nouveauArt(), objectFit: 'fill', x: 1030, y: 60, width: 840, height: 960, zIndex: 2, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'cm-an-art-frame', type: 'shape', shapeKind: 'rect', x: 1030, y: 60, width: 840, height: 960, border: { width: 3, color: { $t: 'colors.c1' } }, zIndex: 3 },
      // 竖向金线
      { id: 'cm-an-rule', type: 'shape', shapeKind: 'line', x: 960, y: 120, width: 2, height: 840, fill: { $t: 'colors.accent' }, opacity: 0.55, zIndex: 3 },
      // 文字层
      { id: 'cm-an-kicker', type: 'text', content: 'ART NOUVEAU · 新艺术浪潮', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.7, letterSpacing: 6, x: 120, y: 180, width: 800, height: 40, zIndex: 6, animation: { name: 'fadeIn', duration: 600 } },
      { id: 'cm-an-title', type: 'text', content: 'Organic\nlines.', fontFamily: { $t: 'fonts.display' }, fontSize: 150, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.05, letterSpacing: -2, x: 120, y: 300, width: 820, height: 360, zIndex: 7, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 120, max: 180 } } },
      { id: 'cm-an-sub', type: 'text', content: '让曲线重新生长。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, color: { $t: 'colors.ink' }, opacity: 0.82, x: 120, y: 720, width: 800, height: 60, zIndex: 7, animation: { name: 'rise', duration: 900, delay: 200 }, editable: { content: true } },
      { id: 'cm-an-note', type: 'text', content: '发浪、鸢尾与马赛克拱\n一百年前的海报语法', fontFamily: { $t: 'fonts.cjk' }, fontSize: 27, color: { $t: 'colors.ink' }, opacity: 0.62, lineHeight: 1.6, x: 120, y: 796, width: 640, height: 92, zIndex: 7, editable: { content: true } },
      { id: 'cm-an-badge', type: 'text', content: '装饰艺术专号', fontFamily: { $t: 'fonts.cjk' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.c2' }, letterSpacing: 4, x: 120, y: 118, width: 400, height: 36, zIndex: 6, animation: { name: 'fadeIn', duration: 600, delay: 120 } },
      { id: 'cm-an-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 10 }
    ]
  }
]
