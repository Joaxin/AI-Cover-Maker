// src/core/templates/event/hy-ticket-glass.ts —— 现场票根 Live Ticket（9:16）
// 原「玻璃票券」重做：奶油纸质主票（齿孔/存根/条码/二维码/ADMIT 印章）+
// 斜置副票 + 舞台光束 + 人群举手 + 纸屑。HY 标记：票号 NO.HY-26041。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SERIF, grain } from '../_fx/trend'
import { fontTok } from '../_fx/common'
import { ticketStubArt } from '../_fx/artA'

export const hyTicketGlassTemplates: Template[] = [
  {
    id: 'hy-ticket-glass', name: '现场票根', version: '2.0.0', category: 'event',
    tags: ['hy', 'event', 'ticket', 'stub', 'live', 'admit one', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%2310182B"/><rect x="14" y="26" width="72" height="112" rx="6" fill="%23F6EFDD"/><path d="M14 32 a6 6 0 0 1 6 -6 h60 a6 6 0 0 1 6 6 v10 h-72 Z" fill="%23E4572E"/><rect x="22" y="54" width="34" height="12" fill="%2323202A"/><rect x="22" y="76" width="26" height="10" fill="%2323202A" opacity="0.75"/><line x1="14" y1="104" x2="86" y2="104" stroke="%23B8A67C" stroke-width="3" stroke-dasharray="3 5"/><g fill="%2323202A"><rect x="22" y="112" width="3" height="18"/><rect x="28" y="112" width="5" height="18"/><rect x="37" y="112" width="2" height="18"/><rect x="43" y="112" width="4" height="18"/></g><path d="M0 178 L0 156 Q50 144 100 156 L100 178 Z" fill="%23050A16"/></svg>',
    tokens: {
      colors: {
        bg: { label: '夜场底', default: '#10182B', options: ['#10182B', '#0E2230', '#0C1F1C', '#141A2E'] },
        ink: { label: '票面字', default: '#23202A', options: ['#23202A', '#1E2A30', '#20302A', '#26222E'] },
        accentA: { label: '票头红', default: '#E4572E', options: ['#E4572E', '#D9534A', '#E06A3C', '#D94F30'] },
        accentB: { label: '副票青', default: '#2A9D8F', options: ['#2A9D8F', '#2A8FA8', '#34A853', '#2AA198'] },
        accentC: { label: '光束金', default: '#F2C230', options: ['#F2C230', '#F5B84C', '#E8A33D', '#F7CE68'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SANS, SERIF]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '午夜现场', colors: { bg: '#10182B', ink: '#23202A', accentA: '#E4572E', accentB: '#2A9D8F', accentC: '#F2C230' } },
      { name: '深海现场', colors: { bg: '#0E2230', ink: '#1E2A30', accentA: '#D9534A', accentB: '#2A8FA8', accentC: '#F5B84C' } },
      { name: '墨绿现场', colors: { bg: '#0C1F1C', ink: '#20302A', accentA: '#E06A3C', accentB: '#34A853', accentC: '#E8A33D' } },
      { name: '藏青现场', colors: { bg: '#141A2E', ink: '#26222E', accentA: '#D94F30', accentB: '#2AA198', accentC: '#F7CE68' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'tk-art', type: 'image', src: ticketStubArt('#E4572E', '#2A9D8F', '#F2C230'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'tk-kicker', type: 'text', content: 'ADMIT ONE', fontFamily: { $t: 'fonts.mono' }, fontSize: 25, fontWeight: '700', color: { $t: 'colors.accentC' }, letterSpacing: 8, x: 110, y: 196, width: 700, height: 38, zIndex: 8, animation: { name: 'slideInLeft', duration: 700 }, editable: { content: true } },
      { id: 'tk-date', type: 'text', content: '10·24', fontFamily: { $t: 'fonts.heading' }, fontSize: 184, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: -4, x: 168, y: 436, width: 560, height: 222, zIndex: 8, animation: { name: 'fadeInUp', duration: 900, delay: 120 }, editable: { content: true, fontSize: { type: 'range', min: 140, max: 204 } } },
      { id: 'tk-when', type: 'text', content: 'SAT · 19:30 开场', fontFamily: { $t: 'fonts.mono' }, fontSize: 31, fontWeight: '700', color: { $t: 'colors.accentA' }, letterSpacing: 4, x: 172, y: 656, width: 560, height: 42, zIndex: 8, editable: { content: true } },
      { id: 'tk-title', type: 'text', content: '声音\n漫游', fontFamily: { $t: 'fonts.heading' }, fontSize: 92, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.08, letterSpacing: 2, x: 168, y: 740, width: 560, height: 216, zIndex: 8, animation: { name: 'fadeInUp', duration: 900, delay: 220 }, editable: { content: true, fontSize: { type: 'range', min: 70, max: 104 } } },
      { id: 'tk-sub', type: 'text', content: '一场关于夜晚与频率的现场', fontFamily: { $t: 'fonts.heading' }, fontSize: 31, color: { $t: 'colors.ink' }, opacity: 0.72, letterSpacing: 2, lineHeight: 1.4, x: 172, y: 972, width: 680, height: 46, zIndex: 8, animation: { name: 'rise', duration: 800, delay: 380 }, editable: { content: true } },
      { id: 'tk-cta', type: 'shape', shapeKind: 'rect', x: 548, y: 1206, width: 196, height: 84, fill: { $t: 'colors.accentA' }, borderRadius: 42, zIndex: 7 },
      { id: 'tk-cta-t', type: 'text', content: '内场站票', fontFamily: { $t: 'fonts.heading' }, fontSize: 30, fontWeight: '700', color: '#FFF6E8', textAlign: 'center', lineHeight: 2.8, x: 548, y: 1206, width: 196, height: 84, zIndex: 9, editable: { content: true } },
      { id: 'tk-no', type: 'text', content: 'NO.HY-26041 · 请提前入场', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, color: { $t: 'colors.ink' }, opacity: 0.62, letterSpacing: 3, x: 176, y: 1406, width: 620, height: 34, zIndex: 8, editable: { content: true } },
      { id: 'tk-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grain(300, 13, 0.55)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 20 }
    ]
  }
]
