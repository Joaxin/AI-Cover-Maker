// src/core/templates/simple/hy4-flow-type.ts
// 一道细瀑布（9:16）：上半深色留白给大字，下半瀑布穿过三层
// 岩石落入水潭。P2 重绘真瀑布（多股水帘/侧瀑/泡沫），主体见 _fx/artP2。
import type { Template } from '@/types/types'
import { HEI, SONG, MONO, fontTok } from '../_fx/common'
import { waterfallP2 } from '../_fx/artP2'

export const hy4FlowTypeTemplates: Template[] = [
  {
    id: 'hy4-flow-type', name: '细瀑布', version: '2.0.0', category: 'simple',
    tags: ['simple', 'waterfall', 'mountain', 'vertical', 'svg', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="160" viewBox="0 0 90 160"><rect width="90" height="160" fill="%2314201A"/><path d="M0 92 L30 76 L62 88 L90 78 L90 160 L0 160 Z" fill="%232E3B34"/><rect x="40" y="74" width="11" height="72" fill="%23DCE9E2"/><ellipse cx="46" cy="150" rx="28" ry="6" fill="%2324352C"/><text x="8" y="30" font-family="Arial" font-size="15" font-weight="800" fill="%23F2EDE0">水往低处</text><text x="8" y="52" font-family="Arial" font-size="15" font-weight="800" fill="%23F2EDE0">人往高处</text></svg>',
    tokens: {
      colors: {
        bg: { label: '夜山', default: '#14201A', options: ['#14201A', '#101B16', '#18251E', '#0E1A14'] },
        ink: { label: '文字', default: '#F2EDE0', options: ['#F2EDE0', '#EDE6D4', '#F5F0E2', '#E8E0CC'] },
        flowA: { label: '水色', default: '#DCE9E2', options: ['#DCE9E2', '#CFE0D6', '#E4EFE8', '#C4D8CC'] },
        flowB: { label: '松色', default: '#3E5A46', options: ['#3E5A46', '#35503E', '#48654E', '#2E4636'] },
        flowC: { label: '朱红', default: '#C8402A', options: ['#C8402A', '#B5452E', '#D14A30', '#A62B1F'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SONG]), mono: fontTok('小字', MONO, [MONO, HEI]) }
    },
    presets: [
      { name: '深山夜色', colors: { bg: '#14201A', ink: '#F2EDE0', flowA: '#DCE9E2', flowB: '#3E5A46', flowC: '#C8402A' } },
      { name: '墨绿更深', colors: { bg: '#101B16', ink: '#EDE6D4', flowA: '#CFE0D6', flowB: '#35503E', flowC: '#B5452E' } },
      { name: '松烟微亮', colors: { bg: '#18251E', ink: '#F5F0E2', flowA: '#E4EFE8', flowB: '#48654E', flowC: '#D14A30' } },
      { name: '夜潭墨色', colors: { bg: '#0E1A14', ink: '#E8E0CC', flowA: '#C4D8CC', flowB: '#2E4636', flowC: '#A62B1F' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ft-art', type: 'image', src: waterfallP2('#F2EDE0', '#C8402A'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'ft-kicker', type: 'text', content: 'FLOW STATE · 第四辑', fontFamily: { $t: 'fonts.mono' }, fontSize: 26, letterSpacing: 5, color: { $t: 'colors.flowA' }, opacity: 0.75, x: 84, y: 96, width: 560, height: 38, zIndex: 4, editable: { content: true } },
      { id: 'ft-title', type: 'text', content: '水往低处\n人往高处', fontFamily: { $t: 'fonts.heading' }, fontSize: 126, fontWeight: '900', lineHeight: 1.22, color: { $t: 'colors.ink' }, x: 80, y: 168, width: 640, height: 340, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 88, max: 156 }, position: true } },
      { id: 'ft-sub', type: 'text', content: '瀑布不赶路，它只是落下来。', fontFamily: { $t: 'fonts.heading' }, fontSize: 36, color: { $t: 'colors.flowA' }, opacity: 0.85, x: 84, y: 528, width: 640, height: 52, zIndex: 4, editable: { content: true, position: true } },
      { id: 'ft-foot', type: 'text', content: 'HY4 · 山里的一道水', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, letterSpacing: 3, color: { $t: 'colors.ink' }, opacity: 0.6, x: 84, y: 1816, width: 440, height: 34, zIndex: 4, editable: { content: true } }
    ]
  }
]
