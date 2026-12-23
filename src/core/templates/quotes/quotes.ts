// src/core/templates/quotes/quotes.ts
import { KAITI, SERIF, fontTok, SONG, SANS } from '../_fx/common'
import { orchardQuoteArt, tideBeachArt } from '../_fx/artD'
import type { Template } from '@/types/types'
export const quotesTemplates: Template[] = [
{
  id: 'quotes-giant-marks', name: '巨幅引号金句', version: '2.0.0', category: 'quotes',
  tags: ['quotes', 'minimal', 'typography', 'thoughts'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23fdfcf7"/><text x="25" y="55" font-size="50" font-family="serif" fill="%23d97706">\u201c</text></svg>',
  tokens: {
    colors: {
      bg: { label: '背景', default: '#FDFCFA', options: ['#FDFCFA', '#F7F6F2', '#FAF5EF', '#FDF6E3'] },
      primary: { label: '主色', default: '#1C1917', options: ['#1C1917', '#292524', '#44403C', '#1E293B'] },
      accent: { label: '引号色', default: '#D97706', options: ['#D97706', '#B45309', '#92400E', '#0D9488', '#3B82F6'] }
    },
    fonts: { heading: fontTok('标题字体', SERIF, [SERIF, SERIF, SONG]) }
  },
  presets: [
    { name: '米白墨字', colors: { bg: '#FDFCFA', primary: '#1C1917', accent: '#D97706' } },
    { name: '素纸黛青', colors: { bg: '#F7F6F2', primary: '#1E293B', accent: '#0D9488' } },
    { name: '暖棕琥珀', colors: { bg: '#FAF5EF', primary: '#292524', accent: '#B45309' } },
    { name: '果园晨光', colors: { bg: '#FDF6E3', primary: '#292524', accent: '#B45309' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'big-quote-mark', type: 'text', content: '\u201c', fontFamily: { $t: 'fonts.heading' }, fontSize: 210, fontWeight: '900', color: { $t: 'colors.accent' }, opacity: 0.4, x: 64, y: 36, width: 220, height: 210, zIndex: 1, animation: { name: 'inkReveal', duration: 1200 } },
    { id: 'quote-body', type: 'text', content: 'Stay hungry,\nStay foolish.', fontFamily: { $t: 'fonts.heading' }, fontSize: 76, fontWeight: '700', color: { $t: 'colors.primary' }, lineHeight: 1.28, x: 120, y: 196, width: 800, height: 210, zIndex: 2, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 48, max: 92 }, position: true } },
    { id: 'rule-line', type: 'shape', shapeKind: 'line', x: 124, y: 420, width: 160, height: 4, fill: { $t: 'colors.accent' }, zIndex: 2, animation: { name: 'slideInLeft', duration: 700, delay: 400 } },
    { id: 'author-name', type: 'text', content: '— STEVE JOBS, 2005', fontFamily: SANS, fontSize: 23, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 3, x: 316, y: 404, width: 560, height: 40, zIndex: 2, editable: { content: true, position: true } },
    // 下半幅主体：苹果树、木梯、背包青年与抛起的学位帽（SVG 手绘，见 _fx/artD）
    { id: 'quote-art', type: 'image', src: orchardQuoteArt(), objectFit: 'fill', x: 0, y: 480, width: 1000, height: 520, zIndex: 1, animation: { name: 'fadeIn', duration: 1000, delay: 200 } }
  ]
},
{
  id: 'quotes-gradient-card', name: '退潮沙滩语录', version: '2.0.0', category: 'quotes',
  tags: ['quotes', 'sea', 'beach', 'shell', 'svg'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs><radialGradient id="qh"><stop offset="0%" stop-color="%23a78bfa" stop-opacity="0.5"/><stop offset="100%" stop-color="%230f172a" stop-opacity="0"/></radialGradient><linearGradient id="gq" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%236366f1"/><stop offset="52%" stop-color="%23a855f7"/><stop offset="100%" stop-color="%23ec4899"/></linearGradient></defs><rect width="100" height="100" fill="%230f172a"/><rect x="2" y="6" width="96" height="88" fill="url(%23qh)"/><rect x="8" y="12" width="84" height="76" rx="4" fill="%230f172a" fill-opacity="0.6"/><rect x="8" y="12" width="84" height="76" rx="4" fill="url(%23gq)" fill-opacity="0.85"/><rect x="11" y="15" width="78" height="70" rx="3" fill="none" stroke="%23ffffff" stroke-opacity="0.3" stroke-width="0.6"/><circle cx="30" cy="30" r="9" fill="%23ddd6fe" fill-opacity="0.25"/><rect x="38" y="37" width="24" height="1.2" fill="%23ddd6fe"/><rect x="26" y="44" width="48" height="2.6" fill="%23ffffff" fill-opacity="0.85"/><rect x="30" y="50" width="40" height="2.6" fill="%23ffffff" fill-opacity="0.55"/><circle cx="41" cy="61" r="1.4" fill="%23ddd6fe"/><rect x="45" y="60" width="14" height="2" fill="%23ffffff" fill-opacity="0.7"/><rect x="45" y="64" width="16" height="1.4" fill="%23ffffff" fill-opacity="0.4"/><rect x="38" y="72" width="24" height="1.2" fill="%23ddd6fe" fill-opacity="0.6"/><rect x="2" y="2" width="3" height="3" fill="%23ddd6fe" fill-opacity="0.5"/><rect x="94" y="3" width="3" height="3" fill="%23ddd6fe" fill-opacity="0.5"/><rect x="3" y="93" width="3" height="3" fill="%23ddd6fe" fill-opacity="0.5"/><rect x="93" y="93" width="3" height="3" fill="%23ddd6fe" fill-opacity="0.5"/><rect x="8" y="91" width="14" height="1.6" fill="%23ddd6fe" fill-opacity="0.45"/><rect x="78" y="91" width="14" height="1.6" fill="%23ddd6fe" fill-opacity="0.45"/></svg>',
  tokens: {
    colors: {
      bg: { label: '背景', default: '#F6E8CE', options: ['#F6E8CE', '#F3E5C0', '#EFE7D8', '#EAD9B8'] },
      primary: { label: '主色', default: '#22303A', options: ['#22303A', '#1C1917', '#2C3E46', '#33302B'] },
      accent: { label: '辅色', default: '#2C5A6B', options: ['#2C5A6B', '#3E7C8C', '#B45309', '#9A3324'] }
    },
    fonts: { heading: fontTok('标题字体', 'Songti SC, SimSun, Didot, "Bodoni MT", Georgia, serif', ['Songti SC, SimSun, Didot, "Bodoni MT", Georgia, serif', KAITI, SERIF]) }
  },
  presets: [
    { name: '退潮晨光', colors: { bg: '#F6E8CE', primary: '#22303A', accent: '#2C5A6B' } },
    { name: '湿沙暖金', colors: { bg: '#F3E5C0', primary: '#33302B', accent: '#B45309' } },
    { name: '海雾米白', colors: { bg: '#EFE7D8', primary: '#2C3E46', accent: '#3E7C8C' } },
    { name: '贝壳粉沙', colors: { bg: '#EAD9B8', primary: '#1C1917', accent: '#9A3324' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    // 全幅主体：海面、退潮水线、湿沙贝壳与脚印（SVG 手绘，见 _fx/artD）
    { id: 'tide-art', type: 'image', src: tideBeachArt(), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'quote-sentence', type: 'text', content: '潮汐把贝壳放回沙滩，\n像大海修改过的\n一句台词。', fontFamily: { $t: 'fonts.heading' }, fontSize: 54, fontWeight: '700', color: { $t: 'colors.primary' }, lineHeight: 1.55, letterSpacing: 2, x: 96, y: 84, width: 720, height: 260, zIndex: 3, animation: { name: 'fadeIn', duration: 1000 }, editable: { content: true, fontSize: { type: 'range', min: 40, max: 62 }, position: true } },
    { id: 'quote-rule', type: 'shape', shapeKind: 'rect', x: 100, y: 356, width: 150, height: 4, fill: { $t: 'colors.accent' }, zIndex: 3 },
    { id: 'sub-motto', type: 'text', content: 'THE SEA NEVER EXPLAINS ITSELF', fontFamily: SANS, fontSize: 20, fontWeight: '600', color: { $t: 'colors.accent' }, letterSpacing: 5, x: 100, y: 380, width: 760, height: 36, zIndex: 3, animation: { name: 'fadeIn', duration: 900, delay: 500 }, editable: { content: true, position: true } },
    { id: 'author-name', type: 'text', content: '海边手记', fontFamily: { $t: 'fonts.heading' }, fontSize: 29, fontWeight: '800', color: { $t: 'colors.primary' }, letterSpacing: 5, x: 96, y: 920, width: 300, height: 44, zIndex: 3, animation: { name: 'fadeInUp', duration: 800, delay: 700 }, editable: { content: true, position: true } },
    { id: 'series-tag', type: 'text', content: '退潮集 · 第 07 张', fontFamily: SANS, fontSize: 19, fontWeight: '600', color: { $t: 'colors.primary' }, opacity: 0.66, letterSpacing: 2, textAlign: 'right', x: 644, y: 930, width: 260, height: 32, zIndex: 3, editable: { content: true } }
  ]
}
]
