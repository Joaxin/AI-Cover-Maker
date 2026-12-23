// src/core/templates/art/trend-collage-tear.ts
// 当红趋势批 → 归入「艺术风」（art）｜ maximalist 撕纸拼贴（3:4）
// 碎片内有真内容：版画太阳、夜城市、眼睛与花、邮票、票根、地图（见 _fx/artF.ts collageArt）。
import type { Template } from '@/types/types'
import { HEI, SONG, MONO, IMPACT, grainSoft, fontTok } from '../_fx/trend'
import { collageArt } from '../_fx/artF'

export const trendCollageTearTemplates: Template[] = [
  {
    id: 'trend-collage-tear', name: '撕纸拼贴海报', version: '1.0.0', category: 'art',
    tags: ['trend', 'collage', 'maximalist', 'torn paper', 'mixed media', '3:4'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="133" viewBox="0 0 100 133"><rect width="100" height="133" fill="%23EDE7DA"/><polygon points="8,26 92,20 88,58 12,62" fill="%23D92B3A"/><circle cx="72" cy="38" r="11" fill="%23F2C230"/><polygon points="14,64 90,60 94,94 18,98" fill="%231D4ED8"/><rect x="24" y="74" width="8" height="20" fill="%2312275E"/><rect x="40" y="68" width="8" height="26" fill="%2312275E"/><rect x="12" y="104" width="52" height="8" fill="%2317140F"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底板', default: '#EDE7DA', options: ['#EDE7DA', '#F0E9D8', '#EAE2D0', '#F2EBDC'] },
        ink: { label: '墨', default: '#17140F', options: ['#17140F', '#1E1A14', '#141210', '#241E16'] },
        paperA: { label: '撕片 A', default: '#D92B3A', options: ['#D92B3A', '#CE2836', '#E03340', '#C42432'] },
        paperB: { label: '撕片 B', default: '#1D4ED8', options: ['#1D4ED8', '#1A46C4', '#2456E0', '#1E4AC8'] }
      },
      fonts: { latin: fontTok('英文拼贴体', '"Times New Roman", Didot, "Bodoni MT", Georgia, serif', ['"Times New Roman", Didot, "Bodoni MT", Georgia, serif', IMPACT, MONO]), cjk: fontTok('中文体', SONG, [SONG, HEI, MONO]) }
    },
    presets: [
      { name: '红蓝撞色', colors: { bg: '#EDE7DA', ink: '#17140F', paperA: '#D92B3A', paperB: '#1D4ED8' } },
      { name: '旧报纸红蓝', colors: { bg: '#F0E9D8', ink: '#1E1A14', paperA: '#CE2836', paperB: '#1A46C4' } },
      { name: '复印机红蓝', colors: { bg: '#EAE2D0', ink: '#141210', paperA: '#E03340', paperB: '#2456E0' } },
      { name: '杂志内页', colors: { bg: '#F2EBDC', ink: '#241E16', paperA: '#C42432', paperB: '#1E4AC8' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1440, defaultWidth: 1080, defaultHeight: 1440, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cc-hairline', type: 'shape', shapeKind: 'rect', x: 48, y: 48, width: 984, height: 1344, fill: 'transparent', border: { width: 2, color: { $t: 'colors.ink' } }, opacity: 0.3, zIndex: 2 },
      // 撕纸拼贴主体（等比缩放，顶部留 kicker、底部留注脚）
      { id: 'cc-art', type: 'image', src: collageArt(), x: 67, y: 96, width: 945, height: 1260, objectFit: 'fill', zIndex: 3, editable: { position: true, size: { type: 'scale' } } },
      { id: 'cc-kicker', type: 'text', content: 'MAXIMALIST / 拼贴 · 叠层 · 失控', fontFamily: { $t: 'fonts.cjk' }, fontSize: 25, color: { $t: 'colors.ink' }, opacity: 0.72, letterSpacing: 4, x: 84, y: 62, width: 900, height: 36, zIndex: 8, animation: { name: 'fadeIn', duration: 700 } },
      { id: 'cc-h1', type: 'text', content: 'MORE\nIS\nMORE', fontFamily: { $t: 'fonts.latin' }, fontSize: 138, fontWeight: '700', color: '#F8F2E2', lineHeight: 0.98, letterSpacing: -2, x: 118, y: 286, width: 620, height: 420, zIndex: 6, rotation: -2, animation: { name: 'inkReveal', duration: 1200 }, editable: { content: true, fontSize: { type: 'range', min: 100, max: 168 } } },
      { id: 'cc-h1b', type: 'text', content: '多多', fontFamily: { $t: 'fonts.cjk' }, fontSize: 132, fontWeight: '900', color: '#F8F2E2', letterSpacing: 14, x: 596, y: 700, width: 440, height: 170, zIndex: 7, rotation: 3, animation: { name: 'slideUpFade', duration: 900, delay: 300 }, editable: { content: true } },
      { id: 'cc-cn', type: 'text', content: '元素越多，越要有一根主线。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 2, x: 84, y: 1368, width: 700, height: 48, zIndex: 8, editable: { content: true } },
      { id: 'cc-foot', type: 'text', content: '撕纸 · 胶带 · 再撕一次', fontFamily: { $t: 'fonts.cjk' }, fontSize: 24, color: { $t: 'colors.ink' }, opacity: 0.6, letterSpacing: 2, textAlign: 'right', x: 600, y: 1376, width: 396, height: 36, zIndex: 8, editable: { content: true } },
      { id: 'cc-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1440, background: `url("${grainSoft(300, 21, 0.7)}")`, opacity: 0.1, mixBlendMode: 'multiply', zIndex: 10 }
    ]
  }
]
