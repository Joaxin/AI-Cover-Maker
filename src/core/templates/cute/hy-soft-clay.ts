// src/core/templates/cute/hy-soft-clay.ts
// HY 署名批 → 可爱风（cute） ｜ 黏土小猫静物（1080×1080 方形）
// 原扁平色块重做：捏塑小猫 + 多肉花盆 + 工具，指纹压痕与接缝齐全。
import type { Template } from '@/types/types'
import { HEI, SANS, KUAILE, grain, fontTok } from '../_fx/trend'
import { clayCatArt } from '../_fx/artJ'

export const hySoftClayTemplates: Template[] = [
  {
    id: 'hy-soft-clay', name: '柔和黏土 · 小确幸', version: '2.0.0', category: 'cute',
    tags: ['hy', 'soft clay', 'cat', 'cute', 'pastel', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23FCEFE8"/><circle cx="50" cy="46" r="26" fill="%23FFB3C1"/><path d="M32 32 L28 14 L44 24 Z M68 32 L72 14 L56 24 Z" fill="%23FFB3C1"/><path d="M38 46 Q43 51 48 46 M54 46 Q59 51 64 46" stroke="%235A4636" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="84" rx="34" ry="10" fill="%23A0E0D8"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底', default: '#FCEFE8', options: ['#FCEFE8', '#FBE9DE', '#FDF3E3', '#F9E8E4'] },
        clayA: { label: '黏土A', default: '#FFB3C1', options: ['#FFB3C1', '#FFC4B0', '#FFA8B8', '#FFBE9E'] },
        clayB: { label: '黏土B', default: '#A0E0D8', options: ['#A0E0D8', '#9AD8C8', '#A8DCC0', '#96D4D8'] },
        clayC: { label: '黏土C', default: '#FFD98A', options: ['#FFD98A', '#FFCF7A', '#FFE29A', '#FFC98A'] },
        ink: { label: '标题', default: '#5A4636', options: ['#5A4636', '#63483A', '#54402E', '#6B4A34'] },
        sub: { label: '副文', default: 'rgba(90,70,54,0.7)', options: ['rgba(90,70,54,0.7)', 'rgba(99,72,58,0.7)', 'rgba(84,64,46,0.7)', 'rgba(107,74,52,0.7)'] },
        tag: { label: '标签', default: '#E56B8C', options: ['#E56B8C', '#E87A5E', '#DE5F7E', '#E88A4E'] }
      },
      fonts: { cjk: fontTok('中文', KUAILE, [KUAILE, HEI]), latin: fontTok('拉丁', SANS, [SANS]) }
    },
    presets: [
      { name: '奶油蜜桃', colors: { bg: '#FCEFE8', clayA: '#FFB3C1', clayB: '#A0E0D8', clayC: '#FFD98A', ink: '#5A4636', sub: 'rgba(90,70,54,0.7)', tag: '#E56B8C' } },
      { name: '杏仁奶茶', colors: { bg: '#FBE9DE', clayA: '#FFC4B0', clayB: '#9AD8C8', clayC: '#FFCF7A', ink: '#63483A', sub: 'rgba(99,72,58,0.7)', tag: '#E87A5E' } },
      { name: '柠檬芝士', colors: { bg: '#FDF3E3', clayA: '#FFA8B8', clayB: '#A8DCC0', clayC: '#FFE29A', ink: '#54402E', sub: 'rgba(84,64,46,0.7)', tag: '#DE5F7E' } },
      { name: '草莓布丁', colors: { bg: '#F9E8E4', clayA: '#FFBE9E', clayB: '#96D4D8', clayC: '#FFC98A', ink: '#6B4A34', sub: 'rgba(107,74,52,0.7)', tag: '#E88A4E' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'sc-art', type: 'image', src: clayCatArt('#FFB3C1', '#A0E0D8', '#FFD98A', '#5A4636'), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 800 } },
      { id: 'sc-tagbg', type: 'shape', shapeKind: 'rect', x: 88, y: 84, width: 196, height: 64, borderRadius: 32, fill: { $t: 'colors.tag' }, zIndex: 4, rotation: -4 },
      { id: 'sc-tag', type: 'text', content: '手工捏制', fontFamily: { $t: 'fonts.cjk' }, fontSize: 32, fontWeight: '700', color: '#FFFFFF', textAlign: 'center', lineHeight: 2, x: 88, y: 84, width: 196, height: 64, zIndex: 5, rotation: -4, letterSpacing: 3 },
      { id: 'sc-title', type: 'text', content: '黏土小猫', fontFamily: { $t: 'fonts.cjk' }, fontSize: 118, fontWeight: '900', color: { $t: 'colors.ink' }, letterSpacing: 6, x: 86, y: 176, width: 620, height: 140, zIndex: 5, animation: { name: 'fadeInUp', duration: 650 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 140 } } },
      { id: 'sc-sub', type: 'text', content: '指纹还没干，先拍一张。', fontFamily: { $t: 'fonts.cjk' }, fontSize: 37, fontWeight: '500', color: { $t: 'colors.sub' }, letterSpacing: 2, x: 92, y: 336, width: 560, height: 54, zIndex: 5, animation: { name: 'fadeIn', duration: 700, delay: 220 }, editable: { content: true } },
      { id: 'sc-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1080, background: `url("${grain(280, 4, 0.5)}")`, opacity: 0.04, mixBlendMode: 'overlay', zIndex: 9 }
    ]
  }
]
