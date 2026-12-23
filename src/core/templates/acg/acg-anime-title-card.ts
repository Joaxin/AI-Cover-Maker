import type { Template } from '@/types/types'
import { KAITI, SONG, SYSTEM_UI, fontTok, SANS, SERIF } from '../_fx/common'
import { titleCardArt } from '../_fx/artB'

// 16:9 横版动画标题卡：海边车站黄昏，制服少女提包立于站台，风铃特写压右上
// （SVG 场景见 _fx/artB titleCardArt，标题区留左半幅天空）
export const acgAnimeTitleCard: Template = {
  id: 'acg-anime-title-card', name: '动画标题卡·横版', version: '2.0.0', category: 'acg', tags: ['acg', 'anime', 'title', 'landscape', '16:9'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="178" height="100" viewBox="0 0 178 100"><rect width="178" height="100" fill="%23E8875B"/><rect width="178" height="46" fill="%232E3A67"/><circle cx="126" cy="64" r="15" fill="%23FFE9B0"/><rect y="72" width="178" height="28" fill="%233B3348"/><circle cx="140" cy="44" r="9" fill="%23FFE3D0"/><path d="M128 52 h24 l6 34 h-36 Z" fill="%232E3A67"/><text x="10" y="40" font-family="Arial" font-size="17" font-weight="900" fill="%23FFFFFF">夏日回响</text><rect x="10" y="50" width="42" height="4" fill="%23F472B6"/></svg>',
  tokens: {
    colors: {
      primary: { label: '标题', default: '#FFFFFF', options: ['#FFFFFF', '#FFF6E8', '#FEF9C3', '#FFE9E4'] },
      accent: { label: '强调', default: '#F472B6', options: ['#F472B6', '#FB7185', '#F2C230', '#E84A6E'] }
    },
    fonts: { heading: fontTok('标题字体', KAITI, [KAITI, SONG, SYSTEM_UI]) }
  },
  presets: [
    { name: '暮色樱粉', colors: { primary: '#FFFFFF', accent: '#F472B6' } },
    { name: '晚霞珊瑚', colors: { primary: '#FFF6E8', accent: '#FB7185' } },
    { name: '落日金', colors: { primary: '#FEF9C3', accent: '#F2C230' } },
    { name: '蔷薇夜', colors: { primary: '#FFE9E4', accent: '#E84A6E' } }
  ],
  canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: '#2E3A67' },
  elements: [
    { id: 'art', type: 'image', src: titleCardArt(), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
    { id: 'episode-tag', type: 'shape', shapeKind: 'rect', x: 120, y: 150, width: 452, height: 58, fill: 'rgba(24,20,44,0.55)', border: { color: { $t: 'colors.accent' }, width: 2, style: 'solid' }, borderRadius: 29, zIndex: 4 },
    { id: 'episode-text', type: 'text', content: 'EP.12 · 海边的风铃', fontFamily: SANS, fontSize: 26, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, textAlign: 'center', x: 120, y: 165, width: 452, height: 34, zIndex: 5, editable: { content: true } },
    { id: 'title-main', type: 'text', content: '夏日回响', fontFamily: { $t: 'fonts.heading' }, fontSize: 196, fontWeight: '900', color: { $t: 'colors.primary' }, letterSpacing: 16, x: 112, y: 250, width: 1060, height: 262, zIndex: 5, shadow: { color: 'rgba(24,20,44,0.55)', blur: 26, offsetX: 0, offsetY: 8 }, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 110, max: 240 }, position: true } },
    { id: 'title-rule', type: 'shape', shapeKind: 'rect', x: 126, y: 536, width: 300, height: 7, fill: { $t: 'colors.accent' }, zIndex: 5 },
    { id: 'title-en', type: 'text', content: 'ECHOES OF SUMMER', fontFamily: SERIF, fontSize: 42, color: { $t: 'colors.primary' }, letterSpacing: 11, x: 126, y: 566, width: 980, height: 58, zIndex: 5, animation: { name: 'fadeIn', duration: 900, delay: 300 }, editable: { content: true } },
    { id: 'hook', type: 'text', content: '风铃响起时，她还在站台等最后一班车', fontFamily: SONG, fontSize: 38, color: { $t: 'colors.primary' }, opacity: 0.92, x: 126, y: 664, width: 920, height: 54, zIndex: 5, animation: { name: 'fadeIn', duration: 900, delay: 500 }, editable: { content: true, position: true } },
    { id: 'credit-line', type: 'text', content: '海雾动画 · 夏日企划', fontFamily: SONG, fontSize: 25, color: { $t: 'colors.primary' }, opacity: 0.65, letterSpacing: 3, x: 126, y: 986, width: 700, height: 36, zIndex: 5, editable: { content: true } },
    { id: 'cel-frame', type: 'shape', shapeKind: 'rect', x: 40, y: 40, width: 1840, height: 1000, fill: 'transparent', border: { color: { $t: 'colors.primary' }, width: 4, style: 'solid' }, borderRadius: 4, opacity: 0.75, zIndex: 8 }
  ]
}
