// src/core/templates/art/art-extra.ts —— 艺术风（5 个）
import { SERIF, SONG, fontTok, SONG_ST, KAITI, SANS, INTER, COURIER } from '../_fx/common'
import type { Template } from '@/types/types'
import { splashArt } from '../_fx/artF'
import { starryNightArt, matisseCutoutArt, ukiyoeWaveArt } from '../_fx/artP1'

// 星月漩涡（梵高式笔触环）
const SWIRL_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><g fill="none" stroke-linecap="round"><circle cx="200" cy="200" r="150" stroke="%231e3a8a" stroke-width="16" stroke-dasharray="40 26" opacity="0.85"/><circle cx="200" cy="200" r="118" stroke="%233b82f6" stroke-width="13" stroke-dasharray="34 22" opacity="0.8" transform="rotate(24 200 200)"/><circle cx="200" cy="200" r="88" stroke="%23fde68a" stroke-width="11" stroke-dasharray="26 18" opacity="0.9" transform="rotate(48 200 200)"/><circle cx="200" cy="200" r="58" stroke="%23f59e0b" stroke-width="10" stroke-dasharray="20 14" transform="rotate(70 200 200)"/><circle cx="200" cy="200" r="30" stroke="%23fef3c7" stroke-width="8" stroke-dasharray="14 10" transform="rotate(90 200 200)"/></g></svg>'

// 星月漩涡：远景星点 / 笔触短栅（克制加层用）
const STARRY_DOTS: [number, number][] = [[246, 92], [468, 76], [912, 322], [352, 620]]
const STARRY_DASHES = [{ x: 372, y: 596, w: 124 }, { x: 520, y: 616, w: 96 }, { x: 660, y: 590, w: 132 }, { x: 792, y: 612, w: 80 }]

// 蒙德里安：画布织纹（内场细纹，取代旧硬网格，线由 rect 元素画、可随预设换色）
const MOND_WEAVE = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="880" height="880"><g stroke="%23111111" stroke-width="1" opacity="0.07"><path d="M0 40 H880 M0 120 H880 M0 200 H880 M0 280 H880 M0 360 H880 M0 440 H880 M0 520 H880 M0 600 H880 M0 680 H880 M0 760 H880 M0 840 H880"/><path d="M40 0 V880 M120 0 V880 M200 0 V880 M280 0 V880 M360 0 V880 M440 0 V880 M520 0 V880 M600 0 V880 M680 0 V880 M760 0 V880 M840 0 V880"/></g></svg>'

// 马蒂斯剪纸有机形
const MATISSE_BLOB = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220"><path d="M60 180 Q 10 140 40 92 Q 66 46 124 40 Q 152 6 198 26 Q 258 30 272 88 Q 296 136 250 172 Q 210 210 150 196 Q 96 210 60 180 Z" fill="%23ff6f61"/><path d="M96 120 Q 130 88 172 104 Q 210 118 200 152 Q 184 186 140 174 Q 100 160 96 120 Z" fill="%230d9488" opacity="0.85"/></svg>'

// 浮世绘巨浪
const WAVE_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340"><path d="M20 300 Q 60 180 160 150 Q 120 176 118 220 Q 170 130 260 120 Q 220 146 212 190 Q 300 96 400 110 Q 470 122 500 190 Q 460 150 410 160 Q 470 180 480 240 Q 440 200 390 210 Q 460 240 450 300 L20 300 Z" fill="%23123f74"/><path d="M500 190 Q 540 150 580 170 Q 560 130 510 132" fill="none" stroke="%23123f74" stroke-width="10" stroke-linecap="round"/><g fill="%23eaf2fb"><circle cx="150" cy="140" r="10"/><circle cx="180" cy="120" r="7"/><circle cx="250" cy="106" r="9"/><circle cx="290" cy="120" r="6"/><circle cx="390" cy="98" r="10"/><circle cx="430" cy="112" r="7"/><circle cx="520" cy="128" r="8"/><circle cx="556" cy="148" r="5"/><circle cx="120" cy="164" r="6"/></g><g fill="none" stroke="%23eaf2fb" stroke-width="4" opacity="0.8"><path d="M40 330 Q 160 300 300 330 T 580 326"/></g></svg>'

// 浮世绘：掠水飞鸟 + 和纸纤维颗粒（满幅底层，随画布免出血告警）
const UKI_BIRD = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 34"><path d="M4 24 Q 16 6 30 24 Q 44 6 56 24" fill="none" stroke="%23123f74" stroke-width="4" stroke-linecap="round"/></svg>'
const UKI_WASHI = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g fill="%23123f74" opacity="0.06"><circle cx="88" cy="142" r="2"/><circle cx="240" cy="88" r="1.6"/><circle cx="416" cy="196" r="2.2"/><circle cx="604" cy="120" r="1.8"/><circle cx="770" cy="228" r="2"/><circle cx="918" cy="164" r="1.6"/><circle cx="142" cy="466" r="1.8"/><circle cx="352" cy="540" r="2"/><circle cx="688" cy="498" r="1.6"/><circle cx="864" cy="612" r="2.2"/><circle cx="196" cy="820" r="1.8"/><circle cx="470" cy="884" r="2"/><circle cx="742" cy="906" r="1.6"/><circle cx="930" cy="788" r="2"/></g><g stroke="%23123f74" stroke-width="1" opacity="0.05" fill="none"><path d="M0 260 Q 250 244 500 262 T 1000 254"/><path d="M0 640 Q 260 624 520 642 T 1000 632"/></g></svg>'

// 泼彩画廊：亚麻画布织纹（满幅底层，深浅展厅通吃）
const SPLAT_WEAVE = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g stroke="%23808080" stroke-width="1" opacity="0.09" fill="none"><path d="M0 24 H1000 M0 60 H1000 M0 96 H1000 M0 132 H1000 M0 168 H1000 M0 204 H1000 M0 240 H1000 M0 276 H1000 M0 312 H1000 M0 348 H1000 M0 384 H1000 M0 420 H1000 M0 456 H1000 M0 492 H1000 M0 528 H1000 M0 564 H1000 M0 600 H1000 M0 636 H1000 M0 672 H1000 M0 708 H1000 M0 744 H1000 M0 780 H1000 M0 816 H1000 M0 852 H1000 M0 888 H1000 M0 924 H1000 M0 960 H1000"/></g><g stroke="%23808080" stroke-width="1" opacity="0.07" fill="none"><path d="M36 0 V1000 M92 0 V1000 M148 0 V1000 M204 0 V1000 M260 0 V1000 M316 0 V1000 M372 0 V1000 M428 0 V1000 M484 0 V1000 M540 0 V1000 M596 0 V1000 M652 0 V1000 M708 0 V1000 M764 0 V1000 M820 0 V1000 M876 0 V1000 M932 0 V1000"/></g></svg>'

export const artExtraTemplates: Template[] = [
  {
    id: 'art-starry-swirl', name: '星月漩涡', version: '1.0.0', category: 'art',
    tags: ['art', 'post-impressionism', 'van-gogh', 'night-sky'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230b1e4b"/><circle cx="48" cy="33" r="23" fill="none" stroke="%233b82f6" stroke-width="1" opacity="0.35"/><g fill="none"><circle cx="48" cy="33" r="16" stroke="%233b82f6" stroke-width="4" stroke-dasharray="8 6" opacity="0.85"/><circle cx="48" cy="33" r="9" stroke="%23fde68a" stroke-width="3" stroke-dasharray="6 5"/><circle cx="48" cy="33" r="3" fill="%23f59e0b" stroke="none"/></g><circle cx="78" cy="14" r="3" fill="none" stroke="%23fde68a" stroke-width="0.8" opacity="0.5"/><circle cx="78" cy="14" r="5" fill="none" stroke="%23fde68a" stroke-width="0.6" opacity="0.25"/><circle cx="80" cy="13" r="4.6" fill="%230b1e4b"/><g fill="%23fde68a"><circle cx="25" cy="9" r="1"/><circle cx="47" cy="7.6" r="0.8"/><circle cx="91" cy="32" r="0.9"/><circle cx="35" cy="62" r="0.7"/></g><g fill="%233b82f6" opacity="0.55"><rect x="37" y="59" width="12" height="1" rx="0.5"/><rect x="52" y="61" width="9" height="1" rx="0.5"/><rect x="66" y="58" width="13" height="1" rx="0.5"/></g><path d="M15 48 Q 21 60 18 76 L 12 76 Q 9 60 15 48 Z" fill="%230a2a1e"/><path d="M26 60 Q 29 68 27 77 L 23 77 Q 21 68 26 60 Z" fill="%230a2a1e" opacity="0.7"/><rect x="14" y="64.8" width="72" height="0.6" fill="%23fde68a" opacity="0.3"/><rect x="30" y="79" width="40" height="4" rx="1" fill="%23fde68a" opacity="0.85"/><rect x="34" y="86" width="32" height="1.4" rx="0.7" fill="%233b82f6"/><rect x="14" y="93" width="18" height="1.4" rx="0.7" fill="%23fde68a" opacity="0.7"/><rect x="70" y="93" width="16" height="1.4" rx="0.7" fill="%233b82f6" opacity="0.8"/></svg>',
    tokens: {
      colors: {
        bg: { label: '夜空', default: '#0B1E4B', options: ['#0B1E4B', '#12275C', '#0A1638', '#1B1464'] },
        primary: { label: '星光黄', default: '#FDE68A', options: ['#FDE68A', '#FBBF24', '#FEF3C7', '#F5F5F4'] },
        accent: { label: '笔触蓝', default: '#3B82F6', options: ['#3B82F6', '#60A5FA', '#0EA5E9', '#A78BFA'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, KAITI, SERIF]) }
    },
    presets: [
      { name: '星夜原调', colors: { bg: '#0B1E4B', primary: '#FDE68A', accent: '#3B82F6' } },
      { name: '靛蓝月白', colors: { bg: '#1B1464', primary: '#FEF3C7', accent: '#60A5FA' } },
      { name: '紫夜流萤', colors: { bg: '#0A1638', primary: '#FBBF24', accent: '#A78BFA' } },
      { name: '霜河淡月', colors: { bg: '#12275C', primary: '#F5F5F4', accent: '#0EA5E9' } }
    ],
    canvas: {
      virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' },
      backgroundImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g stroke="%233b82f6" stroke-width="6" stroke-linecap="round" opacity="0.3"><path d="M60 120 Q 140 96 220 122" fill="none"/><path d="M760 90 Q 840 66 930 92" fill="none"/><path d="M90 760 Q 170 736 250 762" fill="none"/><path d="M700 840 Q 790 816 880 842" fill="none"/><path d="M820 560 Q 890 540 950 566" fill="none"/></g><g fill="%23fde68a"><circle cx="120" cy="240" r="4" opacity="0.8"/><circle cx="880" cy="320" r="3" opacity="0.7"/><circle cx="200" cy="80" r="3" opacity="0.6"/><circle cx="640" cy="920" r="4" opacity="0.7"/><circle cx="940" cy="700" r="3" opacity="0.6"/></g></svg>'
    },
    elements: [
      { id: 'scene', type: 'image', src: starryNightArt('#FDE68A', '#3B82F6'), objectFit: 'fill', x: 0, y: 6, width: 1000, height: 760, zIndex: 2 },
      { id: 'title-cn', type: 'text', content: '向夜空的馈赠', fontFamily: { $t: 'fonts.heading' }, fontSize: 64, fontWeight: '700', color: { $t: 'colors.primary' }, letterSpacing: 12, textAlign: 'center', x: 180, y: 786, width: 640, height: 88, zIndex: 4, animation: { name: 'inkReveal', duration: 1500 }, editable: { content: true, fontSize: { type: 'range', min: 42, max: 82 }, position: true } },
      { id: 'title-en', type: 'text', content: 'STARRY NIGHT · STUDY IN BLUE', fontFamily: SERIF, fontSize: 18, color: { $t: 'colors.accent' }, letterSpacing: 8, textAlign: 'center', x: 220, y: 880, width: 560, height: 28, zIndex: 4, animation: { name: 'fadeIn', duration: 800, delay: 800 }, editable: { content: true } },
      { id: 'footer-rule', type: 'shape', shapeKind: 'rect', x: 468, y: 938, width: 64, height: 2, fill: { $t: 'colors.accent' }, opacity: 0.5, zIndex: 4 },
      { id: 'meta-left', type: 'text', content: '油画 · 圣雷米时期', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, color: { $t: 'colors.primary' }, opacity: 0.85, letterSpacing: 2, x: 140, y: 930, width: 300, height: 26, zIndex: 4, animation: { name: 'fadeIn', duration: 700, delay: 1000 }, editable: { content: true } },
      { id: 'meta-right', type: 'text', content: 'SAINT-RÉMY · 1889', fontFamily: SERIF, fontSize: 18, color: { $t: 'colors.accent' }, letterSpacing: 2, textAlign: 'right', x: 560, y: 932, width: 300, height: 24, zIndex: 4, animation: { name: 'fadeIn', duration: 700, delay: 1150 }, editable: { content: true } }
    ]
  },
  {
    id: 'art-mondrian-grid', name: '蒙德里安格子', version: '1.0.0', category: 'art',
    tags: ['art', 'de-stijl', 'mondrian', 'geometry', 'primary-colors'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23faf6ee"/><rect x="7.4" y="7.4" width="88" height="88" fill="%23111111" opacity="0.05"/><rect x="7.2" y="21.4" width="27.6" height="23" fill="%23d40920"/><rect x="37.4" y="47.4" width="24.4" height="25.2" fill="%23f7c800"/><rect x="63.4" y="74.2" width="29.4" height="18.6" fill="%232247a6"/><rect x="79.4" y="21.4" width="13.4" height="21.2" fill="%23111111"/><g fill="%23111111"><rect x="6" y="6" width="88" height="1"/><rect x="6" y="93" width="88" height="1"/><rect x="6" y="6" width="1" height="88"/><rect x="93" y="6" width="1" height="88"/><rect x="35" y="6" width="1.2" height="87"/><rect x="62" y="46" width="1.2" height="47"/><rect x="77" y="7" width="1.2" height="38"/><rect x="7" y="44.8" width="86" height="1.2"/><rect x="36.2" y="72.8" width="56.8" height="1.2"/><rect x="7" y="20" width="28" height="1.2"/></g><g fill="%23111111"><rect x="39.2" y="13" width="34" height="3.4"/><rect x="39.2" y="18.4" width="20" height="3.4"/><rect x="39.2" y="25.6" width="26" height="1.6"/><rect x="39.2" y="28.6" width="18" height="1.2"/><rect x="39.2" y="31" width="24" height="1.2"/></g><circle cx="31" cy="86.6" r="1.4" fill="%23111111"/><rect x="10" y="85.6" width="22" height="1.4" fill="%23111111" opacity="0.7"/></svg>',
    tokens: {
      colors: {
        bg: { label: '画布白', default: '#FAF6EE', options: ['#FAF6EE', '#FFFFFF', '#F6F1E7', '#F2F2F2'] },
        line: { label: '黑线', default: '#111111', options: ['#111111', '#000000', '#1C1917', '#292524'] },
        red: { label: '朱红', default: '#D40920', options: ['#D40920', '#DC2626', '#B91C1C', '#F97316'] },
        blue: { label: '群青', default: '#2247A6', options: ['#2247A6', '#1D4ED8', '#2563EB', '#0E7490'] },
        yellow: { label: '铬黄', default: '#F7C800', options: ['#F7C800', '#FACC15', '#EAB308', '#FB923C'] }
      },
      fonts: { heading: fontTok('标题', SANS, [SANS, INTER]) }
    },
    presets: [
      { name: '三原色经典', colors: { bg: '#FAF6EE', line: '#111111', red: '#D40920', blue: '#2247A6', yellow: '#F7C800' } },
      { name: '晚调浓烈', colors: { bg: '#FFFFFF', line: '#000000', red: '#DC2626', blue: '#1D4ED8', yellow: '#EAB308' } },
      { name: '褪色旧展', colors: { bg: '#F2F2F2', line: '#292524', red: '#B91C1C', blue: '#0E7490', yellow: '#FB923C' } },
      { name: '暖橙构成', colors: { bg: '#F6F1E7', line: '#1C1917', red: '#F97316', blue: '#2563EB', yellow: '#FACC15' } }
    ],
    canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'field-shadow', type: 'shape', shapeKind: 'rect', x: 74, y: 74, width: 880, height: 880, fill: { $t: 'colors.line' }, opacity: 0.06, zIndex: 0 },
      { id: 'field-weave', type: 'image', src: MOND_WEAVE, x: 60, y: 60, width: 880, height: 880, objectFit: 'fill', zIndex: 1 },
      { id: 'cell-red', type: 'shape', shapeKind: 'rect', x: 72, y: 214, width: 276, height: 230, fill: { $t: 'colors.red' }, zIndex: 2, animation: { name: 'zoomIn', duration: 550 } },
      { id: 'cell-yellow', type: 'shape', shapeKind: 'rect', x: 374, y: 474, width: 244, height: 252, fill: { $t: 'colors.yellow' }, zIndex: 2, animation: { name: 'zoomIn', duration: 550, delay: 200 } },
      { id: 'cell-blue', type: 'shape', shapeKind: 'rect', x: 634, y: 742, width: 294, height: 186, fill: { $t: 'colors.blue' }, zIndex: 2, animation: { name: 'zoomIn', duration: 550, delay: 380 } },
      { id: 'cell-void', type: 'shape', shapeKind: 'rect', x: 794, y: 214, width: 134, height: 212, fill: { $t: 'colors.line' }, zIndex: 2, animation: { name: 'zoomIn', duration: 550, delay: 520 } },
      { id: 'rule-top', type: 'shape', shapeKind: 'rect', x: 60, y: 60, width: 880, height: 10, fill: { $t: 'colors.line' }, zIndex: 3, animation: { name: 'fadeIn', duration: 500 } },
      { id: 'rule-bottom', type: 'shape', shapeKind: 'rect', x: 60, y: 930, width: 880, height: 10, fill: { $t: 'colors.line' }, zIndex: 3, animation: { name: 'fadeIn', duration: 500, delay: 120 } },
      { id: 'rule-left', type: 'shape', shapeKind: 'rect', x: 60, y: 60, width: 10, height: 880, fill: { $t: 'colors.line' }, zIndex: 3, animation: { name: 'fadeIn', duration: 500, delay: 200 } },
      { id: 'rule-right', type: 'shape', shapeKind: 'rect', x: 930, y: 60, width: 10, height: 880, fill: { $t: 'colors.line' }, zIndex: 3, animation: { name: 'fadeIn', duration: 500, delay: 280 } },
      { id: 'rule-v1', group: 'rule-v', type: 'shape', shapeKind: 'rect', x: 350, y: 60, width: 12, height: 870, fill: { $t: 'colors.line' }, zIndex: 3 },
      { id: 'rule-v2', group: 'rule-v', type: 'shape', shapeKind: 'rect', x: 620, y: 460, width: 12, height: 470, fill: { $t: 'colors.line' }, zIndex: 3 },
      { id: 'rule-v3', group: 'rule-v', type: 'shape', shapeKind: 'rect', x: 770, y: 70, width: 12, height: 380, fill: { $t: 'colors.line' }, zIndex: 3 },
      { id: 'rule-h1', group: 'rule-h', type: 'shape', shapeKind: 'rect', x: 70, y: 448, width: 860, height: 12, fill: { $t: 'colors.line' }, zIndex: 3 },
      { id: 'rule-h2', group: 'rule-h', type: 'shape', shapeKind: 'rect', x: 362, y: 728, width: 568, height: 12, fill: { $t: 'colors.line' }, zIndex: 3 },
      { id: 'rule-h3', group: 'rule-h', type: 'shape', shapeKind: 'rect', x: 70, y: 200, width: 280, height: 12, fill: { $t: 'colors.line' }, zIndex: 3 },
      { id: 'title-block', type: 'text', content: 'COMPOSITION\nNo.7', fontFamily: { $t: 'fonts.heading' }, fontSize: 44, fontWeight: '900', color: { $t: 'colors.line' }, lineHeight: 1.15, x: 392, y: 112, width: 370, height: 120, zIndex: 4, animation: { name: 'fadeInUp', duration: 700, delay: 500 }, editable: { content: true, fontSize: { type: 'range', min: 30, max: 44 }, position: true } },
      { id: 'cn-tag', type: 'text', content: '风格派 · 只做减法', fontFamily: SONG_ST, fontSize: 24, color: { $t: 'colors.line' }, x: 392, y: 252, width: 300, height: 36, zIndex: 4, animation: { name: 'fadeIn', duration: 600, delay: 800 }, editable: { content: true } },
      { id: 'hair-rule', type: 'shape', shapeKind: 'rect', x: 392, y: 300, width: 280, height: 4, fill: { $t: 'colors.line' }, opacity: 0.85, zIndex: 4 },
      { id: 'foot-latin', type: 'text', content: 'DE STIJL 1917', fontFamily: COURIER, fontSize: 17, color: { $t: 'colors.line' }, opacity: 0.7, x: 392, y: 320, width: 200, height: 24, zIndex: 4, editable: { content: true } },
      { id: 'foot-cn', type: 'text', content: '直线与直角，就是世界的语法', fontFamily: SONG_ST, fontSize: 20, color: { $t: 'colors.line' }, opacity: 0.85, x: 392, y: 352, width: 300, height: 30, zIndex: 4, animation: { name: 'fadeIn', duration: 600, delay: 950 }, editable: { content: true } },
      { id: 'dot-accent', type: 'shape', shapeKind: 'circle', x: 300, y: 856, width: 20, height: 20, fill: { $t: 'colors.line' }, zIndex: 4, animation: { name: 'heartbeat', duration: 3400, iterationCount: 'infinite' } },
      { id: 'sig-line', type: 'text', content: 'P. MONDRIAN · 1917', fontFamily: COURIER, fontSize: 16, letterSpacing: 3, color: { $t: 'colors.line' }, opacity: 0.75, x: 100, y: 852, width: 250, height: 26, zIndex: 4, animation: { name: 'fadeIn', duration: 600, delay: 1100 }, editable: { content: true } }
    ]
  },
  {
    id: 'art-matisse-cutout', name: '马蒂斯剪纸', version: '1.0.0', category: 'art',
    tags: ['art', 'matisse', 'cut-out', 'organic', 'color-field'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f6f1e3"/><rect x="6" y="6" width="88" height="88" fill="none" stroke="%231f2937" stroke-width="0.6" opacity="0.3"/><rect x="8.6" y="18" width="2" height="38" rx="1" fill="%230d9488" opacity="0.35"/><circle cx="29" cy="14" r="4.3" fill="%23ff6f61"/><circle cx="57.7" cy="12" r="3.1" fill="%230d9488"/><rect x="70" y="9.2" width="5.2" height="11.2" rx="2.6" fill="%230d9488" opacity="0.8" transform="rotate(12 72.6 14.8)"/><path d="M22 62 Q 10 42 28 28 Q 48 14 62 30 Q 82 24 86 46 Q 92 66 70 72 Q 46 82 34 74 Q 24 70 22 62 Z" fill="%23ff6f61"/><path d="M40 54 Q 54 42 66 52 Q 74 62 62 68 Q 48 74 42 64 Z" fill="%230d9488"/><path d="M11 30 Q 17 37 15 49 Q 9 40 11 30 Z" fill="%230d9488" opacity="0.85"/><rect x="11.8" y="59.6" width="4.6" height="9.8" rx="2.3" fill="%23ff6f61" opacity="0.8" transform="rotate(-10 14.1 64.5)"/><circle cx="84.1" cy="36" r="2.9" fill="%23ff6f61"/><circle cx="87.7" cy="45" r="1.1" fill="%231f2937" opacity="0.8"/><circle cx="83.4" cy="49.2" r="0.6" fill="%231f2937" opacity="0.6"/><rect x="22" y="64" width="60" height="1" rx="0.5" fill="%231f2937" opacity="0.4" stroke-dasharray="3 2"/><rect x="24" y="73" width="52" height="7" rx="1" fill="%231f2937" opacity="0.85"/><rect x="24" y="83" width="34" height="1.6" rx="0.8" fill="%230d9488"/><rect x="10" y="88.4" width="17.6" height="4.6" rx="0.6" fill="%23ff6f61" opacity="0.2"/><rect x="11.6" y="89.8" width="12" height="1.6" rx="0.8" fill="%231f2937" opacity="0.8"/><rect x="66" y="90" width="26" height="1.6" rx="0.8" fill="%231f2937" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '画纸', default: '#F6F1E3', options: ['#F6F1E3', '#FBF7EA', '#F1EBDB', '#EFE9E1'] },
        coral: { label: '珊瑚', default: '#FF6F61', options: ['#FF6F61', '#F97362', '#EF4444', '#FB923C'] },
        teal: { label: '池绿', default: '#0D9488', options: ['#0D9488', '#14B8A6', '#0E7490', '#4D7C0F'] },
        ink: { label: '题字', default: '#1F2937', options: ['#1F2937', '#111827', '#374151', '#134E4A'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, SANS]) }
    },
    presets: [
      { name: '爵士珊瑚', colors: { bg: '#F6F1E3', coral: '#FF6F61', teal: '#0D9488', ink: '#1F2937' } },
      { name: '蔚蓝海岸', colors: { bg: '#FBF7EA', coral: '#F97362', teal: '#0E7490', ink: '#134E4A' } },
      { name: '橄榄田园', colors: { bg: '#EFE9E1', coral: '#FB923C', teal: '#4D7C0F', ink: '#374151' } },
      { name: '赤陶碧潭', colors: { bg: '#F1EBDB', coral: '#EF4444', teal: '#14B8A6', ink: '#111827' } }
    ],
    canvas: {
      virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' },
      backgroundImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g stroke="%231f2937" stroke-width="2" opacity="0.08" fill="none"><path d="M80 920 Q 300 860 520 920 T 960 900"/><path d="M120 80 Q 340 40 560 90"/></g><circle cx="900" cy="140" r="3" fill="%23ff6f61" opacity="0.3"/><circle cx="80" cy="320" r="3" fill="%230d9488" opacity="0.3"/></svg>'
    },
    elements: [
      { id: 'paper-edge', type: 'shape', shapeKind: 'rect', x: 60, y: 60, width: 880, height: 880, border: { color: { $t: 'colors.ink' }, width: 2, style: 'solid' }, opacity: 0.26, zIndex: 1 },
      { id: 'scene', type: 'image', src: matisseCutoutArt('#FF6F61', '#0D9488', '#1F2937'), objectFit: 'fill', x: 60, y: 66, width: 880, height: 640, zIndex: 2 },
      { id: 'title-cn', type: 'text', content: '用剪刀作画', fontFamily: { $t: 'fonts.heading' }, fontSize: 66, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 12, x: 220, y: 720, width: 560, height: 92, zIndex: 4, animation: { name: 'rise', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 44, max: 84 }, position: true } },
      { id: 'title-en', type: 'text', content: 'JAZZ · LES PAPIERS DÉCOUPÉS, 1947', fontFamily: SERIF, fontSize: 19, color: { $t: 'colors.teal' }, letterSpacing: 5, x: 220, y: 826, width: 560, height: 30, zIndex: 4, animation: { name: 'fadeIn', duration: 700, delay: 600 }, editable: { content: true } },
      { id: 'meta-left', type: 'text', content: '尼斯 · 1947 冬', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, color: { $t: 'colors.ink' }, opacity: 0.8, x: 100, y: 852, width: 280, height: 28, zIndex: 4, animation: { name: 'fadeIn', duration: 600, delay: 900 }, editable: { content: true } },
      { id: 'label-chip', type: 'shape', shapeKind: 'rect', x: 100, y: 884, width: 176, height: 46, fill: { $t: 'colors.coral' }, opacity: 0.16, borderRadius: 6, zIndex: 4 },
      { id: 'label-text', type: 'text', content: '剪贴草图', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, color: { $t: 'colors.ink' }, letterSpacing: 2, x: 116, y: 896, width: 140, height: 26, zIndex: 5, editable: { content: true } },
      { id: 'quote', type: 'text', content: '"色彩不需要描摹，形状自己会说话。"', fontFamily: KAITI, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.7, textAlign: 'right', x: 520, y: 900, width: 400, height: 32, zIndex: 4, editable: { content: true } }
    ]
  },
  {
    id: 'art-ukiyoe-wave', name: '浮世绘浪', version: '1.0.0', category: 'art',
    tags: ['art', 'ukiyoe', 'hokusai', 'wave', 'japanese'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23eaf2fb"/><g fill="%23123f74"><rect x="7" y="7" width="86" height="2.6" opacity="0.16"/><rect x="7" y="10.4" width="86" height="2.2" opacity="0.11"/><rect x="7" y="13.4" width="86" height="1.8" opacity="0.07"/></g><path d="M20 32 L28 22 Q 30 20 32 22 L40 32 Z" fill="%23123f74" opacity="0.85"/><path d="M27 24 L28 22 Q 30 20 32 22 L33 24 Q 31 22.6 30 24 Q 28.6 22.6 27 24 Z" fill="%23f8fafc"/><g fill="none" stroke="%23123f74" stroke-width="1.4" stroke-linecap="round"><path d="M87.2 27 Q 89 24 90.8 27 Q 92.6 24 94.4 27" opacity="0.9"/><path d="M92 17.6 Q 93.5 15.2 95 17.6 Q 96.5 15.2 98 17.6" opacity="0.7" stroke-width="1"/></g><path d="M8 66 Q 16 40 34 34 Q 26 42 26 50 Q 38 30 56 30 Q 46 38 46 46 Q 62 28 78 38 Q 68 38 64 46 Q 78 44 80 58 L8 66 Z" fill="%23123f74"/><path d="M54 52 Q 62 42 74 44 Q 68 48 66 54 Z" fill="%23123f74" opacity="0.45"/><g fill="%23eaf2fb"><circle cx="34" cy="28" r="3"/><circle cx="56" cy="22" r="3.5"/><circle cx="76" cy="30" r="2.6"/><circle cx="23" cy="26" r="1.2"/><circle cx="42" cy="24.6" r="0.9"/></g><rect x="13" y="61.2" width="66" height="0.6" fill="%23123f74" opacity="0.45"/><rect x="14" y="66" width="52" height="6" rx="1" fill="%23123f74"/><rect x="14" y="75.6" width="34" height="2.4" rx="1" fill="%23123f74" opacity="0.7"/><rect x="13" y="81.2" width="36" height="0.5" fill="%23123f74" opacity="0.35"/><rect x="13" y="83" width="20" height="1.8" rx="0.6" fill="%23123f74" opacity="0.8"/><rect x="66" y="83.4" width="22" height="1.6" rx="0.6" fill="%23123f74" opacity="0.7"/><rect x="81" y="66" width="5.6" height="12" rx="1" fill="%23123f74"/></svg>',
    tokens: {
      colors: {
        bg: { label: '和纸', default: '#EAF2FB', options: ['#EAF2FB', '#F2EFE4', '#DDEAF6', '#E8F1EC'] },
        primary: { label: '绀青', default: '#123F74', options: ['#123F74', '#1E3A8A', '#0C4A6E', '#164E63'] },
        accent: { label: '浪沫白', default: '#F8FAFC', options: ['#F8FAFC', '#FFFFFF', '#FEFCE8', '#ECFDF5'] }
      },
      fonts: { heading: fontTok('标题', SONG_ST, [SONG_ST, KAITI, SERIF]) }
    },
    presets: [
      { name: '神奈川原版', colors: { bg: '#EAF2FB', primary: '#123F74', accent: '#F8FAFC' } },
      { name: '普鲁士蓝', colors: { bg: '#DDEAF6', primary: '#1E3A8A', accent: '#FFFFFF' } },
      { name: '青磁海雾', colors: { bg: '#E8F1EC', primary: '#164E63', accent: '#ECFDF5' } },
      { name: '旧纸寒涛', colors: { bg: '#F2EFE4', primary: '#0C4A6E', accent: '#FEFCE8' } }
    ],
    canvas: {
      virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' },
      backgroundImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><g fill="none" stroke="%23123f74" stroke-width="2" opacity="0.12"><path d="M0 880 Q 125 856 250 880 T 500 880 T 750 880 T 1000 880"/><path d="M0 920 Q 125 896 250 920 T 500 920 T 750 920 T 1000 920"/><path d="M0 960 Q 125 936 250 960 T 500 960 T 750 960 T 1000 960"/></g><rect x="40" y="40" width="920" height="920" fill="none" stroke="%23123f74" stroke-width="2" opacity="0.2"/></svg>'
    },
    elements: [
      { id: 'washi-grain', type: 'image', src: UKI_WASHI, x: 0, y: 0, width: 1000, height: 1000, objectFit: 'fill', zIndex: 1 },
      { id: 'scene', type: 'image', src: ukiyoeWaveArt('#123F74', '#F8FAFC'), objectFit: 'fill', x: 60, y: 48, width: 880, height: 560, zIndex: 2 },
      { id: 'rule-above', type: 'shape', shapeKind: 'rect', x: 130, y: 612, width: 660, height: 3, fill: { $t: 'colors.primary' }, opacity: 0.45, zIndex: 3 },
      { id: 'title-cn', type: 'text', content: '神奈川沖浪裏', fontFamily: { $t: 'fonts.heading' }, fontSize: 72, fontWeight: '900', color: { $t: 'colors.primary' }, letterSpacing: 10, x: 130, y: 640, width: 660, height: 100, zIndex: 4, animation: { name: 'inkReveal', duration: 1400 }, editable: { content: true, fontSize: { type: 'range', min: 48, max: 88 }, position: true } },
      { id: 'title-sub', type: 'text', content: '富岳三十六景 · 北斎', fontFamily: KAITI, fontSize: 26, color: { $t: 'colors.primary' }, opacity: 0.75, letterSpacing: 8, x: 130, y: 756, width: 520, height: 38, zIndex: 4, animation: { name: 'fadeIn', duration: 800, delay: 700 }, editable: { content: true } },
      { id: 'rule-below', type: 'shape', shapeKind: 'rect', x: 130, y: 812, width: 360, height: 2, fill: { $t: 'colors.primary' }, opacity: 0.35, zIndex: 4 },
      { id: 'meta-edition', type: 'text', content: '版本 · 绀青三刷', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, color: { $t: 'colors.primary' }, opacity: 0.8, x: 130, y: 830, width: 320, height: 28, zIndex: 4, animation: { name: 'fadeIn', duration: 700, delay: 1000 }, editable: { content: true } },
      { id: 'meta-latin', type: 'text', content: 'EDITION · HOKUSAI', fontFamily: SERIF, fontSize: 17, letterSpacing: 4, color: { $t: 'colors.primary' }, opacity: 0.7, textAlign: 'right', x: 560, y: 834, width: 330, height: 24, zIndex: 4, animation: { name: 'fadeIn', duration: 700, delay: 1150 }, editable: { content: true } },
      { id: 'seal', type: 'shape', shapeKind: 'rect', x: 810, y: 660, width: 56, height: 120, fill: { $t: 'colors.primary' }, borderRadius: 8, zIndex: 4, animation: { name: 'zoomIn', duration: 500, delay: 1000 } },
      { id: 'seal-text', type: 'text', content: '浪\n裏', fontFamily: SONG_ST, fontSize: 30, fontWeight: '900', color: { $t: 'colors.accent' }, textAlign: 'center', lineHeight: 1.5, x: 810, y: 680, width: 56, height: 84, zIndex: 5, editable: { content: true } }
    ]
  },
  {
    id: 'art-paint-splash', name: '泼彩画廊', version: '1.0.0', category: 'art',
    tags: ['art', 'abstract', 'splash', 'gallery', 'expressionism'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23121212"/><rect x="14" y="10" width="72" height="58" fill="%23EFE6D2" stroke="%234A3826" stroke-width="4"/><path d="M22 58 C34 30 52 20 76 26" stroke="%23D92B3A" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M20 44 C40 50 60 44 80 34" stroke="%232456C8" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="70" cy="80" rx="16" ry="8" fill="%238A6D4A"/><rect x="24" y="86" width="40" height="5" fill="%23FAFAF9"/></svg>',
    tokens: {
      colors: {
        bg: { label: '展厅墙', default: '#121212', options: ['#121212', '#161310', '#101214', '#141110'] },
        primary: { label: '主彩', default: '#D92B3A', options: ['#D92B3A', '#CE2836', '#E03340', '#C42432'] },
        accent2: { label: '辅彩', default: '#2456C8', options: ['#2456C8', '#1D4ED8', '#2E62D6', '#1E4AB8'] },
        ink: { label: '题签', default: '#FAFAF9', options: ['#FAFAF9', '#F4EFE4', '#F8F4EC', '#EFE8DA'] }
      },
      fonts: { heading: fontTok('标题', SERIF, [SERIF, SONG]) }
    },
    presets: [
      { name: '夜馆红蓝', colors: { bg: '#121212', primary: '#D92B3A', accent2: '#2456C8', ink: '#FAFAF9' } },
      { name: '暖墙红蓝', colors: { bg: '#161310', primary: '#CE2836', accent2: '#1D4ED8', ink: '#F4EFE4' } },
      { name: '冷墙红蓝', colors: { bg: '#101214', primary: '#E03340', accent2: '#2E62D6', ink: '#F8F4EC' } },
      { name: '深馆红蓝', colors: { bg: '#141110', primary: '#C42432', accent2: '#1E4AB8', ink: '#EFE8DA' } }
    ],
    canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 泼彩画廊主体：带框泼彩画 + 调色盘画笔颜料管（等比缩放，底部留题签）
      { id: 'splash-art', type: 'image', src: splashArt(), x: 60, y: -8, width: 880, height: 880, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'kicker', type: 'text', content: '夜馆 · 抽象部', fontFamily: { $t: 'fonts.heading' }, fontSize: 21, color: { $t: 'colors.ink' }, opacity: 0.72, letterSpacing: 5, x: 70, y: 30, width: 400, height: 30, zIndex: 4, editable: { content: true } },
      { id: 'title-cn', type: 'text', content: '泼彩 · 无题', fontFamily: { $t: 'fonts.heading' }, fontSize: 64, fontWeight: '700', color: { $t: 'colors.ink' }, letterSpacing: 10, textAlign: 'center', x: 150, y: 882, width: 700, height: 88, zIndex: 4, animation: { name: 'rise', duration: 900, delay: 300 }, editable: { content: true, fontSize: { type: 'range', min: 48, max: 80 }, position: true } },
      { id: 'gallery-text', type: 'text', content: '布面丙烯 · 画笔与调色盘都在画外', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, color: { $t: 'colors.ink' }, opacity: 0.7, letterSpacing: 3, textAlign: 'center', x: 200, y: 968, width: 600, height: 28, zIndex: 4, editable: { content: true } }
    ]
  }
]
