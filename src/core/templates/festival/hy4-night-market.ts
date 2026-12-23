// src/core/templates/festival/hy4-night-market.ts —— 夜市霓虹 Night Market（4:5）
// 夜市语言：暖暗底 + 灯串 + 发光招牌（描边+投影）+ 灯笼 + 热气团。
// HY4 标记：id / 导出名 / tags 带 hy4，招牌角标嵌入「HY4 · 夜市」。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, grain, fontTok } from '../_fx/trend'
import { nightMarketArt } from '../_fx/artK'

export const hy4NightMarketTemplates: Template[] = [
  {
    id: 'hy4-night-market', name: '夜市霓虹', version: '2.0.0', category: 'festival',
    tags: ['hy4', 'festival', 'night market', 'neon sign', 'lantern', 'warm', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%231A1016"/><rect x="6" y="22" width="96" height="2" fill="%236B5A46"/><g fill="%23FFD98A"><circle cx="18" cy="26" r="3"/><circle cx="38" cy="26" r="3"/><circle cx="58" cy="26" r="3"/><circle cx="78" cy="26" r="3"/><circle cx="98" cy="26" r="3"/></g><rect x="16" y="46" width="76" height="42" rx="8" fill="none" stroke="%23FF6B4A" stroke-width="2.5"/><rect x="26" y="60" width="56" height="6" rx="3" fill="%23FFE9C7"/><rect x="32" y="74" width="44" height="5" rx="2.5" fill="%23FFB37A"/><circle cx="30" cy="106" r="9" fill="%23E8462F" opacity="0.85"/><circle cx="78" cy="104" r="7" fill="%23FFB347" opacity="0.8"/></svg>',
    tokens: {
      colors: {
        bg: { label: '夜色', default: '#1A1016', options: ['#1A1016', '#20130F', '#1E1218', '#231A14'] },
        ink: { label: '暖白字', default: '#FFE9C7', options: ['#FFE9C7', '#FFF3E0', '#F6E7D8', '#FFEFD5'] },
        neon: { label: '霓虹', default: '#FF6B4A', options: ['#FF6B4A', '#FF8A5C', '#FF5A5A', '#FFA24A'] },
        lamp: { label: '灯光', default: '#FFD98A', options: ['#FFD98A', '#FFC86B', '#FFE3A8', '#FFCB57'] },
        deep: { label: '暗部', default: '#2A1A20', options: ['#2A1A20', '#33201A', '#2E1A22', '#33251B'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SERIF]), note: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '炭火夜', colors: { bg: '#1A1016', ink: '#FFE9C7', neon: '#FF6B4A', lamp: '#FFD98A', deep: '#2A1A20' } },
      { name: '糖炒夜', colors: { bg: '#20130F', ink: '#FFF3E0', neon: '#FF8A5C', lamp: '#FFC86B', deep: '#33201A' } },
      { name: '梅子夜', colors: { bg: '#1E1218', ink: '#F6E7D8', neon: '#FF5A5A', lamp: '#FFE3A8', deep: '#2E1A22' } },
      { name: '橘灯夜', colors: { bg: '#231A14', ink: '#FFEFD5', neon: '#FFA24A', lamp: '#FFCB57', deep: '#33251B' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'hy4-nm-art', type: 'image', src: nightMarketArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'hy4-nm-badge', type: 'text', content: 'HY4 · 夜市', fontFamily: { $t: 'fonts.note' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.lamp' }, opacity: 0.85, letterSpacing: 4, x: 80, y: 76, width: 320, height: 32, zIndex: 9 },
      { id: 'hy4-nm-title', type: 'text', content: '夜市', fontFamily: { $t: 'fonts.heading' }, fontSize: 196, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 16, textAlign: 'center', x: 140, y: 168, width: 800, height: 240, zIndex: 9, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 150, max: 216 } } },
      { id: 'hy4-nm-title-sub', type: 'text', content: 'NIGHT MARKET', fontFamily: { $t: 'fonts.note' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.lamp' }, letterSpacing: 12, textAlign: 'center', x: 140, y: 428, width: 800, height: 48, zIndex: 9, animation: { name: 'fadeIn', duration: 700, delay: 300 }, editable: { content: true } },
      { id: 'hy4-nm-kicker', type: 'text', content: 'OPEN 18:00 — 01:00', fontFamily: { $t: 'fonts.note' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.lamp' }, letterSpacing: 6, textAlign: 'center', x: 140, y: 1218, width: 800, height: 38, zIndex: 9, animation: { name: 'fadeIn', duration: 700, delay: 400 }, editable: { content: true } },
      { id: 'hy4-nm-foot', type: 'text', content: '热气、灯串、和一句「再来一份」。', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 2, textAlign: 'center', x: 140, y: 1268, width: 800, height: 50, zIndex: 9, animation: { name: 'rise', duration: 800, delay: 500 }, editable: { content: true } },
      { id: 'hy4-nm-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(320, 47, 0.5)}")`, opacity: 0.07, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
