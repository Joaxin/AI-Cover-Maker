// src/core/templates/knowledge/science.ts
import type { Template } from '@/types/types'
import { gridBg, dotsBg, plusBg, hatchBg } from './_decor'
import { SANS as H, MONO, INTER, SYSTEM_UI, fontTok, SERIF } from '../_fx/common'
import { dataSkylineArt, nextWordArt, balanceArt } from '../_fx/artE'
import { cosmosTimelineArt, honeyJarArt, honeycombBand, formulaSkyArt } from '../_fx/artP2'

// 步骤连接箭头（白色线稿，置于卡片之间的空隙上）
const ARROW = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40" viewBox="0 0 60 40"><path d="M4 20 H48 M34 6 L50 20 L34 34" fill="none" stroke="%23ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'

const LIGHT = 'rgba(226,232,240,0.82)'
const GLASS = 'rgba(255,255,255,0.06)'

export const knowledgeScienceTemplates: Template[] = [
  {
    id: 'knowledge-stat-cards', name: '关键数据·图解速览', version: '2.0.0', category: 'knowledge', tags: ['knowledge', 'data', 'infographic', 'statistics', '1:1', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230B1220"/><rect x="10" y="12" width="54" height="10" fill="%23FFFFFF"/><rect x="14" y="58" width="12" height="32" fill="%232563A8"/><rect x="32" y="44" width="12" height="46" fill="%232E7FC4"/><rect x="50" y="34" width="12" height="56" fill="%2338BDF8"/><circle cx="72" cy="42" r="17" fill="none" stroke="%23E8EEF5" stroke-width="5"/><path d="M84 54 L96 68" stroke="%23E8EEF5" stroke-width="7" stroke-linecap="round"/></svg>',
    tokens: {
      colors: {
        bg: { label: '背景', default: '#0B1220', options: ['#0B1220', '#0F172A', '#0A1626', '#0D1B2E'] },
        primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#F8FAFC', '#E2E8F0', '#FFF7E0'] },
        accent: { label: '强调', default: '#38BDF8', options: ['#38BDF8', '#7DD3FC', '#F6CE54', '#5EEAD4'] }
      },
      fonts: { heading: fontTok('标题字体', H, [H, INTER, SYSTEM_UI]) }
    },
    presets: [
      { name: '深夜数据蓝', colors: { bg: '#0B1220', primary: '#FFFFFF', accent: '#38BDF8' } },
      { name: '石墨夜蓝', colors: { bg: '#0F172A', primary: '#F8FAFC', accent: '#7DD3FC' } },
      { name: '深海暖金', colors: { bg: '#0A1626', primary: '#FFF7E0', accent: '#F6CE54' } },
      { name: '夜蓝青碧', colors: { bg: '#0D1B2E', primary: '#E2E8F0', accent: '#5EEAD4' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'skyline-art', type: 'image', src: dataSkylineArt('#38BDF8'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'stat-kicker', type: 'text', content: 'DATA LITERACY · 数据素养', fontFamily: { $t: 'fonts.heading' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, x: 80, y: 72, width: 640, height: 36, zIndex: 4 },
      { id: 'stat-title', type: 'text', content: '数字不会说谎，\n但会挑着说', fontFamily: { $t: 'fonts.heading' }, fontSize: 88, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.22, x: 76, y: 126, width: 720, height: 230, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 104 } } },
      { id: 'stat-hook', type: 'text', content: '看图表之前，先看它没画什么', fontFamily: { $t: 'fonts.heading' }, fontSize: 33, fontWeight: '700', color: { $t: 'colors.accent' }, x: 80, y: 376, width: 640, height: 50, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } }
    ]
  },
  {
    id: 'knowledge-flow-steps', name: '三步看懂原理·流程', version: '2.0.0', category: 'knowledge', tags: ['knowledge', 'llm', 'principle', '16:9', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="178" height="100" viewBox="0 0 178 100"><rect width="178" height="100" fill="%230C4A44"/><rect x="12" y="18" width="66" height="12" fill="%23FFFFFF"/><rect x="12" y="36" width="52" height="12" fill="%235EEAD4"/><rect x="92" y="26" width="74" height="48" rx="6" fill="%23FDF6E3"/><rect x="102" y="40" width="20" height="12" rx="3" fill="%23E9DFC4"/><rect x="128" y="40" width="20" height="12" rx="3" fill="%230F766E"/><rect x="112" y="58" width="34" height="14" rx="4" fill="%23C8402A"/></svg>',
    tokens: {
      colors: {
        bg: { label: '背景', default: '#0C4A44', options: ['#0C4A44', '#0F766E', '#0A3F3A', '#0E554C'] },
        primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#F0FDFA', '#ECFEFF', '#FFF7E0'] },
        accent: { label: '强调', default: '#5EEAD4', options: ['#5EEAD4', '#7DD3FC', '#F6CE54', '#6EE7B7'] },
        ink: { label: '序号墨色', default: '#0F172A', options: ['#0F172A', '#082F49', '#0C2E2A', '#111827'] }
      },
      fonts: { heading: fontTok('标题字体', H, [H, INTER, SYSTEM_UI]) }
    },
    presets: [
      { name: '青碧牌局', colors: { bg: '#0C4A44', primary: '#FFFFFF', accent: '#5EEAD4', ink: '#0F172A' } },
      { name: '深海青', colors: { bg: '#0A3F3A', primary: '#F0FDFA', accent: '#7DD3FC', ink: '#082F49' } },
      { name: '墨绿暖金', colors: { bg: '#0E554C', primary: '#FFF7E0', accent: '#F6CE54', ink: '#0C2E2A' } },
      { name: '青碧薄荷', colors: { bg: '#0F766E', primary: '#ECFEFF', accent: '#6EE7B7', ink: '#111827' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'nextword-art', type: 'image', src: nextWordArt('#5EEAD4'), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'flow-kicker', type: 'text', content: 'HOW IT WORKS · 大模型原理', fontFamily: { $t: 'fonts.heading' }, fontSize: 27, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, x: 110, y: 168, width: 720, height: 40, zIndex: 4 },
      { id: 'flow-title', type: 'text', content: '它下一句，\n会说什么？', fontFamily: { $t: 'fonts.heading' }, fontSize: 128, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.2, x: 104, y: 238, width: 760, height: 330, zIndex: 4, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 148 } } },
      { id: 'flow-hook', type: 'text', content: '大模型写字，像在牌局里选下一张牌', fontFamily: { $t: 'fonts.heading' }, fontSize: 36, fontWeight: '700', color: { $t: 'colors.accent' }, lineHeight: 1.45, x: 110, y: 606, width: 680, height: 110, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
      { id: 'flow-foot', type: 'text', content: '认知引擎 · 大模型系列', fontFamily: { $t: 'fonts.heading' }, fontSize: 23, fontWeight: '600', color: { $t: 'colors.primary' }, opacity: 0.72, letterSpacing: 3, x: 110, y: 986, width: 520, height: 34, zIndex: 4, editable: { content: true } }
    ]
  },
  {
    id: 'knowledge-comparison', name: '双栏对比分析', version: '2.0.0', category: 'knowledge', tags: ['knowledge', 'comparison', 'versus', 'analysis', '1:1', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="50" height="100" fill="%2324344D"/><rect x="50" width="50" height="100" fill="%2317352E"/><rect x="10" y="12" width="58" height="10" fill="%23FFFFFF"/><path d="M14 44 L86 52" stroke="%23C9A86A" stroke-width="5" stroke-linecap="round"/><path d="M6 64 Q20 78 34 64 Z" fill="%23C9A86A"/><path d="M66 72 Q80 86 94 72 Z" fill="%23C9A86A"/><circle cx="50" cy="48" r="10" fill="%23C8402A"/><rect x="46" y="48" width="8" height="42" fill="%23C9A86A"/></svg>',
    tokens: {
      colors: {
        bg: { label: '背景', default: '#1E293B', options: ['#1E293B', '#16222F', '#1B2A3A', '#14202E'] },
        primary: { label: '主色', default: '#F8FAFC', options: ['#F8FAFC', '#FFFFFF', '#E2E8F0', '#FFF7E0'] },
        accent: { label: '强调', default: '#38BDF8', options: ['#38BDF8', '#F6CE54', '#7FD9B6', '#F0A868'] }
      },
      fonts: { heading: fontTok('标题字体', H, [H, INTER, SYSTEM_UI]) }
    },
    presets: [
      { name: '石墨天平', colors: { bg: '#1E293B', primary: '#F8FAFC', accent: '#38BDF8' } },
      { name: '午夜暖金', colors: { bg: '#16222F', primary: '#FFF7E0', accent: '#F6CE54' } },
      { name: '深蓝薄荷', colors: { bg: '#1B2A3A', primary: '#FFFFFF', accent: '#7FD9B6' } },
      { name: '墨蓝陶土', colors: { bg: '#14202E', primary: '#E2E8F0', accent: '#F0A868' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'balance-art', type: 'image', src: balanceArt('#38BDF8'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'cmp-kicker', type: 'text', content: 'CONCEPT VS · 概念对照', fontFamily: { $t: 'fonts.heading' }, fontSize: 23, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, x: 80, y: 66, width: 560, height: 34, zIndex: 4 },
      { id: 'cmp-title', type: 'text', content: '写规则，\n还是喂例子？', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.22, x: 76, y: 116, width: 620, height: 220, zIndex: 4, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 100 } } },
      { id: 'cmp-hook', type: 'text', content: '两种做事的方法，正在换班', fontFamily: { $t: 'fonts.heading' }, fontSize: 31, fontWeight: '700', color: { $t: 'colors.accent' }, textAlign: 'right', x: 560, y: 268, width: 440, height: 46, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
      { id: 'cmp-left-label', type: 'text', content: '传统软件 · 规则写死', fontFamily: { $t: 'fonts.heading' }, fontSize: 29, fontWeight: '800', color: { $t: 'colors.primary' }, textAlign: 'center', x: 36, y: 1016, width: 320, height: 42, zIndex: 4, editable: { content: true } },
      { id: 'cmp-right-label', type: 'text', content: 'AI 模型 · 从例子里学', fontFamily: { $t: 'fonts.heading' }, fontSize: 29, fontWeight: '800', color: { $t: 'colors.primary' }, textAlign: 'center', x: 724, y: 1016, width: 320, height: 42, zIndex: 4, editable: { content: true } }
    ]
  },
  {
    id: 'knowledge-timeline', name: '科学发现时间线', version: '1.0.0', category: 'knowledge', tags: ['knowledge', 'timeline', 'history', 'science', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%23075985"/><line x1="28" y1="40" x2="28" y2="160" stroke="%237dd3fc" stroke-width="3"/><circle cx="28" cy="60" r="6" fill="%23ffffff"/><circle cx="28" cy="100" r="6" fill="%23ffffff"/><circle cx="28" cy="140" r="6" fill="%23ffffff"/><rect x="42" y="54" width="44" height="6" fill="%23bae6fd"/><rect x="42" y="94" width="44" height="6" fill="%23bae6fd"/></svg>',
    tokens: {
      colors: {
        bg: { label: '背景', default: '#075985', options: ['#075985', '#0F172A', '#1E293B', '#164E63', '#3B0764'] },
        primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#F0F9FF', '#ECFEFF', '#F8FAFC', '#FAF5FF'] },
        accent: { label: '强调', default: '#7DD3FC', options: ['#7DD3FC', '#38BDF8', '#67E8F9', '#A5B4FC', '#FBBF24', '#C4B5FD'] }
      },
      fonts: { heading: fontTok('标题字体', H, [H, INTER, SYSTEM_UI]) }
    },
    presets: [
      { name: '苍穹蓝史', colors: { bg: '#075985', primary: '#FFFFFF', accent: '#7DD3FC' } },
      { name: '石墨星轨', colors: { bg: '#0F172A', primary: '#F8FAFC', accent: '#38BDF8' } },
      { name: '青碧深渊', colors: { bg: '#164E63', primary: '#ECFEFF', accent: '#67E8F9' } },
      { name: '金色星轨', colors: { bg: '#0B2440', primary: '#FFF7E0', accent: '#F2B33D' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' }, backgroundImage: gridBg(1080, 1920, 60) },
    elements: [
      { id: 'cosmos-art', type: 'image', src: cosmosTimelineArt('#7DD3FC'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1 },
      { id: 'eyebrow', type: 'text', content: 'TIMELINE · 宇宙学简史', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, x: 90, y: 150, width: 700, height: 34, zIndex: 3, editable: { content: true } },
      { id: 'title', type: 'text', content: '人类如何发现\n宇宙在加速膨胀', fontFamily: { $t: 'fonts.heading' }, fontSize: 74, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.24, x: 90, y: 200, width: 900, height: 240, zIndex: 3, animation: { name: 'fadeInDown', duration: 600 }, editable: { content: true, fontSize: { type: 'range', min: 52, max: 92 }, position: true } },
      { id: 'spine', type: 'shape', shapeKind: 'rect', x: 120, y: 540, width: 4, height: 1180, fill: 'rgba(255,255,255,0.18)', zIndex: 2 },
      { id: 'n1', group: 'n', type: 'shape', shapeKind: 'circle', x: 100, y: 560, width: 44, height: 44, fill: { $t: 'colors.accent' }, zIndex: 3, animation: { name: 'zoomIn', duration: 400 } },
      { id: 'n1-year', type: 'text', content: '1915', fontFamily: MONO, fontSize: 40, fontWeight: '700', color: { $t: 'colors.accent' }, x: 190, y: 556, width: 200, height: 46, zIndex: 3 },
      { id: 'n1-title', type: 'text', content: '爱因斯坦写下引力场方程', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '800', color: { $t: 'colors.primary' }, x: 190, y: 606, width: 800, height: 48, zIndex: 3, editable: { content: true } },
      { id: 'n1-desc', type: 'text', content: '广义相对论把引力重新理解为时空的弯曲。', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '400', color: LIGHT, x: 190, y: 660, width: 780, height: 60, zIndex: 3, editable: { content: true } },
      { id: 'n2', group: 'n', type: 'shape', shapeKind: 'circle', x: 100, y: 850, width: 44, height: 44, fill: { $t: 'colors.accent' }, zIndex: 3, animation: { name: 'zoomIn', duration: 400, delay: 200 } },
      { id: 'n2-year', type: 'text', content: '1929', fontFamily: MONO, fontSize: 40, fontWeight: '700', color: { $t: 'colors.accent' }, x: 190, y: 846, width: 200, height: 46, zIndex: 3 },
      { id: 'n2-title', type: 'text', content: '哈勃发现星系正在退行', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '800', color: { $t: 'colors.primary' }, x: 190, y: 896, width: 800, height: 48, zIndex: 3, editable: { content: true } },
      { id: 'n2-desc', type: 'text', content: '越远的星系红移越大——宇宙正在膨胀。', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '400', color: LIGHT, x: 190, y: 950, width: 780, height: 60, zIndex: 3, editable: { content: true } },
      { id: 'n3', group: 'n', type: 'shape', shapeKind: 'circle', x: 100, y: 1140, width: 44, height: 44, fill: { $t: 'colors.accent' }, zIndex: 3, animation: { name: 'zoomIn', duration: 400, delay: 400 } },
      { id: 'n3-year', type: 'text', content: '1998', fontFamily: MONO, fontSize: 40, fontWeight: '700', color: { $t: 'colors.accent' }, x: 190, y: 1136, width: 200, height: 46, zIndex: 3 },
      { id: 'n3-title', type: 'text', content: 'Ia 型超新星揭示加速膨胀', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '800', color: { $t: 'colors.primary' }, x: 190, y: 1186, width: 800, height: 48, zIndex: 3, editable: { content: true } },
      { id: 'n3-desc', type: 'text', content: '两个团队发现：膨胀不仅没减速，反而在加快。', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '400', color: LIGHT, x: 190, y: 1240, width: 780, height: 60, zIndex: 3, editable: { content: true } },
      { id: 'n4', group: 'n', type: 'shape', shapeKind: 'circle', x: 100, y: 1430, width: 44, height: 44, fill: { $t: 'colors.accent' }, zIndex: 3, animation: { name: 'zoomIn', duration: 400, delay: 600 } },
      { id: 'n4-year', type: 'text', content: '2011', fontFamily: MONO, fontSize: 40, fontWeight: '700', color: { $t: 'colors.accent' }, x: 190, y: 1426, width: 200, height: 46, zIndex: 3 },
      { id: 'n4-title', type: 'text', content: '宇宙加速膨胀获诺贝尔物理学奖', fontFamily: { $t: 'fonts.heading' }, fontSize: 34, fontWeight: '800', color: { $t: 'colors.primary' }, x: 190, y: 1476, width: 800, height: 48, zIndex: 3, editable: { content: true } },
      { id: 'n4-desc', type: 'text', content: '“暗能量”从此登上现代宇宙学的舞台中央。', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '400', color: LIGHT, x: 190, y: 1530, width: 780, height: 60, zIndex: 3, editable: { content: true } },
      { id: 'footer', type: 'text', content: '认知引擎 · 用 60 秒读懂宇宙', fontFamily: { $t: 'fonts.heading' }, fontSize: 24, fontWeight: '500', color: { $t: 'colors.primary' }, opacity: 0.6, x: 190, y: 1660, width: 700, height: 34, zIndex: 3, editable: { content: true } }
    ]
  },
  {
    id: 'knowledge-didyouknow', name: '冷知识闪光卡', version: '1.0.0', category: 'knowledge', tags: ['knowledge', 'trivia', 'fun-fact', 'curiosity', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="178" viewBox="0 0 100 178"><rect width="100" height="178" fill="%237c2d12"/><circle cx="50" cy="44" r="16" fill="%23fcd34d"/><rect x="18" y="76" width="64" height="9" rx="3" fill="%23ffffff"/><rect x="18" y="94" width="44" height="9" rx="3" fill="%23fed7aa"/></svg>',
    tokens: {
      colors: {
        bg: { label: '背景', default: '#7C2D12', options: ['#7C2D12', '#9A3412', '#7F1D1D', '#312E81', '#14532D'] },
        primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#FFF7ED', '#FEF3C7', '#FEF2F2', '#ECFDF5'] },
        accent: { label: '强调', default: '#FCD34D', options: ['#FCD34D', '#FBBF24', '#FDBA74', '#FDE68A', '#86EFAC'] }
      },
      fonts: { heading: fontTok('标题字体', H, [H, INTER, SERIF]) }
    },
    presets: [
      { name: '焦糖琥珀', colors: { bg: '#7C2D12', primary: '#FFFFFF', accent: '#FCD34D' } },
      { name: '赤陶暖阳', colors: { bg: '#9A3412', primary: '#FFF7ED', accent: '#FDBA74' } },
      { name: '酒红金闪', colors: { bg: '#7F1D1D', primary: '#FEF2F2', accent: '#FDE68A' } },
      { name: '深棕蜂蜜', colors: { bg: '#4A2410', primary: '#FFF7E0', accent: '#F2B33D' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' }, backgroundImage: dotsBg(1080, 1920, 48) },
    elements: [
      { id: 'honey-art', type: 'image', src: honeyJarArt('#FCD34D'), objectFit: 'fill', x: 240, y: 64, width: 600, height: 420, zIndex: 2 },
      { id: 'icon-ring', type: 'shape', shapeKind: 'circle', x: 430, y: 240, width: 220, height: 220, border: { color: { $t: 'colors.accent' }, width: 2, style: 'solid' }, opacity: 0, zIndex: 2, animation: { name: 'ripple', duration: 2800, iterationCount: 'infinite' } },
      { id: 'icon-core', type: 'shape', shapeKind: 'circle', x: 480, y: 290, width: 120, height: 120, fill: { $t: 'colors.accent' }, opacity: 0, zIndex: 3, animation: { name: 'zoomIn', duration: 500 } },
      { id: 'icon-mark', type: 'text', content: '!', fontFamily: { $t: 'fonts.heading' }, fontSize: 96, fontWeight: '900', color: { $t: 'colors.bg' }, textAlign: 'center', opacity: 0, x: 480, y: 296, width: 120, height: 110, zIndex: 4 },
      { id: 'eyebrow', type: 'shape', shapeKind: 'rect', x: 340, y: 470, width: 400, height: 64, fill: 'rgba(0,0,0,0.18)', borderRadius: 32, zIndex: 3 },
      { id: 'eyebrow-text', type: 'text', content: '冷知识 · DID YOU KNOW?', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '800', color: { $t: 'colors.accent' }, letterSpacing: 3, textAlign: 'center', x: 340, y: 486, width: 400, height: 32, zIndex: 4, editable: { content: true } },
      { id: 'fact-title', type: 'text', content: '蜂蜜，\n永远不会变质。', fontFamily: { $t: 'fonts.heading' }, fontSize: 104, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.2, textAlign: 'center', x: 90, y: 640, width: 900, height: 260, zIndex: 3, animation: { name: 'rise', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 72, max: 130 }, position: true } },
      { id: 'rule', type: 'shape', shapeKind: 'line', x: 440, y: 940, width: 200, height: 5, fill: { $t: 'colors.accent' }, zIndex: 3 },
      { id: 'fact-body', type: 'text', content: '在密封、避光的条件下，3000 年前的蜂蜜\n今天依然可以食用。', fontFamily: { $t: 'fonts.heading' }, fontSize: 40, fontWeight: '400', color: { $t: 'colors.primary' }, lineHeight: 1.7, textAlign: 'center', x: 90, y: 1000, width: 900, height: 160, zIndex: 3, animation: { name: 'fadeIn', duration: 800, delay: 300 }, editable: { content: true } },
      { id: 'chip1', type: 'shape', shapeKind: 'rect', x: 110, y: 1240, width: 860, height: 96, fill: 'rgba(0,0,0,0.20)', borderRadius: 16, zIndex: 3 },
      { id: 'chip1-text', type: 'text', content: '先别急着扔掉你家那罐——原因在正文里。', fontFamily: { $t: 'fonts.heading' }, fontSize: 28, fontWeight: '500', color: { $t: 'colors.primary' }, textAlign: 'center', x: 140, y: 1268, width: 800, height: 44, zIndex: 4, editable: { content: true } },
      { id: 'honeycomb-band', type: 'image', src: honeycombBand('#FCD34D'), objectFit: 'fill', x: 0, y: 1620, width: 1080, height: 300, zIndex: 1 },
      { id: 'footer', type: 'text', content: '冷知识 · 每周更新', fontFamily: { $t: 'fonts.heading' }, fontSize: 30, fontWeight: '700', color: { $t: 'colors.accent' }, textAlign: 'center', x: 90, y: 1480, width: 900, height: 44, zIndex: 3, animation: { name: 'blink', duration: 3000, iterationCount: 'infinite' }, editable: { content: true } }
    ]
  },
  {
    id: 'knowledge-formula', name: '一图看懂公式', version: '1.0.0', category: 'knowledge', tags: ['knowledge', 'formula', 'physics', 'education', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23064e3b"/><rect x="14" y="30" width="72" height="34" rx="6" fill="%23ffffff" opacity="0.12"/><text x="50" y="54" font-size="20" fill="%236ee7b7" text-anchor="middle" font-family="monospace">E=mc²</text><rect x="14" y="76" width="22" height="22" rx="4" fill="%2334d399"/><rect x="40" y="76" width="22" height="22" rx="4" fill="%2334d399"/><rect x="66" y="76" width="22" height="22" rx="4" fill="%2334d399"/></svg>',
    tokens: {
      colors: {
        bg: { label: '背景', default: '#064E3B', options: ['#064E3B', '#0F172A', '#0B3B5C', '#1E1B4B', '#3B0764'] },
        primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#ECFDF5', '#F0FDFA', '#ECFEFF', '#F8FAFC', '#FAF5FF'] },
        accent: { label: '强调', default: '#34D399', options: ['#34D399', '#6EE7B7', '#5EEAD4', '#7DD3FC', '#C4B5FD'] }
      },
      fonts: { heading: fontTok('标题字体', H, [H, INTER, SYSTEM_UI]) }
    },
    presets: [
      { name: '翡翠公式', colors: { bg: '#064E3B', primary: '#FFFFFF', accent: '#34D399' } },
      { name: '深海蓝调', colors: { bg: '#0B3B5C', primary: '#ECFEFF', accent: '#7DD3FC' } },
      { name: '石墨霓虹', colors: { bg: '#0F172A', primary: '#F8FAFC', accent: '#5EEAD4' } },
      { name: '深蓝金辉', colors: { bg: '#0B2440', primary: '#FFF7E0', accent: '#F2B33D' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' }, backgroundImage: gridBg(1080, 1350, 60) },
    elements: [
      { id: 'formula-sky', type: 'image', src: formulaSkyArt('#34D399'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1 },
      { id: 'eyebrow', type: 'text', content: 'FORMULA · 公式现场', fontFamily: { $t: 'fonts.heading' }, fontSize: 22, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 4, x: 80, y: 82, width: 700, height: 30, zIndex: 3, editable: { content: true } },
      { id: 'title', type: 'text', content: '宇宙最著名的一行公式', fontFamily: { $t: 'fonts.heading' }, fontSize: 52, fontWeight: '900', color: { $t: 'colors.primary' }, x: 80, y: 124, width: 920, height: 70, zIndex: 3, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true, fontSize: { type: 'range', min: 38, max: 66 }, position: true } },
      { id: 'formula-board', type: 'shape', shapeKind: 'rect', x: 120, y: 240, width: 840, height: 300, fill: GLASS, borderRadius: 24, border: { color: { $t: 'colors.accent' }, width: 2, style: 'solid' }, zIndex: 2, animation: { name: 'zoomIn', duration: 500 } },
      { id: 'formula', type: 'text', content: 'E = mc²', fontFamily: MONO, fontSize: 150, fontWeight: '700', color: { $t: 'colors.primary' }, textAlign: 'center', x: 120, y: 322, width: 840, height: 150, zIndex: 3, animation: { name: 'fadeInUp', duration: 700, delay: 200 }, editable: { content: true } },
      { id: 'formula-caption', type: 'text', content: '质量与能量，是同一枚硬币的两面。', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '400', color: { $t: 'colors.accent' }, textAlign: 'center', x: 120, y: 486, width: 840, height: 40, zIndex: 3, editable: { content: true } },
      { id: 't1', group: 't', type: 'shape', shapeKind: 'rect', x: 80, y: 610, width: 290, height: 300, fill: GLASS, borderRadius: 18, border: { color: 'rgba(255,255,255,0.14)', width: 1, style: 'solid' }, zIndex: 2, animation: { name: 'fadeInUp', duration: 500 } },
      { id: 't1-sym', type: 'text', content: 'E', fontFamily: MONO, fontSize: 72, fontWeight: '700', color: { $t: 'colors.accent' }, x: 108, y: 646, width: 120, height: 90, zIndex: 3 },
      { id: 't1-name', type: 'text', content: '能量 Energy', fontFamily: { $t: 'fonts.heading' }, fontSize: 28, fontWeight: '800', color: { $t: 'colors.primary' }, x: 108, y: 756, width: 234, height: 40, zIndex: 3, editable: { content: true } },
      { id: 't1-desc', type: 'text', content: '恒星为什么发光？', fontFamily: { $t: 'fonts.heading' }, fontSize: 22, fontWeight: '400', color: LIGHT, lineHeight: 1.5, x: 108, y: 800, width: 234, height: 90, zIndex: 3, editable: { content: true } },
      { id: 't2', group: 't', type: 'shape', shapeKind: 'rect', x: 395, y: 610, width: 290, height: 300, fill: GLASS, borderRadius: 18, border: { color: 'rgba(255,255,255,0.14)', width: 1, style: 'solid' }, zIndex: 2, animation: { name: 'fadeInUp', duration: 500, delay: 150 } },
      { id: 't2-sym', type: 'text', content: 'm', fontFamily: MONO, fontSize: 72, fontWeight: '700', color: { $t: 'colors.accent' }, x: 423, y: 646, width: 120, height: 90, zIndex: 3 },
      { id: 't2-name', type: 'text', content: '质量 Mass', fontFamily: { $t: 'fonts.heading' }, fontSize: 28, fontWeight: '800', color: { $t: 'colors.primary' }, x: 423, y: 756, width: 234, height: 40, zIndex: 3, editable: { content: true } },
      { id: 't2-desc', type: 'text', content: '一点点，就够了。', fontFamily: { $t: 'fonts.heading' }, fontSize: 22, fontWeight: '400', color: LIGHT, lineHeight: 1.5, x: 423, y: 800, width: 234, height: 90, zIndex: 3, editable: { content: true } },
      { id: 't3', group: 't', type: 'shape', shapeKind: 'rect', x: 710, y: 610, width: 290, height: 300, fill: GLASS, borderRadius: 18, border: { color: 'rgba(255,255,255,0.14)', width: 1, style: 'solid' }, zIndex: 2, animation: { name: 'fadeInUp', duration: 500, delay: 300 } },
      { id: 't3-sym', type: 'text', content: 'c²', fontFamily: MONO, fontSize: 72, fontWeight: '700', color: { $t: 'colors.accent' }, x: 738, y: 646, width: 160, height: 90, zIndex: 3 },
      { id: 't3-name', type: 'text', content: '光速平方', fontFamily: { $t: 'fonts.heading' }, fontSize: 28, fontWeight: '800', color: { $t: 'colors.primary' }, x: 738, y: 756, width: 234, height: 40, zIndex: 3, editable: { content: true } },
      { id: 't3-desc', type: 'text', content: '快到离谱的放大器。', fontFamily: { $t: 'fonts.heading' }, fontSize: 22, fontWeight: '400', color: LIGHT, lineHeight: 1.5, x: 738, y: 800, width: 234, height: 90, zIndex: 3, editable: { content: true } },
      { id: 'note', type: 'text', content: '一点点质量，为什么能点亮一颗恒星？', fontFamily: { $t: 'fonts.heading' }, fontSize: 26, fontWeight: '500', color: { $t: 'colors.primary' }, textAlign: 'center', lineHeight: 1.6, x: 120, y: 990, width: 840, height: 120, zIndex: 3, editable: { content: true, position: true } },
      { id: 'footer', type: 'text', content: '认知引擎 · 答案在正文里', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, fontWeight: '500', color: { $t: 'colors.primary' }, opacity: 0.55, textAlign: 'center', x: 80, y: 1180, width: 920, height: 30, zIndex: 3, editable: { content: true } }
    ]
  }
]
