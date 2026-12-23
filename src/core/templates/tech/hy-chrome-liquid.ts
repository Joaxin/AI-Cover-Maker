// src/core/templates/tech/hy-chrome-liquid.ts
// HY 署名批 → 科技风（tech）｜ 液态铬滴（1080×1080 方形）
// 原 8 元素金属字重做：铬滴落入金属池，皇冠水花 + 涟漪 + 拉丝背板。
import type { Template } from '@/types/types'
import { SANS, HEI, IMPACT, grain, fontTok } from '../_fx/trend'
import { chromeDropArt } from '../_fx/artA'

export const hyChromeLiquidTemplates: Template[] = [
  {
    id: 'hy-chrome-liquid', name: '液态铬 · 金属滴', version: '2.0.0', category: 'tech',
    tags: ['hy', 'liquid chrome', 'metallic', 'droplet', 'tech', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230B0D10"/><path d="M62 18 C66 34 76 42 76 54 a14 13 0 1 1 -28 0 C48 42 58 34 62 18 Z" fill="%23D7DEE6"/><ellipse cx="62" cy="86" rx="36" ry="9" fill="none" stroke="%238FA8C8" stroke-width="2"/><rect x="8" y="12" width="36" height="7" fill="%23E8ECF2"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底', default: '#0B0D10', options: ['#0B0D10', '#0E1116', '#0A0F16', '#101216'] },
        metal: { label: '金属字', default: '#E8ECF2', options: ['#E8ECF2', '#EDF1F5', '#DDE6EF', '#E4E7EB'] },
        beam: { label: '冷光', default: '#8FA8C8', options: ['#8FA8C8', '#9DB4CC', '#7E9BB8', '#A8B6C4'] },
        glow: { label: '字影', default: 'rgba(143,168,200,0.45)', options: ['rgba(143,168,200,0.45)', 'rgba(157,180,204,0.45)', 'rgba(126,155,184,0.45)', 'rgba(168,182,196,0.45)'] },
        sub: { label: '副文', default: 'rgba(232,236,242,0.78)', options: ['rgba(232,236,242,0.78)', 'rgba(237,241,245,0.78)', 'rgba(221,230,239,0.78)', 'rgba(228,231,235,0.78)'] }
      },
      fonts: { latin: fontTok('大字', IMPACT, [IMPACT, SANS]), cjk: fontTok('中文', HEI, [HEI]) }
    },
    presets: [
      { name: '镜面银', colors: { bg: '#0B0D10', metal: '#E8ECF2', beam: '#8FA8C8', glow: 'rgba(143,168,200,0.45)', sub: 'rgba(232,236,242,0.78)' } },
      { name: '雾银', colors: { bg: '#0E1116', metal: '#EDF1F5', beam: '#9DB4CC', glow: 'rgba(157,180,204,0.45)', sub: 'rgba(237,241,245,0.78)' } },
      { name: '钛银', colors: { bg: '#0A0F16', metal: '#DDE6EF', beam: '#7E9BB8', glow: 'rgba(126,155,184,0.45)', sub: 'rgba(221,230,239,0.78)' } },
      { name: '石墨银', colors: { bg: '#101216', metal: '#E4E7EB', beam: '#A8B6C4', glow: 'rgba(168,182,196,0.45)', sub: 'rgba(228,231,235,0.78)' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cl-art', type: 'image', src: chromeDropArt('#8FA8C8'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'cl-tag', type: 'text', content: 'LIQUID CHROME / 2026', fontFamily: { $t: 'fonts.latin' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.beam' }, letterSpacing: 5, x: 60, y: 66, width: 700, height: 36, zIndex: 5, editable: { content: true } },
      { id: 'cl-title', type: 'text', content: 'CHROME', fontFamily: { $t: 'fonts.latin' }, fontSize: 168, fontWeight: '900', color: { $t: 'colors.metal' }, letterSpacing: -2, x: 56, y: 116, width: 720, height: 210, zIndex: 5, shadow: { offsetX: 0, offsetY: 0, blur: 44, color: { $t: 'colors.glow' } }, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 130, max: 190 } } },
      { id: 'cl-cn', type: 'text', content: '一滴金属，落进自己的池子', fontFamily: { $t: 'fonts.cjk' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.sub' }, letterSpacing: 3, x: 60, y: 356, width: 640, height: 50, zIndex: 5, animation: { name: 'fadeIn', duration: 700, delay: 300 }, editable: { content: true } },
      { id: 'cl-note', type: 'text', content: 'HY · 出图质感', fontFamily: { $t: 'fonts.latin' }, fontSize: 24, color: { $t: 'colors.beam' }, letterSpacing: 3, textAlign: 'right', x: 680, y: 996, width: 340, height: 36, zIndex: 5 },
      { id: 'cl-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1080, background: `url("${grain(280, 9, 0.6)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
