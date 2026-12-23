// src/core/templates/festival/st-lantern.ts
// ST 系列 · 灯会夜色（4:5）｜ 对标 AI 生成图像的放灯/灯节夜景审美：
// 暖调深色夜空里，孔明灯由近及远向上飘升，配水面倒影与暖光弥散。温暖、祈愿感、光点错落不杂。
import type { Template } from '@/types/types'
import { SANS, HEI, SONG, SERIF, MONO, grainSoft, fontTok } from '../_fx/trend'
import { festLanternArt } from '../_fx/artP6'

export const stLanternTemplates: Template[] = [
  {
    id: 'st-lantern', name: '灯会夜色', version: '1.0.0', category: 'festival',
    tags: ['st', 'lantern', 'festival', 'night', 'warm', 'lights', '4:5', 'wish', 'river'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%23190D08"/><ellipse cx="50" cy="106" rx="58" ry="30" fill="%23FF7A3D" opacity="0.15"/><rect x="20" y="36" width="13" height="16" rx="6.5" fill="%23FFC53D" opacity="0.92"/><rect x="47" y="20" width="11" height="14" rx="5.5" fill="%23FF7A3D" opacity="0.85"/><rect x="72" y="42" width="9" height="12" rx="4.5" fill="%23FF9D6E" opacity="0.72"/><rect x="57" y="64" width="14" height="18" rx="7" fill="%23FFC53D" opacity="0.88"/><rect x="27" y="72" width="11" height="14" rx="5.5" fill="%23FF7A3D" opacity="0.78"/><rect x="86" y="66" width="8" height="10" rx="4" fill="%23FF9D6E" opacity="0.6"/><circle cx="35" cy="14" r="1.3" fill="%23FFE0B0" opacity="0.9"/><circle cx="83" cy="24" r="1.1" fill="%23FFE0B0" opacity="0.7"/><circle cx="13" cy="54" r="1" fill="%23FFE0B0" opacity="0.6"/><circle cx="93" cy="52" r="1.2" fill="%23FFE0B0" opacity="0.8"/><circle cx="45" cy="46" r="1" fill="%23FFE0B0" opacity="0.5"/><rect x="16" y="98" width="36" height="2" rx="1" fill="%23FFC53D" opacity="0.35"/><rect x="54" y="103" width="32" height="2" rx="1" fill="%23FF7A3D" opacity="0.3"/><rect x="30" y="109" width="42" height="2" rx="1" fill="%23FF9D6E" opacity="0.24"/><rect x="62" y="115" width="26" height="2" rx="1" fill="%23FFC53D" opacity="0.18"/></svg>',
    tokens: {
      colors: {
        bg: { label: '底色', default: '#190D08', options: ['#190D08', '#151007', '#180A0E', '#0D1220'] },
        ink: { label: '文字', default: '#FFE9D8', options: ['#FFE9D8', '#FFF3DC', '#FFE7E0', '#FFEFD9'] },
        lamp1: { label: '灯色·近', default: '#FF7A3D', options: ['#FF7A3D', '#FFAE35', '#FF6448', '#FF9A4E'] },
        lamp2: { label: '灯色·中', default: '#FFC53D', options: ['#FFC53D', '#FFD968', '#FFA35C', '#FFD08A'] },
        lamp3: { label: '灯色·远', default: '#FF9D6E', options: ['#FF9D6E', '#FF9256', '#FF8FA0', '#F2A66B'] },
        accent: { label: '点缀', default: '#FFE0B0', options: ['#FFE0B0', '#FFE9AE', '#FFCDB8', '#FFE3BC'] }
      },
      fonts: { display: fontTok('英文', SERIF, [SERIF, SANS, SONG]), cjk: fontTok('中文', HEI, [HEI, SANS, SONG]), mono: fontTok('等宽', MONO, [MONO, SANS, HEI]) }
    },
    presets: [
      { name: '橘夜祈愿', colors: { bg: '#190D08', ink: '#FFE9D8', lamp1: '#FF7A3D', lamp2: '#FFC53D', lamp3: '#FF9D6E', accent: '#FFE0B0' } },
      { name: '金蜜灯河', colors: { bg: '#151007', ink: '#FFF3DC', lamp1: '#FFAE35', lamp2: '#FFD968', lamp3: '#FF9256', accent: '#FFE9AE' } },
      { name: '绯灯之夜', colors: { bg: '#180A0E', ink: '#FFE7E0', lamp1: '#FF6448', lamp2: '#FFA35C', lamp3: '#FF8FA0', accent: '#FFCDB8' } },
      { name: '黛蓝浮灯', colors: { bg: '#0D1220', ink: '#FFEFD9', lamp1: '#FF9A4E', lamp2: '#FFD08A', lamp3: '#F2A66B', accent: '#FFE3BC' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      // 氛围层：底部暖光弥散 + 文字区一侧弱暖霭 + 顶部压暗保对比
      { id: 'st-ln-atmos', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: 'radial-gradient(70% 40% at 50% 78%, rgba(255,180,90,0.30) 0%, rgba(255,180,90,0) 72%), radial-gradient(55% 30% at 24% 56%, rgba(255,150,80,0.10) 0%, rgba(255,150,80,0) 70%), linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 34%)', zIndex: 1 },
      { id: 'st-ln-art', type: 'image', src: festLanternArt(), x: 0, y: 0, width: 1080, height: 1350, objectFit: 'fill', zIndex: 2 },

      // 水面倒影：5 条横向细线，长度与透明度参差

      // 远处灯串：极小暖光点，错落分布，配 twinkle

      // 灯笼 1（近·左下，最大最亮）：灯身 + 灯穗 + 火点，三件套同步 float

      // 灯笼 2（近·右下）

      // 灯笼 3（中·右中）

      // 灯笼 4（中·左上）

      // 灯笼 5（远·中上）

      // 灯笼 6（远·右上，最小最淡）

      // 文字组：统一左对齐 x=90
      { id: 'st-ln-kicker', type: 'text', content: 'LANTERN NIGHT', fontFamily: { $t: 'fonts.display' }, fontSize: 28, fontWeight: '700', color: { $t: 'colors.ink' }, opacity: 0.85, letterSpacing: 10, x: 90, y: 190, width: 700, height: 42, zIndex: 12, animation: { name: 'fadeIn', duration: 600 }, editable: { content: true } },
      { id: 'st-ln-title', type: 'text', content: '灯河千愿', fontFamily: { $t: 'fonts.cjk' }, fontSize: 120, fontWeight: '800', color: { $t: 'colors.ink' }, lineHeight: 1.1, x: 90, y: 560, width: 800, height: 150, zIndex: 13, animation: { name: 'fadeInUp', duration: 900, delay: 160 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 124 } } },
      { id: 'st-ln-sub', type: 'text', content: 'Wishes adrift on a river of light.', fontFamily: { $t: 'fonts.display' }, fontSize: 36, color: { $t: 'colors.ink' }, opacity: 0.9, x: 90, y: 745, width: 760, height: 50, zIndex: 12, animation: { name: 'rise', duration: 900, delay: 300 }, editable: { content: true } },

      // 底部 ST 签名标记 + 细分隔线
      { id: 'st-ln-rule', type: 'shape', shapeKind: 'line', x: 90, y: 1172, width: 140, height: 2, fill: { $t: 'colors.lamp1' }, opacity: 0.5, zIndex: 11, animation: { name: 'fadeIn', duration: 700, delay: 400 } },
      { id: 'st-ln-mark', type: 'text', content: 'ST LIGHTS · 灯节', fontFamily: { $t: 'fonts.mono' }, fontSize: 24, color: { $t: 'colors.ink' }, opacity: 0.55, letterSpacing: 4, x: 90, y: 1215, width: 500, height: 36, zIndex: 11, animation: { name: 'fadeIn', duration: 700, delay: 480 }, editable: { content: true } },

      // 全画面极淡颗粒
      { id: 'st-ln-grain', type: 'overlay', x: 0, y: 0, width: 1080, height: 1350, background: `url("${grainSoft(320, 11, 0.5)}")`, opacity: 0.05, mixBlendMode: 'multiply', zIndex: 20 }
    ]
  }
]
