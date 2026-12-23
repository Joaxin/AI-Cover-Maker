// src/core/templates/tech/hy-liquid-glass.ts —— 雾面窗景 Frosted Window（4:5）
// 原「流光玻璃」重做：木框窗 + 雾面凝露，手指擦开处露出屋顶、路灯与月亮。
// HY 标记：id / 导出名 / tags 带 hy，画面右下角小注嵌入「HY · STUDIO NOTE」。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, grain, fontTok } from '../_fx/trend'
import { frostWindowArt } from '../_fx/artA'

export const hyLiquidGlassTemplates: Template[] = [
  {
    id: 'hy-liquid-glass', name: '雾面窗景', version: '2.0.0', category: 'tech',
    tags: ['hy', 'tech', 'frosted window', 'condensation', 'night', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%230B1020"/><rect x="14" y="12" width="80" height="88" fill="%23DCE9E8" opacity="0.75" stroke="%233A2A1C" stroke-width="5"/><ellipse cx="62" cy="54" rx="24" ry="30" fill="%2317404A"/><circle cx="72" cy="36" r="7" fill="%23F2EEDC"/><line x1="54" y1="12" x2="54" y2="100" stroke="%233A2A1C" stroke-width="4"/><rect x="10" y="100" width="88" height="6" fill="%234A3520"/><rect x="14" y="114" width="44" height="9" fill="%23F4F6FF"/></svg>',
    tokens: {
      colors: {
        bg: { label: '墙面底', default: '#0B1020', options: ['#0B1020', '#0E1A22', '#0A1F1C', '#101826'] },
        ink: { label: '文字', default: '#F4F6FF', options: ['#F4F6FF', '#EAF2F2', '#EAF6F0', '#EEF3FF'] },
        accentA: { label: '窗外青', default: '#2DD4BF', options: ['#2DD4BF', '#38BDF8', '#34D399', '#5EEAD4'] },
        accentB: { label: '路灯暖', default: '#F2C230', options: ['#F2C230', '#F5B84C', '#E8A33D', '#F7CE68'] },
        accentC: { label: '雾面白', default: '#DCE9E8', options: ['#DCE9E8', '#D8E6EC', '#DCEEE4', '#E2EAF2'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SANS, SERIF]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '夜窗青暖', colors: { bg: '#0B1020', ink: '#F4F6FF', accentA: '#2DD4BF', accentB: '#F2C230', accentC: '#DCE9E8' } },
      { name: '雨夜蓝', colors: { bg: '#0E1A22', ink: '#EAF2F2', accentA: '#38BDF8', accentB: '#F5B84C', accentC: '#D8E6EC' } },
      { name: '冷杉窗', colors: { bg: '#0A1F1C', ink: '#EAF6F0', accentA: '#34D399', accentB: '#E8A33D', accentC: '#DCEEE4' } },
      { name: '墨蓝窗', colors: { bg: '#101826', ink: '#EEF3FF', accentA: '#5EEAD4', accentB: '#F7CE68', accentC: '#E2EAF2' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'lg-art', type: 'image', src: frostWindowArt('#2DD4BF', '#F2C230'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'lg-kicker', type: 'text', content: 'FROSTED WINDOW / 雾面窗 · 2026', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.72, letterSpacing: 6, x: 96, y: 52, width: 820, height: 36, zIndex: 8, animation: { name: 'slideInLeft', duration: 700 }, editable: { content: true } },
      { id: 'lg-title', type: 'text', content: '擦开雾气', fontFamily: { $t: 'fonts.heading' }, fontSize: 108, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.06, letterSpacing: 2, x: 96, y: 1116, width: 620, height: 128, zIndex: 8, animation: { name: 'fadeInUp', duration: 900, delay: 160 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 122 } } },
      { id: 'lg-sub', type: 'text', content: '窗外原来一直都在，只是你没擦。', fontFamily: { $t: 'fonts.heading' }, fontSize: 33, color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 1, lineHeight: 1.4, x: 96, y: 1256, width: 760, height: 50, zIndex: 8, animation: { name: 'rise', duration: 800, delay: 380 }, editable: { content: true } },
      { id: 'lg-hy', type: 'text', content: 'HY · STUDIO NOTE', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, color: { $t: 'colors.ink' }, opacity: 0.5, letterSpacing: 5, textAlign: 'right', x: 600, y: 1272, width: 384, height: 30, zIndex: 8 },
      { id: 'lg-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grain(300, 7, 0.55)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
