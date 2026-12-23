// src/core/templates/simple/simple.ts
// 一摞书与一副眼镜 / 山路口的路牌柱（均为 1:1）。
// 原漂浮白卡与强调条方框撤掉，主体见 _fx/artH。
import { HEI, SONG, MONO, fontTok } from '../_fx/common'
import { booksGlassesArt, signpostArt } from '../_fx/artH'
import type { Template } from '@/types/types'
export const simpleTemplates: Template[] = [
{
  id: 'simple-soft-card', name: '书与眼镜', version: '2.0.0', category: 'simple',
  tags: ['simple', 'books', 'glasses', 'reading', 'svg', '1:1'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23EEF2F6"/><rect x="40" y="78" width="52" height="11" fill="%23334155"/><rect x="44" y="67" width="46" height="11" fill="%23B4552D"/><rect x="47" y="56" width="42" height="11" fill="%234338CA"/><circle cx="58" cy="50" r="8" fill="none" stroke="%231E293B" stroke-width="2.5"/><circle cx="78" cy="50" r="8" fill="none" stroke="%231E293B" stroke-width="2.5"/><text x="7" y="28" font-family="Arial" font-size="14" font-weight="800" fill="%231E293B">书读一半</text><text x="7" y="46" font-family="Arial" font-size="14" font-weight="800" fill="%231E293B">眼镜先睡</text></svg>',
  tokens: {
    colors: {
      bg: { label: '墙面', default: '#EEF2F6', options: ['#EEF2F6', '#E8EDF2', '#F0F2F0', '#E6EBF0'] },
      primary: { label: '墨色', default: '#1E293B', options: ['#1E293B', '#243044', '#1F2A2E', '#28323E'] },
      accent: { label: '书封色', default: '#4338CA', options: ['#4338CA', '#3B4A8A', '#46536B', '#3E4A7A'] }
    },
    fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('小字', MONO, [MONO, HEI]) }
  },
  presets: [
    { name: '静谧石蓝', colors: { bg: '#EEF2F6', primary: '#1E293B', accent: '#4338CA' } },
    { name: '雾蓝灰墙', colors: { bg: '#E8EDF2', primary: '#243044', accent: '#3B4A8A' } },
    { name: '青灰墙面', colors: { bg: '#F0F2F0', primary: '#1F2A2E', accent: '#46536B' } },
    { name: '冷灰蓝调', colors: { bg: '#E6EBF0', primary: '#28323E', accent: '#3E4A7A' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'sc-art', type: 'image', src: booksGlassesArt('#1E293B', '#4338CA'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'tag-text', type: 'text', content: 'INSIGHT · 第 07 期', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, letterSpacing: 4, fontWeight: '700', color: { $t: 'colors.accent' }, x: 86, y: 66, width: 460, height: 34, zIndex: 4, editable: { content: true } },
    { id: 'title', type: 'text', content: '书读一半\n眼镜先睡', fontFamily: { $t: 'fonts.heading' }, fontSize: 96, fontWeight: '900', lineHeight: 1.2, color: { $t: 'colors.primary' }, x: 82, y: 122, width: 500, height: 250, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 68, max: 122 }, position: true } },
    { id: 'footer-note', type: 'text', content: '读不完的书先合上，明天它还在。', fontFamily: { $t: 'fonts.heading' }, fontSize: 31, color: { $t: 'colors.primary' }, opacity: 0.78, x: 86, y: 392, width: 560, height: 46, zIndex: 4, editable: { content: true, position: true } },
    { id: 'signature', type: 'text', content: '文 / 沈知远 · 产品手记', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, letterSpacing: 2, color: { $t: 'colors.primary' }, opacity: 0.6, textAlign: 'right', x: 520, y: 66, width: 400, height: 32, zIndex: 4, editable: { content: true } }
  ]
},
{
  id: 'simple-bold-gradient-accent', name: '路口路牌', version: '2.0.0', category: 'simple',
  tags: ['simple', 'signpost', 'mountain', 'travel', 'svg', '1:1'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FAFAFA"/><circle cx="86" cy="16" r="8" fill="%23F2C230"/><rect x="63" y="28" width="5" height="62" fill="%236E4A2C"/><path d="M62 34 h28 l7 5 l-7 5 h-28 Z" fill="%230284C7"/><path d="M69 48 h-30 l-7 5 l7 5 h30 Z" fill="%23FBF8F1" stroke="%2352351E"/><path d="M62 62 h24 l7 5 l-7 5 h-24 Z" fill="%232E5A4C"/><text x="7" y="30" font-family="Arial" font-size="14" font-weight="800" fill="%230F172A">路口多</text><text x="7" y="48" font-family="Arial" font-size="14" font-weight="800" fill="%230F172A">看一眼牌</text></svg>',
  tokens: {
    colors: {
      bg: { label: '天空', default: '#FAFAFA', options: ['#FAFAFA', '#F4F8F8', '#F7F7F2', '#EFF6F6'] },
      primary: { label: '墨色', default: '#0F172A', options: ['#0F172A', '#16202A', '#1C2420', '#14202A'] },
      accent: { label: '牌面蓝', default: '#0284C7', options: ['#0284C7', '#0369A1', '#0E7A8A', '#0277B6'] }
    },
    fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('小字', MONO, [MONO, HEI]) }
  },
  presets: [
    { name: '天际蓝牌', colors: { bg: '#FAFAFA', primary: '#0F172A', accent: '#0284C7' } },
    { name: '深蓝路牌', colors: { bg: '#F4F8F8', primary: '#16202A', accent: '#0369A1' } },
    { name: '湖青路牌', colors: { bg: '#F7F7F2', primary: '#1C2420', accent: '#0E7A8A' } },
    { name: '晴空蓝调', colors: { bg: '#EFF6F6', primary: '#14202A', accent: '#0277B6' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'bg-art', type: 'image', src: signpostArt('#0F172A', '#0284C7'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'date-text', type: 'text', content: 'VOLUME // 2026 EDITION', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, letterSpacing: 3, fontWeight: '700', color: { $t: 'colors.accent' }, x: 86, y: 72, width: 520, height: 32, zIndex: 4, editable: { content: true } },
    { id: 'headline', type: 'text', content: '路口多\n看一眼牌', fontFamily: { $t: 'fonts.heading' }, fontSize: 100, fontWeight: '900', lineHeight: 1.2, color: { $t: 'colors.primary' }, x: 82, y: 126, width: 480, height: 260, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 70, max: 126 }, position: true } },
    { id: 'sub-cn', type: 'text', content: '往左是老城，往右是山顶湖，别走反。', fontFamily: { $t: 'fonts.heading' }, fontSize: 30, color: { $t: 'colors.primary' }, opacity: 0.78, x: 86, y: 406, width: 520, height: 46, zIndex: 4, editable: { content: true, position: true } },
    { id: 'info-src', type: 'text', content: '编辑部夜谈 · NO.07 / 42', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, letterSpacing: 2, color: { $t: 'colors.primary' }, opacity: 0.6, x: 86, y: 928, width: 460, height: 32, zIndex: 4, editable: { content: true } }
  ]
}
]
