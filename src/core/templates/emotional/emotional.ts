// src/core/templates/emotional/emotional.ts —— 治愈夕阳：落日海景三层
import { KAITI, SERIF, fontTok } from '../_fx/common'
import type { Template } from '@/types/types'
import { sunsetSeaArt } from '../_fx/artP2'

export const emotionalTemplates: Template[] = [
{
  id: 'emotional-sunset-healing', name: '治愈夕阳渐变', version: '2.0.0', category: 'emotional', tags: ['emotional', 'healing', 'sunset', 'sea'],
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="64" fill="%23F6A15C"/><rect y="64" width="100" height="36" fill="%239C4230"/><circle cx="66" cy="60" r="16" fill="%23FFF3D6"/><path d="M0 64L0 52Q16 46 30 56L38 64Z" fill="%235B2A1E"/><path d="M40 74h16l-4 5H44Z M48 60v14l9 0Z" fill="%233D1A12"/><path d="M56 82h18M60 90h12" stroke="%23FFE9B8" stroke-width="2.4"/></svg>',
  tokens: {
    colors: {
      bg: { label: '天空', default: '#F6A15C', options: ['#F6A15C', '#E879A0', '#F2A56B', '#E86A4A'] },
      primary: { label: '文字', default: '#7C2D12', options: ['#7C2D12', '#831843', '#6B2410', '#4A1408'] },
      accent: { label: '暖阳', default: '#FFF7ED', options: ['#FFF7ED', '#FFF1F2', '#FFF3E0', '#FFE8C8'] }
    },
    fonts: { heading: fontTok('标题字体', "'PingFang SC', 'Microsoft YaHei', sans-serif", ["'PingFang SC', 'Microsoft YaHei', sans-serif", KAITI, SERIF]) }
  },
  presets: [
    { name: '暖橘落日', colors: { bg: '#F6A15C', primary: '#7C2D12', accent: '#FFF7ED' } },
    { name: '玫瑰暮霭', colors: { bg: '#E88A6B', primary: '#6B2410', accent: '#FFF1E2' } },
    { name: '蜜桃薄暮', colors: { bg: '#F2A56B', primary: '#6B2410', accent: '#FFF3E0' } },
    { name: '深橙晚霞', colors: { bg: '#E86A4A', primary: '#4A1408', accent: '#FFE8C8' } }
  ],
  canvas: {
    virtualWidth: 1000, virtualHeight: 1000, defaultWidth: 1000, defaultHeight: 1000, backgroundColor: { $t: 'colors.bg' }
  },
  elements: [
    { id: 'sunset-art', type: 'image', src: sunsetSeaArt(), x: 0, y: 0, width: 1000, height: 1000, objectFit: 'fill', zIndex: 1, editable: { position: true, size: { type: 'scale' } } },
    { id: 'title-main', type: 'text', content: '日落前十分钟', fontFamily: { $t: 'fonts.heading' }, fontSize: 92, fontWeight: '900', color: { $t: 'colors.primary' }, letterSpacing: 6, x: 70, y: 80, width: 760, height: 130, zIndex: 4, animation: { name: 'inkReveal', duration: 1500 }, editable: { content: true, fontSize: { type: 'range', min: 64, max: 120 }, position: true } },
    { id: 'title-sub', type: 'text', content: '海面先暗下来，船还亮着', fontFamily: { $t: 'fonts.heading' }, fontSize: 32, fontWeight: '500', color: { $t: 'colors.primary' }, letterSpacing: 3, x: 76, y: 224, width: 640, height: 50, zIndex: 4, animation: { name: 'fadeInUp', duration: 900, delay: 600 }, editable: { content: true } },
    { id: 'footer-en', type: 'text', content: 'TEN MINUTES BEFORE DARK', fontFamily: SERIF, fontSize: 19, fontWeight: '400', color: { $t: 'colors.accent' }, letterSpacing: 5, textAlign: 'center', x: 220, y: 920, width: 560, height: 32, zIndex: 4, opacity: 0.92, editable: { content: true } }
  ]
}
]
