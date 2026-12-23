import type { Template } from '@/types/types'
import { KAITI, SONG, SYSTEM_UI, fontTok, SANS, SERIF } from '../_fx/common'
import { sakuraPosterArt } from '../_fx/artB'

// 9:16 竖版樱花海报：樱花大树下少女伸手接花瓣，河堤与教学楼钟楼作远景
// （SVG 场景见 _fx/artB sakuraPosterArt；片名为原创，不借用既有作品）
export const acgSakuraPoster: Template = {
  id: 'acg-sakura-poster', name: '樱花季·竖版海报', version: '2.0.0', category: 'acg', tags: ['acg', 'anime', 'sakura', 'portrait', '9:16'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="160" viewBox="0 0 90 160"><rect width="90" height="160" fill="%23D8EEF8"/><circle cx="64" cy="44" r="30" fill="%23F9C6DA"/><circle cx="40" cy="56" r="22" fill="%23F6A8C4"/><rect y="126" width="90" height="34" fill="%238FBF7A"/><circle cx="40" cy="104" r="10" fill="%23FFE3D0"/><path d="M28 112 h24 l6 26 h-36 Z" fill="%233E5A8A"/><text x="8" y="30" font-family="Arial" font-size="14" font-weight="900" fill="%23831443">樱花落在</text><text x="8" y="50" font-family="Arial" font-size="14" font-weight="900" fill="%23831443">肩上</text></svg>',
  tokens: {
    colors: {
      bg: { label: '底色', default: '#D8EEF8', options: ['#D8EEF8', '#FDE7F1', '#E3F2F8', '#FBE3EE'] },
      primary: { label: '主色', default: '#831843', options: ['#831843', '#9D174D', '#7A1E3E', '#8A2E4E'] },
      accent: { label: '强调', default: '#E84A6E', options: ['#E84A6E', '#F472B6', '#DB2777', '#F28BA8'] }
    },
    fonts: { heading: fontTok('标题字体', KAITI, [KAITI, SONG, SYSTEM_UI]) }
  },
  presets: [
    { name: '春樱', colors: { bg: '#D8EEF8', primary: '#831843', accent: '#E84A6E' } },
    { name: '粉樱', colors: { bg: '#FDE7F1', primary: '#9D174D', accent: '#F472B6' } },
    { name: '晨樱', colors: { bg: '#E3F2F8', primary: '#7A1E3E', accent: '#DB2777' } },
    { name: '晚樱', colors: { bg: '#FBE3EE', primary: '#8A2E4E', accent: '#F28BA8' } }
  ],
  canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'art', type: 'image', src: sakuraPosterArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
    { id: 'season-badge', type: 'shape', shapeKind: 'rect', x: 84, y: 96, width: 268, height: 62, fill: { $t: 'colors.accent' }, borderRadius: 31, zIndex: 4 },
    { id: 'season-text', type: 'text', content: 'SPRING 2026', fontFamily: SANS, fontSize: 27, fontWeight: '700', color: '#FFFFFF', letterSpacing: 4, textAlign: 'center', x: 84, y: 112, width: 268, height: 36, zIndex: 5, editable: { content: true } },
    { id: 'title-main', type: 'text', content: '樱花落在\n肩上', fontFamily: { $t: 'fonts.heading' }, fontSize: 138, fontWeight: '900', color: { $t: 'colors.primary' }, letterSpacing: 8, lineHeight: 1.22, x: 80, y: 196, width: 620, height: 360, zIndex: 6, shadow: { color: 'rgba(255,255,255,0.65)', blur: 18, offsetX: 0, offsetY: 4 }, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 168 }, position: true } },
    { id: 'title-en', type: 'text', content: 'PETALS ON HER SHOULDER', fontFamily: SERIF, fontSize: 29, color: { $t: 'colors.accent' }, letterSpacing: 4, x: 88, y: 566, width: 720, height: 42, zIndex: 6, editable: { content: true } },
    { id: 'tagline', type: 'text', content: '接住一片花瓣，就接住了整个春天', fontFamily: { $t: 'fonts.heading' }, fontSize: 40, fontWeight: '700', color: '#FFFFFF', x: 84, y: 1806, width: 860, height: 56, zIndex: 6, shadow: { color: 'rgba(46,74,42,0.6)', blur: 14, offsetX: 0, offsetY: 3 }, editable: { content: true, position: true } }
  ]
}
