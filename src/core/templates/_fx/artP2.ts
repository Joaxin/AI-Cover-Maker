// src/core/templates/_fx/artP2.ts
// 第 2 组打磨（magazine/simple/knowledge/emotional）：弱 4 张重绘 + B 级补主体。
// 每幅手写 SVG 场景走 image data URI 通道；颜色取各模板默认 preset，
// 其余 preset 已收敛同色族。# 在 data URI 中统一编码为 %23，SVG 内不排字。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 针叶树剪影：分层锯齿冠 + 树干 */
function pine(x: number, groundY: number, h: number, color: string, op = 1): string {
  const w = h * 0.44
  let d = `M${r1(x)} ${r1(groundY - h)}`
  const tiers = 7
  for (let i = 0; i < tiers; i++) {
    const ty = groundY - h + (h * 0.84 * (i + 1)) / tiers
    const tw = (w / 2) * (0.22 + (0.78 * (i + 1)) / tiers)
    d += ` L${r1(x + tw)} ${r1(ty)} L${r1(x + tw * 0.4)} ${r1(ty - h * 0.04)}`
  }
  d += ` L${r1(x + h * 0.04)} ${r1(groundY)} L${r1(x - h * 0.04)} ${r1(groundY)}`
  for (let i = tiers - 1; i >= 0; i--) {
    const ty = groundY - h + (h * 0.84 * (i + 1)) / tiers
    const tw = (w / 2) * (0.22 + (0.78 * (i + 1)) / tiers)
    d += ` L${r1(x - tw * 0.4)} ${r1(ty - h * 0.04)} L${r1(x - tw)} ${r1(ty)}`
  }
  return `<path d='${d} Z' fill='${color}' opacity='${op}'/>`
}

/** 松针簇：枝端放射短针 */
function needleFan(cx: number, cy: number, r: number, color: string, seed: number, n = 30): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 - 0.95 + (1.9 * i) / (n - 1) + (rnd() - 0.5) * 0.16
    const len = r * (0.7 + rnd() * 0.45)
    const x2 = cx + Math.cos(a) * len, y2 = cy + Math.sin(a) * len + len * 0.18
    s += `<path d='M${r1(cx)} ${r1(cy)} Q${r1(cx + Math.cos(a) * len * 0.55)} ${r1(cy + Math.sin(a) * len * 0.55)} ${r1(x2)} ${r1(y2)}' stroke='${color}' stroke-width='${r1(2.2 + rnd() * 1.8)}' fill='none' stroke-linecap='round' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  return s
}

/** 草叶束 */
function grass(x: number, y: number, h: number, color: string, seed: number, n = 9, op = 1): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * h * 0.17 + (rnd() - 0.5) * 8
    const hh = h * (0.68 + rnd() * 0.52)
    s += `<path d='M${r1(x)} ${r1(y)} Q${r1(x + dx * 0.3)} ${r1(y - hh * 0.62)} ${r1(x + dx)} ${r1(y - hh)}' stroke='${color}' stroke-width='3' fill='none' stroke-linecap='round' opacity='${op}'/>`
  }
  return s
}

/** 站立人剪影：头/大衣/双腿，可带提箱 */
function person(x: number, groundY: number, h: number, color: string, bag = false, op = 1): string {
  const headR = h * 0.075, neckY = groundY - h + headR * 2.1
  const hipY = groundY - h * 0.42, shW = h * 0.17, hipW = h * 0.13
  let s = `<g opacity='${op}' fill='${color}'>`
  s += `<circle cx='${r1(x)}' cy='${r1(groundY - h + headR)}' r='${r1(headR)}'/>`
  s += `<path d='M${r1(x - shW)} ${r1(neckY)} Q${r1(x)} ${r1(neckY - h * 0.03)} ${r1(x + shW)} ${r1(neckY)} L${r1(x + hipW)} ${r1(hipY)} L${r1(x + hipW * 0.72)} ${r1(groundY)} L${r1(x + h * 0.045)} ${r1(groundY)} L${r1(x)} ${r1(hipY + h * 0.1)} L${r1(x - h * 0.045)} ${r1(groundY)} L${r1(x - hipW * 0.72)} ${r1(groundY)} L${r1(x - hipW)} ${r1(hipY)} Z'/>`
  // 手臂
  s += `<path d='M${r1(x + shW * 0.92)} ${r1(neckY + h * 0.03)} L${r1(x + shW * 1.24)} ${r1(hipY - h * 0.02)} L${r1(x + shW * 1.02)} ${r1(hipY + h * 0.02)} L${r1(x + shW * 0.66)} ${r1(neckY + h * 0.1)} Z'/>`
  s += `<path d='M${r1(x - shW * 0.92)} ${r1(neckY + h * 0.03)} L${r1(x - shW * 1.2)} ${r1(hipY - h * 0.04)} L${r1(x - shW * 0.98)} ${r1(hipY)} L${r1(x - shW * 0.66)} ${r1(neckY + h * 0.1)} Z'/>`
  if (bag) {
    const bx = x + shW * 1.18, by = hipY + h * 0.04, bw = h * 0.3, bh = h * 0.24
    s += `<rect x='${r1(bx)}' y='${r1(by)}' width='${r1(bw)}' height='${r1(bh)}' rx='${r1(h * 0.03)}'/>`
    s += `<path d='M${r1(bx + bw * 0.3)} ${r1(by)} v${r1(-h * 0.07)} h${r1(bw * 0.4)} v${r1(h * 0.07)}' fill='none' stroke='${color}' stroke-width='${r1(h * 0.028)}'/>`
  }
  return s + '</g>'
}

/** 星点场 */
function stars(w: number, h: number, n: number, color: string, seed: number, yMax = 1): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h * yMax, r = 1 + rnd() * 2.6
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='${color}' opacity='${r1(0.25 + rnd() * 0.7)}'/>`
  }
  return s
}

/** 飞鸟：双弧 */
function birds(list: Array<[number, number, number]>, color: string, op = 0.8): string {
  return list.map(([x, y, s]) =>
    `<path d='M${x - s} ${y} Q${x - s * 0.4} ${y - s * 0.55} ${x} ${y} Q${x + s * 0.4} ${y - s * 0.55} ${x + s} ${y}' stroke='${color}' stroke-width='${r1(s * 0.14)}' fill='none' stroke-linecap='round' opacity='${op}'/>`).join('')
}

/** 四角星图标（替代符号字形） */
export function starIcon(color: string): string {
  return uri(100, 100, `<path d='M50 4 L60 40 L96 50 L60 60 L50 96 L40 60 L4 50 L40 40 Z' fill='${color}'/><circle cx='50' cy='50' r='7' fill='${color}' opacity='0.55'/>`)
}
/** 波普放射火花图标 */
export function sparkIcon(color: string): string {
  let s = ''
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i, len = i % 2 ? 30 : 44
    s += `<path d='M50 50 L${r1(50 + Math.cos(a) * len)} ${r1(50 + Math.sin(a) * len)}' stroke='${color}' stroke-width='9' stroke-linecap='round'/>`
  }
  return uri(100, 100, s + `<circle cx='50' cy='50' r='10' fill='${color}'/>`)
}
/** 五星评分：四实一空 */
export function ratingStars(color: string): string {
  const star = (cx: number, filled: boolean) => {
    let d = ''
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (Math.PI / 5) * i, rad = i % 2 ? 9 : 21
      d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rad)} ${r1(24 + Math.sin(a) * rad)} `
    }
    return `<path d='${d}Z' fill='${filled ? color : 'none'}' stroke='${color}' stroke-width='2.4' stroke-linejoin='round'/>`
  }
  return uri(280, 48, [0, 1, 2, 3, 4].map(i => star(28 + i * 56, i < 4)).join(''))
}

// ── 弱 1：hy4-flow-type 真瀑布（1080×1920）──────────────────────
// 上半留白给标题；下半多股水流自岩口跌落：分股水帘、泡沫丝、
// 三层岩壁、水潭涟漪、水雾、松枝前景。不再是白色柱体。
export function waterfallP2(ink: string, accent: string): string {
  const W = 1080, H = 1920
  const rnd = seeded(417)
  let s = `<rect width='${W}' height='${H}' fill='#14201A'/>`
  // 远山与夜空星点（右上，避开标题）
  s += stars(W, 640, 46, '#DCE9E2', 11)
  s += `<path d='M0 700 L210 560 L400 660 L610 500 L830 630 L1080 520 L1080 1920 L0 1920 Z' fill='#1B2B22'/>`
  s += `<path d='M0 830 L260 700 L520 810 L790 680 L1080 790 L1080 1920 L0 1920 Z' fill='#22362A'/>`
  for (let i = 0; i < 17; i++) s += pine(30 + rnd() * 1020, 800 + rnd() * 130, 70 + rnd() * 90, '#182A20', 0.85)
  // 主岩壁：左右两块带层理的崖体，中间留水口
  const cliff = (pts: string, base: string) => `<path d='${pts}' fill='${base}'/>`
  s += cliff('M0 900 L330 820 L560 880 L600 1080 L540 1400 L580 1680 L0 1760 Z', '#2C3E33')
  s += cliff('M1080 860 L860 800 L700 870 L660 1100 L730 1420 L700 1680 L1080 1740 Z', '#2C3E33')
  s += cliff('M0 1080 L300 1010 L520 1070 L480 1420 L520 1700 L0 1780 Z', '#24362B')
  s += cliff('M1080 1060 L900 990 L740 1050 L790 1400 L760 1700 L1080 1760 Z', '#24362B')
  // 岩层理线与苔痕
  for (let i = 0; i < 30; i++) {
    const left = i % 2 === 0
    const x = left ? 20 + rnd() * 430 : 740 + rnd() * 320
    const y = 920 + rnd() * 760, len = 60 + rnd() * 170
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(len * 0.5)} ${r1((rnd() - 0.5) * 26)} ${r1(len)} ${r1((rnd() - 0.5) * 18)}' stroke='${rnd() > 0.72 ? '#3E5A46' : '#16241B'}' stroke-width='${r1(3 + rnd() * 5)}' fill='none' opacity='${r1(0.35 + rnd() * 0.45)}' stroke-linecap='round'/>`
  }
  // 岩口上方溪流（来水）
  s += `<path d='M470 872 Q600 838 720 866 L706 902 Q600 878 486 904 Z' fill='#9FC4B4'/>`
  for (let i = 0; i < 22; i++) {
    const x = 490 + rnd() * 210
    s += `<path d='M${r1(x)} ${r1(856 + rnd() * 26)} q${r1(16 + rnd() * 30)} ${r1(4 + rnd() * 8)} ${r1(38 + rnd() * 46)} ${r1(8 + rnd() * 10)}' stroke='#EAF4EE' stroke-width='${r1(2.4 + rnd() * 2.6)}' fill='none' opacity='${r1(0.4 + rnd() * 0.5)}' stroke-linecap='round'/>`
  }
  // 水帘底色：上窄下宽、边缘不规则（非矩形柱）
  s += `<path d='M452 884 Q540 862 606 878 Q676 862 762 888 Q742 1080 758 1260 Q774 1480 812 1664 Q640 1712 470 1672 Q506 1460 488 1250 Q470 1060 452 884 Z' fill='#4E7A66' opacity='0.95'/>`
  s += `<path d='M508 888 Q606 870 706 892 Q692 1120 706 1330 Q718 1520 748 1658 Q606 1692 530 1660 Q552 1440 538 1240 Q524 1050 508 888 Z' fill='#7FA894'/>`
  // 分股水丝：数十条带摆动的竖向流线，明暗交错
  for (let i = 0; i < 38; i++) {
    const t = i / 37
    const x0 = 478 + t * 258 + (rnd() - 0.5) * 12
    const sway = (rnd() - 0.5) * 44, widen = (t - 0.5) * 74
    const y0 = 886 + rnd() * 30, y1 = 1646 + rnd() * 34
    const col = rnd() > 0.62 ? '#FFFFFF' : (rnd() > 0.5 ? '#3E6A56' : '#C9E2D4')
    s += `<path d='M${r1(x0)} ${r1(y0)} C${r1(x0 + sway)} ${r1(y0 + 260)}, ${r1(x0 + widen * 0.4 - sway)} ${r1(y0 + 520)}, ${r1(x0 + widen)} ${r1(y1)}' stroke='${col}' stroke-width='${r1(2 + rnd() * 4.6)}' fill='none' opacity='${r1(0.35 + rnd() * 0.6)}' stroke-linecap='round'/>`
  }
  // 岩齿咬住水帘边缘，打破直边
  ;[[452, 1010, 120, 90], [760, 1080, -130, 110], [470, 1400, 110, 96], [752, 1460, -120, 104], [486, 1180, 84, 70], [738, 1280, -92, 78]].forEach(([x, y, dx, h]) => {
    s += `<path d='M${x} ${y} L${x + dx} ${y + h * 0.42} L${x + dx * 0.55} ${y + h} L${x - dx * 0.3} ${y + h * 0.7} Z' fill='#22362B'/>`
    s += `<path d='M${x} ${y} L${x + dx} ${y + h * 0.42}' stroke='#48654E' stroke-width='6' stroke-linecap='round' opacity='0.8'/>`
  })
  // 中段岩台截流：水流在此散开成扇
  s += `<path d='M440 1246 L776 1228 L806 1284 L716 1322 L500 1314 L424 1280 Z' fill='#31463A'/>`
  s += `<path d='M516 1252 L700 1238' stroke='#48654E' stroke-width='7' stroke-linecap='round' opacity='0.8'/>`
  for (let i = 0; i < 20; i++) {
    const x0 = 490 + rnd() * 240
    s += `<path d='M${r1(x0)} 1306 q${r1((rnd() - 0.5) * 70)} 130 ${r1((rnd() - 0.5) * 110)} ${r1(300 + rnd() * 60)}' stroke='#FFFFFF' stroke-width='${r1(2 + rnd() * 3.4)}' fill='none' opacity='${r1(0.3 + rnd() * 0.55)}' stroke-linecap='round'/>`
  }
  for (let i = 0; i < 16; i++) {
    const leftSide = i % 2 === 0
    const x0 = leftSide ? 356 + rnd() * 52 : 812 + rnd() * 52
    s += `<path d='M${r1(x0)} ${r1(980 + rnd() * 120)} q${r1((rnd() - 0.5) * 30)} 260 ${r1((rnd() - 0.5) * 54)} ${r1(520 + rnd() * 90)}' stroke='#C9E2D4' stroke-width='${r1(2.4 + rnd() * 3)}' fill='none' opacity='${r1(0.35 + rnd() * 0.45)}' stroke-linecap='round'/>`
  }
  // 落水泡沫与水雾
  for (let i = 0; i < 34; i++) {
    const x = 470 + rnd() * 350, y = 1628 + rnd() * 86
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(7 + rnd() * 26)}' ry='${r1(3 + rnd() * 7)}' fill='#FFFFFF' opacity='${r1(0.25 + rnd() * 0.6)}'/>`
  }
  for (let i = 0; i < 15; i++) {
    const x = 470 + rnd() * 340, y = 1500 + rnd() * 190
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(34 + rnd() * 74)}' ry='${r1(10 + rnd() * 20)}' fill='#E4EFE8' opacity='${r1(0.05 + rnd() * 0.1)}'/>`
  }
  // 水潭与涟漪
  s += `<path d='M0 1728 Q300 1668 620 1706 Q900 1736 1080 1696 L1080 1920 L0 1920 Z' fill='#1D2F26'/>`
  for (let i = 0; i < 22; i++) {
    const x = 90 + rnd() * 900, y = 1736 + rnd() * 150, rx = 26 + rnd() * 96
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(rx)}' ry='${r1(rx * 0.16)}' fill='none' stroke='${rnd() > 0.5 ? '#7FA894' : '#DCE9E2'}' stroke-width='${r1(1.8 + rnd() * 2.2)}' opacity='${r1(0.18 + rnd() * 0.4)}'/>`
  }
  // 潭边石块与草
  for (let i = 0; i < 16; i++) {
    const x = 40 + rnd() * 1000, y = 1690 + rnd() * 90, w = 34 + rnd() * 74
    s += `<path d='M${r1(x)} ${r1(y)} l${r1(w * 0.4)} ${r1(-w * 0.34)} l${r1(w * 0.6)} ${r1(w * 0.1)} l${r1(-w * 0.16)} ${r1(w * 0.3)} l${r1(-w * 0.72)} ${r1(w * 0.06)} Z' fill='${rnd() > 0.5 ? '#31463A' : '#3E5A46'}'/>`
  }
  for (let i = 0; i < 12; i++) s += grass(60 + rnd() * 960, 1760 + rnd() * 120, 44 + rnd() * 40, '#48654E', 300 + i, 8, 0.9)
  // 前景松枝自右上探入 + 朱红小印式落款点
  s += `<path d='M1080 640 Q930 700 826 792' stroke='#101B14' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M980 688 Q920 660 862 668 M930 726 Q876 712 830 728' stroke='#101B14' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += needleFan(852, 682, 96, '#2E4A38', 71, 24) + needleFan(824, 740, 84, '#35543F', 72, 22) + needleFan(962, 648, 78, '#2E4A38', 73, 20)
  s += pine(96, 1760, 300, '#101B14') + pine(990, 1780, 340, '#101B14')
  s += `<rect x='936' y='1746' width='52' height='52' fill='${accent}' opacity='0.92'/>`
  s += `<path d='M950 1760 h24 M962 1754 v40 M950 1784 h24' stroke='${ink}' stroke-width='4' opacity='0.9'/>`
  return uri(W, H, s)
}

// ── 弱 2：knowledge-qa-card 注意力现场（1000×1000）────────────
// 标题在上；下半一排词卡躺在句子带上，一只眼睛的视线与粗细
// 不等的连线共同盯住被高亮的那个词。封面只抛问题，不讲答案。
export function qaEyeArt(accent: string): string {
  const W = 1000, H = 1000
  const rnd = seeded(902)
  let s = `<rect width='${W}' height='${H}' fill='#1B1845'/>`
  // 背景细格与星点（退到标题后）
  for (let x = 60; x < W; x += 60) s += `<line x1='${x}' y1='0' x2='${x}' y2='${H}' stroke='#FFFFFF' stroke-width='1' opacity='0.045'/>`
  for (let y = 60; y < H; y += 60) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='#FFFFFF' stroke-width='1' opacity='0.045'/>`
  s += stars(W, 520, 70, '#C7C2FF', 21)
  // 词卡：五张，第三张被选中抬起
  const cards = [
    { x: 72, w: 150, hot: false }, { x: 242, w: 150, hot: false },
    { x: 412, w: 176, hot: true }, { x: 608, w: 150, hot: false }, { x: 778, w: 150, hot: false },
  ]
  const cardY = 724, cardH = 140
  // 句子带（桌面/传送带）
  s += `<path d='M40 884 L960 884 L1000 1000 L0 1000 Z' fill='#141136'/>`
  s += `<line x1='40' y1='884' x2='960' y2='884' stroke='${accent}' stroke-width='3' opacity='0.65'/>`
  for (let i = 0; i < 18; i++) s += `<line x1='${70 + i * 50}' y1='902' x2='${52 + i * 50}' y2='972' stroke='#FFFFFF' stroke-width='2' opacity='0.07'/>`
  // 眼睛：右上区域，虹膜朝向高亮词卡
  const ex = 694, ey = 596
  s += `<path d='M${ex - 216} ${ey} Q${ex} ${ey - 148} ${ex + 216} ${ey} Q${ex} ${ey + 148} ${ex - 216} ${ey} Z' fill='#F5F0FF'/>`
  s += `<path d='M${ex - 216} ${ey} Q${ex} ${ey - 148} ${ex + 216} ${ey}' fill='none' stroke='#0F0D2E' stroke-width='8' stroke-linecap='round'/>`
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = ex - 180 + t * 360, y = ey - 122 * Math.sin(Math.PI * t) - 4
    s += `<path d='M${r1(x)} ${r1(y)} l${r1((t - 0.5) * 26)} -22' stroke='#0F0D2E' stroke-width='5' stroke-linecap='round'/>`
  }
  s += `<circle cx='${ex - 44}' cy='${ey + 20}' r='70' fill='${accent}'/>`
  s += `<circle cx='${ex - 44}' cy='${ey + 20}' r='70' fill='none' stroke='#B45309' stroke-width='5' opacity='0.7'/>`
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * 2 * i) / 24
    s += `<line x1='${r1(ex - 44 + Math.cos(a) * 32)}' y1='${r1(ey + 20 + Math.sin(a) * 32)}' x2='${r1(ex - 44 + Math.cos(a) * 63)}' y2='${r1(ey + 20 + Math.sin(a) * 63)}' stroke='#92400E' stroke-width='2.8' opacity='0.55'/>`
  }
  s += `<circle cx='${ex - 44}' cy='${ey + 20}' r='30' fill='#17143C'/><circle cx='${ex - 58}' cy='${ey + 6}' r='10' fill='#FFFFFF'/>`
  // 注意力连线：自每张词卡汇向眼睛，越近高亮越粗越亮
  const weights = [0.16, 0.34, 1, 0.42, 0.2]
  cards.forEach((c, i) => {
    const cx = c.x + c.w / 2, wgt = weights[i]
    const lift = c.hot ? -34 : 0
    s += `<path d='M${cx} ${cardY + lift} Q${r1((cx + ex) / 2)} ${r1(560 - wgt * 60)} ${ex - 60} ${ey + 66}' stroke='${c.hot ? accent : '#8B84D8'}' stroke-width='${r1(2 + wgt * 9)}' fill='none' opacity='${r1(0.28 + wgt * 0.68)}' stroke-linecap='round'/>`
    // 连线上的权重刻度点
    for (let k = 1; k <= 3; k++) {
      const t = k / 4
      const px = (1 - t) * (1 - t) * cx + 2 * (1 - t) * t * ((cx + ex) / 2) + t * t * (ex - 60)
      const py = (1 - t) * (1 - t) * (cardY + lift) + 2 * (1 - t) * t * (560 - wgt * 60) + t * t * (ey + 66)
      s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(3 + wgt * 5)}' fill='${c.hot ? accent : '#8B84D8'}' opacity='${r1(0.4 + wgt * 0.6)}'/>`
    }
  })
  // 词卡本体：纸面、词条横杠、页脚小刻度；高亮卡带光圈与抬升影
  cards.forEach((c, i) => {
    const lift = c.hot ? -34 : 0, y = cardY + lift
    s += `<ellipse cx='${c.x + c.w / 2}' cy='872' rx='${c.w * 0.46}' ry='13' fill='#000000' opacity='${c.hot ? 0.42 : 0.3}'/>`
    if (c.hot) s += `<rect x='${c.x - 12}' y='${y - 12}' width='${c.w + 24}' height='${cardH + 24}' rx='22' fill='none' stroke='${accent}' stroke-width='4' opacity='0.9'/>`
    s += `<rect x='${c.x}' y='${y}' width='${c.w}' height='${cardH}' rx='16' fill='${c.hot ? '#FFF7E0' : '#2A2560'}' stroke='${c.hot ? accent : '#4A4390'}' stroke-width='${c.hot ? 4 : 2.4}'/>`
    const barCol = c.hot ? '#1B1845' : '#C7C2FF'
    const bars = c.hot ? [0.62, 0.44] : [0.58, 0.4, 0.3]
    bars.forEach((bw, bi) => {
      s += `<rect x='${c.x + 22}' y='${y + 26 + bi * 30}' width='${r1(c.w * bw)}' height='${bi === 0 ? 17 : 12}' rx='6' fill='${barCol}' opacity='${bi === 0 ? 0.95 : 0.5}'/>`
    })
    for (let k = 0; k < 5; k++) s += `<circle cx='${c.x + 26 + k * 18}' cy='${y + cardH - 20}' r='3.4' fill='${c.hot ? accent : '#8B84D8'}' opacity='0.8'/>`
    if (c.hot) {
      // 高亮卡右上角的放大镜
      s += `<circle cx='${c.x + c.w - 6}' cy='${y - 16}' r='34' fill='#FFFFFF' opacity='0.14'/><circle cx='${c.x + c.w - 6}' cy='${y - 16}' r='34' fill='none' stroke='${accent}' stroke-width='7'/>`
      s += `<line x1='${c.x + c.w + 18}' y1='${y + 8}' x2='${c.x + c.w + 52}' y2='${y + 42}' stroke='${accent}' stroke-width='11' stroke-linecap='round'/>`
    }
    void i
  })
  // 散落的标点粒子
  for (let i = 0; i < 40; i++) {
    const x = 60 + rnd() * 880, y = 540 + rnd() * 180
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.6 + rnd() * 3)}' fill='${rnd() > 0.6 ? accent : '#8B84D8'}' opacity='${r1(0.3 + rnd() * 0.6)}'/>`
  }
  return uri(W, H, s)
}

// ── 弱 3：emotional-sunset-healing 夕阳海景（1000×1000）────────
// 落日、层云、灯塔岬角、双帆船、海面光路、浪花与礁石芦苇前景。
export function sunsetSeaArt(): string {
  const W = 1000, H = 1000
  const rnd = seeded(623)
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'>`
  s += `<stop offset='0' stop-color='#F2A56B'/><stop offset='0.55' stop-color='#F6A15C'/><stop offset='1' stop-color='#E8794A'/></linearGradient>`
  s += `<linearGradient id='sea' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#C65A34'/><stop offset='1' stop-color='#7C2D12'/></linearGradient></defs>`
  s += `<rect width='${W}' height='640' fill='url(#sky)'/><rect y='640' width='${W}' height='360' fill='url(#sea)'/>`
  // 层云：横向云带带亮边
  const cloud = (x: number, y: number, w: number, col: string, op: number) => {
    let d = `M${x} ${y}`
    const n = 7
    for (let i = 0; i < n; i++) d += ` q${r1(w / n / 2)} ${r1(-16 - rnd() * 20)} ${r1(w / n)} 0`
    d += ` l0 14 q${r1(-w / 2)} 16 ${-w} 0 Z`
    return `<path d='${d}' fill='${col}' opacity='${op}'/>`
  }
  s += cloud(60, 300, 430, '#E88A52', 0.75) + cloud(520, 238, 400, '#F0A868', 0.7)
  s += cloud(120, 420, 520, '#D96F3E', 0.8) + cloud(640, 392, 330, '#E88A52', 0.75)
  s += cloud(30, 520, 380, '#C65A34', 0.85) + cloud(700, 512, 300, '#D96F3E', 0.8)
  for (let i = 0; i < 30; i++) {
    const x = rnd() * W, y = 250 + rnd() * 330
    s += `<path d='M${r1(x)} ${r1(y)} h${r1(40 + rnd() * 130)}' stroke='#FFE9B8' stroke-width='${r1(2 + rnd() * 3)}' opacity='${r1(0.16 + rnd() * 0.3)}' stroke-linecap='round'/>`
  }
  // 落日与光晕（右 of 标题）
  s += `<circle cx='700' cy='618' r='168' fill='#FFD9A0' opacity='0.35'/><circle cx='700' cy='618' r='118' fill='#FFE3B0' opacity='0.55'/>`
  s += `<circle cx='700' cy='618' r='82' fill='#FFF3D6'/>`
  s += `<path d='M618 618 a82 82 0 0 0 164 0 Z' fill='#F6A15C' opacity='0.5'/>`
  // 远山岬角 + 灯塔（左）
  s += `<path d='M0 640 L0 520 Q120 470 230 528 Q330 578 420 640 Z' fill='#8A3B22'/>`
  s += `<path d='M0 640 L0 572 Q140 528 260 580 Q340 612 400 640 Z' fill='#5B2A1E'/>`
  for (let i = 0; i < 14; i++) s += pine(16 + rnd() * 300, 606 + rnd() * 26, 34 + rnd() * 44, '#3D1A12', 0.95)
  // 灯塔：塔身条纹、灯室、光束
  s += `<path d='M150 548 L168 430 L196 430 L212 548 Z' fill='#FFF3D6'/>`
  s += `<path d='M156 512 L206 512 L210 548 L152 548 Z M162 466 L200 466 L203 492 L159 492 Z' fill='#B5452E'/>`
  s += `<rect x='164' y='404' width='34' height='28' fill='#3D1A12'/><rect x='171' y='410' width='20' height='16' fill='#FFD9A0'/>`
  s += `<path d='M158 404 L181 382 L204 404 Z' fill='#3D1A12'/>`
  s += `<path d='M198 418 L470 372 L478 404 L200 434 Z' fill='#FFE9B8' opacity='0.34'/>`
  s += `<rect x='128' y='544' width='108' height='16' fill='#3D1A12'/>`
  // 右侧远岛
  s += `<path d='M830 640 Q900 596 1000 622 L1000 640 Z' fill='#8A3B22' opacity='0.9'/>`
  // 海面光路：碎金横纹
  for (let i = 0; i < 110; i++) {
    const t = rnd()
    const y = 652 + t * 320, spread = 60 + t * 300
    const x = 700 + (rnd() - 0.5) * 2 * spread, len = 14 + rnd() * (30 + t * 90)
    s += `<path d='M${r1(x - len / 2)} ${r1(y)} h${r1(len)}' stroke='${rnd() > 0.4 ? '#FFE9B8' : '#F6C177'}' stroke-width='${r1(2.4 + t * 3.4)}' opacity='${r1(0.3 + rnd() * 0.6)}' stroke-linecap='round'/>`
  }
  // 暗部浪纹
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W, y = 656 + rnd() * 320, len = 26 + rnd() * 90
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(len / 2)} ${r1(-4 - rnd() * 6)} ${r1(len)} 0' stroke='#5B2A1E' stroke-width='${r1(2 + rnd() * 2.6)}' fill='none' opacity='${r1(0.25 + rnd() * 0.4)}' stroke-linecap='round'/>`
  }
  // 双帆船（近大远小，船灯亮着）
  const boat = (x: number, y: number, sc: number, hull: string) => {
    let g = `<g transform='translate(${x} ${y}) scale(${sc})'>`
    g += `<path d='M-58 0 L58 0 L40 26 L-38 26 Z' fill='${hull}'/>`
    g += `<rect x='-3' y='-104' width='6' height='104' fill='${hull}'/>`
    g += `<path d='M6 -100 L6 -12 L62 -12 Z' fill='#FFF3D6'/>`
    g += `<path d='M-8 -88 L-8 -12 L-50 -12 Z' fill='#F6C177'/>`
    g += `<path d='M6 -100 L62 -12 M-8 -88 L-50 -12' stroke='${hull}' stroke-width='2' opacity='0.6'/>`
    g += `<circle cx='30' cy='8' r='5' fill='#FFD9A0'/><circle cx='-18' cy='8' r='4' fill='#FFD9A0'/>`
    g += `<path d='M-70 34 q36 -10 72 0 q36 10 72 0' stroke='#FFE9B8' stroke-width='4' fill='none' opacity='0.65' stroke-linecap='round'/>`
    return g + '</g>'
  }
  s += boat(430, 716, 1, '#3D1A12') + boat(872, 676, 0.55, '#5B2A1E')
  // 飞鸟
  s += birds([[300, 330, 26], [372, 296, 20], [452, 344, 17], [560, 282, 22], [836, 330, 19]], '#5B2A1E', 0.85)
  // 前景礁石、浪花、芦苇
  s += `<path d='M0 1000 L0 922 Q140 880 300 918 Q430 948 520 1000 Z' fill='#3D1A12'/>`
  s += `<path d='M1000 1000 L1000 936 Q880 900 770 934 Q690 958 640 1000 Z' fill='#2E140C'/>`
  for (let i = 0; i < 44; i++) {
    const x = rnd() * W, y = 906 + rnd() * 70
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(18 + rnd() * 30)} ${r1(-8 - rnd() * 8)} ${r1(40 + rnd() * 52)} 0' stroke='#FFF3D6' stroke-width='${r1(2.6 + rnd() * 3)}' fill='none' opacity='${r1(0.35 + rnd() * 0.55)}' stroke-linecap='round'/>`
  }
  for (let i = 0; i < 10; i++) s += grass(36 + i * 26 + rnd() * 12, 1000, 96 + rnd() * 70, '#2E140C', 500 + i, 7)
  for (let i = 0; i < 8; i++) s += grass(880 + i * 16 + rnd() * 10, 1000, 80 + rnd() * 60, '#2E140C', 540 + i, 7)
  return uri(W, H, s)
}

// ── 弱 4：trend-grain-film 黄昏站台（1800×766）────────────────
// 左侧天空压暗留片名；右侧进站列车、雨棚吊灯、提箱的人、
// 信号灯、电线杆与铁轨透视，胶片齿孔由模板元素另加。
export function grainStationArt(): string {
  const W = 1800, H = 766
  const rnd = seeded(733)
  let s = `<defs><linearGradient id='dusk' x1='0' y1='0' x2='0' y2='1'>`
  s += `<stop offset='0' stop-color='#2C1B0E'/><stop offset='0.6' stop-color='#7A4526'/><stop offset='1' stop-color='#A85F30'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#dusk)'/>`
  // 左侧压暗（片名区）
  s += `<rect width='980' height='${H}' fill='#171310' opacity='0.52'/>`
  s += `<circle cx='1500' cy='150' r='74' fill='#F2C49B' opacity='0.9'/><circle cx='1500' cy='150' r='118' fill='#F2C49B' opacity='0.22'/>`
  // 远山与云带
  s += `<path d='M0 470 L260 380 L520 452 L820 366 L1120 448 L1420 380 L1800 460 L1800 766 L0 766 Z' fill='#3A2415'/>`
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = 70 + rnd() * 260
    s += `<path d='M${r1(x)} ${r1(y)} h${r1(70 + rnd() * 220)}' stroke='#F2C49B' stroke-width='${r1(3 + rnd() * 5)}' opacity='${r1(0.1 + rnd() * 0.22)}' stroke-linecap='round'/>`
  }
  // 电线杆与电线（横贯）
  const poles = [180, 560, 940, 1320, 1680]
  poles.forEach((x, i) => {
    const top = 150 + i * 8
    s += `<rect x='${x - 7}' y='${top}' width='14' height='${560 - top}' fill='#140C07'/>`
    s += `<rect x='${x - 74}' y='${top + 26}' width='148' height='11' fill='#140C07'/>`
    s += `<rect x='${x - 56}' y='${top + 78}' width='112' height='9' fill='#140C07'/>`
  })
  for (let k = 0; k < poles.length - 1; k++) {
    const x1 = poles[k], x2 = poles[k + 1]
    ;[182, 234].forEach(y => {
      s += `<path d='M${x1 - 70} ${y + k * 8} Q${(x1 + x2) / 2} ${y + 58 + k * 8} ${x2 - 70} ${y + (k + 1) * 8}' stroke='#140C07' stroke-width='3.4' fill='none' opacity='0.85'/>`
      s += `<path d='M${x1 + 70} ${y + k * 8} Q${(x1 + x2) / 2} ${y + 58 + k * 8} ${x2 + 70} ${y + (k + 1) * 8}' stroke='#140C07' stroke-width='3.4' fill='none' opacity='0.85'/>`
    })
  }
  s += birds([[420, 210, 20], [492, 182, 15], [1150, 196, 17]], '#140C07', 0.8)
  // 站台雨棚（右侧）+ 吊灯
  s += `<path d='M980 330 L1800 292 L1800 336 L980 380 Z' fill='#1E1209'/>`
  s += `<path d='M980 380 L1800 336' stroke='#E8B14C' stroke-width='4' opacity='0.7'/>`
  for (let i = 0; i < 5; i++) {
    const x = 1060 + i * 168, y = 366 - i * 9
    s += `<line x1='${x}' y1='${y}' x2='${x}' y2='${y + 34}' stroke='#140C07' stroke-width='4'/>`
    s += `<path d='M${x - 26} ${y + 52} L${x + 26} ${y + 52} L${x + 12} ${y + 32} L${x - 12} ${y + 32} Z' fill='#140C07'/>`
    s += `<circle cx='${x}' cy='${y + 60}' r='11' fill='#FFD9A0'/><circle cx='${x}' cy='${y + 60}' r='30' fill='#FFD9A0' opacity='0.24'/>`
  }
  // 列车：车身、车窗里的人、车门、转向架
  const tx = 968, ty = 398, tw = 804, th = 232
  s += `<rect x='${tx}' y='${ty}' width='${tw}' height='${th}' rx='26' fill='#2C1B0E'/>`
  s += `<rect x='${tx}' y='${ty}' width='${tw}' height='34' rx='17' fill='#4A2E18'/>`
  s += `<rect x='${tx}' y='${ty + th - 42}' width='${tw}' height='14' fill='#E8B14C' opacity='0.85'/>`
  for (let i = 0; i < 7; i++) {
    const x = tx + 42 + i * 102
    s += `<rect x='${x}' y='${ty + 52}' width='78' height='76' rx='10' fill='#FFD9A0'/>`
    s += `<rect x='${x}' y='${ty + 52}' width='78' height='76' rx='10' fill='none' stroke='#140C07' stroke-width='4'/>`
    if (i % 2 === 0) { // 窗内乘客剪影
      s += `<circle cx='${x + 39}' cy='${ty + 94}' r='15' fill='#5B3A1E'/><path d='M${x + 14} ${ty + 128} Q${x + 39} ${ty + 102} ${x + 64} ${ty + 128} Z' fill='#5B3A1E'/>`
    } else {
      s += `<path d='M${x + 8} ${ty + 120} L${x + 70} ${ty + 60}' stroke='#FFFFFF' stroke-width='7' opacity='0.4' stroke-linecap='round'/>`
    }
  }
  // 车头灯与轨道反光
  s += `<circle cx='${tx + 22}' cy='${ty + th - 66}' r='13' fill='#FFF3D6'/><circle cx='${tx + 22}' cy='${ty + th - 66}' r='34' fill='#FFD9A0' opacity='0.3'/>`
  for (let i = 0; i < 3; i++) {
    const x = tx + 120 + i * 260
    s += `<circle cx='${x}' cy='${ty + th + 22}' r='24' fill='#140C07'/><circle cx='${x + 64}' cy='${ty + th + 22}' r='24' fill='#140C07'/>`
    s += `<rect x='${x - 16}' y='${ty + th - 4}' width='116' height='16' fill='#140C07'/>`
  }
  // 站台面与黄线
  s += `<path d='M0 766 L0 648 L980 612 L1800 648 L1800 766 Z' fill='#241610'/>`
  s += `<path d='M0 676 L980 640 L1800 676' stroke='#E8B14C' stroke-width='6' opacity='0.75' fill='none'/>`
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W, y = 660 + rnd() * 96
    s += `<path d='M${r1(x)} ${r1(y)} h${r1(24 + rnd() * 70)}' stroke='#F2C49B' stroke-width='${r1(2 + rnd() * 2.6)}' opacity='${r1(0.1 + rnd() * 0.26)}' stroke-linecap='round'/>`
  }
  // 铁轨透视（左下伸向远方）
  s += `<path d='M60 766 L760 618 M420 766 L880 622' stroke='#0E0805' stroke-width='9' stroke-linecap='round'/>`
  for (let i = 0; i < 12; i++) {
    const t = i / 11, y = 756 - t * 128, x1 = 84 + t * 664, x2 = 404 + t * 464
    s += `<line x1='${r1(x1)}' y1='${r1(y)}' x2='${r1(x2)}' y2='${r1(y - 4)}' stroke='#0E0805' stroke-width='${r1(9 - t * 5)}' opacity='0.9'/>`
  }
  // 信号灯
  s += `<rect x='902' y='470' width='12' height='168' fill='#140C07'/><rect x='882' y='398' width='52' height='92' rx='10' fill='#140C07'/>`
  s += `<circle cx='908' cy='424' r='13' fill='#B5452E'/><circle cx='908' cy='462' r='13' fill='#7FB069'/><circle cx='908' cy='462' r='26' fill='#7FB069' opacity='0.25'/>`
  // 等车的人：前景提箱者 + 长椅上的人 + 站牌
  s += `<rect x='1096' y='586' width='240' height='16' fill='#140C07'/><rect x='1112' y='602' width='14' height='44' fill='#140C07'/><rect x='1306' y='602' width='14' height='44' fill='#140C07'/>`
  s += person(1180, 640, 128, '#140C07', false)
  s += person(1520, 716, 196, '#0E0805', true)
  s += person(700, 700, 168, '#140C07', true, 0.92)
  s += `<rect x='636' y='430' width='10' height='220' fill='#140C07'/><rect x='560' y='400' width='164' height='52' rx='8' fill='#F5EFE6'/>`
  s += `<rect x='580' y='416' width='92' height='10' fill='#2C1B0E'/><rect x='580' y='433' width='58' height='8' fill='#B5452E'/>`
  // 胶片划痕与尘点
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W
    s += `<line x1='${r1(x)}' y1='${r1(rnd() * 200)}' x2='${r1(x + (rnd() - 0.5) * 8)}' y2='${r1(300 + rnd() * 440)}' stroke='#FFFFFF' stroke-width='1.2' opacity='${r1(0.04 + rnd() * 0.09)}'/>`
  }
  return uri(W, H, s)
}

// ── magazine B：st-letterpress 活字盘与压印辊（620×360，透明底）──
export function letterpressArt(ink: string, accent: string): string {
  const rnd = seeded(121)
  let s = ''
  // 纸张（右）带凹印字块
  s += `<g transform='rotate(-3 470 180)'><rect x='356' y='36' width='228' height='292' fill='#FFFFFF' stroke='${ink}' stroke-width='2.4'/>`
  s += `<rect x='386' y='74' width='132' height='30' fill='${ink}' opacity='0.88'/>`
  s += `<rect x='386' y='120' width='84' height='13' fill='${accent}'/>`
  for (let i = 0; i < 6; i++) s += `<rect x='386' y='${152 + i * 24}' width='${[168, 156, 168, 132, 168, 104][i]}' height='8' fill='${ink}' opacity='0.3'/>`
  s += `<circle cx='528' cy='282' r='26' fill='none' stroke='${accent}' stroke-width='3'/><circle cx='528' cy='282' r='17' fill='none' stroke='${accent}' stroke-width='1.6' opacity='0.7'/></g>`
  // 活字盘（左）：木格 + 凸起字块
  s += `<rect x='18' y='92' width='308' height='238' fill='#8C6A4A'/>`
  s += `<rect x='30' y='104' width='284' height='214' fill='#6E5138'/>`
  const cols = 6, rows = 5, cw = 284 / cols, ch = 214 / rows
  for (let rI = 0; rI < rows; rI++) for (let cI = 0; cI < cols; cI++) {
    const x = 30 + cI * cw, y = 104 + rI * ch
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(cw)}' height='${r1(ch)}' fill='none' stroke='#4A3524' stroke-width='2.4'/>`
    if (rnd() > 0.34) {
      const hot = rnd() > 0.86
      s += `<rect x='${r1(x + 7)}' y='${r1(y + 6)}' width='${r1(cw - 14)}' height='${r1(ch - 12)}' fill='${hot ? accent : '#3A3A3A'}'/>`
      s += `<rect x='${r1(x + 13)}' y='${r1(y + 12)}' width='${r1(cw - 26)}' height='${r1(ch - 24)}' fill='none' stroke='#E8DCC8' stroke-width='2' opacity='0.75'/>`
      s += `<path d='M${r1(x + cw / 2 - 7)} ${r1(y + ch / 2)} h14 M${r1(x + cw / 2)} ${r1(y + ch / 2 - 7)} v14' stroke='#E8DCC8' stroke-width='2.4' opacity='0.8'/>`
    }
  }
  // 压印辊斜压在字盘上方
  s += `<g transform='rotate(-16 180 70)'><rect x='52' y='44' width='256' height='46' rx='23' fill='${ink}'/>`
  s += `<rect x='52' y='52' width='256' height='12' rx='6' fill='#FFFFFF' opacity='0.22'/>`
  s += `<rect x='160' y='6' width='40' height='42' rx='8' fill='#8C6A4A'/></g>`
  // 散落字块与油墨痕
  for (let i = 0; i < 8; i++) {
    const x = 30 + rnd() * 540, y = 336 + rnd() * 16
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='22' height='16' fill='${rnd() > 0.7 ? accent : ink}' opacity='0.85' transform='rotate(${r1((rnd() - 0.5) * 50)} ${r1(x)} ${r1(y)})'/>`
  }
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(rnd() * 620)}' cy='${r1(rnd() * 360)}' r='${r1(0.9 + rnd() * 1.8)}' fill='${ink}' opacity='${r1(0.1 + rnd() * 0.24)}'/>`
  return uri(620, 360, s)
}

// ── magazine B：trend-kinetic-wave 多层波浪带（900×170，透明底）──
export function kineticWaveArt(ink: string, accent: string, pop: string): string {
  const rnd = seeded(88)
  let s = ''
  const ribbon = (baseY: number, amp: number, col: string, width: number, op: number, phase: number) => {
    let d = `M0 ${r1(baseY + Math.sin(phase) * amp)}`
    for (let x = 30; x <= 900; x += 30) d += ` L${x} ${r1(baseY + Math.sin(phase + x / 118) * amp)}`
    return `<path d='${d}' stroke='${col}' stroke-width='${width}' fill='none' stroke-linecap='round' opacity='${op}'/>`
  }
  s += ribbon(52, 30, pop, 13, 0.85, 0.6)
  s += ribbon(84, 36, accent, 19, 0.95, 0)
  s += ribbon(118, 30, ink, 11, 0.9, 1.2)
  s += ribbon(142, 22, accent, 6, 0.55, 2.1)
  // 波峰上的圆点与短刻度（动势标记）
  for (let i = 0; i < 15; i++) {
    const x = 34 + i * 60, y = 84 + Math.sin(x / 118) * 36
    s += `<circle cx='${x}' cy='${r1(y - 34)}' r='${i % 3 === 0 ? 9 : 5.5}' fill='${i % 3 === 0 ? pop : ink}' opacity='0.9'/>`
    s += `<line x1='${x}' y1='${r1(y - 20)}' x2='${x}' y2='${r1(y - 8)}' stroke='${ink}' stroke-width='3' opacity='0.5'/>`
  }
  for (let i = 0; i < 60; i++) {
    const x = rnd() * 900, y = 16 + rnd() * 140
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rnd() * 2.6)}' fill='${rnd() > 0.5 ? accent : ink}' opacity='${r1(0.18 + rnd() * 0.4)}'/>`
  }
  for (let i = 0; i < 46; i++) {
    const x = 16 + i * 19, y = 84 + Math.sin(x / 118) * 36
    s += `<circle cx='${x}' cy='${r1(y + 44)}' r='${i % 4 === 0 ? 4.6 : 2.8}' fill='${i % 4 === 0 ? accent : ink}' opacity='0.5'/>`
    s += `<line x1='${x}' y1='${r1(y - 52)}' x2='${x}' y2='${r1(y - 40)}' stroke='${ink}' stroke-width='2.6' opacity='0.34'/>`
  }
  s += ribbon(30, 20, ink, 4, 0.4, 2.8) + ribbon(158, 14, pop, 5, 0.5, 0.9)
  // 两端箭头形收尾（路径绘制，非符号字）
  s += `<path d='M852 30 L892 52 L852 74' stroke='${pop}' stroke-width='10' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  return uri(900, 170, s)
}

// ── simple B：simple-index-card 晨间书桌速写（250×250）──────────
export function deskSketchArt(ink: string, accent: string): string {
  const rnd = seeded(26)
  let s = `<rect width='250' height='250' fill='#F3EAD8'/>`
  // 窗与晨光
  s += `<rect x='128' y='18' width='104' height='128' fill='#F8DFAE' stroke='${ink}' stroke-width='4'/>`
  s += `<line x1='180' y1='18' x2='180' y2='146' stroke='${ink}' stroke-width='3.4'/><line x1='128' y1='82' x2='232' y2='82' stroke='${ink}' stroke-width='3.4'/>`
  s += `<circle cx='206' cy='48' r='17' fill='${accent}'/>`
  s += `<path d='M128 128 Q160 104 190 122 Q214 108 232 120 L232 146 L128 146 Z' fill='#7A8B6F'/>`
  s += birds([[146, 52, 9], [166, 40, 7]], ink, 0.75)
  s += `<path d='M128 146 L232 146 L250 250 L96 250 Z' fill='#F8DFAE' opacity='0.5'/>`
  // 桌面与速写本
  s += `<rect x='0' y='188' width='250' height='62' fill='#B98A5E'/>`
  s += `<path d='M0 188 h250' stroke='#8C6A4A' stroke-width='4'/>`
  for (let i = 0; i < 10; i++) s += `<path d='M${r1(rnd() * 240)} ${r1(198 + rnd() * 44)} h${r1(24 + rnd() * 50)}' stroke='#8C6A4A' stroke-width='2' opacity='0.5'/>`
  s += `<g transform='rotate(-4 88 196)'><rect x='26' y='150' width='124' height='92' fill='#FFFFFF' stroke='${ink}' stroke-width='3'/>`
  s += `<path d='M40 226 Q62 178 88 204 Q106 182 128 196' stroke='${accent}' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='122' cy='170' r='11' fill='none' stroke='${accent}' stroke-width='3'/>`
  for (let i = 0; i < 3; i++) s += `<line x1='40' y1='${222 + i * 8}' x2='${96 - i * 14}' y2='${222 + i * 8}' stroke='${ink}' stroke-width='2.4' opacity='0.45'/>`
  s += `</g>`
  // 马克杯与热气、铅笔、绿植
  s += `<path d='M178 196 h44 l-6 42 h-32 Z' fill='${accent}'/><path d='M222 204 q22 6 4 24' fill='none' stroke='${accent}' stroke-width='6'/>`
  s += `<path d='M192 182 q-7 -12 0 -24 M208 182 q-7 -12 0 -24' stroke='${ink}' stroke-width='3' fill='none' opacity='0.55' stroke-linecap='round'/>`
  s += `<g transform='rotate(24 160 232)'><rect x='118' y='226' width='84' height='10' fill='#E8B14C'/><path d='M202 226 l18 5 l-18 5 Z' fill='#F3EAD8'/><path d='M214 229 l6 2 l-6 2 Z' fill='${ink}'/></g>`
  s += `<path d='M28 188 h34 l-5 -34 h-24 Z' fill='#A95C48'/>`
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34
    s += `<path d='M45 154 Q${r1(45 + Math.cos(a) * 26)} ${r1(154 + Math.sin(a) * 30)} ${r1(45 + Math.cos(a) * 40)} ${r1(154 + Math.sin(a) * 46)}' stroke='#5B7B5E' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  }
  // 速写排线
  for (let i = 0; i < 34; i++) {
    const x = rnd() * 250, y = rnd() * 250
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 8 + rnd() * 14)}' y2='${r1(y + 3)}' stroke='${ink}' stroke-width='1.2' opacity='${r1(0.08 + rnd() * 0.14)}'/>`
  }
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 250, y = rnd() * 250
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 6 + rnd() * 16)}' y2='${r1(y - 2 - rnd() * 5)}' stroke='${ink}' stroke-width='1.1' opacity='${r1(0.07 + rnd() * 0.13)}'/>`
  }
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(rnd() * 250)}' cy='${r1(rnd() * 250)}' r='${r1(0.9 + rnd() * 1.7)}' fill='${accent}' opacity='${r1(0.14 + rnd() * 0.3)}'/>`
  return uri(250, 250, s)
}

// ── simple B：simple-halftone-dot 放大镜前景锚点（380×380，透明）─
export function halftoneLoupeArt(ink: string, accent: string): string {
  let s = ''
  // 纸角
  s += `<path d='M36 330 L300 330 L344 374 L36 374 Z' fill='#FFFFFF' stroke='${ink}' stroke-width='2.6' opacity='0.96'/>`
  s += `<path d='M300 330 L344 374 L300 374 Z' fill='${accent}' opacity='0.24'/>`
  // 镜下放大的网点（由小到大）
  for (let rI = 0; rI < 7; rI++) for (let cI = 0; cI < 7; cI++) {
    const x = 78 + cI * 34, y = 66 + rI * 34
    const d = Math.hypot(x - 180, y - 168)
    if (d > 128) continue
    const rad = 3 + (cI / 6) * 10 + (rI % 2) * 1.6
    s += `<circle cx='${x}' cy='${y}' r='${r1(rad)}' fill='${(cI + rI) % 5 === 0 ? accent : ink}' opacity='${r1(0.55 + (cI / 6) * 0.45)}'/>`
  }
  // 镜框与手柄、高光
  s += `<circle cx='180' cy='168' r='138' fill='#FFFFFF' opacity='0.1'/>`
  s += `<circle cx='180' cy='168' r='138' fill='none' stroke='${ink}' stroke-width='13'/>`
  s += `<circle cx='180' cy='168' r='124' fill='none' stroke='${accent}' stroke-width='3' opacity='0.8'/>`
  s += `<path d='M104 92 Q140 52 196 46' stroke='#FFFFFF' stroke-width='11' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += `<line x1='282' y1='270' x2='356' y2='344' stroke='${ink}' stroke-width='30' stroke-linecap='round'/>`
  s += `<line x1='282' y1='270' x2='356' y2='344' stroke='${accent}' stroke-width='9' stroke-linecap='round' opacity='0.85'/>`
  // 镜外散点
  const rnd = seeded(55)
  for (let rI = 0; rI < 11; rI++) for (let cI = 0; cI < 11; cI++) {
    const x = 22 + cI * 34, y = 22 + rI * 32
    if (Math.hypot(x - 180, y - 168) < 152) continue
    s += `<circle cx='${x}' cy='${y}' r='${r1(2 + cI * 0.55)}' fill='${ink}' opacity='${r1(0.24 + cI * 0.05)}'/>`
  }
  for (let i = 0; i < 64; i++) {
    const x = rnd() * 380, y = rnd() * 340
    if (Math.hypot(x - 180, y - 168) < 150) continue
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.6 + rnd() * 4)}' fill='${ink}' opacity='${r1(0.2 + rnd() * 0.45)}'/>`
  }
  for (let i = 0; i < 64; i++) {
    const x = rnd() * 380, y = rnd() * 380
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 7 + rnd() * 16)}' y2='${r1(y + (rnd() - 0.5) * 6)}' stroke='${ink}' stroke-width='1.1' opacity='${r1(0.06 + rnd() * 0.13)}'/>`
  }
  return uri(380, 380, s)
}

// ── simple B：simple-office-memo 桌面静物（360×240）─────────────
export function memoDeskArt(ink: string, accent: string): string {
  const rnd = seeded(19)
  let s = `<rect width='360' height='240' fill='#E4DCC8'/>`
  s += `<rect y='168' width='360' height='72' fill='#A87F56'/>`
  for (let i = 0; i < 14; i++) s += `<path d='M${r1(rnd() * 340)} ${r1(178 + rnd() * 54)} h${r1(30 + rnd() * 70)}' stroke='#8C6A4A' stroke-width='2.2' opacity='0.55'/>`
  // 墙面便利贴
  const sticky = (x: number, y: number, rot: number, col: string) => {
    let g = `<g transform='rotate(${rot} ${x + 30} ${y + 30})'><rect x='${x}' y='${y}' width='60' height='60' fill='${col}'/>`
    for (let i = 0; i < 3; i++) g += `<rect x='${x + 10}' y='${y + 14 + i * 14}' width='${40 - i * 9}' height='5' fill='${ink}' opacity='0.5'/>`
    return g + '</g>'
  }
  s += sticky(26, 24, -5, '#F6D98B') + sticky(100, 14, 4, '#F2B8A0') + sticky(282, 20, -3, '#B9D2B0')
  // 台灯
  s += `<path d='M316 168 L282 84' stroke='${ink}' stroke-width='8' stroke-linecap='round'/>`
  s += `<path d='M246 96 L292 52 L322 84 L282 118 Z' fill='${accent}'/>`
  s += `<circle cx='282' cy='102' r='13' fill='#FFD9A0'/><path d='M282 110 L196 196 L330 196 Z' fill='#FFD9A0' opacity='0.3'/>`
  s += `<ellipse cx='318' cy='172' rx='30' ry='8' fill='${ink}'/>`
  // 笔记本、笔、杯子、绿植
  s += `<g transform='rotate(-3 150 196)'><rect x='78' y='160' width='150' height='66' fill='#FFFFFF' stroke='${ink}' stroke-width='3'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='94' y1='${178 + i * 13}' x2='${208 - i * 18}' y2='${178 + i * 13}' stroke='${ink}' stroke-width='2.6' opacity='0.42'/>`
  s += `<path d='M94 172 l7 7 l13 -14' stroke='${accent}' stroke-width='4' fill='none' stroke-linecap='round'/></g>`
  s += `<g transform='rotate(18 252 210)'><rect x='206' y='204' width='92' height='11' fill='${accent}'/><path d='M298 204 l20 5.5 l-20 5.5 Z' fill='#F3EAD8'/></g>`
  s += `<path d='M30 188 h42 l-6 40 h-30 Z' fill='#FFFFFF' stroke='${ink}' stroke-width='3'/><path d='M72 196 q20 5 3 22' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M44 174 q-6 -11 0 -22 M58 174 q-6 -11 0 -22' stroke='${ink}' stroke-width='2.8' fill='none' opacity='0.5' stroke-linecap='round'/>`
  s += `<path d='M238 168 h36 l-5 -32 h-26 Z' fill='#A95C48'/>`
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.36
    s += `<path d='M256 136 Q${r1(256 + Math.cos(a) * 22)} ${r1(136 + Math.sin(a) * 26)} ${r1(256 + Math.cos(a) * 36)} ${r1(136 + Math.sin(a) * 42)}' stroke='#5B7B5E' stroke-width='4.6' fill='none' stroke-linecap='round'/>`
  }
  for (let i = 0; i < 64; i++) {
    const x = rnd() * 360, y = rnd() * 240
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 8 + rnd() * 20)}' y2='${r1(y + (rnd() - 0.5) * 6)}' stroke='${ink}' stroke-width='1.2' opacity='${r1(0.06 + rnd() * 0.13)}'/>`
  }
  for (let i = 0; i < 30; i++) s += `<circle cx='${r1(rnd() * 360)}' cy='${r1(rnd() * 240)}' r='${r1(0.9 + rnd() * 1.8)}' fill='${accent}' opacity='${r1(0.12 + rnd() * 0.28)}'/>`
  s += `<rect x='150' y='26' width='86' height='62' fill='#FFFFFF' stroke='${ink}' stroke-width='2.6' transform='rotate(-2 193 57)'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='162' y1='${42 + i * 12}' x2='${222 - i * 13}' y2='${42 + i * 12}' stroke='${ink}' stroke-width='2.4' opacity='0.45'/>`
  s += `<circle cx='193' cy='28' r='7' fill='${accent}'/>`
  return uri(360, 240, s)
}

// ── simple B：simple-line-chart-card 手账折线（860×420，透明）────
export function chartNoteArt(accent: string, ink: string): string {
  const rnd = seeded(913)
  let s = ''
  // 方格纸底
  for (let x = 40; x < 860; x += 54) s += `<line x1='${x}' y1='18' x2='${x}' y2='402' stroke='${ink}' stroke-width='1.4' opacity='0.09'/>`
  for (let y = 30; y < 420; y += 46) s += `<line x1='24' y1='${y}' x2='840' y2='${y}' stroke='${ink}' stroke-width='1.4' opacity='0.09'/>`
  // 柱形（周量）退到折线后
  const bars = [0.34, 0.46, 0.42, 0.62, 0.58, 0.88, 0.74]
  bars.forEach((b, i) => {
    const x = 84 + i * 108, h = b * 300
    s += `<rect x='${x}' y='${r1(386 - h)}' width='58' height='${r1(h)}' fill='${accent}' opacity='${i === 5 ? 0.34 : 0.16}'/>`
    s += `<rect x='${x}' y='${r1(386 - h)}' width='58' height='7' fill='${accent}' opacity='0.75'/>`
  })
  // 折线点（第三周峰值最高）
  const pts: Array<[number, number]> = [[70, 306], [178, 262], [286, 284], [394, 196], [502, 222], [610, 92], [718, 150], [812, 118]]
  const area = `M70 386 L${pts.map(p => p.join(' ')).join(' L')} L812 386 Z`
  s += `<path d='${area}' fill='${accent}' opacity='0.13'/>`
  // 手绘抖动描边：主线 + 两条偏移淡线
  const wobble = (dy: number, op: number, wdt: number) => {
    let d = ''
    pts.forEach((p, i) => {
      if (i === 0) d += `M${p[0]} ${p[1] + dy}`
      else {
        const q = pts[i - 1]
        d += ` Q${r1((q[0] + p[0]) / 2 + (rnd() - 0.5) * 14)} ${r1((q[1] + p[1]) / 2 + dy + (rnd() - 0.5) * 16)} ${p[0]} ${p[1] + dy}`
      }
    })
    return `<path d='${d}' stroke='${accent}' stroke-width='${wdt}' fill='none' stroke-linecap='round' opacity='${op}'/>`
  }
  s += wobble(7, 0.3, 4) + wobble(-6, 0.22, 3.4) + wobble(0, 1, 7)
  pts.forEach((p, i) => {
    const hot = i === 5
    s += `<circle cx='${p[0]}' cy='${p[1]}' r='${hot ? 15 : 10}' fill='#FFFFFF' stroke='${accent}' stroke-width='${hot ? 7 : 5}'/>`
    if (hot) s += `<circle cx='${p[0]}' cy='${p[1]}' r='30' fill='none' stroke='${accent}' stroke-width='3' stroke-dasharray='7 8' opacity='0.85'/>`
  })
  // 峰值标注线与小旗
  s += `<line x1='610' y1='92' x2='610' y2='386' stroke='${ink}' stroke-width='2.4' stroke-dasharray='6 8' opacity='0.4'/>`
  s += `<line x1='610' y1='92' x2='610' y2='34' stroke='${ink}' stroke-width='4'/><path d='M610 34 L668 48 L610 64 Z' fill='${accent}'/>`
  // 轴线刻度与手写感短横（非文字）
  s += `<line x1='40' y1='386' x2='836' y2='386' stroke='${ink}' stroke-width='3.4' opacity='0.55'/>`
  for (let i = 0; i < 8; i++) s += `<line x1='${70 + i * 108}' y1='386' x2='${70 + i * 108}' y2='400' stroke='${ink}' stroke-width='3' opacity='0.5'/>`
  for (let i = 0; i < 44; i++) {
    const x = 50 + rnd() * 780, y = 40 + rnd() * 330
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 10 + rnd() * 26)}' y2='${r1(y + (rnd() - 0.5) * 8)}' stroke='${ink}' stroke-width='1.3' opacity='${r1(0.07 + rnd() * 0.14)}'/>`
  }
  pts.forEach(p => { s += `<line x1='${p[0]}' y1='${p[1] + 16}' x2='${p[0]}' y2='386' stroke='${accent}' stroke-width='2' stroke-dasharray='3 7' opacity='0.4'/>` })
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(rnd() * 860)}' cy='${r1(rnd() * 420)}' r='${r1(1 + rnd() * 2)}' fill='${ink}' opacity='${r1(0.08 + rnd() * 0.16)}'/>`
  return uri(860, 420, s)
}

// ── simple B：simple-arch-window 拱窗外景（600×1040）────────────
export function archViewArt(accent: string, ink: string): string {
  const rnd = seeded(808)
  let s = `<defs><clipPath id='arch'><path d='M6 1034 L6 300 A294 294 0 0 1 594 300 L594 1034 Z'/></clipPath>`
  s += `<linearGradient id='dawn' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#F6E3C2'/><stop offset='0.6' stop-color='#F2C99B'/><stop offset='1' stop-color='#E8A878'/></linearGradient></defs>`
  s += `<g clip-path='url(#arch)'><rect width='600' height='1040' fill='url(#dawn)'/>`
  // 日与云
  s += `<circle cx='300' cy='430' r='128' fill='${accent}' opacity='0.34'/><circle cx='300' cy='430' r='88' fill='${accent}' opacity='0.9'/>`
  for (let i = 0; i < 22; i++) {
    const x = rnd() * 600, y = 90 + rnd() * 420
    s += `<path d='M${r1(x)} ${r1(y)} h${r1(46 + rnd() * 130)}' stroke='#FFFFFF' stroke-width='${r1(4 + rnd() * 6)}' opacity='${r1(0.22 + rnd() * 0.34)}' stroke-linecap='round'/>`
  }
  s += birds([[170, 250, 22], [238, 214, 16], [420, 268, 18]], ink, 0.7)
  // 远山、屋顶群、塔
  s += `<path d='M0 660 L130 560 L260 632 L400 548 L600 648 L600 1040 L0 1040 Z' fill='#9A7B5E'/>`
  s += `<path d='M0 740 L180 656 L360 728 L600 660 L600 1040 L0 1040 Z' fill='#6E5138'/>`
  const roof = (x: number, y: number, w: number, col: string) => {
    let g = `<rect x='${x}' y='${y}' width='${w}' height='${1040 - y}' fill='${col}'/>`
    g += `<path d='M${x - 12} ${y} L${x + w / 2} ${y - w * 0.42} L${x + w + 12} ${y} Z' fill='#4A3524'/>`
    for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 3; cI++)
      if (rnd() > 0.42) g += `<rect x='${r1(x + 16 + cI * (w - 32) / 3)}' y='${y + 26 + rI * 52}' width='18' height='26' fill='#FFD9A0' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
    return g
  }
  s += roof(28, 806, 150, '#7A5C40') + roof(196, 762, 176, '#8C6A4A') + roof(392, 820, 160, '#7A5C40')
  s += `<rect x='452' y='620' width='44' height='220' fill='#6E5138'/><path d='M444 620 L474 556 L504 620 Z' fill='#4A3524'/><rect x='466' y='656' width='16' height='30' fill='#FFD9A0'/>`
  // 探入的花枝（左上）与窗台盆栽剪影（下）
  s += `<path d='M0 120 Q90 160 150 238 M0 190 Q70 214 118 268' stroke='#4A3524' stroke-width='7' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 26; i++) {
    const t = rnd(), x = t * 168, y = 118 + t * 150 + (rnd() - 0.5) * 72
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(7 + rnd() * 10)}' fill='${rnd() > 0.45 ? accent : '#E8B4B8'}' opacity='${r1(0.65 + rnd() * 0.35)}'/>`
    s += `<ellipse cx='${r1(x + 14)}' cy='${r1(y + 10)}' rx='13' ry='6' fill='#5B7B5E' opacity='0.9' transform='rotate(32 ${r1(x + 14)} ${r1(y + 10)})'/>`
  }
  s += `<rect x='0' y='986' width='600' height='54' fill='#3A2A1E'/>`
  s += `<path d='M96 986 h72 l-10 -52 h-52 Z' fill='#A95C48'/>`
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.3
    s += `<path d='M132 934 Q${r1(132 + Math.cos(a) * 34)} ${r1(934 + Math.sin(a) * 40)} ${r1(132 + Math.cos(a) * 54)} ${r1(934 + Math.sin(a) * 64)}' stroke='#3E5A46' stroke-width='6' fill='none' stroke-linecap='round'/>`
  }
  // 猫坐在窗台右
  s += `<g fill='#2E2118'><ellipse cx='452' cy='956' rx='46' ry='34'/><circle cx='486' cy='916' r='24'/>`
  s += `<path d='M468 900 l-4 -22 l18 12 Z M494 898 l6 -22 l14 16 Z'/>`
  s += `<path d='M412 972 q-44 6 -52 -26' stroke='#2E2118' stroke-width='11' fill='none' stroke-linecap='round'/></g>`
  s += `</g><path d='M6 1034 L6 300 A294 294 0 0 1 594 300 L594 1034' fill='none' stroke='${accent}' stroke-width='5' opacity='0.65'/>`
  return uri(600, 1040, s)
}

// ── simple B：simple-tag-row 标签架小景（250×190，透明）─────────
export function tagShelfArt(accent: string, ink: string): string {
  const rnd = seeded(27)
  let s = ''
  // 两层架板
  s += `<rect x='8' y='86' width='234' height='9' fill='${ink}'/><rect x='8' y='172' width='234' height='9' fill='${ink}'/>`
  // 书脊（上层）
  const cols = [accent, '#0D9488', '#E8B14C', '#B5452E', '#5B7B5E', accent, '#8C6A4A']
  let x = 18
  cols.forEach((c, i) => {
    const w = 20 + (i % 3) * 5, h = 56 + (i % 4) * 6
    s += `<g transform='rotate(${i === 6 ? 9 : 0} ${x + w / 2} 86)'><rect x='${x}' y='${86 - h}' width='${w}' height='${h}' fill='${c}'/>`
    s += `<rect x='${x + 4}' y='${86 - h + 9}' width='${w - 8}' height='5' fill='#FFFFFF' opacity='0.75'/>`
    s += `<rect x='${x + 4}' y='${86 - 16}' width='${w - 8}' height='4' fill='#FFFFFF' opacity='0.5'/></g>`
    x += w + 5
  })
  // 吊牌（下层悬挂）
  for (let i = 0; i < 4; i++) {
    const tx = 26 + i * 56, ty = 112 + (i % 2) * 10
    s += `<line x1='${tx + 20}' y1='95' x2='${tx + 20}' y2='${ty}' stroke='${ink}' stroke-width='2.4' stroke-dasharray='4 4' opacity='0.6'/>`
    s += `<g transform='rotate(${(i - 1.5) * 5} ${tx + 20} ${ty})'><path d='M${tx} ${ty + 8} L${tx + 14} ${ty} L${tx + 44} ${ty} L${tx + 44} ${ty + 44} L${tx} ${ty + 44} Z' fill='${i === 1 ? accent : '#FFFFFF'}' stroke='${ink}' stroke-width='2.4'/>`
    s += `<circle cx='${tx + 13}' cy='${ty + 9}' r='4' fill='none' stroke='${ink}' stroke-width='2.2'/>`
    s += `<rect x='${tx + 9}' y='${ty + 22}' width='26' height='5' fill='${i === 1 ? '#FFFFFF' : ink}' opacity='0.65'/><rect x='${tx + 9}' y='${ty + 32}' width='17' height='4' fill='${i === 1 ? '#FFFFFF' : ink}' opacity='0.45'/></g>`
  }
  for (let i = 0; i < 64; i++) {
    const x = rnd() * 250, y = rnd() * 190
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 7 + rnd() * 15)}' y2='${r1(y + (rnd() - 0.5) * 5)}' stroke='${ink}' stroke-width='1.1' opacity='${r1(0.07 + rnd() * 0.14)}'/>`
  }
  for (let i = 0; i < 18; i++) s += `<circle cx='${r1(rnd() * 250)}' cy='${r1(rnd() * 190)}' r='${r1(1 + rnd() * 1.8)}' fill='${ink}' opacity='${r1(0.1 + rnd() * 0.2)}'/>`
  return uri(250, 190, s)
}

// ── simple B：st-05-capsule-ui 三卡真控件图标（904×90，透明）────
export function capsuleIconsArt(accent: string, ink: string): string {
  let s = ''
  // 卡 A：搜索胶囊
  s += `<rect x='28' y='22' width='196' height='48' rx='24' fill='none' stroke='${ink}' stroke-width='4'/>`
  s += `<circle cx='62' cy='46' r='13' fill='none' stroke='${accent}' stroke-width='5'/><line x1='72' y1='56' x2='86' y2='70' stroke='${accent}' stroke-width='6' stroke-linecap='round'/>`
  s += `<rect x='98' y='40' width='86' height='11' rx='5.5' fill='${ink}' opacity='0.4'/>`
  // 卡 B：开关
  s += `<rect x='380' y='20' width='128' height='54' rx='27' fill='${accent}'/><circle cx='478' cy='47' r='21' fill='#FFFFFF'/>`
  s += `<path d='M468 47 l7 7 l13 -14' stroke='${accent}' stroke-width='5' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<rect x='532' y='30' width='64' height='10' rx='5' fill='${ink}' opacity='0.45'/><rect x='532' y='50' width='44' height='10' rx='5' fill='${ink}' opacity='0.28'/>`
  // 卡 C：支付按钮 + 卡片
  s += `<rect x='652' y='18' width='150' height='56' rx='28' fill='${ink}'/>`
  s += `<rect x='676' y='38' width='64' height='13' rx='6.5' fill='#FFFFFF'/><path d='M756 32 l16 13 l-16 13' stroke='#FFFFFF' stroke-width='6' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<rect x='818' y='24' width='62' height='44' rx='8' fill='none' stroke='${accent}' stroke-width='4'/><rect x='818' y='36' width='62' height='9' fill='${accent}' opacity='0.8'/>`
  for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 44; cI++)
    s += `<circle cx='${14 + cI * 20.4}' cy='${14 + rI * 31}' r='1.9' fill='${ink}' opacity='0.14'/>`
  for (let i = 0; i < 12; i++) s += `<rect x='${36 + i * 17}' y='78' width='9' height='4' rx='2' fill='${i % 3 === 0 ? accent : ink}' opacity='${i % 3 === 0 ? 0.85 : 0.3}'/>`
  for (let i = 0; i < 10; i++) s += `<circle cx='${392 + i * 21}' cy='82' r='3.2' fill='${i < 7 ? accent : ink}' opacity='${i < 7 ? 0.9 : 0.28}'/>`
  for (let i = 0; i < 8; i++) s += `<rect x='${664 + i * 27}' y='80' width='16' height='5' rx='2.5' fill='${i % 2 ? ink : accent}' opacity='${i % 2 ? 0.3 : 0.8}'/>`
  return uri(904, 90, s)
}

// ── knowledge B：hy4-orbit-graph 轨道细节层（720×720，透明）─────
export function orbitDetailArt(ring: string, core: string, node: string): string {
  const rnd = seeded(42)
  let s = ''
  // 倾斜椭圆轨道与刻度
  ;[0, 32, -28].forEach((rot, i) => {
    s += `<ellipse cx='360' cy='360' rx='${330 - i * 66}' ry='${(330 - i * 66) * 0.42}' fill='none' stroke='${ring}' stroke-width='2.4' stroke-dasharray='${i === 0 ? '3 9' : 'none'}' opacity='${0.75 - i * 0.16}' transform='rotate(${rot} 360 360)'/>`
  })
  for (let i = 0; i < 72; i++) {
    const a = (Math.PI * 2 * i) / 72, long = i % 6 === 0
    const rA = 344, rB = long ? 322 : 334
    s += `<line x1='${r1(360 + Math.cos(a) * rA)}' y1='${r1(360 + Math.sin(a) * rA)}' x2='${r1(360 + Math.cos(a) * rB)}' y2='${r1(360 + Math.sin(a) * rB)}' stroke='${ring}' stroke-width='${long ? 3 : 1.8}' opacity='0.55'/>`
  }
  // 节点小卫星：圆点 + 太阳能板
  const sat = (x: number, y: number, col: string) => {
    let g = `<rect x='${x - 46}' y='${y - 9}' width='30' height='18' fill='${ring}' opacity='0.85'/><rect x='${x + 16}' y='${y - 9}' width='30' height='18' fill='${ring}' opacity='0.85'/>`
    for (let i = 1; i < 3; i++) g += `<line x1='${x - 46 + i * 10}' y1='${y - 9}' x2='${x - 46 + i * 10}' y2='${y + 9}' stroke='#0C1424' stroke-width='2'/><line x1='${x + 16 + i * 10}' y1='${y - 9}' x2='${x + 16 + i * 10}' y2='${y + 9}' stroke='#0C1424' stroke-width='2'/>`
    g += `<circle cx='${x}' cy='${y}' r='15' fill='${col}' stroke='#0C1424' stroke-width='3'/>`
    return g
  }
  s += sat(616, 208, node) + sat(128, 492, ring) + sat(520, 588, node)
  // 连线与数据点云
  s += `<path d='M616 208 L430 320 M128 492 L292 404 M520 588 L410 428' stroke='${ring}' stroke-width='2.2' stroke-dasharray='6 7' opacity='0.65'/>`
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, rad = 120 + rnd() * 230
    const x = 360 + Math.cos(a) * rad, y = 360 + Math.sin(a) * rad * 0.92
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rnd() * 3)}' fill='${rnd() > 0.78 ? core : ring}' opacity='${r1(0.24 + rnd() * 0.6)}'/>`
  }
  // 核心光晕环（模板核心圆之下）
  s += `<circle cx='360' cy='360' r='74' fill='${core}' opacity='0.16'/><circle cx='360' cy='360' r='58' fill='none' stroke='${core}' stroke-width='2.6' stroke-dasharray='8 8' opacity='0.8'/>`
  return uri(720, 720, s)
}

// ── knowledge B：knowledge-anatomy-explode 手冲壶分解（504×703）─
// 六件自上而下与模板引线点对齐：盖/鹅颈/壶身/把手/温度计/底座。
export function kettleExplodeArt(ink: string, accent: string, accent2: string, accent3: string): string {
  const rnd = seeded(707)
  let s = `<rect width='504' height='703' fill='#FFFDF7'/>`
  // 图纸格与回转轴
  for (let x = 42; x < 504; x += 42) s += `<line x1='${x}' y1='0' x2='${x}' y2='703' stroke='${ink}' stroke-width='1' opacity='0.07'/>`
  for (let y = 42; y < 703; y += 42) s += `<line x1='0' y1='${y}' x2='504' y2='${y}' stroke='${ink}' stroke-width='1' opacity='0.07'/>`
  s += `<line x1='252' y1='14' x2='252' y2='690' stroke='${accent}' stroke-width='2.2' stroke-dasharray='14 7 3 7' opacity='0.75'/>`
  const hatch = (x: number, y: number, w: number, h: number, col: string) => {
    let g = ''
    for (let i = 0; i < w / 13; i++) g += `<line x1='${r1(x + i * 13)}' y1='${y + h}' x2='${r1(x + i * 13 + h * 0.5)}' y2='${y}' stroke='${col}' stroke-width='1.6' opacity='0.34'/>`
    return g
  }
  // 01 壶盖（y≈36）
  s += `<path d='M176 62 Q252 8 328 62 L318 78 L186 78 Z' fill='#D8D2C4' stroke='${ink}' stroke-width='3.4'/>`
  s += `<circle cx='252' cy='26' r='14' fill='${accent}' stroke='${ink}' stroke-width='3'/>`
  s += `<rect x='180' y='78' width='144' height='12' fill='${ink}' opacity='0.85'/>`
  s += hatch(196, 44, 112, 26, ink)
  // 02 鹅颈壶嘴（y≈141）单独悬置
  s += `<path d='M196 210 Q140 196 146 138 Q150 92 224 84 Q268 80 292 104 L272 128 Q238 106 204 116 Q176 124 178 156 Q180 184 214 192 Z' fill='#C9C2B2' stroke='${ink}' stroke-width='3.4'/>`
  s += `<ellipse cx='284' cy='112' rx='18' ry='10' fill='${ink}' transform='rotate(42 284 112)'/>`
  s += `<path d='M168 182 Q150 136 202 116' stroke='${accent2}' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.85'/>`
  s += `<circle cx='352' cy='142' r='30' fill='none' stroke='${accent2}' stroke-width='3' stroke-dasharray='6 6'/>`
  s += `<path d='M336 142 h32 M352 126 v32' stroke='${accent2}' stroke-width='3'/>`
  // 03 壶身（y≈280）：梯形身、水位、刻度、蒸汽
  s += `<path d='M182 238 L322 238 L352 402 Q252 428 152 402 Z' fill='#E3DCCB' stroke='${ink}' stroke-width='4'/>`
  s += `<path d='M156 330 L348 330 L366 402 Q252 428 138 402 Z' fill='${accent2}' opacity='0.34'/>`
  s += `<path d='M156 330 q24 -10 48 0 q24 10 48 0 q24 -10 48 0 q24 10 48 0' stroke='${accent2}' stroke-width='4' fill='none'/>`
  for (let i = 0; i < 5; i++) {
    const y = 262 + i * 32
    s += `<line x1='322' y1='${y}' x2='${i % 2 ? 340 : 348}' y2='${y}' stroke='${ink}' stroke-width='3' opacity='0.7'/>`
  }
  s += `<rect x='162' y='226' width='180' height='16' rx='7' fill='${ink}'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${216 + i * 36} 214 q-10 -18 0 -34 q10 -16 0 -30' stroke='${accent}' stroke-width='4.4' fill='none' stroke-linecap='round' opacity='${0.75 - i * 0.16}'/>`
  s += hatch(158, 372, 188, 34, ink)
  // 04 把手（y≈430）
  s += `<path d='M196 468 Q252 414 308 468 L292 492 Q252 452 212 492 Z' fill='#3A3128' stroke='${ink}' stroke-width='3'/>`
  for (let i = 0; i < 6; i++) s += `<line x1='${216 + i * 15}' y1='${458 - Math.sin(i / 5 * Math.PI) * 16}' x2='${216 + i * 15}' y2='${476 - Math.sin(i / 5 * Math.PI) * 16}' stroke='#E8DCC8' stroke-width='3' opacity='0.65'/>`
  s += `<circle cx='196' cy='476' r='11' fill='${accent3}' stroke='${ink}' stroke-width='3'/><circle cx='308' cy='476' r='11' fill='${accent3}' stroke='${ink}' stroke-width='3'/>`
  // 05 温度计（y≈513）：表盘 + 探针
  s += `<circle cx='252' cy='540' r='46' fill='#FFFFFF' stroke='${ink}' stroke-width='4'/>`
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (Math.PI * 1.5 * i) / 10
    s += `<line x1='${r1(252 + Math.cos(a) * 34)}' y1='${r1(540 + Math.sin(a) * 34)}' x2='${r1(252 + Math.cos(a) * 42)}' y2='${r1(540 + Math.sin(a) * 42)}' stroke='${i > 7 ? accent : ink}' stroke-width='${i % 5 === 0 ? 3.6 : 2.2}'/>`
  }
  s += `<line x1='252' y1='540' x2='282' y2='514' stroke='${accent}' stroke-width='5' stroke-linecap='round'/><circle cx='252' cy='540' r='7' fill='${ink}'/>`
  s += `<rect x='246' y='586' width='12' height='44' fill='#B9B0A0' stroke='${ink}' stroke-width='2.6'/><path d='M246 630 L252 646 L258 630 Z' fill='${accent}'/>`
  // 06 底座（y≈640）
  s += `<path d='M150 656 L354 656 L338 690 L166 690 Z' fill='#3A3128' stroke='${ink}' stroke-width='3.4'/>`
  s += `<ellipse cx='252' cy='656' rx='102' ry='13' fill='#57503F'/>`
  s += `<circle cx='252' cy='656' r='17' fill='${accent}' stroke='#E8DCC8' stroke-width='3'/>`
  for (let i = 0; i < 7; i++) s += `<rect x='${176 + i * 22}' y='672' width='12' height='7' rx='3' fill='#E8DCC8' opacity='0.55'/>`
  // 装配虚线连接各件
  ;[96, 212, 428, 500].forEach(y => { s += `<line x1='252' y1='${y}' x2='252' y2='${y + 22}' stroke='${ink}' stroke-width='2.6' stroke-dasharray='4 5' opacity='0.6'/>` })
  for (let i = 0; i < 30; i++) s += `<circle cx='${r1(rnd() * 504)}' cy='${r1(rnd() * 703)}' r='${r1(0.9 + rnd() * 1.7)}' fill='${ink}' opacity='${r1(0.08 + rnd() * 0.18)}'/>`
  return uri(504, 703, s)
}

// ── knowledge B：knowledge-timeline 星图红移层（1080×1920）─────
export function cosmosTimelineArt(accent: string): string {
  const rnd = seeded(1915)
  let s = stars(1080, 1920, 240, '#FFFFFF', 31)
  // 右上旋涡星系
  const gx = 856, gy = 300
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 90; i++) {
      const t = i / 90, a = arm * Math.PI + t * 4.6, rad = 16 + t * 206
      const x = gx + Math.cos(a) * rad, y = gy + Math.sin(a) * rad * 0.52
      s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(4.6 - t * 3 + rnd() * 1.6)}' fill='${rnd() > 0.72 ? '#F2B33D' : accent}' opacity='${r1(0.85 - t * 0.55)}'/>`
    }
  }
  s += `<circle cx='${gx}' cy='${gy}' r='26' fill='#FFF3D6'/><circle cx='${gx}' cy='${gy}' r='52' fill='#F2B33D' opacity='0.24'/>`
  // 膨胀箭头环（右中）
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8, cx = 880, cy = 1020
    const x1 = cx + Math.cos(a) * 66, y1 = cy + Math.sin(a) * 66
    const x2 = cx + Math.cos(a) * 118, y2 = cy + Math.sin(a) * 118
    s += `<line x1='${r1(x1)}' y1='${r1(y1)}' x2='${r1(x2)}' y2='${r1(y2)}' stroke='${accent}' stroke-width='5' stroke-linecap='round' opacity='0.8'/>`
    s += `<path d='M${r1(x2)} ${r1(y2)} l${r1(Math.cos(a + 2.65) * 22)} ${r1(Math.sin(a + 2.65) * 22)} M${r1(x2)} ${r1(y2)} l${r1(Math.cos(a - 2.65) * 22)} ${r1(Math.sin(a - 2.65) * 22)}' stroke='${accent}' stroke-width='5' stroke-linecap='round' fill='none' opacity='0.8'/>`
  }
  s += `<circle cx='880' cy='1020' r='30' fill='${accent}' opacity='0.9'/><circle cx='880' cy='1020' r='48' fill='none' stroke='${accent}' stroke-width='2.6' stroke-dasharray='7 8' opacity='0.7'/>`
  // 红移光谱带（右侧竖排，蓝到红）
  const specCols = ['#38BDF8', '#2DD4BF', '#A3E635', '#FACC15', '#FB923C', '#EF4444', '#991B1B']
  specCols.forEach((c, i) => { s += `<rect x='${952 + i * 0}' y='${1290 + i * 52}' width='72' height='44' fill='${c}' opacity='0.88'/>` })
  for (let i = 0; i < 16; i++) s += `<rect x='${956 + rnd() * 60}' y='${1294 + rnd() * 352}' width='3' height='36' fill='#0F172A' opacity='0.65'/>`
  s += `<path d='M888 1312 L944 1312 M888 1628 L944 1628' stroke='#FFFFFF' stroke-width='3.4' opacity='0.75'/>`
  // 底部望远镜剪影
  s += `<g fill='#0A1626'><path d='M690 1860 L940 1728 L972 1784 L742 1906 Z'/>`
  s += `<rect x='922' y='1706' width='66' height='34' rx='8' transform='rotate(-28 955 1723)'/>`
  s += `<path d='M800 1846 L748 1920 L792 1920 L828 1872 L884 1920 L928 1920 L856 1832 Z'/></g>`
  s += `<circle cx='668' cy='1876' r='9' fill='#F2B33D'/><path d='M668 1876 L920 1752' stroke='#F2B33D' stroke-width='2.6' stroke-dasharray='8 9' opacity='0.7'/>`
  // 节点旁的星点簇
  ;[582, 872, 1162, 1452].forEach((y, i) => {
    for (let k = 0; k < 16; k++) s += `<circle cx='${r1(760 + rnd() * 260)}' cy='${r1(y - 60 + rnd() * 130)}' r='${r1(1.4 + rnd() * 2.6)}' fill='${i === 2 ? '#FB923C' : accent}' opacity='${r1(0.3 + rnd() * 0.6)}'/>`
  })
  return uri(1080, 1920, s)
}

// ── knowledge B：knowledge-didyouknow 蜂蜜罐（600×420，透明）────
export function honeyJarArt(accent: string): string {
  const rnd = seeded(3000)
  let s = ''
  // 蜂巢背景板
  const hex = (cx: number, cy: number, r: number, col: string, op: number) => {
    let d = ''
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i + Math.PI / 6
      d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)} `
    }
    return `<path d='${d}Z' fill='${col}' opacity='${op}' stroke='#92400E' stroke-width='2.4'/>`
  }
  for (let rI = 0; rI < 5; rI++) for (let cI = 0; cI < 8; cI++) {
    const x = 52 + cI * 72 + (rI % 2) * 36, y = 46 + rI * 62
    if (Math.hypot(x - 300, y - 220) < 168) continue
    s += hex(x, y, 34, rnd() > 0.5 ? '#D97706' : '#B45309', 0.5 + rnd() * 0.4)
  }
  // 罐身与蜂蜜
  s += `<ellipse cx='300' cy='392' rx='150' ry='20' fill='#000000' opacity='0.3'/>`
  s += `<path d='M196 150 L404 150 L420 330 Q420 392 356 392 L244 392 Q180 392 180 330 Z' fill='#F6C177' opacity='0.92'/>`
  s += `<path d='M188 222 Q246 198 300 220 Q354 242 412 218 L420 330 Q420 392 356 392 L244 392 Q180 392 180 330 Z' fill='#D97706'/>`
  s += `<path d='M188 222 Q246 198 300 220 Q354 242 412 218' stroke='#FCD34D' stroke-width='9' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 26; i++) {
    const x = 206 + rnd() * 188, y = 244 + rnd() * 128
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(3 + rnd() * 8)}' fill='#FCD34D' opacity='${r1(0.3 + rnd() * 0.5)}'/>`
  }
  s += `<path d='M212 176 L204 340' stroke='#FFFFFF' stroke-width='17' opacity='0.4' stroke-linecap='round'/>`
  s += `<path d='M196 150 L404 150 L420 330 Q420 392 356 392 L244 392 Q180 392 180 330 Z' fill='none' stroke='#7C2D12' stroke-width='6'/>`
  // 罐口螺纹与木盖（斜靠）
  s += `<rect x='208' y='122' width='184' height='32' rx='9' fill='#B45309' stroke='#7C2D12' stroke-width='4'/>`
  for (let i = 0; i < 9; i++) s += `<line x1='${228 + i * 18}' y1='124' x2='${228 + i * 18}' y2='152' stroke='#7C2D12' stroke-width='3.4' opacity='0.6'/>`
  // 蜜勺斜插，蜂蜜拉丝
  s += `<line x1='368' y1='34' x2='300' y2='168' stroke='#8C6A4A' stroke-width='17' stroke-linecap='round'/>`
  for (let i = 0; i < 4; i++) s += `<ellipse cx='${r1(352 - i * 13)}' cy='${r1(66 + i * 25)}' rx='${30 - i * 3}' ry='15' fill='#B45309' stroke='#7C2D12' stroke-width='3' transform='rotate(58 ${r1(352 - i * 13)} ${r1(66 + i * 25)})'/>`
  s += `<path d='M300 168 q-6 44 2 76 q8 26 -2 44' stroke='#F59E0B' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='300' cy='300' r='11' fill='#F59E0B'/>`
  // 标签纸
  s += `<g transform='rotate(-3 300 306)'><rect x='232' y='272' width='136' height='68' rx='8' fill='#FFF7E0' stroke='#92400E' stroke-width='3'/>`
  s += hex(300, 300, 21, accent, 0.95)
  s += `<rect x='252' y='326' width='96' height='7' rx='3.5' fill='#92400E' opacity='0.65'/></g>`
  // 蜜蜂两只
  const bee = (x: number, y: number, sc: number) => {
    let g = `<g transform='translate(${x} ${y}) scale(${sc})'>`
    g += `<ellipse cx='-8' cy='-20' rx='19' ry='11' fill='#FFFFFF' opacity='0.85' transform='rotate(-28 -8 -20)'/>`
    g += `<ellipse cx='12' cy='-20' rx='17' ry='10' fill='#FFFFFF' opacity='0.7' transform='rotate(24 12 -20)'/>`
    g += `<ellipse cx='0' cy='0' rx='27' ry='19' fill='#F2B33D' stroke='#7C2D12' stroke-width='3'/>`
    g += `<path d='M-10 -17 L-6 17 M6 -18 L10 18' stroke='#3A2A1E' stroke-width='8'/>`
    g += `<circle cx='24' cy='-4' r='4' fill='#3A2A1E'/></g>`
    return g
  }
  s += bee(116, 120, 1) + bee(492, 176, 0.78)
  s += `<path d='M86 168 q40 34 84 22 M520 224 q-38 30 -80 18' stroke='#FCD34D' stroke-width='3' stroke-dasharray='2 9' fill='none' stroke-linecap='round' opacity='0.85'/>`
  for (let i = 0; i < 36; i++) s += `<circle cx='${r1(30 + rnd() * 540)}' cy='${r1(24 + rnd() * 372)}' r='${r1(1.2 + rnd() * 2.6)}' fill='#FCD34D' opacity='${r1(0.2 + rnd() * 0.45)}'/>`
  return uri(600, 420, s)
}
/** 蜂巢底带（1080×300，透明） */
export function honeycombBand(accent: string): string {
  const rnd = seeded(64)
  let s = ''
  for (let rI = 0; rI < 4; rI++) for (let cI = 0; cI < 15; cI++) {
    const x = 40 + cI * 74 + (rI % 2) * 37, y = 44 + rI * 64
    let d = ''
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i + Math.PI / 6
      d += `${i ? 'L' : 'M'}${r1(x + Math.cos(a) * 36)} ${r1(y + Math.sin(a) * 36)} `
    }
    s += `<path d='${d}Z' fill='${rnd() > 0.55 ? '#D97706' : '#92400E'}' opacity='${r1(0.28 + rnd() * 0.5)}' stroke='${accent}' stroke-width='2' stroke-opacity='0.5'/>`
  }
  for (let i = 0; i < 12; i++) {
    const x = 60 + rnd() * 960
    s += `<path d='M${r1(x)} 8 q-4 ${r1(30 + rnd() * 60)} 0 ${r1(66 + rnd() * 90)}' stroke='#F59E0B' stroke-width='${r1(4 + rnd() * 4)}' fill='none' stroke-linecap='round' opacity='0.8'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(80 + rnd() * 90)}' r='${r1(5 + rnd() * 5)}' fill='#F59E0B' opacity='0.9'/>`
  }
  return uri(1080, 300, s)
}

// ── knowledge B：knowledge-formula 星空光锥层（1080×1350）───────
export function formulaSkyArt(accent: string): string {
  const rnd = seeded(1905)
  let s = stars(1080, 1350, 190, '#FFFFFF', 77)
  // 右上恒星与光锥射向公式板
  s += `<circle cx='918' cy='168' r='58' fill='#F2B33D'/><circle cx='918' cy='168' r='98' fill='#F2B33D' opacity='0.22'/><circle cx='918' cy='168' r='146' fill='#F2B33D' opacity='0.1'/>`
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12
    s += `<line x1='${r1(918 + Math.cos(a) * 70)}' y1='${r1(168 + Math.sin(a) * 70)}' x2='${r1(918 + Math.cos(a) * (96 + (i % 2) * 30))}' y2='${r1(168 + Math.sin(a) * (96 + (i % 2) * 30))}' stroke='#F2B33D' stroke-width='6' stroke-linecap='round' opacity='0.85'/>`
  }
  s += `<path d='M872 212 L560 470 L760 540 L946 226 Z' fill='#F2B33D' opacity='0.13'/>`
  // 硬币两面（左下，呼应文案）
  s += `<circle cx='150' cy='1120' r='86' fill='#B98A2E'/><circle cx='150' cy='1120' r='86' fill='none' stroke='#F2B33D' stroke-width='5'/>`
  s += `<circle cx='150' cy='1120' r='64' fill='none' stroke='#7C5A12' stroke-width='3' stroke-dasharray='6 7'/>`
  s += `<path d='M150 1072 v96 M116 1096 h68 M116 1144 h68' stroke='#7C5A12' stroke-width='7' stroke-linecap='round'/>`
  s += `<ellipse cx='308' cy='1120' rx='34' ry='86' fill='#8C6A1E'/><ellipse cx='308' cy='1120' rx='34' ry='86' fill='none' stroke='#F2B33D' stroke-width='4'/>`
  // 轨道环与粒子
  s += `<ellipse cx='540' cy='400' rx='470' ry='150' fill='none' stroke='${accent}' stroke-width='2.6' stroke-dasharray='4 10' opacity='0.5' transform='rotate(-9 540 400)'/>`
  for (let i = 0; i < 70; i++) s += `<circle cx='${r1(rnd() * 1080)}' cy='${r1(560 + rnd() * 760)}' r='${r1(1.4 + rnd() * 3)}' fill='${rnd() > 0.7 ? '#F2B33D' : accent}' opacity='${r1(0.25 + rnd() * 0.55)}'/>`
  return uri(1080, 1350, s)
}

// ── emotional B：emotional-handwritten-letter 桌面层（1000×1000）─
export function letterDeskArt(ink: string, accent: string): string {
  const rnd = seeded(88)
  let s = ''
  // 信封斜压左下
  s += `<g transform='rotate(-7 250 880)'><rect x='36' y='786' width='428' height='188' fill='#F1E4C8' stroke='${ink}' stroke-width='3'/>`
  s += `<path d='M36 786 L250 912 L464 786' fill='none' stroke='${ink}' stroke-width='3' opacity='0.75'/>`
  s += `<rect x='392' y='806' width='52' height='42' fill='none' stroke='${accent}' stroke-width='2.6' stroke-dasharray='5 4'/>`
  s += `<circle cx='250' cy='906' r='27' fill='${accent}'/><circle cx='250' cy='906' r='18' fill='none' stroke='#FFFBEF' stroke-width='2.6' opacity='0.8'/></g>`
  // 钢笔斜放右下
  s += `<g transform='rotate(38 760 830)'><rect x='742' y='640' width='36' height='268' rx='17' fill='${ink}'/>`
  s += `<rect x='742' y='700' width='36' height='13' fill='${accent}'/><rect x='742' y='856' width='36' height='11' fill='#C9A227'/>`
  s += `<path d='M742 908 L760 974 L778 908 Z' fill='#C9A227'/><line x1='760' y1='918' x2='760' y2='958' stroke='${ink}' stroke-width='3.4'/><circle cx='760' cy='922' r='5' fill='${ink}'/></g>`
  // 干花一枝（右侧）
  s += `<path d='M906 700 Q884 560 918 430' stroke='#7A8B6F' stroke-width='6' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 16; i++) {
    const t = i / 15, x = 906 - Math.sin(t * 2.4) * 22 + (rnd() - 0.5) * 30, y = 690 - t * 252
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(9 + rnd() * 8)}' fill='${rnd() > 0.5 ? '#D9A0A8' : '#E8C4C8'}' opacity='0.92'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='3.4' fill='#B98A2E'/>`
  }
  // 邮戳双圈与波浪线（右上，压在邮票旁）
  s += `<circle cx='700' cy='238' r='74' fill='none' stroke='${accent}' stroke-width='3.4' opacity='0.62'/>`
  s += `<circle cx='700' cy='238' r='56' fill='none' stroke='${accent}' stroke-width='2.2' opacity='0.5'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M612 ${222 + i * 17} q22 -11 44 0 q22 11 44 0 q22 -11 44 0' stroke='${accent}' stroke-width='3' fill='none' opacity='0.55'/>`
  // 纸纤维与墨点
  for (let i = 0; i < 90; i++) {
    const x = 120 + rnd() * 760, y = 130 + rnd() * 740
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 7 + rnd() * 13)}' y2='${r1(y + (rnd() - 0.5) * 5)}' stroke='${ink}' stroke-width='1.2' opacity='${r1(0.06 + rnd() * 0.13)}'/>`
  }
  for (let i = 0; i < 22; i++) s += `<circle cx='${r1(140 + rnd() * 720)}' cy='${r1(160 + rnd() * 680)}' r='${r1(1 + rnd() * 2.4)}' fill='${ink}' opacity='${r1(0.16 + rnd() * 0.3)}'/>`
  return uri(1000, 1000, s)
}

// ── emotional B：emotional-midnight-blue 城市层（1000×1000）─────
export function midnightCityArt(primary: string, accent: string): string {
  const rnd = seeded(300)
  let s = stars(1000, 620, 150, primary, 41)
  // 楼群剪影与亮窗（下半）
  const buildings: Array<[number, number, number]> = [[0, 700, 150], [138, 640, 128], [254, 726, 170], [412, 668, 118], [518, 742, 156], [662, 656, 132], [782, 716, 218]]
  buildings.forEach(([x, top, w], bi) => {
    s += `<rect x='${x}' y='${top}' width='${w}' height='${1000 - top}' fill='#0A1120'/>`
    s += `<rect x='${x + w * 0.32}' y='${top - 20}' width='${w * 0.3}' height='20' fill='#0A1120'/>`
    if (bi % 2 === 0) s += `<line x1='${x + w / 2}' y1='${top - 20}' x2='${x + w / 2}' y2='${top - 58}' stroke='#0A1120' stroke-width='5'/><circle cx='${x + w / 2}' cy='${top - 62}' r='5' fill='#E11D48'/>`
    for (let rI = 0; rI < 7; rI++) for (let cI = 0; cI < Math.floor(w / 34); cI++) {
      if (rnd() > 0.3) continue
      const wx = x + 14 + cI * 34, wy = top + 22 + rI * 42
      if (wy > 972) continue
      s += `<rect x='${wx}' y='${wy}' width='17' height='24' fill='${rnd() > 0.3 ? '#FFD9A0' : accent}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
    }
  })
  // 一扇特别亮的窗：窗内人影
  s += `<rect x='566' y='790' width='58' height='78' fill='#FFE3B0'/><rect x='566' y='790' width='58' height='78' fill='none' stroke='#0A1120' stroke-width='5'/>`
  s += `<circle cx='595' cy='824' r='13' fill='#3A2A1E'/><path d='M572 868 Q595 836 618 868 Z' fill='#3A2A1E'/>`
  s += `<line x1='595' y1='790' x2='595' y2='868' stroke='#0A1120' stroke-width='4'/>`
  // 屋顶水塔与猫、晾衣绳
  s += `<g fill='#0A1120'><rect x='300' y='652' width='64' height='52'/><path d='M292 652 L332 620 L372 652 Z'/><rect x='306' y='704' width='10' height='26'/><rect x='348' y='704' width='10' height='26'/></g>`
  s += `<g fill='#050A14'><ellipse cx='742' cy='642' rx='30' ry='20'/><circle cx='766' cy='620' r='15'/><path d='M754 610 l-3 -15 l12 8 Z M772 608 l4 -15 l10 11 Z'/><path d='M716 650 q-30 4 -36 -18' stroke='#050A14' stroke-width='8' fill='none' stroke-linecap='round'/></g>`
  s += `<path d='M138 668 Q300 716 466 682' stroke='${primary}' stroke-width='2.6' fill='none' opacity='0.55'/>`
  ;[196, 262, 330].forEach((x, i) => {
    const y = 684 + Math.sin(i) * 8
    s += `<path d='M${x} ${y} h44 v${38 + i * 7} h-44 Z' fill='${i === 1 ? '#F2C49B' : primary}' opacity='0.82'/>`
  })
  // 街灯与光晕
  s += `<rect x='92' y='806' width='9' height='194' fill='#050A14'/><circle cx='96' cy='792' r='17' fill='#FFD9A0'/><circle cx='96' cy='792' r='46' fill='#FFD9A0' opacity='0.2'/>`
  return uri(1000, 1000, s)
}

// ── emotional B：emotional-music-album 黑胶盘（520×520）─────────
export function vinylDiscArt(accent: string): string {
  let s = `<circle cx='260' cy='260' r='254' fill='#101014'/>`
  for (let r = 246; r > 96; r -= 4.6) {
    s += `<circle cx='260' cy='260' r='${r}' fill='none' stroke='#FFFFFF' stroke-width='${r % 28 < 7 ? 2.4 : 1.3}' opacity='${r % 28 < 7 ? 0.2 : 0.09}'/>`
  }
  // 曲目间隔带
  ;[222, 186, 150, 118].forEach(r => { s += `<circle cx='260' cy='260' r='${r}' fill='none' stroke='#000000' stroke-width='9' opacity='0.85'/>` })
  // 反光扇面
  s += `<path d='M260 260 L470 120 A254 254 0 0 1 500 300 Z' fill='#FFFFFF' opacity='0.09'/>`
  s += `<path d='M260 260 L60 420 A254 254 0 0 1 30 250 Z' fill='#FFFFFF' opacity='0.06'/>`
  s += `<path d='M96 128 Q190 44 322 40' stroke='#FFFFFF' stroke-width='13' fill='none' stroke-linecap='round' opacity='0.28'/>`
  // 唱片标：金圈、横杠、中心孔
  s += `<circle cx='260' cy='260' r='92' fill='${accent}'/>`
  s += `<circle cx='260' cy='260' r='92' fill='none' stroke='#0E1116' stroke-width='4'/>`
  s += `<circle cx='260' cy='260' r='76' fill='none' stroke='#0E1116' stroke-width='2' opacity='0.55'/>`
  s += `<rect x='206' y='216' width='108' height='15' rx='7' fill='#0E1116'/>`
  s += `<rect x='224' y='242' width='72' height='9' rx='4.5' fill='#0E1116' opacity='0.7'/>`
  s += `<rect x='232' y='288' width='56' height='8' rx='4' fill='#0E1116' opacity='0.55'/>`
  for (let i = 0; i < 5; i++) s += `<circle cx='${228 + i * 16}' cy='312' r='3.4' fill='#0E1116' opacity='0.7'/>`
  s += `<circle cx='260' cy='260' r='15' fill='#F5F2E8' stroke='#0E1116' stroke-width='4'/>`
  // 灰尘划痕
  const rnd = seeded(33)
  for (let i = 0; i < 110; i++) {
    const a = rnd() * Math.PI * 2, rad = 104 + rnd() * 142
    const x = 260 + Math.cos(a) * rad, y = 260 + Math.sin(a) * rad
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(0.9 + rnd() * 1.7)}' fill='#FFFFFF' opacity='${r1(0.14 + rnd() * 0.3)}'/>`
  }
  return uri(520, 520, s)
}

// ── emotional B：emotional-music-tour-dates 路线图（260×420）────
export function tourRouteArt(route: string, ink: string): string {
  const rnd = seeded(66)
  let s = `<rect width='260' height='420' fill='#EFE7D6'/>`
  // 地形等高线与河流
  for (let i = 0; i < 9; i++) {
    s += `<path d='M-10 ${36 + i * 46} Q70 ${8 + i * 46} 140 ${40 + i * 46} Q210 ${70 + i * 46} 270 ${34 + i * 46}' stroke='${ink}' stroke-width='1.7' fill='none' opacity='0.16'/>`
  }
  s += `<path d='M196 0 Q160 110 206 200 Q246 282 208 420' stroke='#7FA8B8' stroke-width='13' fill='none' opacity='0.65' stroke-linecap='round'/>`
  s += `<path d='M196 0 Q160 110 206 200 Q246 282 208 420' stroke='#A8C8D4' stroke-width='5' fill='none' opacity='0.8' stroke-linecap='round'/>`
  // 山形标记
  ;[[52, 92], [96, 66], [44, 300], [88, 336]].forEach(([x, y]) => {
    s += `<path d='M${x - 24} ${y + 16} L${x} ${y - 18} L${x + 24} ${y + 16} Z' fill='none' stroke='${ink}' stroke-width='2.6' opacity='0.55'/>`
    s += `<path d='M${x - 8} ${y - 6} L${x} ${y - 18} L${x + 8} ${y - 6}' fill='none' stroke='${ink}' stroke-width='2.6' opacity='0.55'/>`
  })
  // 六城路线：虚线 + 站点 + 小旗
  const stops: Array<[number, number]> = [[196, 52], [150, 118], [74, 176], [128, 238], [84, 306], [168, 368]]
  let d = `M${stops[0][0]} ${stops[0][1]}`
  for (let i = 1; i < stops.length; i++) d += ` Q${(stops[i - 1][0] + stops[i][0]) / 2 + (i % 2 ? 34 : -30)} ${(stops[i - 1][1] + stops[i][1]) / 2} ${stops[i][0]} ${stops[i][1]}`
  s += `<path d='${d}' stroke='${route}' stroke-width='4.4' stroke-dasharray='10 8' fill='none' stroke-linecap='round'/>`
  stops.forEach(([x, y], i) => {
    const end = i === 0 || i === stops.length - 1
    s += `<circle cx='${x}' cy='${y}' r='${end ? 13 : 10}' fill='${end ? route : '#FFFFFF'}' stroke='${route}' stroke-width='4'/>`
    s += `<circle cx='${x}' cy='${y}' r='3.6' fill='${end ? '#FFFFFF' : route}'/>`
    s += `<rect x='${x + 16}' y='${y - 7}' width='${30 + (i % 3) * 9}' height='7' rx='3.5' fill='${ink}' opacity='0.62'/>`
  })
  // 小火车（路线中段）
  s += `<g transform='translate(104 204) rotate(24)'><rect x='-30' y='-13' width='60' height='26' rx='7' fill='${ink}'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='${-22 + i * 14}' y='-7' width='9' height='10' fill='#FFD9A0'/>`
  s += `<circle cx='-16' cy='16' r='6' fill='${ink}'/><circle cx='16' cy='16' r='6' fill='${ink}'/></g>`
  // 指北针
  s += `<circle cx='224' cy='382' r='24' fill='none' stroke='${ink}' stroke-width='2.4' opacity='0.65'/>`
  s += `<path d='M224 364 L232 390 L224 384 L216 390 Z' fill='${route}'/>`
  for (let i = 0; i < 56; i++) {
    const x = rnd() * 260, y = rnd() * 420
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 7 + rnd() * 16)}' y2='${r1(y + (rnd() - 0.5) * 6)}' stroke='${ink}' stroke-width='1.1' opacity='${r1(0.07 + rnd() * 0.14)}'/>`
  }
  for (let i = 0; i < 24; i++) s += `<circle cx='${r1(rnd() * 260)}' cy='${r1(rnd() * 420)}' r='${r1(0.9 + rnd() * 1.6)}' fill='${ink}' opacity='${r1(0.1 + rnd() * 0.2)}'/>`
  return uri(260, 420, s)
}

// ── emotional B：emotional-music-cassette-lyric 卡带（640×409）──
export function cassetteShellArt(shell: string, label: string, accent: string): string {
  const rnd = seeded(412)
  let s = `<rect x='8' y='8' width='624' height='393' rx='30' fill='${shell}'/>`
  s += `<rect x='8' y='8' width='624' height='393' rx='30' fill='none' stroke='#000000' stroke-width='4' opacity='0.45'/>`
  // 标签纸与彩条
  s += `<rect x='44' y='42' width='552' height='252' rx='16' fill='${label}'/>`
  s += `<rect x='44' y='42' width='552' height='44' rx='16' fill='${accent}'/>`
  s += `<rect x='44' y='70' width='552' height='16' fill='${accent}'/>`
  s += `<rect x='72' y='58' width='190' height='14' rx='7' fill='#FFFFFF' opacity='0.92'/>`
  s += `<rect x='452' y='58' width='104' height='14' rx='7' fill='#FFFFFF' opacity='0.6'/>`
  for (let i = 0; i < 3; i++) s += `<line x1='72' y1='${112 + i * 22}' x2='${300 - i * 44}' y2='${112 + i * 22}' stroke='#3A3128' stroke-width='3' opacity='0.34'/>`
  // 磁带窗：双轮、磁带、刻度
  s += `<rect x='128' y='176' width='384' height='104' rx='52' fill='#241E18'/>`
  s += `<rect x='128' y='176' width='384' height='104' rx='52' fill='none' stroke='#000000' stroke-width='4' opacity='0.5'/>`
  const reel = (cx: number, tapeR: number) => {
    let g = `<circle cx='${cx}' cy='228' r='${tapeR}' fill='#4A3524'/>`
    for (let r = tapeR - 6; r > 24; r -= 7) g += `<circle cx='${cx}' cy='228' r='${r}' fill='none' stroke='#2E2118' stroke-width='2.4' opacity='0.8'/>`
    g += `<circle cx='${cx}' cy='228' r='23' fill='#E8E0CC' stroke='#241E18' stroke-width='3.4'/>`
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + 0.4
      g += `<path d='M${r1(cx + Math.cos(a) * 7)} ${r1(228 + Math.sin(a) * 7)} L${r1(cx + Math.cos(a + 0.5) * 20)} ${r1(228 + Math.sin(a + 0.5) * 20)} L${r1(cx + Math.cos(a - 0.5) * 20)} ${r1(228 + Math.sin(a - 0.5) * 20)} Z' fill='#241E18'/>`
    }
    return g
  }
  s += reel(212, 46) + reel(428, 34)
  s += `<path d='M212 182 L428 194 M212 274 L428 262' stroke='#4A3524' stroke-width='7'/>`
  for (let i = 0; i < 9; i++) s += `<line x1='${276 + i * 11}' y1='196' x2='${276 + i * 11}' y2='${i % 4 === 0 ? 212 : 205}' stroke='#E8E0CC' stroke-width='2.6' opacity='0.75'/>`
  s += `<path d='M156 196 Q240 176 340 188' stroke='#FFFFFF' stroke-width='9' fill='none' opacity='0.2' stroke-linecap='round'/>`
  // 下部梯形区、孔洞、螺丝
  s += `<path d='M150 401 L206 318 L434 318 L490 401 Z' fill='#000000' opacity='0.28'/>`
  s += `<circle cx='252' cy='362' r='17' fill='#14100C'/><circle cx='388' cy='362' r='17' fill='#14100C'/>`
  s += `<rect x='300' y='348' width='40' height='26' rx='6' fill='#14100C'/>`
  ;[[40, 40], [600, 40], [40, 369], [600, 369], [320, 34]].forEach(([x, y]) => {
    s += `<circle cx='${x}' cy='${y}' r='11' fill='#8A8577' stroke='#241E18' stroke-width='2.6'/>`
    s += `<path d='M${x - 7} ${y} h14 M${x} ${y - 7} v14' stroke='#241E18' stroke-width='3'/>`
  })
  // 磨损划痕
  for (let i = 0; i < 30; i++) {
    const x = 56 + rnd() * 528, y = 306 + rnd() * 82
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 14 + rnd() * 40)}' y2='${r1(y + (rnd() - 0.5) * 7)}' stroke='#FFFFFF' stroke-width='1.5' opacity='${r1(0.06 + rnd() * 0.15)}'/>`
  }
  for (let i = 0; i < 40; i++) {
    const x = rnd() * 640, y = rnd() * 409
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 12 + rnd() * 42)}' y2='${r1(y + (rnd() - 0.5) * 9)}' stroke='#FFFFFF' stroke-width='1.6' opacity='${r1(0.07 + rnd() * 0.17)}'/>`
  }
  return uri(640, 409, s)
}

// ── emotional B：emotional-city-neon 城市实景层（1000×1000）─────
export function neonCityArt(primary: string, accent: string, extra: string): string {
  const rnd = seeded(2347)
  let s = ''
  // 楼群（下半）与亮窗
  const buildings: Array<[number, number, number, string]> = [[0, 512, 168, '#0D0D18'], [156, 592, 140, '#101020'], [284, 540, 180, '#0B0B16'], [452, 618, 132, '#0E0E1C'], [572, 556, 176, '#0B0B16'], [736, 602, 128, '#101020'], [852, 526, 148, '#0D0D18']]
  buildings.forEach(([x, top, w, col]) => {
    s += `<rect x='${x}' y='${top}' width='${w}' height='${1000 - top}' fill='${col}'/>`
    for (let rI = 0; rI < 8; rI++) for (let cI = 0; cI < Math.floor(w / 36); cI++) {
      if (rnd() > 0.34) continue
      const wx = x + 15 + cI * 36, wy = top + 24 + rI * 46
      if (wy > 900) continue
      s += `<rect x='${wx}' y='${wy}' width='18' height='25' fill='${rnd() > 0.42 ? '#FFD9A0' : extra}' opacity='${r1(0.45 + rnd() * 0.55)}'/>`
    }
  })
  // 竖招牌：发光边框 + 抽象横杠（不写伪字）
  const sign = (x: number, y: number, h: number, col: string) => {
    let g = `<rect x='${x}' y='${y}' width='54' height='${h}' rx='9' fill='#0A0A12' stroke='${col}' stroke-width='4.4'/>`
    g += `<rect x='${x}' y='${y}' width='54' height='${h}' rx='9' fill='none' stroke='${col}' stroke-width='11' opacity='0.22'/>`
    for (let i = 0; i < Math.floor(h / 44); i++) g += `<rect x='${x + 13}' y='${y + 18 + i * 44}' width='28' height='9' rx='4.5' fill='${col}'/>`
    return g
  }
  s += sign(196, 600, 196, primary) + sign(646, 636, 158, accent) + sign(888, 612, 216, extra)
  // 横招牌与灯箱
  s += `<rect x='330' y='700' width='210' height='52' rx='10' fill='#0A0A12' stroke='${accent}' stroke-width='4'/>`
  s += `<rect x='352' y='719' width='118' height='13' rx='6.5' fill='${accent}'/><circle cx='508' cy='726' r='11' fill='${primary}'/>`
  // 街道、湿地反光、斑马线
  s += `<path d='M0 1000 L0 902 L1000 902 L1000 1000 Z' fill='#07070F'/>`
  for (let i = 0; i < 60; i++) {
    const x = rnd() * 1000, y = 910 + rnd() * 80
    s += `<path d='M${r1(x)} ${r1(y)} h${r1(18 + rnd() * 64)}' stroke='${[primary, accent, extra][i % 3]}' stroke-width='${r1(2.4 + rnd() * 3)}' opacity='${r1(0.2 + rnd() * 0.5)}' stroke-linecap='round'/>`
  }
  for (let i = 0; i < 6; i++) s += `<path d='M${120 + i * 132} 1000 L${168 + i * 132} 928 L${216 + i * 132} 928 L${196 + i * 132} 1000 Z' fill='#E8E4DA' opacity='0.34'/>`
  // 撑伞的孤身人 + 倒影
  s += `<path d='M430 828 Q500 762 570 828 Q535 806 500 828 Q465 806 430 828 Z' fill='#05050C'/>`
  s += `<line x1='500' y1='792' x2='500' y2='884' stroke='#05050C' stroke-width='7'/>`
  s += person(500, 968, 138, '#05050C', true)
  s += `<ellipse cx='500' cy='978' rx='86' ry='13' fill='${primary}' opacity='0.22'/>`
  // 红绿灯
  s += `<rect x='96' y='742' width='10' height='170' fill='#05050C'/><rect x='76' y='668' width='50' height='92' rx='10' fill='#05050C'/>`
  s += `<circle cx='101' cy='690' r='12' fill='#E11D48'/><circle cx='101' cy='722' r='12' fill='#3A3A4A'/><circle cx='101' cy='754' r='12' fill='#2DD4BF' opacity='0.9'/>`
  return uri(1000, 1000, s)
}

// ── emotional B：hy-handpan-resonance 手碟盘面（640×640）────────
export function handpanDiscArt(metal: string, glow: string, accent: string): string {
  const rnd = seeded(432)
  let s = `<circle cx='320' cy='320' r='312' fill='#232B3A'/>`
  s += `<circle cx='320' cy='320' r='312' fill='none' stroke='${metal}' stroke-width='5' opacity='0.8'/>`
  // 锤打肌理：同心弧纹
  for (let r = 300; r > 60; r -= 13) {
    s += `<circle cx='320' cy='320' r='${r}' fill='none' stroke='${metal}' stroke-width='1.8' opacity='${r % 39 < 13 ? 0.34 : 0.16}'/>`
  }
  for (let i = 0; i < 220; i++) {
    const a = rnd() * Math.PI * 2, rad = 66 + rnd() * 238
    const x = 320 + Math.cos(a) * rad, y = 320 + Math.sin(a) * rad
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(5 + rnd() * 11)}' ry='${r1(3 + rnd() * 6)}' fill='${rnd() > 0.5 ? '#FFFFFF' : '#0B1020'}' opacity='${r1(0.05 + rnd() * 0.12)}' transform='rotate(${r1(a * 57.3)} ${r1(x)} ${r1(y)})'/>`
  }
  // 中央 Ding
  s += `<circle cx='320' cy='320' r='62' fill='#2E3850' stroke='${metal}' stroke-width='3.4'/>`
  s += `<circle cx='320' cy='320' r='40' fill='#39466A'/><ellipse cx='304' cy='302' rx='20' ry='12' fill='#FFFFFF' opacity='0.3' transform='rotate(-32 304 302)'/>`
  s += `<circle cx='320' cy='320' r='62' fill='none' stroke='${glow}' stroke-width='2.6' stroke-dasharray='7 9' opacity='0.75'/>`
  // 八个音区：椭圆凹陷 + 内圈 + 敲击点
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8 - Math.PI / 2
    const x = 320 + Math.cos(a) * 196, y = 320 + Math.sin(a) * 196
    const rot = a * 57.3 + 90
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='66' ry='48' fill='#1A2233' stroke='${metal}' stroke-width='3.2' transform='rotate(${r1(rot)} ${r1(x)} ${r1(y)})'/>`
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='46' ry='31' fill='#2A3550' transform='rotate(${r1(rot)} ${r1(x)} ${r1(y)})'/>`
    s += `<ellipse cx='${r1(x - 12)}' cy='${r1(y - 10)}' rx='20' ry='11' fill='#FFFFFF' opacity='0.24' transform='rotate(${r1(rot - 24)} ${r1(x - 12)} ${r1(y - 10)})'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='7' fill='${i === 0 ? accent : metal}' opacity='0.95'/>`
    // 音区间的小凹点
    const a2 = a + Math.PI / 8
    s += `<circle cx='${r1(320 + Math.cos(a2) * 252)}' cy='${r1(320 + Math.sin(a2) * 252)}' r='13' fill='#1A2233' stroke='${metal}' stroke-width='2.4' opacity='0.9'/>`
  }
  // 盘缘光与一圈刻字式刻度
  s += `<path d='M84 180 Q200 44 380 30' stroke='#FFFFFF' stroke-width='15' fill='none' stroke-linecap='round' opacity='0.22'/>`
  for (let i = 0; i < 36; i++) {
    const a = (Math.PI * 2 * i) / 36
    s += `<line x1='${r1(320 + Math.cos(a) * 292)}' y1='${r1(320 + Math.sin(a) * 292)}' x2='${r1(320 + Math.cos(a) * 304)}' y2='${r1(320 + Math.sin(a) * 304)}' stroke='${accent}' stroke-width='2.6' opacity='0.55'/>`
  }
  return uri(640, 640, s)
}

// ── emotional B：st-dusk-layers 真山脊层（1080×1350，透明）─────
export function duskRidgeArt(layer1: string, layer2: string, layer3: string, glow: string): string {
  const rnd = seeded(1842)
  let s = ''
  const ridge = (baseY: number, amp: number, col: string, op: number, seed: number) => {
    const r = seeded(seed)
    let d = `M0 ${baseY + (r() - 0.5) * amp}`
    for (let x = 60; x <= 1080; x += 60) d += ` L${x} ${r1(baseY - Math.abs(Math.sin(x / 170 + seed)) * amp - r() * amp * 0.4)}`
    d += ` L1080 1350 L0 1350 Z`
    return `<path d='${d}' fill='${col}' opacity='${op}'/>`
  }
  s += ridge(900, 168, layer1, 0.88, 3)
  // 远岭松林点
  for (let i = 0; i < 30; i++) s += pine(20 + rnd() * 1040, 872 + rnd() * 60, 40 + rnd() * 52, layer2, 0.75)
  s += ridge(1030, 168, layer2, 0.96, 7)
  for (let i = 0; i < 24; i++) s += pine(16 + rnd() * 1048, 1006 + rnd() * 70, 58 + rnd() * 72, layer3, 0.9)
  s += ridge(1176, 142, layer3, 1, 11)
  // 山谷村落灯火与小路
  for (let i = 0; i < 64; i++) {
    const x = 120 + rnd() * 840, y = 1040 + rnd() * 170
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(2.6 + rnd() * 3.4)}' fill='${glow}' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
    if (rnd() > 0.62) s += `<rect x='${r1(x - 9)}' y='${r1(y + 5)}' width='18' height='11' fill='#140E24' opacity='0.85'/>`
  }
  s += `<path d='M470 1350 Q540 1230 512 1146 Q492 1082 560 1024' stroke='${glow}' stroke-width='5' stroke-dasharray='3 13' fill='none' stroke-linecap='round' opacity='0.8'/>`
  // 前景松枝剪影（左下）
  s += pine(64, 1350, 330, '#140E24') + pine(1016, 1350, 380, '#140E24')
  for (let i = 0; i < 10; i++) s += grass(90 + rnd() * 900, 1350, 52 + rnd() * 44, '#140E24', 900 + i, 8)
  // 归鸟
  s += birds([[250, 560, 24], [330, 520, 18], [760, 540, 20], [838, 500, 15]], '#2A1B4A', 0.85)
  return uri(1080, 1350, s)
}
