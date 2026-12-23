// src/core/templates/art/hy-clay-tactile.ts —— 软陶研习 Clay Tactile（1:1）
// 木桌上的手捏软陶器物组：陶瓶插花、茶壶、马克杯、叠碗、陶猫（见 _fx/artF.ts clayArt）。
// HY 标记：id / 导出名 / tags 带 hy。
import type { Template } from '@/types/types'
import { HEI, MONO, SANS, SONG, SERIF, grain, fontTok } from '../_fx/trend'
import { clayArt } from '../_fx/artF'

export const hyClayTactileTemplates: Template[] = [
  {
    id: 'hy-clay-tactile', name: '软陶研习', version: '1.0.0', category: 'art',
    tags: ['hy', 'art', 'clay', 'soft tactile', 'handmade', 'pastel', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FBF3EE"/><path d="M28 34 h10 l3 8 c10 6 14 16 10 27 c-4 12 -18 18 -27 12 c-9 -6 -11 -20 -6 -30 c3 -7 6 -11 10 -17 Z" fill="%23DE8FA3"/><circle cx="66" cy="62" r="20" fill="%2393B8A4"/><circle cx="66" cy="62" r="7" fill="%23E3A35C"/><rect x="10" y="88" width="44" height="5" fill="%235A3A40"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#FBF3EE', options: ['#FBF3EE', '#F9F1E6', '#FBF4E9', '#F6EFE4'] },
        clayA: { label: '陶土一', default: '#DE8FA3', options: ['#DE8FA3', '#D98A7A', '#E3A0A8', '#D98FA0'] },
        clayB: { label: '陶土二', default: '#93B8A4', options: ['#93B8A4', '#8FB09A', '#9CBEAC', '#86AC94'] },
        clayC: { label: '陶土三', default: '#E3A35C', options: ['#E3A35C', '#DFA055', '#E8AC66', '#D9984E'] },
        ink: { label: '文字', default: '#5A3A40', options: ['#5A3A40', '#54382E', '#4E3438', '#5C4034'] }
      },
      fonts: { heading: fontTok('标题', HEI, [HEI, SONG, SERIF]), mono: fontTok('小字', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '陶土粉', colors: { bg: '#FBF3EE', clayA: '#DE8FA3', clayB: '#93B8A4', clayC: '#E3A35C', ink: '#5A3A40' } },
      { name: '杏仁奶', colors: { bg: '#F9F1E6', clayA: '#D98A7A', clayB: '#8FB09A', clayC: '#DFA055', ink: '#54382E' } },
      { name: '榛果暖', colors: { bg: '#FBF4E9', clayA: '#E3A0A8', clayB: '#9CBEAC', clayC: '#E8AC66', ink: '#4E3438' } },
      { name: '燕麦白', colors: { bg: '#F6EFE4', clayA: '#D98FA0', clayB: '#86AC94', clayC: '#D9984E', ink: '#5C4034' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 软陶器物主体（等比缩放，底部留标题区）
      { id: 'cl-art', type: 'image', src: clayArt(), x: 80, y: -6, width: 920, height: 920, objectFit: 'fill', zIndex: 2, editable: { position: true, size: { type: 'scale' } } },
      { id: 'cl-kicker', type: 'text', content: 'CLAY STUDY · 手捏软陶', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.65, letterSpacing: 6, x: 96, y: 926, width: 640, height: 32, zIndex: 8, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'cl-title', type: 'text', content: '软陶研习', fontFamily: { $t: 'fonts.heading' }, fontSize: 76, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 8, x: 92, y: 962, width: 560, height: 100, zIndex: 8, animation: { name: 'fadeInUp', duration: 900, delay: 160 }, editable: { content: true, fontSize: { type: 'range', min: 58, max: 92 } } },
      { id: 'cl-sub', type: 'text', content: '把柔软，捏成器物。', fontFamily: { $t: 'fonts.heading' }, fontSize: 30, color: { $t: 'colors.ink' }, opacity: 0.8, letterSpacing: 3, textAlign: 'right', x: 600, y: 992, width: 384, height: 44, zIndex: 8, animation: { name: 'rise', duration: 800, delay: 320 }, editable: { content: true } },
      { id: 'cl-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1080, background: `url("${grain(300, 5, 0.55)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 20 }
    ]
  }
]
