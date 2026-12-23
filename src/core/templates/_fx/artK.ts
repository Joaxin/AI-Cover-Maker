// src/core/templates/_fx/artK.ts
// K 组模板重做的 SVG 插画主体（nature / travel / parenting / health /
// festival / sport 共 9 张）。每张一幅手写路径场景，走 image 元素
// data URI 通道；颜色取各模板默认 preset 色板，其余 preset 收敛到
// 同一色族。# 在 data URI 中统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}

function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10
const r0 = (n: number) => Math.round(n)

/** 厚线条肢体：圆头描边画手臂/腿，带一点弯曲 */
function limb(x1: number, y1: number, mx: number, my: number, x2: number, y2: number, w: number, color: string, op = 1): string {
  return `<path d='M${r1(x1)} ${r1(y1)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}' stroke='${color}' stroke-width='${r1(w)}' fill='none' stroke-linecap='round' opacity='${op}'/>`
}

/** 蒸汽/烟雾卷曲 */
function steam(x: number, y: number, h: number, color: string, op: number, seed: number): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * 26 + (rnd() - 0.5) * 14
    const hh = h * (0.75 + rnd() * 0.45)
    s += `<path d='M${r1(x + dx)} ${r1(y)} C${r1(x + dx - 22)} ${r1(y - hh * 0.35)} ${r1(x + dx + 24)} ${r1(y - hh * 0.62)} ${r1(x + dx - 6)} ${r1(y - hh)}' stroke='${color}' stroke-width='${r1(7 + rnd() * 5)}' fill='none' stroke-linecap='round' opacity='${r1(op * (0.6 + rnd() * 0.4))}'/>`
  }
  return s
}

/** 蕨叶：一根中轴 + 对生小叶 */
function fern(x: number, y: number, h: number, lean: number, color: string, op = 1): string {
  let s = `<path d='M${r1(x)} ${r1(y)} Q${r1(x + lean * 0.4)} ${r1(y - h * 0.6)} ${r1(x + lean)} ${r1(y - h)}' stroke='${color}' stroke-width='4' fill='none' stroke-linecap='round' opacity='${op}'/>`
  for (let i = 1; i <= 5; i++) {
    const t = i / 6
    const px = x + lean * t * t, py = y - h * t
    const len = h * 0.34 * (1 - t * 0.72)
    s += `<path d='M${r1(px)} ${r1(py)} Q${r1(px - len * 0.6)} ${r1(py - len * 0.34)} ${r1(px - len)} ${r1(py - len * 0.18)}' stroke='${color}' stroke-width='3' fill='none' stroke-linecap='round' opacity='${op}'/>`
    s += `<path d='M${r1(px)} ${r1(py)} Q${r1(px + len * 0.6)} ${r1(py - len * 0.34)} ${r1(px + len)} ${r1(py - len * 0.18)}' stroke='${color}' stroke-width='3' fill='none' stroke-linecap='round' opacity='${op}'/>`
  }
  return s
}

/** 灯串：两点间垂弧 + 灯泡（灯座 + 圆泡 + 高光） */
function stringLights(x1: number, y1: number, x2: number, y2: number, sag: number, n: number, bulb: string, seed: number): string {
  const rnd = seeded(seed)
  const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag
  let s = `<path d='M${r1(x1)} ${r1(y1)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}' stroke='#2A1C14' stroke-width='3.5' fill='none' opacity='0.85'/>`
  for (let i = 1; i < n; i++) {
    const t = i / n
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2
    const r = 11 + rnd() * 5
    s += `<circle cx='${r1(px)}' cy='${r1(py + 20)}' r='${r1(r * 2.1)}' fill='${bulb}' opacity='0.16'/>`
    s += `<rect x='${r1(px - 5)}' y='${r1(py)}' width='10' height='13' rx='3' fill='#3A2A1C'/>`
    s += `<circle cx='${r1(px)}' cy='${r1(py + 24)}' r='${r1(r)}' fill='${bulb}'/>`
    s += `<circle cx='${r1(px - r * 0.34)}' cy='${r1(py + 24 - r * 0.34)}' r='${r1(r * 0.3)}' fill='#FFF6DE' opacity='0.9'/>`
  }
  return s
}

// ── 1. cm-mycelium：林下剖面——蘑菇群 + 树根 + 地下菌丝真网络 ────
// 菌丝用递归分叉画：主索粗、末梢细，带回环吻合与孢子点，不是网格。
export function myceliumArt(): string {
  const W = 1920, H = 1080
  const rnd = seeded(51)
  let s = ''
  // 土壤剖面三层：腐殖层 / 壤土 / 深土
  s += `<rect x='0' y='0' width='1920' height='330' fill='#12241A'/>`
  s += `<rect x='0' y='330' width='1920' height='120' fill='#1D2A18'/>`
  s += `<path d='M0 450 Q480 420 960 448 T1920 438 L1920 1080 L0 1080 Z' fill='#141B10'/>`
  s += `<path d='M0 760 Q560 724 1120 756 T1920 744 L1920 1080 L0 1080 Z' fill='#0D140C'/>`
  // 左侧压暗，保证标题对比度
  for (let i = 0; i < 5; i++) s += `<rect x='0' y='0' width='${1080 - i * 170}' height='1080' fill='#08120C' opacity='0.22'/>`
  // 远景树干与林冠（右上）
  for (const [tx, tw, op] of [[1330, 54, 0.75], [1560, 76, 0.95], [1810, 60, 0.85]] as const) {
    s += `<path d='M${tx} 336 L${tx + tw * 0.3} 0 L${tx + tw * 0.72} 0 L${tx + tw} 336 Z' fill='#0A1710' opacity='${op}'/>`
    for (let i = 0; i < 6; i++) {
      const bx = tx + tw / 2 + (rnd() - 0.5) * 300, by = 26 + rnd() * 150
      s += `<ellipse cx='${r1(bx)}' cy='${r1(by)}' rx='${r1(56 + rnd() * 74)}' ry='${r1(26 + rnd() * 34)}' fill='${i % 3 ? '#17301F' : '#1E3D26'}' opacity='${r1(0.5 + rnd() * 0.4)}'/>`
    }
    // 树皮竖纹
    for (let i = 0; i < 4; i++) s += `<path d='M${r1(tx + tw * (0.24 + i * 0.17))} 330 Q${r1(tx + tw * (0.2 + i * 0.18))} 180 ${r1(tx + tw * (0.3 + i * 0.15))} 30' stroke='#22402C' stroke-width='3' fill='none' opacity='0.7'/>`
  }
  // 林地光斑（斜射光柱，克制）
  s += `<path d='M1420 0 L1640 0 L1330 420 L1180 420 Z' fill='#DFF3C8' opacity='0.05'/>`
  s += `<path d='M1720 0 L1840 0 L1580 420 L1490 420 Z' fill='#DFF3C8' opacity='0.04'/>`
  // 地面落叶与苔藓垫
  for (let i = 0; i < 52; i++) {
    const x = 880 + rnd() * 1020, y = 316 + rnd() * 46
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(9 + rnd() * 20)}' ry='${r1(3.5 + rnd() * 5)}' fill='${['#2C4A2A', '#3E5A2C', '#5A4A26', '#274435'][i % 4]}' opacity='${r1(0.45 + rnd() * 0.5)}' transform='rotate(${r1((rnd() - 0.5) * 50)} ${r1(x)} ${r1(y)})'/>`
  }
  s += fern(1010, 348, 150, -52, '#3F7A4C', 0.9) + fern(1086, 352, 116, 40, '#356B42', 0.85)
  s += fern(1866, 350, 168, 46, '#3F7A4C', 0.95) + fern(1788, 354, 120, -38, '#2E5F3B', 0.85)
  // 倒木：横卧朽木 + 年轮端面 + 苔
  s += `<path d='M1120 392 Q1420 362 1740 384 L1746 430 Q1420 448 1126 434 Z' fill='#3A2C1C'/>`
  s += `<path d='M1120 392 Q1420 362 1740 384' stroke='#57432A' stroke-width='7' fill='none'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${1160 + i * 96} ${r1(404 + rnd() * 10)} q60 ${r1((rnd() - 0.5) * 16)} 118 2' stroke='#2A1E12' stroke-width='3.5' fill='none' opacity='0.8'/>`
  s += `<ellipse cx='1742' cy='408' rx='17' ry='25' fill='#6B5433'/><ellipse cx='1742' cy='408' rx='10' ry='16' fill='none' stroke='#4A3820' stroke-width='2.5'/><ellipse cx='1742' cy='408' rx='4.5' ry='7' fill='none' stroke='#4A3820' stroke-width='2'/>`
  for (let i = 0; i < 12; i++) {
    const x = 1150 + rnd() * 560
    s += `<ellipse cx='${r1(x)}' cy='${r1(382 + rnd() * 14)}' rx='${r1(14 + rnd() * 26)}' ry='${r1(5 + rnd() * 6)}' fill='#3E6B3A' opacity='${r1(0.5 + rnd() * 0.45)}'/>`
  }
  // 蘑菇：一朵 = 菌柄（带环）+ 菌盖 + 菌褶放射线 + 盖面斑
  const mushroom = (x: number, groundY: number, h: number, cap: string, capDark: string) => {
    const cw = h * 0.92
    let g = `<ellipse cx='${r1(x)}' cy='${r1(groundY + 4)}' rx='${r1(cw * 0.42)}' ry='${r1(h * 0.07)}' fill='#000000' opacity='0.3'/>`
    g += `<path d='M${r1(x - h * 0.13)} ${r1(groundY)} Q${r1(x - h * 0.1)} ${r1(groundY - h * 0.52)} ${r1(x - h * 0.075)} ${r1(groundY - h * 0.78)} L${r1(x + h * 0.075)} ${r1(groundY - h * 0.78)} Q${r1(x + h * 0.11)} ${r1(groundY - h * 0.5)} ${r1(x + h * 0.14)} ${r1(groundY)} Q${r1(x)} ${r1(groundY + h * 0.045)} ${r1(x - h * 0.13)} ${r1(groundY)} Z' fill='#E9E2CE'/>`
    g += `<path d='M${r1(x - h * 0.02)} ${r1(groundY - h * 0.06)} Q${r1(x + h * 0.05)} ${r1(groundY - h * 0.4)} ${r1(x + h * 0.045)} ${r1(groundY - h * 0.74)} L${r1(x + h * 0.075)} ${r1(groundY - h * 0.78)} Q${r1(x + h * 0.11)} ${r1(groundY - h * 0.5)} ${r1(x + h * 0.14)} ${r1(groundY)} Q${r1(x + h * 0.06)} ${r1(groundY + h * 0.03)} ${r1(x - h * 0.02)} ${r1(groundY - h * 0.06)} Z' fill='#CFC3A6' opacity='0.75'/>`
    g += `<path d='M${r1(x - h * 0.1)} ${r1(groundY - h * 0.56)} Q${r1(x)} ${r1(groundY - h * 0.5)} ${r1(x + h * 0.1)} ${r1(groundY - h * 0.56)} L${r1(x + h * 0.085)} ${r1(groundY - h * 0.47)} Q${r1(x)} ${r1(groundY - h * 0.42)} ${r1(x - h * 0.085)} ${r1(groundY - h * 0.47)} Z' fill='#D8CBAE'/>`
    const capY = groundY - h * 0.76
    g += `<path d='M${r1(x - cw / 2)} ${r1(capY)} Q${r1(x - cw * 0.46)} ${r1(capY - h * 0.42)} ${r1(x)} ${r1(capY - h * 0.46)} Q${r1(x + cw * 0.46)} ${r1(capY - h * 0.42)} ${r1(x + cw / 2)} ${r1(capY)} Q${r1(x)} ${r1(capY + h * 0.13)} ${r1(x - cw / 2)} ${r1(capY)} Z' fill='${cap}'/>`
    g += `<g stroke='${capDark}' stroke-width='${r1(Math.max(1.6, h * 0.012))}' opacity='0.55'>`
    for (let i = 0; i < 13; i++) {
      const t = i / 12, gx = x - cw / 2 + cw * t
      g += `<path d='M${r1(x)} ${r1(capY - h * 0.05)} L${r1(gx)} ${r1(capY + h * 0.015 + Math.sin(t * Math.PI) * h * 0.05)}'/>`
    }
    g += `</g>`
    g += `<path d='M${r1(x - cw * 0.34)} ${r1(capY - h * 0.3)} Q${r1(x - cw * 0.08)} ${r1(capY - h * 0.44)} ${r1(x + cw * 0.2)} ${r1(capY - h * 0.4)}' stroke='#FFFFFF' stroke-width='${r1(h * 0.045)}' fill='none' stroke-linecap='round' opacity='0.28'/>`
    for (let i = 0; i < 4; i++) {
      const px = x + (rnd() - 0.5) * cw * 0.72, py = capY - h * (0.14 + rnd() * 0.26)
      g += `<ellipse cx='${r1(px)}' cy='${r1(py)}' rx='${r1(h * (0.03 + rnd() * 0.035))}' ry='${r1(h * 0.02)}' fill='#F3EAD2' opacity='${r1(0.5 + rnd() * 0.4)}'/>`
    }
    return g
  }
  s += mushroom(1246, 402, 196, '#B4552E', '#7E3A1E')
  s += mushroom(1408, 414, 278, '#C96A38', '#8C4522')
  s += mushroom(1568, 404, 168, '#A84E2A', '#74331A')
  s += mushroom(1668, 420, 114, '#D08A4E', '#96602F')
  s += mushroom(1168, 420, 98, '#C96A38', '#8C4522')
  // 幼菇簇（倒木上）
  s += mushroom(1302, 388, 52, '#D8A05E', '#A8763E') + mushroom(1602, 384, 44, '#D8A05E', '#A8763E')
  // 树根：从树干基部钻入土层，逐级分叉
  const root = (x: number, y: number, ang: number, len: number, w: number, depth: number): string => {
    if (depth <= 0 || len < 14) return ''
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len
    const mx = (x + x2) / 2 + (rnd() - 0.5) * 26, my = (y + y2) / 2
    let g = `<path d='M${r0(x)} ${r0(y)} Q${r0(mx)} ${r0(my)} ${r0(x2)} ${r0(y2)}' stroke-width='${r1(w)}'/>`
    g += root(x2, y2, ang + 0.34 + rnd() * 0.3, len * 0.72, w * 0.68, depth - 1)
    g += root(x2, y2, ang - 0.3 - rnd() * 0.3, len * 0.68, w * 0.62, depth - 1)
    return g
  }
  s += `<g stroke='#4A3823' fill='none' stroke-linecap='round'>` + root(1598, 344, Math.PI * 0.62, 150, 17, 3)
  s += root(1606, 344, Math.PI * 0.4, 138, 15, 3)
  s += root(1360, 344, Math.PI * 0.55, 116, 12, 3) + `</g>`
  // 菌丝网络：递归分叉的索状菌丝 + 末梢膨大 + 回环
  const tips: Array<[number, number]> = []
  const hypha = (x: number, y: number, ang: number, len: number, w: number, depth: number): string => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len
    const mx = (x + x2) / 2 + (rnd() - 0.5) * len * 0.36, my = (y + y2) / 2 + (rnd() - 0.5) * len * 0.3
    let g = `<path d='M${r0(x)} ${r0(y)} Q${r0(mx)} ${r0(my)} ${r0(x2)} ${r0(y2)}' stroke-width='${r1(w)}' opacity='${r1(0.5 + depth * 0.12)}'/>`
    if (depth <= 0) { tips.push([x2, y2]); return g }
    g += hypha(x2, y2, ang + (rnd() - 0.5) * 0.7, len * (0.74 + rnd() * 0.14), w * 0.74, depth - 1)
    if (rnd() > 0.42) g += hypha(x2, y2, ang + (rnd() > 0.5 ? 1 : -1) * (0.5 + rnd() * 0.55), len * (0.6 + rnd() * 0.16), w * 0.6, depth - 1)
    if (depth === 3 && rnd() > 0.45) g += `<circle cx='${r1(x2)}' cy='${r1(y2)}' r='${r1(4 + rnd() * 4)}' fill='#EAF6D8' opacity='0.85'/>`
    return g
  }
  // 从每朵蘑菇基部向地下放射
  for (const [mx, my] of [[1246, 410], [1408, 422], [1568, 412], [1668, 426], [1168, 426]] as const) {
    for (let i = 0; i < 2; i++) s += `<g stroke='#B9DCA4' fill='none' stroke-linecap='round'>` + hypha(mx, my, Math.PI * (0.24 + i * 0.42) + (rnd() - 0.5) * 0.2, 176 + rnd() * 64, 6.5, 3) + `</g>`
  }
  // 横向长索：把蘑菇群与树根连成一张网
  for (const [y0, op] of [[560, 0.75], [668, 0.6], [800, 0.48], [930, 0.36]] as const) {
    let d = `M940 ${y0}`
    for (let x = 940; x < 1900; x += 120) d += ` Q${x + 60} ${r1(y0 + (rnd() - 0.5) * 74)} ${x + 120} ${r1(y0 + (rnd() - 0.5) * 40)}`
    s += `<path d='${d}' stroke='#C4E2AC' stroke-width='4.5' fill='none' stroke-linecap='round' opacity='${op}'/>`
    for (let i = 0; i < 3; i++) {
      const x = 980 + rnd() * 880
      s += `<g stroke='#B9DCA4' fill='none' stroke-linecap='round'>` + hypha(x, y0 + (rnd() - 0.5) * 30, Math.PI * (0.3 + rnd() * 0.4), 66 + rnd() * 40, 3.4, 2) + `</g>`
    }
  }
  // 左下淡菌丝（伸向标题区下方，不抢字）
  for (let i = 0; i < 3; i++) s += `<g stroke='#B9DCA4' fill='none' stroke-linecap='round'>` + hypha(960, 900 + i * 56, Math.PI * (0.86 + i * 0.06), 150, 4, 3) + `</g>`
  // 末梢孢子与发光节点
  for (const [x, y] of tips) {
    if (rnd() > 0.4) s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(2.6 + rnd() * 3.4)}' fill='#EAF6D8' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  for (let i = 0; i < 38; i++) {
    const x = 920 + rnd() * 980, y = 470 + rnd() * 580
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rnd() * 2.6)}' fill='#BFE3A6' opacity='${r1(0.18 + rnd() * 0.5)}'/>`
  }
  // 土中石子与砂砾
  for (let i = 0; i < 44; i++) {
    const x = 60 + rnd() * 1830, y = 470 + rnd() * 590
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(4 + rnd() * 15)}' ry='${r1(3 + rnd() * 8)}' fill='${i % 3 ? '#26331F' : '#33402A'}' opacity='${r1(0.4 + rnd() * 0.45)}'/>`
  }
  // 孢子升腾（蘑菇上方）
  for (let i = 0; i < 24; i++) {
    const x = 1120 + rnd() * 640, y = 120 + rnd() * 240
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.6 + rnd() * 3)}' fill='#E8F5D2' opacity='${r1(0.22 + rnd() * 0.55)}'/>`
  }
  return uri(W, H, s)
}

// ── 2. hy-japandi：侘寂静物——粗陶花器插枝 + 茶碗 + 石头 + 窗光 ──
export function japandiArt(): string {
  const W = 1080, H = 1350
  const rnd = seeded(23)
  let s = ''
  // 月轮：带陶土肌理的圆盘（斑点 + 手工不圆的描边）
  s += `<circle cx='688' cy='520' r='318' fill='#DCD2C4'/>`
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 300
    s += `<circle cx='${r1(688 + Math.cos(a) * rr)}' cy='${r1(520 + Math.sin(a) * rr)}' r='${r1(1.4 + rnd() * 3.6)}' fill='${i % 3 ? '#C9BBA6' : '#E9E1D2'}' opacity='${r1(0.35 + rnd() * 0.45)}'/>`
  }
  let ring = ''
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2, rr = 318 + Math.sin(a * 3 + 1) * 4 + (rnd() - 0.5) * 3
    ring += `${i ? 'L' : 'M'}${r1(688 + Math.cos(a) * rr)} ${r1(520 + Math.sin(a) * rr)} `
  }
  s += `<path d='${ring}Z' fill='none' stroke='#B8AC9B' stroke-width='2.5' opacity='0.75'/>`
  // 窗格光影：斜落的暖光带 + 竹影
  for (let i = 0; i < 4; i++) s += `<path d='M${120 + i * 150} 0 L${300 + i * 150} 0 L${60 + i * 150} 1350 L${-120 + i * 150} 1350 Z' fill='#FFF3DC' opacity='0.16'/>`
  for (const bx of [150, 226, 918]) {
    s += `<path d='M${bx} 0 Q${bx + 26} 460 ${bx - 14} 940' stroke='#8A7C68' stroke-width='13' fill='none' opacity='0.1'/>`
    for (let i = 0; i < 5; i++) {
      const y = 150 + i * 180
      s += `<path d='M${bx + 8} ${y} q54 -34 96 -26 q-40 30 -96 26Z' fill='#8A7C68' opacity='0.1'/>`
    }
  }
  // 木台面：厚木板 + 木纹 + 榫脚
  s += `<rect x='96' y='958' width='888' height='34' rx='5' fill='#8A6B4A'/>`
  s += `<rect x='96' y='958' width='888' height='10' rx='5' fill='#A07E57'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M110 ${966 + i * 4} q300 ${r1((rnd() - 0.5) * 7)} 860 ${r1((rnd() - 0.5) * 6)}' stroke='#6E5439' stroke-width='1.8' fill='none' opacity='0.55'/>`
  s += `<rect x='168' y='992' width='30' height='96' fill='#75593D'/><rect x='882' y='992' width='30' height='96' fill='#75593D'/>`
  s += `<ellipse cx='540' cy='1106' rx='430' ry='26' fill='#4A443C' opacity='0.12'/>`
  // 插枝：主枝斜出 + 分枝 + 叶 + 三朵山茶
  const branch = (x: number, y: number, ang: number, len: number, w: number, depth: number): string => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len
    const mx = (x + x2) / 2 + (rnd() - 0.5) * 30, my = (y + y2) / 2
    let g = `<path d='M${r1(x)} ${r1(y)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}' stroke='#4E3B2A' stroke-width='${r1(w)}' fill='none' stroke-linecap='round'/>`
    if (depth <= 0) {
      for (let i = 0; i < 3; i++) {
        const la = ang + (rnd() - 0.5) * 1.7, ll = 44 + rnd() * 34
        const lx = x2 + Math.cos(la) * ll, ly = y2 + Math.sin(la) * ll
        g += `<path d='M${r1(x2)} ${r1(y2)} Q${r1((x2 + lx) / 2 + 12)} ${r1((y2 + ly) / 2 - 14)} ${r1(lx)} ${r1(ly)} Q${r1((x2 + lx) / 2 - 10)} ${r1((y2 + ly) / 2 + 12)} ${r1(x2)} ${r1(y2)} Z' fill='${i % 2 ? '#5C6E4E' : '#6E8260'}' opacity='0.92'/>`
        g += `<path d='M${r1(x2)} ${r1(y2)} L${r1(lx)} ${r1(ly)}' stroke='#46563C' stroke-width='2' opacity='0.7'/>`
      }
      return g
    }
    g += branch(x2, y2, ang - 0.34 - rnd() * 0.24, len * 0.72, w * 0.66, depth - 1)
    g += branch(x2, y2, ang + 0.3 + rnd() * 0.3, len * 0.64, w * 0.58, depth - 1)
    return g
  }
  s += branch(648, 700, -Math.PI * 0.62, 238, 13, 3)
  s += branch(656, 704, -Math.PI * 0.36, 168, 9, 2)
  const camellia = (x: number, y: number, r: number) => {
    let g = ''
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      g += `<ellipse cx='${r1(x + Math.cos(a) * r * 0.58)}' cy='${r1(y + Math.sin(a) * r * 0.58)}' rx='${r1(r * 0.62)}' ry='${r1(r * 0.44)}' fill='#C9A0A0' opacity='0.92' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(x + Math.cos(a) * r * 0.58)} ${r1(y + Math.sin(a) * r * 0.58)})'/>`
    }
    g += `<circle cx='${x}' cy='${y}' r='${r1(r * 0.3)}' fill='#E4C87E'/>`
    for (let i = 0; i < 7; i++) g += `<circle cx='${r1(x + (rnd() - 0.5) * r * 0.44)}' cy='${r1(y + (rnd() - 0.5) * r * 0.44)}' r='2.6' fill='#B98A3E'/>`
    return g
  }
  s += camellia(470, 404, 40) + camellia(726, 486, 31) + camellia(392, 540, 24)
  s += `<circle cx='560' cy='330' r='13' fill='#B98D8D'/><path d='M560 343 q-4 16 -14 24' stroke='#4E3B2A' stroke-width='4' fill='none'/>`
  // 粗陶花器：不对称器身 + 口沿 + 釉面流淌 + 陶粒 + 影
  s += `<ellipse cx='652' cy='962' rx='168' ry='20' fill='#4A443C' opacity='0.18'/>`
  s += `<path d='M604 668 Q596 640 626 632 L690 630 Q716 638 706 668 Q756 730 748 826 Q740 930 668 956 Q580 962 548 884 Q522 796 566 722 Q592 680 604 668 Z' fill='#9A7E63'/>`
  s += `<path d='M604 668 Q596 640 626 632 L690 630 Q716 638 706 668 Q660 684 604 668 Z' fill='#7E6650'/>`
  s += `<ellipse cx='657' cy='643' rx='40' ry='10' fill='#3E3226'/>`
  s += `<path d='M566 722 Q522 796 548 884 Q580 962 668 956 Q620 950 592 878 Q564 800 592 716 Z' fill='#B09474' opacity='0.8'/>`
  for (let i = 0; i < 9; i++) {
    const x = 566 + rnd() * 168, y0 = 690 + rnd() * 60
    s += `<path d='M${r1(x)} ${r1(y0)} q${r1((rnd() - 0.5) * 22)} ${r1(70 + rnd() * 110)} ${r1((rnd() - 0.5) * 30)} ${r1(150 + rnd() * 110)}' stroke='${i % 2 ? '#7E6650' : '#C2A887'}' stroke-width='${r1(4 + rnd() * 7)}' fill='none' stroke-linecap='round' opacity='0.5'/>`
  }
  for (let i = 0; i < 150; i++) {
    const x = 540 + rnd() * 220, y = 660 + rnd() * 290
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.2 + rnd() * 2.6)}' fill='${i % 3 ? '#6E5844' : '#D8C4A6'}' opacity='${r1(0.3 + rnd() * 0.5)}'/>`
  }
  s += `<path d='M612 806 q26 18 12 44 q-12 24 14 40' stroke='#5E4A38' stroke-width='2.4' fill='none' opacity='0.65'/>`
  // 茶碗 + 茶托 + 茶面 + 热气
  s += `<ellipse cx='330' cy='962' rx='142' ry='17' fill='#4A443C' opacity='0.16'/>`
  s += `<ellipse cx='330' cy='944' rx='128' ry='20' fill='#6E5B47'/><ellipse cx='330' cy='938' rx='128' ry='20' fill='#857052'/>`
  s += `<path d='M232 848 Q240 928 306 940 L356 940 Q422 928 430 848 Q332 876 232 848 Z' fill='#5E6B5A'/>`
  s += `<ellipse cx='331' cy='850' rx='99' ry='19' fill='#48543F'/><ellipse cx='331' cy='849' rx='88' ry='15' fill='#8A9A5C'/>`
  s += `<ellipse cx='300' cy='846' rx='34' ry='6' fill='#C4CF9A' opacity='0.75'/>`
  for (let i = 0; i < 60; i++) {
    const x = 244 + rnd() * 176, y = 862 + rnd() * 70
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.2 + rnd() * 2.4)}' fill='${i % 2 ? '#46523E' : '#7E8F6E'}' opacity='0.6'/>`
  }
  s += `<path d='M250 896 q80 22 162 0' stroke='#3E4A36' stroke-width='3' fill='none' opacity='0.6'/>`
  s += steam(331, 826, 150, '#B8AC9B', 0.55, 7)
  // 小石与落花瓣
  s += `<path d='M828 958 Q826 912 874 900 Q928 892 946 928 Q956 958 916 962 L856 962 Q830 962 828 958 Z' fill='#8D8478'/>`
  s += `<path d='M846 922 Q884 902 922 920' stroke='#A79C8E' stroke-width='5' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 40; i++) s += `<circle cx='${r1(836 + rnd() * 112)}' cy='${r1(906 + rnd() * 50)}' r='${r1(1.2 + rnd() * 2.4)}' fill='#6E665C' opacity='0.55'/>`
  for (const [px, py, rot] of [[486, 946, 24], [520, 958, -18], [452, 960, 52], [796, 952, 12]] as const) {
    s += `<ellipse cx='${px}' cy='${py}' rx='17' ry='9' fill='#C9A0A0' opacity='0.85' transform='rotate(${rot} ${px} ${py})'/>`
  }
  // 榻榻米边线
  s += `<rect x='0' y='1136' width='1080' height='5' fill='#B8AC9B' opacity='0.5'/>`
  s += `<rect x='0' y='1141' width='1080' height='26' fill='#D8CDB8' opacity='0.55'/>`
  for (let x = 20; x < 1080; x += 26) s += `<line x1='${x}' y1='1143' x2='${x}' y2='1165' stroke='#B8AC9B' stroke-width='1.6' opacity='0.4'/>`
  return uri(W, H, s)
}

// ── 3. nature-terrazzo-journal：水磨石桌面上的自然手帖 ──────────
// 摊开的手帖（压叶/花/素描/手写线）+ 拾来的石子贝壳 + 铅笔 + 小瓶。
export function terrazzoJournalArt(): string {
  const W = 1000, H = 820
  const rnd = seeded(31)
  let s = ''
  // 水磨石桌面：石浆底 + 大小骨料碎片
  s += `<rect x='0' y='0' width='1000' height='820' fill='#EFE7D8'/>`
  const chipCols = ['#C2410C', '#3F6212', '#B98A3E', '#7C5A44', '#94A06B', '#A85638']
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 1000, y = rnd() * 820, r = 3 + rnd() * 15
    const n = 5, pts: string[] = []
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd() * 0.7, rr = r * (0.55 + rnd() * 0.6)
      pts.push(`${r1(x + Math.cos(a) * rr)},${r1(y + Math.sin(a) * rr * 0.72)}`)
    }
    s += `<polygon points='${pts.join(' ')}' fill='${chipCols[i % chipCols.length]}' opacity='${r1(0.24 + rnd() * 0.5)}'/>`
  }
  // 摊开的手帖（微旋）：封皮边 + 双页 + 中缝 + 页角卷曲
  s += `<g transform='rotate(-3 500 430)'>`
  s += `<rect x='150' y='118' width='700' height='612' rx='14' fill='#8A5A3C'/>`
  s += `<rect x='164' y='130' width='672' height='588' rx='10' fill='#FBF6EA'/>`
  s += `<rect x='492' y='130' width='16' height='588' fill='#E4D8BE'/>`
  s += `<path d='M500 130 L500 718' stroke='#C9B992' stroke-width='3'/>`
  for (let i = 0; i < 12; i++) s += `<circle cx='500' cy='${168 + i * 46}' r='5' fill='none' stroke='#A68F63' stroke-width='2.4'/>`
  // 左页：压制的蕨叶 + 胶带 + 标注线
  s += fern(330, 560, 330, 34, '#4C6B34', 0.95)
  s += fern(268, 566, 252, -58, '#5E7F42', 0.8)
  s += `<rect x='286' y='196' width='104' height='34' fill='#E8D9AE' opacity='0.85' transform='rotate(-8 338 213)'/>`
  s += `<rect x='252' y='540' width='96' height='32' fill='#E8D9AE' opacity='0.8' transform='rotate(6 300 556)'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M212 ${622 + i * 24} q${60 + rnd() * 40} ${r1((rnd() - 0.5) * 8)} ${150 + rnd() * 70} 0' stroke='#8A7A5E' stroke-width='3.4' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += `<circle cx='436' cy='196' r='40' fill='none' stroke='#C2410C' stroke-width='3.4' opacity='0.8'/>`
  s += `<path d='M414 196 h44 M436 176 v40' stroke='#C2410C' stroke-width='3' opacity='0.7'/>`
  // 右页：压花 + 石头素描 + 色卡涂抹 + 手写行
  const pressFlower = (x: number, y: number, r: number, col: string) => {
    let g = `<path d='M${x} ${y + r} q6 60 -4 118' stroke='#5E7F42' stroke-width='4.5' fill='none'/>`
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      g += `<ellipse cx='${r1(x + Math.cos(a) * r * 0.66)}' cy='${r1(y + Math.sin(a) * r * 0.66)}' rx='${r1(r * 0.6)}' ry='${r1(r * 0.34)}' fill='${col}' opacity='0.88' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(x + Math.cos(a) * r * 0.66)} ${r1(y + Math.sin(a) * r * 0.66)})'/>`
    }
    g += `<circle cx='${x}' cy='${y}' r='${r1(r * 0.34)}' fill='#B98A3E'/>`
    return g
  }
  s += pressFlower(622, 252, 52, '#D08A6B')
  s += pressFlower(726, 330, 36, '#C9A0A0')
  s += `<rect x='566' y='186' width='92' height='30' fill='#E8D9AE' opacity='0.85' transform='rotate(9 612 201)'/>`
  // 石头素描：轮廓 + 排线阴影
  s += `<path d='M596 560 Q590 496 650 478 Q722 462 756 514 Q782 560 736 592 Q664 620 596 560 Z' fill='none' stroke='#6E5B47' stroke-width='3.6'/>`
  for (let i = 0; i < 9; i++) s += `<path d='M${612 + i * 15} ${r1(586 - i * 4)} q26 -34 62 -52' stroke='#A68F63' stroke-width='2.2' fill='none' opacity='0.65'/>`
  s += `<path d='M626 516 q34 -26 78 -20' stroke='#6E5B47' stroke-width='2.6' fill='none' opacity='0.7'/>`
  // 色卡涂抹三块
  for (const [cx, col] of [[580, '#C2410C'], [656, '#3F6212'], [732, '#B98A3E']] as const) {
    s += `<path d='M${cx} 646 q34 -12 62 0 q6 20 -8 30 q-30 10 -56 -2 q-8 -16 2 -28Z' fill='${col}' opacity='0.82'/>`
  }
  for (let i = 0; i < 3; i++) s += `<path d='M548 ${392 + i * 26} q70 ${r1((rnd() - 0.5) * 8)} ${150 + rnd() * 90} 0' stroke='#8A7A5E' stroke-width='3.4' fill='none' stroke-linecap='round' opacity='0.7'/>`
  s += `</g>`
  // 拾来的石子与贝壳（手帖下方一排）
  const pebble = (x: number, y: number, r: number, col: string) => {
    let g = `<ellipse cx='${r1(x)}' cy='${r1(y + r * 0.52)}' rx='${r1(r * 1.06)}' ry='${r1(r * 0.3)}' fill='#4A3A28' opacity='0.18'/>`
    g += `<path d='M${r1(x - r)} ${r1(y + r * 0.3)} Q${r1(x - r * 0.9)} ${r1(y - r * 0.72)} ${r1(x - r * 0.1)} ${r1(y - r * 0.82)} Q${r1(x + r * 0.92)} ${r1(y - r * 0.6)} ${r1(x + r)} ${r1(y + r * 0.28)} Q${r1(x)} ${r1(y + r * 0.62)} ${r1(x - r)} ${r1(y + r * 0.3)} Z' fill='${col}'/>`
    g += `<path d='M${r1(x - r * 0.62)} ${r1(y - r * 0.34)} Q${r1(x - r * 0.1)} ${r1(y - r * 0.72)} ${r1(x + r * 0.44)} ${r1(y - r * 0.5)}' stroke='#FFFFFF' stroke-width='${r1(r * 0.16)}' fill='none' stroke-linecap='round' opacity='0.4'/>`
    for (let i = 0; i < 12; i++) g += `<circle cx='${r1(x + (rnd() - 0.5) * r * 1.5)}' cy='${r1(y + (rnd() - 0.5) * r * 0.9)}' r='${r1(1.4 + rnd() * 2.6)}' fill='#3E3226' opacity='0.35'/>`
    return g
  }
  s += pebble(196, 776, 44, '#9A8A76') + pebble(306, 788, 34, '#B98A6B') + pebble(742, 782, 40, '#7E8A6B') + pebble(848, 790, 30, '#A8765E')
  // 贝壳：扇形 + 放射肋
  let shell = `<path d='M452 812 L414 748 Q452 716 490 748 Z' fill='#E4C4A8'/>`
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.72 + i * 0.093)
    shell += `<path d='M452 808 L${r1(452 + Math.cos(a) * 76)} ${r1(808 + Math.sin(a) * 76)}' stroke='#C49A76' stroke-width='3.4'/>`
  }
  shell += `<path d='M414 748 Q452 716 490 748' fill='none' stroke='#B98A64' stroke-width='4'/>`
  s += shell
  // 铅笔（斜置右下）：笔身 + 木尖 + 石墨 + 橡皮
  s += `<g transform='rotate(24 640 770)'>`
  s += `<rect x='520' y='756' width='252' height='26' rx='4' fill='#C96A38'/>`
  s += `<rect x='520' y='756' width='252' height='8' fill='#DE8A54'/>`
  s += `<polygon points='772,756 826,769 772,782' fill='#EAD9B8'/><polygon points='806,764 826,769 806,774' fill='#3A342C'/>`
  s += `<rect x='492' y='756' width='30' height='26' rx='4' fill='#C9A0A0'/><rect x='518' y='756' width='10' height='26' fill='#9A8A76'/>`
  s += `</g>`
  // 小玻璃瓶装种子（左上）
  s += `<path d='M84 210 L84 116 Q84 96 104 92 L104 66 L150 66 L150 92 Q170 96 170 116 L170 210 Q170 232 148 232 L106 232 Q84 232 84 210 Z' fill='#DCE8DC' opacity='0.75' stroke='#9AB09A' stroke-width='3'/>`
  s += `<rect x='98' y='48' width='58' height='22' rx='5' fill='#B98A5E'/>`
  for (let i = 0; i < 42; i++) {
    const x = 94 + rnd() * 66, y = 150 + rnd() * 72
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(4 + rnd() * 4)}' ry='${r1(2.6 + rnd() * 2.4)}' fill='${['#8A6B3E', '#6E7F42', '#A8763E'][i % 3]}' transform='rotate(${r1(rnd() * 160)} ${r1(x)} ${r1(y)})'/>`
  }
  s += `<path d='M98 108 L98 206' stroke='#FFFFFF' stroke-width='7' stroke-linecap='round' opacity='0.55'/>`
  // 松果（右上）
  let cone = ''
  for (let row = 0; row < 6; row++) {
    const n = 3 + (row > 1 && row < 5 ? 2 : 0)
    for (let i = 0; i < n; i++) {
      const x = 884 + (i - (n - 1) / 2) * 30 + (row % 2) * 8, y = 96 + row * 30
      cone += `<path d='M${r1(x - 17)} ${r1(y)} Q${r1(x)} ${r1(y + 30)} ${r1(x + 17)} ${r1(y)} Q${r1(x)} ${r1(y - 14)} ${r1(x - 17)} ${r1(y)} Z' fill='${row % 2 ? '#7A5230' : '#8F653C'}' stroke='#5E3E22' stroke-width='2'/>`
    }
  }
  s += cone
  return uri(W, H, s)
}

// ── 4. hy-travel-citywalk：旧巷漫步实景（街道透视 + 行人 + 路线）──
export function citywalkArt(): string {
  const W = 1080, H = 760
  const rnd = seeded(47)
  let s = ''
  // 天空与远景楼群
  s += `<rect x='0' y='0' width='1080' height='760' fill='#EFE6D2'/>`
  s += `<circle cx='884' cy='104' r='52' fill='#E8A85C' opacity='0.9'/><circle cx='884' cy='104' r='74' fill='#E8A85C' opacity='0.22'/>`
  for (const [x, w, h, col] of [[330, 92, 300, '#C9BBA4'], [428, 76, 368, '#BBA98E'], [510, 104, 286, '#CDBCA2'], [620, 70, 338, '#B4A184']] as const) {
    s += `<rect x='${x}' y='${470 - h}' width='${w}' height='${h}' fill='${col}'/>`
    for (let wy = 470 - h + 26; wy < 440; wy += 44) for (let wx = x + 14; wx < x + w - 16; wx += 30) {
      if (rnd() > 0.3) s += `<rect x='${wx}' y='${wy}' width='15' height='22' fill='#8A7A62' opacity='${r1(0.4 + rnd() * 0.5)}'/>`
    }
  }
  // 路面：透视收向巷口
  s += `<path d='M0 760 L386 470 L694 470 L1080 760 Z' fill='#D8C8AC'/>`
  s += `<path d='M0 760 L386 470 L452 470 L210 760 Z' fill='#CBB894' opacity='0'/>`
  for (let i = 0; i < 8; i++) {
    const t = i / 6, y = 486 + t * t * 262, half = 150 + t * 390
    s += `<path d='M${r1(540 - half)} ${r1(y)} Q540 ${r1(y + 12 + t * 22)} ${r1(540 + half)} ${r1(y)}' stroke='#B49E7C' stroke-width='${r1(2 + t * 4)}' fill='none' opacity='0.65'/>`
  }
  for (let i = 0; i < 70; i++) {
    const x = 90 + rnd() * 900, y = 520 + rnd() * 230
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(5 + rnd() * 15)}' ry='${r1(2.4 + rnd() * 4)}' fill='#BEA888' opacity='${r1(0.3 + rnd() * 0.4)}'/>`
  }
  // 两侧旧楼：墙面/窗/空调/招牌/雨棚
  const building = (x: number, w: number, top: number, col: string, dark: string, flip: boolean) => {
    let g = `<rect x='${x}' y='${top}' width='${w}' height='${760 - top}' fill='${col}'/>`
    g += `<rect x='${x}' y='${top}' width='${w}' height='16' fill='${dark}'/>`
    for (let wy = top + 52; wy < 560; wy += 104) {
      for (let wx = x + 26; wx < x + w - 60; wx += 92) {
        g += `<rect x='${wx}' y='${wy}' width='58' height='76' fill='#4A4238'/>`
        g += `<rect x='${wx + 5}' y='${wy + 5}' width='48' height='66' fill='${rnd() > 0.4 ? '#9AB4B8' : '#E8C88A'}' opacity='0.9'/>`
        g += `<path d='M${wx + 29} ${wy + 5} L${wx + 29} ${wy + 71} M${wx + 5} ${wy + 38} L${wx + 53} ${wy + 38}' stroke='#4A4238' stroke-width='4'/>`
        if (rnd() > 0.55) g += `<rect x='${wx + 8}' y='${wy + 82}' width='44' height='30' rx='4' fill='#CFC8BA' stroke='#9A9182' stroke-width='2.4'/><circle cx='${wx + 30}' cy='${wy + 97}' r='10' fill='none' stroke='#9A9182' stroke-width='2.4'/>`
        if (rnd() > 0.6) { // 窗台花盆
          g += `<rect x='${wx + 6}' y='${wy + 74}' width='46' height='15' fill='#A85638'/>`
          for (let i = 0; i < 5; i++) g += `<circle cx='${r1(wx + 13 + i * 9)}' cy='${r1(wy + 68 - rnd() * 8)}' r='${r1(6 + rnd() * 5)}' fill='${i % 2 ? '#5E7F42' : '#C96A7A'}'/>`
        }
      }
    }
    // 一层店面：门洞 + 雨棚条纹 + 竖招牌
    const shopY = 576
    g += `<rect x='${x + 18}' y='${shopY}' width='${w - 36}' height='184' fill='${dark}'/>`
    g += `<rect x='${x + 34}' y='${shopY + 44}' width='${w - 120}' height='140' fill='#E8C88A' opacity='0.92'/>`
    for (let i = 0; i < 5; i++) g += `<rect x='${x + 52 + i * 34}' y='${shopY + 96}' width='22' height='${56 + rnd() * 30}' fill='#8A5A3C' opacity='0.8'/>`
    const awnX = flip ? x + w - 30 : x + 6
    for (let i = 0; i < 7; i++) {
      const ax = flip ? awnX - i * ((w - 12) / 7) : awnX + i * ((w - 12) / 7)
      g += `<path d='M${r1(ax)} ${shopY + 6} L${r1(ax + (flip ? -1 : 1) * ((w - 12) / 7))} ${shopY + 6} L${r1(ax + (flip ? -1 : 1) * ((w - 12) / 7) + (flip ? 12 : -12))} ${shopY + 52} L${r1(ax + (flip ? 12 : -12))} ${shopY + 52} Z' fill='${i % 2 ? '#EFE6D2' : '#C8552F'}'/>`
    }
    const signX = flip ? x + 22 : x + w - 66
    g += `<rect x='${signX}' y='${top + 90}' width='44' height='196' rx='6' fill='#2A2620'/>`
    for (let i = 0; i < 4; i++) g += `<rect x='${signX + 11}' y='${top + 112 + i * 44}' width='22' height='26' fill='#EFE6D2' opacity='${r1(0.75 + rnd() * 0.25)}'/>`
    return g
  }
  s += building(-30, 400, 60, '#C8A888', '#8A6B4A', false)
  s += building(710, 400, 84, '#B4BFA4', '#6E7F5E', true)
  // 梧桐树（两侧，树冠入画）
  const planeTree = (x: number, groundY: number, h: number) => {
    let g = `<path d='M${r1(x - 13)} ${groundY} Q${r1(x - 8)} ${r1(groundY - h * 0.55)} ${r1(x - 20)} ${r1(groundY - h)} L${r1(x + 6)} ${r1(groundY - h)} Q${r1(x + 12)} ${r1(groundY - h * 0.5)} ${r1(x + 15)} ${groundY} Z' fill='#6E5B47'/>`
    for (let i = 0; i < 5; i++) g += `<ellipse cx='${r1(x - 6 + (rnd() - 0.5) * 16)}' cy='${r1(groundY - h * (0.2 + i * 0.16))}' rx='${r1(8 + rnd() * 9)}' ry='${r1(16 + rnd() * 20)}' fill='#8A7A62' opacity='0.8'/>`
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd())
      const cx = x + Math.cos(a) * rr * h * 0.4, cy = groundY - h - Math.abs(Math.sin(a)) * rr * h * 0.34 + rnd() * 30
      g += `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(26 + rnd() * 44)}' fill='${['#5E7F42', '#6E9250', '#4C6B34', '#87A65E'][i % 4]}' opacity='${r1(0.75 + rnd() * 0.25)}'/>`
    }
    return g
  }
  s += planeTree(392, 668, 330)
  s += planeTree(700, 640, 286)
  // 电线与晾衣
  s += `<path d='M60 150 Q540 250 1020 130' stroke='#4A4238' stroke-width='3' fill='none' opacity='0.7'/>`
  s += `<path d='M40 210 Q540 316 1040 196' stroke='#4A4238' stroke-width='2.4' fill='none' opacity='0.55'/>`
  for (const [cx, cy, col] of [[300, 196, '#C96A7A'], [368, 208, '#EFE6D2'], [716, 200, '#7A9AB4'], [782, 188, '#E8C88A']] as const) {
    s += `<path d='M${cx} ${cy} L${cx + 52} ${cy + 4} L${cx + 48} ${cy + 66} L${cx + 4} ${cy + 62} Z' fill='${col}' opacity='0.92'/>`
    s += `<path d='M${cx + 8} ${cy + 30} q18 8 38 2' stroke='#00000022' stroke-width='3' fill='none'/>`
  }
  // 路线虚线 + 三枚定位针（脚印式）
  s += `<path d='M196 724 Q360 640 470 596 Q596 546 664 512' stroke='#C8552F' stroke-width='7' fill='none' stroke-dasharray='2 26' stroke-linecap='round'/>`
  const pin = (x: number, y: number, col: string) => `<path d='M${x} ${y} C${x - 26} ${y - 34} ${x - 20} ${y - 66} ${x} ${y - 66} C${x + 20} ${y - 66} ${x + 26} ${y - 34} ${x} ${y} Z' fill='${col}'/><circle cx='${x}' cy='${y - 44}' r='11' fill='#FBF6EA'/>`
  s += pin(210, 716, '#C8552F') + pin(478, 592, '#3D6B5A') + pin(668, 508, '#C8552F')
  // 漫步者背影：帽子/背包/相机/迈步的腿/影子
  const walker = (x: number, y: number, sc: number) => {
    let g = `<ellipse cx='${r1(x)}' cy='${r1(y + 6)}' rx='${r1(74 * sc)}' ry='${r1(14 * sc)}' fill='#8A6B4A' opacity='0.35'/>`
    g += limb(x - 16 * sc, y - 150 * sc, x - 44 * sc, y - 76 * sc, x - 58 * sc, y - 6 * sc, 30 * sc, '#3D4A5A')
    g += limb(x + 18 * sc, y - 150 * sc, x + 52 * sc, y - 92 * sc, x + 66 * sc, y - 30 * sc, 30 * sc, '#46586C')
    g += `<path d='M${r1(x - 82 * sc)} ${r1(y)} L${r1(x - 40 * sc)} ${r1(y - 16 * sc)} L${r1(x - 30 * sc)} ${r1(y)} Z' fill='#EFE6D2'/><path d='M${r1(x - 82 * sc)} ${r1(y)} L${r1(x - 30 * sc)} ${r1(y)} L${r1(x - 30 * sc)} ${r1(y - 8 * sc)} L${r1(x - 76 * sc)} ${r1(y - 8 * sc)} Z' fill='#C8552F'/>`
    g += `<path d='M${r1(x + 52 * sc)} ${r1(y - 22 * sc)} L${r1(x + 96 * sc)} ${r1(y - 30 * sc)} L${r1(x + 98 * sc)} ${r1(y - 14 * sc)} L${r1(x + 56 * sc)} ${r1(y - 8 * sc)} Z' fill='#EFE6D2'/><path d='M${r1(x + 56 * sc)} ${r1(y - 14 * sc)} L${r1(x + 98 * sc)} ${r1(y - 20 * sc)} L${r1(x + 98 * sc)} ${r1(y - 12 * sc)} L${r1(x + 56 * sc)} ${r1(y - 6 * sc)} Z' fill='#C8552F'/>`
    g += `<path d='M${r1(x - 52 * sc)} ${r1(y - 282 * sc)} Q${r1(x)} ${r1(y - 302 * sc)} ${r1(x + 52 * sc)} ${r1(y - 282 * sc)} L${r1(x + 44 * sc)} ${r1(y - 146 * sc)} Q${r1(x)} ${r1(y - 132 * sc)} ${r1(x - 44 * sc)} ${r1(y - 146 * sc)} Z' fill='#E8DCC2'/>`
    g += limb(x - 50 * sc, y - 268 * sc, x - 88 * sc, y - 196 * sc, x - 76 * sc, y - 128 * sc, 26 * sc, '#D8C8A6')
    g += limb(x + 50 * sc, y - 268 * sc, x + 92 * sc, y - 210 * sc, x + 104 * sc, y - 150 * sc, 26 * sc, '#D8C8A6')
    g += `<circle cx='${r1(x - 76 * sc)}' cy='${r1(y - 122 * sc)}' r='${r1(14 * sc)}' fill='#D8A67E'/><circle cx='${r1(x + 106 * sc)}' cy='${r1(y - 144 * sc)}' r='${r1(14 * sc)}' fill='#D8A67E'/>`
    // 背包
    g += `<rect x='${r1(x - 46 * sc)}' y='${r1(y - 284 * sc)}' width='${r1(92 * sc)}' height='${r1(122 * sc)}' rx='${r1(26 * sc)}' fill='#3D6B5A'/>`
    g += `<rect x='${r1(x - 46 * sc)}' y='${r1(y - 284 * sc)}' width='${r1(92 * sc)}' height='${r1(38 * sc)}' rx='${r1(18 * sc)}' fill='#2F5747'/>`
    g += `<rect x='${r1(x - 30 * sc)}' y='${r1(y - 216 * sc)}' width='${r1(60 * sc)}' height='${r1(44 * sc)}' rx='${r1(12 * sc)}' fill='#4C8268'/>`
    g += `<path d='M${r1(x - 46 * sc)} ${r1(y - 240 * sc)} L${r1(x + 46 * sc)} ${r1(y - 240 * sc)}' stroke='#24443A' stroke-width='${r1(6 * sc)}'/>`
    g += `<circle cx='${r1(x)}' cy='${r1(y - 194 * sc)}' r='${r1(9 * sc)}' fill='#E8C88A'/>`
    // 头 + 棒球帽 + 马尾
    g += `<circle cx='${r1(x)}' cy='${r1(y - 330 * sc)}' r='${r1(40 * sc)}' fill='#D8A67E'/>`
    g += `<path d='M${r1(x - 42 * sc)} ${r1(y - 336 * sc)} Q${r1(x)} ${r1(y - 392 * sc)} ${r1(x + 42 * sc)} ${r1(y - 336 * sc)} Q${r1(x)} ${r1(y - 320 * sc)} ${r1(x - 42 * sc)} ${r1(y - 336 * sc)} Z' fill='#C8552F'/>`
    g += `<path d='M${r1(x - 30 * sc)} ${r1(y - 314 * sc)} Q${r1(x - 52 * sc)} ${r1(y - 262 * sc)} ${r1(x - 38 * sc)} ${r1(y - 226 * sc)} Q${r1(x - 16 * sc)} ${r1(y - 268 * sc)} ${r1(x - 8 * sc)} ${r1(y - 308 * sc)} Z' fill='#3A2C22'/>`
    // 相机挂在手边
    g += `<rect x='${r1(x + 78 * sc)}' y='${r1(y - 168 * sc)}' width='${r1(52 * sc)}' height='${r1(38 * sc)}' rx='${r1(8 * sc)}' fill='#2A2620'/><circle cx='${r1(x + 104 * sc)}' cy='${r1(y - 149 * sc)}' r='${r1(12 * sc)}' fill='#5A6B7A'/><circle cx='${r1(x + 104 * sc)}' cy='${r1(y - 149 * sc)}' r='${r1(6 * sc)}' fill='#2A3A46'/>`
    return g
  }
  s += walker(548, 742, 1)
  s += walker(430, 566, 0.42)
  // 自行车靠墙 + 猫
  let bike = `<g stroke='#3D4A5A' stroke-width='7' fill='none' stroke-linecap='round'>`
  bike += `<circle cx='128' cy='700' r='46'/><circle cx='272' cy='700' r='46'/>`
  bike += `<path d='M128 700 L196 612 L272 700 L178 700 L226 612 M196 612 L188 592 M226 612 L240 590'/></g>`
  bike += `<rect x='164' y='582' width='52' height='13' rx='6' fill='#8A5A3C'/><path d='M222 586 q26 -12 40 2' stroke='#3D4A5A' stroke-width='7' fill='none' stroke-linecap='round'/>`
  bike += `<rect x='238' y='606' width='58' height='42' rx='6' fill='#C8A888'/>`
  for (let i = 0; i < 4; i++) bike += `<path d='M${248 + i * 13} 606 L${248 + i * 13} 648' stroke='#A8886A' stroke-width='3.4'/>`
  s += bike
  let cat = `<ellipse cx='906' cy='726' rx='58' ry='12' fill='#8A6B4A' opacity='0.3'/>`
  cat += `<path d='M862 724 Q856 668 896 656 Q940 646 952 686 Q960 724 926 730 L884 730 Q864 730 862 724Z' fill='#4A4238'/>`
  cat += `<circle cx='884' cy='648' r='30' fill='#4A4238'/>`
  cat += `<path d='M862 630 L856 600 L882 618 Z M904 626 L916 598 L924 628 Z' fill='#4A4238'/>`
  cat += `<path d='M866 606 L862 592 L876 604 Z M910 604 L918 590 L922 606 Z' fill='#C96A7A'/>`
  cat += `<circle cx='874' cy='646' r='4.6' fill='#E8C88A'/><circle cx='896' cy='646' r='4.6' fill='#E8C88A'/>`
  cat += `<path d='M952 700 Q996 690 992 644' stroke='#4A4238' stroke-width='15' fill='none' stroke-linecap='round'/>`
  s += cat
  // 落叶
  for (let i = 0; i < 36; i++) {
    const x = 60 + rnd() * 960, y = 470 + rnd() * 280
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(6 + rnd() * 8)}' ry='${r1(3 + rnd() * 4)}' fill='${i % 3 ? '#C98A4A' : '#A8A65E'}' opacity='${r1(0.5 + rnd() * 0.45)}' transform='rotate(${r1(rnd() * 160)} ${r1(x)} ${r1(y)})'/>`
  }
  return uri(W, H, s)
}

// ── 5. hy-travel-foodie：美食街摊位实景（蒸笼/烤串/食客/灯串）──
export function foodieArt(): string {
  const W = 1080, H = 1080
  const rnd = seeded(61)
  let s = ''
  // 黄昏天 + 远楼 + 地面
  s += `<rect x='0' y='0' width='1080' height='1080' fill='#F2DFC4'/>`
  s += `<rect x='0' y='0' width='1080' height='330' fill='#EBC9A2'/>`
  s += `<circle cx='150' cy='130' r='58' fill='#E08A4A'/><circle cx='150' cy='130' r='86' fill='#E08A4A' opacity='0.2'/>`
  for (const [x, w, h] of [[560, 130, 300], [700, 100, 356], [812, 150, 272], [420, 110, 252]] as const) {
    s += `<rect x='${x}' y='${400 - h}' width='${w}' height='${h}' fill='#C8A888' opacity='0.75'/>`
    for (let wy = 400 - h + 30; wy < 372; wy += 52) for (let wx = x + 18; wx < x + w - 24; wx += 40) {
      if (rnd() > 0.35) s += `<rect x='${wx}' y='${wy}' width='20' height='28' fill='#F2D8A0' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
    }
  }
  s += `<path d='M0 1080 L0 830 Q540 780 1080 830 L1080 1080 Z' fill='#D8BE9A'/>`
  for (let i = 0; i < 60; i++) {
    const x = rnd() * 1080, y = 850 + rnd() * 220
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(8 + rnd() * 22)}' ry='${r1(3 + rnd() * 5)}' fill='#C2A67E' opacity='${r1(0.3 + rnd() * 0.4)}'/>`
  }
  // 灯串两道
  s += stringLights(-10, 196, 540, 150, 96, 9, '#FFD98A', 5)
  s += stringLights(540, 150, 1090, 206, 96, 9, '#FFD98A', 9)
  // 摊位：一座 = 棚布条纹 + 立柱 + 柜台 + 招牌板 + 灯笼
  const stall = (x: number, y: number, w: number, awnA: string, sign: string) => {
    let g = `<rect x='${x + 14}' y='${y + 120}' width='16' height='330' fill='#6E5138'/><rect x='${x + w - 30}' y='${y + 120}' width='16' height='330' fill='#6E5138'/>`
    for (let i = 0; i < 8; i++) {
      const ax = x - 16 + i * ((w + 32) / 8)
      g += `<path d='M${r1(ax)} ${y + 66} L${r1(ax + (w + 32) / 8)} ${y + 66} L${r1(ax + (w + 32) / 8 - 10)} ${y + 128} L${r1(ax - 10)} ${y + 128} Z' fill='${i % 2 ? '#FBF3E2' : awnA}'/>`
      g += `<circle cx='${r1(ax + (w + 32) / 16 - 10)}' cy='${y + 128}' r='${r1((w + 32) / 16)}' fill='${i % 2 ? '#FBF3E2' : awnA}'/>`
    }
    g += `<rect x='${x - 8}' y='${y + 44}' width='${w + 16}' height='26' rx='6' fill='#5E4430'/>`
    // 招牌板：色块字格（不写字，留给标题区）
    g += `<rect x='${x + w * 0.2}' y='${y - 34}' width='${w * 0.6}' height='72' rx='10' fill='${sign}' stroke='#5E4430' stroke-width='5'/>`
    for (let i = 0; i < 3; i++) g += `<rect x='${r1(x + w * 0.2 + 26 + i * (w * 0.6 - 52) / 2.4)}' y='${y - 16}' width='34' height='38' rx='5' fill='#FBF3E2' opacity='0.92'/>`
    // 柜台
    g += `<rect x='${x}' y='${y + 330}' width='${w}' height='130' fill='#8A6B4A'/>`
    g += `<rect x='${x - 10}' y='${y + 314}' width='${w + 20}' height='26' rx='6' fill='#6E5138'/>`
    for (let i = 0; i < 6; i++) g += `<path d='M${r1(x + 24 + i * (w - 48) / 5)} ${y + 348} L${r1(x + 24 + i * (w - 48) / 5)} ${y + 446}' stroke='#75593D' stroke-width='4' opacity='0.8'/>`
    // 灯笼
    for (const lx of [x + 44, x + w - 44]) {
      g += `<line x1='${lx}' y1='${y + 128}' x2='${lx}' y2='${y + 158}' stroke='#5E4430' stroke-width='4'/>`
      g += `<ellipse cx='${lx}' cy='${y + 196}' rx='34' ry='40' fill='#D8542E'/>`
      for (let i = -2; i <= 2; i++) g += `<path d='M${lx + i * 13} ${y + 160} Q${lx + i * 19} ${y + 196} ${lx + i * 13} ${y + 232}' stroke='#B03E20' stroke-width='2.6' fill='none'/>`
      g += `<rect x='${lx - 13}' y='${y + 150}' width='26' height='12' fill='#E8C88A'/><rect x='${lx - 13}' y='${y + 230}' width='26' height='12' fill='#E8C88A'/>`
      g += `<path d='M${lx} ${y + 242} l0 26 M${lx - 8} ${y + 242} l-4 22 M${lx + 8} ${y + 242} l4 22' stroke='#D8542E' stroke-width='3.4'/>`
    }
    return g
  }
  // 左摊：蒸笼锅贴
  s += stall(36, 400, 330, '#C8552F', '#C8552F')
  for (let i = 0; i < 3; i++) {
    const cy = 694 - i * 44
    s += `<ellipse cx='150' cy='${cy}' rx='76' ry='20' fill='#C8A06B'/><rect x='74' y='${cy - 34}' width='152' height='36' fill='#D8B27E'/>`
    for (let k = 0; k < 7; k++) s += `<path d='M${92 + k * 20} ${cy - 32} L${92 + k * 20} ${cy - 2}' stroke='#B98A54' stroke-width='3.4'/>`
    s += `<ellipse cx='150' cy='${cy - 34}' rx='76' ry='19' fill='#E4C28E'/>`
  }
  s += `<path d='M96 552 Q150 516 204 552' stroke='#A87C48' stroke-width='8' fill='none'/>`
  s += steam(150, 540, 130, '#FFFFFF', 0.75, 13)
  // 锅贴平底锅
  s += `<ellipse cx='292' cy='706' rx='62' ry='17' fill='#3A342C'/><ellipse cx='292' cy='700' rx='54' ry='14' fill='#57493A'/>`
  for (let i = 0; i < 6; i++) {
    const px = 252 + (i % 3) * 38, py = 692 + Math.floor(i / 3) * 15
    s += `<path d='M${px} ${py} q17 -16 34 0 q-17 9 -34 0Z' fill='#E8C88A'/><path d='M${px + 6} ${py - 4} q11 -8 22 0' stroke='#C98A4A' stroke-width='2.6' fill='none'/>`
  }
  s += steam(292, 676, 96, '#FFFFFF', 0.6, 17)
  // 中摊：烤串架
  s += stall(396, 356, 330, '#3D6B5A', '#2A2620')
  s += `<rect x='442' y='648' width='238' height='54' rx='8' fill='#4A3A2E'/>`
  for (let i = 0; i < 14; i++) s += `<circle cx='${r1(458 + rnd() * 206)}' cy='${r1(660 + rnd() * 28)}' r='${r1(5 + rnd() * 7)}' fill='${i % 3 ? '#2A1E14' : '#E06A2E'}' opacity='${r1(0.7 + rnd() * 0.3)}'/>`
  for (let i = 0; i < 7; i++) {
    const x = 462 + i * 34
    s += `<line x1='${x}' y1='706' x2='${x - 14}' y2='566' stroke='#C8A06B' stroke-width='4.6' stroke-linecap='round'/>`
    for (let k = 0; k < 4; k++) {
      const t = k / 4, px = x - 14 * (0.34 + t * 0.6), py = 656 - t * 82
      s += `<rect x='${r1(px - 15)}' y='${r1(py - 13)}' width='30' height='24' rx='8' fill='${['#A84E2A', '#C96A38', '#7E9A4E', '#D8A05E'][(i + k) % 4]}' transform='rotate(-8 ${r1(px)} ${r1(py)})'/>`
    }
  }
  s += steam(560, 580, 170, '#FFFFFF', 0.5, 21)
  // 右摊：糖水碗 + 水果
  s += stall(756, 400, 300, '#C98A2E', '#3D6B5A')
  for (let i = 0; i < 3; i++) {
    const bx = 822 + i * 82
    s += `<path d='M${bx - 36} 676 Q${bx - 30} 712 ${bx} 716 Q${bx + 30} 712 ${bx + 36} 676 Q${bx} 690 ${bx - 36} 676Z' fill='${['#7A9AB4', '#C96A7A', '#87A65E'][i]}'/>`
    s += `<ellipse cx='${bx}' cy='677' rx='33' ry='8' fill='#FBF3E2'/>`
    for (let k = 0; k < 5; k++) s += `<circle cx='${r1(bx - 18 + rnd() * 36)}' cy='${r1(674 + rnd() * 5)}' r='${r1(4 + rnd() * 4)}' fill='${['#D8542E', '#E8C88A', '#5E7F42'][k % 3]}'/>`
  }
  // 西瓜与菠萝
  s += `<path d='M806 640 A44 44 0 0 1 894 640 Z' fill='#3E6B3A'/><path d='M818 640 A32 32 0 0 1 882 640 Z' fill='#D8544A'/>`
  for (let i = 0; i < 7; i++) s += `<ellipse cx='${r1(832 + rnd() * 38)}' cy='${r1(622 + rnd() * 14)}' rx='3' ry='4.6' fill='#2A2620'/>`
  s += `<ellipse cx='966' cy='636' rx='30' ry='42' fill='#D8A83E'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${942 + i * 12} 602 L${954 + i * 12} 670 M${990 - i * 12} 602 L${978 - i * 12} 670' stroke='#B98A2E' stroke-width='2.6'/>`
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.34
    s += `<path d='M966 598 Q${r1(966 + Math.cos(a) * 34)} ${r1(598 + Math.sin(a) * 40)} ${r1(966 + Math.cos(a) * 52)} ${r1(598 + Math.sin(a) * 66)}' stroke='#4C7A3E' stroke-width='7' fill='none' stroke-linecap='round'/>`
  }
  // 摊主（中摊后探身）与食客
  const person = (x: number, y: number, sc: number, shirt: string, skin: string, pose: number) => {
    let g = `<ellipse cx='${r1(x)}' cy='${r1(y + 4)}' rx='${r1(56 * sc)}' ry='${r1(11 * sc)}' fill='#8A6B4A' opacity='0.32'/>`
    g += limb(x - 14 * sc, y - 128 * sc, x - 30 * sc, y - 62 * sc, x - 34 * sc, y - 4 * sc, 26 * sc, '#4A4238')
    g += limb(x + 16 * sc, y - 128 * sc, x + 34 * sc, y - 66 * sc, x + 40 * sc, y - 4 * sc, 26 * sc, '#57493A')
    g += `<path d='M${r1(x - 46 * sc)} ${r1(y - 252 * sc)} Q${r1(x)} ${r1(y - 270 * sc)} ${r1(x + 46 * sc)} ${r1(y - 252 * sc)} L${r1(x + 40 * sc)} ${r1(y - 124 * sc)} Q${r1(x)} ${r1(y - 112 * sc)} ${r1(x - 40 * sc)} ${r1(y - 124 * sc)} Z' fill='${shirt}'/>`
    if (pose === 0) { // 举串
      g += limb(x + 44 * sc, y - 238 * sc, x + 86 * sc, y - 262 * sc, x + 96 * sc, y - 316 * sc, 23 * sc, shirt)
      g += `<line x1='${r1(x + 96 * sc)}' y1='${r1(y - 306 * sc)}' x2='${r1(x + 108 * sc)}' y2='${r1(y - 392 * sc)}' stroke='#C8A06B' stroke-width='${r1(4.4 * sc)}' stroke-linecap='round'/>`
      for (let k = 0; k < 3; k++) g += `<rect x='${r1(x + (92 + k * 4) * sc)}' y='${r1(y - (384 - k * 26) * sc)}' width='${r1(26 * sc)}' height='${r1(21 * sc)}' rx='${r1(7 * sc)}' fill='${['#A84E2A', '#7E9A4E', '#C96A38'][k]}'/>`
      g += limb(x - 44 * sc, y - 238 * sc, x - 76 * sc, y - 180 * sc, x - 64 * sc, y - 124 * sc, 23 * sc, shirt)
    } else if (pose === 1) { // 端碗
      g += limb(x - 44 * sc, y - 238 * sc, x - 72 * sc, y - 186 * sc, x - 30 * sc, y - 168 * sc, 23 * sc, shirt)
      g += limb(x + 44 * sc, y - 238 * sc, x + 72 * sc, y - 186 * sc, x + 30 * sc, y - 168 * sc, 23 * sc, shirt)
      g += `<path d='M${r1(x - 40 * sc)} ${r1(y - 186 * sc)} Q${r1(x - 34 * sc)} ${r1(y - 146 * sc)} ${r1(x)} ${r1(y - 144 * sc)} Q${r1(x + 34 * sc)} ${r1(y - 146 * sc)} ${r1(x + 40 * sc)} ${r1(y - 186 * sc)} Q${r1(x)} ${r1(y - 172 * sc)} ${r1(x - 40 * sc)} ${r1(y - 186 * sc)}Z' fill='#FBF3E2' stroke='#C8B89A' stroke-width='${r1(3 * sc)}'/>`
      g += steam(x, y - 196 * sc, 62 * sc, '#FFFFFF', 0.7, 31)
    } else { // 摊主挥扇
      g += limb(x + 44 * sc, y - 238 * sc, x + 92 * sc, y - 220 * sc, x + 118 * sc, y - 268 * sc, 23 * sc, shirt)
      g += `<path d='M${r1(x + 118 * sc)} ${r1(y - 268 * sc)} L${r1(x + 168 * sc)} ${r1(y - 330 * sc)} A${r1(66 * sc)} ${r1(66 * sc)} 0 0 1 ${r1(x + 178 * sc)} ${r1(y - 238 * sc)} Z' fill='#E8D9AE' stroke='#B98A54' stroke-width='${r1(3 * sc)}'/>`
      g += limb(x - 44 * sc, y - 238 * sc, x - 80 * sc, y - 196 * sc, x - 92 * sc, y - 146 * sc, 23 * sc, shirt)
    }
    g += `<circle cx='${r1(x)}' cy='${r1(y - 300 * sc)}' r='${r1(37 * sc)}' fill='${skin}'/>`
    g += `<path d='M${r1(x - 38 * sc)} ${r1(y - 306 * sc)} Q${r1(x - 30 * sc)} ${r1(y - 352 * sc)} ${r1(x + 4 * sc)} ${r1(y - 350 * sc)} Q${r1(x + 40 * sc)} ${r1(y - 346 * sc)} ${r1(x + 38 * sc)} ${r1(y - 302 * sc)} Q${r1(x + 16 * sc)} ${r1(y - 326 * sc)} ${r1(x - 14 * sc)} ${r1(y - 322 * sc)} Q${r1(x - 32 * sc)} ${r1(y - 320 * sc)} ${r1(x - 38 * sc)} ${r1(y - 306 * sc)}Z' fill='#3A2C22'/>`
    g += `<circle cx='${r1(x - 13 * sc)}' cy='${r1(y - 298 * sc)}' r='${r1(3.6 * sc)}' fill='#2A2620'/><circle cx='${r1(x + 13 * sc)}' cy='${r1(y - 298 * sc)}' r='${r1(3.6 * sc)}' fill='#2A2620'/>`
    g += `<path d='M${r1(x - 10 * sc)} ${r1(y - 282 * sc)} Q${r1(x)} ${r1(y - 274 * sc)} ${r1(x + 10 * sc)} ${r1(y - 282 * sc)}' stroke='#8A5A44' stroke-width='${r1(3.4 * sc)}' fill='none' stroke-linecap='round'/>`
    g += `<circle cx='${r1(x - 24 * sc)}' cy='${r1(y - 286 * sc)}' r='${r1(7 * sc)}' fill='#E8A08A' opacity='0.65'/><circle cx='${r1(x + 24 * sc)}' cy='${r1(y - 286 * sc)}' r='${r1(7 * sc)}' fill='#E8A08A' opacity='0.65'/>`
    return g
  }
  s += person(486, 700, 0.72, '#FBF3E2', '#D8A67E', 2)
  // 小桌凳 + 食客（前景）
  const tableSet = (x: number, y: number) => {
    let g = `<ellipse cx='${x}' cy='${y + 66}' rx='118' ry='16' fill='#8A6B4A' opacity='0.28'/>`
    g += `<rect x='${x - 104}' y='${y}' width='208' height='20' rx='8' fill='#8A6B4A'/>`
    g += `<rect x='${x - 84}' y='${y + 20}' width='16' height='52' fill='#6E5138'/><rect x='${x + 68}' y='${y + 20}' width='16' height='52' fill='#6E5138'/>`
    for (const bx of [x - 52, x + 44]) {
      g += `<path d='M${bx - 30} ${y - 16} Q${bx - 24} ${y + 8} ${bx} ${y + 10} Q${bx + 24} ${y + 8} ${bx + 30} ${y - 16} Q${bx} ${y - 5} ${bx - 30} ${y - 16}Z' fill='#FBF3E2'/>`
      g += `<ellipse cx='${bx}' cy='${y - 15}' rx='27' ry='7' fill='#E8B27E'/>`
    }
    g += `<rect x='${x - 12}' y='${y - 44}' width='22' height='42' rx='6' fill='#3D6B5A'/><rect x='${x - 6}' y='${y - 58}' width='10' height='16' fill='#2F5747'/>`
    return g
  }
  s += person(238, 1036, 0.94, '#C8552F', '#C98F66', 0)
  s += tableSet(452, 946)
  s += person(700, 1046, 0.98, '#3D6B5A', '#E0B08A', 1)
  s += person(922, 1024, 0.8, '#E8C88A', '#D8A67E', 0)
  return uri(W, H, s)
}

// ── 6. parenting-vaccine-cal：疫苗本与宝宝（封面钩子，不做表格）──
export function vaccineArt(): string {
  const W = 1080, H = 760
  const rnd = seeded(71)
  let s = ''
  // 诊室墙面：窗/海报/身高尺/绿植
  s += `<rect x='0' y='0' width='1080' height='760' fill='#F1E9D8'/>`
  s += `<rect x='0' y='556' width='1080' height='204' fill='#E2D2B4'/>`
  s += `<path d='M0 556 L1080 556' stroke='#C8B28A' stroke-width='5'/>`
  for (let x = 40; x < 1080; x += 150) s += `<path d='M${x} 760 L${x + 90} 556' stroke='#D2BE96' stroke-width='3' opacity='0.7'/>`
  // 窗：阳光 + 窗外树
  s += `<rect x='72' y='52' width='300' height='340' rx='14' fill='#BFD8D2' stroke='#8A9A8E' stroke-width='10'/>`
  s += `<circle cx='150' cy='128' r='34' fill='#F2C86B'/>`
  for (let i = 0; i < 16; i++) s += `<circle cx='${r1(110 + rnd() * 230)}' cy='${r1(240 + rnd() * 130)}' r='${r1(26 + rnd() * 42)}' fill='${i % 2 ? '#7FA88A' : '#94BC9C'}' opacity='0.85'/>`
  s += `<path d='M222 52 L222 392 M72 222 L372 222' stroke='#8A9A8E' stroke-width='8'/>`
  s += `<path d='M96 392 L420 640 L560 640 L250 392 Z' fill='#FFF3D0' opacity='0.4'/>`
  // 海报：十字 + 圆点图（无字）
  s += `<rect x='452' y='64' width='210' height='276' rx='10' fill='#FBF6EA' stroke='#C8B28A' stroke-width='4'/>`
  s += `<rect x='524' y='104' width='66' height='22' rx='6' fill='#4F7D8C'/><rect x='546' y='82' width='22' height='66' rx='6' fill='#4F7D8C'/>`
  for (let i = 0; i < 4; i++) {
    s += `<circle cx='${492 + i * 44}' cy='196' r='15' fill='${['#D98A46', '#7FA88A', '#4F7D8C', '#C96A7A'][i]}'/>`
    s += `<path d='M${484 + i * 44} 196 l6 7 l11 -13' stroke='#FBF6EA' stroke-width='4' fill='none' stroke-linecap='round'/>`
  }
  for (let i = 0; i < 3; i++) s += `<rect x='486' y='${238 + i * 30}' width='${140 - i * 34}' height='13' rx='6' fill='#C8BFA8'/>`
  // 长颈鹿身高尺
  s += `<rect x='952' y='120' width='46' height='436' rx='20' fill='#E8B86B'/>`
  s += `<ellipse cx='976' cy='104' rx='40' ry='34' fill='#E8B86B'/>`
  s += `<path d='M952 82 l-8 -34 M996 80 l10 -32' stroke='#C98A4A' stroke-width='9' stroke-linecap='round'/>`
  s += `<circle cx='942' cy='44' r='11' fill='#C98A4A'/><circle cx='1008' cy='44' r='11' fill='#C98A4A'/>`
  s += `<ellipse cx='976' cy='120' rx='22' ry='15' fill='#F2D8A8'/><circle cx='966' cy='118' r='3.6' fill='#8A5A3C'/><circle cx='986' cy='118' r='3.6' fill='#8A5A3C'/>`
  s += `<circle cx='958' cy='96' r='5' fill='#3A2C22'/><circle cx='994' cy='96' r='5' fill='#3A2C22'/>`
  for (let i = 0; i < 9; i++) {
    const y = 176 + i * 44
    s += `<path d='M952 ${y} L${i % 2 ? 982 : 994} ${y}' stroke='#B97E3E' stroke-width='4'/>`
    s += `<ellipse cx='${r1(966 + rnd() * 22)}' cy='${r1(y + 20)}' rx='${r1(9 + rnd() * 8)}' ry='${r1(7 + rnd() * 6)}' fill='#C98A4A' opacity='0.75'/>`
  }
  // 绿植
  s += `<path d='M742 556 L758 462 L838 462 L854 556 Z' fill='#C96A4A'/><rect x='750' y='442' width='96' height='26' rx='8' fill='#A85638'/>`
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.3, len = 120 + rnd() * 90
    const ex = 798 + Math.cos(a) * len, ey = 448 + Math.sin(a) * len
    s += `<path d='M798 448 Q${r1(798 + Math.cos(a) * len * 0.5)} ${r1(448 + Math.sin(a) * len * 0.6)} ${r1(ex)} ${r1(ey)}' stroke='#4C7A4E' stroke-width='6' fill='none' stroke-linecap='round'/>`
    s += `<ellipse cx='${r1(ex)}' cy='${r1(ey)}' rx='${r1(17 + rnd() * 13)}' ry='${r1(9 + rnd() * 7)}' fill='${i % 2 ? '#5E925E' : '#6FA86E'}' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(ex)} ${r1(ey)})'/>`
  }
  // 垫子：圆角 + 波点 + 缝线
  s += `<ellipse cx='500' cy='700' rx='430' ry='52' fill='#B89A72' opacity='0.3'/>`
  s += `<rect x='110' y='560' width='790' height='168' rx='52' fill='#F6DFC8'/>`
  s += `<rect x='110' y='560' width='790' height='168' rx='52' fill='none' stroke='#D8B28A' stroke-width='5' stroke-dasharray='14 12'/>`
  for (let i = 0; i < 46; i++) s += `<circle cx='${r1(150 + rnd() * 710)}' cy='${r1(588 + rnd() * 116)}' r='${r1(4 + rnd() * 7)}' fill='${['#E8B8A0', '#A8C4B8', '#E8CFA0'][i % 3]}' opacity='0.8'/>`
  // 宝宝（仰躺蹬腿）：头/发/脸/连体衣/四肢/袜子
  let baby = ''
  baby += limb(560, 640, 640, 606, 716, 622, 44, '#F2C4A0')
  baby += limb(548, 668, 626, 664, 700, 692, 44, '#EAB894')
  baby += `<ellipse cx='736' cy='620' rx='34' ry='22' fill='#FBF6EA' transform='rotate(-14 736 620)'/><path d='M712 606 q24 12 48 4' stroke='#C96A7A' stroke-width='8' fill='none'/>`
  baby += `<ellipse cx='722' cy='696' rx='34' ry='22' fill='#FBF6EA' transform='rotate(16 722 696)'/><path d='M700 682 q24 12 46 6' stroke='#4F7D8C' stroke-width='8' fill='none'/>`
  baby += `<path d='M330 586 Q430 540 540 576 Q606 600 592 656 Q576 706 470 712 Q356 714 324 664 Q304 616 330 586Z' fill='#A8C8C0'/>`
  baby += `<path d='M330 586 Q430 540 540 576 Q560 584 574 600 Q470 566 356 600 Q332 594 330 586Z' fill='#8FB4AA'/>`
  for (let i = 0; i < 16; i++) baby += `<circle cx='${r1(356 + rnd() * 200)}' cy='${r1(588 + rnd() * 104)}' r='${r1(5 + rnd() * 7)}' fill='#FBF6EA' opacity='0.75'/>`
  baby += `<path d='M452 560 L452 700' stroke='#7FA298' stroke-width='5' stroke-dasharray='3 14' stroke-linecap='round'/>`
  for (let i = 0; i < 4; i++) baby += `<circle cx='452' cy='${584 + i * 34}' r='7' fill='#FBF6EA' stroke='#7FA298' stroke-width='3'/>`
  baby += limb(372, 596, 300, 560, 252, 588, 40, '#F2C4A0')
  baby += limb(386, 656, 322, 700, 268, 686, 40, '#EAB894')
  baby += `<circle cx='244' cy='592' r='25' fill='#F2C4A0'/><circle cx='260' cy='684' r='25' fill='#EAB894'/>`
  for (let i = 0; i < 4; i++) baby += `<path d='M${228 + i * 10} 574 q2 -12 10 -16' stroke='#D8A67E' stroke-width='5' fill='none' stroke-linecap='round'/>`
  // 头
  baby += `<circle cx='272' cy='612' r='96' fill='#F6CDA6'/>`
  baby += `<ellipse cx='196' cy='620' rx='20' ry='26' fill='#F0BE94'/><path d='M192 606 q12 12 2 28' stroke='#D8A67E' stroke-width='4.4' fill='none'/>`
  baby += `<path d='M196 556 Q210 500 282 500 Q348 502 362 552 Q322 524 278 528 Q228 532 196 556Z' fill='#4A3428'/>`
  baby += `<path d='M286 504 q6 -30 34 -36 q-2 26 -20 40' fill='#4A3428'/>`
  baby += `<path d='M232 606 q14 -12 30 0 M306 606 q14 -12 30 0' stroke='#3A2C22' stroke-width='6' fill='none' stroke-linecap='round'/>`
  baby += `<path d='M262 640 q22 20 46 2 q-6 26 -24 26 q-18 -2 -22 -28Z' fill='#A85A4A'/>`
  baby += `<ellipse cx='284' cy='658' rx='13' ry='7' fill='#E88A7A'/>`
  baby += `<circle cx='216' cy='640' r='17' fill='#F0A08A' opacity='0.75'/><circle cx='352' cy='640' r='17' fill='#F0A08A' opacity='0.75'/>`
  baby += `<path d='M282 618 q8 8 2 16' stroke='#D8A67E' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  s += baby
  // 大人的手托着疫苗本（右下前景）
  s += `<g transform='rotate(-7 856 600)'>`
  s += `<rect x='742' y='452' width='238' height='306' rx='16' fill='#3E6B5E'/>`
  s += `<rect x='742' y='452' width='30' height='306' rx='14' fill='#2F5747'/>`
  s += `<rect x='796' y='486' width='160' height='104' rx='10' fill='#FBF6EA'/>`
  s += `<rect x='856' y='502' width='40' height='15' rx='4' fill='#D8542E'/><rect x='868' y='490' width='15' height='40' rx='4' fill='#D8542E'/>`
  s += `<rect x='816' y='546' width='120' height='12' rx='6' fill='#B8C4B8'/><rect x='832' y='566' width='88' height='12' rx='6' fill='#CBD6CB'/>`
  for (let i = 0; i < 4; i++) {
    const cx = 824 + (i % 2) * 86, cy = 640 + Math.floor(i / 2) * 62
    s += `<circle cx='${cx}' cy='${cy}' r='25' fill='none' stroke='${i === 3 ? '#E8CFA0' : '#D98A46'}' stroke-width='4.4' opacity='${i === 3 ? 0.55 : 0.95}'/>`
    if (i < 3) s += `<path d='M${cx - 11} ${cy} l8 9 l15 -17' stroke='#D98A46' stroke-width='5.4' fill='none' stroke-linecap='round'/>`
  }
  s += `</g>`
  // 手指搭在书脊
  for (let i = 0; i < 4; i++) {
    s += `<path d='M${742 + i * 6} ${560 + i * 44} q-44 6 -52 34 q26 20 62 8 l14 -30 q-8 -14 -24 -12Z' fill='#E0B08A'/>`
  }
  s += `<path d='M700 736 Q760 700 830 716 L856 760 L700 760 Z' fill='#4F7D8C'/>`
  // 玩偶兔 + 奶瓶（垫边）
  let bunny = `<ellipse cx='150' cy='700' rx='42' ry='48' fill='#E4D8C8'/>`
  bunny += `<circle cx='150' cy='640' r='34' fill='#EDE2D2'/>`
  bunny += `<ellipse cx='132' cy='582' rx='13' ry='42' fill='#E4D8C8' transform='rotate(-12 132 582)'/><ellipse cx='170' cy='582' rx='13' ry='42' fill='#E4D8C8' transform='rotate(12 170 582)'/>`
  bunny += `<ellipse cx='132' cy='586' rx='6' ry='30' fill='#E8B8C0' transform='rotate(-12 132 586)'/><ellipse cx='170' cy='586' rx='6' ry='30' fill='#E8B8C0' transform='rotate(12 170 586)'/>`
  bunny += `<circle cx='138' cy='638' r='4.4' fill='#3A2C22'/><circle cx='162' cy='638' r='4.4' fill='#3A2C22'/>`
  bunny += `<path d='M146 650 q4 5 8 0' stroke='#C96A7A' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
  bunny += `<ellipse cx='150' cy='706' rx='24' ry='30' fill='#FBF6EA'/>`
  s += bunny
  s += `<g transform='rotate(18 646 716)'><rect x='622' y='664' width='48' height='92' rx='16' fill='#EAF2EE' stroke='#A8C4B8' stroke-width='4'/><rect x='622' y='700' width='48' height='56' rx='14' fill='#FBF0D8'/><path d='M634 664 q12 -30 24 0Z' fill='#E8B8A0'/><rect x='628' y='656' width='36' height='14' rx='6' fill='#4F7D8C'/></g>`
  return uri(W, H, s)
}

// ── 7. health-neck-stretch：四个人体姿态图（2×2 面板）──────────
// 每格一位上半身人物做对应动作：抬头/侧颈/转肩/收下巴，颈部高亮，
// 运动弧线箭头标方向。标签由模板 text 元素叠在面板底部。
export function neckStretchArt(): string {
  const W = 1080, H = 1360
  const rnd = seeded(83)
  let s = ''
  // 人物半身：参数控制头倾角与手臂姿势
  const figure = (cx: number, baseY: number, tilt: number, pose: number, shirt: string) => {
    let g = ''
    const skin = '#E0B08A', hair = '#3A2C22'
    // 躯干
    g += `<path d='M${cx - 128} ${baseY} Q${cx - 122} ${baseY - 196} ${cx - 62} ${baseY - 238} Q${cx} ${baseY - 262} ${cx + 62} ${baseY - 238} Q${cx + 122} ${baseY - 196} ${cx + 128} ${baseY} Z' fill='${shirt}'/>`
    g += `<path d='M${cx - 128} ${baseY} Q${cx - 122} ${baseY - 196} ${cx - 62} ${baseY - 238} L${cx - 30} ${baseY - 226} Q${cx - 76} ${baseY - 170} ${cx - 82} ${baseY} Z' fill='#000000' opacity='0.12'/>`
    g += `<path d='M${cx - 44} ${baseY - 250} Q${cx} ${baseY - 214} ${cx + 44} ${baseY - 250} Q${cx} ${baseY - 232} ${cx - 44} ${baseY - 250}Z' fill='#FBF3E2'/>`
    // 手臂（按动作）
    if (pose === 0) { // 抬头：双手叉腰
      g += limb(cx - 108, baseY - 216, cx - 168, baseY - 130, cx - 96, baseY - 66, 44, shirt)
      g += limb(cx + 108, baseY - 216, cx + 168, baseY - 130, cx + 96, baseY - 66, 44, shirt)
      g += `<circle cx='${cx - 92}' cy='${baseY - 62}' r='24' fill='${skin}'/><circle cx='${cx + 92}' cy='${baseY - 62}' r='24' fill='${skin}'/>`
    } else if (pose === 1) { // 侧颈：一手扶头、一臂下垂
      g += limb(cx + 108, baseY - 216, cx + 176, baseY - 300, cx + 96, baseY - 404, 44, shirt)
      g += `<ellipse cx='${cx + 84}' cy='${baseY - 412}' rx='30' ry='20' fill='${skin}' transform='rotate(-32 ${cx + 84} ${baseY - 412})'/>`
      g += limb(cx - 108, baseY - 216, cx - 152, baseY - 110, cx - 140, baseY - 18, 44, shirt)
      g += `<circle cx='${cx - 140}' cy='${baseY - 12}' r='23' fill='${skin}'/>`
    } else if (pose === 2) { // 转肩：双臂画圈（屈肘上举）
      g += limb(cx - 108, baseY - 216, cx - 186, baseY - 268, cx - 150, baseY - 356, 44, shirt)
      g += limb(cx + 108, baseY - 216, cx + 186, baseY - 268, cx + 150, baseY - 356, 44, shirt)
      g += `<circle cx='${cx - 148}' cy='${baseY - 364}' r='24' fill='${skin}'/><circle cx='${cx + 148}' cy='${baseY - 364}' r='24' fill='${skin}'/>`
    } else { // 收下巴：食指抵下巴
      g += limb(cx + 108, baseY - 216, cx + 164, baseY - 140, cx + 66, baseY - 330, 44, shirt)
      g += `<circle cx='${cx + 60}' cy='${baseY - 338}' r='23' fill='${skin}'/>`
      g += `<path d='M${cx + 52} ${baseY - 352} L${cx + 26} ${baseY - 386}' stroke='${skin}' stroke-width='15' stroke-linecap='round'/>`
      g += limb(cx - 108, baseY - 216, cx - 156, baseY - 116, cx - 142, baseY - 22, 44, shirt)
      g += `<circle cx='${cx - 142}' cy='${baseY - 16}' r='23' fill='${skin}'/>`
    }
    // 颈（高亮拉伸侧）+ 头（倾角）
    const neckX = cx + Math.sin(tilt) * 34
    g += `<path d='M${cx - 30} ${baseY - 252} L${r1(neckX - 26)} ${baseY - 330} L${r1(neckX + 26)} ${baseY - 330} L${cx + 30} ${baseY - 252} Q${cx} ${baseY - 236} ${cx - 30} ${baseY - 252}Z' fill='${skin}'/>`
    g += `<path d='M${r1(neckX - 26)} ${baseY - 326} L${cx - 28} ${baseY - 256}' stroke='#D8542E' stroke-width='13' stroke-linecap='round' opacity='0.85'/>`
    const hx = cx + Math.sin(tilt) * 66, hy = baseY - 404 + Math.abs(Math.sin(tilt)) * 26 + (pose === 0 ? -16 : 0)
    g += `<g transform='rotate(${r1((tilt * 180) / Math.PI)} ${r1(hx)} ${r1(hy + 60)})'>`
    g += `<circle cx='${r1(hx)}' cy='${r1(hy)}' r='76' fill='${skin}'/>`
    g += `<path d='M${r1(hx - 78)} ${r1(hy - 8)} Q${r1(hx - 74)} ${r1(hy - 84)} ${r1(hx + 2)} ${r1(hy - 86)} Q${r1(hx + 78)} ${r1(hy - 82)} ${r1(hx + 76)} ${r1(hy - 2)} Q${r1(hx + 44)} ${r1(hy - 44)} ${r1(hx - 6)} ${r1(hy - 42)} Q${r1(hx - 58)} ${r1(hy - 40)} ${r1(hx - 78)} ${r1(hy - 8)}Z' fill='${hair}'/>`
    g += `<circle cx='${r1(hx + 62)}' cy='${r1(hy - 66)}' r='24' fill='${hair}'/>`
    if (pose === 0) { // 抬头望天：眼向上
      g += `<path d='M${r1(hx - 38)} ${r1(hy + 2)} q13 -11 27 0 M${r1(hx + 12)} ${r1(hy + 2)} q13 -11 27 0' stroke='#3A2C22' stroke-width='6' fill='none' stroke-linecap='round'/>`
      g += `<circle cx='${r1(hx - 24)}' cy='${r1(hy - 6)}' r='5' fill='#3A2C22'/><circle cx='${r1(hx + 26)}' cy='${r1(hy - 6)}' r='5' fill='#3A2C22'/>`
    } else {
      g += `<path d='M${r1(hx - 38)} ${r1(hy + 6)} q13 10 27 0 M${r1(hx + 12)} ${r1(hy + 6)} q13 10 27 0' stroke='#3A2C22' stroke-width='6' fill='none' stroke-linecap='round'/>`
    }
    g += `<path d='M${r1(hx - 2)} ${r1(hy + 14)} q8 10 1 20' stroke='#C98F66' stroke-width='5' fill='none' stroke-linecap='round'/>`
    g += `<path d='M${r1(hx - 16)} ${r1(hy + 46)} Q${r1(hx)} ${r1(hy + 56)} ${r1(hx + 16)} ${r1(hy + 46)}' stroke='#A85A4A' stroke-width='6' fill='none' stroke-linecap='round'/>`
    g += `<circle cx='${r1(hx - 46)}' cy='${r1(hy + 34)}' r='14' fill='#F0A08A' opacity='0.7'/><circle cx='${r1(hx + 46)}' cy='${r1(hy + 34)}' r='14' fill='#F0A08A' opacity='0.7'/>`
    g += `</g>`
    return g
  }
  const arrowArc = (x: number, y: number, r: number, a0: number, a1: number, col: string) => {
    const p0 = [x + Math.cos(a0) * r, y + Math.sin(a0) * r], p1 = [x + Math.cos(a1) * r, y + Math.sin(a1) * r]
    const sweep = a1 > a0 ? 1 : 0
    let g = `<path d='M${r1(p0[0])} ${r1(p0[1])} A${r} ${r} 0 0 ${sweep} ${r1(p1[0])} ${r1(p1[1])}' stroke='${col}' stroke-width='9' fill='none' stroke-linecap='round' stroke-dasharray='3 20'/>`
    const ta = a1 + (sweep ? Math.PI / 2 : -Math.PI / 2)
    g += `<path d='M${r1(p1[0] + Math.cos(ta) * 30)} ${r1(p1[1] + Math.sin(ta) * 30)} L${r1(p1[0] + Math.cos(ta + 2.5) * 26)} ${r1(p1[1] + Math.sin(ta + 2.5) * 26)} L${r1(p1[0] + Math.cos(ta - 2.5) * 26)} ${r1(p1[1] + Math.sin(ta - 2.5) * 26)} Z' fill='${col}'/>`
    return g
  }
  const panels: Array<[number, number, number, number, string]> = [
    [36, 24, 0, 0, '#B4472C'], [552, 24, 0.42, 1, '#3D6B5A'],
    [36, 692, 0, 2, '#C98A2E'], [552, 692, -0.1, 3, '#4F7D8C']
  ]
  for (const [px, py, tilt, pose, shirt] of panels) {
    s += `<rect x='${px}' y='${py}' width='492' height='644' rx='30' fill='#FFF7EC'/>`
    s += `<rect x='${px}' y='${py}' width='492' height='644' rx='30' fill='none' stroke='#D8B28A' stroke-width='4'/>`
    // 面板内淡景：窗光 + 绿植影 + 地线
    s += `<circle cx='${px + 392}' cy='${py + 118}' r='72' fill='#F2D8A8' opacity='0.65'/>`
    for (let i = 0; i < 6; i++) {
      const lx = px + 52 + rnd() * 60, ly = py + 470 - i * 52
      s += `<ellipse cx='${r1(lx)}' cy='${r1(ly)}' rx='${r1(20 + rnd() * 16)}' ry='${r1(10 + rnd() * 8)}' fill='#A8BC96' opacity='0.55' transform='rotate(${-30 + rnd() * 40} ${r1(lx)} ${r1(ly)})'/>`
    }
    s += `<path d='M${px + 40} ${py + 528} L${px + 452} ${py + 528}' stroke='#D8B28A' stroke-width='4' stroke-dasharray='2 16' stroke-linecap='round'/>`
    s += figure(px + 246, py + 532, tilt, pose, shirt)
    // 动作方向箭头
    if (pose === 0) s += arrowArc(px + 246, py + 150, 128, Math.PI * 0.92, Math.PI * 1.42, '#B4472C')
    if (pose === 1) s += arrowArc(px + 246, py + 168, 140, -Math.PI * 0.52, -Math.PI * 0.06, '#3D6B5A')
    if (pose === 2) { s += arrowArc(px + 92, py + 268, 62, Math.PI * 0.7, Math.PI * 1.85, '#C98A2E'); s += arrowArc(px + 400, py + 268, 62, Math.PI * 0.3, -Math.PI * 0.85, '#C98A2E') }
    if (pose === 3) s += `<path d='M${px + 392} ${py + 150} L${px + 316} ${py + 150}' stroke='#4F7D8C' stroke-width='10' stroke-linecap='round' stroke-dasharray='3 22'/><path d='M${px + 292} ${py + 150} L${px + 330} ${py + 128} L${px + 330} ${py + 172} Z' fill='#4F7D8C'/>`
    // 编号圆（数字由模板文字叠加时对位；此处只画底圈）
    s += `<circle cx='${px + 62}' cy='${py + 62}' r='34' fill='${shirt}'/>`
  }
  return uri(W, H, s)
}

// ── 8. hy4-night-market：夜市街道实景（摊位/灯串/人群/烟火气）──
export function nightMarketArt(): string {
  const W = 1080, H = 1350
  const rnd = seeded(97)
  let s = ''
  // 夜空 + 月 + 星 + 屋顶剪影
  s += `<rect x='0' y='0' width='1080' height='1350' fill='#1A1016'/>`
  s += `<circle cx='902' cy='138' r='54' fill='#F2DCA8'/><circle cx='880' cy='122' r='48' fill='#1A1016' opacity='0.88'/>`
  for (let i = 0; i < 90; i++) s += `<circle cx='${r1(rnd() * 1080)}' cy='${r1(rnd() * 430)}' r='${r1(1.2 + rnd() * 2.4)}' fill='#FFE9C7' opacity='${r1(0.25 + rnd() * 0.65)}'/>`
  s += `<path d='M0 470 L0 350 L150 300 L300 356 L300 470 Z' fill='#24141C'/>`
  s += `<path d='M1080 470 L1080 330 L920 282 L780 348 L780 470 Z' fill='#24141C'/>`
  for (let i = 0; i < 26; i++) {
    const x = rnd() > 0.5 ? 30 + rnd() * 240 : 810 + rnd() * 240, y = 356 + rnd() * 96
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='17' height='23' fill='#FFC86B' opacity='${r1(0.4 + rnd() * 0.6)}'/>`
  }
  // 街道地面 + 暖光倒影
  s += `<path d='M0 1350 L330 700 L750 700 L1080 1350 Z' fill='#2E1B22'/>`
  for (let i = 0; i < 44; i++) {
    const x = 120 + rnd() * 840, y = 760 + rnd() * 560
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(14 + rnd() * 46)}' ry='${r1(3.4 + rnd() * 6)}' fill='${i % 3 ? '#FFB37A' : '#FF6B4A'}' opacity='${r1(0.08 + rnd() * 0.16)}'/>`
  }
  // 两侧摊位（透视递进：近大远小）
  const stallSide = (x: number, y: number, w: number, h: number, awn: string, flip: boolean) => {
    let g = ''
    g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#33202A'/>`
    g += `<rect x='${x + w * 0.08}' y='${y + h * 0.3}' width='${w * 0.84}' height='${h * 0.42}' fill='#FFD9A0' opacity='0.94'/>`
    // 柜台上食物剪影：蒸笼/串/瓶罐
    for (let i = 0; i < 4; i++) {
      const fx = x + w * (0.16 + i * 0.2), fy = y + h * 0.68
      g += `<ellipse cx='${r1(fx)}' cy='${r1(fy)}' rx='${r1(w * 0.085)}' ry='${r1(h * 0.045)}' fill='#8A5A3C'/>`
      g += `<rect x='${r1(fx - w * 0.085)}' y='${r1(fy - h * 0.13)}' width='${r1(w * 0.17)}' height='${r1(h * 0.13)}' fill='#C8A06B'/>`
      g += `<ellipse cx='${r1(fx)}' cy='${r1(fy - h * 0.13)}' rx='${r1(w * 0.085)}' ry='${r1(h * 0.04)}' fill='#E4C28E'/>`
    }
    g += steam(x + w * 0.5, y + h * 0.42, h * 0.3, '#FFE9C7', 0.5, Math.floor(x + y))
    // 棚布
    for (let i = 0; i < 6; i++) {
      const ax = x - w * 0.06 + i * (w * 1.12 / 6)
      g += `<path d='M${r1(ax)} ${r1(y + h * 0.1)} L${r1(ax + w * 1.12 / 6)} ${r1(y + h * 0.1)} L${r1(ax + w * 1.12 / 6 + (flip ? w * 0.05 : -w * 0.05))} ${r1(y + h * 0.3)} L${r1(ax + (flip ? w * 0.05 : -w * 0.05))} ${r1(y + h * 0.3)} Z' fill='${i % 2 ? '#FFE9C7' : awn}'/>`
    }
    g += `<rect x='${x - w * 0.06}' y='${r1(y + h * 0.02)}' width='${r1(w * 1.12)}' height='${r1(h * 0.09)}' rx='6' fill='#24141C'/>`
    // 竖招牌：亮板 + 字格
    const signX = flip ? x + w * 0.86 : x - w * 0.02
    g += `<rect x='${r1(signX)}' y='${r1(y - h * 0.34)}' width='${r1(w * 0.17)}' height='${r1(h * 0.62)}' rx='9' fill='${awn}'/>`
    g += `<rect x='${r1(signX)}' y='${r1(y - h * 0.34)}' width='${r1(w * 0.17)}' height='${r1(h * 0.62)}' rx='9' fill='none' stroke='#FFD98A' stroke-width='3.4' opacity='0.85'/>`
    for (let i = 0; i < 3; i++) g += `<rect x='${r1(signX + w * 0.04)}' y='${r1(y - h * 0.24 + i * h * 0.19)}' width='${r1(w * 0.09)}' height='${r1(h * 0.12)}' rx='4' fill='#FFF3E0'/>`
    // 灯笼
    const lx = flip ? x + w * 0.14 : x + w * 0.86
    g += `<ellipse cx='${r1(lx)}' cy='${r1(y + h * 0.42)}' rx='${r1(w * 0.11)}' ry='${r1(h * 0.13)}' fill='#E8462F'/>`
    g += `<ellipse cx='${r1(lx)}' cy='${r1(y + h * 0.42)}' rx='${r1(w * 0.16)}' ry='${r1(h * 0.19)}' fill='#FF6B4A' opacity='0.22'/>`
    for (let i = -1; i <= 1; i++) g += `<path d='M${r1(lx + i * w * 0.055)} ${r1(y + h * 0.3)} Q${r1(lx + i * w * 0.085)} ${r1(y + h * 0.42)} ${r1(lx + i * w * 0.055)} ${r1(y + h * 0.54)}' stroke='#B03E20' stroke-width='2.6' fill='none'/>`
    return g
  }
  s += stallSide(318, 640, 150, 210, '#C8552F', false)
  s += stallSide(612, 640, 150, 210, '#3D6B5A', true)
  s += stallSide(150, 730, 230, 330, '#B4463A', false)
  s += stallSide(700, 730, 230, 330, '#C98A2E', true)
  s += stallSide(-60, 880, 330, 470, '#D8542E', false)
  s += stallSide(810, 880, 330, 470, '#A63B4A', true)
  // 横跨街道的灯串三道（近大远小）
  s += stringLights(330, 612, 750, 612, 58, 8, '#FFD98A', 3)
  s += stringLights(170, 690, 910, 690, 88, 11, '#FFD98A', 7)
  s += stringLights(-20, 830, 1100, 830, 120, 13, '#FFC86B', 11)
  // 远处巷口光晕
  s += `<ellipse cx='540' cy='690' rx='190' ry='120' fill='#FFB37A' opacity='0.2'/>`
  // 人群剪影（前景，头肩错落，个别举串/端碗）
  const crowdHead = (x: number, y: number, r: number, col: string, extra: number) => {
    let g = `<path d='M${r1(x - r * 1.7)} 1350 Q${r1(x - r * 1.6)} ${r1(y + r * 1.1)} ${r1(x - r * 0.7)} ${r1(y + r * 0.72)} L${r1(x + r * 0.7)} ${r1(y + r * 0.72)} Q${r1(x + r * 1.6)} ${r1(y + r * 1.1)} ${r1(x + r * 1.7)} 1350 Z' fill='${col}'/>`
    g += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='${col}'/>`
    g += `<path d='M${r1(x - r)} ${r1(y - r * 0.24)} Q${r1(x)} ${r1(y - r * 1.24)} ${r1(x + r)} ${r1(y - r * 0.24)} Q${r1(x + r * 0.4)} ${r1(y - r * 0.72)} ${r1(x - r * 0.3)} ${r1(y - r * 0.66)} Q${r1(x - r * 0.8)} ${r1(y - r * 0.6)} ${r1(x - r)} ${r1(y - r * 0.24)}Z' fill='#120A10'/>`
    if (extra === 1) { // 举烤串
      g += limb(x + r * 1.2, y + r * 1.3, x + r * 2.1, y + r * 0.4, x + r * 2.3, y - r * 0.9, r * 0.52, col)
      g += `<line x1='${r1(x + r * 2.3)}' y1='${r1(y - r * 0.8)}' x2='${r1(x + r * 2.6)}' y2='${r1(y - r * 2.6)}' stroke='#C8A06B' stroke-width='5' stroke-linecap='round'/>`
      for (let k = 0; k < 3; k++) g += `<rect x='${r1(x + r * (2.28 + k * 0.1))}' y='${r1(y - r * (2.5 - k * 0.55))}' width='${r1(r * 0.58)}' height='${r1(r * 0.46)}' rx='${r1(r * 0.16)}' fill='${['#A84E2A', '#7E9A4E', '#C96A38'][k]}'/>`
    }
    if (extra === 2) { // 丸子头
      g += `<circle cx='${r1(x)}' cy='${r1(y - r * 1.06)}' r='${r1(r * 0.42)}' fill='#120A10'/>`
    }
    if (extra === 3) { // 棒球帽
      g += `<path d='M${r1(x - r * 1.02)} ${r1(y - r * 0.34)} Q${r1(x)} ${r1(y - r * 1.3)} ${r1(x + r * 1.02)} ${r1(y - r * 0.34)} L${r1(x + r * 1.5)} ${r1(y - r * 0.2)} L${r1(x - r * 1.02)} ${r1(y - r * 0.16)} Z' fill='#7A2E22'/>`
    }
    return g
  }
  s += crowdHead(452, 1024, 44, '#3A2430', 0)
  s += crowdHead(620, 1006, 40, '#2E1E2A', 2)
  s += crowdHead(540, 1086, 54, '#241622', 1)
  s += crowdHead(330, 1130, 62, '#1E1220', 3)
  s += crowdHead(756, 1146, 66, '#1A0F1C', 0)
  s += crowdHead(128, 1216, 84, '#140A14', 2)
  s += crowdHead(958, 1226, 88, '#120A12', 1)
  s += crowdHead(540, 1268, 76, '#100810', 0)
  // 烟火气：前景烤架烟
  s += steam(196, 1080, 230, '#FFE9C7', 0.34, 41)
  s += steam(896, 1060, 250, '#FFE9C7', 0.3, 43)
  return uri(W, H, s)
}

// ── 9. hy-sport-pulse：短跑冲刺实景（运动员/跑道/看台/灯光）───
export function sportArt(): string {
  const W = 1080, H = 1350
  const rnd = seeded(107)
  let s = ''
  // 夜场看台：层叠座席 + 人群点 + 横幅
  s += `<rect x='0' y='0' width='1080' height='1350' fill='#101010'/>`
  for (let row = 0; row < 9; row++) {
    const y = 96 + row * 52
    s += `<rect x='0' y='${y}' width='1080' height='50' fill='${row % 2 ? '#1C1C22' : '#16161C'}'/>`
    for (let i = 0; i < 36; i++) {
      const x = rnd() * 1080
      s += `<circle cx='${r1(x)}' cy='${r1(y + 18 + rnd() * 18)}' r='${r1(5.4 + rnd() * 4)}' fill='${['#8A7A6E', '#A89A8A', '#6E6258', '#C4B4A2', '#7A5A4E'][Math.floor(rnd() * 5)]}' opacity='${r1(0.4 + rnd() * 0.55)}'/>`
      if (rnd() > 0.86) s += `<path d='M${r1(x)} ${r1(y + 16)} l${r1((rnd() - 0.5) * 26)} -22' stroke='#A89A8A' stroke-width='4.4' stroke-linecap='round' opacity='0.8'/>`
    }
  }
  s += `<rect x='0' y='556' width='1080' height='64' fill='#E63946'/>`
  for (let i = 0; i < 12; i++) s += `<rect x='${44 + i * 88}' y='576' width='52' height='24' rx='5' fill='#FFFFFF' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
  // 泛光灯塔 + 光束
  for (const lx of [96, 984]) {
    s += `<rect x='${lx - 7}' y='180' width='14' height='380' fill='#2E2E36'/>`
    s += `<rect x='${lx - 52}' y='104' width='104' height='76' rx='10' fill='#22222A' stroke='#3E3E4A' stroke-width='4'/>`
    for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 4; c++) {
      s += `<circle cx='${lx - 36 + c * 24}' cy='${126 + r2 * 22}' r='8.6' fill='#FFF3D0'/>`
      s += `<circle cx='${lx - 36 + c * 24}' cy='${126 + r2 * 22}' r='15' fill='#FFF3D0' opacity='0.2'/>`
    }
  }
  s += `<path d='M110 190 L620 900 L330 980 L60 300 Z' fill='#FFF3D0' opacity='0.055'/>`
  s += `<path d='M970 190 L480 900 L760 980 L1020 300 Z' fill='#FFF3D0' opacity='0.055'/>`
  // 跑道：斜透视分道 + 白线 + 号码
  s += `<path d='M0 1350 L0 900 L1080 760 L1080 1350 Z' fill='#8C2E2E'/>`
  s += `<path d='M0 1350 L0 900 L1080 760 L1080 1350 Z' fill='#A63A30' opacity='0.55'/>`
  for (let i = 0; i < 5; i++) {
    const y0 = 920 + i * 104
    s += `<path d='M0 ${y0} L1080 ${y0 - 140}' stroke='#F4EDE2' stroke-width='${i === 0 ? 9 : 6}' opacity='${i === 0 ? 0.95 : 0.75}'/>`
  }
  for (let i = 0; i < 110; i++) {
    const x = rnd() * 1080, y = 800 + rnd() * 540
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rnd() * 2.8)}' fill='${i % 3 ? '#7A2626' : '#C4503E'}' opacity='${r1(0.35 + rnd() * 0.5)}'/>`
  }
  // 速度线（背景层）
  for (let i = 0; i < 16; i++) {
    const y = 640 + rnd() * 420, x = rnd() * 520, len = 130 + rnd() * 300
    s += `<path d='M${r1(x)} ${r1(y)} L${r1(x + len)} ${r1(y - len * 0.13)}' stroke='${i % 3 ? '#FFFFFF' : '#F4A261'}' stroke-width='${r1(3 + rnd() * 5)}' stroke-linecap='round' opacity='${r1(0.1 + rnd() * 0.26)}'/>`
  }
  // 运动员：冲刺姿态（前倾躯干/摆臂/蹬伸后腿/前摆屈膝）
  const skin = '#8A5A3C', skinHi = '#A8764E', jersey = '#E63946', shorts = '#1C1C22'
  let a = ''
  // 影子
  a += `<ellipse cx='560' cy='1152' rx='330' ry='40' fill='#000000' opacity='0.42'/>`
  // 后腿（蹬伸向后）+ 钉鞋
  a += limb(512, 856, 392, 952, 262, 1064, 62, skin)
  a += limb(392, 952, 330, 1006, 262, 1064, 46, skinHi)
  a += `<path d='M262 1064 L176 1118 L168 1148 L276 1108 Q296 1084 262 1064Z' fill='#F4A261'/>`
  a += `<path d='M176 1118 L168 1148 L276 1108 L272 1092 L190 1126Z' fill='#141414'/>`
  for (let i = 0; i < 4; i++) a += `<path d='M${196 + i * 22} ${r1(1136 - i * 8)} l-4 16' stroke='#D8D8D8' stroke-width='4.4'/>`
  // 后臂（后摆）
  a += limb(646, 668, 540, 756, 452, 724, 48, skin)
  a += `<circle cx='442' cy='722' r='27' fill='${skin}'/>`
  // 躯干（前倾，背心 + 号码布）
  a += `<path d='M486 880 Q520 716 626 614 Q676 574 724 606 Q752 640 716 700 Q640 806 576 892 Q520 916 486 880Z' fill='${jersey}'/>`
  a += `<path d='M486 880 Q520 716 626 614 Q650 594 678 592 Q600 700 548 884 Q512 902 486 880Z' fill='#C22E3E'/>`
  a += `<path d='M612 700 L700 646 L736 706 L648 764 Z' fill='#FBF6EA'/>`
  a += `<rect x='638' y='688' width='34' height='44' rx='6' fill='#141414'/><rect x='682' y='668' width='30' height='40' rx='6' fill='#141414' opacity='0.85'/>`
  a += `<path d='M700 606 Q752 640 716 700 L676 668 Q700 630 700 606Z' fill='${skin}'/>`
  // 短裤 + 前腿（屈膝前摆）
  a += `<path d='M470 856 Q540 820 606 856 L640 946 L548 978 L516 916 L452 952 L424 884 Z' fill='${shorts}'/>`
  a += `<path d='M548 978 L640 946 L646 968 L556 1000Z' fill='#F4A261'/>`
  a += limb(596, 952, 736, 946, 792, 1058, 64, skin)
  a += limb(736, 946, 774, 1000, 792, 1058, 48, skinHi)
  a += `<path d='M792 1058 L892 1052 L916 1082 L806 1106 Q778 1090 792 1058Z' fill='#F4A261'/>`
  a += `<path d='M806 1106 L916 1082 L920 1098 L812 1122Z' fill='#141414'/>`
  for (let i = 0; i < 4; i++) a += `<path d='M${832 + i * 24} ${r1(1112 - i * 6)} l-2 16' stroke='#D8D8D8' stroke-width='4.4'/>`
  // 前臂（前摆屈肘，拳到脸侧）
  a += limb(706, 640, 806, 724, 762, 596, 50, skin)
  a += limb(806, 724, 792, 656, 762, 596, 42, skinHi)
  a += `<circle cx='758' cy='584' r='29' fill='${skin}'/>`
  // 肌肉线条
  a += `<path d='M640 900 Q700 906 748 938' stroke='#6E452A' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.7'/>`
  a += `<path d='M470 920 Q396 990 320 1046' stroke='#6E452A' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.65'/>`
  a += `<path d='M716 664 Q762 706 786 742' stroke='#6E452A' stroke-width='5.4' fill='none' stroke-linecap='round' opacity='0.65'/>`
  // 头：短发/耳/咬牙表情/汗珠
  a += `<circle cx='756' cy='540' r='66' fill='${skin}'/>`
  a += `<path d='M692 528 Q690 462 756 458 Q822 462 820 522 Q796 488 754 488 Q714 490 692 528Z' fill='#14100C'/>`
  a += `<circle cx='712' cy='546' r='15' fill='${skinHi}'/><path d='M706 538 q10 8 2 18' stroke='#6E452A' stroke-width='4' fill='none'/>`
  a += `<path d='M756 532 q16 -8 32 0' stroke='#14100C' stroke-width='8' fill='none' stroke-linecap='round'/>`
  a += `<circle cx='772' cy='546' r='6' fill='#14100C'/>`
  a += `<path d='M798 552 q14 12 6 26' stroke='#6E452A' stroke-width='5.4' fill='none' stroke-linecap='round'/>`
  a += `<rect x='756' y='592' width='46' height='17' rx='8' fill='#FBF6EA'/>`
  for (let i = 0; i < 4; i++) a += `<path d='M${766 + i * 11} 592 L${766 + i * 11} 609' stroke='#C8B89A' stroke-width='2.6'/>`
  for (let i = 0; i < 7; i++) {
    const x = 660 + rnd() * 190, y = 452 + rnd() * 130
    a += `<path d='M${r1(x)} ${r1(y)} q7 14 0 22 q-7 -8 0 -22Z' fill='#BFE0EE' opacity='${r1(0.55 + rnd() * 0.4)}'/>`
  }
  s += a
  // 起跑器（身后）+ 扬尘
  s += `<path d='M120 1150 L330 1122 L338 1150 L128 1178Z' fill='#3E3E4A'/>`
  s += `<path d='M168 1144 L214 1084 L252 1096 L216 1152Z' fill='#E63946'/><path d='M258 1134 L300 1080 L336 1090 L306 1144Z' fill='#E63946'/>`
  for (let i = 0; i < 30; i++) {
    const x = 180 + rnd() * 300, y = 1080 + rnd() * 110
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(4 + rnd() * 13)}' fill='#D8A888' opacity='${r1(0.14 + rnd() * 0.3)}'/>`
  }
  // 冲线带碎片
  for (let i = 0; i < 10; i++) {
    const x = 800 + rnd() * 220, y = 560 + rnd() * 320
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(16 + rnd() * 26)}' height='9' fill='${i % 2 ? '#E63946' : '#F4A261'}' opacity='${r1(0.6 + rnd() * 0.4)}' transform='rotate(${r1(rnd() * 160)} ${r1(x)} ${r1(y)})'/>`
  }
  return uri(W, H, s)
}
