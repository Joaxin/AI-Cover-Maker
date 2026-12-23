// src/core/templates/nature/nature-extra.ts —— 自然风（5 个）
import { SERIF, SONG, fontTok, IMPACT_SANS, SONG_ST, KAITI, COURIER } from '../_fx/common'
import { terrazzoJournalArt } from '../_fx/artK'
import { mountainMistArt, pressedLeafArt, forestLightArt, oceanWavesArt } from '../_fx/artP5'
import type { Template } from '@/types/types'

// 层叠山峦
const MOUNTAIN_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 360"><path d="M0 360 L0 210 L150 90 L260 200 L360 120 L470 250 L560 160 L700 300 L820 180 L1000 330 L1000 360 Z" fill="%232f5d50" opacity="0.9"/><path d="M0 360 L0 280 L120 190 L250 300 L400 200 L540 320 L680 230 L830 340 L1000 260 L1000 360 Z" fill="%2340786a" opacity="0.75"/><path d="M144 208 L150 90 L156 208 Z" fill="%23eef7f2" opacity="0.9"/><path d="M354 138 L360 120 L367 138 Z" fill="%23eef7f2" opacity="0.8"/></svg>'

// 叶片标本
const LEAF_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 340"><path d="M110 10 Q 210 110 110 310 Q 10 110 110 10 Z" fill="none" stroke="%233f6212" stroke-width="5"/><path d="M110 10 Q 210 110 110 310 Q 10 110 110 10 Z" fill="%2365a30d" opacity="0.22"/><path d="M110 40 L110 300" stroke="%233f6212" stroke-width="3.5"/><g stroke="%233f6212" stroke-width="2.5" fill="none"><path d="M110 90 L60 130 M110 90 L160 130 M110 140 L50 186 M110 140 L170 186 M110 192 L58 236 M110 192 L162 236 M110 240 L72 274 M110 240 L148 274"/></g><path d="M110 300 L110 336" stroke="%233f6212" stroke-width="5"/></svg>'

// 海浪三层曲线
const SEA_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><path d="M0 120 Q 125 60 250 120 T 500 120 T 750 120 T 1000 120 L1000 300 L0 300 Z" fill="%230e7490" opacity="0.85"/><path d="M0 180 Q 125 130 250 180 T 500 180 T 750 180 T 1000 180 L1000 300 L0 300 Z" fill="%2322a3b8" opacity="0.8"/><path d="M0 240 Q 125 200 250 240 T 500 240 T 750 240 T 1000 240 L1000 300 L0 300 Z" fill="%237dd3fc" opacity="0.85"/></svg>'

// 标本页方格纸底（整幅，含两条压平折痕）
const NATURE_PRESS_GRID = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><pattern id="npg" width="50" height="50" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1.3" fill="%233f6212" opacity="0.3"/></pattern><rect width="1000" height="1000" fill="url(%23npg)"/><g stroke="%23a8a29e" stroke-width="0.8" opacity="0.22" fill="none"><path d="M0 344 L1000 336"/><path d="M0 664 L1000 672"/></g><g stroke="%233f6212" stroke-width="0.6" opacity="0.16" fill="none"><path d="M300 0 L300 1000"/><path d="M700 0 L700 1000"/></g></svg>'

// 两根树干 + 横斜枝（整幅，替代贴边的 trunk 矩形）
const NATURE_TRUNKS = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><g fill="%23061209" opacity="0.92"><path d="M80 0 L106 0 L112 1000 L72 1000 Z"/><path d="M880 0 L920 0 L928 1000 L870 1000 Z"/></g><g stroke="%23123522" stroke-width="2" opacity="0.7" fill="none"><path d="M86 40 Q 98 108 88 172 Q 78 236 92 300"/><path d="M88 520 Q 100 592 90 662 Q 82 728 94 796"/><path d="M894 96 Q 906 168 896 244 Q 886 316 900 388"/><path d="M898 604 Q 910 676 900 748"/></g><g stroke="%23061209" stroke-width="7" opacity="0.8" fill="none" stroke-linecap="round"><path d="M106 262 L192 208"/><path d="M880 428 L788 368"/><path d="M110 690 L176 736"/></g></svg>'

// 水磨石骨料（整幅散点，供 terrazzo 做地面颗粒）
const NATURE_SPECK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g opacity="0.5"><ellipse cx="84" cy="96" rx="11" ry="6" fill="%23c2410c" opacity="0.4" transform="rotate(28 84 96)"/><ellipse cx="934" cy="152" rx="9" ry="5" fill="%233f6212" opacity="0.42" transform="rotate(-22 934 152)"/><ellipse cx="152" cy="932" rx="12" ry="6" fill="%230e7490" opacity="0.34" transform="rotate(14 152 932)"/><ellipse cx="884" cy="906" rx="8" ry="5" fill="%23a16207" opacity="0.4" transform="rotate(-36 884 906)"/><ellipse cx="54" cy="520" rx="7" ry="4" fill="%2344403c" opacity="0.34"/><ellipse cx="950" cy="560" rx="10" ry="5" fill="%237e22ce" opacity="0.28" transform="rotate(20 950 560)"/><ellipse cx="486" cy="54" rx="9" ry="5" fill="%233f6212" opacity="0.3" transform="rotate(-12 486 54)"/><ellipse cx="620" cy="954" rx="10" ry="5" fill="%23c2410c" opacity="0.3"/></g></svg>'

export const natureExtraTemplates: Template[] = [
  {
    id: 'nature-mountain-mist', name: '山野晨雾', version: '1.0.0', category: 'nature',
    tags: ['nature', 'mountain', 'mist', 'sunrise', 'hiking'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23eef7f2"/><circle cx="72" cy="21" r="8" fill="%23f59e0b" opacity="0.9"/><circle cx="72" cy="21" r="12" fill="none" stroke="%23f59e0b" stroke-width="0.8" opacity="0.34"/><path d="M0 52 L14 32 L24 46 L36 28 L50 52 L64 38 L78 54 L100 44 L100 100 L0 100 Z" fill="%232f5d50" opacity="0.45"/><path d="M0 64 L12 50 L28 66 L42 48 L58 68 L74 52 L90 66 L100 58 L100 100 L0 100 Z" fill="%2340786a" opacity="0.62"/><path d="M0 82 L22 60 L38 78 L54 58 L76 84 L100 66 L100 100 L0 100 Z" fill="%232f5d50"/><g fill="%23ffffff" opacity="0.72"><rect x="4" y="54" width="50" height="2.6" rx="1.3"/><rect x="46" y="65" width="46" height="2.2" rx="1.1"/><rect x="14" y="74" width="58" height="1.8" rx="0.9"/></g><g stroke="%232f5d50" stroke-width="1" fill="none" opacity="0.6"><path d="M14 10 Q17 7 20 10 Q23 7 26 10"/><path d="M22 15 Q24.5 12.5 27 15 Q29.5 12.5 32 15"/><path d="M30 8 Q31.5 6 33 8 Q34.5 6 36 8"/></g><g stroke="%232f5d50" stroke-width="1.1" opacity="0.55" fill="none"><path d="M10 99 L11 84 M13 99 L15 86 M16 99 L17 82"/></g><rect x="12" y="24" width="44" height="3.8" rx="1.9" fill="%232f5d50"/><rect x="12" y="30" width="30" height="2.4" rx="1.2" fill="%232f5d50" opacity="0.55"/><rect x="12" y="88" width="26" height="0.9" fill="%232f5d50" opacity="0.35"/><rect x="12" y="91" width="20" height="1.8" rx="0.9" fill="%23f59e0b" opacity="0.75"/></svg>',
    tokens: {
      colors: {
        bg: { label: '天光', default: '#EEF7F2', options: ['#EEF7F2', '#F4F9F1', '#E8F3EC', '#FDF6E9'] },
        primary: { label: '松绿', default: '#2F5D50', options: ['#2F5D50', '#14532D', '#166534', '#3F6212'] },
        accent: { label: '朝阳橙', default: '#F59E0B', options: ['#F59E0B', '#FB923C', '#EF4444', '#0EA5E9'] }
      },
      fonts: { heading: fontTok('标题', SONG_ST, [SONG_ST, KAITI, SERIF]) }
    },
    presets: [
      { name: '晨雾松绿', colors: { bg: '#EEF7F2', primary: '#2F5D50', accent: '#F59E0B' } },
      { name: '金秋山脊', colors: { bg: '#FDF6E9', primary: '#3F6212', accent: '#EF4444' } },
      { name: '青峰湖畔', colors: { bg: '#E8F3EC', primary: '#166534', accent: '#0EA5E9' } },
      { name: '春山晚照', colors: { bg: '#F4F9F1', primary: '#14532D', accent: '#FB923C' } }
    ],
    canvas: {
      virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' },
      backgroundImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g fill="%23ffffff" opacity="0.55"><ellipse cx="220" cy="330" rx="180" ry="26"/><ellipse cx="700" cy="270" rx="220" ry="22"/><ellipse cx="480" cy="420" rx="260" ry="30" opacity="0.7"/></g><g stroke="%232f5d50" stroke-width="2" fill="none" opacity="0.35"><path d="M640 150 Q 650 138 662 150 Q 674 138 684 150"/><path d="M700 190 Q 709 180 719 190 Q 729 180 737 190"/></g></svg>'
    },
    elements: [
      { id: 'sun', type: 'shape', shapeKind: 'circle', x: 660, y: 120, width: 120, height: 120, fill: { $t: 'colors.accent' }, opacity: 0.9, zIndex: 1, shadow: { offsetX: 0, offsetY: 0, blur: 40, color: 'rgba(245,158,11,0.5)' }, animation: { name: 'pulse', duration: 5200, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'sun-halo', type: 'shape', shapeKind: 'circle', x: 630, y: 90, width: 180, height: 180, border: { color: { $t: 'colors.accent' }, width: 2, style: 'solid' }, opacity: 0.32, zIndex: 1, animation: { name: 'ripple', duration: 7200, iterationCount: 'infinite', easing: 'ease-out' } },
      { id: 'mountain-far', type: 'image', src: MOUNTAIN_SVG, x: 0, y: 0, width: 1000, height: 1000, objectFit: 'contain', objectPosition: 'center 67%', opacity: 0, zIndex: 1, animation: { name: 'fadeIn', duration: 1200 } },
      { id: 'mountain-mid', type: 'image', src: MOUNTAIN_SVG, x: 0, y: 0, width: 1000, height: 1000, objectFit: 'contain', objectPosition: 'center 75%', opacity: 0, zIndex: 1, animation: { name: 'fadeIn', duration: 1200, delay: 200 } },
      { id: 'mountain-near', type: 'image', src: mountainMistArt(), x: 0, y: 0, width: 1000, height: 1000, objectFit: 'fill', zIndex: 2, animation: { name: 'rise', duration: 1100 }, editable: { position: true, size: { type: 'scale' } } },
      { id: 'mist-a', type: 'overlay', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)', x: 24, y: 560, width: 640, height: 40, zIndex: 3, animation: { name: 'drift', duration: 11000, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'mist-b', type: 'overlay', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)', x: 340, y: 650, width: 620, height: 36, zIndex: 3, animation: { name: 'drift', duration: 14000, delay: 1200, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'mist-c', type: 'overlay', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', x: 120, y: 742, width: 760, height: 28, zIndex: 3, animation: { name: 'drift', duration: 16500, delay: 2400, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'bird', type: 'text', content: '', fontFamily: SERIF, fontSize: 26, color: { $t: 'colors.primary' }, opacity: 0.7, x: 150, y: 72, width: 40, height: 30, zIndex: 3, animation: { name: 'float', duration: 5000, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'bird-b', type: 'text', content: '', fontFamily: SERIF, fontSize: 20, color: { $t: 'colors.primary' }, opacity: 0.55, x: 214, y: 92, width: 32, height: 24, zIndex: 3, animation: { name: 'float', duration: 5600, delay: 400, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'bird-c', type: 'text', content: '', fontFamily: SERIF, fontSize: 16, color: { $t: 'colors.primary' }, opacity: 0.45, x: 276, y: 64, width: 26, height: 20, zIndex: 3, animation: { name: 'float', duration: 6200, delay: 900, iterationCount: 'infinite', easing: 'ease-in-out' } },
      ...Array.from({ length: 3 }, (_, i) => ({ id: `dapple-${i}`, type: 'shape' as const, shapeKind: 'circle' as const, x: [244, 470, 690][i], y: [386, 348, 402][i], width: [34, 22, 28][i], height: [34, 22, 28][i], fill: { $t: 'colors.accent' }, opacity: 0.3 - i * 0.05, group: 'dapple', zIndex: 2, animation: { name: 'twinkle' as const, duration: 4200 + i * 900, delay: i * 700, iterationCount: 'infinite' as const, easing: 'ease-in-out' } })),
      ...Array.from({ length: 4 }, (_, i) => ({ id: `reed-${i}`, type: 'shape' as const, shapeKind: 'rect' as const, x: 96 + i * 24, y: 828 - (i % 3) * 24, width: 5, height: 96 + (i % 3) * 22, fill: { $t: 'colors.primary' }, opacity: 0.55 - (i % 3) * 0.08, borderRadius: 3, rotation: -6 + i * 4, zIndex: 4 })),
      { id: 'title-cn', type: 'text', content: '山野有线，云海无边', fontFamily: { $t: 'fonts.heading' }, fontSize: 64, fontWeight: '700', color: { $t: 'colors.primary' }, letterSpacing: 4, x: 124, y: 150, width: 620, height: 150, lineHeight: 1.5, zIndex: 5, animation: { name: 'inkReveal', duration: 1500 }, editable: { content: true, fontSize: { type: 'range', min: 36, max: 72 }, position: true } },
      { id: 'alt-tag', type: 'text', content: 'ALT 2,184m · 日出 05:42 · 能见度 优', fontFamily: { $t: 'fonts.heading' }, fontSize: 22, color: { $t: 'colors.primary' }, opacity: 0.85, letterSpacing: 2, x: 124, y: 330, width: 480, height: 26, zIndex: 5, animation: { name: 'fadeIn', duration: 800, delay: 900 }, editable: { content: true } },
      { id: 'foot-rule', type: 'shape', shapeKind: 'rect', x: 124, y: 860, width: 340, height: 2, fill: { $t: 'colors.primary' }, opacity: 0.35, zIndex: 5 },
      { id: 'foot-line', type: 'text', content: 'TRAIL DIARY / 第 12 座', fontFamily: SERIF, fontSize: 22, color: { $t: 'colors.primary' }, opacity: 0.85, letterSpacing: 4, x: 124, y: 876, width: 400, height: 26, zIndex: 5, editable: { content: true } }
    ]
  },
  {
    id: 'nature-botanical-press', name: '植物标本页', version: '1.0.0', category: 'nature',
    tags: ['nature', 'herbarium', 'botanical', 'specimen', 'field-notes'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f4efe2"/><g fill="%233f6212" opacity="0.16"><circle cx="12" cy="12" r="0.8"/><circle cx="38" cy="12" r="0.8"/><circle cx="62" cy="12" r="0.8"/><circle cx="88" cy="12" r="0.8"/><circle cx="12" cy="44" r="0.8"/><circle cx="88" cy="44" r="0.8"/><circle cx="12" cy="88" r="0.8"/><circle cx="88" cy="88" r="0.8"/></g><rect x="32" y="14" width="40" height="47" fill="%23ffffff" opacity="0.6" stroke="%233f6212" stroke-width="0.6"/><path d="M50 20 Q 65 38 50 58 Q 35 38 50 20 Z" fill="%2365a30d" opacity="0.26" stroke="%233f6212" stroke-width="1.2"/><path d="M50 24 L50 56" stroke="%233f6212" stroke-width="0.9"/><g stroke="%237e22ce" stroke-width="0.9" opacity="0.75"><path d="M29 31 L36 31 M30 28 L30 34 M34 28 L34 34"/><path d="M64 36 L71 36 M65 33 L65 39 M69 33 L69 39"/></g><rect x="8" y="10" width="22" height="3" fill="%233f6212" opacity="0.4"/><rect x="8" y="15" width="15" height="2" fill="%237e22ce" opacity="0.5"/><text x="92" y="30" font-family="Didot, "Bodoni MT", Georgia, serif" font-size="15" font-weight="700" fill="%233f6212" opacity="0.12" text-anchor="end">042</text><rect x="26" y="64" width="48" height="4" rx="1" fill="%233f6212"/><rect x="34" y="71" width="32" height="2.4" rx="1" fill="%237e22ce" opacity="0.6"/><rect x="58" y="78" width="34" height="17" fill="%23ffffff" stroke="%233f6212" stroke-width="0.6" opacity="0.95"/><g stroke="%233f6212" stroke-width="0.7" opacity="0.55"><path d="M61 82 L84 82 M61 86 L78 86 M61 90 L82 90"/></g><rect x="8" y="86" width="26" height="0.9" fill="%233f6212" opacity="0.35"/><rect x="8" y="89" width="20" height="2" rx="1" fill="%233f6212" opacity="0.5"/></svg>',
    tokens: {
      colors: {
        bg: { label: '标本纸', default: '#F4EFE2', options: ['#F4EFE2', '#F7F3E8', '#EFE9D8', '#FBF8EF'] },
        primary: { label: '叶绿素', default: '#3F6212', options: ['#3F6212', '#166534', '#4D7C0F', '#365314'] },
        accent: { label: '花青注记', default: '#7E22CE', options: ['#7E22CE', '#9D174D', '#B45309', '#0E7490'] }
      },
      fonts: { heading: fontTok('学名', SERIF, [SERIF, SERIF]) }
    },
    presets: [
      { name: '古典绿注', colors: { bg: '#F4EFE2', primary: '#3F6212', accent: '#7E22CE' } },
      { name: '粉黛标本', colors: { bg: '#FBF8EF', primary: '#166534', accent: '#9D174D' } },
      { name: '湖畔青记', colors: { bg: '#EFE9D8', primary: '#4D7C0F', accent: '#0E7490' } },
      { name: '素纸赭注', colors: { bg: '#F7F3E8', primary: '#365314', accent: '#B45309' } }
    ],
    canvas: {
      virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' },
      backgroundImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><rect x="44" y="44" width="912" height="912" fill="none" stroke="%233f6212" stroke-width="1.5" opacity="0.35"/><rect x="56" y="56" width="888" height="888" fill="none" stroke="%233f6212" stroke-width="0.8" opacity="0.2"/><g fill="%233f6212" opacity="0.05"><circle cx="150" cy="180" r="2"/><circle cx="850" cy="140" r="2"/><circle cx="180" cy="820" r="2"/><circle cx="880" cy="860" r="2"/></g></svg>'
    },
    elements: [
      { id: 'press-grid', type: 'image', src: NATURE_PRESS_GRID, x: 0, y: 0, width: 1000, height: 1000, objectFit: 'cover', opacity: 0.55, zIndex: 1 },
      { id: 'sheet-shadow', type: 'shape', shapeKind: 'rect', x: 314, y: 126, width: 400, height: 470, fill: { $t: 'colors.primary' }, opacity: 0.07, borderRadius: 3, zIndex: 1 },
      { id: 'mount-sheet', type: 'shape', shapeKind: 'rect', x: 300, y: 110, width: 400, height: 470, fill: '#FFFFFF', opacity: 0.5, border: { color: { $t: 'colors.primary' }, width: 1, style: 'solid' }, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'leaf', type: 'image', src: pressedLeafArt(), x: 328, y: 116, width: 324, height: 424, objectFit: 'fill', zIndex: 2, animation: { name: 'swing', duration: 7000, iterationCount: 'infinite', easing: 'ease-in-out' }, editable: { position: true, size: { type: 'scale' } } },
      { id: 'thread-l', type: 'shape', shapeKind: 'rect', x: 300, y: 300, width: 70, height: 2, fill: { $t: 'colors.accent' }, opacity: 0.6, zIndex: 3 },
      { id: 'thread-r', type: 'shape', shapeKind: 'rect', x: 630, y: 350, width: 74, height: 2, fill: { $t: 'colors.accent' }, opacity: 0.6, zIndex: 3 },
      ...Array.from({ length: 4 }, (_, i) => ({ id: `stitch-${i}`, type: 'shape' as const, shapeKind: 'rect' as const, x: [308, 324, 638, 656][i], y: [288, 288, 338, 338][i], width: 4, height: 26, fill: { $t: 'colors.accent' }, opacity: 0.5 - (i % 2) * 0.12, borderRadius: 2, group: 'stitch', zIndex: 4 })),
      ...Array.from({ length: 4 }, (_, i) => ({ id: `spore-${i}`, type: 'shape' as const, shapeKind: 'circle' as const, x: [250, 740, 206, 782][i], y: [560, 200, 244, 520][i], width: [10, 8, 6, 9][i], height: [10, 8, 6, 9][i], fill: { $t: 'colors.primary' }, opacity: 0.6 - i * 0.06, zIndex: 2, animation: { name: 'float' as const, duration: 6000 + i * 420, delay: i * 480, iterationCount: 'infinite' as const, easing: 'ease-in-out' as const } })),
      { id: 'bg-num', type: 'text', content: '042', fontFamily: { $t: 'fonts.heading' }, fontSize: 120, fontWeight: '700', color: { $t: 'colors.primary' }, opacity: 0.1, textAlign: 'right', x: 556, y: 96, width: 300, height: 140, zIndex: 2 },
      { id: 'tag-chip', type: 'shape', shapeKind: 'rect', x: 84, y: 132, width: 150, height: 34, fill: { $t: 'colors.accent' }, opacity: 0.12, borderRadius: 4, zIndex: 2 },
      { id: 'tag-text', type: 'text', content: '压制 · 干燥', fontFamily: { $t: 'fonts.heading' }, fontSize: 21, color: { $t: 'colors.accent' }, textAlign: 'center', x: 84, y: 138, width: 150, height: 24, zIndex: 3, editable: { content: true } },
      { id: 'title-cn', type: 'text', content: '一叶知夏', fontFamily: { $t: 'fonts.heading' }, fontSize: 64, fontWeight: '700', color: { $t: 'colors.primary' }, letterSpacing: 14, x: 170, y: 610, width: 660, height: 90, textAlign: 'center', zIndex: 3, animation: { name: 'inkReveal', duration: 1300 }, editable: { content: true, fontSize: { type: 'range', min: 40, max: 84 }, position: true } },
      { id: 'latin', type: 'text', content: 'Folium ·标本编号 NB-042', fontFamily: SERIF, fontSize: 24, color: { $t: 'colors.accent' }, letterSpacing: 3, textAlign: 'center', x: 250, y: 716, width: 500, height: 34, zIndex: 3, animation: { name: 'fadeIn', duration: 700, delay: 700 }, editable: { content: true } },
      { id: 'label-card', type: 'shape', shapeKind: 'rect', x: 556, y: 756, width: 306, height: 138, fill: '#FFFFFF', opacity: 0.9, border: { color: { $t: 'colors.primary' }, width: 1, style: 'solid' }, zIndex: 3, rotation: 2, animation: { name: 'zoomIn', duration: 500, delay: 900 } },
      { id: 'label-text', type: 'text', content: '采自：南山北坡林缘\n日期：仲夏 · 雨后\n备注：叶脉清晰，宜夹书', fontFamily: KAITI, fontSize: 20, color: { $t: 'colors.primary' }, lineHeight: 1.65, rotation: 2, x: 572, y: 772, width: 276, height: 100, zIndex: 4, editable: { content: true } },
      { id: 'corner-stamp', type: 'text', content: 'HERBARIUM', fontFamily: SERIF, fontSize: 20, color: { $t: 'colors.primary' }, opacity: 0.8, letterSpacing: 6, x: 84, y: 88, width: 220, height: 24, zIndex: 3, editable: { content: true } },
      { id: 'press-rule', type: 'shape', shapeKind: 'rect', x: 84, y: 862, width: 300, height: 2, fill: { $t: 'colors.primary' }, opacity: 0.3, zIndex: 3 },
      { id: 'collector', type: 'text', content: '采集 / 林小满 · 雨后初晴', fontFamily: KAITI, fontSize: 20, color: { $t: 'colors.primary' }, opacity: 0.72, letterSpacing: 2, x: 84, y: 880, width: 340, height: 30, zIndex: 3, animation: { name: 'fadeIn', duration: 700, delay: 1100 }, editable: { content: true } }
    ]
  },
  {
    id: 'nature-forest-light', name: '森林光斑', version: '1.0.0', category: 'nature',
    tags: ['nature', 'forest', 'bokeh', 'sunbeam', 'deep-green'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230d241a"/><g fill="%23fef9c3" opacity="0.1"><path d="M42 0 L52 0 L38 100 L26 100 Z"/><path d="M64 0 L70 0 L60 100 L52 100 Z"/></g><g fill="%23061209"><path d="M8 0 L11 0 L11.6 100 L7.4 100 Z"/><path d="M88 0 L92 0 L93 100 L87 100 Z"/></g><g stroke="%23061209" stroke-width="0.9" opacity="0.8" fill="none"><path d="M11 26 L19 21"/><path d="M88 43 L79 37"/></g><circle cx="14" cy="19" r="4.6" fill="%23bef264" opacity="0.26"/><circle cx="68" cy="14" r="7" fill="%23fef9c3" opacity="0.13"/><circle cx="58" cy="62" r="3.6" fill="%23bef264" opacity="0.3"/><circle cx="26" cy="70" r="2.4" fill="%23fef9c3" opacity="0.2"/><circle cx="44" cy="34" r="2" fill="%234ade80" opacity="0.22"/><circle cx="78" cy="80" r="3" fill="%23bef264" opacity="0.16"/><circle cx="36" cy="50" r="1.2" fill="%23fef9c3" opacity="0.9"/><g stroke="%234ade80" stroke-width="1.2" fill="none" opacity="0.75"><path d="M70 96 Q 68 84 70 76 M70 82 Q 63 79 59 74 M70 82 Q 77 79 81 74 M70 89 Q 64 87 61 83"/></g><g fill="%234ade80" opacity="0.3"><ellipse cx="26" cy="94" rx="4" ry="1.6" transform="rotate(-12 26 94)"/><ellipse cx="40" cy="96" rx="3" ry="1.2" transform="rotate(9 40 96)"/></g><rect x="17" y="33" width="40" height="4.4" rx="1" fill="%23fef9c3" opacity="0.9"/><rect x="17" y="40" width="34" height="4.4" rx="1" fill="%23fef9c3" opacity="0.75"/><rect x="17" y="57" width="30" height="1.8" fill="%23bef264" opacity="0.8"/><rect x="17" y="86" width="26" height="0.8" fill="%23fef9c3" opacity="0.3"/><rect x="17" y="89" width="20" height="1.8" fill="%23fef9c3" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '林黛', default: '#0D241A', options: ['#0D241A', '#0A2E1D', '#102318', '#052E16'] },
        primary: { label: '晨光金', default: '#FEF9C3', options: ['#FEF9C3', '#FDE68A', '#FFFFFF', '#ECFCCB'] },
        accent: { label: '新芽绿', default: '#BEF264', options: ['#BEF264', '#4ADE80', '#A3E635', '#34D399'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, SONG]) }
    },
    presets: [
      { name: '晨光林黛', colors: { bg: '#0D241A', primary: '#FEF9C3', accent: '#BEF264' } },
      { name: '翡翠夜色', colors: { bg: '#052E16', primary: '#ECFCCB', accent: '#34D399' } },
      { name: '雨后青山', colors: { bg: '#102318', primary: '#FFFFFF', accent: '#A3E635' } },
      { name: '密叶流金', colors: { bg: '#0A2E1D', primary: '#FDE68A', accent: '#4ADE80' } }
    ],
    canvas: {
      virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' },
      backgroundImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g fill="%23fef9c3" opacity="0.08"><path d="M420 0 L520 0 L380 1000 L260 1000 Z"/><path d="M640 0 L700 0 L600 1000 L520 1000 Z"/></g><g fill="%234ade80" opacity="0.06"><circle cx="150" cy="300" r="80"/><circle cx="860" cy="640" r="100"/></g></svg>'
    },
    elements: [
      { id: 'canopy-vignette', type: 'overlay', background: 'radial-gradient(110% 78% at 58% 8%, rgba(254,249,195,0.14), rgba(254,249,195,0) 60%), radial-gradient(120% 96% at 50% 108%, rgba(3,18,10,0.62), rgba(3,18,10,0) 62%)', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1 },
      { id: 'beam-a', type: 'shape', shapeKind: 'rect', x: 372, y: 40, width: 118, height: 900, fill: { $t: 'colors.primary' }, opacity: 0.07, rotation: 11, group: 'beam', zIndex: 1, animation: { name: 'drift', duration: 13000, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'beam-b', type: 'shape', shapeKind: 'rect', x: 604, y: 60, width: 64, height: 860, fill: { $t: 'colors.accent' }, opacity: 0.06, rotation: -8, group: 'beam', zIndex: 1, animation: { name: 'drift', duration: 16000, delay: 1200, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'bokeh-1', type: 'shape', shapeKind: 'circle', x: 120, y: 180, width: 90, height: 90, fill: { $t: 'colors.accent' }, opacity: 0.25, group: 'bokeh', zIndex: 1, animation: { name: 'twinkle', duration: 4200, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'bokeh-2', type: 'shape', shapeKind: 'circle', x: 720, y: 140, width: 140, height: 140, fill: { $t: 'colors.primary' }, opacity: 0.12, group: 'bokeh', zIndex: 1, animation: { name: 'twinkle', duration: 5200, delay: 600, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'bokeh-3', type: 'shape', shapeKind: 'circle', x: 600, y: 620, width: 70, height: 70, fill: { $t: 'colors.accent' }, opacity: 0.3, group: 'bokeh', zIndex: 1, animation: { name: 'float', duration: 7000, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'bokeh-4', type: 'shape', shapeKind: 'circle', x: 240, y: 700, width: 46, height: 46, fill: { $t: 'colors.primary' }, opacity: 0.2, group: 'bokeh', zIndex: 1, animation: { name: 'float', duration: 8000, delay: 900, iterationCount: 'infinite', easing: 'ease-in-out' } },
      ...Array.from({ length: 3 }, (_, i) => ({ id: `bokeh-${5 + i}`, type: 'shape' as const, shapeKind: 'circle' as const, x: [340, 500, 156][i], y: [116, 752, 428][i], width: [56, 32, 24][i], height: [56, 32, 24][i], fill: i === 1 ? ({ $t: 'colors.primary' } as const) : ({ $t: 'colors.accent' } as const), opacity: 0.22 - i * 0.05, group: 'bokeh', zIndex: 1, animation: { name: 'twinkle' as const, duration: 4800 + i * 1100, delay: i * 600, iterationCount: 'infinite' as const, easing: 'ease-in-out' as const } })),
      { id: 'trunks', type: 'image', src: forestLightArt(), x: 0, y: 0, width: 1000, height: 1000, objectFit: 'fill', zIndex: 2, animation: { name: 'fadeIn', duration: 1100 } },
      { id: 'fern', type: 'image', src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><path d="M100 136 Q 96 70 100 20" fill="none" stroke="%234ade80" stroke-width="4"/><g fill="none" stroke="%234ade80" stroke-width="3"><path d="M100 40 Q 70 30 52 8 M100 40 Q 130 30 148 8 M100 66 Q 66 58 44 38 M100 66 Q 134 58 156 38 M100 92 Q 72 88 54 70 M100 92 Q 128 88 146 70"/></g></svg>', x: 660, y: 830, width: 220, height: 150, objectFit: 'contain', opacity: 0.35, zIndex: 3, animation: { name: 'swing', duration: 5800, iterationCount: 'infinite', easing: 'ease-in-out' }, editable: { position: true, size: { type: 'scale' } } },
      { id: 'fern-b', type: 'image', src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><path d="M100 136 Q 96 70 100 20" fill="none" stroke="%234ade80" stroke-width="5" opacity="0.6"/><g fill="none" stroke="%234ade80" stroke-width="3.5" opacity="0.6"><path d="M100 46 Q 74 38 58 18 M100 46 Q 126 38 142 18 M100 78 Q 70 72 50 52 M100 78 Q 130 72 150 52"/></g></svg>', x: 118, y: 782, width: 158, height: 108, objectFit: 'contain', opacity: 0.7, zIndex: 3, animation: { name: 'swing', duration: 6600, delay: 700, iterationCount: 'infinite', easing: 'ease-in-out' } },
      ...Array.from({ length: 4 }, (_, i) => ({ id: `litter-${i}`, type: 'shape' as const, shapeKind: 'rect' as const, x: [252, 340, 452, 556][i], y: [932, 948, 926, 942][i], width: [62, 48, 40, 54][i], height: 8, fill: { $t: 'colors.accent' } as const, opacity: 0.34 - i * 0.05, borderRadius: 4, rotation: [-12, 7, -5, 14][i], group: 'litter', zIndex: 4 })),
      { id: 'firefly', type: 'shape', shapeKind: 'circle', x: 430, y: 470, width: 10, height: 10, fill: { $t: 'colors.primary' }, group: 'firefly', zIndex: 4, shadow: { offsetX: 0, offsetY: 0, blur: 14, color: 'rgba(254,249,195,0.9)' }, animation: { name: 'sparkle', duration: 3200, iterationCount: 'infinite' } },
      { id: 'firefly-b', type: 'shape', shapeKind: 'circle', x: 628, y: 372, width: 8, height: 8, fill: { $t: 'colors.primary' }, group: 'firefly', zIndex: 4, shadow: { offsetX: 0, offsetY: 0, blur: 12, color: 'rgba(190,242,100,0.85)' }, animation: { name: 'blink', duration: 4100, delay: 800, iterationCount: 'infinite' } },
      { id: 'firefly-c', type: 'shape', shapeKind: 'circle', x: 296, y: 636, width: 7, height: 7, fill: { $t: 'colors.accent' }, group: 'firefly', zIndex: 4, shadow: { offsetX: 0, offsetY: 0, blur: 12, color: 'rgba(190,242,100,0.8)' }, animation: { name: 'blink', duration: 5200, delay: 1500, iterationCount: 'infinite' } },
      { id: 'title-cn', type: 'text', content: '树林替我们\n保存了安静', fontFamily: { $t: 'fonts.heading' }, fontSize: 62, fontWeight: '700', color: { $t: 'colors.primary' }, letterSpacing: 8, lineHeight: 1.4, x: 170, y: 320, width: 660, height: 220, zIndex: 5, animation: { name: 'fadeInUp', duration: 1000 }, editable: { content: true, fontSize: { type: 'range', min: 40, max: 80 }, position: true } },
      { id: 'title-en', type: 'text', content: 'INTO THE FOREST / NO. 08', fontFamily: COURIER, fontSize: 22, color: { $t: 'colors.accent' }, letterSpacing: 6, x: 170, y: 580, width: 460, height: 26, zIndex: 5, animation: { name: 'fadeIn', duration: 800, delay: 700 }, editable: { content: true } },
      { id: 'rule-foot', type: 'shape', shapeKind: 'rect', x: 170, y: 858, width: 320, height: 2, fill: { $t: 'colors.primary' }, opacity: 0.28, zIndex: 5 },
      { id: 'meta-left', type: 'text', content: '林相 · 针阔混交 · 透光率 12%', fontFamily: { $t: 'fonts.heading' }, fontSize: 22, color: { $t: 'colors.primary' }, opacity: 0.88, letterSpacing: 3, x: 170, y: 870, width: 420, height: 28, zIndex: 5, animation: { name: 'fadeIn', duration: 800, delay: 1100 }, editable: { content: true } }
    ]
  },
  {
    id: 'nature-ocean-breath', name: '海洋呼吸', version: '1.0.0', category: 'nature',
    tags: ['nature', 'ocean', 'wave', 'bubble', 'summer'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23e6f6f7"/><circle cx="76" cy="22" r="9" fill="%23fbbf24"/><circle cx="76" cy="22" r="13" fill="none" stroke="%23fbbf24" stroke-width="0.8" opacity="0.35"/><g stroke="%230e7490" stroke-width="1.1" fill="none" opacity="0.55"><path d="M20 16 Q23 13 26 16 Q29 13 32 16"/><path d="M30 21 Q32 19 34 21 Q36 19 38 21"/><path d="M40 12 Q41.5 10.5 43 12 Q44.5 10.5 46 12"/></g><rect x="24" y="30" width="52" height="5.6" rx="1.4" fill="%230e7490"/><rect x="28" y="39" width="44" height="2.2" rx="1" fill="%230e7490" opacity="0.55"/><rect x="30" y="45" width="40" height="5" rx="2.5" fill="%237dd3fc" opacity="0.4"/><path d="M0 62 Q 12 54 25 62 T 50 62 T 75 62 T 100 62 L100 100 L0 100 Z" fill="%230e7490" opacity="0.32"/><path d="M0 66 Q 12 58 25 66 T 50 66 T 75 66 T 100 66 L100 100 L0 100 Z" fill="%230e7490" opacity="0.8"/><path d="M0 78 Q 12 70 25 78 T 50 78 T 75 78 T 100 78 L100 100 L0 100 Z" fill="%237dd3fc" opacity="0.85"/><g fill="%23ffffff" opacity="0.75"><circle cx="18" cy="60" r="1.6"/><circle cx="40" cy="62" r="1.1"/><circle cx="62" cy="59" r="1.3"/><circle cx="84" cy="62" r="0.9"/><circle cx="32" cy="74" r="2" opacity="0.8"/><circle cx="62" cy="80" r="1.4"/><circle cx="48" cy="86" r="1"/></g><g stroke="%230e7490" stroke-width="0.9" opacity="0.4"><path d="M90 56 L96 56 M90 62 L94 62 M90 68 L95 68"/></g><rect x="4" y="92" width="92" height="0.9" fill="%230e7490" opacity="0.2"/><rect x="4" y="95" width="92" height="2.4" rx="1.2" fill="%23fbbf24" opacity="0.45"/></svg>',
    tokens: {
      colors: {
        bg: { label: '海面光', default: '#E6F6F7', options: ['#E6F6F7', '#EFF9FA', '#E0F2F1', '#F0FAF7'] },
        primary: { label: '深蓝', default: '#0E7490', options: ['#0E7490', '#155E75', '#1E3A8A', '#0F766E'] },
        accent: { label: '浪沫', default: '#7DD3FC', options: ['#7DD3FC', '#38BDF8', '#5EEAD4', '#BAE6FD'] },
        sun: { label: '日头', default: '#FBBF24', options: ['#FBBF24', '#FB923C', '#F472B6', '#FDE68A'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, SONG, IMPACT_SANS]) }
    },
    presets: [
      { name: '夏日海湾', colors: { bg: '#E6F6F7', primary: '#0E7490', accent: '#7DD3FC', sun: '#FBBF24' } },
      { name: '深夜潜流', colors: { bg: '#EFF9FA', primary: '#1E3A8A', accent: '#38BDF8', sun: '#F472B6' } },
      { name: '薄荷潮间', colors: { bg: '#F0FAF7', primary: '#0F766E', accent: '#5EEAD4', sun: '#FB923C' } },
      { name: '退潮浅金', colors: { bg: '#E0F2F1', primary: '#155E75', accent: '#BAE6FD', sun: '#FDE68A' } }
    ],
    canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'sun', type: 'shape', shapeKind: 'circle', x: 700, y: 110, width: 110, height: 110, fill: { $t: 'colors.sun' }, zIndex: 1, animation: { name: 'pulse', duration: 4600, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'sun-halo', type: 'shape', shapeKind: 'circle', x: 668, y: 78, width: 174, height: 174, border: { color: { $t: 'colors.sun' }, width: 2, style: 'solid' }, opacity: 0.34, zIndex: 1, animation: { name: 'ripple', duration: 7600, iterationCount: 'infinite', easing: 'ease-out' } },
      { id: 'gull-a', type: 'text', content: '', fontFamily: SERIF, fontSize: 40, fontWeight: '700', color: { $t: 'colors.primary' }, opacity: 0.6, x: 200, y: 160, width: 44, height: 44, zIndex: 2, animation: { name: 'float', duration: 4400, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'gull-b', type: 'text', content: '', fontFamily: SERIF, fontSize: 28, fontWeight: '700', color: { $t: 'colors.primary' }, opacity: 0.45, x: 300, y: 210, width: 34, height: 34, zIndex: 2, animation: { name: 'float', duration: 5200, delay: 500, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'gull-c', type: 'text', content: '', fontFamily: SERIF, fontSize: 22, fontWeight: '700', color: { $t: 'colors.primary' }, opacity: 0.32, x: 402, y: 124, width: 28, height: 26, zIndex: 2, animation: { name: 'float', duration: 6000, delay: 1100, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'title-cn', type: 'text', content: '海，正在呼吸', fontFamily: { $t: 'fonts.heading' }, fontSize: 76, fontWeight: '700', color: { $t: 'colors.primary' }, letterSpacing: 12, textAlign: 'center', x: 180, y: 280, width: 640, height: 110, zIndex: 3, animation: { name: 'inkReveal', duration: 1400 }, editable: { content: true, fontSize: { type: 'range', min: 48, max: 96 }, position: true } },
      { id: 'title-en', type: 'text', content: 'OCEAN BREATH · TIDE TABLE 06:12 / 18:40', fontFamily: COURIER, fontSize: 22, color: { $t: 'colors.primary' }, opacity: 0.85, letterSpacing: 4, textAlign: 'center', x: 90, y: 400, width: 820, height: 26, zIndex: 3, animation: { name: 'fadeIn', duration: 700, delay: 700 }, editable: { content: true } },
      { id: 'tide-chip', type: 'shape', shapeKind: 'rect', x: 250, y: 442, width: 500, height: 40, fill: { $t: 'colors.accent' }, opacity: 0.16, borderRadius: 20, zIndex: 3 },
      { id: 'tide-text', type: 'text', content: '满潮 06:12 · 干潮 18:40 · 水温 24℃', fontFamily: { $t: 'fonts.heading' }, fontSize: 22, color: { $t: 'colors.primary' }, opacity: 0.9, textAlign: 'center', x: 250, y: 448, width: 500, height: 26, zIndex: 4, animation: { name: 'fadeIn', duration: 700, delay: 1000 }, editable: { content: true } },
      { id: 'wave-back', type: 'image', src: SEA_SVG, x: 0, y: 0, width: 1000, height: 1000, objectFit: 'contain', objectPosition: 'center 60%', opacity: 0, zIndex: 1, animation: { name: 'drift', duration: 12000, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'wave-1', type: 'image', src: oceanWavesArt(), x: 0, y: 0, width: 1000, height: 1000, objectFit: 'fill', zIndex: 1, animation: { name: 'drift', duration: 8000, iterationCount: 'infinite', easing: 'ease-in-out' }, editable: { position: true, size: { type: 'scale' } } },
      { id: 'wave-2', type: 'image', src: SEA_SVG, x: 0, y: 0, width: 1000, height: 1000, objectFit: 'contain', objectPosition: 'center 100%', opacity: 0, zIndex: 2, animation: { name: 'drift', duration: 10000, delay: 400, iterationCount: 'infinite', easing: 'ease-in-out' } },
      ...Array.from({ length: 4 }, (_, i) => ({ id: `foam-${i}`, type: 'shape' as const, shapeKind: 'circle' as const, x: [148, 372, 596, 812][i], y: [576, 596, 566, 592][i], width: [26, 18, 22, 14][i], height: [26, 18, 22, 14][i], fill: { $t: 'colors.accent' } as const, opacity: 0.55 - i * 0.08, group: 'foam', zIndex: 3, animation: { name: 'blink' as const, duration: 3600 + i * 700, delay: i * 500, iterationCount: 'infinite' as const } })),
      { id: 'bubble-1', group: 'bubble-', type: 'shape', shapeKind: 'circle', x: 320, y: 700, width: 22, height: 22, border: { color: '#FFFFFF', width: 2, style: 'solid' }, zIndex: 3, animation: { name: 'rise', duration: 5200, iterationCount: 'infinite', easing: 'ease-in' } },
      { id: 'bubble-2', group: 'bubble-', type: 'shape', shapeKind: 'circle', x: 620, y: 760, width: 14, height: 14, border: { color: '#FFFFFF', width: 1.6, style: 'solid' }, zIndex: 3, animation: { name: 'rise', duration: 6000, delay: 800, iterationCount: 'infinite', easing: 'ease-in' } },
      { id: 'bubble-3', group: 'bubble-', type: 'shape', shapeKind: 'circle', x: 480, y: 820, width: 10, height: 10, fill: 'rgba(255,255,255,0.8)', zIndex: 3, animation: { name: 'rise', duration: 4600, delay: 1400, iterationCount: 'infinite', easing: 'ease-in' } },
      ...Array.from({ length: 3 }, (_, i) => ({ id: `depth-tick-${i}`, type: 'shape' as const, shapeKind: 'rect' as const, x: 900, y: 560 + i * 44, width: [30, 20, 26][i], height: 3, fill: { $t: 'colors.primary' } as const, opacity: 0.32 - i * 0.07, borderRadius: 1.5, zIndex: 4 })),
      { id: 'shore-rule', type: 'shape', shapeKind: 'rect', x: 26, y: 926, width: 948, height: 2, fill: { $t: 'colors.primary' }, opacity: 0.18, zIndex: 4 },
      { id: 'sand-line', type: 'shape', shapeKind: 'rect', x: 26, y: 946, width: 948, height: 6, fill: { $t: 'colors.sun' }, opacity: 0.35, zIndex: 4, animation: { name: 'fadeIn', duration: 900, delay: 1200 } }
    ]
  },
  {
    id: 'nature-terrazzo-journal', name: '水磨石手帖', version: '2.0.0', category: 'nature',
    tags: ['nature', 'terrazzo', 'earth-tone', 'journal', 'craft'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f3eee4"/><g><ellipse cx="16" cy="24" rx="4" ry="2.2" fill="%23c2410c" opacity="0.4" transform="rotate(24 16 24)"/><ellipse cx="86" cy="18" rx="3" ry="1.8" fill="%233f6212" opacity="0.38" transform="rotate(-18 86 18)"/><ellipse cx="90" cy="60" rx="4" ry="2" fill="%230e7490" opacity="0.32" transform="rotate(40 90 60)"/><ellipse cx="12" cy="76" rx="3.4" ry="1.8" fill="%23a16207" opacity="0.35" transform="rotate(-30 12 76)"/><ellipse cx="60" cy="92" rx="4" ry="2" fill="%237e22ce" opacity="0.24"/></g><rect x="35" y="19.6" width="34" height="47" rx="17" fill="%231c1917" opacity="0.07"/><path d="M33 64 L33 34 A17 17 0 0 1 67 34 L67 64 Z" fill="%23ffffff" stroke="%231c1917" stroke-width="0.9" opacity="0.85"/><path d="M35 62 L35 36 A15 15 0 0 1 65 36 L65 62 Z" fill="none" stroke="%231c1917" stroke-width="0.4" opacity="0.28"/><path d="M37 60 L37 38 A13 13 0 0 1 63 38 L63 60 Z" fill="%233f6212" opacity="0.14"/><g><rect x="44" y="30" width="6" height="3.4" rx="1.6" fill="%23c2410c" transform="rotate(22 47 31.7)"/><rect x="54" y="43" width="4.6" height="2.8" rx="1.4" fill="%233f6212" transform="rotate(-18 56.3 44.4)"/><circle cx="48" cy="51" r="1.4" fill="%23c2410c" opacity="0.75"/><rect x="40" y="39" width="4" height="2.2" rx="1.1" fill="%233f6212" opacity="0.7" transform="rotate(8 42 40)"/><circle cx="56" cy="34" r="1" fill="%23c2410c" opacity="0.55"/><circle cx="15" cy="30" r="0.9" fill="%233f6212" opacity="0.4"/><circle cx="83" cy="25" r="0.8" fill="%23c2410c" opacity="0.4"/></g><rect x="37" y="10" width="26" height="4" rx="2" fill="%231c1917" opacity="0.09"/><rect x="41" y="11.4" width="18" height="1.6" rx="0.8" fill="%231c1917" opacity="0.5"/><rect x="24" y="70" width="52" height="5" rx="1" fill="%231c1917"/><rect x="30" y="79" width="40" height="1.8" rx="0.9" fill="%231c1917" opacity="0.5"/><rect x="33" y="83" width="34" height="2.4" rx="1.2" fill="%231c1917" opacity="0.3"/><g fill="%231c1917" opacity="0.5"><rect x="38" y="89" width="4.6" height="0.9" rx="0.45"/><rect x="45" y="89" width="4.6" height="0.9" rx="0.45" opacity="0.8"/><rect x="52" y="89" width="4.6" height="0.9" rx="0.45" opacity="0.65"/><rect x="59" y="89" width="4.6" height="0.9" rx="0.45" opacity="0.5"/><rect x="66" y="89" width="4.6" height="0.9" rx="0.45" opacity="0.35"/></g></svg>',
    tokens: {
      colors: {
        bg: { label: '石浆白', default: '#F3EEE4', options: ['#F3EEE4', '#F7F3EA', '#EFE9DC', '#FAF6EE'] },
        primary: { label: '陶土棕', default: '#1C1917', options: ['#1C1917', '#44403C', '#57370F', '#7C2D12'] },
        chipA: { label: '石片赤', default: '#C2410C', options: ['#C2410C', '#B91C1C', '#A85638', '#C96A38'] },
        chipB: { label: '石片青', default: '#3F6212', options: ['#3F6212', '#166534', '#5E7F42', '#4D7C0F'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, SONG]) }
    },
    presets: [
      { name: '赤陶原色', colors: { bg: '#F3EEE4', primary: '#1C1917', chipA: '#C2410C', chipB: '#3F6212' } },
      { name: '暖砖苔绿', colors: { bg: '#FAF6EE', primary: '#7C2D12', chipA: '#B91C1C', chipB: '#166534' } },
      { name: '赭石橄榄', colors: { bg: '#F7F3EA', primary: '#44403C', chipA: '#A85638', chipB: '#5E7F42' } },
      { name: '陶土芽绿', colors: { bg: '#EFE9DC', primary: '#57370F', chipA: '#C96A38', chipB: '#4D7C0F' } }
    ],
    canvas: {
      virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' },
      backgroundImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g><ellipse cx="120" cy="140" rx="26" ry="15" fill="%23c2410c" opacity="0.35" transform="rotate(24 120 140)"/><ellipse cx="820" cy="110" rx="20" ry="12" fill="%233f6212" opacity="0.3" transform="rotate(-18 820 110)"/><ellipse cx="900" cy="480" rx="28" ry="15" fill="%230e7490" opacity="0.25" transform="rotate(40 900 480)"/><ellipse cx="160" cy="640" rx="22" ry="13" fill="%23a16207" opacity="0.3" transform="rotate(-30 160 640)"/><ellipse cx="640" cy="880" rx="26" ry="14" fill="%237e22ce" opacity="0.2" transform="rotate(15 640 880)"/><ellipse cx="380" cy="120" rx="14" ry="8" fill="%2344403c" opacity="0.25"/><ellipse cx="90" cy="380" rx="12" ry="7" fill="%233f6212" opacity="0.25"/><ellipse cx="920" cy="860" rx="18" ry="10" fill="%23c2410c" opacity="0.25"/></g></svg>'
    },
    elements: [
      { id: 'tz-art', type: 'image', src: terrazzoJournalArt(), objectFit: 'fill', x: 0, y: 196, width: 1000, height: 820, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'tag-text', type: 'text', content: '拾石 · 压花 · 记色', fontFamily: { $t: 'fonts.heading' }, fontSize: 24, color: { $t: 'colors.chipA' }, letterSpacing: 6, textAlign: 'center', x: 200, y: 52, width: 600, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'title-cn', type: 'text', content: '自然手帖', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '700', color: { $t: 'colors.primary' }, letterSpacing: 18, textAlign: 'center', x: 150, y: 96, width: 700, height: 110, zIndex: 4, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 96 } } },
      { id: 'title-latin', type: 'text', content: 'TERRAZZO FIELD JOURNAL', fontFamily: COURIER, fontSize: 19, fontWeight: '700', color: { $t: 'colors.primary' }, opacity: 0.66, letterSpacing: 4, textAlign: 'center', x: 200, y: 946, width: 600, height: 30, zIndex: 4, editable: { content: true } }
    ]
  }
]
