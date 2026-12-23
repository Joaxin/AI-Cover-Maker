// src/core/templates/_fx/artG.ts
// G 组模板重做（emotional / cyberpunk 共 7 张）的 SVG 插画主体。
// 每张一幅实景：池底水光、夕阳海景、双色调侧脸、窗台静物、站台胶片、
// 雨巷招牌、天桥车流。颜色写死为各模板默认 preset 色板，其余 preset 同色族。
// # 在 data URI 中统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 雨丝：斜短线合成一条 path */
function rain(x: number, y: number, w: number, h: number, n: number, seed: number, color: string, op: number, len = 46): string {
  const rnd = seeded(seed)
  let d = ''
  for (let i = 0; i < n; i++) {
    const px = x + rnd() * w, py = y + rnd() * h, l = len * (0.6 + rnd() * 0.8)
    d += `M${r1(px)} ${r1(py)}l${r1(-l * 0.22)} ${r1(l)}`
  }
  return `<path d='${d}' stroke='${color}' stroke-width='2' fill='none' opacity='${op}' stroke-linecap='round'/>`
}

/** 楼窗格：亮窗按色分组合成 path，暗窗一并 */
function windows(x: number, y: number, cols: number, rows: number, dx: number, dy: number, ww: number, hh: number, seed: number, lit: string[], dark: string, litRatio = 0.42): string {
  const rnd = seeded(seed)
  const byColor = new Map<string, string>()
  let darkD = ''
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const px = r1(x + c * dx), py = r1(y + r * dy)
    const seg = `M${px} ${py}h${ww}v${hh}h${-ww}Z`
    if (rnd() < litRatio) {
      const col = lit[Math.floor(rnd() * lit.length)]
      byColor.set(col, (byColor.get(col) ?? '') + seg)
    } else darkD += seg
  }
  let s = `<path d='${darkD}' fill='${dark}' opacity='0.85'/>`
  for (const [col, d] of byColor) s += `<path d='${d}' fill='${col}' opacity='0.92'/>`
  return s
}

/** 招牌字形：方框内横竖笔画，像霓虹汉字但不依赖字体 */
function glyph(x: number, y: number, s: number, color: string, seed: number, wdt = 7): string {
  const rnd = seeded(seed)
  let d = ''
  const rows = 1 + Math.floor(rnd() * 3)
  for (let i = 0; i < rows; i++) {
    const py = y + (s * (i + 0.7)) / (rows + 0.4)
    const inset = rnd() * s * 0.22
    d += `M${r1(x + inset)} ${r1(py)}H${r1(x + s - inset * (0.4 + rnd()))}`
  }
  const cols = 1 + Math.floor(rnd() * 2)
  for (let i = 0; i < cols; i++) {
    const px = x + (s * (i + 0.8)) / (cols + 0.6)
    d += `M${r1(px)} ${r1(y + s * 0.12)}V${r1(y + s * (0.7 + rnd() * 0.25))}`
  }
  const kind = rnd()
  if (kind < 0.34) d += `M${r1(x + s * 0.15)} ${r1(y + s * 0.95)}L${r1(x + s * 0.85)} ${r1(y + s * 0.55)}`
  else if (kind < 0.58) d += `M${r1(x + s * 0.24)} ${r1(y + s * 0.34)}h${r1(s * 0.52)}v${r1(s * 0.4)}h${r1(-s * 0.52)}Z`
  else if (kind < 0.8) d += `M${r1(x + s * 0.5)} ${r1(y + s * 0.08)}l${r1(-s * 0.34)} ${r1(s * 0.4)}M${r1(x + s * 0.5)} ${r1(y + s * 0.08)}l${r1(s * 0.34)} ${r1(s * 0.4)}`
  else d += `M${r1(x + s * 0.18)} ${r1(y + s * 0.16)}l${r1(s * 0.2)} ${r1(s * 0.22)}M${r1(x + s * 0.82)} ${r1(y + s * 0.16)}l${r1(-s * 0.2)} ${r1(s * 0.22)}`
  return `<path d='${d}' stroke='${color}' stroke-width='${wdt}' fill='none' stroke-linecap='round'/>`
}

/** 湿地反光竖 streak */
function reflect(x: number, y: number, w: number, h: number, n: number, seed: number, color: string, op: number): string {
  const rnd = seeded(seed)
  let d = ''
  for (let i = 0; i < n; i++) {
    const px = x + rnd() * w, py = y + rnd() * h, l = 24 + rnd() * 90
    d += `M${r1(px)} ${r1(py)}v${r1(l)}`
  }
  return `<path d='${d}' stroke='${color}' stroke-width='${r1(3 + rnd() * 3)}' fill='none' opacity='${op}' stroke-linecap='round'/>`
}

/** 飞鸟：一行小弧线 */
function birds(x: number, y: number, n: number, seed: number, color: string, op: number, spread = 90): string {
  const rnd = seeded(seed)
  let d = ''
  for (let i = 0; i < n; i++) {
    const px = x + i * spread * (0.7 + rnd() * 0.6), py = y + (rnd() - 0.5) * 70, s = 13 + rnd() * 12
    d += `M${r1(px - s)} ${r1(py)}Q${r1(px - s * 0.4)} ${r1(py - s * 0.7)} ${r1(px)} ${r1(py)}Q${r1(px + s * 0.4)} ${r1(py - s * 0.7)} ${r1(px + s)} ${r1(py)}`
  }
  return `<path d='${d}' stroke='${color}' stroke-width='3.4' fill='none' opacity='${op}' stroke-linecap='round'/>`
}

// ── 1. cm-caustic-light：泳池池底的水光折射网 ─────────────────────
// 远景瓷砖透视 + 中景 caustic 亮纹网（抖动网格的圆角胞元）+ 前景泳道线、
// 扶梯与排水口；左侧压暗留给标题。
export function causticArt(): string {
  const W = 1920, H = 1080
  const rnd = seeded(1207)
  let s = `<defs><linearGradient id='pool' x1='0' y1='0' x2='0.7' y2='1'><stop offset='0' stop-color='#0B4550'/><stop offset='0.55' stop-color='#083540'/><stop offset='1' stop-color='#052229'/></linearGradient><linearGradient id='shade' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#03161B' stop-opacity='0.78'/><stop offset='0.52' stop-color='#03161B' stop-opacity='0.34'/><stop offset='1' stop-color='#03161B' stop-opacity='0'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#pool)'/>`
  // 池底瓷砖：横线间距向下渐宽，竖线向右上消失点收拢
  let tile = ''
  let ty = 30, gap = 34
  while (ty < H) { tile += `M0 ${r1(ty)}H${W}`; ty += gap; gap *= 1.24 }
  for (let i = -6; i <= 16; i++) tile += `M${i * 190} ${H}L${1420 + i * 46} -260`
  s += `<path d='${tile}' stroke='#0E5561' stroke-width='3' fill='none' opacity='0.55'/>`
  // 斜射光束
  for (let i = 0; i < 4; i++) {
    const x = 760 + i * 330
    s += `<polygon points='${x},0 ${x + 150},0 ${x - 190},${H} ${x - 380},${H}' fill='#BFF3FF' opacity='${r1(0.05 + i * 0.016)}'/>`
  }
  // caustic 亮纹网：抖动网格胞元，右下更亮更粗
  const cols = 15, rows = 9, cw = W / cols, ch = H / rows
  const pts: number[][][] = []
  for (let r = 0; r <= rows; r++) {
    pts.push([])
    for (let c = 0; c <= cols; c++) pts[r].push([c * cw + (rnd() - 0.5) * cw * 0.72, r * ch + (rnd() - 0.5) * ch * 0.72])
  }
  const cellColors = ['#ECFEFF', '#A5F3FC', '#67E8F9', '#CFFAFE']
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const a = pts[r][c], b = pts[r][c + 1], d2 = pts[r + 1][c + 1], e = pts[r + 1][c]
    const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    const m1 = mid(a, b), m2 = mid(b, d2), m3 = mid(d2, e), m4 = mid(e, a)
    const bright = 0.16 + (c / cols) * 0.5 + (r / rows) * 0.3
    const col = cellColors[Math.floor(rnd() * cellColors.length)]
    s += `<path d='M${r1(m1[0])} ${r1(m1[1])}Q${r1(b[0])} ${r1(b[1])} ${r1(m2[0])} ${r1(m2[1])}Q${r1(d2[0])} ${r1(d2[1])} ${r1(m3[0])} ${r1(m3[1])}Q${r1(e[0])} ${r1(e[1])} ${r1(m4[0])} ${r1(m4[1])}Q${r1(a[0])} ${r1(a[1])} ${r1(m1[0])} ${r1(m1[1])}Z' fill='none' stroke='${col}' stroke-width='${r1(2 + bright * 4.4)}' opacity='${r1(Math.min(0.92, bright))}'/>`
  }
  // 第二层细纹，错位半格
  for (let i = 0; i < 70; i++) {
    const cx = 500 + rnd() * 1420, cy = rnd() * H, rad = 26 + rnd() * 64
    s += `<ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(rad)}' ry='${r1(rad * (0.42 + rnd() * 0.3))}' fill='none' stroke='#D9FBFF' stroke-width='${r1(1.6 + rnd() * 2.2)}' opacity='${r1(0.14 + rnd() * 0.4)}' transform='rotate(${r1((rnd() - 0.5) * 50)} ${r1(cx)} ${r1(cy)})'/>`
  }
  // 泳道黑线（池底标志线，斜贯右下）
  s += `<polygon points='980,1080 1920,760 1920,830 1160,1080' fill='#04202A' opacity='0.72'/>`
  s += `<polygon points='980,1080 1920,760 1920,778 1040,1080' fill='#A5F3FC' opacity='0.35'/>`
  // 右侧扶梯：双扶手 + 横档，入水处有涟漪
  s += `<path d='M1690 1080V300Q1690 210 1780 210H1860M1796 1080V360Q1796 300 1860 296' stroke='#CFE8EA' stroke-width='17' fill='none' stroke-linecap='round' opacity='0.92'/>`
  for (let i = 0; i < 5; i++) {
    const y = 430 + i * 132
    s += `<rect x='1682' y='${y}' width='122' height='20' rx='9' fill='#9FC6CC' opacity='0.95'/><rect x='1682' y='${y}' width='122' height='7' rx='3' fill='#E6F4F5' opacity='0.8'/>`
  }
  for (let i = 0; i < 4; i++) s += `<ellipse cx='1745' cy='${1010 + i * 6}' rx='${70 + i * 46}' ry='${13 + i * 7}' fill='none' stroke='#CFFAFE' stroke-width='3' opacity='${r1(0.5 - i * 0.1)}'/>`
  // 排水口
  s += `<circle cx='1470' cy='905' r='58' fill='#04222B' stroke='#7FB6BE' stroke-width='5' opacity='0.95'/>`
  let slits = ''
  for (let i = -2; i <= 2; i++) slits += `M${1470 + i * 20} ${905 - 34 + Math.abs(i) * 6}v${68 - Math.abs(i) * 12}`
  s += `<path d='${slits}' stroke='#7FB6BE' stroke-width='7' stroke-linecap='round' opacity='0.9'/>`
  // 气泡串
  for (let i = 0; i < 34; i++) {
    const bx = 900 + rnd() * 940, by = rnd() * H, br = 2.5 + rnd() * 7
    s += `<circle cx='${r1(bx)}' cy='${r1(by)}' r='${r1(br)}' fill='none' stroke='#E0FBFF' stroke-width='1.8' opacity='${r1(0.25 + rnd() * 0.45)}'/>`
  }
  s += `<rect width='${W}' height='${H}' fill='url(#shade)'/>`
  return uri(W, H, s)
}

// ── 2. emotional-sunset-healing：夕阳海景三层 ─────────────────────
// 天空云带 + 低日、岬角灯塔与帆船、海面碎金与前景礁石。
export function sunsetArt(): string {
  const W = 1000, H = 1000
  const rnd = seeded(640)
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FBD38D'/><stop offset='0.52' stop-color='#F6A15C'/><stop offset='0.8' stop-color='#E86A4A'/><stop offset='1' stop-color='#D95436'/></linearGradient><linearGradient id='sea' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#C75B39'/><stop offset='0.4' stop-color='#9C4230'/><stop offset='1' stop-color='#5E2721'/></linearGradient></defs>`
  s += `<rect width='${W}' height='648' fill='url(#sky)'/><rect y='648' width='${W}' height='352' fill='url(#sea)'/>`
  // 高空薄云
  const cloud = (x: number, y: number, w: number, col: string, op: number) =>
    `<path d='M${x} ${y}q${w * 0.16} ${-w * 0.07} ${w * 0.36} ${-w * 0.02}q${w * 0.2} ${-w * 0.08} ${w * 0.4} ${w * 0.01}q${w * 0.16} ${w * 0.05} ${w * 0.24} ${w * 0.04}l${-w} ${w * 0.035}Z' fill='${col}' opacity='${op}'/>`
  s += cloud(60, 300, 430, '#FBE3C2', 0.75) + cloud(520, 210, 400, '#FBD9AE', 0.65) + cloud(150, 420, 360, '#F2A56B', 0.7)
  // 低日 + 辉光
  s += `<circle cx='648' cy='612' r='196' fill='#FFE9B8' opacity='0.34'/><circle cx='648' cy='612' r='148' fill='#FFF3D6'/>`
  // 横切日面的云带（把圆盘切成真实落日）
  s += cloud(430, 566, 470, '#B84A39', 0.82) + cloud(500, 626, 400, '#9C3B2E', 0.88) + cloud(120, 540, 330, '#C2543A', 0.7)
  s += birds(560, 330, 6, 71, '#7C2D12', 0.65, 74)
  // 左侧岬角 + 灯塔
  s += `<path d='M0 648L0 560Q120 520 238 566Q330 602 372 648Z' fill='#5B2A1E'/>`
  s += `<path d='M0 648L0 600Q140 566 260 606Q330 628 372 648Z' fill='#47200F' opacity='0.85'/>`
  s += `<g><polygon points='150,566 166,566 162,478 154,478' fill='#FFF3E0'/><polygon points='152.5,536 164.5,536 163.4,512 153.6,512' fill='#C0392B'/><rect x='148' y='462' width='20' height='17' fill='#3D1A12'/><polygon points='146,462 170,462 158,446' fill='#3D1A12'/><circle cx='158' cy='470' r='5' fill='#FFE9B8'/><polygon points='163,468 330,428 330,492' fill='#FFE9B8' opacity='0.16'/></g>`
  // 海面波纹（暗线）
  let waves = ''
  for (let i = 0; i < 46; i++) {
    const y = 664 + rnd() * 310, x = rnd() * 940, len = 34 + rnd() * 90
    waves += `M${r1(x)} ${r1(y)}q${r1(len / 2)} ${r1(-4 - rnd() * 5)} ${r1(len)} 0`
  }
  s += `<path d='${waves}' stroke='#4A1E18' stroke-width='3' fill='none' opacity='0.4' stroke-linecap='round'/>`
  // 日下碎金光柱
  let glit = ''
  for (let i = 0; i < 120; i++) {
    const t = rnd(), y = 656 + t * 330, spread = 60 + t * 210
    const x = 648 + (rnd() - 0.5) * 2 * spread, len = 16 + rnd() * (30 + t * 66)
    glit += `M${r1(x - len / 2)} ${r1(y)}h${r1(len)}`
  }
  s += `<path d='${glit}' stroke='#FFE9B8' stroke-width='4.6' fill='none' opacity='0.85' stroke-linecap='round'/>`
  // 帆船（中景，逆光）
  s += `<g fill='#3D1A12'><path d='M398 742h128l-20 26H424Z'/><rect x='458' y='640' width='6' height='104'/><path d='M466 646L466 736L532 736Z'/><path d='M452 656L452 736L404 736Z' opacity='0.92'/></g>`
  s += `<path d='M420 786h84M438 804h52M452 820h30' stroke='#3D1A12' stroke-width='5' opacity='0.45' stroke-linecap='round'/>`
  // 前景礁石 + 草叶
  s += `<path d='M0 1000L0 912Q90 862 196 896Q300 928 336 1000Z' fill='#33150D'/><path d='M1000 1000L1000 928Q920 884 836 916Q764 944 736 1000Z' fill='#2A110A'/>`
  let grass = ''
  for (let i = 0; i < 42; i++) {
    const gx = rnd() < 0.6 ? rnd() * 300 : 760 + rnd() * 230
    const gy = 1000 - rnd() * 66, gh = 22 + rnd() * 40
    grass += `M${r1(gx)} ${r1(gy)}q${r1((rnd() - 0.5) * 22)} ${r1(-gh * 0.6)} ${r1((rnd() - 0.5) * 36)} ${r1(-gh)}`
  }
  s += `<path d='${grass}' stroke='#1F0D07' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  // 木桩与绳（右下前景）
    // 浪花沫边与礁石高光、岬角草线
  let foam = ''
  for (let i = 0; i < 38; i++) {
    const y = 700 + rnd() * 280, x = rnd() * 920, len = 22 + rnd() * 58
    foam += `M${r1(x)} ${r1(y)}q${r1(len / 2)} ${r1(-6 - rnd() * 6)} ${r1(len)} 0`
  }
  s += `<path d='${foam}' stroke='#FBD9AE' stroke-width='3' fill='none' opacity='0.5' stroke-linecap='round'/>`
  let rockHi = ''
  for (let i = 0; i < 26; i++) {
    const left = rnd() < 0.55, x = left ? rnd() * 300 : 750 + rnd() * 240, y = 920 + rnd() * 70
    rockHi += `M${r1(x)} ${r1(y)}l${r1(18 + rnd() * 42)} ${r1(-6 - rnd() * 14)}`
  }
  s += `<path d='${rockHi}' stroke='#8A5228' stroke-width='4' fill='none' opacity='0.65' stroke-linecap='round'/>`
  let headGrass = ''
  for (let i = 0; i < 30; i++) {
    const x = 10 + rnd() * 330, y = 566 + rnd() * 76
    headGrass += `M${r1(x)} ${r1(y)}q${r1((rnd() - 0.5) * 16)} -14 ${r1((rnd() - 0.5) * 26)} ${r1(-20 - rnd() * 18)}`
  }
  s += `<path d='${headGrass}' stroke='#33150D' stroke-width='3.2' fill='none' stroke-linecap='round'/>`
  s += cloud(60, 150, 380, '#FBE3C2', 0.55) + cloud(600, 96, 340, '#FBE3C2', 0.5) + cloud(300, 486, 420, '#E88A5A', 0.6)
s += `<g fill='#241009'><rect x='806' y='880' width='17' height='120' rx='5'/><rect x='916' y='896' width='15' height='104' rx='5'/></g><path d='M814 902Q870 936 924 916' stroke='#241009' stroke-width='6' fill='none'/>`
  return uri(W, H, s)
}

// ── 3. hy-10-duotone：双色调人物侧脸 ──────────────────────────────
// 拱窗暗部青 + 亮部橙轮廓光，人物是主体：发髻、闭眼、耳坠、衣领；
// 半调网点与斜射光带做冲印质感，下半留暗给标题。
export function duotoneArt(): string {
  const W = 1080, H = 1920
  const rnd = seeded(1010)
  const arch = 'M150 1180V560Q150 240 540 240Q930 240 930 560V1180Z'
  let s = `<defs><linearGradient id='archg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#14586E'/><stop offset='0.6' stop-color='#0E4E63'/><stop offset='1' stop-color='#0A3547'/></linearGradient><clipPath id='archc'><path d='${arch}'/></clipPath></defs>`
  s += `<rect width='${W}' height='${H}' fill='#08171F'/>`
  s += `<path d='${arch}' fill='url(#archg)'/>`
  // 拱窗竖棂 + 远处楼群剪影（窗外）
  let mull = ''
  for (let i = 0; i < 5; i++) mull += `M${280 + i * 130} 240V1180`
  s += `<g clip-path='url(#archc)'><path d='${mull}' stroke='#07222E' stroke-width='13' opacity='0.55'/>`
  let skyline = 'M150 1180V1010'
  let sx = 150
  while (sx < 920) { const bw = 46 + rnd() * 70, bh = 90 + rnd() * 190; skyline += `h${r1(bw)}v${r1(-bh)}h${r1(bw * 0.7)}v${r1(bh)}`; sx += bw * 1.7 }
  skyline += 'L930 1180Z'
  s += `<path d='${skyline}' fill='#06222E' opacity='0.8'/>`
  s += windows(200, 940, 12, 4, 58, 52, 15, 20, 55, ['#F0A868', '#FFD9A0'], '#0A3547', 0.5)
  // 斜射光带（亮部橙，压过人物形成双色切分）
  s += `<polygon points='560,240 930,240 930,760 700,1180 430,1180' fill='#F0A868' opacity='0.2'/>`
  s += `<polygon points='760,240 930,240 930,520 830,900 700,900' fill='#FFB057' opacity='0.18'/>`
  // 半调网点（右上渐密）
  let dots = ''
  for (let r = 0; r < 15; r++) for (let c = 0; c < 9; c++) {
    const x = 640 + c * 36, y = 300 + r * 36
    const rad = 1.6 + (c / 9) * 5.2 * (1 - r / 22)
    dots += `<circle cx='${x}' cy='${y}' r='${r1(rad)}' fill='#F0A868' opacity='0.5'/>`
  }
  s += dots + '</g>'
  s += `<path d='${arch}' fill='none' stroke='#F0A868' stroke-width='3' opacity='0.65'/>`
  // 人物侧脸（朝右）：先画橙色轮廓光错位层，再画暗部主体
  const face = 'M648 902Q690 852 712 806Q726 776 718 758Q742 744 736 726Q728 712 716 714Q752 690 748 664Q744 640 718 628Q730 566 706 512Q676 442 596 414Q500 382 428 436Q362 486 366 580Q368 668 402 740Q420 820 386 920Q340 1040 306 1180L836 1180Q806 1036 742 958Q696 904 648 902Z'
  s += `<path d='${face}' fill='#F0A868' transform='translate(17 4)'/>`
  s += `<path d='${face}' fill='#04141C'/>`
  // 发髻 + 发带
  s += `<circle cx='392' cy='486' r='92' fill='#04141C'/><circle cx='409' cy='490' r='92' fill='none' stroke='#F0A868' stroke-width='7' opacity='0.85' stroke-dasharray='150 430' stroke-dashoffset='-60'/>`
  s += `<path d='M330 540Q392 584 462 548L470 584Q396 624 322 576Z' fill='#F0A868'/>`
  // 发丝（青与橙交错的弧线）
  let hair = ''
  for (let i = 0; i < 26; i++) {
    const t = i / 25, hx = 420 + t * 270, hy = 430 + Math.sin(t * 2.4) * 46
    hair += `M${r1(hx)} ${r1(hy)}Q${r1(hx - 60 - rnd() * 60)} ${r1(hy + 150)} ${r1(hx - 40 - rnd() * 70)} ${r1(hy + 320 + rnd() * 120)}`
  }
  s += `<path d='${hair}' stroke='#14586E' stroke-width='4' fill='none' opacity='0.85' stroke-linecap='round'/>`
  let hairLit = ''
  for (let i = 0; i < 12; i++) {
    const t = i / 11, hx = 560 + t * 150, hy = 424 + Math.sin(t * 2) * 40
    hairLit += `M${r1(hx)} ${r1(hy)}Q${r1(hx - 30)} ${r1(hy + 130)} ${r1(hx - 66)} ${r1(hy + 270 + rnd() * 90)}`
  }
  s += `<path d='${hairLit}' stroke='#F0A868' stroke-width='3.4' fill='none' opacity='0.75' stroke-linecap='round'/>`
  // 面部细节：眉、闭眼、鼻唇高光、耳与耳坠
  s += `<path d='M636 588Q676 574 706 590' stroke='#F0A868' stroke-width='8' fill='none' stroke-linecap='round'/>`
  s += `<path d='M640 632Q674 646 704 630' stroke='#FFD9A0' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M646 646l-8 14M672 650l-4 15M696 644l2 14' stroke='#FFD9A0' stroke-width='4' stroke-linecap='round'/>`
  s += `<path d='M716 714Q730 724 720 738Q734 750 716 760' stroke='#FFB057' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M540 640Q574 626 584 664Q592 706 556 728Q528 744 516 716Q506 692 522 676' stroke='#2E7A94' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='548' cy='752' r='11' fill='#F0A868'/><path d='M548 763v34' stroke='#F0A868' stroke-width='5'/><path d='M548 797l17 30-17 30-17-30Z' fill='#FFB057'/>`
  // 衣领与肩部衣纹（亮部橙领口切出下颌线）
  s += `<path d='M470 1180Q520 1010 648 946Q700 1006 836 1180Z' fill='#0E4E63'/>`
  s += `<path d='M560 1180Q596 1052 664 992Q724 1064 760 1180Z' fill='#F0A868'/>`
  let folds = ''
  for (let i = 0; i < 9; i++) folds += `M${400 + i * 26} 1180Q${430 + i * 24} ${1060 - i * 6} ${500 + i * 16} 990`
  s += `<path d='${folds}' stroke='#07222E' stroke-width='5' fill='none' opacity='0.7'/>`
  // 底片划痕与边字刻度
  let scratches = ''
  for (let i = 0; i < 16; i++) { const x = 60 + rnd() * 960; scratches += `M${r1(x)} ${r1(rnd() * 500)}v${r1(300 + rnd() * 900)}` }
  s += `<path d='${scratches}' stroke='#E8F4F6' stroke-width='1.6' opacity='0.1'/>`
  let ticks = ''
  for (let i = 0; i < 24; i++) ticks += `M${70 + i * 41} 1216v${i % 4 === 0 ? 26 : 14}`
  s += `<path d='${ticks}' stroke='#F0A868' stroke-width='3' opacity='0.55'/>`
  s += `<rect y='1180' width='${W}' height='740' fill='#08171F' opacity='0.88'/>`
  s += `<path d='${ticks}' stroke='#F0A868' stroke-width='3' opacity='0.55'/>`
  return uri(W, H, s)
}

// ── 4. hy-window-light：窗框投影 + 窗台静物 ───────────────────────
// 窗外屋顶与树、窗格在墙上的斜投影、窗台上的绿植/茶杯/书/睡猫。
export function windowArt(): string {
  const W = 1080, H = 1440
  const rnd = seeded(1640)
  let s = `<defs><linearGradient id='out' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FDEBC8'/><stop offset='0.62' stop-color='#F8D9A8'/><stop offset='1' stop-color='#EFC08A'/></linearGradient><clipPath id='winc'><rect x='128' y='118' width='504' height='664'/></clipPath></defs>`
  s += `<rect width='${W}' height='${H}' fill='#FBF3E6'/>`
  // 地板（下部木板透视）
  s += `<rect y='1180' width='${W}' height='260' fill='#EAD9BE'/>`
  let boards = 'M0 1180H1080'
  for (let i = 0; i < 7; i++) boards += `M${-120 + i * 210} 1440L${300 + i * 96} 1180`
  boards += 'M0 1252H1080M0 1340H1080'
  s += `<path d='${boards}' stroke='#D8BE96' stroke-width='4' fill='none'/>`
  // 墙面斜投影：窗格光斑 + 棂条暗影（明确可见，不再是空白）
  s += `<polygon points='700,150 1060,60 1060,760 700,880' fill='#F6D9A0' opacity='0.62'/>`
  s += `<polygon points='700,150 1060,60 1060,760 700,880' fill='none' stroke='#E8C88F' stroke-width='4' opacity='0.7'/>`
  s += `<polygon points='812,122 862,110 862,822 812,846' fill='#D9B57E' opacity='0.55'/>`
  s += `<polygon points='700,486 1060,396 1060,452 700,546' fill='#D9B57E' opacity='0.5'/>`
  s += `<polygon points='120,1180 760,1180 980,1440 300,1440' fill='#F6D9A0' opacity='0.4'/>`
  // 窗外景色
  s += `<g clip-path='url(#winc)'><rect x='128' y='118' width='504' height='664' fill='url(#out)'/>`
  s += `<circle cx='520' cy='268' r='62' fill='#FFF3D6'/><circle cx='520' cy='268' r='96' fill='#FFE9B8' opacity='0.4'/>`
  s += birds(190, 220, 4, 33, '#8A6A45', 0.7, 66)
  // 屋顶层叠
  s += `<path d='M96 560L300 452L512 560L512 640L96 640Z' fill='#C98A5A'/><path d='M96 560L300 452L512 560L470 560L300 478L138 560Z' fill='#A96B45'/>`
  s += `<path d='M380 640L560 536L700 640L700 720L380 720Z' fill='#B87A4E'/><path d='M380 640L560 536L700 640L652 640L560 562L428 640Z' fill='#96603A'/>`
  s += `<rect x='430' y='470' width='34' height='74' fill='#96603A'/><rect x='424' y='458' width='46' height='14' fill='#7C4E2E'/>`
  s += windows(180, 576, 5, 1, 58, 40, 26, 34, 8, ['#FFF3D6'], '#8A5A38', 0.8)
  s += windows(470, 656, 3, 1, 58, 40, 26, 34, 9, ['#FFF3D6'], '#7C4E2E', 0.8)
  // 树冠（叶点簇）
  let leaves = ''
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.pow(rnd(), 0.6)
    const lx = 226 + Math.cos(a) * rr * 128, ly = 660 + Math.sin(a) * rr * 96
    leaves += `<ellipse cx='${r1(lx)}' cy='${r1(ly)}' rx='${r1(13 + rnd() * 15)}' ry='${r1(8 + rnd() * 9)}' fill='${['#8A9A5B', '#7A8A4E', '#9CAA6B'][i % 3]}' opacity='0.9' transform='rotate(${r1(rnd() * 160)} ${r1(lx)} ${r1(ly)})'/>`
  }
  s += `<path d='M226 782Q222 716 196 668M226 782Q238 710 276 664M226 782V700' stroke='#6B4A2F' stroke-width='13' fill='none' stroke-linecap='round'/>` + leaves
  s += '</g>'
  // 窗框与窗格
  s += `<rect x='104' y='94' width='552' height='712' fill='none' stroke='#6B4A2F' stroke-width='26'/>`
  s += `<path d='M380 94V806M104 332H656M104 568H656' stroke='#6B4A2F' stroke-width='17'/>`
  s += `<rect x='128' y='118' width='504' height='664' fill='none' stroke='#8A6544' stroke-width='4'/>`
  // 窗帘（右侧垂褶 + 束带）
  let curtain = 'M656 94'
  for (let i = 0; i < 6; i++) curtain += `q${-16 - i * 3} 150 ${-6} 300q${8} 150 ${-14} 286`
  curtain += 'L656 806Z'
  s += `<path d='${curtain}' fill='#FFF8EC' opacity='0.94'/>`
  let folds = ''
  for (let i = 0; i < 5; i++) folds += `M${646 - i * 17} 110q${-12} 300 ${-4} 660`
  s += `<path d='${folds}' stroke='#E4D2B2' stroke-width='5' fill='none'/>`
  s += `<path d='M576 560Q626 590 656 566L656 606Q620 632 570 600Z' fill='#C98A5A'/>`
  // 窗台
  s += `<rect x='72' y='806' width='640' height='34' rx='7' fill='#8A6544'/><rect x='72' y='806' width='640' height='11' rx='5' fill='#A97E55'/>`
  s += `<polygon points='72,840 712,840 668,884 116,884' fill='#EAD9BE' opacity='0.8'/>`
  // 绿植盆栽
  s += `<path d='M158 806l14-84h104l14 84Z' fill='#C46A45'/><rect x='162' y='706' width='124' height='22' rx='6' fill='#A95535'/>`
  let plant = ''
  for (let i = 0; i < 34; i++) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 2.1, len = 74 + rnd() * 108
    const ex = 224 + Math.cos(a) * len, ey = 712 + Math.sin(a) * len
    plant += `<path d='M224 712Q${r1(224 + Math.cos(a) * len * 0.5)} ${r1(712 + Math.sin(a) * len * 0.62)} ${r1(ex)} ${r1(ey)}' stroke='#6E7F45' stroke-width='4' fill='none'/><ellipse cx='${r1(ex)}' cy='${r1(ey)}' rx='${r1(17 + rnd() * 13)}' ry='${r1(8 + rnd() * 6)}' fill='${['#7A8A4E', '#8A9A5B', '#66763C'][i % 3]}' transform='rotate(${r1((a * 180) / Math.PI + 90)} ${r1(ex)} ${r1(ey)})'/>`
  }
  s += plant
  // 茶杯与热气
  s += `<path d='M352 742h92l-10 64h-72Z' fill='#FFFDF6' stroke='#C9B28C' stroke-width='4'/><path d='M444 756q40 8 30 32q-8 20-38 14' fill='none' stroke='#C9B28C' stroke-width='7'/><ellipse cx='398' cy='742' rx='46' ry='9' fill='#D9A05B'/><rect x='338' y='800' width='122' height='9' rx='4' fill='#E4D2B2'/>`
  s += `<path d='M378 716q-14-26 2-46q14-18 2-40M416 716q-14-26 2-46q14-18 2-40' stroke='#C9B28C' stroke-width='5' fill='none' opacity='0.75' stroke-linecap='round'/>`
  // 书摞
  s += `<g><rect x='478' y='776' width='118' height='30' rx='4' fill='#7A8A4E'/><rect x='486' y='748' width='104' height='28' rx='4' fill='#C46A45'/><rect x='496' y='722' width='86' height='26' rx='4' fill='#E8C88F'/><path d='M492 791h90M500 762h76M510 735h60' stroke='#FBF3E6' stroke-width='4' opacity='0.75'/></g>`
  // 睡猫（蜷在窗台右端，落在光里）
  s += `<path d='M596 806Q584 744 656 730Q736 716 756 764Q770 800 724 806Z' fill='#D98E4A'/>`
  s += `<circle cx='640' cy='756' r='40' fill='#E09A55'/><path d='M612 728l-8-30 30 16ZM664 724l14-27 16 30Z' fill='#D98E4A'/><path d='M616 722l-4-16 16 9ZM668 718l8-14 8 17Z' fill='#F2C49B'/>`
  s += `<path d='M618 758q10 8 22 2M652 758q10 8 20 1' stroke='#7C4E2E' stroke-width='4.4' fill='none' stroke-linecap='round'/><path d='M640 772q6 5 12 0' stroke='#7C4E2E' stroke-width='4' fill='none' stroke-linecap='round'/>`
  let stripes = ''
  for (let i = 0; i < 6; i++) stripes += `M${676 + i * 13} ${736 + i * 3}q4 26-2 52`
  s += `<path d='${stripes}' stroke='#B96F33' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M752 800Q700 826 636 812' stroke='#D98E4A' stroke-width='17' fill='none' stroke-linecap='round'/><path d='M700 820l4-16M664 818l2-16' stroke='#B96F33' stroke-width='6' stroke-linecap='round'/>`
  // 光尘（克制，少量）
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(720 + rnd() * 320)}' cy='${r1(140 + rnd() * 680)}' r='${r1(2 + rnd() * 3)}' fill='#FFF8EC' opacity='${r1(0.35 + rnd() * 0.4)}'/>`
  // 墙上小画框
  s += `<rect x='788' y='930' width='168' height='128' fill='#FFFDF6' stroke='#8A6544' stroke-width='9'/><circle cx='872' cy='978' r='24' fill='#F6D9A0'/><path d='M800 1046l52-44 36 28 30-22 26 38Z' fill='#8A9A5B'/>`
  return uri(W, H, s)
}

// ── 5. trend-grain-film：胶片框内的黄昏站台 ───────────────────────
// 框内真场景：远山、电线杆、站台雨棚与吊灯、进站列车（车窗里的人）、
// 提箱等车的人、信号灯与铁轨；左侧天空压暗留给片名。
export function grainFilmArt(): string {
  const W = 1800, H = 766
  const rnd = seeded(400)
  let s = `<defs><linearGradient id='dusk' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2E1D12'/><stop offset='0.55' stop-color='#96603A'/><stop offset='0.82' stop-color='#D98E4A'/><stop offset='1' stop-color='#8A5228'/></linearGradient><linearGradient id='lshade' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#140C07' stop-opacity='0.72'/><stop offset='0.55' stop-color='#140C07' stop-opacity='0.22'/><stop offset='1' stop-color='#140C07' stop-opacity='0'/></linearGradient><clipPath id='framec'><rect x='108' y='74' width='1584' height='618'/></clipPath></defs>`
  s += `<rect width='${W}' height='${H}' fill='#171310'/>`
  s += `<g clip-path='url(#framec)'><rect x='108' y='74' width='1584' height='618' fill='url(#dusk)'/>`
  s += `<circle cx='1330' cy='430' r='86' fill='#FFD9A0' opacity='0.9'/><circle cx='1330' cy='430' r='140' fill='#FFD9A0' opacity='0.22'/>`
  s += birds(1180, 190, 5, 21, '#2E1D12', 0.8, 84)
  // 远山两层
  s += `<path d='M108 500L420 356L700 470L980 380L1280 486L1692 420L1692 692L108 692Z' fill='#4A2C1A' opacity='0.85'/>`
  s += `<path d='M108 552L380 452L680 540L1020 466L1692 556L1692 692L108 692Z' fill='#38200F'/>`
  // 电线杆与电线（向右消失）
  let wires = ''
  const poles: number[][] = [[210, 300, 1], [520, 356, 0.78], [790, 398, 0.6], [1010, 428, 0.46]]
  for (const [px, py, sc] of poles) {
    s += `<path d='M${px} ${py + 260 * sc}V${py}M${px - 62 * sc} ${py + 26 * sc}H${px + 62 * sc}M${px - 46 * sc} ${py + 62 * sc}H${px + 46 * sc}' stroke='#241407' stroke-width='${r1(11 * sc)}' stroke-linecap='round'/>`
  }
  for (let i = 0; i < poles.length - 1; i++) {
    const [ax, ay, as] = poles[i], [bx, by, bs] = poles[i + 1]
    wires += `M${ax - 62 * as} ${ay + 26 * as}Q${(ax + bx) / 2} ${Math.max(ay, by) + 74} ${bx - 62 * bs} ${by + 26 * bs}`
    wires += `M${ax + 62 * as} ${ay + 26 * as}Q${(ax + bx) / 2} ${Math.max(ay, by) + 80} ${bx + 62 * bs} ${by + 26 * bs}`
  }
  s += `<path d='${wires}' stroke='#241407' stroke-width='3.4' fill='none' opacity='0.85'/>`
  // 站台雨棚（右上斜顶 + 柱 + 吊灯 + 站牌）
  s += `<polygon points='1010,300 1692,196 1692,262 1010,372' fill='#241407'/>`
  s += `<polygon points='1010,372 1692,262 1692,292 1010,402' fill='#3A2412'/>`
  let canopyLines = ''
  for (let i = 0; i < 12; i++) canopyLines += `M${1050 + i * 58} ${364 - i * 8.6}l40 ${-58}`
  s += `<path d='${canopyLines}' stroke='#171310' stroke-width='5' opacity='0.7'/>`
  for (const px of [1120, 1360, 1600]) s += `<rect x='${px}' y='${392 - (px - 1010) * 0.16}' width='17' height='${692 - (392 - (px - 1010) * 0.16)}' fill='#241407'/>`
  for (let i = 0; i < 4; i++) {
    const lx = 1150 + i * 158, ly = 386 - i * 25
    s += `<path d='M${lx} ${ly}v34' stroke='#171310' stroke-width='5'/><circle cx='${lx}' cy='${ly + 52}' r='17' fill='#FFD9A0'/><circle cx='${lx}' cy='${ly + 52}' r='42' fill='#FFD9A0' opacity='0.2'/><path d='M${lx - 26} ${ly + 40}h52l-9-16h-34Z' fill='#241407'/>`
  }
  s += `<rect x='1420' y='300' width='196' height='58' fill='#F5EFE6'/><rect x='1420' y='300' width='196' height='58' fill='none' stroke='#241407' stroke-width='6'/>${glyph(1452, 312, 34, '#38200F', 7, 5)}${glyph(1512, 312, 34, '#38200F', 12, 5)}${glyph(1572, 312, 34, '#38200F', 19, 5)}`
  // 列车（车身、亮窗与乘客剪影、车门、转向架）
  s += `<rect x='1006' y='440' width='686' height='196' rx='26' fill='#2C1B0E'/>`
  s += `<rect x='1006' y='440' width='686' height='34' rx='17' fill='#4A2C1A'/>`
  s += `<rect x='1006' y='566' width='686' height='16' fill='#E8B14C'/>`
  for (let i = 0; i < 6; i++) {
    const wx = 1046 + i * 106
    s += `<rect x='${wx}' y='492' width='76' height='62' rx='9' fill='#FFD9A0'/>`
    if (i % 2 === 0) s += `<circle cx='${wx + 38}' cy='524' r='15' fill='#38200F'/><path d='M${wx + 14} 554q24-24 48 0Z' fill='#38200F'/>`
    else if (i === 3) s += `<circle cx='${wx + 26}' cy='528' r='12' fill='#38200F'/><circle cx='${wx + 54}' cy='528' r='12' fill='#38200F'/>`
  }
  s += `<rect x='1588' y='486' width='72' height='150' rx='8' fill='#241407'/><rect x='1600' y='500' width='48' height='56' rx='7' fill='#FFD9A0' opacity='0.9'/>`
  for (const bx of [1080, 1240, 1460, 1600]) s += `<circle cx='${bx}' cy='656' r='27' fill='#140C07'/><circle cx='${bx}' cy='656' r='11' fill='#4A2C1A'/>`
  s += `<path d='M1010 636h682' stroke='#140C07' stroke-width='13'/>`
  // 蒸汽
  for (let i = 0; i < 9; i++) {
    const ex = 1030 + rnd() * 220, ey = 420 - rnd() * 90
    s += `<ellipse cx='${r1(ex)}' cy='${r1(ey)}' rx='${r1(30 + rnd() * 46)}' ry='${r1(13 + rnd() * 16)}' fill='#F5EFE6' opacity='${r1(0.1 + rnd() * 0.16)}'/>`
  }
  // 站台面与等车的人（提箱、围巾被风吹起）
  s += `<polygon points='108,692 1692,692 1692,622 700,640 108,664' fill='#241407'/>`
  s += `<path d='M108 664L700 640L1692 622' stroke='#E8B14C' stroke-width='6' opacity='0.75'/>`
  s += `<g fill='#140C07'><circle cx='872' cy='468' r='27'/><path d='M838 452h72l-8-24h-56Z'/><path d='M844 496q28-14 56 0l14 138h-84Z'/><path d='M852 634l-6 58h24l8-58ZM892 634l10 58h24l-12-58Z'/></g>`
  s += `<path d='M900 512q66-20 104 8q-52 22-104 12Z' fill='#C0392B'/>`
  s += `<rect x='928' y='596' width='86' height='96' rx='10' fill='#5E3A1C'/><rect x='928' y='596' width='86' height='96' rx='10' fill='none' stroke='#241407' stroke-width='6'/><path d='M952 596v-22h38v22M928 640h86' stroke='#241407' stroke-width='7' fill='none'/><rect x='946' y='612' width='22' height='16' fill='#E8B14C'/><rect x='978' y='652' width='20' height='15' fill='#F5EFE6'/>`
  // 信号灯与铁轨（左下前景）
  s += `<rect x='636' y='470' width='13' height='196' fill='#140C07'/><rect x='612' y='398' width='62' height='108' rx='13' fill='#140C07'/><circle cx='643' cy='430' r='17' fill='#EF4444'/><circle cx='643' cy='430' r='30' fill='#EF4444' opacity='0.22'/><circle cx='643' cy='478' r='17' fill='#3F6212'/>`
  let ties = ''
  for (let i = 0; i < 9; i++) ties += `M${140 + i * 62} ${692 - i * 4}l${64 - i * 4} ${-16}`
  s += `<path d='M108 692L760 606M108 660L700 596' stroke='#0E0805' stroke-width='9'/><path d='${ties}' stroke='#0E0805' stroke-width='8'/>`
    // 站台长椅、行李车、海报栏与地砖缝
  s += `<g fill='#140C07'><rect x='1130' y='612' width='210' height='16' rx='6'/><rect x='1130' y='566' width='210' height='13' rx='6'/><rect x='1146' y='628' width='15' height='52'/><rect x='1308' y='628' width='15' height='52'/><rect x='1146' y='579' width='13' height='40'/><rect x='1310' y='579' width='13' height='40'/></g>`
  s += `<g><rect x='1396' y='574' width='118' height='88' rx='9' fill='#5E3A1C'/><rect x='1412' y='540' width='88' height='40' rx='8' fill='#7A4526'/><path d='M1396 662h118M1420 574v-34h72v34' stroke='#241407' stroke-width='8' fill='none'/><circle cx='1424' cy='678' r='15' fill='#140C07'/><circle cx='1490' cy='678' r='15' fill='#140C07'/></g>`
  s += `<rect x='1052' y='398' width='86' height='118' fill='#F5EFE6' opacity='0.92'/><circle cx='1095' cy='438' r='21' fill='#E8B14C'/><path d='M1064 500l28-26 20 16 16-12 10 22Z' fill='#7A4526'/><rect x='1152' y='398' width='86' height='118' fill='#E8B14C' opacity='0.9'/>${glyph(1176, 420, 38, '#38200F', 31, 6)}${glyph(1176, 468, 38, '#38200F', 37, 6)}`
  let platformTiles = ''
  for (let i = 0; i < 16; i++) platformTiles += `M${720 + i * 62} 692l${18} ${-52}`
  platformTiles += 'M700 664H1692'
  s += `<path d='${platformTiles}' stroke='#140C07' stroke-width='4' opacity='0.65'/>`
  // 远处人家灯火与轨道边草
  s += windows(240, 520, 9, 2, 64, 34, 13, 16, 43, ['#FFD9A0', '#E8B14C'], '#38200F', 0.75)
  let trackGrass = ''
  for (let i = 0; i < 40; i++) {
    const x = 130 + rnd() * 620, y = 640 + rnd() * 48
    trackGrass += `M${r1(x)} ${r1(y)}q${r1((rnd() - 0.5) * 14)} -12 ${r1((rnd() - 0.5) * 24)} ${r1(-16 - rnd() * 16)}`
  }
  s += `<path d='${trackGrass}' stroke='#241407' stroke-width='3.2' fill='none' stroke-linecap='round'/>`
  s += birds(760, 150, 5, 29, '#2E1D12', 0.7, 76)
s += `<rect x='108' y='74' width='1584' height='618' fill='url(#lshade)'/></g>`
  return uri(W, H, s)
}

// ── 6. hy-neon-night：雨后巷口招牌（竖版）─────────────────────────
// 两侧楼体夹巷、竖排霓虹招牌、空调外机与电线、湿地反光、撑伞的人。
export function neonAlleyArt(): string {
  const W = 1080, H = 1920
  const rnd = seeded(2347)
  let s = `<defs><linearGradient id='night' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0A0E1A'/><stop offset='0.6' stop-color='#0D1226'/><stop offset='1' stop-color='#070912'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#night)'/>`
  // 巷口远端微光与远楼
  s += `<polygon points='430,1920 650,1920 612,760 468,760' fill='#141B33'/>`
  s += windows(486, 820, 3, 9, 36, 58, 18, 26, 41, ['#FFD9A0', '#22D3EE'], '#0A0E1A', 0.5)
  // 左楼体（透视面 + 侧面）
  s += `<polygon points='0,120 430,330 430,1400 0,1620' fill='#11162B'/>`
  s += `<polygon points='430,330 512,392 512,1330 430,1400' fill='#0B0F20'/>`
  s += windows(48, 300, 4, 9, 88, 122, 46, 64, 61, ['#FFD9A0', '#FF9EC6', '#9BE8FF'], '#070A16', 0.46)
  // 右楼体
  s += `<polygon points='1080,80 650,330 650,1400 1080,1640' fill='#10142A'/>`
  s += `<polygon points='650,330 568,392 568,1330 650,1400' fill='#0A0E1E'/>`
  s += windows(716, 300, 4, 9, 88, 122, 46, 64, 83, ['#FFD9A0', '#9BE8FF', '#FF9EC6'], '#070A16', 0.46)
  // 空调外机与排水管
  for (const [ax, ay] of [[120, 560], [250, 820], [760, 640], [900, 920], [150, 1120], [860, 1180]]) {
    s += `<rect x='${ax}' y='${ay}' width='86' height='64' rx='7' fill='#1B2140' stroke='#2A3358' stroke-width='3'/><circle cx='${ax + 43}' cy='${ay + 32}' r='21' fill='none' stroke='#39436E' stroke-width='4'/><path d='M${ax + 43} ${ay + 11}v42M${ax + 22} ${ay + 32}h42' stroke='#39436E' stroke-width='3.4'/>`
  }
  s += `<path d='M404 380V1420M676 380V1420' stroke='#232B4D' stroke-width='13'/>`
  // 横跨巷子的电线
  let wires = ''
  for (let i = 0; i < 6; i++) wires += `M${30 + i * 26} ${300 + i * 44}Q540 ${470 + i * 52} ${1050 - i * 30} ${270 + i * 40}`
  s += `<path d='${wires}' stroke='#05070F' stroke-width='5' fill='none'/>`
  // 竖排霓虹招牌：左粉右青，字形笔画发光
  const sign = (x: number, y: number, hgt: number, color: string, seed: number, n: number) => {
    let g = `<rect x='${x - 9}' y='${y - 9}' width='104' height='${hgt + 18}' rx='14' fill='none' stroke='${color}' stroke-width='13' opacity='0.28'/><rect x='${x}' y='${y}' width='86' height='${hgt}' rx='10' fill='#0A0D1C' stroke='${color}' stroke-width='5'/>`
    for (let i = 0; i < n; i++) g += glyph(x + 17, y + 26 + i * ((hgt - 52) / n), 52, color, seed + i * 7, 7)
    return g
  }
  s += sign(318, 470, 470, '#FF2D9B', 101, 4)
  s += sign(676, 540, 410, '#22D3EE', 207, 3)
  s += sign(452, 880, 250, '#FFB23A', 313, 2)
  // 横招牌与雨棚、灯笼串
  s += `<rect x='36' y='1266' width='330' height='86' rx='10' fill='#0A0D1C' stroke='#FF2D9B' stroke-width='5'/>${glyph(66, 1284, 50, '#FF9EC6', 401, 7)}${glyph(140, 1284, 50, '#FF9EC6', 408, 7)}${glyph(214, 1284, 50, '#FF9EC6', 415, 7)}${glyph(288, 1284, 50, '#22D3EE', 422, 7)}`
  s += `<polygon points='0,1408 380,1360 380,1426 0,1490' fill='#7A1748'/><path d='M0 1490l380-64' stroke='#FF2D9B' stroke-width='6' opacity='0.8'/>`
  s += `<polygon points='1080,1400 700,1352 700,1418 1080,1482' fill='#0E4A5E'/><path d='M1080 1482l-380-64' stroke='#22D3EE' stroke-width='6' opacity='0.8'/>`
  s += windows(60, 1510, 3, 1, 104, 60, 76, 96, 97, ['#FFD9A0'], '#0A0E1A', 1)
  s += windows(736, 1502, 3, 1, 104, 60, 76, 96, 103, ['#FFE9C4'], '#0A0E1A', 1)
  let lanternWire = 'M380 1080Q540 1160 700 1080'
  s += `<path d='${lanternWire}' stroke='#05070F' stroke-width='4' fill='none'/>`
  for (let i = 0; i < 5; i++) {
    const lx = 420 + i * 60, ly = 1108 + Math.sin((i / 4) * Math.PI) * 26
    s += `<ellipse cx='${lx}' cy='${r1(ly)}' rx='21' ry='27' fill='${i % 2 ? '#FFB23A' : '#FF5E7A'}'/><path d='M${lx - 21} ${r1(ly)}h42M${lx} ${r1(ly - 27)}v54' stroke='#7A2A1A' stroke-width='3' opacity='0.55'/>`
  }
  // 湿巷地面：石板缝、反光、水洼涟漪
  s += `<polygon points='0,1620 430,1400 650,1400 1080,1640 1080,1920 0,1920' fill='#0B0F20'/>`
  let slabs = ''
  for (let i = 0; i < 8; i++) slabs += `M${-80 + i * 170} 1920L${430 + i * 32} 1400`
  for (let i = 0; i < 5; i++) slabs += `M0 ${1660 + i * 62}Q540 ${1580 + i * 66} 1080 ${1680 + i * 60}`
  s += `<path d='${slabs}' stroke='#1A2142' stroke-width='4' fill='none'/>`
  s += reflect(250, 1440, 190, 380, 46, 501, '#FF2D9B', 0.5)
  s += reflect(640, 1440, 190, 380, 46, 503, '#22D3EE', 0.5)
  s += reflect(470, 1460, 140, 340, 30, 507, '#FFB23A', 0.42)
  for (let i = 0; i < 7; i++) {
    const px = 140 + rnd() * 800, py = 1660 + rnd() * 210
    for (let k = 0; k < 3; k++) s += `<ellipse cx='${r1(px)}' cy='${r1(py)}' rx='${r1(16 + k * 17)}' ry='${r1(5 + k * 5)}' fill='none' stroke='#9BE8FF' stroke-width='2.6' opacity='${r1(0.55 - k * 0.15)}'/>`
  }
  // 撑伞的人（巷心，倒影在脚下）
  s += `<ellipse cx='540' cy='1692' rx='96' ry='17' fill='#FF2D9B' opacity='0.18'/><ellipse cx='540' cy='1706' rx='64' ry='12' fill='#22D3EE' opacity='0.16'/>`
  s += `<path d='M392 1338Q540 1186 688 1338Q614 1300 540 1332Q466 1300 392 1338Z' fill='#8A1E5C'/><path d='M392 1338Q540 1186 688 1338' fill='none' stroke='#FF9EC6' stroke-width='5'/><path d='M540 1248V1470q0 34-32 30' stroke='#EAF6FF' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<g fill='#05070F'><circle cx='540' cy='1396' r='31'/><path d='M500 1428q40-18 80 0l18 150h-116Z'/><path d='M508 1578l-12 112h30l14-112ZM572 1578l16 112h30l-20-112Z'/></g>`
  s += `<path d='M496 1692h34M588 1692h34' stroke='#FF9EC6' stroke-width='7' stroke-linecap='round'/>`
  s += rain(0, 0, W, H, 150, 601, '#BFE9FF', 0.34, 52)
  return uri(W, H, s)
}

// ── 7. hy-neon-nocturne：天桥与车流（横版，与巷口招牌差异化）──────
// 背景楼群与广告牌、中景斜贯天桥（栏杆/桥墩/桥上人）、前景多车道
// 雨夜路面：车尾灯光轨、车身、车道线与湿地反光。
export function neonOverpassArt(): string {
  const W = 1920, H = 1080
  const rnd = seeded(2359)
  let s = `<defs><linearGradient id='ns' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#07060E'/><stop offset='0.62' stop-color='#0D1226'/><stop offset='1' stop-color='#0A0E1E'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#ns)'/>`
  // 背景楼群（高低错落，亮窗疏密有别）
  const towers: number[][] = [[-30, 190, 250, 470], [240, 120, 210, 540], [470, 250, 180, 410], [670, 90, 240, 570], [930, 210, 190, 450], [1140, 140, 230, 520], [1390, 260, 180, 400], [1590, 110, 220, 550], [1830, 220, 160, 440]]
  towers.forEach(([tx, ty, tw, th], i) => {
    s += `<rect x='${tx}' y='${ty}' width='${tw}' height='${th}' fill='${i % 2 ? '#0E1328' : '#10162E'}'/>`
    s += windows(tx + 22, ty + 30, Math.max(2, Math.floor((tw - 40) / 46)), Math.floor((th - 50) / 56), 46, 56, 24, 32, 700 + i * 13, ['#FFD9A0', '#9BE8FF', '#FF9EC6'], '#070A16', 0.4)
    if (i % 3 === 0) s += `<path d='M${tx + tw / 2} ${ty}v-56' stroke='#232B4D' stroke-width='6'/><circle cx='${tx + tw / 2}' cy='${ty - 62}' r='7' fill='#FF2E97'/>`
  })
  // 左楼霓虹广告牌（粉框字形 + 青色副条）
  s += `<rect x='52' y='252' width='196' height='300' rx='14' fill='#0A0D1C' stroke='#FF2E97' stroke-width='6'/><rect x='43' y='243' width='214' height='318' rx='18' fill='none' stroke='#FF2E97' stroke-width='14' opacity='0.24'/>`
  s += glyph(96, 282, 108, '#FF7BE5', 801, 11) + glyph(96, 416, 108, '#FF2E97', 809, 11)
  s += `<rect x='52' y='570' width='196' height='40' rx='8' fill='#0A0D1C' stroke='#00E5FF' stroke-width='4'/>${glyph(76, 578, 24, '#00E5FF', 817, 4)}${glyph(122, 578, 24, '#00E5FF', 823, 4)}${glyph(168, 578, 24, '#00E5FF', 829, 4)}`
  // 右楼竖招牌（青）
  s += `<rect x='1668' y='196' width='84' height='330' rx='10' fill='#0A0D1C' stroke='#00E5FF' stroke-width='5'/>`
  s += glyph(1684, 222, 52, '#00E5FF', 837, 7) + glyph(1684, 308, 52, '#00E5FF', 843, 7) + glyph(1684, 394, 52, '#FF7BE5', 849, 7)
  // 路面（透视梯形）与护栏
  s += `<polygon points='0,1080 1920,1080 1560,660 360,660' fill='#0B0F20'/>`
  s += `<polygon points='0,1080 360,660 420,660 150,1080' fill='#131A33'/><polygon points='1920,1080 1560,660 1500,660 1770,1080' fill='#131A33'/>`
  let rail = ''
  for (let i = 0; i < 9; i++) { const t = i / 8; rail += `M${r1(360 - 300 * t)} ${r1(668 + 396 * t)}v${r1(-26 - 40 * t)}M${r1(1560 + 300 * t)} ${r1(668 + 396 * t)}v${r1(-26 - 40 * t)}` }
  s += `<path d='M360 642L60 1038M1560 642L1860 1038' stroke='#39436E' stroke-width='9'/><path d='${rail}' stroke='#2A3358' stroke-width='7'/>`
  // 车道线（向消失点收拢的虚线）
  let lanes = ''
  for (const lx of [620, 860, 1100, 1340]) {
    for (let i = 0; i < 7; i++) {
      const t0 = i / 7, t1 = t0 + 0.055
      const x0 = 960 + (lx - 960) * (0.24 + t0 * 1.5), y0 = 668 + t0 * 412
      const x1 = 960 + (lx - 960) * (0.24 + t1 * 1.5), y1 = 668 + t1 * 412
      lanes += `M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}`
    }
  }
  s += `<path d='${lanes}' stroke='#EAF6FF' stroke-width='7' opacity='0.55' stroke-linecap='round'/>`
  // 车流光轨：左行红、右行白黄，沿透视弯曲
  const trail = (y: number, color: string, op: number, wdt: number, bend: number) =>
    `<path d='M-40 ${y}Q700 ${y - bend} 1180 ${y - bend * 1.7}T1960 ${y - bend * 2.6}' stroke='${color}' stroke-width='${wdt}' fill='none' opacity='${op}' stroke-linecap='round'/>`
  s += trail(1010, '#FF2E4D', 0.75, 13, 60) + trail(958, '#FF5E7A', 0.55, 9, 52) + trail(906, '#FF2E4D', 0.4, 7, 44)
  s += trail(852, '#FFF3D6', 0.7, 11, 38) + trail(806, '#FFD9A0', 0.5, 8, 32) + trail(766, '#EAF6FF', 0.38, 6, 27)
  // 车身（车尾：车顶、尾灯、牌照、反光）
  const car = (x: number, y: number, sc: number, body: string) => {
    let g = `<ellipse cx='${x}' cy='${y + 74 * sc}' rx='${118 * sc}' ry='${15 * sc}' fill='#FF2E4D' opacity='0.16'/>`
    g += `<path d='M${x - 104 * sc} ${y + 62 * sc}q0-40 ${30 * sc} ${-46 * sc}l${22 * sc} ${-34 * sc}q${8 * sc} ${-13 * sc} ${30 * sc} ${-13 * sc}h${44 * sc}q${22 * sc} 0 ${30 * sc} ${13 * sc}l${22 * sc} ${34 * sc}q${30 * sc} ${6 * sc} ${30 * sc} ${46 * sc}Z' fill='${body}'/>`
    g += `<path d='M${x - 52 * sc} ${y - 12 * sc}h${104 * sc}l${16 * sc} ${26 * sc}h${-136 * sc}Z' fill='#9BE8FF' opacity='0.5'/>`
    g += `<rect x='${x - 96 * sc}' y='${y + 26 * sc}' width='${42 * sc}' height='${13 * sc}' rx='${6 * sc}' fill='#FF2E4D'/><rect x='${x + 54 * sc}' y='${y + 26 * sc}' width='${42 * sc}' height='${13 * sc}' rx='${6 * sc}' fill='#FF2E4D'/>`
    g += `<rect x='${x - 30 * sc}' y='${y + 34 * sc}' width='${60 * sc}' height='${20 * sc}' rx='${4 * sc}' fill='#EAF6FF' opacity='0.9'/>`
    g += reflect(x - 92 * sc, y + 72 * sc, 26 * sc, 60 * sc, 7, Math.floor(x), '#FF2E4D', 0.55)
    g += reflect(x + 66 * sc, y + 72 * sc, 26 * sc, 60 * sc, 7, Math.floor(x) + 3, '#FF2E4D', 0.55)
    return g
  }
  s += car(560, 872, 1.18, '#1B2140') + car(1240, 826, 0.92, '#232B4D') + car(880, 742, 0.58, '#1B2140') + car(1520, 946, 1.3, '#141B33')
  // 天桥：斜贯桥面、栏杆、桥墩、路灯、桥上人
  s += `<polygon points='-20,600 1940,452 1940,512 -20,676' fill='#131A33'/>`
  s += `<polygon points='-20,676 1940,512 1940,544 -20,716' fill='#0A0E1E'/>`
  s += `<path d='M-20 600L1940 452' stroke='#00E5FF' stroke-width='5' opacity='0.65'/>`
  let balusters = ''
  for (let x = 10; x < 1920; x += 44) { const y = 600 - (x / 1920) * 148; balusters += `M${x} ${r1(y)}v-62` }
  s += `<path d='${balusters}' stroke='#39436E' stroke-width='6'/>`
  s += `<path d='M-20 538L1940 390M-20 570L1940 422' stroke='#4A5686' stroke-width='8'/>`
  for (const px of [330, 960, 1590]) {
    const topY = 676 - (px / 1920) * 164
    s += `<polygon points='${px - 34},${r1(topY)} ${px + 34},${r1(topY)} ${px + 52},900 ${px - 52},900' fill='#0E1328'/><rect x='${px - 64}' y='884' width='128' height='26' fill='#131A33'/>`
  }
  for (let i = 0; i < 4; i++) {
    const lx = 260 + i * 470, ly = 600 - (lx / 1920) * 148
    s += `<path d='M${lx} ${r1(ly)}v-118q0-20 24-20h44' stroke='#232B4D' stroke-width='9' fill='none'/><circle cx='${lx + 76}' cy='${r1(ly - 132)}' r='13' fill='#FFD9A0'/><circle cx='${lx + 76}' cy='${r1(ly - 132)}' r='40' fill='#FFD9A0' opacity='0.18'/>`
  }
  // 桥上两个人：一人撑伞，一人扶栏看车流
  const deckY = (x: number) => 600 - (x / 1920) * 148
  s += `<path d='M${1010} ${r1(deckY(1080) - 148)}Q1080 ${r1(deckY(1080) - 228)} 1150 ${r1(deckY(1080) - 148)}Q1114 ${r1(deckY(1080) - 168)} 1080 ${r1(deckY(1080) - 152)}Q1046 ${r1(deckY(1080) - 168)} 1010 ${r1(deckY(1080) - 148)}Z' fill='#8A1E5C'/><path d='M1080 ${r1(deckY(1080) - 196)}V${r1(deckY(1080) - 40)}' stroke='#EAF6FF' stroke-width='6'/>`
  s += `<g fill='#05070F'><circle cx='1080' cy='${r1(deckY(1080) - 118)}' r='21'/><path d='M1052 ${r1(deckY(1080) - 96)}q28-12 56 0l12 96h-80Z'/></g>`
  s += `<g fill='#05070F'><circle cx='1330' cy='${r1(deckY(1330) - 126)}' r='20'/><path d='M1304 ${r1(deckY(1330) - 104)}q26-12 52 0l10 104h-72Z'/><path d='M1352 ${r1(deckY(1330) - 88)}l52 26' stroke='#05070F' stroke-width='15' stroke-linecap='round'/></g>`
  // 前景信号灯杆（左）
  s += `<rect x='118' y='560' width='15' height='520' fill='#0A0E1E'/><rect x='88' y='428' width='76' height='152' rx='16' fill='#0A0E1E' stroke='#232B4D' stroke-width='4'/><circle cx='126' cy='466' r='20' fill='#3A1020'/><circle cx='126' cy='514' r='20' fill='#FFB23A'/><circle cx='126' cy='514' r='36' fill='#FFB23A' opacity='0.2'/><circle cx='126' cy='562' r='20' fill='#123A24'/>`
  s += reflect(300, 760, 1300, 260, 60, 901, '#9BE8FF', 0.28)
  s += rain(0, 0, W, H, 130, 907, '#BFE9FF', 0.3, 46)
  void rnd
  return uri(W, H, s)
}
