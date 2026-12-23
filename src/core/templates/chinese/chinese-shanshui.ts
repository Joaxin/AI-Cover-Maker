// src/core/templates/chinese/chinese-shanshui.ts —— 青绿山水（层叠峰峦见 _fx/artC）
import { BRUSH, KAITI, SONG, fontTok } from '../_fx/common'
import { shanshuiArt } from '../_fx/artC'
import type { Template } from '@/types/types'

export const chineseShanshuiTemplate: Template = {
  id: 'chinese-blue-green-shanshui', name: '青绿山水千里意', version: '2.0.0', category: 'chinese', tags: ['chinese', 'landscape', 'shanshui', 'teal'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F3EFE4"/><circle cx="80" cy="20" r="9" fill="%23E8C87A"/><path d="M0 62 L16 34 L30 54 L44 28 L60 56 L76 38 L100 60 L100 100 L0 100 Z" fill="%234E968A"/><path d="M0 80 L22 54 L42 76 L62 50 L84 78 L100 64 L100 100 L0 100 Z" fill="%231F6B5E"/><text x="8" y="24" font-family="serif" font-size="13" font-weight="700" fill="%23144A40">只此青绿</text></svg>',
  tokens: {
    colors: {
      bg: { label: '绢素', default: '#F3EFE4', options: ['#F3EFE4', '#EFE9D9', '#F7F3EA', '#EDE8DA'] },
      primary: { label: '石青', default: '#144A40', options: ['#144A40', '#0F766E', '#1F574C', '#115E59'] },
      accent: { label: '赭金', default: '#9C5A14', options: ['#9C5A14', '#B45309', '#8A4F10', '#A86A1E'] },
      ink: { label: '题跋墨色', default: '#2E3A36', options: ['#2E3A36', '#3E4A42', '#26231D', '#33413A'] },
      seal: { label: '印泥朱', default: '#991B1B', options: ['#991B1B', '#A63A2E', '#8C2B23', '#B23A2E'] }
    },
    fonts: { heading: fontTok('标题字体', BRUSH, [BRUSH, SONG, KAITI]) }
  },
  presets: [
    { name: '千里青绿', colors: { bg: '#F3EFE4', primary: '#144A40', accent: '#9C5A14', ink: '#2E3A36', seal: '#991B1B' } },
    { name: '石青绢本', colors: { bg: '#EFE9D9', primary: '#0F766E', accent: '#B45309', ink: '#3E4A42', seal: '#A63A2E' } },
    { name: '雨过天青', colors: { bg: '#F7F3EA', primary: '#1F574C', accent: '#8A4F10', ink: '#26231D', seal: '#8C2B23' } },
    { name: '层峦流金', colors: { bg: '#EDE8DA', primary: '#115E59', accent: '#A86A1E', ink: '#33413A', seal: '#B23A2E' } }
  ],
  canvas: {
    virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000,
    backgroundColor: { $t: 'colors.bg' }
  },
  elements: [
    { id: 'landscape', type: 'image', src: shanshuiArt(), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1100 } },
    { id: 'title-main', type: 'text', content: '只此青绿', fontFamily: { $t: 'fonts.heading' }, fontSize: 118, fontWeight: '700', letterSpacing: 12, color: { $t: 'colors.primary' }, x: 66, y: 62, width: 560, height: 162, zIndex: 5, animation: { name: 'fadeInUp', duration: 1000 }, editable: { content: true } },
    { id: 'title-sub', type: 'text', content: '山远天低 · 烟云苍翠', fontFamily: { $t: 'fonts.heading' }, fontSize: 38, letterSpacing: 6, color: { $t: 'colors.ink' }, opacity: 0.85, x: 74, y: 232, width: 520, height: 56, zIndex: 5, editable: { content: true } },
    { id: 'footer-poem', type: 'text', content: '江流天地外，山色有无中', fontFamily: { $t: 'fonts.heading' }, fontSize: 44, fontWeight: '700', letterSpacing: 8, textAlign: 'center', color: { $t: 'colors.ink' }, x: 150, y: 922, width: 700, height: 64, zIndex: 5, editable: { content: true } },
    { id: 'seal-small', type: 'shape', shapeKind: 'rect', x: 880, y: 906, width: 72, height: 72, borderRadius: 7, fill: { $t: 'colors.seal' }, zIndex: 5 },
    { id: 'seal-char', type: 'text', content: '青\n绿', fontFamily: { $t: 'fonts.heading' }, fontSize: 30, fontWeight: '700', lineHeight: 1.15, textAlign: 'center', color: '#F3EFE4', x: 880, y: 912, width: 72, height: 62, zIndex: 6, editable: { content: true } }
  ]
}
