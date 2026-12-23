// src/core/templates/video/hy-chroma-mesh.ts
// HY 系列 · 虹彩流体网格（16:9 视频封面）｜ 对标当下 AI 生成图像的渐变审美
import type { Template } from '@/types/types'
import { SANS, HEI, SERIF, grainSoft, grain, fontTok } from '../_fx/trend'
import { svgUri } from '../_fx/common'
import { chromaArt } from '../_fx/artI'

export const hyChromaMeshTemplates: Template[] = [
  {
    // 三棱镜分光 + 色卡扇 + 颜料管，左标题
    id: 'hy-chroma-mesh', name: '虹彩流体网格', version: '2.0.0', category: 'video',
    tags: ['hy', 'chroma', 'mesh', 'gradient', '16:9', 'video', 'cover'],
    thumbnail: svgUri('<rect width="160" height="90" fill="%23F5F3FF"/><polygon points="104,18 126,58 82,58" fill="%23C4B5FD" opacity="0.65"/><polygon points="120,42 160,26 160,58 120,54" fill="%23F9A8D4" opacity="0.8"/><polygon points="120,48 160,44 160,70 120,56" fill="%2386EFAC" opacity="0.8"/><rect x="76" y="58" width="84" height="32" fill="%236E4525"/><rect x="10" y="22" width="58" height="11" rx="2" fill="%2316161D"/><rect x="10" y="38" width="44" height="11" rx="2" fill="%2316161D"/>', 160, 90),
    tokens: {
      colors: {
        bg: { label: '底色', default: '#F5F3FF', options: ['#F5F3FF', '#EFF6FF', '#FEF2F8', '#0B1020'] },
        ink: { label: '文字', default: '#16161D', options: ['#16161D', '#0F172A', '#3A2A1E', '#F8FAFC'] },
        mesh1: { label: '虹彩1', default: '#86EFAC', options: ['#86EFAC', '#93C5FD', '#FCD34D', '#F9A8D4'] },
        mesh2: { label: '虹彩2', default: '#C4B5FD', options: ['#C4B5FD', '#FDBA74', '#A7F3D0', '#A5B4FC'] },
        mesh3: { label: '虹彩3', default: '#FDBA74', options: ['#FDBA74', '#F9A8D4', '#FCA5A5', '#FBCFE8'] },
        accent: { label: '点缀', default: '#6366F1', options: ['#6366F1', '#EC4899', '#0EA5E9', '#F59E0B'] }
      },
      fonts: { display: fontTok('英文标题', SANS, [SANS, SERIF]), cjk: fontTok('中文', HEI, [HEI, SANS]) }
    },
    presets: [
      { name: '薄荷雾紫', colors: { bg: '#F5F3FF', ink: '#16161D', mesh1: '#86EFAC', mesh2: '#C4B5FD', mesh3: '#FDBA74', accent: '#6366F1' } },
      { name: '湖蓝奶油', colors: { bg: '#EFF6FF', ink: '#0F172A', mesh1: '#93C5FD', mesh2: '#A5B4FC', mesh3: '#FDBA74', accent: '#0EA5E9' } },
      { name: '莓粉蜜桃', colors: { bg: '#FEF2F8', ink: '#3A2A1E', mesh1: '#F9A8D4', mesh2: '#FBCFE8', mesh3: '#FCA5A5', accent: '#EC4899' } },
      { name: '夜色霓虹', colors: { bg: '#0B1020', ink: '#F8FAFC', mesh1: '#A7F3D0', mesh2: '#A5B4FC', mesh3: '#F9A8D4', accent: '#6366F1' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'cm-art', type: 'image', src: chromaArt(), x: 0, y: 0, width: 1920, height: 1080, objectFit: 'fill', zIndex: 1, animation: { name: 'fadeIn', duration: 700 } },
      { id: 'cm-kicker', type: 'text', content: 'CHROMA · 虹彩创作力', fontFamily: { $t: 'fonts.display' }, fontSize: 29, fontWeight: '700', letterSpacing: 6, color: { $t: 'colors.ink' }, opacity: 0.66, x: 112, y: 128, width: 900, height: 40, zIndex: 5, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'cm-title', type: 'text', content: 'Paint with\nlight.', fontFamily: { $t: 'fonts.display' }, fontSize: 182, fontWeight: '800', lineHeight: 1.02, letterSpacing: -5, color: { $t: 'colors.ink' }, x: 108, y: 214, width: 1080, height: 400, zIndex: 6, animation: { name: 'fadeInUp', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 140, max: 210 } } },
      { id: 'cm-sub', type: 'text', content: '一束白光，拆成整条彩虹', fontFamily: { $t: 'fonts.cjk' }, fontSize: 46, fontWeight: '700', color: { $t: 'colors.ink' }, x: 112, y: 668, width: 900, height: 62, zIndex: 6, animation: { name: 'rise', duration: 800, delay: 200 }, editable: { content: true } },
      { id: 'cm-chip', type: 'shape', shapeKind: 'rect', x: 112, y: 772, width: 330, height: 72, borderRadius: 999, fill: { $t: 'colors.accent' }, zIndex: 6 },
      { id: 'cm-chip-t', type: 'text', content: '光谱实验 · 封面篇', fontFamily: { $t: 'fonts.cjk' }, fontSize: 31, fontWeight: '700', color: { $t: 'colors.bg' }, textAlign: 'center', x: 112, y: 789, width: 330, height: 42, zIndex: 7, editable: { content: true } },
      { id: 'cm-badge', type: 'text', content: 'PRISM STUDY', fontFamily: { $t: 'fonts.display' }, fontSize: 26, fontWeight: '700', letterSpacing: 5, color: { $t: 'colors.accent' }, x: 112, y: 976, width: 520, height: 36, zIndex: 6, editable: { content: true } },
      { id: 'cm-grain', type: 'overlay', x: 0, y: 0, width: 1920, height: 1080, background: `url("${grainSoft(320, 9, 0.5)}")`, opacity: 0.04, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
