// src/core/templates/retro/hy-pop-dots.ts
// HY 系列 · 半调网点波普（1080×1440）｜ 网点构成汽水瓶明暗，爆炸框与对话泡
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, IMPACT, grainSoft, fontTok } from '../_fx/trend'
import { popSodaArt } from '../_fx/artJ'

export const hyPopDotsTemplates: Template[] = [
  {
    id: 'hy-pop-dots', name: '半调网点波普', version: '2.0.0', category: 'retro',
    tags: ['hy', 'halftone', 'pop', 'soda', 'print', '1080x1440'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="133" viewBox="0 0 100 133"><rect width="100" height="133" fill="%23FDF6E3"/><circle cx="50" cy="68" r="40" fill="%2322D3EE"/><path d="M42 30 L58 30 L58 48 Q58 56 64 62 L64 104 Q64 110 58 110 L42 110 Q36 110 36 104 L36 62 Q42 56 42 48 Z" fill="%23FF2D9B" stroke="%2316161D" stroke-width="3"/><rect x="36" y="78" width="28" height="16" fill="%23FFFFFF"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底', default: '#FDF6E3', options: ['#FDF6E3', '#FBF3DC', '#FDF8EA', '#FAF0D8'] },
        ink: { label: '墨', default: '#16161D', options: ['#16161D', '#1C1C24', '#121218', '#20202A'] },
        pop1: { label: '波普1', default: '#FF2D9B', options: ['#FF2D9B', '#F7258F', '#FF3FA4', '#F21E92'] },
        pop2: { label: '波普2', default: '#22D3EE', options: ['#22D3EE', '#1EC8E4', '#2EDCF2', '#18BDD8'] },
        pop3: { label: '波普3', default: '#FFB800', options: ['#FFB800', '#F5AE00', '#FFC21F', '#EDA600'] },
        dot: { label: '网点', default: '#16161D', options: ['#16161D', '#1C1C24', '#121218', '#20202A'] }
      },
      fonts: { display: fontTok('标题', IMPACT, [IMPACT, SANS]), cjk: fontTok('中文', HEI, [HEI, SANS]), mono: fontTok('等宽', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '桃红湖蓝', colors: { bg: '#FDF6E3', ink: '#16161D', pop1: '#FF2D9B', pop2: '#22D3EE', pop3: '#FFB800', dot: '#16161D' } },
      { name: '奶油印刷', colors: { bg: '#FBF3DC', ink: '#1C1C24', pop1: '#F7258F', pop2: '#1EC8E4', pop3: '#F5AE00', dot: '#1C1C24' } },
      { name: '白卡波普', colors: { bg: '#FDF8EA', ink: '#121218', pop1: '#FF3FA4', pop2: '#2EDCF2', pop3: '#FFC21F', dot: '#121218' } },
      { name: '旧报纸', colors: { bg: '#FAF0D8', ink: '#20202A', pop1: '#F21E92', pop2: '#18BDD8', pop3: '#EDA600', dot: '#20202A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1440, defaultWidth: 1080, defaultHeight: 1440, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'hp-art', type: 'image', src: popSodaArt('#FF2D9B', '#22D3EE', '#FFB800', '#16161D'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1440, zIndex: 1, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'hp-title', type: 'text', content: 'POP!', fontFamily: { $t: 'fonts.display' }, fontSize: 216, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 2, x: 84, y: 64, width: 640, height: 252, zIndex: 6, shadow: { offsetX: 10, offsetY: 10, blur: 0, color: { $t: 'colors.pop1' } }, animation: { name: 'fadeInUp', duration: 820 }, editable: { content: true, fontSize: { type: 'range', min: 160, max: 250 } } },
      { id: 'hp-sub', type: 'text', content: '汽水开瓶，网点起飞', fontFamily: { $t: 'fonts.cjk' }, fontSize: 42, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 3, x: 92, y: 1046, width: 520, height: 60, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 240 }, editable: { content: true } },
      { id: 'hp-ticket', type: 'shape', shapeKind: 'rect', x: 88, y: 1130, width: 470, height: 84, fill: { $t: 'colors.ink' }, zIndex: 5, rotation: -2, animation: { name: 'fadeInUp', duration: 760, delay: 200 } },
      { id: 'hp-ticket-t', type: 'text', content: 'NO.07 / 限量波普印刷', fontFamily: { $t: 'fonts.cjk' }, fontSize: 31, fontWeight: '700', color: { $t: 'colors.bg' }, letterSpacing: 2, x: 122, y: 1154, width: 420, height: 44, zIndex: 6, rotation: -2, animation: { name: 'fadeIn', duration: 700, delay: 280 }, editable: { content: true } },
      { id: 'hp-foot', type: 'text', content: 'HY · POP SERIES', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.7, letterSpacing: 3, x: 92, y: 1252, width: 420, height: 32, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 340 }, editable: { content: true } },
      { id: 'hp-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1440, background: `url("${grainSoft(300, 11, 0.5)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
