// src/core/templates/emotional/trend-grain-film.ts
// 当红趋势批 → 归入「情感文案风」（emotional） ｜ 噪点胶片横幅（2.35:1）
// 胶片框内是黄昏站台实景：列车、等车的人、信号灯与电线杆。
import type { Template } from '@/types/types'
import { HEI, SONG, MONO, grainSoft, SERIF, perforations, fontTok } from '../_fx/trend'
import { grainStationArt } from '../_fx/artP2'

export const trendGrainFilmTemplates: Template[] = [
  {
    id: 'trend-grain-film', name: '噪点胶片横图', version: '2.0.0', category: 'emotional',
    tags: ['trend', 'grain', 'film', 'texture', 'analog', '2.35:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="68" viewBox="0 0 160 68"><rect width="160" height="68" fill="%23171310"/><rect x="14" y="8" width="132" height="52" fill="%237A4526"/><rect x="92" y="30" width="54" height="20" rx="3" fill="%232C1B0E"/><rect x="97" y="35" width="9" height="8" fill="%23FFD9A0"/><rect x="111" y="35" width="9" height="8" fill="%23FFD9A0"/><rect x="125" y="35" width="9" height="8" fill="%23FFD9A0"/><path d="M20 60L70 44M20 52L62 42" stroke="%23140C07" stroke-width="2.4"/><rect x="24" y="18" width="46" height="9" fill="%23F5EFE6"/><rect x="24" y="32" width="30" height="5" fill="%23E8B14C"/></svg>',
    tokens: {
      colors: {
        bg: { label: '片基', default: '#171310', options: ['#171310', '#1C130C', '#221610', '#1C1917'] },
        ink: { label: '字幕', default: '#F5EFE6', options: ['#F5EFE6', '#FDF6E3', '#E7E5E4', '#FFF1E2'] },
        amber: { label: '暖光', default: '#E8B14C', options: ['#E8B14C', '#D97706', '#C98A5A', '#F2C49B'] },
        frame: { label: '齿孔', default: '#F5EFE6', options: ['#F5EFE6', '#D8BE96', '#FDE68A', '#57534E'] }
      },
      fonts: { latin: fontTok('片名字体', '"Copperplate", Didot, "Bodoni MT", Georgia, serif', ['"Copperplate", Didot, "Bodoni MT", Georgia, serif', SERIF, MONO]), cjk: fontTok('中文体', SONG, [SONG, HEI, MONO]) }
    },
    presets: [
      { name: '钨丝灯', colors: { bg: '#171310', ink: '#F5EFE6', amber: '#E8B14C', frame: '#F5EFE6' } },
      { name: '暖棕夜采', colors: { bg: '#1C130C', ink: '#F5EFE6', amber: '#E8B14C', frame: '#D8BE96' } },
      { name: '褪色暖卷', colors: { bg: '#221610', ink: '#FDF6E3', amber: '#D97706', frame: '#FDE68A' } },
      { name: '黑白底片', colors: { bg: '#1C1917', ink: '#F5EFE6', amber: '#D97706', frame: '#57534E' } }
    ],
    canvas: { virtualWidth: 1800, virtualHeight: 766, defaultWidth: 1800, defaultHeight: 766, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'gf-art', type: 'image', src: grainStationArt(), x: 0, y: 0, width: 1800, height: 766, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'gf-perf-l', type: 'image', src: perforations(46, 766, 20, '%23F5EFE6'), x: 24, y: 0, width: 46, height: 766, objectFit: 'fill', opacity: 0.22, group: 'perf', zIndex: 3 },
      { id: 'gf-perf-r', type: 'image', src: perforations(46, 766, 20, '%23F5EFE6'), x: 1730, y: 0, width: 46, height: 766, objectFit: 'fill', opacity: 0.22, group: 'perf', zIndex: 3 },
      { id: 'gf-frame', type: 'shape', shapeKind: 'rect', x: 108, y: 74, width: 1584, height: 618, fill: 'transparent', border: { width: 2, color: { $t: 'colors.frame' } }, opacity: 0.3, zIndex: 4 },
      { id: 'gf-slate', type: 'text', content: 'SCENE 01 · TAKE 07 · 2026.09.21', fontFamily: { $t: 'fonts.latin' }, fontSize: 23, color: { $t: 'colors.amber' }, letterSpacing: 8, x: 168, y: 130, width: 1000, height: 36, zIndex: 6, animation: { name: 'blink', duration: 2400, iterationCount: 'infinite' }, editable: { content: true } },
      { id: 'gf-h1', type: 'text', content: 'GRAIN', fontFamily: { $t: 'fonts.latin' }, fontSize: 200, color: { $t: 'colors.ink' }, letterSpacing: 10, x: 168, y: 190, width: 1100, height: 220, zIndex: 6, animation: { name: 'fadeIn', duration: 1100 }, editable: { content: true, fontSize: { type: 'range', min: 140, max: 240 } } },
      { id: 'gf-cn', type: 'text', content: '站台的灯，一盏盏亮起来', fontFamily: { $t: 'fonts.cjk' }, fontSize: 46, color: { $t: 'colors.ink' }, letterSpacing: 4, x: 168, y: 452, width: 1100, height: 70, zIndex: 6, animation: { name: 'slideUpFade', duration: 900, delay: 260 }, editable: { content: true } },
      { id: 'gf-rule', type: 'shape', shapeKind: 'rect', x: 168, y: 546, width: 260, height: 3, fill: { $t: 'colors.amber' }, zIndex: 6 },
      { id: 'gf-body', type: 'text', content: '末班车进站前，胶片先记下了黄昏。\nISO 400 · f/1.4 · 1/60s', fontFamily: { $t: 'fonts.cjk' }, fontSize: 26, color: { $t: 'colors.ink' }, opacity: 0.82, lineHeight: 1.8, textAlign: 'right', x: 980, y: 584, width: 640, height: 96, zIndex: 6, editable: { content: true } },
      { id: 'gf-badge', type: 'shape', shapeKind: 'rect', x: 1420, y: 118, width: 224, height: 66, fill: { $t: 'colors.amber' }, zIndex: 6 },
      { id: 'gf-badge-t', type: 'text', content: 'NO. 04', fontFamily: { $t: 'fonts.latin' }, fontSize: 30, color: { $t: 'colors.bg' }, letterSpacing: 4, textAlign: 'center', lineHeight: 2.2, x: 1420, y: 118, width: 224, height: 66, zIndex: 7, editable: { content: true } },
      { id: 'gf-grain-strong', type: 'overlay', x: 0, y: 0, width: 1800, height: 766, background: `url("${grainSoft(360, 17, 0.85)}")`, opacity: 0.2, mixBlendMode: 'overlay', zIndex: 8 },
      { id: 'gf-grain-soft', type: 'overlay', x: 0, y: 0, width: 1800, height: 766, background: `url("${grainSoft(200, 41, 0.6)}")`, opacity: 0.1, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
