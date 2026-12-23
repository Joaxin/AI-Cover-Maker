import type { Template } from '@/types/types'
import { KAITI, SYSTEM_UI, fontTok, SANS } from '../_fx/common'
import { kawaiiPastelArt } from '../_fx/artB'

// 9:16 马卡龙可爱贴纸：双马尾少女抱巨型草莓芭菲，甜品店遮阳棚 + 贴纸圆
// （SVG 场景见 _fx/artB kawaiiPastelArt）
export const acgKawaiiPastel: Template = {
  id: 'acg-kawaii-pastel', name: '马卡龙可爱贴纸', version: '2.0.0', category: 'acg', tags: ['acg', 'kawaii', 'pastel', 'sticker', '9:16'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="160" viewBox="0 0 90 160"><rect width="90" height="160" fill="%23FCE7F3"/><rect width="90" height="18" fill="%23F9A8D4"/><circle cx="45" cy="76" r="34" fill="%23FFFFFF"/><circle cx="45" cy="62" r="15" fill="%23FFE3D0"/><path d="M30 60 a15 15 0 0 1 30 0 l-4 -6 h-22 Z" fill="%238A4A5E"/><path d="M32 84 h26 l-5 22 h-16 Z" fill="%23F9A8D4"/><text x="45" y="140" font-family="Arial" font-size="13" font-weight="900" fill="%23DB2777" text-anchor="middle">今日份元气</text></svg>',
  tokens: {
    colors: {
      bg: { label: '底色', default: '#FCE7F3', options: ['#FCE7F3', '#FDE7F1', '#FFF0F5', '#FBE3EE'] },
      primary: { label: '主色', default: '#DB2777', options: ['#DB2777', '#C2185B', '#E84A6E', '#B83A5E'] },
      accent: { label: '辅色', default: '#F9A8D4', options: ['#F9A8D4', '#F472B6', '#FBCFE8', '#F28BA8'] }
    },
    fonts: { heading: fontTok('标题', KAITI, [KAITI, SYSTEM_UI]) }
  },
  presets: [
    { name: '草莓牛奶', colors: { bg: '#FCE7F3', primary: '#DB2777', accent: '#F9A8D4' } },
    { name: '覆盆子酱', colors: { bg: '#FDE7F1', primary: '#C2185B', accent: '#F472B6' } },
    { name: '樱桃奶油', colors: { bg: '#FFF0F5', primary: '#E84A6E', accent: '#FBCFE8' } },
    { name: '玫瑰糖霜', colors: { bg: '#FBE3EE', primary: '#B83A5E', accent: '#F28BA8' } }
  ],
  canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'art', type: 'image', src: kawaiiPastelArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
    { id: 'kicker', type: 'text', content: 'KAWAII DAILY · VOL.03', fontFamily: SANS, fontSize: 30, fontWeight: '700', color: { $t: 'colors.primary' }, opacity: 0.85, letterSpacing: 8, textAlign: 'center', x: 190, y: 262, width: 700, height: 44, zIndex: 6, editable: { content: true } },
    { id: 'title-main', type: 'text', content: '今日份元气', fontFamily: { $t: 'fonts.heading' }, fontSize: 116, fontWeight: '900', color: { $t: 'colors.primary' }, letterSpacing: 8, textAlign: 'center', x: 110, y: 1410, width: 860, height: 164, zIndex: 6, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 72, max: 140 }, position: true } },
    { id: 'hook', type: 'text', content: '草莓芭菲吃到一半，心情先满格了', fontFamily: KAITI, fontSize: 38, color: { $t: 'colors.primary' }, opacity: 0.8, textAlign: 'center', x: 110, y: 1596, width: 860, height: 54, zIndex: 6, editable: { content: true } },
    { id: 'badge', type: 'shape', shapeKind: 'rect', x: 340, y: 1708, width: 400, height: 72, fill: '#FFFFFF', opacity: 0.92, borderRadius: 36, border: { color: { $t: 'colors.accent' }, width: 3, style: 'solid' }, zIndex: 6 },
    { id: 'badge-t', type: 'text', content: '今日份 · 甜甜', fontFamily: { $t: 'fonts.heading' }, fontSize: 37, fontWeight: '700', color: { $t: 'colors.primary' }, textAlign: 'center', x: 340, y: 1724, width: 400, height: 44, zIndex: 7, editable: { content: true } },
    { id: 'vlabel', type: 'text', content: '元\n气\n满\n分', fontFamily: KAITI, fontSize: 29, color: { $t: 'colors.primary' }, opacity: 0.45, lineHeight: 1.8, x: 972, y: 760, width: 36, height: 220, zIndex: 6, editable: { content: true } }
  ]
}
