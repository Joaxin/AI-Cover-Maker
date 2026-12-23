// src/core/templates/cyberpunk/hy-neon-night.ts
// HY 系列 · 霓虹夜城（9:16）｜雨后巷口：竖排招牌、湿地反光、撑伞的人
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { neonAlleyArt } from '../_fx/artG'

export const hyNeonNightTemplates: Template[] = [
  {
    id: 'hy-neon-night', name: '霓虹夜城', version: '2.0.0', category: 'cyberpunk',
    tags: ['hy', 'neon', 'night', 'city', 'alley', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%230A0E1A"/><polygon points="0,10 40,30 40,130 0,150" fill="%2311162B"/><polygon points="100,10 60,30 60,130 100,150" fill="%2310142A"/><rect x="28" y="44" width="10" height="44" fill="none" stroke="%23FF2D9B" stroke-width="2.4"/><rect x="62" y="52" width="10" height="38" fill="none" stroke="%2322D3EE" stroke-width="2.4"/><path d="M34 124Q50 108 66 124Q50 117 34 124Z" fill="%238A1E5C"/><path d="M38 140v24M62 140v24" stroke="%23FF2D9B" stroke-width="2.4" opacity="0.7"/><rect x="10" y="160" width="56" height="7" rx="3.5" fill="%23EAF6FF"/></svg>',
    tokens: {
      colors: {
        bg: { label: '夜底', default: '#0A0E1A', options: ['#0A0E1A', '#0B1020', '#120A18', '#0A1410'] },
        ink: { label: '字', default: '#EAF6FF', options: ['#EAF6FF', '#F0F6FF', '#F2EAFE', '#E6FBF4'] },
        neonA: { label: '霓虹A', default: '#FF2D9B', options: ['#FF2D9B', '#F43F5E', '#FB7185', '#EC4899'] },
        neonB: { label: '霓虹B', default: '#22D3EE', options: ['#22D3EE', '#38BDF8', '#2DD4BF', '#0EA5E9'] },
        glow: { label: '招牌光', default: '#FF2D9B', options: ['#FF2D9B', '#F43F5E', '#EC4899', '#22D3EE'] }
      },
      fonts: { display: fontTok('英文', SANS, [SANS, MONO]), cjk: fontTok('中文', HEI, [HEI, SANS]), mono: fontTok('等宽', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '桃红冰蓝', colors: { bg: '#0A0E1A', ink: '#EAF6FF', neonA: '#FF2D9B', neonB: '#22D3EE', glow: '#FF2D9B' } },
      { name: '玫红天蓝', colors: { bg: '#0B1020', ink: '#F0F6FF', neonA: '#F43F5E', neonB: '#38BDF8', glow: '#F43F5E' } },
      { name: '酒红薄荷', colors: { bg: '#120A18', ink: '#F2EAFE', neonA: '#FB7185', neonB: '#2DD4BF', glow: '#EC4899' } },
      { name: '暗夜青绿', colors: { bg: '#0A1410', ink: '#E6FBF4', neonA: '#EC4899', neonB: '#0EA5E9', glow: '#22D3EE' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'nn-art', type: 'image', src: neonAlleyArt(), x: 0, y: 0, width: 1080, height: 1920, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'nn-meta', type: 'text', content: '雨后 · 23:47', fontFamily: { $t: 'fonts.mono' }, fontSize: 28, color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 4, x: 90, y: 120, width: 600, height: 38, zIndex: 6, animation: { name: 'fadeIn', duration: 700 }, editable: { content: true } },
      { id: 'nn-foot', type: 'text', content: 'STUDIO HY · NEO TOKYO', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.65, letterSpacing: 3, textAlign: 'right', x: 540, y: 126, width: 450, height: 32, zIndex: 6, editable: { content: true } },
      { id: 'nn-title', type: 'text', content: '巷子深处\n还亮着', fontFamily: { $t: 'fonts.cjk' }, fontSize: 118, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.16, x: 86, y: 176, width: 780, height: 284, zIndex: 6, shadow: { offsetX: 0, offsetY: 0, blur: 30, color: 'rgba(255,45,155,0.5)' }, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 140 } } },
      { id: 'nn-bar', type: 'shape', shapeKind: 'rect', x: 90, y: 1740, width: 900, height: 148, fill: { $t: 'colors.bg' }, opacity: 0.72, borderRadius: 24, border: { width: 1, color: { $t: 'colors.neonB' } }, zIndex: 4, animation: { name: 'fadeInUp', duration: 800, delay: 300 } },
      { id: 'nn-bt1', type: 'text', content: '招牌比路灯先醒', fontFamily: { $t: 'fonts.cjk' }, fontSize: 38, fontWeight: '700', color: { $t: 'colors.ink' }, x: 140, y: 1768, width: 800, height: 52, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 400 }, editable: { content: true } },
      { id: 'nn-bt2', type: 'text', content: '伞下的人，鞋尖沾着粉光。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 27, color: { $t: 'colors.ink' }, opacity: 0.78, x: 140, y: 1830, width: 800, height: 42, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 460 }, editable: { content: true } },
      { id: 'nn-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.04, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
