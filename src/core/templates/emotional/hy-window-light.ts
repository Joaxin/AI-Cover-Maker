// src/core/templates/emotional/hy-window-light.ts
// HY 系列 · 窗影柔光（1080×1440）｜窗框、墙上投影与窗台静物（绿植/茶/书/睡猫）
import type { Template } from '@/types/types'
import { SANS, HEI, MONO, grainSoft, fontTok } from '../_fx/trend'
import { windowArt } from '../_fx/artG'

export const hyWindowLightTemplates: Template[] = [
  {
    id: 'hy-window-light', name: '窗影柔光', version: '2.0.0', category: 'emotional',
    tags: ['hy', 'window', 'light', 'soft', 'warm', '1080x1440'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="133" viewBox="0 0 100 133"><rect width="100" height="133" fill="%23FBF3E6"/><polygon points="66,12 98,4 98,72 66,82" fill="%23F6D9A0"/><rect x="10" y="9" width="52" height="66" fill="%23FDEBC8" stroke="%236B4A2F" stroke-width="4"/><path d="M36 9V75M10 42H62" stroke="%236B4A2F" stroke-width="3"/><path d="M14 62L32 50L50 62L50 72L14 72Z" fill="%23C98A5A"/><rect x="6" y="75" width="62" height="4" fill="%238A6544"/><circle cx="56" cy="70" r="6" fill="%23D98E4A"/><rect x="12" y="94" width="48" height="6" fill="%233A2E22"/><rect x="12" y="106" width="34" height="4" fill="%233A2E22" opacity="0.55"/></svg>',
    tokens: {
      colors: {
        bg: { label: '墙', default: '#FBF3E6', options: ['#FBF3E6', '#F6EFE3', '#F2F4EF', '#F4ECE2'] },
        light: { label: '光', default: '#FFFFFF', options: ['#FFFFFF', '#FFFDF6', '#FBFFF8', '#FFF8EC'] },
        ink: { label: '字', default: '#3A2E22', options: ['#3A2E22', '#2E3A36', '#33302A', '#2C2A24'] },
        muted: { label: '灰字', default: '#9A8E7A', options: ['#9A8E7A', '#8C97A0', '#998C7A', '#8A8676'] },
        warm: { label: '暖光', default: '#F6D9A0', options: ['#F6D9A0', '#F3C98C', '#F7E0B0', '#F5D49A'] }
      },
      fonts: { display: fontTok('英文', SANS, [SANS, MONO]), cjk: fontTok('中文', HEI, [HEI, SANS]), mono: fontTok('等宽', MONO, [MONO, SANS]) }
    },
    presets: [
      { name: '米杏暖墙', colors: { bg: '#FBF3E6', light: '#FFFFFF', ink: '#3A2E22', muted: '#9A8E7A', warm: '#F6D9A0' } },
      { name: '雾灰冷墙', colors: { bg: '#F6EFE3', light: '#FFFDF6', ink: '#2E3A36', muted: '#8C97A0', warm: '#F3C98C' } },
      { name: '苔绿晨光', colors: { bg: '#F2F4EF', light: '#FBFFF8', ink: '#33302A', muted: '#998C7A', warm: '#F7E0B0' } },
      { name: '奶油黄昏', colors: { bg: '#F4ECE2', light: '#FFF8EC', ink: '#2C2A24', muted: '#8A8676', warm: '#F5D49A' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1440, defaultWidth: 1080, defaultHeight: 1440, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'wl-art', type: 'image', src: windowArt(), x: 0, y: 0, width: 1080, height: 1440, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
      { id: 'wl-kicker', type: 'text', content: 'AFTERNOON · 16:40', fontFamily: { $t: 'fonts.mono' }, fontSize: 26, fontWeight: '600', color: { $t: 'colors.muted' }, letterSpacing: 5, textAlign: 'right', x: 560, y: 58, width: 420, height: 36, zIndex: 6, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'wl-title', type: 'text', content: '窗台上\n晾着午后', fontFamily: { $t: 'fonts.cjk' }, fontSize: 78, fontWeight: '700', color: { $t: 'colors.ink' }, lineHeight: 1.38, x: 110, y: 916, width: 640, height: 226, zIndex: 6, animation: { name: 'fadeInUp', duration: 880, delay: 160 }, editable: { content: true, fontSize: { type: 'range', min: 56, max: 92 } } },
      { id: 'wl-sub', type: 'text', content: '猫睡了，茶还冒着热气', fontFamily: { $t: 'fonts.cjk' }, fontSize: 32, color: { $t: 'colors.ink' }, opacity: 0.82, x: 112, y: 1160, width: 700, height: 52, zIndex: 6, animation: { name: 'rise', duration: 800, delay: 260 }, editable: { content: true } },
      { id: 'wl-foot', type: 'text', content: 'STUDIO HY · QUIET SERIES', fontFamily: { $t: 'fonts.mono' }, fontSize: 22, color: { $t: 'colors.muted' }, opacity: 0.75, letterSpacing: 3, x: 110, y: 1352, width: 640, height: 30, zIndex: 6, animation: { name: 'fadeIn', duration: 700, delay: 320 }, editable: { content: true } },
      { id: 'wl-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1440, background: `url("${grainSoft(300, 11, 0.5)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 9 }
    ]
  }
]
