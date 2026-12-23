// src/core/templates/tech/hy-iso-platform.ts
// HY 系列 · 等轴悬浮平台（4:5 竖版）｜ 对标 Isometric 3D 渲染 + 柔和投影的当代科技审美
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { isoPlatformsArt } from '../_fx/artP1'

export const hyIsoPlatformTemplates: Template[] = [
  {
    id: 'hy-iso-platform', name: '等轴悬浮平台', version: '1.0.0', category: 'tech',
    tags: ['hy', 'isometric', '3d', 'platform', 'soft shadow', '4:5', 'tech'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23EEF2FF"/><rect x="18" y="30" width="60" height="24" fill="%23A5B4FC" transform="rotate(-16 48 42)"/><rect x="14" y="58" width="66" height="26" fill="%23C4B5FD" transform="rotate(-16 47 71)"/><rect x="20" y="88" width="58" height="22" fill="%2386EFAC" transform="rotate(-16 49 99)"/><rect x="70" y="20" width="16" height="16" fill="%23FB7185" transform="rotate(45 78 28)"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#EEF2FF', options: ['#EEF2FF', '#F5F3FF', '#F0FDFA', '#0F172A'] },
        ink: { label: '文字', default: '#1E1B4B', options: ['#1E1B4B', '#0F172A', '#312E81', '#E0E7FF'] },
        deck1: { label: '平台1', default: '#A5B4FC', options: ['#A5B4FC', '#93C5FD', '#C4B5FD', '#67E8F9'] },
        deck2: { label: '平台2', default: '#C4B5FD', options: ['#C4B5FD', '#A5B4FC', '#FBCFE8', '#5EEAD4'] },
        deck3: { label: '平台3', default: '#86EFAC', options: ['#86EFAC', '#FDE68A', '#99F6E4', '#FDBA74'] },
        accent: { label: '点缀', default: '#FB7185', options: ['#FB7185', '#F59E0B', '#34D399', '#818CF8'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, MONO, HEI]), cjk: fontTok('中文', HEI, [HEI, SANS, MONO]), mono: fontTok('等宽标注', MONO, [MONO, SANS, HEI]) }
    },
    presets: [
      { name: '靛蓝薄雾', colors: { bg: '#EEF2FF', ink: '#1E1B4B', deck1: '#A5B4FC', deck2: '#C4B5FD', deck3: '#86EFAC', accent: '#FB7185' } },
      { name: '雾紫晴天', colors: { bg: '#F5F3FF', ink: '#312E81', deck1: '#93C5FD', deck2: '#A5B4FC', deck3: '#FDE68A', accent: '#F59E0B' } },
      { name: '薄荷玻璃', colors: { bg: '#F0FDFA', ink: '#0F172A', deck1: '#C4B5FD', deck2: '#FBCFE8', deck3: '#99F6E4', accent: '#34D399' } },
      { name: '深海夜航', colors: { bg: '#0F172A', ink: '#E0E7FF', deck1: '#67E8F9', deck2: '#5EEAD4', deck3: '#FDBA74', accent: '#818CF8' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 背景柔光（给等轴渲染打环境光）
      // 第一层平台（最远最小）
      // 第二层平台（中景）
      // 第三层平台（最近最大）
      // 等轴立方体（旋转 45° 的方块 = 菱形顶面）
      // 连接线（等轴结构的支撑感）
      // 顶部标注
      { id: 'ip-scene', type: 'image', src: isoPlatformsArt('#A5B4FC', '#C4B5FD', '#86EFAC', '#FB7185', '#1E1B4B'), objectFit: 'fill', x: 60, y: 132, width: 960, height: 880, zIndex: 2 },
      { id: 'ip-hy', type: 'text', content: 'HY', fontFamily: { $t: 'fonts.mono' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.5, letterSpacing: 4, x: 90, y: 92, width: 220, height: 36, zIndex: 10 },
      { id: 'ip-kicker', type: 'text', content: 'ISOMETRIC  /  SYSTEM 03', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.6, letterSpacing: 2, textAlign: 'right', x: 610, y: 92, width: 410, height: 34, zIndex: 10, animation: { name: 'fadeIn', duration: 600 } },
      // 底部文字组
      { id: 'ip-title', type: 'text', content: 'Layered Systems', fontFamily: { $t: 'fonts.display' }, fontSize: 88, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.08, letterSpacing: -2, x: 90, y: 1070, width: 800, height: 130, zIndex: 10, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 92, max: 132 } } },
      { id: 'ip-sub', type: 'text', content: '顶层写代码，中层存数据，底层跑机器', fontFamily: { $t: 'fonts.cjk' }, fontSize: 30, color: { $t: 'colors.ink' }, opacity: 0.72, x: 90, y: 1190, width: 700, height: 44, zIndex: 10, animation: { name: 'rise', duration: 900, delay: 180 }, editable: { content: true } },
      { id: 'ip-rule', type: 'shape', shapeKind: 'line', x: 90, y: 1040, width: 900, height: 3, fill: { $t: 'colors.ink' }, opacity: 0.18, zIndex: 10 },
      { id: 'ip-meta', type: 'text', content: 'STACKED · HY-03', fontFamily: { $t: 'fonts.mono' }, fontSize: 20, color: { $t: 'colors.ink' }, opacity: 0.5, letterSpacing: 2, textAlign: 'right', x: 640, y: 1196, width: 350, height: 32, zIndex: 10 },
      { id: 'ip-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(300, 21, 0.5)}")`, opacity: 0.035, mixBlendMode: 'multiply', zIndex: 12 }
    ]
  }
]
