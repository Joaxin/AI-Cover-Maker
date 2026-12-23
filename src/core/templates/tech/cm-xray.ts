// src/core/templates/tech/cm-xray.ts
// CM 系列 · X 光通透（科技 / 透视封面）：安检机传送带上的行李箱 X 光显形，
// 箱内笔记本/相机/保温杯/鞋/线缆逐件透视。隐性 CM 标记。
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { xrayScannerArt } from '../_fx/artP1'

export const cmXrayTemplates: Template[] = [
  {
    id: 'cm-xray', name: 'X光通透', version: '2.0.0', category: 'tech',
    tags: ['cm', 'xray', 'suitcase', 'scanner', 'tech', 'cover'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56" viewBox="0 0 100 56"><rect width="100" height="56" fill="%2304121A"/><rect x="56" y="10" width="34" height="34" rx="5" fill="none" stroke="%23CFFAFE" stroke-width="2"/><circle cx="80" cy="24" r="6" fill="none" stroke="%2322D3EE" stroke-width="2"/><rect x="60" y="16" width="12" height="9" fill="none" stroke="%2322D3EE" stroke-width="1.6"/><line x1="50" y1="47" x2="96" y2="47" stroke="%2322D3EE" stroke-width="2"/><rect x="6" y="16" width="34" height="6" fill="%23CFFAFE"/><rect x="6" y="26" width="26" height="6" fill="%23CFFAFE" opacity="0.7"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#04121A', options: ['#04121A', '#06141F', '#04161A', '#071A20'] },
        ink: { label: '文字', default: '#CFFAFE', options: ['#CFFAFE', '#E0F7FF', '#CFFAF0', '#DFF6F2'] },
        accent: { label: '强调', default: '#22D3EE', options: ['#22D3EE', '#06B6D4', '#2DD4BF', '#38BDF8'] },
        c1: { label: '辅助1', default: '#38BDF8', options: ['#38BDF8', '#0EA5E9', '#2DD4BF', '#22D3EE'] },
        c2: { label: '辅助2', default: '#7DD3FC', options: ['#7DD3FC', '#A5F3FC', '#99F6E4', '#BAE6FD'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '深海透视', colors: { bg: '#04121A', ink: '#CFFAFE', accent: '#22D3EE', c1: '#38BDF8', c2: '#7DD3FC' } },
      { name: '极地冷光', colors: { bg: '#06141F', ink: '#E0F7FF', accent: '#06B6D4', c1: '#0EA5E9', c2: '#A5F3FC' } },
      { name: '湖青显影', colors: { bg: '#04161A', ink: '#CFFAF0', accent: '#2DD4BF', c1: '#2DD4BF', c2: '#99F6E4' } },
      { name: '墨青扫描', colors: { bg: '#071A20', ink: '#DFF6F2', accent: '#38BDF8', c1: '#22D3EE', c2: '#BAE6FD' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cm-xr-art', type: 'image', src: xrayScannerArt('#22D3EE', '#CFFAFE'), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'cm-xr-kicker', type: 'text', content: 'X-RAY · 行李透视', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 120, y: 180, width: 800, height: 40, zIndex: 5, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'cm-xr-title', type: 'text', content: 'See\nthrough.', fontFamily: { $t: 'fonts.display' }, fontSize: 150, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.05, letterSpacing: -3, x: 120, y: 300, width: 860, height: 360, zIndex: 6, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 120, max: 180 } } },
      { id: 'cm-xr-sub', type: 'text', content: '箱子没打开，里面已经全招了。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, color: { $t: 'colors.ink' }, opacity: 0.85, x: 120, y: 700, width: 860, height: 60, zIndex: 6, animation: { name: 'rise', duration: 900, delay: 200 }, editable: { content: true } },
      { id: 'cm-xr-cta', type: 'shape', shapeKind: 'rect', x: 120, y: 820, width: 320, height: 84, fill: { $t: 'colors.ink' }, borderRadius: 42, zIndex: 6, animation: { name: 'fadeInUp', duration: 800, delay: 320 } },
      { id: 'cm-xr-cta-t', type: 'text', content: '过安检', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, fontWeight: '700', color: { $t: 'colors.bg' }, textAlign: 'center', lineHeight: 2.8, x: 120, y: 820, width: 320, height: 84, zIndex: 7, editable: { content: true } },
      { id: 'cm-xr-watermark', type: 'text', content: 'CM · SCAN MODE', fontFamily: { $t: 'fonts.display' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.35, letterSpacing: 4, x: 120, y: 1000, width: 600, height: 30, zIndex: 8 },
      { id: 'cm-xr-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.05, mixBlendMode: 'screen', zIndex: 9 }
    ]
  }
]
