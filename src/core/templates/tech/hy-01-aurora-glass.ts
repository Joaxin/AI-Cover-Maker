// src/core/templates/tech/hy-01-aurora-glass.ts
// 极光雪原（Aurora Snowfield）｜ 归入「科技风」（tech）｜ 9:16 竖版
// 原「极光玻璃拟态」重做：真极光帘幕 + 雪山针叶林 + 冰湖倒影 + 亮窗小屋。
import type { Template } from '@/types/types'
import { SANS, HEI, SONG, MONO, SERIF, grainSoft, fontTok } from '../_fx/trend'
import { auroraSnowArt } from '../_fx/artA'

export const hy01AuroraGlassTemplates: Template[] = [
  {
    id: 'hy-01-aurora-glass', name: '极光雪原', version: '2.0.0', category: 'tech',
    tags: ['hy', 'aurora', 'snowfield', 'cabin', 'night', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%230A2233"/><path d="M0 34 Q30 14 58 30 T100 22 L100 58 Q60 44 28 56 T0 62 Z" fill="%2350DCC8" opacity="0.65"/><path d="M0 108 L26 82 L48 100 L72 78 L100 102 L100 178 L0 178 Z" fill="%230C2430"/><rect x="62" y="112" width="24" height="18" fill="%232A1E16"/><rect x="68" y="118" width="8" height="8" fill="%23F2C230"/><path d="M0 150 Q50 140 100 150 L100 178 L0 178 Z" fill="%23E9F1F1"/></svg>',
    tokens: {
      colors: {
        bg: { label: '夜空底', default: '#0B1020', options: ['#0B1020', '#081A24', '#06223A', '#0A1F1C'] },
        ink: { label: '文字', default: '#EEF3FF', options: ['#EEF3FF', '#E6F4FF', '#EAF6F0', '#F2F7EE'] },
        accent: { label: '极光绿', default: '#50DCC8', options: ['#50DCC8', '#3ECF9E', '#5BE0C8', '#46C8A8'] },
        accent2: { label: '屋灯暖', default: '#F2C230', options: ['#F2C230', '#F5B84C', '#E8A33D', '#F7CE68'] },
        surface: { label: '雪面字', default: '#16323A', options: ['#16323A', '#10262E', '#14303A', '#0E2A24'] }
      },
      fonts: { display: fontTok('大标题', HEI, [HEI, SONG, SANS]), latin: fontTok('英文', SANS, [SANS, SERIF, MONO]), cjk: fontTok('中文', HEI, [HEI, SONG, MONO]) }
    },
    presets: [
      { name: '极夜青绿', colors: { bg: '#0B1020', ink: '#EEF3FF', accent: '#50DCC8', accent2: '#F2C230', surface: '#16323A' } },
      { name: '深海蓝绿', colors: { bg: '#06223A', ink: '#E6F4FF', accent: '#5BE0C8', accent2: '#F5B84C', surface: '#14303A' } },
      { name: '冷杉夜', colors: { bg: '#0A1F1C', ink: '#EAF6F0', accent: '#3ECF9E', accent2: '#E8A33D', surface: '#0E2A24' } },
      { name: '墨蓝夜', colors: { bg: '#081A24', ink: '#F2F7EE', accent: '#46C8A8', accent2: '#F7CE68', surface: '#10262E' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ag-art', type: 'image', src: auroraSnowArt('#50DCC8', '#F2C230'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'ag-kicker', type: 'text', content: 'AURORA · 极光之夜', fontFamily: { $t: 'fonts.latin' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, lineHeight: 1.2, x: 88, y: 96, width: 700, height: 40, zIndex: 20, editable: { content: true } },
      { id: 'ag-no', type: 'text', content: 'HY · 2026', fontFamily: { $t: 'fonts.latin' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.65, letterSpacing: 3, textAlign: 'right', lineHeight: 1.2, x: 560, y: 96, width: 432, height: 40, zIndex: 20 },
      { id: 'ag-title', type: 'text', content: '等一晚极光\n值不值得', fontFamily: { $t: 'fonts.display' }, fontSize: 128, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.14, letterSpacing: 1, x: 88, y: 190, width: 904, height: 330, zIndex: 20, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 104, max: 148 } } },
      { id: 'ag-sub', type: 'text', content: '雪原小屋的灯，替你留着。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 42, fontWeight: '600', color: { $t: 'colors.ink' }, lineHeight: 1.3, x: 88, y: 560, width: 904, height: 64, zIndex: 20, animation: { name: 'rise', duration: 900, delay: 160 }, editable: { content: true } },
      { id: 'ag-body', type: 'text', content: '预报说今晚有光。\n带上热茶，去湖边等。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 32, fontWeight: '400', color: { $t: 'colors.ink' }, opacity: 0.88, lineHeight: 1.6, x: 88, y: 656, width: 700, height: 120, zIndex: 20, animation: { name: 'rise', duration: 900, delay: 280 }, editable: { content: true } },
      { id: 'ag-pill-1', type: 'shape', shapeKind: 'rect', x: 88, y: 1372, width: 300, height: 72, fill: { $t: 'colors.accent' }, borderRadius: 36, zIndex: 21 },
      { id: 'ag-pill-1-t', type: 'text', content: '极光预报', fontFamily: { $t: 'fonts.cjk' }, fontSize: 27, fontWeight: '700', color: { $t: 'colors.surface' }, textAlign: 'center', lineHeight: 2.67, x: 88, y: 1372, width: 300, height: 72, zIndex: 22, editable: { content: true } },
      { id: 'ag-pill-2', type: 'shape', shapeKind: 'rect', x: 404, y: 1372, width: 300, height: 72, fill: { $t: 'colors.accent2' }, borderRadius: 36, zIndex: 21 },
      { id: 'ag-pill-2-t', type: 'text', content: '湖边小屋', fontFamily: { $t: 'fonts.cjk' }, fontSize: 27, fontWeight: '700', color: { $t: 'colors.surface' }, textAlign: 'center', lineHeight: 2.67, x: 404, y: 1372, width: 300, height: 72, zIndex: 22, editable: { content: true } },
      { id: 'ag-cta', type: 'shape', shapeKind: 'rect', x: 88, y: 1652, width: 420, height: 104, fill: { $t: 'colors.surface' }, borderRadius: 52, zIndex: 20 },
      { id: 'ag-cta-t', type: 'text', content: '收藏这片雪原', fontFamily: { $t: 'fonts.cjk' }, fontSize: 36, fontWeight: '700', color: { $t: 'colors.ink' }, textAlign: 'center', lineHeight: 2.89, x: 88, y: 1652, width: 420, height: 104, zIndex: 23, editable: { content: true } },
      { id: 'ag-footer', type: 'text', content: '编辑于 2026 · 极光系列', fontFamily: { $t: 'fonts.latin' }, fontSize: 24, fontWeight: '600', color: { $t: 'colors.surface' }, opacity: 0.75, letterSpacing: 2, textAlign: 'right', lineHeight: 1.2, x: 560, y: 1692, width: 432, height: 40, zIndex: 20 },
      { id: 'ag-c-bl', type: 'text', content: 'IFU', fontFamily: { $t: 'fonts.latin' }, fontSize: 22, fontWeight: '600', color: { $t: 'colors.surface' }, opacity: 0.55, letterSpacing: 2, lineHeight: 1.2, x: 88, y: 1826, width: 300, height: 30, zIndex: 20 },
      { id: 'ag-c-br', type: 'text', content: 'Aurora / 9:16', fontFamily: { $t: 'fonts.latin' }, fontSize: 22, fontWeight: '600', color: { $t: 'colors.surface' }, opacity: 0.55, letterSpacing: 2, textAlign: 'right', lineHeight: 1.2, x: 600, y: 1826, width: 392, height: 30, zIndex: 20 },
      { id: 'ag-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1920, background: `url("${grainSoft(300, 33, 0.5)}")`, opacity: 0.05, mixBlendMode: 'soft-light', zIndex: 40 }
    ]
  }
]
