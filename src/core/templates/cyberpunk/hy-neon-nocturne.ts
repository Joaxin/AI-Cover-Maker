// src/core/templates/cyberpunk/hy-neon-nocturne.ts
// HY 署名批 → 赛博朋克（cyberpunk） ｜ 天桥车流（1920×1080，与巷口招牌差异化）
import type { Template } from '@/types/types'
import { HEI, SANS, grain, fontTok } from '../_fx/trend'
import { neonOverpassArt } from '../_fx/artG'

export const hyNeonNocturneTemplates: Template[] = [
  {
    id: 'hy-neon-nocturne', name: '霓虹夜行 · 不眠城', version: '2.0.0', category: 'cyberpunk',
    tags: ['hy', 'neon', 'cyberpunk', 'night', 'overpass', '16:9'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%2307060E"/><rect x="8" y="14" width="20" height="40" fill="%2310162E"/><rect x="118" y="10" width="24" height="44" fill="%230E1328"/><rect x="12" y="20" width="12" height="22" fill="none" stroke="%23FF2E97" stroke-width="2"/><polygon points="0,52 160,40 160,47 0,60" fill="%23131A33"/><path d="M0 46L160 34" stroke="%234A5686" stroke-width="2.4"/><path d="M4 82Q70 72 156 62" stroke="%23FF2E4D" stroke-width="3" fill="none"/><path d="M4 74Q70 65 156 56" stroke="%23FFF3D6" stroke-width="2.4" fill="none" opacity="0.8"/><rect x="96" y="14" width="52" height="10" rx="5" fill="%23F2F6FF"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底', default: '#07060E', options: ['#07060E', '#0A0814', '#0E0A10', '#04101A'] },
        neon1: { label: '霓虹1', default: '#FF2E97', options: ['#FF2E97', '#F43F5E', '#FF5E3A', '#FF7BE5'] },
        neon2: { label: '霓虹2', default: '#00E5FF', options: ['#00E5FF', '#38BDF8', '#2DD4BF', '#FF2E97'] },
        neon3: { label: '霓虹3', default: '#FF7BE5', options: ['#FF7BE5', '#FFB23A', '#FF2E97', '#00E5FF'] },
        ink: { label: '标题', default: '#F2F6FF', options: ['#F2F6FF', '#F0F6FF', '#FFF1E2', '#E9F4FF'] },
        sub: { label: '副文', default: 'rgba(242,246,255,0.85)', options: ['rgba(242,246,255,0.85)', 'rgba(240,246,255,0.85)', 'rgba(255,241,226,0.85)', 'rgba(233,244,255,0.85)'] }
      },
      fonts: { cjk: fontTok('中文', HEI, [HEI]), latin: fontTok('拉丁', SANS, [SANS]) }
    },
    presets: [
      { name: '品红青', colors: { bg: '#07060E', neon1: '#FF2E97', neon2: '#00E5FF', neon3: '#FF7BE5', ink: '#F2F6FF', sub: 'rgba(242,246,255,0.85)' } },
      { name: '玫红冰蓝', colors: { bg: '#0A0814', neon1: '#F43F5E', neon2: '#38BDF8', neon3: '#FF7BE5', ink: '#F0F6FF', sub: 'rgba(240,246,255,0.85)' } },
      { name: '橙红青', colors: { bg: '#0E0A10', neon1: '#FF5E3A', neon2: '#00E5FF', neon3: '#FFB23A', ink: '#FFF1E2', sub: 'rgba(255,241,226,0.85)' } },
      { name: '粉青深夜', colors: { bg: '#04101A', neon1: '#FF7BE5', neon2: '#2DD4BF', neon3: '#FF2E97', ink: '#E9F4FF', sub: 'rgba(233,244,255,0.85)' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'nn-art', type: 'image', src: neonOverpassArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'nn-shade', type: 'overlay', x: 0, y: 820, width: 1100, height: 260, background: 'linear-gradient(to top, rgba(7,6,14,0.82), rgba(7,6,14,0))', zIndex: 3 },
      { id: 'nn-title', type: 'text', content: '天桥夜行', fontFamily: { $t: 'fonts.cjk' }, fontSize: 138, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 8, textAlign: 'right', x: 880, y: 104, width: 720, height: 190, zIndex: 5, shadow: { offsetX: 0, offsetY: 0, blur: 34, color: 'rgba(0,229,255,0.45)' }, animation: { name: 'fadeInUp', duration: 700 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 168 } } },
      { id: 'nn-sub', type: 'text', content: '车流在脚下，雨还没停', fontFamily: { $t: 'fonts.cjk' }, fontSize: 46, fontWeight: '600', color: { $t: 'colors.sub' }, letterSpacing: 5, x: 170, y: 896, width: 820, height: 64, zIndex: 5, animation: { name: 'fadeIn', duration: 700, delay: 260 }, editable: { content: true } },
      { id: 'nn-note', type: 'text', content: 'HY · OVERPASS 23:59', fontFamily: { $t: 'fonts.latin' }, fontSize: 26, color: { $t: 'colors.neon2' }, letterSpacing: 6, x: 172, y: 984, width: 700, height: 38, zIndex: 5, editable: { content: true } },
      { id: 'nn-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grain(320, 8, 0.6)}")`, opacity: 0.05, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
