// src/core/templates/knowledge/knowledge.ts
// 两张知识钩子封面：星图（宇宙题）与注意力连线（问答题）。
// 封面只抛问题 + 视觉主体，要点与答案留正文；不编数据来源。
import type { Template } from '@/types/types'
import { SANS, INTER, SYSTEM_UI, fontTok } from '../_fx/common'
import { starChartArt } from '../_fx/artE'
import { qaEyeArt } from '../_fx/artP2'

export const knowledgeTemplates: Template[] = [
{
  id: 'knowledge-infographic-header', name: '高维科普认知大标题', version: '2.0.0', category: 'knowledge',
  tags: ['knowledge', 'infographic', 'curiosity', 'science', 'svg'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230B2440"/><rect x="10" y="12" width="56" height="11" fill="%23FFFFFF"/><rect x="10" y="28" width="40" height="11" fill="%23BAE6FD"/><circle cx="74" cy="62" r="14" fill="%23D9A05B"/><ellipse cx="74" cy="64" rx="26" ry="7" fill="none" stroke="%23F0D9AE" stroke-width="3"/><circle cx="24" cy="58" r="2.4" fill="%23FFFFFF"/><circle cx="40" cy="72" r="2" fill="%23FFFFFF"/><path d="M0 92 q30 -12 56 -4 q26 8 44 0 v12 H0 Z" fill="%23071A30"/></svg>',
  tokens: {
    colors: {
      bg: { label: '背景', default: '#0B2440', options: ['#0B2440', '#0A1E38', '#10294A', '#0C2038'] },
      primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#F0F9FF', '#E0F2FE', '#FFF7E0'] },
      accent: { label: '强调', default: '#BAE6FD', options: ['#BAE6FD', '#7DD3FC', '#A5D8F5', '#F6D9A8'] },
      ink: { label: '板面墨色', default: '#0F172A', options: ['#0F172A', '#0B2440', '#132238', '#111827'] }
    },
    fonts: { heading: fontTok('标题字体', SANS, [SANS, INTER, SYSTEM_UI]) }
  },
  presets: [
    { name: '深海星图', colors: { bg: '#0B2440', primary: '#FFFFFF', accent: '#BAE6FD', ink: '#0F172A' } },
    { name: '午夜蓝', colors: { bg: '#0A1E38', primary: '#F0F9FF', accent: '#7DD3FC', ink: '#0B2440' } },
    { name: '星云浅蓝', colors: { bg: '#10294A', primary: '#E0F2FE', accent: '#A5D8F5', ink: '#132238' } },
    { name: '暖星金', colors: { bg: '#0C2038', primary: '#FFF7E0', accent: '#F6D9A8', ink: '#111827' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'star-art', type: 'image', src: starChartArt('#BAE6FD'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'category-badge', type: 'shape', shapeKind: 'rect', x: 80, y: 72, width: 208, height: 52, fill: { $t: 'colors.primary' }, borderRadius: 26, zIndex: 3 },
    { id: 'category-text', type: 'text', content: '硬核科普 · 宇宙篇', fontFamily: { $t: 'fonts.heading' }, fontSize: 21, fontWeight: '700', color: { $t: 'colors.bg' }, textAlign: 'center', lineHeight: 2.48, x: 80, y: 72, width: 208, height: 52, zIndex: 4, editable: { content: true } },
    { id: 'hook-question', type: 'text', content: '宇宙的尽头，\n是什么？', fontFamily: { $t: 'fonts.heading' }, fontSize: 88, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.22, x: 76, y: 156, width: 640, height: 230, zIndex: 4, animation: { name: 'fadeInDown', duration: 700 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 104 }, position: true } },
    { id: 'accent-underline', type: 'shape', shapeKind: 'line', x: 82, y: 404, width: 220, height: 7, fill: { $t: 'colors.accent' }, zIndex: 4, animation: { name: 'slideInLeft', duration: 700, delay: 300 } },
    { id: 'hook-sub', type: 'text', content: '抬头看——答案藏在星图里', fontFamily: { $t: 'fonts.heading' }, fontSize: 33, fontWeight: '700', color: { $t: 'colors.accent' }, x: 80, y: 432, width: 620, height: 50, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
    { id: 'footer-note', type: 'text', content: '每周一期 · 跟着星图走', fontFamily: { $t: 'fonts.heading' }, fontSize: 21, fontWeight: '600', color: { $t: 'colors.primary' }, opacity: 0.78, letterSpacing: 3, x: 80, y: 922, width: 480, height: 32, zIndex: 4, editable: { content: true } }
  ]
},
{
  id: 'knowledge-qa-card', name: '高对比问答快卡', version: '2.0.0', category: 'knowledge',
  tags: ['knowledge', 'qa', 'learning', 'svg'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%231B1845"/><rect x="10" y="12" width="62" height="11" fill="%23FFFFFF"/><rect x="10" y="28" width="48" height="11" fill="%23F59E0B"/><path d="M18 78 Q50 34 84 78" stroke="%23F59E0B" stroke-width="4" fill="none"/><rect x="10" y="80" width="18" height="12" rx="3" fill="%23F59E0B"/><rect x="34" y="80" width="18" height="12" rx="3" fill="%232A2560"/><rect x="58" y="80" width="18" height="12" rx="3" fill="%232A2560"/></svg>',
  tokens: {
    colors: {
      bg: { label: '背景', default: '#1B1845', options: ['#1B1845', '#1E1B4B', '#17143C', '#201C52'] },
      primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#E0E7FF', '#F5F0FF', '#FFF7E0'] },
      accent: { label: '强调', default: '#F59E0B', options: ['#F59E0B', '#FBBF24', '#FB923C', '#FCD34D'] }
    },
    fonts: { heading: fontTok('标题字体', SANS, [SANS, INTER, SYSTEM_UI]) }
  },
  presets: [
    { name: '靛蓝问答', colors: { bg: '#1B1845', primary: '#FFFFFF', accent: '#F59E0B' } },
    { name: '深靛金', colors: { bg: '#1E1B4B', primary: '#E0E7FF', accent: '#FBBF24' } },
    { name: '夜紫橙', colors: { bg: '#17143C', primary: '#F5F0FF', accent: '#FB923C' } },
    { name: '靛蓝暖黄', colors: { bg: '#201C52', primary: '#FFF7E0', accent: '#FCD34D' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'attn-art', type: 'image', src: qaEyeArt('#F59E0B'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'badge-q', type: 'shape', shapeKind: 'rect', x: 80, y: 70, width: 92, height: 52, fill: { $t: 'colors.accent' }, borderRadius: 14, zIndex: 3, animation: { name: 'zoomIn', duration: 500 } },
    { id: 'badge-q-text', type: 'text', content: 'Q', fontFamily: { $t: 'fonts.heading' }, fontSize: 32, fontWeight: '900', color: '#1B1845', textAlign: 'center', lineHeight: 1.63, x: 80, y: 70, width: 92, height: 52, zIndex: 4 },
    { id: 'core-question', type: 'text', content: '它怎么知道，\n该看哪个词？', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.24, x: 76, y: 150, width: 680, height: 230, zIndex: 4, animation: { name: 'fadeIn', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 60, max: 100 }, position: true } },
    { id: 'hook-sub', type: 'text', content: '一句话里，总有个词被多看几眼', fontFamily: { $t: 'fonts.heading' }, fontSize: 32, fontWeight: '700', color: { $t: 'colors.accent' }, x: 80, y: 396, width: 680, height: 50, zIndex: 4, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
    { id: 'tag-1', group: 'tag-', type: 'shape', shapeKind: 'rect', x: 80, y: 462, width: 170, height: 44, borderRadius: 22, border: { color: { $t: 'colors.accent' }, width: 2, style: 'solid' }, zIndex: 4 },
    { id: 'tag-1-text', type: 'text', content: '# 注意力机制', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, fontWeight: '700', color: { $t: 'colors.accent' }, textAlign: 'center', lineHeight: 2.2, x: 80, y: 462, width: 170, height: 44, zIndex: 5, editable: { content: true } },
    { id: 'tag-2', group: 'tag-', type: 'shape', shapeKind: 'rect', x: 266, y: 462, width: 138, height: 44, borderRadius: 22, border: { color: { $t: 'colors.accent' }, width: 2, style: 'solid' }, zIndex: 4 },
    { id: 'tag-2-text', type: 'text', content: '# 大模型', fontFamily: { $t: 'fonts.heading' }, fontSize: 20, fontWeight: '700', color: { $t: 'colors.accent' }, textAlign: 'center', lineHeight: 2.2, x: 266, y: 462, width: 138, height: 44, zIndex: 5, editable: { content: true } },
    { id: 'footer-src', type: 'text', content: '硬核问答 · 答案在正文里', fontFamily: { $t: 'fonts.heading' }, fontSize: 21, fontWeight: '600', color: { $t: 'colors.primary' }, opacity: 0.75, letterSpacing: 2, x: 80, y: 938, width: 520, height: 32, zIndex: 4, editable: { content: true } }
  ]
}
]
