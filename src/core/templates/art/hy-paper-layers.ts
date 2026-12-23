// src/core/templates/art/hy-paper-layers.ts
// HY 系列 · 纸雕层叠（4:5）｜ 五层剪纸山河主体见 _fx/artF.ts paperLayersArt
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { paperLayersArt } from '../_fx/artF'

export const hyPaperLayersTemplates: Template[] = [
  {
    id: 'hy-paper-layers', name: '纸雕层叠', version: '1.0.0', category: 'art',
    tags: ['hy', 'paper', 'relief', 'layered', 'landscape', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23F6EFE0"/><circle cx="76" cy="28" r="13" fill="%23E8B33D"/><path d="M0 66 L24 46 L44 60 L64 44 L100 62 L100 125 L0 125 Z" fill="%23D9B98C"/><path d="M0 88 L30 68 L56 84 L100 72 L100 125 L0 125 Z" fill="%23A97C50"/><path d="M0 108 Q50 94 100 104 L100 125 L0 125 Z" fill="%238A6540"/><rect x="10" y="12" width="40" height="6" fill="%232E241A"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底', default: '#F6EFE0', options: ['#F6EFE0', '#F3EEE6', '#F8F1E2', '#F1EADA'] },
        paper1: { label: '纸1', default: '#E7D9C4', options: ['#E7D9C4', '#E3D3B2', '#EBDEC8', '#E0CFAE'] },
        paper2: { label: '纸2', default: '#D9B98C', options: ['#D9B98C', '#D3AE7E', '#DFC096', '#CBA878'] },
        paper3: { label: '纸3', default: '#C79A6A', options: ['#C79A6A', '#BC8F5E', '#CEA476', '#B58658'] },
        ink: { label: '字', default: '#2E241A', options: ['#2E241A', '#33291D', '#2A2016', '#3A2C1E'] },
        accent: { label: '点缀', default: '#D9532E', options: ['#D9532E', '#C94A28', '#E06038', '#C24524'] }
      },
      fonts: { display: fontTok('英文', SANS, [SANS, MONO]), cjk: fontTok('中文', HEI, [HEI, SANS]), mono: fontTok('信息', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '陶土暖棕', colors: { bg: '#F6EFE0', paper1: '#E7D9C4', paper2: '#D9B98C', paper3: '#C79A6A', ink: '#2E241A', accent: '#D9532E' } },
      { name: '秋山纸色', colors: { bg: '#F3EEE6', paper1: '#E3D3B2', paper2: '#D3AE7E', paper3: '#BC8F5E', ink: '#33291D', accent: '#C94A28' } },
      { name: '晨光卡纸', colors: { bg: '#F8F1E2', paper1: '#EBDEC8', paper2: '#DFC096', paper3: '#CEA476', ink: '#2A2016', accent: '#E06038' } },
      { name: '旧书页黄', colors: { bg: '#F1EADA', paper1: '#E0CFAE', paper2: '#CBA878', paper3: '#B58658', ink: '#3A2C1E', accent: '#C24524' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 纸雕山河主体：五层山峦 + 纸河 + 小亭 + 松林 + 纸太阳
      { id: 'pl-art', type: 'image', src: paperLayersArt(), x: 0, y: 0, width: 1080, height: 1350, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'pl-kicker', type: 'text', content: 'PAPER RELIEF · 纸雕', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, fontWeight: '700', color: { $t: 'colors.accent' }, letterSpacing: 6, x: 90, y: 84, width: 640, height: 36, zIndex: 6, animation: { name: 'fadeIn', duration: 600 } },
      { id: 'pl-title', type: 'text', content: '纸上山河', fontFamily: { $t: 'fonts.cjk' }, fontSize: 128, fontWeight: '800', color: { $t: 'colors.ink' }, letterSpacing: 10, x: 84, y: 140, width: 700, height: 170, zIndex: 6, animation: { name: 'fadeInUp', duration: 860, delay: 120 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 148 } } },
      { id: 'pl-sub', type: 'text', content: '五层卡纸，剪出一程山水。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 32, color: { $t: 'colors.ink' }, opacity: 0.8, letterSpacing: 2, x: 90, y: 332, width: 640, height: 48, zIndex: 6, animation: { name: 'rise', duration: 800, delay: 280 }, editable: { content: true } },
      { id: 'pl-foot', type: 'text', content: '剪纸 · 叠纸 · 留白', fontFamily: { $t: 'fonts.mono' }, fontSize: 23, color: '#F6EFE0', opacity: 0.85, letterSpacing: 4, textAlign: 'center', x: 240, y: 1264, width: 600, height: 34, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 420 }, editable: { content: true } },
      { id: 'pl-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(300, 11, 0.5)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
