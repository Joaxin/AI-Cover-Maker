// muse-terminal.ts —— 把日志读成故事（16:9 科技）
// 设计主张：日志行化作三条色带河流（INFO/WARN/ERROR）蜿蜒汇入右侧
// p99 波形山峦，终端窗格在左上吐流（SVG 场景，见 _fx/museArt）；
// 标题压在下半幅，像复盘报告的结论行。
import type { Template } from '@/types/types'
import { MONO, HEI, fontTok } from '../_fx/common'
import { logRiverArt } from '../_fx/museArt'

export const museTerminalTemplates: Template[] = [
  {
    id: 'muse-terminal-log', name: '把日志读成故事', version: '2.0.0', category: 'tech',
    tags: ['muse', 'tech', 'terminal', 'mono', 'dark', 'svg', '16:9'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%230B0F0C"/><path d="M0 26 C50 20 80 34 160 28" stroke="%233DDC84" stroke-width="5" fill="none" opacity="0.7"/><path d="M0 40 C50 46 90 34 160 42" stroke="%23E8B33D" stroke-width="4" fill="none" opacity="0.7"/><path d="M96 90 L118 66 L134 76 L150 58 L160 66 L160 90 Z" fill="%233DDC84" opacity="0.3"/><text x="10" y="76" font-family="Arial" font-size="15" font-weight="800" fill="%23E8F0E9">把日志读成故事</text></svg>',
    tokens: {
      colors: {
        bg: { label: '终端底', default: '#0B0F0C', options: ['#0B0F0C', '#0D1117', '#12100C', '#0A0E0B'] },
        ink: { label: '正文', default: '#E8F0E9', options: ['#E8F0E9', '#E6EDF3', '#F0E9DC', '#E8F0E9'] },
        accent: { label: '光标', default: '#3DDC84', options: ['#3DDC84', '#58A6FF', '#E8B33D', '#3DDC84'] }
      },
      fonts: { mono: fontTok('等宽字', MONO, [MONO, HEI]), heading: fontTok('标题', HEI, [HEI, MONO]) }
    },
    presets: [
      { name: '磷光绿', colors: { bg: '#0B0F0C', ink: '#E8F0E9', accent: '#3DDC84' } },
      { name: '深海蓝', colors: { bg: '#0D1117', ink: '#E6EDF3', accent: '#58A6FF' } },
      { name: '琥珀终端', colors: { bg: '#12100C', ink: '#F0E9DC', accent: '#E8B33D' } },
      { name: '墨绿', colors: { bg: '#0A0E0B', ink: '#E8F0E9', accent: '#3DDC84' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'mt-art', type: 'image', src: logRiverArt('#3DDC84'), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'mt-title', type: 'text', content: '把日志读成故事', fontFamily: { $t: 'fonts.heading' }, fontSize: 148, fontWeight: '900', letterSpacing: 2, color: { $t: 'colors.ink' }, x: 110, y: 716, width: 1300, height: 200, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true } },
      { id: 'mt-sub', type: 'text', content: '一次凌晨三点的故障复盘 · 从第一行 WARN 说起', fontFamily: { $t: 'fonts.mono' }, fontSize: 36, letterSpacing: 2, color: { $t: 'colors.ink' }, opacity: 0.75, x: 114, y: 936, width: 1300, height: 52, zIndex: 4, editable: { content: true } },
      { id: 'mt-cursor', type: 'shape', shapeKind: 'rect', x: 114, y: 1008, width: 26, height: 42, fill: { $t: 'colors.accent' }, zIndex: 4, animation: { name: 'pulse', duration: 1200, iterationCount: 'infinite', easing: 'ease-in-out' } }
    ]
  }
]
