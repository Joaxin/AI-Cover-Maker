// src/core/templates/chinese/chinese-dunhuang.ts —— 敦煌飞天（SVG 壁画主体见 _fx/artC）
import { BRUSH, KAITI, SONG, fontTok } from '../_fx/common'
import { dunhuangArt } from '../_fx/artC'
import type { Template } from '@/types/types'

export const chineseDunhuangTemplate: Template = {
  id: 'chinese-dunhuang-apsara', name: '敦煌飞天绮梦', version: '2.0.0', category: 'chinese', tags: ['chinese', 'dunhuang', 'apsara', 'mural'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%236B4423"/><circle cx="66" cy="28" r="15" fill="none" stroke="%23E8C87A" stroke-width="2.4"/><circle cx="66" cy="28" r="7" fill="%23E8B98A"/><path d="M58 40 Q40 58 22 76 Q44 80 60 62 Q70 50 66 40 Z" fill="%232E7A6B"/><path d="M60 36 Q34 24 16 34" fill="none" stroke="%23B23A2E" stroke-width="5" stroke-linecap="round"/><text x="8" y="94" font-family="serif" font-size="12" font-weight="700" fill="%23FDE68A">飞天散花</text></svg>',
  tokens: {
    colors: {
      bg: { label: '壁砂', default: '#6B4423', options: ['#6B4423', '#5C3A1E', '#7D5230', '#63401F'] },
      primary: { label: '鎏金', default: '#FDE68A', options: ['#FDE68A', '#FEF3C7', '#F6CE54', '#FBE9B8'] },
      accent: { label: '石绿', default: '#7FC8B8', options: ['#7FC8B8', '#A7F3D0', '#8FD0C0', '#6BB8A6'] },
      extra: { label: '朱砂', default: '#F0A090', options: ['#F0A090', '#F2B8A0', '#E88F7A', '#F6C4B0'] }
    },
    fonts: { heading: fontTok('标题字体', BRUSH, [BRUSH, SONG, KAITI]) }
  },
  presets: [
    { name: '石壁流沙', colors: { bg: '#6B4423', primary: '#FDE68A', accent: '#7FC8B8', extra: '#F0A090' } },
    { name: '深窟鎏金', colors: { bg: '#5C3A1E', primary: '#FEF3C7', accent: '#A7F3D0', extra: '#F2B8A0' } },
    { name: '赭壁金粉', colors: { bg: '#7D5230', primary: '#F6CE54', accent: '#8FD0C0', extra: '#E88F7A' } },
    { name: '夜窟流金', colors: { bg: '#63401F', primary: '#FBE9B8', accent: '#6BB8A6', extra: '#F6C4B0' } }
  ],
  canvas: {
    virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000,
    backgroundColor: { $t: 'colors.bg' }
  },
  elements: [
    { id: 'mural', type: 'image', src: dunhuangArt(), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1100 } },
    { id: 'colophon', type: 'text', content: '天\n衣\n飞\n扬\n满\n壁\n风\n动', fontFamily: { $t: 'fonts.heading' }, fontSize: 40, lineHeight: 1.3, textAlign: 'center', color: { $t: 'colors.primary' }, opacity: 0.92, x: 896, y: 330, width: 56, height: 430, zIndex: 5, editable: { content: true } },
    { id: 'title-main', type: 'text', content: '飞天散花', fontFamily: { $t: 'fonts.heading' }, fontSize: 104, fontWeight: '700', letterSpacing: 10, color: { $t: 'colors.primary' }, x: 72, y: 812, width: 520, height: 140, zIndex: 5, shadow: { offsetX: 0, offsetY: 4, blur: 14, color: 'rgba(46,28,12,0.7)' }, animation: { name: 'fadeInUp', duration: 1000 }, editable: { content: true } },
    { id: 'title-sub', type: 'text', content: '莫高窟第 320 窟 · 画工未留名', fontFamily: { $t: 'fonts.heading' }, fontSize: 32, letterSpacing: 3, color: { $t: 'colors.accent' }, x: 78, y: 938, width: 560, height: 48, zIndex: 5, editable: { content: true } },
    { id: 'cave-note', type: 'text', content: '窟内请关掉闪光灯', fontFamily: { $t: 'fonts.heading' }, fontSize: 28, letterSpacing: 3, textAlign: 'right', color: { $t: 'colors.extra' }, opacity: 0.9, x: 600, y: 86, width: 330, height: 42, zIndex: 5, editable: { content: true } },
    { id: 'seal-frame', type: 'shape', shapeKind: 'rect', x: 872, y: 856, width: 84, height: 84, borderRadius: 8, fill: '#A63A2E', zIndex: 5 },
    { id: 'seal-char', type: 'text', content: '莫\n高', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '700', lineHeight: 1.15, textAlign: 'center', color: '#FDE68A', x: 872, y: 864, width: 84, height: 72, zIndex: 6, editable: { content: true } }
  ]
}
