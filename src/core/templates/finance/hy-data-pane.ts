// src/core/templates/finance/hy-data-pane.ts —— 复盘大屏 Trading Screen（1:1）
// 原「数据玻璃面板」重做：交易所大屏 K 线 + 示例行情走马灯 + 交易员剪影。
// 全部数字删除，屏面与走马灯明示 SAMPLE / 示例行情。HY 标记见脚注。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, grain } from '../_fx/trend'
import { fontTok } from '../_fx/common'
import { tradingScreenArt } from '../_fx/artA'

export const hyDataPaneTemplates: Template[] = [
  {
    id: 'hy-data-pane', name: '复盘大屏', version: '2.0.0', category: 'finance',
    tags: ['hy', 'finance', 'trading screen', 'candlestick', 'review', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230E1320"/><rect x="8" y="30" width="84" height="44" rx="4" fill="%230D1E33" stroke="%235B8DEF"/><g><rect x="16" y="52" width="6" height="14" fill="%232FA36B"/><rect x="28" y="44" width="6" height="16" fill="%23FF4D4F"/><rect x="40" y="48" width="6" height="12" fill="%232FA36B"/><rect x="52" y="38" width="6" height="16" fill="%23FF4D4F"/><rect x="64" y="42" width="6" height="11" fill="%23FF4D4F"/><rect x="76" y="34" width="6" height="14" fill="%23FF4D4F"/></g><rect x="10" y="12" width="42" height="9" fill="%23EAF0FF"/><circle cx="50" cy="90" r="8" fill="%23050B14"/></svg>',
    tokens: {
      colors: {
        bg: { label: '大厅底', default: '#0E1320', options: ['#0E1320', '#0C1A16', '#101826', '#0A1626'] },
        ink: { label: '文字', default: '#EAF0FF', options: ['#EAF0FF', '#E6FBF2', '#E6ECF5', '#EAF2FF'] },
        up: { label: '涨', default: '#FF4D4F', options: ['#FF4D4F', '#FF5C5C', '#FF6B6B', '#F0524F'] },
        accent: { label: '屏光', default: '#5B8DEF', options: ['#5B8DEF', '#3DD6C0', '#38BDF8', '#4A9ED8'] },
        line: { label: '网格线', default: '#5B8DEF', options: ['#5B8DEF', '#3DD6C0', '#38BDF8', '#4A9ED8'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SANS, SERIF]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '深蓝大厅', colors: { bg: '#0E1320', ink: '#EAF0FF', up: '#FF4D4F', accent: '#5B8DEF', line: '#5B8DEF' } },
      { name: '墨青大厅', colors: { bg: '#0C1A16', ink: '#E6FBF2', up: '#FF5C5C', accent: '#3DD6C0', line: '#3DD6C0' } },
      { name: '石墨大厅', colors: { bg: '#101826', ink: '#E6ECF5', up: '#FF6B6B', accent: '#38BDF8', line: '#38BDF8' } },
      { name: '夜蓝大厅', colors: { bg: '#0A1626', ink: '#EAF2FF', up: '#F0524F', accent: '#4A9ED8', line: '#4A9ED8' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'dp-art', type: 'image', src: tradingScreenArt('#FF4D4F', '#5B8DEF'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'dp-kicker', type: 'text', content: 'MARKET REVIEW / 收盘复盘', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 7, x: 96, y: 140, width: 800, height: 34, zIndex: 8, animation: { name: 'slideInLeft', duration: 700 }, editable: { content: true } },
      { id: 'dp-kpi', type: 'text', content: '今日复盘', fontFamily: { $t: 'fonts.heading' }, fontSize: 104, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 6, x: 92, y: 176, width: 620, height: 122, zIndex: 8, animation: { name: 'fadeInUp', duration: 900, delay: 120 }, editable: { content: true, fontSize: { type: 'range', min: 80, max: 118 } } },
      { id: 'dp-delta', type: 'shape', shapeKind: 'rect', x: 756, y: 196, width: 228, height: 68, fill: { $t: 'colors.up' }, borderRadius: 34, zIndex: 7 },
      { id: 'dp-delta-t', type: 'text', content: '示例数据', fontFamily: { $t: 'fonts.mono' }, fontSize: 29, fontWeight: '700', color: '#FFFFFF', textAlign: 'center', lineHeight: 2.35, x: 756, y: 196, width: 228, height: 68, zIndex: 9, editable: { content: true } },
      { id: 'dp-c1', type: 'text', content: '量从哪来', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 3, x: 96, y: 894, width: 280, height: 46, zIndex: 8, editable: { content: true } },
      { id: 'dp-c2', type: 'text', content: '价到哪去', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 3, textAlign: 'center', x: 400, y: 894, width: 280, height: 46, zIndex: 8, editable: { content: true } },
      { id: 'dp-c3', type: 'text', content: 'HY · MARKETS', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, color: { $t: 'colors.ink' }, opacity: 0.6, letterSpacing: 4, textAlign: 'right', x: 704, y: 902, width: 280, height: 36, zIndex: 8 },
      { id: 'dp-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1080, background: `url("${grain(300, 17, 0.55)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
