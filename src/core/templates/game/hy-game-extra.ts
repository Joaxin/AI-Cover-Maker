// src/core/templates/game/hy-game-extra.ts —— game 分类第二批（5 个）
// 每张一幅 SVG 游戏画面主体（见 _fx/artB）：像素农场 / 五连卡面立绘 /
// 新英雄重甲立绘 / 游戏商店货架 / 平台跳跃赛道。preset 保持同一色族。
import type { Template } from '@/types/types'
import { HEI, SONG, MONO, IMPACT } from '../_fx/trend'
import { fontTok } from '../_fx/common'
import { gameIndieArt, gameGachaArt, gamePatchArt, gameReleaseArt, gameSpeedrunArt } from '../_fx/artB'

const GAME_TOKENS = (labels: [string, string, string, string], defs: [string, string, string, string], opts: string[][]) => ({
  bg: { label: labels[0], default: defs[0], options: opts[0] },
  ink: { label: labels[1], default: defs[1], options: opts[1] },
  accent: { label: labels[2], default: defs[2], options: opts[2] },
  dim: { label: labels[3], default: defs[3], options: opts[3] }
})

export const hyGameExtraTemplates: Template[] = [
  // 1. 独立游戏安利 —— 像素农场游戏画面：小屋、星穗田、主角与史莱姆、HUD
  {
    id: 'hy-game-indie', name: '独立游戏安利封面', version: '2.0.0', category: 'game',
    tags: ['hy', 'game', 'indie', '推荐', '16:9'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90"><rect width="160" height="90" fill="%237A5A8A"/><rect y="64" width="160" height="26" fill="%234E7A42"/><rect x="104" y="40" width="40" height="26" fill="%23EAD9BC"/><path d="M100 42 L124 24 L148 42 Z" fill="%23B8503F"/><text x="8" y="34" font-family="Arial" font-size="15" font-weight="900" fill="%23FFFFFF">这款独立游戏</text><text x="8" y="54" font-family="Arial" font-size="15" font-weight="900" fill="%23FFD98A">留住了周末</text></svg>',
    tokens: {
      colors: GAME_TOKENS(['底色', '主文字', '强调橙', '弱文字'], ['#2A3A6B', '#F6EFE3', '#FF8A3D', '#D8C4D8'],
        [['#2A3A6B', '#33294E', '#24365E', '#2E2A52'], ['#F6EFE3', '#FFF7EA', '#FDE9B8', '#FFFFFF'], ['#FF8A3D', '#F2A65A', '#FFB03A', '#E8875B'], ['#D8C4D8', '#C9B8D8', '#E8D8C9', '#D8DCE8']]),
      fonts: { heading: fontTok('标题字体', HEI, [HEI, SONG]) }
    },
    presets: [
      { name: '暮光农场', colors: { bg: '#2A3A6B', ink: '#F6EFE3', accent: '#FF8A3D', dim: '#D8C4D8' } },
      { name: '晚霞田野', colors: { bg: '#33294E', ink: '#FFF7EA', accent: '#F2A65A', dim: '#C9B8D8' } },
      { name: '金穗黄昏', colors: { bg: '#24365E', ink: '#FDE9B8', accent: '#FFB03A', dim: '#E8D8C9' } },
      { name: '夜幕小屋', colors: { bg: '#2E2A52', ink: '#FFFFFF', accent: '#E8875B', dim: '#D8DCE8' } }
    ],
    canvas: { virtualWidth: 1920, virtualHeight: 1080, defaultWidth: 1920, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'gi-art', type: 'image', src: gameIndieArt(), objectFit: 'fill', x: 0, y: 0, width: 1920, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'gi-kicker', type: 'text', content: 'INDIE GEM · 本周私藏', fontFamily: MONO, fontSize: 31, fontWeight: 700, letterSpacing: 6, color: { $t: 'colors.accent' }, x: 116, y: 216, width: 820, height: 44, zIndex: 4, editable: { content: true } },
      { id: 'gi-title', type: 'text', content: '这款独立游戏\n把我留在了周末', fontFamily: { $t: 'fonts.heading' }, fontSize: 136, fontWeight: 900, lineHeight: 1.18, color: { $t: 'colors.ink' }, x: 112, y: 286, width: 1040, height: 340, zIndex: 4, shadow: { color: 'rgba(20,16,44,0.55)', blur: 24, offsetX: 0, offsetY: 7 }, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 160 }, position: true } },
      { id: 'gi-rule', type: 'shape', shapeKind: 'rect', x: 120, y: 652, width: 440, height: 10, borderRadius: 5, fill: { $t: 'colors.accent' }, zIndex: 4 },
      { id: 'gi-sub', type: 'text', content: '像素农场 · 种田养猫 · 慢慢通关', fontFamily: HEI, fontSize: 41, color: { $t: 'colors.dim' }, x: 118, y: 694, width: 900, height: 60, zIndex: 4, editable: { content: true } },
      { id: 'gi-p1', type: 'shape', shapeKind: 'rect', x: 118, y: 830, width: 212, height: 62, borderRadius: 31, fill: 'rgba(20,16,44,0.45)', border: { width: 2, color: { $t: 'colors.accent' } }, zIndex: 4 },
      { id: 'gi-p1-t', type: 'text', content: '#像素美术', fontFamily: HEI, fontSize: 27, color: { $t: 'colors.accent' }, textAlign: 'center', x: 118, y: 847, width: 212, height: 40, zIndex: 5, editable: { content: true } },
      { id: 'gi-p2', type: 'shape', shapeKind: 'rect', x: 354, y: 830, width: 212, height: 62, borderRadius: 31, fill: 'rgba(20,16,44,0.45)', border: { width: 2, color: { $t: 'colors.dim' } }, zIndex: 4 },
      { id: 'gi-p2-t', type: 'text', content: '#治愈种田', fontFamily: HEI, fontSize: 27, color: { $t: 'colors.dim' }, textAlign: 'center', x: 354, y: 847, width: 212, height: 40, zIndex: 5, editable: { content: true } },
      { id: 'gi-note', type: 'text', content: 'HY · GAME NOTE', fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: { $t: 'colors.dim' }, opacity: 0.8, x: 120, y: 986, width: 420, height: 32, zIndex: 4 }
    ]
  },

  // 2. 手游抽卡实录 —— 五连卡面各有立绘（法师/骑士/弓手/女仆/龙娘），金卡居中
  {
    id: 'hy-game-gacha', name: '手游抽卡实录封面', version: '2.0.0', category: 'game',
    tags: ['hy', 'game', 'gacha', '抽卡', '手游', '4:5'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="125" viewBox="0 0 100 125"><rect width="100" height="125" fill="%231B1030"/><rect x="38" y="52" width="24" height="38" rx="3" fill="%235E4514" stroke="%23F5C542" stroke-width="2"/><circle cx="50" cy="68" r="7" fill="%23FFE3D0"/><rect x="12" y="58" width="20" height="32" rx="3" fill="%232A3A5E" stroke="%238E84AC"/><rect x="68" y="58" width="20" height="32" rx="3" fill="%233A3A5E" stroke="%238E84AC"/><text x="8" y="28" font-family="Arial" font-size="16" font-weight="900" fill="%23FFFFFF">十连双金</text><text x="8" y="48" font-family="Arial" font-size="16" font-weight="900" fill="%23F5C542">欧气时刻</text></svg>',
    tokens: {
      colors: GAME_TOKENS(['底色', '主文字', '鎏金', '弱文字'], ['#1B1030', '#F6EFE3', '#F5C542', '#A99BC8'],
        [['#1B1030', '#221238', '#180E2E', '#1E1236'], ['#F6EFE3', '#FFF7EA', '#FDE9B8', '#FFFFFF'], ['#F5C542', '#F2C230', '#FFD98A', '#E8B33D'], ['#A99BC8', '#B8A8D8', '#9C8EC0', '#B0A0CC']]),
      fonts: { heading: fontTok('标题字体', HEI, [HEI, SONG]) }
    },
    presets: [
      { name: '鎏金夜', colors: { bg: '#1B1030', ink: '#F6EFE3', accent: '#F5C542', dim: '#A99BC8' } },
      { name: '金卡之夜', colors: { bg: '#221238', ink: '#FFF7EA', accent: '#F2C230', dim: '#B8A8D8' } },
      { name: '深夜爆金', colors: { bg: '#180E2E', ink: '#FDE9B8', accent: '#FFD98A', dim: '#9C8EC0' } },
      { name: '欧气时刻', colors: { bg: '#1E1236', ink: '#FFFFFF', accent: '#E8B33D', dim: '#B0A0CC' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1350, defaultWidth: 1080, defaultHeight: 1350, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'gc-art', type: 'image', src: gameGachaArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1350, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'gc-kicker', type: 'text', content: 'GACHA LOG · 抽卡实录', fontFamily: MONO, fontSize: 27, fontWeight: 700, letterSpacing: 6, color: { $t: 'colors.accent' }, x: 88, y: 84, width: 760, height: 40, zIndex: 4, editable: { content: true } },
      { id: 'gc-title', type: 'text', content: '十连双金\n欧气时刻', fontFamily: { $t: 'fonts.heading' }, fontSize: 132, fontWeight: 900, lineHeight: 1.18, color: { $t: 'colors.ink' }, x: 84, y: 148, width: 760, height: 330, zIndex: 4, shadow: { color: 'rgba(8,4,20,0.6)', blur: 24, offsetX: 0, offsetY: 7 }, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 84, max: 156 }, position: true } },
      { id: 'gc-sub', type: 'text', content: '存了三个月的资源，一朝回本', fontFamily: HEI, fontSize: 37, color: { $t: 'colors.dim' }, x: 88, y: 506, width: 860, height: 54, zIndex: 4, editable: { content: true } },
      { id: 'gc-s1', type: 'shape', shapeKind: 'rect', x: 88, y: 1136, width: 280, height: 104, borderRadius: 20, fill: 'rgba(255,255,255,0.07)', border: { width: 2, color: { $t: 'colors.dim' } }, zIndex: 4 },
      { id: 'gc-s1-k', type: 'text', content: '累计抽取', fontFamily: HEI, fontSize: 23, color: { $t: 'colors.dim' }, x: 108, y: 1150, width: 240, height: 32, zIndex: 5, editable: { content: true } },
      { id: 'gc-s1-v', type: 'text', content: '1,247 抽', fontFamily: IMPACT, fontSize: 44, color: { $t: 'colors.ink' }, x: 108, y: 1188, width: 240, height: 56, zIndex: 5, editable: { content: true } },
      { id: 'gc-s2', type: 'shape', shapeKind: 'rect', x: 400, y: 1136, width: 280, height: 104, borderRadius: 20, fill: 'rgba(245,197,66,0.13)', border: { width: 2, color: { $t: 'colors.accent' } }, zIndex: 4 },
      { id: 'gc-s2-k', type: 'text', content: '本月出货', fontFamily: HEI, fontSize: 23, color: { $t: 'colors.dim' }, x: 420, y: 1150, width: 240, height: 32, zIndex: 5, editable: { content: true } },
      { id: 'gc-s2-v', type: 'text', content: '17 金', fontFamily: IMPACT, fontSize: 44, color: { $t: 'colors.accent' }, x: 420, y: 1188, width: 240, height: 56, zIndex: 5, editable: { content: true } },
      { id: 'gc-s3', type: 'shape', shapeKind: 'rect', x: 712, y: 1136, width: 280, height: 104, borderRadius: 20, fill: 'rgba(255,255,255,0.07)', border: { width: 2, color: { $t: 'colors.dim' } }, zIndex: 4 },
      { id: 'gc-s3-k', type: 'text', content: '距保底', fontFamily: HEI, fontSize: 23, color: { $t: 'colors.dim' }, x: 732, y: 1150, width: 240, height: 32, zIndex: 5, editable: { content: true } },
      { id: 'gc-s3-v', type: 'text', content: '23 抽', fontFamily: IMPACT, fontSize: 44, color: { $t: 'colors.ink' }, x: 732, y: 1188, width: 240, height: 56, zIndex: 5, editable: { content: true } }
    ]
  },

  // 3. 新赛季速报 —— 新英雄重甲立绘持巨剑，赛季地图与技能格作背景
  {
    id: 'hy-game-patch', name: '新赛季速报封面', version: '2.0.0', category: 'game',
    tags: ['hy', 'game', 'patch', '赛季', '公告', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="160" viewBox="0 0 90 160"><rect width="90" height="160" fill="%230F1B2D"/><circle cx="56" cy="96" r="34" fill="none" stroke="%2335D0FF" stroke-dasharray="5 4"/><circle cx="56" cy="76" r="10" fill="%23FFE3D0"/><path d="M42 86 h28 l6 44 h-40 Z" fill="%234A5E7E"/><path d="M72 92 l12 40" stroke="%23DCE9F4" stroke-width="5"/><text x="7" y="30" font-family="Arial" font-size="16" font-weight="900" fill="%23FFFFFF">新赛季</text><text x="7" y="52" font-family="Arial" font-size="16" font-weight="900" fill="%2335D0FF">今日上线</text></svg>',
    tokens: {
      colors: GAME_TOKENS(['底色', '主文字', '霓虹青', '弱文字'], ['#0F1B2D', '#EAF2FA', '#35D0FF', '#7E93AC'],
        [['#0F1B2D', '#12263F', '#0D1A2E', '#132A44'], ['#EAF2FA', '#FFFFFF', '#DCE9F4', '#EAF6FF'], ['#35D0FF', '#4FE0C0', '#35D0FF', '#5BD0F0'], ['#7E93AC', '#8EA6BE', '#7490AC', '#86A2BC']]),
      fonts: { heading: fontTok('标题字体', HEI, [HEI, SONG]) }
    },
    presets: [
      { name: '霓虹青夜', colors: { bg: '#0F1B2D', ink: '#EAF2FA', accent: '#35D0FF', dim: '#7E93AC' } },
      { name: '极光青', colors: { bg: '#12263F', ink: '#FFFFFF', accent: '#4FE0C0', dim: '#8EA6BE' } },
      { name: '深海赛季', colors: { bg: '#0D1A2E', ink: '#DCE9F4', accent: '#35D0FF', dim: '#7490AC' } },
      { name: '冰蓝速报', colors: { bg: '#132A44', ink: '#EAF6FF', accent: '#5BD0F0', dim: '#86A2BC' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'gp-art', type: 'image', src: gamePatchArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'gp-no', type: 'text', content: 'PATCH 12.4', fontFamily: MONO, fontSize: 27, fontWeight: 700, letterSpacing: 8, color: '#FFB03A', x: 88, y: 96, width: 500, height: 40, zIndex: 4, editable: { content: true } },
      { id: 'gp-kicker', type: 'text', content: 'SEASON UPDATE · 速报', fontFamily: MONO, fontSize: 31, fontWeight: 700, letterSpacing: 5, color: { $t: 'colors.accent' }, x: 88, y: 172, width: 820, height: 44, zIndex: 4, editable: { content: true } },
      { id: 'gp-title', type: 'text', content: '新赛季\n今日上线', fontFamily: { $t: 'fonts.heading' }, fontSize: 150, fontWeight: 900, lineHeight: 1.18, color: { $t: 'colors.ink' }, x: 84, y: 240, width: 820, height: 380, zIndex: 4, shadow: { color: 'rgba(4,10,22,0.6)', blur: 26, offsetX: 0, offsetY: 7 }, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 176 }, position: true } },
      { id: 'gp-sub', type: 'text', content: '新英雄登场 · 新地图开放 · 通行证重置', fontFamily: HEI, fontSize: 37, color: { $t: 'colors.dim' }, x: 88, y: 644, width: 920, height: 54, zIndex: 4, editable: { content: true } },
      { id: 'gp-t1-k', type: 'text', content: '更新时间', fontFamily: HEI, fontSize: 24, color: { $t: 'colors.dim' }, x: 88, y: 1330, width: 150, height: 34, shadow: { color: 'rgba(4,10,22,0.9)', blur: 12, offsetX: 0, offsetY: 2 }, zIndex: 4 },
      { id: 'gp-t1-v', type: 'text', content: '10 月 16 日 04:00', fontFamily: MONO, fontSize: 29, color: { $t: 'colors.ink' }, x: 88, y: 1370, width: 340, height: 42, shadow: { color: 'rgba(4,10,22,0.9)', blur: 12, offsetX: 0, offsetY: 2 }, zIndex: 4, editable: { content: true } },
      { id: 'gp-t2-k', type: 'text', content: '赛季时长', fontFamily: HEI, fontSize: 24, color: { $t: 'colors.dim' }, x: 88, y: 1438, width: 150, height: 34, shadow: { color: 'rgba(4,10,22,0.9)', blur: 12, offsetX: 0, offsetY: 2 }, zIndex: 4 },
      { id: 'gp-t2-v', type: 'text', content: '42 天', fontFamily: MONO, fontSize: 29, color: { $t: 'colors.accent' }, x: 88, y: 1478, width: 340, height: 42, shadow: { color: 'rgba(4,10,22,0.9)', blur: 12, offsetX: 0, offsetY: 2 }, zIndex: 4, editable: { content: true } },
      { id: 'gp-note', type: 'text', content: 'HY · PATCH LAB', fontFamily: MONO, fontSize: 21, letterSpacing: 4, color: { $t: 'colors.dim' }, opacity: 0.75, x: 88, y: 1852, width: 420, height: 32, zIndex: 4 }
    ]
  },

  // 4. 本周新游发售 —— 游戏商店货架，四盒新作各有封面画，左侧发售清单
  {
    id: 'hy-game-release', name: '本周新游发售', version: '2.0.0', category: 'game',
    tags: ['hy', 'game', 'release', '新游', '发售', '1:1'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="110" height="110" viewBox="0 0 110 110"><rect width="110" height="110" fill="%23141C2A"/><rect x="52" y="30" width="22" height="32" fill="%2316264A" stroke="%235BD0A0"/><rect x="80" y="30" width="22" height="32" fill="%231E2A4A" stroke="%23E8875B"/><rect x="48" y="66" width="62" height="6" fill="%237A4E2C"/><text x="7" y="34" font-family="Arial" font-size="15" font-weight="900" fill="%23FFFFFF">本周</text><text x="7" y="54" font-family="Arial" font-size="15" font-weight="900" fill="%235BD0A0">值得等</text></svg>',
    tokens: {
      colors: GAME_TOKENS(['底色', '主文字', '发售绿', '弱文字'], ['#141C2A', '#EAF1FB', '#5BD0A0', '#8493AC'],
        [['#141C2A', '#16222E', '#121E28', '#182430'], ['#EAF1FB', '#FFFFFF', '#E9F4F0', '#F0F7F2'], ['#5BD0A0', '#3FD9A4', '#7FD8A8', '#4EC98F'], ['#8493AC', '#8FA3AE', '#7FA094', '#8AA2A0']]),
      fonts: { heading: fontTok('标题字体', HEI, [HEI, SONG]) }
    },
    presets: [
      { name: '薄荷发售', colors: { bg: '#141C2A', ink: '#EAF1FB', accent: '#5BD0A0', dim: '#8493AC' } },
      { name: '极光绿', colors: { bg: '#16222E', ink: '#FFFFFF', accent: '#3FD9A4', dim: '#8FA3AE' } },
      { name: '深海青绿', colors: { bg: '#121E28', ink: '#E9F4F0', accent: '#7FD8A8', dim: '#7FA094' } },
      { name: '新芽绿', colors: { bg: '#182430', ink: '#F0F7F2', accent: '#4EC98F', dim: '#8AA2A0' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1080, defaultWidth: 1080, defaultHeight: 1080, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'grl-art', type: 'image', src: gameReleaseArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1080, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'grl-kicker', type: 'text', content: 'NEW RELEASES', fontFamily: MONO, fontSize: 26, fontWeight: 700, letterSpacing: 5, color: { $t: 'colors.accent' }, x: 72, y: 76, width: 400, height: 38, zIndex: 4, editable: { content: true } },
      { id: 'grl-title', type: 'text', content: '本周新作\n值得等', fontFamily: { $t: 'fonts.heading' }, fontSize: 92, fontWeight: 900, lineHeight: 1.2, color: { $t: 'colors.ink' }, x: 68, y: 132, width: 420, height: 240, zIndex: 4, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 60, max: 110 }, position: true } },
      { id: 'grl-sub', type: 'text', content: '4 款 · 跨 PC / 主机 / 掌机', fontFamily: HEI, fontSize: 29, color: { $t: 'colors.dim' }, x: 72, y: 392, width: 400, height: 44, zIndex: 4, editable: { content: true } },
      { id: 'grl-r1-n', type: 'text', content: '01 星轨彼端', fontFamily: HEI, fontSize: 35, fontWeight: 700, color: { $t: 'colors.ink' }, x: 72, y: 492, width: 340, height: 48, zIndex: 4, editable: { content: true } },
      { id: 'grl-r1-d', type: 'text', content: '10.18 · PC/主机', fontFamily: MONO, fontSize: 25, color: { $t: 'colors.accent' }, x: 72, y: 546, width: 340, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'grl-r2-n', type: 'text', content: '02 长安夜行', fontFamily: HEI, fontSize: 35, fontWeight: 700, color: { $t: 'colors.ink' }, x: 72, y: 622, width: 340, height: 48, zIndex: 4, editable: { content: true } },
      { id: 'grl-r2-d', type: 'text', content: '10.20 · 全平台', fontFamily: MONO, fontSize: 25, color: { $t: 'colors.accent' }, x: 72, y: 676, width: 340, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'grl-r3-n', type: 'text', content: '03 锈与潮', fontFamily: HEI, fontSize: 35, fontWeight: 700, color: { $t: 'colors.ink' }, x: 72, y: 752, width: 340, height: 48, zIndex: 4, editable: { content: true } },
      { id: 'grl-r3-d', type: 'text', content: '10.24 · 掌机独占', fontFamily: MONO, fontSize: 25, color: { $t: 'colors.accent' }, x: 72, y: 806, width: 340, height: 36, zIndex: 4, editable: { content: true } },
      { id: 'grl-r4-n', type: 'text', content: '04 雾港谜案', fontFamily: HEI, fontSize: 35, fontWeight: 700, color: { $t: 'colors.ink' }, x: 72, y: 882, width: 340, height: 48, zIndex: 4, editable: { content: true } },
      { id: 'grl-r4-d', type: 'text', content: '10.31 · PC', fontFamily: MONO, fontSize: 25, color: { $t: 'colors.accent' }, x: 72, y: 936, width: 340, height: 36, zIndex: 4, editable: { content: true } }
    ]
  },

  // 5. 速通世界纪录 —— 平台跳跃赛道：像素跑者冲刺，终点门与金币弧线
  {
    id: 'hy-game-speedrun', name: '速通世界纪录', version: '2.0.0', category: 'game',
    tags: ['hy', 'game', 'speedrun', '速通', '世界纪录', '9:16'],
    thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="160" viewBox="0 0 90 160"><rect width="90" height="160" fill="%230E2A3A"/><rect x="52" y="58" width="34" height="10" fill="%23FFFFFF"/><rect x="10" y="104" width="44" height="8" fill="%238A5A34"/><rect x="10" y="104" width="44" height="3" fill="%237FD8A8"/><circle cx="34" cy="92" r="8" fill="%23FFE3D0"/><text x="7" y="30" font-family="Arial" font-size="16" font-weight="900" fill="%23FFFFFF">速通</text><text x="7" y="52" font-family="Arial" font-size="16" font-weight="900" fill="%233FD9A4">世界纪录</text></svg>',
    tokens: {
      colors: GAME_TOKENS(['底色', '主文字', '速度绿', '弱文字'], ['#0E2A3A', '#E9F4F0', '#3FD9A4', '#7FA094'],
        [['#0E2A3A', '#0E3442', '#0C2E3A', '#103A3E'], ['#E9F4F0', '#FFFFFF', '#EAF6FF', '#F0F7F2'], ['#3FD9A4', '#5BD0A0', '#3FD9C0', '#7FD8A8'], ['#7FA094', '#8FB8A8', '#749E94', '#86AC9E']]),
      fonts: { heading: fontTok('标题字体', HEI, [HEI, SONG]) }
    },
    presets: [
      { name: '极速青绿', colors: { bg: '#0E2A3A', ink: '#E9F4F0', accent: '#3FD9A4', dim: '#7FA094' } },
      { name: '薄荷冲刺', colors: { bg: '#0E3442', ink: '#FFFFFF', accent: '#5BD0A0', dim: '#8FB8A8' } },
      { name: '深海赛道', colors: { bg: '#0C2E3A', ink: '#EAF6FF', accent: '#3FD9C0', dim: '#749E94' } },
      { name: '新芽速通', colors: { bg: '#103A3E', ink: '#F0F7F2', accent: '#7FD8A8', dim: '#86AC9E' } }
    ],
    canvas: { virtualWidth: 1080, virtualHeight: 1920, defaultWidth: 1080, defaultHeight: 1920, backgroundColor: { $t: 'colors.bg' } },
    elements: [
      { id: 'gsr-art', type: 'image', src: gameSpeedrunArt(), objectFit: 'fill', x: 0, y: 0, width: 1080, height: 1920, zIndex: 1, animation: { name: 'fadeIn', duration: 900 } },
      { id: 'gsr-kicker', type: 'text', content: 'SPEEDRUN · WR ANY%', fontFamily: MONO, fontSize: 29, fontWeight: 700, letterSpacing: 6, color: { $t: 'colors.accent' }, x: 88, y: 96, width: 720, height: 42, zIndex: 4, editable: { content: true } },
      { id: 'gsr-title', type: 'text', content: '速通\n世界纪录', fontFamily: { $t: 'fonts.heading' }, fontSize: 148, fontWeight: 900, lineHeight: 1.18, color: { $t: 'colors.ink' }, x: 84, y: 166, width: 760, height: 380, zIndex: 4, shadow: { color: 'rgba(4,18,22,0.6)', blur: 26, offsetX: 0, offsetY: 7 }, animation: { name: 'slideInLeft', duration: 800 }, editable: { content: true, fontSize: { type: 'range', min: 96, max: 172 }, position: true } },
      { id: 'gsr-sub', type: 'text', content: 'Any% · 单人 · 无存档，一命通关', fontFamily: HEI, fontSize: 37, color: { $t: 'colors.dim' }, x: 88, y: 572, width: 880, height: 54, zIndex: 4, editable: { content: true } },
      { id: 'gsr-time', type: 'text', content: '12:47.93', fontFamily: IMPACT, fontSize: 168, color: { $t: 'colors.accent' }, x: 84, y: 1470, width: 760, height: 210, zIndex: 5, shadow: { color: 'rgba(4,18,22,0.65)', blur: 22, offsetX: 0, offsetY: 6 }, animation: { name: 'fadeInUp', duration: 800, delay: 200 }, editable: { content: true, fontSize: { type: 'range', min: 100, max: 200 }, position: true } },
      { id: 'gsr-s1', type: 'text', content: '前纪录 12:55.40 · 快了 7.47 秒', fontFamily: MONO, fontSize: 31, color: { $t: 'colors.ink' }, x: 88, y: 1696, width: 880, height: 44, zIndex: 5, editable: { content: true } },
      { id: 'gsr-note', type: 'text', content: 'HY · RUN LAB', fontFamily: MONO, fontSize: 21, letterSpacing: 4, color: { $t: 'colors.dim' }, opacity: 0.8, x: 88, y: 1836, width: 420, height: 32, zIndex: 4 }
    ]
  }
]
