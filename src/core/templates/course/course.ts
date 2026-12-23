// src/core/templates/course/course.ts
// 教育·课程 6 个模板：直播课预告 / 课程大纲清单 / 讲师介绍名片 / 打卡日签 / 考试倒计时 / 专栏头图
// 覆盖比例：9:16、4:5、2.35:1（公众号头图）、1:1、2.35:1、16:9
// 装饰全部为原创内联 SVG；不依赖真实照片，讲师形象用几何抽象头像
import { SANS, HEI, SONG, KAITI as KAI, SERIF, MONO, IMPACT, fontTok } from '../_fx/common'
import { classroomArt, workshopArt, galleryWallArt } from '../_fx/artE'
import { courseSyllabusArt, courseTeacherArt, courseCheckinArt, courseExamArt, courseColumnArt } from '../_fx/artP6'
import type { Template } from '@/types/types'

/** 点阵网格：作业本/坐标纸质感，颜色参数化 */
function dotGrid(w: number, h: number, step: number, r: number, fill: string) {
  let d = ''
  for (let y = step; y < h; y += step) for (let x = step; x < w; x += step) d += `<circle cx='${x}' cy='${y}' r='${r}' fill='${fill}'/>`
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${d}</svg>`
}

/** 斜纹条：警示带/进度条底纹，只画斜线不铺底 */
function stripes(w: number, h: number, gap = 28, stroke = '%23F97316', width = 12) {
  let s = ''
  for (let i = -h; i < w + h; i += gap) s += `<line x1='${i}' y1='${h}' x2='${i + h}' y2='0' stroke='${stroke}' stroke-width='${width}' stroke-opacity='0.28'/>`
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`
}

// ===== 原创贴图 =====
// 直播屏 + 播放键 + 信号波
const LIVE_SCREEN = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="420" height="320" viewBox="0 0 420 320"><rect x="14" y="14" width="392" height="250" rx="16" fill="%230F172A"/><rect x="14" y="14" width="392" height="250" rx="16" fill="none" stroke="%2338BDF8" stroke-width="4"/><path d="M176 104l72 44-72 44z" fill="%2338BDF8"/><rect x="42" y="44" width="86" height="30" rx="15" fill="%23EF4444"/><rect x="300" y="230" width="80" height="10" rx="5" fill="%2338BDF8" opacity="0.7"/><rect x="42" y="230" width="150" height="10" rx="5" fill="%23F8FAFC" opacity="0.3"/><path d="M150 288h120M210 264v24" stroke="%2338BDF8" stroke-width="6" stroke-linecap="round"/><rect x="120" y="298" width="180" height="12" rx="6" fill="%230F172A"/></svg>'
// 书本堆叠
const BOOKS = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220"><g><rect x="20" y="150" width="250" height="34" rx="6" fill="%231D4ED8"/><rect x="34" y="112" width="222" height="34" rx="6" fill="%2338BDF8"/><rect x="46" y="74" width="196" height="34" rx="6" fill="%23FBBF24"/><path d="M20 150h250" stroke="%23F8FAFC" stroke-width="4" opacity="0.5"/><path d="M34 112h222" stroke="%23F8FAFC" stroke-width="4" opacity="0.5"/><path d="M46 74h196" stroke="%237C2D12" stroke-width="4" opacity="0.35"/><path d="M96 44h108l-12 26H108z" fill="%23EF4444"/></g></svg>'
// 灯泡（灵感）
const BULB = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="260" viewBox="0 0 220 260"><circle cx="110" cy="96" r="66" fill="%23FDE68A"/><circle cx="110" cy="96" r="66" fill="none" stroke="%23B45309" stroke-width="5"/><path d="M92 156h36l-4 22H96z" fill="%23B45309"/><rect x="86" y="178" width="48" height="12" rx="6" fill="%2357534E"/><rect x="90" y="196" width="40" height="12" rx="6" fill="%2357534E"/><g stroke="%23FBBF24" stroke-width="6" stroke-linecap="round"><path d="M110 8v22M28 40l16 14M192 40l-16 14M8 100h22M190 100h22"/></g><path d="M96 78c6-14 22-16 30-6" stroke="%23FFF7ED" stroke-width="6" fill="none" stroke-linecap="round"/></svg>'
// 抽象头像（圆形头 + 肩线 + 学位帽）
const AVATAR = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280"><circle cx="140" cy="140" r="132" fill="%23DBEAFE"/><circle cx="140" cy="122" r="48" fill="%231D4ED8"/><path d="M50 250c12-56 48-84 90-84s78 28 90 84z" fill="%231D4ED8" opacity="0.9"/><path d="M74 88l66-28 66 28-66 26z" fill="%23B45309"/><path d="M184 100v34" stroke="%23FBBF24" stroke-width="6" stroke-linecap="round"/><circle cx="184" cy="140" r="8" fill="%23FBBF24"/></svg>'
// 证书徽章 + 缎带
const BADGE = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="240" height="280" viewBox="0 0 240 280"><path d="M72 150l-24 110 72-34 72 34-24-110z" fill="%23EF4444" opacity="0.9"/><circle cx="120" cy="108" r="86" fill="%23FDE68A"/><circle cx="120" cy="108" r="86" fill="none" stroke="%23B45309" stroke-width="6"/><circle cx="120" cy="108" r="62" fill="none" stroke="%23B45309" stroke-width="2" stroke-dasharray="8 8"/><path d="M120 70l12 26 28 4-20 20 4 28-24-13-24 13 4-28-20-20 28-4z" fill="%23B45309"/></svg>'
// 沙漏（倒计时）
const HOURGLASS = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="280" viewBox="0 0 220 280"><rect x="26" y="10" width="168" height="16" rx="8" fill="%2357534E"/><rect x="26" y="254" width="168" height="16" rx="8" fill="%2357534E"/><path d="M52 26h116v28l-46 82a12 12 0 0 0 0 12l46 82h-116v-28l40-72-40-72z" fill="%23E0F2FE" opacity="0.8"/><path d="M52 26h116v28l-46 82a12 12 0 0 0 0 12l46 82h-116v-28l40-72-40-72z" fill="none" stroke="%230284C7" stroke-width="5"/><path d="M78 226h64l-14-26h-36z" fill="%23FBBF24"/><path d="M96 140h28l-8 22h-12z" fill="%23FBBF24" opacity="0.8"/><path d="M110 168v40" stroke="%23FBBF24" stroke-width="6"/></svg>'
// 钢笔 + 划线
const PEN = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="160" viewBox="0 0 300 160"><path d="M18 118l84-84 30 30-84 84-38 10z" fill="%231D4ED8"/><path d="M102 34l30-16 24 24-16 30z" fill="%23FBBF24"/><path d="M18 118l14-14 26 26-14 14z" fill="%2393C5FD"/><path d="M160 128c40-16 92-16 130 0" stroke="%2338BDF8" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="2 16"/></svg>'
// 靶心 + 飞镖（目标）
const TARGET = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="0 0 260 260"><circle cx="120" cy="140" r="112" fill="%23F8FAFC"/><circle cx="120" cy="140" r="112" fill="none" stroke="%23EF4444" stroke-width="14"/><circle cx="120" cy="140" r="68" fill="%23F8FAFC" stroke="%23EF4444" stroke-width="12"/><circle cx="120" cy="140" r="26" fill="%23EF4444"/><path d="M120 140l96-104" stroke="%231D4ED8" stroke-width="10" stroke-linecap="round"/><path d="M216 36l-6 34 34-6z" fill="%23FBBF24"/></svg>'

export const courseTemplates: Template[] = [
  // 1. 直播课开讲预告（9:16）
  {
    id: 'course-live-class', name: '直播课开讲预告', version: '2.0.0', category: 'course',
    tags: ['course', '直播课', '预告', '招生', '9:16', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="160" viewBox="0 0 90 160"><rect width="90" height="160" fill="%23F8FAFC"/><rect x="10" y="12" width="62" height="11" fill="%230F172A"/><rect x="10" y="28" width="48" height="11" fill="%231D4ED8"/><rect x="8" y="56" width="74" height="52" rx="4" fill="%23274435"/><path d="M45 64 L32 96 h26 Z" fill="none" stroke="%23F4F1E4" stroke-width="3"/><circle cx="45" cy="126" r="13" fill="%231C1917"/><path d="M22 160 q4 -24 23 -24 q19 0 23 24 Z" fill="%231D4ED8"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸白底', default: '#F8FAFC', options: ['#F8FAFC', '#FFFFFF', '#EFF6FF', '#FEFCE8'] },
        primary: { label: '主品牌', default: '#1D4ED8', options: ['#1D4ED8', '#0F766E', '#B91C1C', '#9A3412'] },
        accent: { label: '强调', default: '#38BDF8', options: ['#38BDF8', '#34D399', '#FBBF24', '#FB923C'] },
        ink: { label: '深墨', default: '#0F172A', options: ['#0F172A', '#134E4A', '#1C1917', '#292524'] }
      },
      fonts: { heading: fontTok('标题字体', HEI, [HEI, SONG, SANS]), sub: fontTok('正文字体', SANS, [SANS, HEI, MONO, SERIF]) }
    },
    presets: [
      { name: '课堂蓝白', colors: { bg: '#F8FAFC', primary: '#1D4ED8', accent: '#38BDF8', ink: '#0F172A' } },
      { name: '松林青柠', colors: { bg: '#EFF6FF', primary: '#0F766E', accent: '#34D399', ink: '#134E4A' } },
      { name: '暖橙板书', colors: { bg: '#FEFCE8', primary: '#B91C1C', accent: '#FBBF24', ink: '#1C1917' } },
      { name: '陶土课堂', colors: { bg: '#FFFFFF', primary: '#9A3412', accent: '#FB923C', ink: '#292524' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'class-art', type: 'image', src: classroomArt('#1D4ED8', '#38BDF8'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'live-chip', type: 'shape', shapeKind: 'rect', x: 80, y: 76, width: 420, height: 58, fill: { $t: 'colors.primary' }, borderRadius: 29, zIndex: 4 },
      { id: 'live-chip-t', type: 'text', content: '直播课 · 本周三 20:00', fontFamily: { $t: 'fonts.heading' }, fontSize: 27, fontWeight: '800', color: '#FFFFFF', textAlign: 'center', lineHeight: 2.15, x: 80, y: 76, width: 420, height: 58, zIndex: 5, editable: { content: true } },
      { id: 'live-title', type: 'text', content: '话到嘴边，\n总是讲不清？', fontFamily: { $t: 'fonts.heading' }, fontSize: 104, fontWeight: '900', color: { $t: 'colors.ink' }, lineHeight: 1.2, x: 76, y: 168, width: 760, height: 270, zIndex: 4, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 80, max: 122 } } },
      { id: 'live-hook', type: 'text', content: '结构化表达：先把骨架搭好，再开口', fontFamily: { $t: 'fonts.sub' }, fontSize: 37, fontWeight: '700', color: { $t: 'colors.primary' }, x: 80, y: 452, width: 860, height: 54, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
      { id: 'live-cta', type: 'shape', shapeKind: 'rect', x: 80, y: 522, width: 340, height: 66, fill: { $t: 'colors.ink' }, borderRadius: 33, zIndex: 4 },
      { id: 'live-cta-t', type: 'text', content: '预约本周三直播', fontFamily: { $t: 'fonts.heading' }, fontSize: 29, fontWeight: '800', color: { $t: 'colors.bg' }, textAlign: 'center', lineHeight: 2.28, x: 80, y: 522, width: 340, height: 66, zIndex: 5, editable: { content: true } },
      { id: 'live-teacher', type: 'text', content: '主讲 陈默 · 提案教练', fontFamily: { $t: 'fonts.sub' }, fontSize: 27, fontWeight: '600', color: { $t: 'colors.ink' }, opacity: 0.75, x: 452, y: 540, width: 460, height: 40, zIndex: 4, editable: { content: true } }
    ]
  },

  // 2. 课程大纲清单卡（4:5）
  {
    id: 'course-syllabus', name: '课程大纲清单卡', version: '1.0.0', category: 'course',
    tags: ['course', '大纲', '训练营', '清单', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="112" viewBox="0 0 90 112"><rect width="90" height="112" fill="%23134E4A"/><rect x="12" y="24" width="66" height="76" rx="4" fill="%23FDF6E3"/><rect x="20" y="32" width="40" height="6" fill="%230F172A"/><g stroke="%230F766E" stroke-width="3"><path d="M20 50h8M36 50h34M20 64h8M36 64h34M20 78h8M36 78h28"/></g></svg>',
    tokens: {
      colors: {
        bg: { label: '封面底', default: '#134E4A', options: ['#134E4A', '#1E3A8A', '#3F3F46', '#7C2D12', '#0F172A'] },
        paper: { label: '纸面', default: '#FDF6E3', options: ['#FDF6E3', '#FBF6E7', '#FFFFFF', '#F5F1E8'] },
        ink: { label: '正文墨', default: '#1C1917', options: ['#1C1917', '#0F172A', '#292524', '#134E4A'] },
        accent: { label: '勾选色', default: '#0F766E', options: ['#0F766E', '#B45309', '#1D4ED8', '#BE123C'] }
      },
      fonts: { heading: fontTok('标题字体', SONG, [SONG, HEI, KAI]), sub: fontTok('正文字体', HEI, [HEI, SANS, SERIF, MONO]) }
    },
    presets: [
      { name: '松墨米纸', colors: { bg: '#134E4A', paper: '#FDF6E3', ink: '#1C1917', accent: '#0F766E' } },
      { name: '藏青暖棕', colors: { bg: '#1E3A8A', paper: '#FBF6E7', ink: '#0F172A', accent: '#B45309' } },
      { name: '石墨湖蓝', colors: { bg: '#3F3F46', paper: '#FFFFFF', ink: '#292524', accent: '#1D4ED8' } },
      { name: '陶土深墨', colors: { bg: '#7C2D12', paper: '#F5F1E8', ink: '#1C1917', accent: '#BE123C' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'sy-card-shadow', type: 'shape', shapeKind: 'rect', x: 116, y: 116, width: 872, height: 1150, fill: 'rgba(0,0,0,0.22)', borderRadius: 10, zIndex: 1 },
      { id: 'sy-card', type: 'shape', shapeKind: 'rect', x: 104, y: 96, width: 872, height: 1150, fill: { $t: 'colors.paper' }, borderRadius: 10, zIndex: 2 },
      { id: 'sy-margin', type: 'shape', shapeKind: 'rect', x: 196, y: 96, width: 2, height: 1150, fill: { $t: 'colors.accent' }, opacity: 0.28, zIndex: 3 },
      { id: 'sy-books', type: 'image', src: courseSyllabusArt(), x: 706, y: 124, width: 260, height: 190, objectFit: 'fill', zIndex: 4, editable: { position: true, size: { type: 'scale' } } },
      { id: 'sy-kicker', type: 'text', content: 'SPRING COHORT · 8 周训练营', fontFamily: { $t: 'fonts.sub' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 4, x: 232, y: 156, width: 480, height: 34, zIndex: 4, editable: { content: true } },
      { id: 'sy-title', type: 'text', content: '产品经理\n入门实战课', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '900', color: { $t: 'colors.ink' }, lineHeight: 1.26, x: 232, y: 202, width: 560, height: 226, zIndex: 4, animation: { name: 'inkReveal', duration: 1200 }, editable: { content: true, fontSize: { type: 'range', min: 56, max: 104 } } },
      { id: 'sy-rule', type: 'shape', shapeKind: 'rect', x: 232, y: 456, width: 616, height: 2, fill: { $t: 'colors.ink' }, opacity: 0.25, zIndex: 4 },
      ...[[1, '需求从哪来', '用户访谈 · 需求分级 · 竞品拆解', 'W1-2'], [2, '把想法写成文档', 'PRD 结构 · 流程图 · 边界条件', 'W3-4'], [3, '跟项目不掉链', '排期 · 评审 · 与工程和设计师协作', 'W5-6'], [4, '上线之后看什么', '埋点 · 数据复盘 · 迭代节奏', 'W7-8']].map((r, i) => ([
        { id: `sy-num-${i}`, type: 'text' as const, content: String(r[0]).padStart(2, '0'), fontFamily: MONO as any, fontSize: 40, fontWeight: '700', color: { $t: 'colors.accent' } as any, x: 148, y: 496 + i * 150, width: 64, height: 48, zIndex: 4 },
        { id: `sy-h-${i}`, type: 'text' as const, content: r[1] as string, fontFamily: { $t: 'fonts.heading' } as any, fontSize: 40, fontWeight: '700', color: { $t: 'colors.ink' } as any, x: 232, y: 492 + i * 150, width: 500, height: 52, zIndex: 4, editable: { content: true } as any },
        { id: `sy-d-${i}`, type: 'text' as const, content: r[2] as string, fontFamily: { $t: 'fonts.sub' } as any, fontSize: 25, color: { $t: 'colors.ink' } as any, opacity: 0.65, x: 234, y: 552 + i * 150, width: 560, height: 34, zIndex: 4, editable: { content: true } as any },
        { id: `sy-w-${i}`, type: 'text' as const, content: r[3] as string, fontFamily: { $t: 'fonts.sub' } as any, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accent' } as any, textAlign: 'right' as any, x: 730, y: 498 + i * 150, width: 118, height: 34, zIndex: 4 }
      ])).flat(),
      { id: 'sy-benefit', type: 'text', content: '含 4 次作业点评 · 1 份 PRD 模板包 · 结课作品集辅导', fontFamily: { $t: 'fonts.sub' }, fontSize: 25, color: { $t: 'colors.ink' }, opacity: 0.72, x: 232, y: 1094, width: 660, height: 34, zIndex: 4, editable: { content: true } },
      { id: 'sy-foot', type: 'shape', shapeKind: 'rect', x: 104, y: 1156, width: 872, height: 90, fill: { $t: 'colors.accent' }, opacity: 0.12, zIndex: 3 },
      { id: 'sy-price', type: 'text', content: '学费 ¥ 1,980 · 可分两期', fontFamily: { $t: 'fonts.sub' }, fontSize: 30, fontWeight: '700', color: { $t: 'colors.accent' }, x: 232, y: 1184, width: 500, height: 42, zIndex: 4, editable: { content: true } },
      { id: 'sy-apply', type: 'text', content: '3 月 8 日开营', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, color: { $t: 'colors.ink' }, opacity: 0.8, textAlign: 'right', x: 640, y: 1188, width: 252, height: 64, zIndex: 4 }
    ]
  },

  // 3. 讲师介绍名片（2.35:1 公众号头图）
  {
    id: 'course-teacher-card', name: '讲师介绍名片横幅', version: '1.0.0', category: 'course',
    tags: ['course', '讲师', '名片', '师资', '2.35:1', '公众号'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="68" viewBox="0 0 160 68"><rect width="160" height="68" fill="%23EFF6FF"/><rect x="0" y="0" width="52" height="68" fill="%231D4ED8"/><circle cx="26" cy="26" r="12" fill="%23DBEAFE"/><path d="M10 58c3-12 9-18 16-18s13 6 16 18z" fill="%23DBEAFE"/><rect x="66" y="16" width="60" height="8" fill="%230F172A"/><rect x="66" y="32" width="80" height="5" fill="%230F766E" opacity="0.5"/><rect x="66" y="44" width="66" height="5" fill="%230F766E" opacity="0.35"/></svg>',
    tokens: {
      colors: {
        bg: { label: '浅底', default: '#EFF6FF', options: ['#EFF6FF', '#F8FAFC', '#ECFCCB', '#FEF3C7', '#F5F5F4'] },
        block: { label: '色块', default: '#1D4ED8', options: ['#1D4ED8', '#0F766E', '#B91C1C', '#7C3AED', '#0F172A'] },
        ink: { label: '主文字', default: '#0F172A', options: ['#0F172A', '#1C1917', '#134E4A', '#111827'] },
        accent: { label: '点缀', default: '#FBBF24', options: ['#FBBF24', '#38BDF8', '#34D399', '#F472B6', '#FB923C'] }
      },
      fonts: { heading: fontTok('姓名标题', SONG, [SONG, HEI, KAI]), sub: fontTok('正文字体', HEI, [HEI, SANS, SERIF, MONO]) }
    },
    presets: [
      { name: '靛蓝课堂', colors: { bg: '#EFF6FF', block: '#1D4ED8', ink: '#0F172A', accent: '#FBBF24' } },
      { name: '松青学院', colors: { bg: '#F8FAFC', block: '#0F766E', ink: '#134E4A', accent: '#38BDF8' } },
      { name: '暖杏讲台', colors: { bg: '#FEF3C7', block: '#B91C1C', ink: '#1C1917', accent: '#FB923C' } },
      { name: '夜墨讲师', colors: { bg: '#F5F5F4', block: '#0F172A', ink: '#111827', accent: '#34D399' } }
    ],
    canvas: { virtualWidth: 1800, virtualHeight: 766, defaultWidth: 1800, defaultHeight: 766, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'tc-block', type: 'shape', shapeKind: 'rect', x: 0, y: 0, width: 560, height: 766, fill: { $t: 'colors.block' }, zIndex: 1 },
      { id: 'tc-stripes', type: 'image', src: stripes(560, 766, 46, '%23FFFFFF', 16), x: 0, y: 0, width: 560, height: 766, objectFit: 'fill', zIndex: 2 },
      { id: 'tc-avatar', type: 'image', src: courseTeacherArt(), x: 90, y: 100, width: 380, height: 380, objectFit: 'fill', borderRadius: 18, zIndex: 3, animation: { name: 'zoomIn', duration: 800 }, editable: { position: true, size: { type: 'scale' } } },
      { id: 'tc-badge', type: 'text', content: '主讲讲师', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.bg' }, letterSpacing: 6, textAlign: 'center', x: 180, y: 486, width: 200, height: 36, zIndex: 4 },
      { id: 'tc-badge-rule', type: 'shape', shapeKind: 'rect', x: 240, y: 540, width: 80, height: 3, fill: { $t: 'colors.accent' }, zIndex: 4 },
      { id: 'tc-course', type: 'text', content: '结构化表达 · 8 周训练营', fontFamily: { $t: 'fonts.sub' }, fontSize: 22, color: { $t: 'colors.bg' }, opacity: 0.85, letterSpacing: 2, textAlign: 'center', x: 96, y: 578, width: 368, height: 34, zIndex: 4, editable: { content: true } },
      { id: 'tc-name', type: 'text', content: '陈 默', fontFamily: { $t: 'fonts.heading' }, fontSize: 104, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 6, x: 654, y: 132, width: 600, height: 128, zIndex: 4, animation: { name: 'slideInRight', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 72, max: 140 } } },
      { id: 'tc-title', type: 'text', content: '前 4A 策略总监　/　提案教练　/　讲结构化表达', fontFamily: { $t: 'fonts.sub' }, fontSize: 30, color: { $t: 'colors.block' }, letterSpacing: 1, x: 654, y: 286, width: 1000, height: 42, zIndex: 4, editable: { content: true } },
      { id: 'tc-hair', type: 'shape', shapeKind: 'rect', x: 654, y: 356, width: 1000, height: 2, fill: { $t: 'colors.ink' }, opacity: 0.18, zIndex: 4 },
      { id: 'tc-bio', type: 'text', content: '把「说不清」变成「说得清」。\n这些年旁听过很多次「你到底想说什么」，才把方法拆成八周。\n这套方法只解决一件事：让结论在三句话内站住。', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, color: { $t: 'colors.ink' }, opacity: 0.86, lineHeight: 1.78, x: 654, y: 392, width: 1010, height: 150, zIndex: 4, editable: { content: true } },
      ...[['代表作', '《提案的骨架》· 累计印刷 9 次'], ['授课风格', '拆真实案例，不留作业等于白来'], ['适合谁来', '汇报总被打断的产品、市场与咨询同学']].map((r, i) => ([
        { id: `tc-f-${i}`, type: 'text' as const, content: r[0], fontFamily: { $t: 'fonts.sub' } as any, fontSize: 22, fontWeight: '700', color: { $t: 'colors.block' } as any, letterSpacing: 3, x: 654, y: 588 + i * 52, width: 140, height: 34, zIndex: 4 },
        { id: `tc-fv-${i}`, type: 'text' as const, content: r[1] as string, fontFamily: { $t: 'fonts.sub' } as any, fontSize: 26, color: { $t: 'colors.ink' } as any, opacity: 0.78, x: 812, y: 588 + i * 52, width: 880, height: 34, zIndex: 4, editable: { content: true } as any }
      ])).flat(),
      { id: 'tc-side', type: 'text', content: 'TEACHER PROFILE', fontFamily: { $t: 'fonts.sub' }, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.35, letterSpacing: 10, textAlign: 'right', x: 1360, y: 692, width: 380, height: 30, zIndex: 4 }
    ]
  },

  // 4. 打卡第 N 天日签（1:1）
  {
    id: 'course-checkin-day', name: '打卡日签进度卡', version: '1.0.0', category: 'course',
    tags: ['course', '打卡', '日签', '自律', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FEF3C7"/><rect x="14" y="14" width="72" height="72" fill="none" stroke="%23B45309" stroke-width="2"/><text x="50" y="58" font-size="34" text-anchor="middle" fill="%23B45309" font-family="Impact">21</text><g fill="%23B45309"><circle cx="30" cy="76" r="3"/><circle cx="40" cy="76" r="3"/><circle cx="50" cy="76" r="3"/></g></svg>',
    tokens: {
      colors: {
        bg: { label: '纸色', default: '#FEF3C7', options: ['#FEF3C7', '#FDF6E3', '#ECFCCB', '#EFF6FF', '#F5F5F4'] },
        ink: { label: '印墨', default: '#7C2D12', options: ['#7C2D12', '#1C1917', '#134E4A', '#0F172A'] },
        accent: { label: '强调', default: '#B45309', options: ['#B45309', '#C2410C', '#15803D', '#1D4ED8', '#BE123C'] },
        faint: { label: '浅痕', default: '#D6BC8A', options: ['#D6BC8A', '#E7D8B9', '#A8A29E', '#BFDBFE'] }
      },
      fonts: { number: fontTok('数字字体', IMPACT, [IMPACT, SERIF, MONO, SANS]), heading: fontTok('标题字体', HEI, [HEI, SONG, KAI]), sub: fontTok('正文字体', SANS, [SANS, HEI, MONO]) }
    },
    presets: [
      { name: '暖杏日签', colors: { bg: '#FEF3C7', ink: '#7C2D12', accent: '#B45309', faint: '#D6BC8A' } },
      { name: '松间新绿', colors: { bg: '#ECFCCB', ink: '#134E4A', accent: '#15803D', faint: '#A8A29E' } },
      { name: '湖蓝自习', colors: { bg: '#EFF6FF', ink: '#0F172A', accent: '#1D4ED8', faint: '#BFDBFE' } },
      { name: '石墨硬抄', colors: { bg: '#F5F5F4', ink: '#1C1917', accent: '#BE123C', faint: '#E7D8B9' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ci-frame', type: 'shape', shapeKind: 'rect', x: 56, y: 56, width: 968, height: 968, fill: 'transparent', border: { color: { $t: 'colors.ink' }, width: 2, style: 'solid' }, opacity: 0.85, zIndex: 1 },
      { id: 'ci-frame-in', type: 'shape', shapeKind: 'rect', x: 72, y: 72, width: 936, height: 936, fill: 'transparent', border: { color: { $t: 'colors.faint' }, width: 1, style: 'dashed' }, zIndex: 1 },
      { id: 'ci-grid', type: 'image', src: dotGrid(936, 936, 48, 2, 'rgba(124,45,18,0.12)'), x: 72, y: 72, width: 936, height: 936, objectFit: 'fill', zIndex: 2 },
      { id: 'ci-head', type: 'text', content: 'SELF-STUDY LOG　·　英语晨读', fontFamily: { $t: 'fonts.sub' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, textAlign: 'center', x: 180, y: 128, width: 720, height: 34, zIndex: 3, editable: { content: true } },
      { id: 'ci-head-rule', type: 'shape', shapeKind: 'rect', x: 400, y: 178, width: 280, height: 2, fill: { $t: 'colors.ink' }, opacity: 0.3, zIndex: 3 },
      { id: 'ci-label', type: 'text', content: '第', fontFamily: { $t: 'fonts.heading' }, fontSize: 44, color: { $t: 'colors.ink' }, opacity: 0.75, x: 298, y: 292, width: 60, height: 60, zIndex: 3 },
      { id: 'ci-day', type: 'text', content: '21', fontFamily: { $t: 'fonts.number' }, fontSize: 330, fontWeight: '400', color: { $t: 'colors.accent' }, textAlign: 'center', x: 300, y: 216, width: 480, height: 340, zIndex: 3, animation: { name: 'zoomIn', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 220, max: 420 } } },
      { id: 'ci-label2', type: 'text', content: '天', fontFamily: { $t: 'fonts.heading' }, fontSize: 44, fontWeight: '400', color: { $t: 'colors.ink' }, opacity: 0.75, x: 738, y: 292, width: 60, height: 60, zIndex: 3 },
      { id: 'ci-target', type: 'image', src: courseCheckinArt(), x: 742, y: 142, width: 260, height: 260, objectFit: 'fill', borderRadius: 16, zIndex: 3, animation: { name: 'wobble', duration: 7000, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'ci-quote', type: 'text', content: '第 21 天，闹钟还没响，我先醒了。\n晨读这件事，慢慢就不靠意志力了。', fontFamily: { $t: 'fonts.heading' }, fontSize: 40, color: { $t: 'colors.ink' }, lineHeight: 1.72, textAlign: 'center', x: 180, y: 596, width: 720, height: 140, zIndex: 3, animation: { name: 'rise', duration: 900, delay: 400 }, editable: { content: true } },
      { id: 'ci-today', type: 'text', content: '今日完成　精读 1 篇　·　生词 24 个　·　跟读 15 分钟', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, color: { $t: 'colors.ink' }, opacity: 0.72, textAlign: 'center', x: 140, y: 768, width: 800, height: 38, zIndex: 3, editable: { content: true } },
      ...Array.from({ length: 21 }, (_, i) => ({ id: `ci-dot-${i}`, type: 'shape' as const, shapeKind: 'circle' as const, x: 306 + (i % 21) * 22, y: 838, width: 12, height: 12, fill: { $t: 'colors.accent' }, opacity: 0.9, group: 'dots', zIndex: 3 })),
      { id: 'ci-progress', type: 'text', content: '21 / 100　·　连续未中断 21 天', fontFamily: { $t: 'fonts.sub' }, fontSize: 22, color: { $t: 'colors.accent' }, letterSpacing: 2, textAlign: 'center', x: 300, y: 872, width: 480, height: 32, zIndex: 3, editable: { content: true } },
      { id: 'ci-date', type: 'text', content: '2026 年 9 月 21 日　星期一　·　晴', fontFamily: { $t: 'fonts.sub' }, fontSize: 24, color: { $t: 'colors.ink' }, opacity: 0.6, textAlign: 'center', x: 240, y: 930, width: 600, height: 34, zIndex: 3, editable: { content: true } }
    ]
  },

  // 5. 考试倒计时横幅（2.35:1 公众号头图）
  {
    id: 'course-exam-countdown', name: '考试倒计时横幅', version: '1.0.0', category: 'course',
    tags: ['course', '倒计时', '考研', '考公', '冲刺', '2.35:1', '公众号'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="68" viewBox="0 0 160 68"><rect width="160" height="68" fill="%23FEF3C7"/><rect x="0" y="0" width="160" height="8" fill="%23DC2626"/><text x="60" y="52" font-size="42" fill="%237C2D12" font-family="Impact">88</text><rect x="120" y="24" width="6" height="30" fill="%23B45309"/><path d="M116 20h14l-7 12z" fill="%23DC2626"/></svg>',
    tokens: {
      colors: {
        bg: { label: '标语底', default: '#FEF3C7', options: ['#FEF3C7', '#FDF6E3', '#F8FAFC', '#FBCFE8', '#DBEAFE'] },
        ink: { label: '黑字', default: '#1C1917', options: ['#1C1917', '#0F172A', '#3F3F46', '#431407'] },
        alarm: { label: '警示红', default: '#DC2626', options: ['#DC2626', '#B91C1C', '#C2410C', '#BE123C'] },
        deep: { label: '副色', default: '#7C2D12', options: ['#7C2D12', '#134E4A', '#1E3A8A', '#57534E'] }
      },
      fonts: { number: fontTok('数字字体', IMPACT, [IMPACT, SANS, SERIF, MONO]), heading: fontTok('口号字体', HEI, [HEI, SONG, SANS]), sub: fontTok('正文字体', SANS, [SANS, HEI, MONO]) }
    },
    presets: [
      { name: '冲刺暖杏', colors: { bg: '#FEF3C7', ink: '#1C1917', alarm: '#DC2626', deep: '#7C2D12' } },
      { name: '雪白朱红', colors: { bg: '#F8FAFC', ink: '#0F172A', alarm: '#B91C1C', deep: '#1E3A8A' } },
      { name: '粉板青墨', colors: { bg: '#FBCFE8', ink: '#3F3F46', alarm: '#BE123C', deep: '#134E4A' } },
      { name: '晨雾蓝调', colors: { bg: '#DBEAFE', ink: '#1C1917', alarm: '#C2410C', deep: '#57534E' } }
    ],
    canvas: { virtualWidth: 1800, virtualHeight: 766, defaultWidth: 1800, defaultHeight: 766, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'ec-tape-t', type: 'image', src: stripes(1800, 30, 40, '%23DC2626', 18), x: 0, y: 0, width: 1800, height: 30, objectFit: 'fill', zIndex: 1 },
      { id: 'ec-tape-b', type: 'image', src: stripes(1800, 30, 40, '%23DC2626', 18), x: 0, y: 736, width: 1800, height: 30, objectFit: 'fill', zIndex: 1 },
      { id: 'ec-hourglass', type: 'image', src: courseExamArt(), x: 1436, y: 118, width: 320, height: 400, objectFit: 'fill', zIndex: 2, animation: { name: 'wobble', duration: 6000, iterationCount: 'infinite', easing: 'ease-in-out' } },
      { id: 'ec-kicker', type: 'text', content: 'FINAL SPRINT　·　全国硕士研究生统一招生考试', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.alarm' }, letterSpacing: 6, x: 120, y: 96, width: 1100, height: 36, zIndex: 3, editable: { content: true } },
      { id: 'ec-label', type: 'text', content: '距离开考还有', fontFamily: { $t: 'fonts.heading' }, fontSize: 52, fontWeight: '700', color: { $t: 'colors.deep' }, x: 118, y: 156, width: 520, height: 70, zIndex: 3, editable: { content: true } },
      { id: 'ec-days', type: 'text', content: '88', fontFamily: { $t: 'fonts.number' }, fontSize: 380, fontWeight: '400', color: { $t: 'colors.ink' }, letterSpacing: -6, x: 110, y: 216, width: 620, height: 400, zIndex: 3, animation: { name: 'zoomIn', duration: 1000 }, editable: { content: true, fontSize: { type: 'range', min: 260, max: 460 } } },
      { id: 'ec-days-unit', type: 'text', content: '天', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '900', color: { $t: 'colors.alarm' }, x: 690, y: 470, width: 110, height: 110, zIndex: 3, editable: { content: true } },
      { id: 'ec-rule', type: 'shape', shapeKind: 'rect', x: 830, y: 240, width: 3, height: 340, fill: { $t: 'colors.ink' }, opacity: 0.22, zIndex: 3 },
      { id: 'ec-slogan', type: 'text', content: '把 88 天\n拆成 88 张清单', fontFamily: { $t: 'fonts.heading' }, fontSize: 76, fontWeight: '900', color: { $t: 'colors.deep' }, lineHeight: 1.3, x: 890, y: 244, width: 580, height: 210, zIndex: 3, animation: { name: 'fadeInUp', duration: 900, delay: 400 }, editable: { content: true, fontSize: { type: 'range', min: 52, max: 96 } } },
      { id: 'ec-plan', type: 'text', content: '今日三件事　1. 数学真题 1 套　2. 英语外刊 2 篇　3. 政治错题回炉 40 题', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, color: { $t: 'colors.ink' }, opacity: 0.8, x: 890, y: 472, width: 470, height: 96, lineHeight: 1.6, zIndex: 3, editable: { content: true } },
      { id: 'ec-date', type: 'text', content: '开考日 12 月 21 日　·　考点 石家庄市第 14 中学', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, color: { $t: 'colors.alarm' }, letterSpacing: 1, x: 120, y: 648, width: 900, height: 38, zIndex: 3, editable: { content: true } },
      { id: 'ec-sign', type: 'text', content: '自律委员会 · 每日打卡群', fontFamily: { $t: 'fonts.sub' }, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.5, letterSpacing: 2, textAlign: 'right', x: 1160, y: 652, width: 520, height: 32, zIndex: 3 }
    ]
  },

  // 6. 知识专栏文章头图（16:9）
  {
    id: 'course-column', name: '知识专栏文章头图', version: '1.0.0', category: 'course',
    tags: ['course', '专栏', '长文', '头图', '16:9'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%23F5F5F4"/><rect x="0" y="0" width="46" height="90" fill="%23134E4A"/><rect x="58" y="24" width="70" height="9" fill="%231C1917"/><rect x="58" y="40" width="50" height="9" fill="%231C1917" opacity="0.6"/><rect x="58" y="62" width="34" height="4" fill="%23B45309"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸白', default: '#F5F5F4', options: ['#F5F5F4', '#FBF6E7', '#FFFFFF', '#EFF6FF', '#ECFCCB'] },
        block: { label: '书脊色', default: '#134E4A', options: ['#134E4A', '#1E3A8A', '#7C2D12', '#1C1917', '#3F3F46'] },
        ink: { label: '标题墨', default: '#1C1917', options: ['#1C1917', '#0F172A', '#134E4A', '#292524'] },
        accent: { label: '栏目色', default: '#B45309', options: ['#B45309', '#1D4ED8', '#15803D', '#BE123C', '#0891B2'] }
      },
      fonts: { heading: fontTok('标题字体', SONG, [SONG, HEI, KAI, SERIF]), sub: fontTok('正文字体', HEI, [HEI, SANS, SERIF, MONO]) }
    },
    presets: [
      { name: '松墨纸白', colors: { bg: '#F5F5F4', block: '#134E4A', ink: '#1C1917', accent: '#B45309' } },
      { name: '藏青学院', colors: { bg: '#FBF6E7', block: '#1E3A8A', ink: '#0F172A', accent: '#1D4ED8' } },
      { name: '陶土暖白', colors: { bg: '#FFFFFF', block: '#7C2D12', ink: '#292524', accent: '#15803D' } },
      { name: '石墨青栏', colors: { bg: '#EFF6FF', block: '#1C1917', ink: '#134E4A', accent: '#0891B2' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'co-spine', type: 'shape', shapeKind: 'rect', x: 0, y: 0, width: 430, height: 1080, fill: { $t: 'colors.block' }, zIndex: 1 },
      { id: 'co-spine-grain', type: 'image', src: dotGrid(430, 1080, 46, 2, 'rgba(255,255,255,0.14)'), x: 0, y: 0, width: 430, height: 1080, objectFit: 'fill', zIndex: 2 },
      { id: 'co-spine-hair', type: 'shape', shapeKind: 'rect', x: 372, y: 120, width: 2, height: 840, fill: { $t: 'colors.bg' }, opacity: 0.35, zIndex: 2 },
      { id: 'co-col', type: 'text', content: '认知\n工具箱', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '900', color: { $t: 'colors.bg' }, lineHeight: 1.24, letterSpacing: 1, x: 84, y: 168, width: 288, height: 250, zIndex: 3, editable: { content: true, fontSize: { type: 'range', min: 64, max: 96 } } },
      { id: 'co-no', type: 'text', content: 'VOL. 24　·　第 24 篇', fontFamily: { $t: 'fonts.sub' }, fontSize: 28, color: { $t: 'colors.bg' }, opacity: 0.85, letterSpacing: 1, x: 84, y: 470, width: 304, height: 38, zIndex: 3, editable: { content: true } },
      { id: 'co-badge', type: 'image', src: courseColumnArt(), x: 84, y: 596, width: 260, height: 300, objectFit: 'fill', zIndex: 3, animation: { name: 'swing', duration: 8000, iterationCount: 'infinite', easing: 'ease-in-out' }, editable: { position: true, size: { type: 'scale' } } },
      { id: 'co-kicker', type: 'text', content: '为什么你总是「懂了但用不出来」', fontFamily: { $t: 'fonts.sub' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 2, x: 520, y: 226, width: 1200, height: 40, zIndex: 3, editable: { content: true } },
      { id: 'co-title', type: 'text', content: '知识的幻觉：\n从「看懂」到「会用」的 4 道关口', fontFamily: { $t: 'fonts.heading' }, fontSize: 76, fontWeight: '900', color: { $t: 'colors.ink' }, lineHeight: 1.34, x: 520, y: 292, width: 1300, height: 240, zIndex: 3, animation: { name: 'inkReveal', duration: 1300 }, editable: { content: true, fontSize: { type: 'range', min: 56, max: 96 }, position: true } },
      { id: 'co-rule', type: 'shape', shapeKind: 'rect', x: 520, y: 578, width: 200, height: 4, fill: { $t: 'colors.accent' }, zIndex: 3 },
      { id: 'co-desc', type: 'text', content: '读的时候顺畅，用的时候空白——问题不在记性。\n这一篇拆四道关口，每关给一个当天能练的方法。', fontFamily: { $t: 'fonts.sub' }, fontSize: 32, color: { $t: 'colors.ink' }, opacity: 0.78, lineHeight: 1.72, x: 520, y: 622, width: 1220, height: 120, zIndex: 3, animation: { name: 'fadeInUp', duration: 900, delay: 400 }, editable: { content: true } },
      { id: 'co-meta-1', type: 'text', content: '阅读 18 分钟', fontFamily: { $t: 'fonts.sub' }, fontSize: 25, color: { $t: 'colors.ink' }, opacity: 0.62, x: 520, y: 796, width: 220, height: 34, zIndex: 3, editable: { content: true } },
      { id: 'co-meta-sep1', type: 'shape', shapeKind: 'rect', x: 756, y: 806, width: 2, height: 22, fill: { $t: 'colors.ink' }, opacity: 0.35, zIndex: 3 },
      { id: 'co-meta-2', type: 'text', content: '附练习模板 1 份', fontFamily: { $t: 'fonts.sub' }, fontSize: 25, color: { $t: 'colors.ink' }, opacity: 0.62, x: 786, y: 796, width: 260, height: 34, zIndex: 3, editable: { content: true } },
      { id: 'co-meta-sep2', type: 'shape', shapeKind: 'rect', x: 1062, y: 806, width: 2, height: 22, fill: { $t: 'colors.ink' }, opacity: 0.35, zIndex: 3 },
      { id: 'co-meta-3', type: 'text', content: '每周三更新', fontFamily: { $t: 'fonts.sub' }, fontSize: 25, color: { $t: 'colors.ink' }, opacity: 0.62, x: 1092, y: 796, width: 220, height: 34, zIndex: 3 },
      { id: 'co-author', type: 'text', content: '文 / 陈默　·　2026.09.21', fontFamily: { $t: 'fonts.sub' }, fontSize: 26, fontWeight: '700', color: { $t: 'colors.block' }, letterSpacing: 1, x: 520, y: 902, width: 700, height: 38, zIndex: 3, editable: { content: true } },
      { id: 'co-foot', type: 'text', content: 'COGNITION TOOLKIT', fontFamily: { $t: 'fonts.sub' }, fontSize: 22, color: { $t: 'colors.ink' }, opacity: 0.3, letterSpacing: 12, textAlign: 'right', x: 1280, y: 906, width: 460, height: 30, zIndex: 3 }
    ]
  },

  // 7. 报名优惠卡（3:4）—— 早鸟倒计时 + 立省价 + 加赠 + CTA
  {
    id: 'course-enroll-offer', name: '报名优惠卡', version: '2.0.0', category: 'course',
    tags: ['course', '报名', '优惠', '早鸟', '3:4', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="108" height="144" viewBox="0 0 108 144"><rect width="108" height="144" fill="%231E3A8A"/><rect x="10" y="12" width="64" height="12" fill="%23FBF6E7"/><rect x="10" y="30" width="52" height="12" fill="%23F97316"/><rect x="8" y="54" width="92" height="80" rx="6" fill="%23FBF6E7"/><rect x="34" y="72" width="42" height="30" rx="3" fill="%231C2430"/><rect x="38" y="76" width="34" height="22" fill="%23FFFFFF"/><rect x="16" y="62" width="12" height="12" fill="%23F6CE54"/><rect x="80" y="62" width="12" height="12" fill="%23A8D8B9"/></svg>',
    tokens: {
      colors: {
        bg: { label: '封面底', default: '#1E3A8A', options: ['#1E3A8A', '#134E4A', '#7C2D12', '#3F3F46'] },
        paper: { label: '纸面', default: '#FBF6E7', options: ['#FBF6E7', '#FDF6E3', '#FFFFFF', '#F5F1E8'] },
        ink: { label: '正文墨', default: '#1C1917', options: ['#1C1917', '#0F172A', '#134E4A', '#292524'] },
        accent: { label: '强调橙', default: '#F97316', options: ['#F97316', '#0F766E', '#B45309', '#BE123C'] }
      },
      fonts: { heading: fontTok('标题字体', SONG, [SONG, HEI, KAI]), sub: fontTok('正文字体', HEI, [HEI, SANS, SERIF, MONO]) }
    },
    presets: [
      { name: '学院靛蓝', colors: { bg: '#1E3A8A', paper: '#FBF6E7', ink: '#1C1917', accent: '#F97316' } },
      { name: '松墨米纸', colors: { bg: '#134E4A', paper: '#FDF6E3', ink: '#0F172A', accent: '#0F766E' } },
      { name: '陶土暖橙', colors: { bg: '#7C2D12', paper: '#F5F1E8', ink: '#292524', accent: '#B45309' } },
      { name: '石墨玫瑰', colors: { bg: '#3F3F46', paper: '#FFFFFF', ink: '#1C1917', accent: '#BE123C' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1440, defaultWidth: 1080, defaultHeight: 1440, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'workshop-art', type: 'image', src: workshopArt('#F97316'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1440, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'enroll-kicker', type: 'text', content: 'SPRING COHORT · 春季训练营', fontFamily: { $t: 'fonts.sub' }, fontSize: 25, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 4, x: 80, y: 70, width: 760, height: 38, zIndex: 4 },
      { id: 'enroll-title', type: 'text', content: '产品经理\n入门实战课', fontFamily: { $t: 'fonts.heading' }, fontSize: 100, fontWeight: '900', color: { $t: 'colors.paper' }, lineHeight: 1.2, x: 76, y: 126, width: 720, height: 260, zIndex: 4, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 78, max: 118 } } },
      { id: 'enroll-hook', type: 'text', content: '八周时间，做完一个能拿出手的作品', fontFamily: { $t: 'fonts.sub' }, fontSize: 35, fontWeight: '700', color: { $t: 'colors.paper' }, opacity: 0.92, x: 80, y: 408, width: 880, height: 52, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
      { id: 'enroll-price', type: 'shape', shapeKind: 'rect', x: 80, y: 1272, width: 452, height: 72, fill: { $t: 'colors.paper' }, borderRadius: 36, zIndex: 5 },
      { id: 'enroll-price-t', type: 'text', content: '早鸟价 ¥1,980 · 原价 ¥2,680', fontFamily: { $t: 'fonts.sub' }, fontSize: 29, fontWeight: '800', color: { $t: 'colors.ink' }, textAlign: 'center', lineHeight: 2.48, x: 80, y: 1272, width: 452, height: 72, zIndex: 6, editable: { content: true } },
      { id: 'enroll-cta', type: 'shape', shapeKind: 'rect', x: 660, y: 1272, width: 340, height: 72, fill: { $t: 'colors.accent' }, borderRadius: 36, zIndex: 5 },
      { id: 'enroll-cta-t', type: 'text', content: '查看课程大纲', fontFamily: { $t: 'fonts.sub' }, fontSize: 30, fontWeight: '800', color: '#FFFFFF', textAlign: 'center', lineHeight: 2.4, x: 660, y: 1272, width: 340, height: 72, zIndex: 6, editable: { content: true } }
    ]
  },

  // 8. 学员成果墙（16:9）—— 三张头像虚位 + 数据条
  {
    id: 'course-result-wall', name: '学员成果墙', version: '2.0.0', category: 'course',
    tags: ['course', '成果', '学员', '口碑', '16:9', 'svg'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%23F3EAD2"/><rect x="10" y="10" width="76" height="10" fill="%237C2D12"/><rect x="12" y="30" width="34" height="42" fill="%235A3A26"/><rect x="17" y="35" width="24" height="32" fill="%23F6D9A8"/><rect x="56" y="30" width="34" height="42" fill="%235A3A26"/><rect x="61" y="35" width="24" height="32" fill="%23EEF2F7"/><rect x="100" y="30" width="34" height="42" fill="%235A3A26"/><rect x="105" y="35" width="24" height="32" fill="%23DCE8C8"/><rect x="58" y="78" width="44" height="6" fill="%238A5A34"/></svg>',
    tokens: {
      colors: {
        bg: { label: '纸色', default: '#F3EAD2', options: ['#F3EAD2', '#FDF6E3', '#ECFCCB', '#EFF6FF'] },
        ink: { label: '印墨', default: '#7C2D12', options: ['#7C2D12', '#1C1917', '#134E4A', '#0F172A'] },
        accent: { label: '强调', default: '#B45309', options: ['#B45309', '#C2410C', '#15803D', '#1D4ED8'] },
        faint: { label: '浅痕', default: '#D6BC8A', options: ['#D6BC8A', '#E7D8B9', '#A8C8A0', '#BFDBFE'] }
      },
      fonts: { heading: fontTok('标题字体', HEI, [HEI, SONG, KAI]), sub: fontTok('正文字体', SANS, [SANS, HEI, MONO]) }
    },
    presets: [
      { name: '暖杏画廊', colors: { bg: '#F3EAD2', ink: '#7C2D12', accent: '#B45309', faint: '#D6BC8A' } },
      { name: '米纸陶土', colors: { bg: '#FDF6E3', ink: '#1C1917', accent: '#C2410C', faint: '#E7D8B9' } },
      { name: '松间新绿', colors: { bg: '#ECFCCB', ink: '#134E4A', accent: '#15803D', faint: '#A8C8A0' } },
      { name: '湖蓝自习', colors: { bg: '#EFF6FF', ink: '#0F172A', accent: '#1D4ED8', faint: '#BFDBFE' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'gallery-art', type: 'image', src: galleryWallArt('#7C2D12', '#B45309'), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
      { id: 'wall-kicker', type: 'text', content: 'STUDENT WORKS · 学员作品墙', fontFamily: { $t: 'fonts.sub' }, fontSize: 25, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 5, x: 110, y: 128, width: 720, height: 38, zIndex: 4 },
      { id: 'wall-title', type: 'text', content: '墙上多了这些作品', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '900', color: { $t: 'colors.ink' }, x: 104, y: 178, width: 820, height: 112, zIndex: 4, animation: { name: 'fadeInUp', duration: 900 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 100 } } },
      { id: 'wall-hook', type: 'text', content: '每一幅，都是学员自己做完的', fontFamily: { $t: 'fonts.sub' }, fontSize: 34, fontWeight: '700', color: { $t: 'colors.accent' }, textAlign: 'right', x: 1180, y: 216, width: 630, height: 52, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } }
    ]
  }
]
