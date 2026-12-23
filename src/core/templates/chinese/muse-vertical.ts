// muse-vertical.ts —— 松下听泉（4:5）
// 设计主张：右起竖排诗句 + 一整幅 SVG 水墨场景——老松、远山、雾带、
// 溪流涟漪与飞鸟（见 _fx/museArt），小印压右下，不再依赖照片。
import type { Template } from '@/types/types'
import { SONG, BRUSH, fontTok } from '../_fx/common'
import { pineSpringArt } from '../_fx/museArt'

const vert = (s: string) => s.split('').join('\n')

export const museVerticalTemplates: Template[] = [
  {
    id: 'muse-vertical', name: '松下听泉', version: '2.0.0', category: 'chinese',
    tags: ['muse', 'chinese', 'vertical', 'poetry', 'svg', 'ink', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="135" viewBox="0 0 108 135"><rect width="108" height="135" fill="%23F3EEE3"/><path d="M0 84 L36 62 L66 78 L108 64 L108 135 L0 135 Z" fill="%234A5D43"/><path d="M28 128 C24 100 34 88 28 66" stroke="%233B3128" stroke-width="5" fill="none"/><circle cx="28" cy="58" r="17" fill="%232E4034"/><path d="M58 135 C66 116 52 108 64 94" stroke="%23DCE5DA" stroke-width="7" fill="none"/><text x="90" y="24" font-family="serif" font-size="13" font-weight="700" fill="%2326231D">山</text><text x="90" y="42" font-family="serif" font-size="13" font-weight="700" fill="%2326231D">中</text><rect x="84" y="106" width="15" height="15" fill="%23A62B1F"/></svg>',
    tokens: {
      colors: {
        bg: { label: '宣纸', default: '#F3EEE3', options: ['#F3EEE3', '#EFE7D8', '#F7F3EA', '#EDE8DA'] },
        ink: { label: '墨色', default: '#26231D', options: ['#26231D', '#1F2420', '#33291F', '#2A2E26'] },
        seal: { label: '印泥', default: '#A62B1F', options: ['#A62B1F', '#8C2B23', '#B5452E', '#C8402A'] }
      },
      fonts: { heading: fontTok('诗句', SONG, [SONG, BRUSH]) }
    },
    presets: [
      { name: '宣纸松烟', colors: { bg: '#F3EEE3', ink: '#26231D', seal: '#A62B1F' } },
      { name: '冷宣青墨', colors: { bg: '#F7F3EA', ink: '#1F2420', seal: '#8C2B23' } },
      { name: '旧笺赭印', colors: { bg: '#EFE7D8', ink: '#33291F', seal: '#B5452E' } },
      { name: '灰宣', colors: { bg: '#EDE8DA', ink: '#2A2E26', seal: '#C8402A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'mv-art', type: 'image', src: pineSpringArt('#26231D', '#A62B1F'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 1100 } },
      { id: 'mv-line-1', type: 'text', content: vert('山中无历日'), fontFamily: { $t: 'fonts.heading' }, fontSize: 96, fontWeight: '900', lineHeight: 1.18, textAlign: 'center', color: { $t: 'colors.ink' }, x: 884, y: 96, width: 120, height: 590, zIndex: 4, animation: { name: 'fadeInUp', duration: 1000 }, editable: { content: true } },
      { id: 'mv-line-2', type: 'text', content: vert('寒尽不知年'), fontFamily: { $t: 'fonts.heading' }, fontSize: 96, fontWeight: '900', lineHeight: 1.18, textAlign: 'center', color: { $t: 'colors.ink' }, x: 744, y: 96, width: 120, height: 590, zIndex: 4, animation: { name: 'fadeInUp', duration: 1000, delay: 180 }, editable: { content: true } },
      { id: 'mv-attr', type: 'text', content: vert('唐太上隐者答人'), fontFamily: { $t: 'fonts.heading' }, fontSize: 30, lineHeight: 1.35, letterSpacing: 2, textAlign: 'center', color: { $t: 'colors.ink' }, opacity: 0.68, x: 658, y: 104, width: 48, height: 360, zIndex: 4 },
      { id: 'mv-cap', type: 'text', content: '松下听泉 · 山居小记', fontFamily: { $t: 'fonts.heading' }, fontSize: 28, letterSpacing: 6, color: '#EDE6D6', opacity: 0.85, x: 72, y: 1278, width: 480, height: 42, zIndex: 4, editable: { content: true } },
      { id: 'mv-seal', type: 'shape', shapeKind: 'rect', x: 884, y: 1146, width: 104, height: 104, borderRadius: 10, fill: { $t: 'colors.seal' }, zIndex: 4, animation: { name: 'fadeIn', duration: 800, delay: 500 } },
      { id: 'mv-seal-text', type: 'text', content: '听\n泉', fontFamily: { $t: 'fonts.heading' }, fontSize: 40, fontWeight: '900', lineHeight: 1.12, textAlign: 'center', color: '#F3EEE3', x: 884, y: 1156, width: 104, height: 96, zIndex: 5, editable: { content: true } }
    ]
  }
]
