// src/core/templates/tech/tech.ts
// 量子吊灯（稀释制冷机层叠金盘）+ 主板真芯片（散热盖/引脚/电容阵列）。
// 原「网格圆圈凑数 / PCB 底纹无主体 + 编造规格」重做，删全部编造数字。
import { SANS, IMPACT_SANS, INTER, fontTok, COURIER } from '../_fx/common'
import type { Template } from '@/types/types'
import { quantumChandelierArt, chipBoardArt } from '../_fx/artA'

export const techTemplates: Template[] = [
{
  id: 'tech-quantum-grid', name: '量子吊灯', version: '2.0.0', category: 'tech',
  tags: ['tech', 'quantum', 'chandelier', 'cryostat', 'dark'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23050814"/><rect x="52" y="8" width="40" height="10" rx="3" fill="%2316222E" stroke="%238FA3B5"/><ellipse cx="72" cy="30" rx="24" ry="5" fill="%23EDBE62"/><ellipse cx="72" cy="48" rx="21" ry="5" fill="%23D9A441"/><ellipse cx="72" cy="66" rx="17" ry="4" fill="%23D9A441"/><rect x="62" y="78" width="20" height="12" rx="2" fill="%23D9A441"/><rect x="8" y="24" width="34" height="6" fill="%23FFFFFF"/><rect x="8" y="35" width="26" height="6" fill="%23FFFFFF" opacity="0.75"/><rect x="8" y="52" width="30" height="3" fill="%2300F0FF"/></svg>',
  tokens: {
    colors: {
      bg: { label: '背景', default: '#050814', options: ['#050814', '#030712', '#04141C', '#020617'] },
      primary: { label: '主色', default: '#FFFFFF', options: ['#FFFFFF', '#F8FAFC', '#EAF6F0', '#E0F2FE'] },
      accent: { label: '科技青', default: '#00F0FF', options: ['#00F0FF', '#22D3EE', '#2DD4BF', '#38BDF8'] }
    },
    fonts: { heading: fontTok('标题字体', SANS, [SANS, IMPACT_SANS, INTER]) }
  },
  presets: [
    { name: '极夜科技青', colors: { bg: '#050814', primary: '#FFFFFF', accent: '#00F0FF' } },
    { name: '终端青', colors: { bg: '#030712', primary: '#F8FAFC', accent: '#22D3EE' } },
    { name: '冷凝青绿', colors: { bg: '#04141C', primary: '#EAF6F0', accent: '#2DD4BF' } },
    { name: '深海量子蓝', colors: { bg: '#020617', primary: '#E0F2FE', accent: '#38BDF8' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'qg-art', type: 'image', src: quantumChandelierArt('#00F0FF'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'system-text', type: 'text', content: 'QUANTUM HARDWARE // 导览', fontFamily: COURIER, fontSize: 19, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 2, x: 84, y: 96, width: 520, height: 30, zIndex: 3, editable: { content: true } },
    { id: 'hero-title', type: 'text', content: '量子计算机\n像一盏吊灯', fontFamily: { $t: 'fonts.heading' }, fontSize: 84, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.16, letterSpacing: 1, x: 84, y: 168, width: 470, height: 220, zIndex: 4, animation: { name: 'fadeInUp', duration: 700 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 96 }, position: true } },
    { id: 'hero-sub', type: 'text', content: '金盘一层层往下，温度一层层往下，\n最底下那块芯片，才是主角。', fontFamily: { $t: 'fonts.heading' }, fontSize: 25, fontWeight: '500', color: { $t: 'colors.primary' }, opacity: 0.85, lineHeight: 1.6, x: 84, y: 404, width: 430, height: 92, zIndex: 4, animation: { name: 'fadeInUp', duration: 700, delay: 420 }, editable: { content: true, position: true } },
    { id: 'bar-value-a', type: 'text', content: '稀释制冷机 · 层层降温', fontFamily: COURIER, fontSize: 19, fontWeight: '700', color: { $t: 'colors.accent' }, x: 84, y: 836, width: 420, height: 28, zIndex: 3, editable: { content: true } },
    { id: 'bar-value-b', type: 'text', content: '接近绝对零度，才算开工', fontFamily: COURIER, fontSize: 19, color: { $t: 'colors.primary' }, opacity: 0.65, x: 84, y: 872, width: 420, height: 28, zIndex: 3, editable: { content: true } },
    { id: 'code-tag', type: 'text', content: 'QUBITS · 量子比特', fontFamily: COURIER, fontSize: 18, fontWeight: '400', color: { $t: 'colors.primary' }, opacity: 0.4, letterSpacing: 3, x: 84, y: 928, width: 420, height: 28, zIndex: 2, editable: { content: true } }
  ]
},
{
  id: 'tech-circuit-ai', name: '神经智能算力', version: '2.0.0', category: 'tech',
  tags: ['tech', 'ai', 'chip', 'pcb', 'computing'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23020617"/><rect x="44" y="18" width="50" height="66" rx="5" fill="%230B3542" stroke="%2338BDF8"/><rect x="56" y="32" width="27" height="27" rx="3" fill="%239AA7B4"/><text x="69" y="51" font-family="monospace" font-size="13" font-weight="700" fill="%233E4A56" text-anchor="middle">AI</text><path d="M48 70 H90 M48 78 H76" stroke="%23D9A441" stroke-width="2"/><rect x="8" y="20" width="30" height="6" fill="%23F8FAFC"/><rect x="8" y="31" width="22" height="6" fill="%23F8FAFC" opacity="0.75"/></svg>',
  tokens: {
    colors: {
      bg: { label: '背景', default: '#020617', options: ['#020617', '#0A1626', '#04141C', '#111827'] },
      primary: { label: '主色', default: '#F8FAFC', options: ['#F8FAFC', '#FFFFFF', '#EAF6F0', '#E2E8F0'] },
      accent: { label: '科技蓝', default: '#38BDF8', options: ['#38BDF8', '#0EA5E9', '#2DD4BF', '#22D3EE'] }
    },
    fonts: { heading: fontTok('标题字体', SANS, [SANS, IMPACT_SANS, INTER]) }
  },
  presets: [
    { name: '深海算力蓝', colors: { bg: '#020617', primary: '#F8FAFC', accent: '#38BDF8' } },
    { name: '机房蓝', colors: { bg: '#0A1626', primary: '#FFFFFF', accent: '#0EA5E9' } },
    { name: '冷凝青绿', colors: { bg: '#04141C', primary: '#EAF6F0', accent: '#2DD4BF' } },
    { name: '碳素极简灰', colors: { bg: '#111827', primary: '#E2E8F0', accent: '#22D3EE' } }
  ],
  canvas: { virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' } },
  elements: [
    { id: 'pcb-art', type: 'image', src: chipBoardArt('#38BDF8'), objectFit: 'fill', x: 0, y: 0, width: 1000, height: 1000, zIndex: 1, animation: { name: 'fadeIn', duration: 1000 } },
    { id: 'badge-ai', type: 'text', content: 'ON THE BOARD // 主板近看', fontFamily: COURIER, fontSize: 20, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 1, x: 84, y: 120, width: 460, height: 30, zIndex: 2, editable: { content: true, position: true } },
    { id: 'title-ai', type: 'text', content: '算力\n长这样', fontFamily: { $t: 'fonts.heading' }, fontSize: 104, fontWeight: '900', color: { $t: 'colors.primary' }, lineHeight: 1.14, letterSpacing: 2, x: 84, y: 196, width: 400, height: 260, zIndex: 3, animation: { name: 'fadeIn', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 76, max: 116 }, position: true } },
    { id: 'sub-cn', type: 'text', content: '散热盖底下，\n每一根引脚都有去处。', fontFamily: { $t: 'fonts.heading' }, fontSize: 27, fontWeight: '500', color: { $t: 'colors.primary' }, opacity: 0.88, lineHeight: 1.6, x: 84, y: 486, width: 380, height: 96, zIndex: 3, animation: { name: 'fadeInUp', duration: 700, delay: 400 }, editable: { content: true, position: true } },
    { id: 'chip-layer-a', type: 'text', content: 'U1 · 主芯片', fontFamily: COURIER, fontSize: 18, fontWeight: '700', color: { $t: 'colors.accent' }, x: 84, y: 640, width: 300, height: 26, zIndex: 4, editable: { content: true } },
    { id: 'chip-layer-b', type: 'text', content: '电容阵列 · 晶振 · 内存槽', fontFamily: COURIER, fontSize: 18, color: { $t: 'colors.primary' }, opacity: 0.65, x: 84, y: 676, width: 360, height: 26, zIndex: 4, editable: { content: true } },
    { id: 'stats-line', type: 'text', content: '引脚 · 走线 · 焊点，一样都不能错', fontFamily: { $t: 'fonts.heading' }, fontSize: 23, fontWeight: '500', color: { $t: 'colors.primary' }, opacity: 0.65, x: 84, y: 916, width: 760, height: 36, zIndex: 3, editable: { content: true, position: true } }
  ]
}
]
