// src/core/templates/cute/trend-bubbly-candy.ts
// 当红趋势批 → 归入「可爱风」（cute） ｜ 泡泡糖机器（4:5）
// 原粉紫错位影扁平字重做：玻璃球仓糖豆机，标题退到上方干净区。
import type { Template } from '@/types/types'
import { SANS, HEI, KUAILE, MONO, grain, fontTok } from '../_fx/trend'
import { gumballArt } from '../_fx/artJ'

export const trendBubblyCandyTemplates: Template[] = [
  {
    id: 'trend-bubbly-candy', name: '泡泡糖机器', version: '2.0.0', category: 'cute',
    tags: ['trend', 'bubbly', 'gumball', 'candy', 'playful', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%23FFF0F5"/><circle cx="54" cy="66" r="34" fill="%23FFFFFF" stroke="%233B1E4E" stroke-width="3"/><circle cx="42" cy="76" r="9" fill="%23F472B6"/><circle cx="62" cy="82" r="9" fill="%234FB8C9"/><circle cx="54" cy="58" r="9" fill="%23FFB84D"/><path d="M38 106 L70 106 L76 130 L32 130 Z" fill="%23F472B6" stroke="%233B1E4E" stroke-width="3"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#FFF0F5', options: ['#FFF0F5', '#FFF3E8', '#FDECEF', '#FFF8E6'] },
        ink: { label: '文字', default: '#3B1E4E', options: ['#3B1E4E', '#46264A', '#38203E', '#4A2A3A'] },
        candy: { label: '糖果粉', default: '#F472B6', options: ['#F472B6', '#F27D9B', '#EC5F92', '#F58A7A'] },
        pop: { label: '点缀', default: '#E56B8C', options: ['#E56B8C', '#E87A5E', '#DE5F7E', '#E88A4E'] }
      },
      fonts: { latin: fontTok('泡泡体', KUAILE, [KUAILE, SANS]), cjk: fontTok('中文体', HEI, [HEI, MONO]) }
    },
    presets: [
      { name: '草莓奶昔', colors: { bg: '#FFF0F5', ink: '#3B1E4E', candy: '#F472B6', pop: '#E56B8C' } },
      { name: '蜜桃汽水', colors: { bg: '#FFF3E8', ink: '#46264A', candy: '#F27D9B', pop: '#E87A5E' } },
      { name: '樱桃奶盖', colors: { bg: '#FDECEF', ink: '#38203E', candy: '#EC5F92', pop: '#DE5F7E' } },
      { name: '玫瑰苏打', colors: { bg: '#FFF8E6', ink: '#4A2A3A', candy: '#F58A7A', pop: '#E88A4E' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'bc-art', type: 'image', src: gumballArt('#F472B6', '#3B1E4E'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'bc-kicker', type: 'text', content: 'SWEET TALK · 今日糖分超标', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, fontWeight: '900', color: { $t: 'colors.pop' }, letterSpacing: 4, textAlign: 'center', x: 90, y: 84, width: 900, height: 44, zIndex: 6, animation: { name: 'slideUpFade', duration: 600 }, editable: { content: true } },
      { id: 'bc-cn', type: 'text', content: '甜到冒泡', fontFamily: { $t: 'fonts.latin' }, fontSize: 148, fontWeight: '900', color: { $t: 'colors.candy' }, letterSpacing: 10, textAlign: 'center', x: 90, y: 140, width: 900, height: 180, zIndex: 6, shadow: { offsetX: 0, offsetY: 7, blur: 0, color: { $t: 'colors.ink' } }, animation: { name: 'zoomIn', duration: 620 }, editable: { content: true, fontSize: { type: 'range', min: 110, max: 170 } } },
      { id: 'bc-note', type: 'text', content: '投一枚硬币，快乐自己滚出来。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.82, letterSpacing: 2, textAlign: 'center', x: 140, y: 344, width: 800, height: 54, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 300 }, editable: { content: true } },
      { id: 'bc-foot', type: 'text', content: 'SUGAR LEVEL 100% · 2026', fontFamily: { $t: 'fonts.cjk' }, fontSize: 23, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.55, letterSpacing: 6, x: 72, y: 1246, width: 460, height: 34, zIndex: 6 },
      { id: 'bc-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(300, 21, 0.5)}")`, opacity: 0.04, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
