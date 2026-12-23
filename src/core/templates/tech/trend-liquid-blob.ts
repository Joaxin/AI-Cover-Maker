// src/core/templates/tech/trend-liquid-blob.ts
// 当红趋势批 → 归入「科技风」（tech）｜ 液态有机形体（9:16）
// 原「一颗 blob 撑 9:16」重做：熔岩灯主体，蜡团在玻璃锥瓶里升降。
import type { Template } from '@/types/types'
import { SANS, HEI, SONG, MONO, grainSoft, SERIF, fontTok } from '../_fx/trend'
import { lavaRoomArt } from '../_fx/artP1'

export const trendLiquidBlobTemplates: Template[] = [
  {
    id: 'trend-liquid-blob', name: '液态有机形体', version: '2.0.0', category: 'tech',
    tags: ['trend', 'organic', 'lava lamp', 'liquid', 'soft', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%23F3EFE9"/><path d="M38 34 L62 34 L74 104 Q50 112 26 104 Z" fill="%2393C5FD" opacity="0.4" stroke="%23B9CBD2" stroke-width="2"/><ellipse cx="44" cy="92" rx="14" ry="10" fill="%2386EFAC"/><ellipse cx="58" cy="68" rx="10" ry="12" fill="%2386EFAC"/><path d="M26 104 L74 104 L82 132 L18 132 Z" fill="%233E4A56"/><rect x="14" y="146" width="56" height="9" fill="%231A1A1A"/><rect x="14" y="160" width="34" height="7" fill="%231A1A1A" opacity="0.5"/></svg>',
    tokens: {
      colors: {
        bg: { label: '墙面底', default: '#F3EFE9', options: ['#F3EFE9', '#EFF5EC', '#EAF2F2', '#F6F1E4'] },
        ink: { label: '文字', default: '#1A1A1A', options: ['#1A1A1A', '#1E2A1E', '#173A3A', '#2A2418'] },
        blob: { label: '蜡团绿', default: '#86EFAC', options: ['#86EFAC', '#7FE0A0', '#6FD8B8', '#9BE88A'] },
        blob2: { label: '液体蓝', default: '#93C5FD', options: ['#93C5FD', '#8FC8E8', '#7FD0D8', '#A8C8F0'] }
      },
      fonts: { latin: fontTok('英文标题', SANS, [SANS, SERIF, MONO]), cjk: fontTok('中文体', HEI, [HEI, SONG, MONO]) }
    },
    presets: [
      { name: '奶油叶绿', colors: { bg: '#F3EFE9', ink: '#1A1A1A', blob: '#86EFAC', blob2: '#93C5FD' } },
      { name: '薄荷墙面', colors: { bg: '#EFF5EC', ink: '#1E2A1E', blob: '#7FE0A0', blob2: '#8FC8E8' } },
      { name: '湖水薄荷', colors: { bg: '#EAF2F2', ink: '#173A3A', blob: '#6FD8B8', blob2: '#7FD0D8' } },
      { name: '暖奶油', colors: { bg: '#F6F1E4', ink: '#2A2418', blob: '#9BE88A', blob2: '#A8C8F0' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'lb-art', type: 'image', src: lavaRoomArt('#86EFAC', '#93C5FD', '#1A1A1A'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'lb-kicker', type: 'text', content: 'LAVA LAMP / 熔岩灯 · 2026', fontFamily: { $t: 'fonts.latin' }, fontSize: 25, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.62, letterSpacing: 6, x: 96, y: 110, width: 900, height: 36, zIndex: 8, animation: { name: 'slideInLeft', duration: 700 }, editable: { content: true } },
      { id: 'lb-h1', type: 'text', content: 'Slow\nHeat', fontFamily: { $t: 'fonts.latin' }, fontSize: 132, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.04, letterSpacing: -4, x: 96, y: 1472, width: 912, height: 300, zIndex: 8, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 104, max: 150 } } },
      { id: 'lb-cn', type: 'text', content: '等它慢慢热起来，\n蜡团自己会找路。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 40, fontWeight: '700', color: { $t: 'colors.ink' }, lineHeight: 1.5, x: 96, y: 1772, width: 620, height: 128, zIndex: 8, animation: { name: 'rise', duration: 900, delay: 220 }, editable: { content: true } },
      { id: 'lb-note', type: 'text', content: 'ORGANIC · LIQUID · SOFT', fontFamily: { $t: 'fonts.latin' }, fontSize: 23, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.55, letterSpacing: 4, textAlign: 'right', x: 520, y: 1848, width: 472, height: 34, zIndex: 9 },
      { id: 'lb-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grainSoft(300, 33, 0.55)}")`, opacity: 0.06, mixBlendMode: 'multiply', zIndex: 10 }
    ]
  }
]
