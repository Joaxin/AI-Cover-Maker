// src/core/templates/_fx/artF.ts
// F 组模板重做（art / pixel / business 共 12 张）的 SVG 插画主体。
// 每张一幅可辨认的场景/器物：泼彩画布、分形递归、折纸鹤、玫瑰窗、软陶器物、
// 纸雕山河、水彩锦鲤、撕纸拼贴、像素地牢、徒步背包、烫金牡丹瓶、烫金星盘。
// 走 image 元素 data URI 通道；颜色取各模板默认 preset 色板，preset 均同色族。
// # 在 data URI 中统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10
type Pt = [number, number]
const pts = (list: Pt[]) => list.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')
const poly = (list: Pt[], fill: string, extra = '') => `<polygon points='${pts(list)}' fill='${fill}' ${extra}/>`
const circ = (cx: number, cy: number, r: number, fill: string, extra = '') =>
  `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r)}' fill='${fill}' ${extra}/>`
const stroke = (d: string, color: string, w: number, extra = '') =>
  `<path d='${d}' stroke='${color}' stroke-width='${w}' fill='none' stroke-linecap='round' stroke-linejoin='round' ${extra}/>`
/** 一组小圆点合并成单条 path（省体积）：以小弧段画圆 */
function dotField(dots: Array<[number, number, number]>, fill: string, opacity: number): string {
  // 按半径分桶，用圆头短线段画点，体积约为逐个 circle 的三分之一
  const buckets = new Map<number, string>()
  for (const [x, y, r] of dots) {
    const key = Math.max(1, Math.round(r * 2) / 2)
    buckets.set(key, (buckets.get(key) || '') + `M${r1(x)} ${r1(y)}h.1`)
  }
  let s = ''
  for (const [r, d] of buckets) {
    s += `<path d='${d}' stroke='${fill}' stroke-width='${r1(r * 2)}' stroke-linecap='round' fill='none' opacity='${opacity}'/>`
  }
  return s
}
/** 种子散点 */
function scatter(seed: number, n: number, x0: number, y0: number, w: number, h: number, rMin: number, rMax: number): Array<[number, number, number]> {
  const rnd = seeded(seed)
  const out: Array<[number, number, number]> = []
  for (let i = 0; i < n; i++) out.push([x0 + rnd() * w, y0 + rnd() * h, rMin + rnd() * (rMax - rMin)])
  return out
}

// ── 1. art-paint-splash 泼彩画廊（1000×1000）──────────────────────
// 夜馆墙上一幅带框的泼彩画：红蓝黄黑的挥洒笔触、流淌与飞溅；
// 画框下沿搁着调色盘与两支画笔、挤瘪的颜料管，地面有投影。
export function splashArt(): string {
  const W = 1000, H = 1000
  const red = '#D92B3A', blue = '#2456C8', yellow = '#E8B33D', cream = '#F2EAD8', ink = '#1B1712'
  let s = ''
  // 墙面：竖向挂画轨道 + 射灯光锥（同色系明暗，非光斑）
  s += `<rect x='0' y='0' width='1000' height='712' fill='#1D1915'/>`
  s += `<rect x='0' y='712' width='1000' height='288' fill='#141110'/>`
  s += `<line x1='0' y1='712' x2='1000' y2='712' stroke='#3A322A' stroke-width='3'/>`
  for (const x of [210, 500, 790]) {
    s += `<rect x='${x - 26}' y='26' width='52' height='16' rx='6' fill='#0D0B09'/>`
    s += `<path d='M${x - 18} 44 L${x + 18} 44 L${x + 190} 660 L${x - 190} 660 Z' fill='#F2EAD8' opacity='0.05'/>`
    s += `<line x1='${x}' y1='42' x2='${x}' y2='92' stroke='#4A4036' stroke-width='3'/>`
  }
  // 地板木纹
  const rndF = seeded(17)
  for (let i = 0; i < 26; i++) {
    const y = 730 + i * 11 + rndF() * 5
    s += `<path d='M0 ${r1(y)} Q500 ${r1(y + 8)} 1000 ${r1(y)}' stroke='#241D17' stroke-width='2' fill='none'/>`
  }
  // 画框投影 + 木框 + 内衬
  s += `<rect x='128' y='128' width='744' height='584' fill='#000000' opacity='0.55'/>`
  s += `<rect x='104' y='96' width='744' height='584' fill='#4A3826'/>`
  s += `<rect x='118' y='110' width='716' height='556' fill='#6B5138'/>`
  s += `<rect x='134' y='126' width='684' height='524' fill='#EFE6D2'/>`
  // 画布织纹
  let weave = ''
  for (let x = 146; x < 818; x += 14) weave += `M${x} 126 V650 `
  for (let y = 138; y < 650; y += 14) weave += `M134 ${y} H818 `
  s += `<path d='${weave}' stroke='#D8CBB0' stroke-width='1' opacity='0.5'/>`
  // 泼彩主体：大挥洒弧（红）、横扫（蓝）、刮刀块面（黄/黑）、流淌、飞溅
  const brush = (d: string, color: string, w: number, op: number) => stroke(d, color, w, `opacity='${op}'`)
  s += brush('M196 540 C300 300 470 190 700 214', red, 74, 0.92)
  s += brush('M210 566 C330 360 500 250 712 268', red, 30, 0.75)
  s += brush('M176 420 C360 470 560 420 776 330', blue, 58, 0.9)
  s += brush('M200 468 C380 512 580 466 760 392', blue, 22, 0.7)
  s += brush('M250 240 C420 300 560 300 742 470', yellow, 40, 0.88)
  s += brush('M300 600 C460 540 620 560 760 590', ink, 34, 0.85)
  s += brush('M240 330 C330 260 430 250 520 300', ink, 18, 0.7)
  // 刮刀平涂块面（带刀痕条纹）
  const knife = (x: number, y: number, w: number, h: number, rot: number, color: string) => {
    let g = `<g transform='rotate(${rot} ${x + w / 2} ${y + h / 2})'>`
    g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${color}' opacity='0.9'/>`
    for (let i = 1; i < 6; i++) g += `<line x1='${x + 6}' y1='${r1(y + (h * i) / 6)}' x2='${x + w - 6}' y2='${r1(y + (h * i) / 6)}' stroke='#EFE6D2' stroke-width='2' opacity='0.35'/>`
    return g + '</g>'
  }
  s += knife(560, 150, 210, 74, -7, blue)
  s += knife(168, 150, 170, 62, 5, yellow)
  s += knife(620, 520, 180, 66, 4, red)
  // 流淌滴落
  const drip = (x: number, y: number, len: number, color: string, w: number) =>
    stroke(`M${x} ${y} C${x - 3} ${y + len * 0.4} ${x + 3} ${y + len * 0.7} ${x} ${y + len}`, color, w, `opacity='0.85'`) +
    circ(x, y + len + w * 0.7, w * 0.85, color, `opacity='0.85'`)
  s += drip(330, 372, 168, red, 9) + drip(486, 300, 220, red, 7) + drip(640, 262, 140, blue, 8)
  s += drip(420, 452, 130, blue, 6) + drip(724, 420, 110, yellow, 7) + drip(258, 486, 96, ink, 6)
  // 飞溅点（成簇，沿笔触方向）
  s += dotField(scatter(41, 90, 160, 140, 640, 480, 1.6, 5.5), red, 0.8)
  s += dotField(scatter(43, 80, 160, 140, 640, 480, 1.4, 4.6), blue, 0.75)
  s += dotField(scatter(47, 55, 160, 140, 640, 480, 1.2, 3.8), ink, 0.7)
  s += dotField(scatter(53, 40, 160, 140, 640, 480, 1.2, 3.4), yellow, 0.8)
  // 画布外墙面溅点（画家失手处）
  s += dotField(scatter(59, 26, 40, 120, 920, 560, 1.4, 4), cream, 0.35)
  // 画框下：调色盘（木质，带拇指孔与颜料团）+ 两支画笔
  s += `<ellipse cx='700' cy='806' rx='212' ry='30' fill='#000000' opacity='0.5'/>`
  s += `<path d='M560 742 C560 700 650 672 742 684 C836 696 884 736 868 778 C854 816 786 834 716 826 C668 820 640 800 612 806 C578 813 556 786 560 742 Z' fill='#8A6D4A'/>`
  s += `<path d='M560 742 C560 700 650 672 742 684 C836 696 884 736 868 778 C854 816 786 834 716 826 C668 820 640 800 612 806 C578 813 556 786 560 742 Z' fill='none' stroke='#5D4630' stroke-width='5'/>`
  s += `<ellipse cx='626' cy='786' rx='26' ry='15' fill='#141110'/>`
  const blobPaint = (cx: number, cy: number, r: number, color: string) =>
    circ(cx, cy, r, color) + circ(cx - r * 0.3, cy - r * 0.35, r * 0.34, '#FFFFFF', `opacity='0.35'`)
  s += blobPaint(648, 722, 30, red) + blobPaint(724, 706, 27, blue) + blobPaint(798, 728, 25, yellow)
  s += blobPaint(688, 768, 24, cream) + blobPaint(776, 782, 22, ink) + blobPaint(600, 752, 18, '#3E7A4E')
  // 画笔：木杆 + 金属箍 + 沾颜料的笔头
  const paintBrush = (x: number, y: number, rot: number, tip: string) =>
    `<g transform='rotate(${rot} ${x} ${y})'>` +
    `<rect x='${x}' y='${y - 9}' width='300' height='18' rx='9' fill='#A67C4E'/>` +
    `<rect x='${x + 288}' y='${y - 12}' width='52' height='24' fill='#C9CCD1'/>` +
    `<path d='M${x + 340} ${y - 12} L${x + 404} ${y} L${x + 340} ${y + 12} Z' fill='${tip}'/>` +
    `<line x1='${x + 14}' y1='${y - 3}' x2='${x + 280}' y2='${y - 3}' stroke='#7A5836' stroke-width='3' opacity='0.7'/></g>`
  s += paintBrush(150, 806, -9, red)
  s += paintBrush(196, 866, 4, blue)
  // 挤瘪的颜料管（左下）
  const tube = (x: number, y: number, rot: number, color: string) =>
    `<g transform='rotate(${rot} ${x} ${y})'>` +
    `<path d='M${x} ${y} h150 l22 14 v34 l-22 14 h-150 Z' fill='#E8E2D4'/>` +
    `<rect x='${x + 16}' y='${y + 10}' width='92' height='46' fill='${color}'/>` +
    `<rect x='${x + 172}' y='${y + 18}' width='26' height='30' fill='#3A3630'/>` +
    `<path d='M${x + 30} ${y + 4} q10 28 0 58 M${x + 122} ${y + 4} q-8 28 0 58' stroke='#B9AE97' stroke-width='4' fill='none'/></g>`
  s += tube(120, 884, -6, red)
  s += tube(330, 906, 3, yellow)
  return uri(W, H, s)
}

// ── 2. cm-fractal 分形绽放（1920×1080）────────────────────────────
// 真分形：右侧一棵递归分叉的蕨形花树（每枝一分为二、转角与缩比恒定，
// 枝端开花），左下角一枚 Koch 雪花、右上角一枚 Sierpinski 三角，
// 三个自相似系统同框；深绿底 + 琥珀/鼠尾草/砖红，无紫粉光斑。
export function fractalArt(): string {
  const W = 1920, H = 1080
  const amber = '#E8B33D', sage = '#8FB573', coral = '#E4572E', cream = '#F0EAD6'
  let s = ''
  // 背景：极淡的同心刻度圈（坐标纸感）
  for (let i = 1; i <= 5; i++) {
    s += `<circle cx='1400' cy='560' r='${i * 118}' fill='none' stroke='${cream}' stroke-width='1.5' opacity='${r1(0.13 - i * 0.018)}'/>`
  }
  for (let a = 0; a < 24; a++) {
    const t = (a * Math.PI) / 12
    s += `<line x1='${r1(1400 + Math.cos(t) * 560)}' y1='${r1(560 + Math.sin(t) * 560)}' x2='${r1(1400 + Math.cos(t) * 588)}' y2='${r1(560 + Math.sin(t) * 588)}' stroke='${cream}' stroke-width='2' opacity='0.16'/>`
  }
  // 递归分叉：按深度收集线段，合并成 path；枝端收集花点
  const segs: string[] = Array.from({ length: 11 }, () => '')
  const tips: Array<[number, number, number]> = []
  const branch = (x: number, y: number, ang: number, len: number, depth: number) => {
    if (depth === 0 || len < 4) { tips.push([x, y, 3 + len * 0.16]); return }
    const x2 = x + Math.cos(ang) * len
    const y2 = y + Math.sin(ang) * len
    segs[depth] += `M${r1(x)} ${r1(y)} L${r1(x2)} ${r1(y2)} `
    branch(x2, y2, ang - 0.36, len * 0.76, depth - 1)
    branch(x2, y2, ang + 0.3, len * 0.79, depth - 1)
    if (depth >= 8) branch(x2, y2, ang - 0.04, len * 0.6, depth - 3)
  }
  branch(1400, 1010, -Math.PI / 2, 228, 9)
  const depthColor = [coral, coral, amber, amber, sage, sage, sage, '#6E9A5E', '#5C8452', '#4A6B45', '#3E5638']
  for (let d = 9; d >= 1; d--) {
    s += `<path d='${segs[d]}' stroke='${depthColor[d]}' stroke-width='${r1(1.6 + d * 1.7)}' fill='none' stroke-linecap='round' opacity='${r1(0.55 + d * 0.045)}'/>`
  }
  // 枝端花：五瓣小花（圆点簇）+ 花心
  const petals: Array<[number, number, number]> = []
  const hearts: Array<[number, number, number]> = []
  tips.forEach(([x, y, r], ti) => { if (ti % 4 !== 0) return
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5 - Math.PI / 2
      petals.push([x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72])
    }
    hearts.push([x, y, r * 0.5])
  })
  s += dotField(petals, coral, 0.88)
  s += dotField(hearts, amber, 0.95)
  // 地面：根须 + 落花
  s += stroke('M1400 1010 C1330 1040 1240 1052 1150 1046 M1400 1010 C1470 1042 1570 1054 1660 1044 M1400 1010 L1400 1064', '#3E5638', 9)
  s += dotField(scatter(71, 60, 1080, 990, 700, 70, 2, 5), coral, 0.55)
  // Koch 雪花（左下，迭代 4 次）
  const koch = (p1: Pt, p2: Pt, depth: number, out: Pt[]) => {
    if (depth === 0) { out.push(p2); return }
    const dx = (p2[0] - p1[0]) / 3, dy = (p2[1] - p1[1]) / 3
    const a: Pt = [p1[0] + dx, p1[1] + dy]
    const b: Pt = [p1[0] + dx * 2, p1[1] + dy * 2]
    const peak: Pt = [(a[0] + b[0]) / 2 + dy * 0.866, (a[1] + b[1]) / 2 - dx * 0.866]
    koch(p1, a, depth - 1, out); koch(a, peak, depth - 1, out)
    koch(peak, b, depth - 1, out); koch(b, p2, depth - 1, out)
  }
  const snowC: Pt = [330, 820], snowR = 172
  const tri: Pt[] = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3
    return [snowC[0] + Math.cos(a) * snowR, snowC[1] + Math.sin(a) * snowR] as Pt
  })
  const snowPts: Pt[] = [tri[0]]
  for (let i = 0; i < 3; i++) koch(tri[i], tri[(i + 1) % 3], 3, snowPts)
  s += `<polygon points='${pts(snowPts)}' fill='none' stroke='${sage}' stroke-width='3' opacity='0.85'/>`
  s += `<polygon points='${pts(snowPts.map(([x, y]) => [snowC[0] + (x - snowC[0]) * 0.55, snowC[1] + (y - snowC[1]) * 0.55] as Pt))}' fill='none' stroke='${amber}' stroke-width='2.4' opacity='0.7'/>`
  // Sierpinski 三角（右上，递归挖洞）
  let sierp = ''
  const sierpinski = (a: Pt, b: Pt, c: Pt, depth: number) => {
    if (depth === 0) { sierp += `M${r1(a[0])} ${r1(a[1])} L${r1(b[0])} ${r1(b[1])} L${r1(c[0])} ${r1(c[1])} Z `; return }
    const ab: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    const bc: Pt = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]
    const ca: Pt = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2]
    sierpinski(a, ab, ca, depth - 1); sierpinski(ab, b, bc, depth - 1); sierpinski(ca, bc, c, depth - 1)
  }
  sierpinski([1760, 96], [1636, 312], [1884, 312], 4)
  s += `<path d='${sierp}' fill='${amber}' opacity='0.8'/>`
  // 标注：迭代式与深度刻度
  s += `<text x='108' y='1018' font-family='monospace' font-size='27' fill='${cream}' opacity='0.55'>koch · depth 3</text>`
  s += `<text x='1596' y='362' font-family='monospace' font-size='27' fill='${cream}' opacity='0.55'>sierpinski · 4</text>`
  s += `<text x='1236' y='120' font-family='monospace' font-size='27' fill='${cream}' opacity='0.55'>branch x0.76 / x0.79</text>`
  return uri(W, H, s)
}

// ── 3. cm-origami 折纸几何（1920×1080）────────────────────────────
// 一只大折纸鹤（多面折面、明暗分片、折痕虚线）+ 两只小鹤 + 桌面上的
// 正方形和纸（Miura 折痕图样）与铅笔；暖纸底，朱红/靛蓝/赭黄点缀。
export function origamiArt(): string {
  const W = 1920, H = 1080
  const ink = '#2B2620', verm = '#D9534A', indigo = '#33549E', ochre = '#E0A83C'
  let s = ''
  // 背景：淡和纸纤维 + 大圆（日轮，纸色分层）
  s += circ(1420, 470, 420, '#EFDFBE')
  s += circ(1420, 470, 420, 'none', `stroke='#E2D2AE' stroke-width='3'`)
  s += circ(1420, 470, 356, 'none', `stroke='#E8D9B8' stroke-width='2' stroke-dasharray='4 10'`)
  s += dotField(scatter(83, 260, 0, 0, W, 900, 1, 2.4), '#D9C8A4', 0.5)
  // 桌面
  s += `<rect x='0' y='896' width='1920' height='184' fill='#E9DCC2'/>`
  s += `<line x1='0' y1='896' x2='1920' y2='896' stroke='#C9B58C' stroke-width='3'/>`
  const rndT = seeded(97)
  for (let i = 0; i < 14; i++) {
    const y = 912 + i * 13 + rndT() * 5
    s += `<path d='M0 ${r1(y)} Q960 ${r1(y + 6)} 1920 ${r1(y)}' stroke='#DCCBA6' stroke-width='2' fill='none'/>`
  }
  // 折纸鹤（参数化：中心、缩放、翻转、主色调）
  const crane = (cx: number, cy: number, k: number, flip: number, tone: [string, string, string, string]) => {
    const P = (x: number, y: number): Pt => [cx + x * k * flip, cy + y * k]
    let g = ''
    // 投影
    g += `<ellipse cx='${r1(cx)}' cy='${r1(cy + 196 * k)}' rx='${r1(330 * k)}' ry='${r1(34 * k)}' fill='#8A764F' opacity='0.28'/>`
    // 远翼（上扬大三角，分两面）
    g += poly([P(-40, 30), P(-330, -300), P(90, -40)], tone[2])
    g += poly([P(-40, 30), P(-330, -300), P(-120, -60)], tone[3])
    // 尾羽（向后上方尖角，分面）
    g += poly([P(60, 10), P(360, -190), P(150, 70)], tone[1])
    g += poly([P(60, 10), P(360, -190), P(190, -30)], tone[0])
    // 身体（菱形船身，分面）
    g += poly([P(-190, 60), P(0, -30), P(210, 50), P(20, 130)], tone[0])
    g += poly([P(-190, 60), P(0, -30), P(20, 130)], tone[1])
    g += poly([P(0, -30), P(210, 50), P(20, 130)], tone[2])
    // 近翼（向下展开的大面，带内折面）
    g += poly([P(-10, 10), P(-250, 210), P(150, 120)], tone[1])
    g += poly([P(-10, 10), P(-250, 210), P(-40, 96)], tone[0])
    g += poly([P(-40, 96), P(-250, 210), P(150, 120)], tone[3])
    // 颈与头（细长折面 + 喙）
    g += poly([P(-190, 60), P(-330, -170), P(-282, -196), P(-120, 6)], tone[0])
    g += poly([P(-190, 60), P(-330, -170), P(-160, -20)], tone[2])
    g += poly([P(-330, -170), P(-282, -196), P(-262, -150), P(-300, -128)], tone[1])
    g += poly([P(-300, -150), P(-392, -118), P(-292, -118)], verm)
    g += circ(cx - 296 * k * flip, cy - 162 * k, 7 * k, ink)
    // 折痕虚线（谷折/山折）
    const crease = (a: Pt, b: Pt, dash: string) =>
      `<line x1='${r1(a[0])}' y1='${r1(a[1])}' x2='${r1(b[0])}' y2='${r1(b[1])}' stroke='${ink}' stroke-width='${r1(2.4 * k)}' stroke-dasharray='${dash}' opacity='0.4'/>`
    g += crease(P(-40, 30), P(-330, -300), '10 8')
    g += crease(P(-120, -60), P(-40, 30), '3 7')
    g += crease(P(0, -30), P(20, 130), '10 8')
    g += crease(P(-190, 60), P(210, 50), '3 7')
    g += crease(P(-10, 10), P(-250, 210), '10 8')
    g += crease(P(60, 10), P(360, -190), '10 8')
    g += crease(P(-190, 60), P(-330, -170), '3 7')
    // 纸边高光
    g += stroke(`M${r1(P(-330, -300)[0])} ${r1(P(-330, -300)[1])} L${r1(P(90, -40)[0])} ${r1(P(90, -40)[1])}`, '#FFFFFF', 3 * k, `opacity='0.55'`)
    return g
  }
  s += crane(1420, 520, 1.06, 1, ['#FFFFFF', '#EAD9B8', '#D3B982', '#B39468'])
  s += crane(930, 232, 0.42, -1, ['#F6CFC9', '#EEA79E', '#E08A7E', '#C96A5E'])
  s += crane(1740, 806, 0.5, 1, ['#C9D6F2', '#A3B8E4', '#7E9BD2', '#5D7FB8'])
  // 桌面正方形和纸：Miura 折痕图样（锯齿折线网格）+ 已折起的一角
  const sx = 1050, sy = 916, sw = 430, sh = 140
  s += `<g transform='rotate(-3 ${sx + sw / 2} ${sy + sh / 2})'>`
  s += `<rect x='${sx}' y='${sy}' width='${sw}' height='${sh}' fill='#FFFFFF' stroke='#C9B58C' stroke-width='3'/>`
  let miura = ''
  const cols = 10, rows = 4
  for (let rI = 0; rI <= rows; rI++) {
    for (let cI = 0; cI < cols; cI++) {
      const x1 = sx + (sw * cI) / cols, x2 = sx + (sw * (cI + 1)) / cols
      const yBase = sy + (sh * rI) / rows
      const off = (cI % 2 === 0 ? 1 : -1) * (rI % 2 === 0 ? 7 : -7)
      miura += `M${r1(x1)} ${r1(yBase + off)} L${r1(x2)} ${r1(yBase - off)} `
    }
  }
  for (let cI = 0; cI <= cols; cI++) {
    for (let rI = 0; rI < rows; rI++) {
      const xBase = sx + (sw * cI) / cols
      const y1 = sy + (sh * rI) / rows, y2 = sy + (sh * (rI + 1)) / rows
      const off = (rI % 2 === 0 ? 1 : -1) * (cI % 2 === 0 ? 6 : -6)
      miura += `M${r1(xBase + off)} ${r1(y1)} L${r1(xBase - off)} ${r1(y2)} `
    }
  }
  s += `<path d='${miura}' stroke='${indigo}' stroke-width='1.8' opacity='0.55'/>`
  s += poly([[sx + sw, sy], [sx + sw - 92, sy], [sx + sw, sy + 74]], '#F1E7D2', `stroke='#C9B58C' stroke-width='2'`)
  s += '</g>'
  // 铅笔（桌面左段，呼应折痕图）
  s += `<g transform='rotate(-14 760 986)'><rect x='600' y='972' width='300' height='26' fill='${ochre}'/><rect x='600' y='972' width='300' height='8' fill='#C98F2A'/><path d='M900 972 L952 985 L900 998 Z' fill='#F1E2C4'/><path d='M934 980 L952 985 L934 990 Z' fill='${ink}'/><rect x='572' y='972' width='28' height='26' fill='${verm}'/></g>`
  // 散落小纸片（三角折片）
  const rndP = seeded(103)
  for (let i = 0; i < 12; i++) {
    const x = 980 + rndP() * 860, y = 920 + rndP() * 130, k = 12 + rndP() * 20
    s += poly([[x, y], [x + k, y + k * 0.4], [x + k * 0.3, y + k]], [verm, indigo, ochre, '#FFFFFF'][i % 4], `opacity='0.8'`)
  }
  return uri(W, H, s)
}

// ── 4. cm-stained-glass 彩窗玻璃（1920×1080）──────────────────────
// 右侧一扇玫瑰窗：石框拱券 + 铅条网络（同心环/放射辐条/花瓣格）
// 镶嵌红蓝金青玻璃，中心是太阳与飞鸟纹章；下方两扇尖拱 lancet 窗，
// 彩色光斑落在地面石板上（有出处：窗光投影）。
export function stainedGlassArt(): string {
  const W = 1920, H = 1080
  const lead = '#17130F', stone = '#4A4238', stoneD = '#332C24'
  const glass = ['#B03040', '#2456A8', '#E0A83C', '#2E7A6B', '#7A4A8C', '#C96A2E']
  let s = ''
  // 石墙：大块砌石缝
  s += `<rect x='980' y='0' width='940' height='1080' fill='${stoneD}'/>`
  let joints = ''
  for (let y = 60; y < 1080; y += 92) joints += `M980 ${y} H1920 `
  for (let rI = 0; rI < 12; rI++) {
    const y = rI * 92
    for (let x = 980 + (rI % 2 ? 90 : 0); x < 1920; x += 180) joints += `M${x} ${y} V${y + 92} `
  }
  s += `<path d='${joints}' stroke='#241E17' stroke-width='4' opacity='0.8'/>`
  s += dotField(scatter(109, 200, 990, 10, 920, 1060, 1.2, 3), '#5A5044', 0.5)
  // 地面光投影：窗格色块斜落在石板上
  const proj: Array<[number, number, number, number, string]> = [
    [1060, 950, 180, 46, glass[0]], [1260, 962, 210, 50, glass[1]], [1490, 950, 190, 46, glass[2]],
    [1140, 1010, 240, 44, glass[3]], [1420, 1016, 260, 42, glass[0]],
  ]
  for (const [x, y, w, h, c] of proj) {
    s += poly([[x, y], [x + w, y - 18], [x + w + 60, y + h], [x + 60, y + h + 14]], c, `opacity='0.34'`)
  }
  // 玫瑰窗
  const cx = 1450, cy = 430, R = 330
  s += circ(cx, cy, R + 46, stone)
  s += circ(cx, cy, R + 46, 'none', `stroke='#241E17' stroke-width='6'`)
  // 石框放射楔石缝
  let voussoir = ''
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    voussoir += `M${r1(cx + Math.cos(a) * (R + 6))} ${r1(cy + Math.sin(a) * (R + 6))} L${r1(cx + Math.cos(a) * (R + 46))} ${r1(cy + Math.sin(a) * (R + 46))} `
  }
  s += `<path d='${voussoir}' stroke='#241E17' stroke-width='5'/>`
  s += circ(cx, cy, R + 8, lead)
  // 玻璃扇区：三圈（外圈 24 格 / 中圈花瓣 12 / 内圈 12 格）
  const sector = (r0: number, r1v: number, a0: number, a1: number, fill: string) => {
    const p = (r: number, a: number): Pt => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
    const [x0, y0] = p(r1v, a0), [x1, y1] = p(r1v, a1), [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0)
    return `<path d='M${r1(x0)} ${r1(y0)} A${r1(r1v)} ${r1(r1v)} 0 0 1 ${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)} A${r1(r0)} ${r1(r0)} 0 0 0 ${r1(x3)} ${r1(y3)} Z' fill='${fill}' stroke='${lead}' stroke-width='7'/>`
  }
  for (let i = 0; i < 24; i++) {
    const a0 = (i * Math.PI) / 12, a1 = ((i + 1) * Math.PI) / 12
    s += sector(R * 0.78, R, a0, a1, glass[i % 6])
  }
  for (let i = 0; i < 12; i++) {
    const a0 = (i * Math.PI) / 6 + 0.03, a1 = ((i + 1) * Math.PI) / 6 - 0.03
    s += sector(R * 0.46, R * 0.78, a0, a1, glass[(i * 2 + 1) % 6])
    // 花瓣内小圆（牛眼玻璃）
    const am = (a0 + a1) / 2
    s += circ(cx + Math.cos(am) * R * 0.62, cy + Math.sin(am) * R * 0.62, R * 0.085, glass[(i * 2 + 4) % 6], `stroke='${lead}' stroke-width='6'`)
    s += circ(cx + Math.cos(am) * R * 0.62 - 8, cy + Math.sin(am) * R * 0.62 - 10, R * 0.028, '#FFFFFF', `opacity='0.5'`)
  }
  for (let i = 0; i < 12; i++) {
    const a0 = (i * Math.PI) / 6, a1 = ((i + 1) * Math.PI) / 6
    s += sector(R * 0.3, R * 0.46, a0, a1, glass[(i + 3) % 6])
  }
  // 中心纹章：金太阳 + 飞鸟
  s += circ(cx, cy, R * 0.3, '#E8B33D', `stroke='${lead}' stroke-width='8'`)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const wob = i % 2 ? 0.1 : -0.1
    s += stroke(`M${r1(cx + Math.cos(a) * R * 0.13)} ${r1(cy + Math.sin(a) * R * 0.13)} Q${r1(cx + Math.cos(a + wob) * R * 0.22)} ${r1(cy + Math.sin(a + wob) * R * 0.22)} ${r1(cx + Math.cos(a) * R * 0.28)} ${r1(cy + Math.sin(a) * R * 0.28)}`, '#B03040', 9)
  }
  s += circ(cx, cy, R * 0.13, '#B03040', `stroke='${lead}' stroke-width='6'`)
  s += stroke(`M${cx - 52} ${cy + 6} Q${cx - 18} ${cy - 30} ${cx} ${cy + 2} Q${cx + 18} ${cy - 30} ${cx + 52} ${cy + 6}`, '#F6ECD4', 9)
  // 玻璃质感：每格一道斜高光（合并）
  let sheen = ''
  const rndG = seeded(113)
  for (let i = 0; i < 46; i++) {
    const a = rndG() * Math.PI * 2, rr = R * (0.36 + rndG() * 0.58)
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr
    sheen += `M${r1(x)} ${r1(y)} l26 -18 `
  }
  s += `<path d='${sheen}' stroke='#FFFFFF' stroke-width='5' opacity='0.28' stroke-linecap='round'/>`
  // 两扇尖拱窗（lancet）：拱形玻璃 + 铅条菱格
  const lancet = (x: number, y: number, w: number, h: number, seed: number) => {
    let g = `<path d='M${x} ${y + h} L${x} ${y + w * 0.62} Q${x} ${y + 10} ${x + w / 2} ${y} Q${x + w} ${y + 10} ${x + w} ${y + w * 0.62} L${x + w} ${y + h} Z' fill='${stone}'/>`
    const ix = x + 16, iy = y + 18, iw = w - 32, ih = h - 34
    g += `<path d='M${ix} ${iy + ih} L${ix} ${iy + iw * 0.6} Q${ix} ${iy + 8} ${ix + iw / 2} ${iy} Q${ix + iw} ${iy + 8} ${ix + iw} ${iy + iw * 0.6} L${ix + iw} ${iy + ih} Z' fill='${glass[1]}'/>`
    // 菱格铅条 + 逐格变色（裁剪到拱内）
    const cid = `lc${seed}`
    g += `<clipPath id='${cid}'><path d='M${ix} ${iy + ih} L${ix} ${iy + iw * 0.6} Q${ix} ${iy + 8} ${ix + iw / 2} ${iy} Q${ix + iw} ${iy + 8} ${ix + iw} ${iy + iw * 0.6} L${ix + iw} ${iy + ih} Z'/></clipPath>`
    g += `<g clip-path='url(#${cid})'>`
    const rndL = seeded(seed)
    const cell = 54
    for (let ry = iy - cell; ry < iy + ih + cell; ry += cell) {
      for (let rx = ix - cell; rx < ix + iw + cell; rx += cell) {
        const c = glass[Math.floor(rndL() * 6)]
        g += poly([[rx + cell / 2, ry], [rx + cell, ry + cell / 2], [rx + cell / 2, ry + cell], [rx, ry + cell / 2]], c, `stroke='${lead}' stroke-width='5'`)
      }
    }
    g += '</g>'
    g += `<path d='M${ix} ${iy + ih} L${ix} ${iy + iw * 0.6} Q${ix} ${iy + 8} ${ix + iw / 2} ${iy} Q${ix + iw} ${iy + 8} ${ix + iw} ${iy + iw * 0.6} L${ix + iw} ${iy + ih} Z' fill='none' stroke='${lead}' stroke-width='7'/>`
    return g
  }
  s += lancet(1086, 806, 190, 252, 127)
  s += lancet(1624, 806, 190, 252, 131)
  return uri(W, H, s)
}

// ── 5. hy-clay-tactile 软陶研习（1080×1080）───────────────────────
// 木桌上一组手捏软陶器物：插花陶瓶、茶壶、马克杯、叠碗与一只陶猫，
// 表面有指痕压痕、接缝与陶土颗粒；粉彩哑光，无玻璃拟态。
export function clayArt(): string {
  const W = 1080, H = 1080
  const pink = '#DE8FA3', pinkD = '#C46B82', sage = '#93B8A4', sageD = '#6E947E'
  const ochre = '#E3A35C', ochreD = '#C47F3A', cream = '#F6E8D8', ink = '#5A3A40'
  let s = ''
  // 墙面挂盘与小架（远景）
  s += circ(868, 196, 96, cream, `stroke='#E2CDB2' stroke-width='6'`)
  s += circ(868, 196, 62, 'none', `stroke='${pink}' stroke-width='5' stroke-dasharray='3 9'`)
  s += stroke('M868 150 q20 30 0 62 q-20 -32 0 -62', sageD, 6)
  s += circ(170, 168, 66, cream, `stroke='#E2CDB2' stroke-width='6'`)
  s += circ(170, 168, 40, 'none', `stroke='${ochre}' stroke-width='5'`)
  // 桌面
  s += `<rect x='0' y='742' width='1080' height='338' fill='#D9B98C'/>`
  s += `<rect x='0' y='742' width='1080' height='16' fill='#C4A173'/>`
  const rndW = seeded(137)
  for (let i = 0; i < 16; i++) {
    const y = 776 + i * 19 + rndW() * 6
    s += `<path d='M0 ${r1(y)} Q540 ${r1(y + 7)} 1080 ${r1(y)}' stroke='#C9A878' stroke-width='2.5' fill='none' opacity='0.7'/>`
  }
  // 桌布（格纹，压在器物下）
  s += `<path d='M96 758 L984 758 L1040 900 L40 900 Z' fill='#F3E3CE'/>`
  let check = ''
  for (let x = 120; x < 1000; x += 62) check += `M${x} 758 L${x - 26} 900 `
  for (let y = 782; y < 900; y += 30) check += `M${r1(96 - (y - 758) * 0.4)} ${y} L${r1(984 + (y - 758) * 0.4)} ${y} `
  s += `<path d='${check}' stroke='${pink}' stroke-width='5' opacity='0.4'/>`
  const shadow = (cx: number, cy: number, rx: number) =>
    `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='${r1(rx * 0.16)}' fill='#8A6A44' opacity='0.35'/>`
  const speckle = (seed: number, n: number, x: number, y: number, w: number, h: number, color: string) =>
    dotField(scatter(seed, n, x, y, w, h, 1.4, 3.2), color, 0.45)
  // 大陶瓶（左中）：圆腹窄口，横向拉坯纹 + 指痕
  s += shadow(330, 768, 190)
  s += `<path d='M286 268 h88 l10 66 c74 40 112 108 104 196 c-8 98 -70 214 -158 214 c-88 0 -150 -116 -158 -214 c-8 -88 30 -156 104 -196 Z' fill='${pink}'/>`
  s += `<path d='M286 268 h88 l4 30 h-96 Z' fill='${pinkD}'/>`
  s += `<ellipse cx='330' cy='268' rx='46' ry='13' fill='#8A4A5C'/>`
  for (let i = 0; i < 7; i++) {
    const y = 400 + i * 46
    const wHalf = 118 + Math.sin((i / 6) * Math.PI) * 34
    s += stroke(`M${r1(330 - wHalf)} ${y} Q330 ${y + 26} ${r1(330 + wHalf)} ${y}`, pinkD, 5, `opacity='0.45'`)
  }
  s += stroke('M238 470 q-16 90 22 168', '#FFFFFF', 16, `opacity='0.35'`)
  s += speckle(139, 90, 196, 350, 268, 370, pinkD)
  // 瓶中陶花：弯茎 + 五瓣花 + 叶
  const clayFlower = (cx: number, cy: number, r: number, petal: string, heart: string) => {
    let g = ''
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3
      g += `<ellipse cx='${r1(cx + Math.cos(a) * r * 0.72)}' cy='${r1(cy + Math.sin(a) * r * 0.72)}' rx='${r1(r * 0.55)}' ry='${r1(r * 0.4)}' fill='${petal}' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(cx + Math.cos(a) * r * 0.72)} ${r1(cy + Math.sin(a) * r * 0.72)})'/>`
    }
    g += circ(cx, cy, r * 0.42, heart)
    g += dotField(scatter(cx + cy, 12, cx - r * 0.3, cy - r * 0.3, r * 0.6, r * 0.6, 1.6, 3), ink, 0.5)
    return g
  }
  s += stroke('M330 272 C300 200 250 168 196 140', sageD, 13)
  s += stroke('M330 272 C336 190 380 140 442 112', sageD, 13)
  s += stroke('M330 272 C330 200 322 150 330 96', sageD, 12)
  const leaf = (x: number, y: number, rot: number, k: number) =>
    `<path d='M0 0 Q${34 * k} ${-26 * k} ${78 * k} 0 Q${34 * k} ${26 * k} 0 0 Z' fill='${sage}' transform='translate(${x} ${y}) rotate(${rot})'/>` +
    stroke(`M${x} ${y} L${r1(x + Math.cos((rot * Math.PI) / 180) * 74 * k)} ${r1(y + Math.sin((rot * Math.PI) / 180) * 74 * k)}`, sageD, 4)
  s += leaf(268, 196, -38, 1) + leaf(386, 186, 24, 1) + leaf(326, 168, -96, 0.85)
  s += clayFlower(186, 128, 54, '#F2C4CE', ochre)
  s += clayFlower(452, 102, 48, cream, pinkD)
  s += clayFlower(330, 78, 58, ochre, '#A85A2E')
  // 茶壶（右）：圆身、壶嘴、提梁、壶盖钮
  s += shadow(726, 772, 210)
  s += `<path d='M726 470 c96 0 168 66 168 152 c0 80 -66 128 -168 128 c-102 0 -168 -48 -168 -128 c0 -86 72 -152 168 -152 Z' fill='${sage}'/>`
  s += `<path d='M576 560 C500 540 452 574 440 636 c44 14 96 -6 140 -44 Z' fill='${sageD}'/>`
  s += `<path d='M884 548 c66 -18 108 26 96 84 c-10 48 -58 74 -104 62 l6 -44 c28 6 50 -8 54 -34 c4 -28 -22 -46 -52 -40 Z' fill='${sageD}'/>`
  s += `<path d='M620 486 C640 396 812 396 832 486' stroke='${sageD}' stroke-width='22' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='726' cy='478' rx='86' ry='24' fill='${sageD}'/>`
  s += circ(726, 448, 26, ochre)
  s += circ(718, 440, 8, '#FFFFFF', `opacity='0.5'`)
  for (let i = 0; i < 5; i++) {
    const y = 548 + i * 42
    s += stroke(`M${590 + i * 8} ${y} Q726 ${y + 30} ${862 - i * 8} ${y}`, sageD, 5, `opacity='0.4'`)
  }
  s += speckle(149, 80, 580, 500, 292, 230, sageD)
  s += stroke('M614 540 q-20 70 8 140', '#FFFFFF', 15, `opacity='0.32'`)
  // 马克杯（前左）：杯身、把手、杯口茶面、热气
  s += shadow(196, 884, 120)
  s += `<path d='M110 736 h172 l-14 138 c-2 22 -20 34 -42 34 h-60 c-22 0 -40 -12 -42 -34 Z' fill='${ochre}'/>`
  s += `<path d='M282 764 c52 -8 82 28 72 68 c-9 36 -48 56 -84 46 l4 -36 c22 4 40 -6 44 -24 c4 -20 -14 -34 -38 -30 Z' fill='${ochreD}'/>`
  s += `<ellipse cx='196' cy='738' rx='86' ry='17' fill='#8A5A2E'/>`
  s += `<ellipse cx='196' cy='736' rx='70' ry='12' fill='#B97E46'/>`
  s += stroke('M164 700 q-14 -30 2 -56 M214 700 q-14 -30 2 -56', '#C9A878', 8, `opacity='0.8'`)
  s += speckle(151, 46, 126, 756, 140, 130, ochreD)
  // 叠碗（前中）：三只大小碗摞起，碗沿波浪边
  s += shadow(520, 896, 150)
  const bowl = (cx: number, cy: number, w: number, color: string, dark: string) => {
    let g = `<path d='M${cx - w / 2} ${cy} h${w} c-6 ${w * 0.34} -${w * 0.24} ${w * 0.44} -${w / 2} ${w * 0.44} c-${w * 0.26} 0 -${w * 0.44} -${w * 0.1} -${w / 2} -${w * 0.44} Z' fill='${color}'/>`
    g += `<ellipse cx='${cx}' cy='${cy}' rx='${w / 2}' ry='${w * 0.09}' fill='${dark}'/>`
    g += stroke(`M${cx - w * 0.36} ${cy + w * 0.16} Q${cx} ${cy + w * 0.3} ${cx + w * 0.36} ${cy + w * 0.16}`, dark, 5, `opacity='0.5'`)
    return g
  }
  s += bowl(520, 826, 280, cream, '#D8BE9A')
  s += bowl(520, 782, 236, sage, sageD)
  s += bowl(520, 744, 192, pink, pinkD)
  // 陶猫（前右）：坐姿猫，闭眼、胡须、卷尾、项圈铃铛
  s += shadow(872, 902, 130)
  s += `<path d='M872 700 c62 0 104 62 104 126 c0 52 -40 82 -104 82 c-64 0 -104 -30 -104 -82 c0 -64 42 -126 104 -126 Z' fill='${cream}'/>`
  s += circ(872, 668, 72, cream)
  s += poly([[818, 624], [806, 552], [862, 600]], cream)
  s += poly([[926, 624], [938, 552], [882, 600]], cream)
  s += poly([[826, 610], [820, 574], [848, 600]], pink)
  s += poly([[918, 610], [924, 574], [896, 600]], pink)
  s += stroke('M824 672 q16 12 32 0 M888 672 q16 12 32 0', ink, 7)
  s += poly([[864, 694], [880, 694], [872, 706]], pinkD)
  s += stroke('M872 706 q0 14 -16 16 M872 706 q0 14 16 16', ink, 5)
  s += stroke('M800 690 l-44 -8 M802 708 l-42 6 M944 690 l44 -8 M942 708 l42 6', ink, 4, `opacity='0.55'`)
  s += `<path d='M806 740 q66 30 132 0 l-4 26 q-62 26 -124 0 Z' fill='${pinkD}'/>`
  s += circ(872, 782, 17, ochre)
  s += stroke('M860 786 h24', ink, 4)
  s += stroke('M972 880 C1030 862 1044 800 1006 766', cream, 34)
  s += stroke('M972 880 C1030 862 1044 800 1006 766', pink, 34, `stroke-dasharray='4 42' opacity='0.7'`)
  s += speckle(157, 50, 790, 620, 164, 260, '#D8BE9A')
  // 散落陶珠与小工具（木刀、滚轴）
  const rndB = seeded(163)
  for (let i = 0; i < 16; i++) {
    s += circ(90 + rndB() * 900, 916 + rndB() * 60, 7 + rndB() * 8, [pink, sage, ochre, cream][i % 4])
  }
  s += `<g transform='rotate(8 420 946)'><rect x='330' y='932' width='180' height='26' rx='13' fill='#B98A56'/><rect x='300' y='938' width='34' height='14' rx='7' fill='#8A6A44'/><rect x='506' y='938' width='34' height='14' rx='7' fill='#8A6A44'/></g>`
  return uri(W, H, s)
}

// ── 6. hy-paper-layers 纸雕层叠（1080×1350）───────────────────────
// 真纸雕山河：五层剪纸山峦自远而近（每层带投影错位）、纸太阳、
// 蜿蜒纸河、松树剪影、山腰小亭、飞鸟与纸云；暖棕纸色阶。
export function paperLayersArt(): string {
  const W = 1080, H = 1350
  const ink = '#2E241A', verm = '#D9532E'
  let s = ''
  // 天空纸面 + 纸纹
  s += `<rect x='0' y='0' width='1080' height='1350' fill='#F6EFE0'/>`
  s += dotField(scatter(167, 320, 0, 0, W, H, 1, 2.4), '#DCCBA6', 0.55)
  // 纸太阳（双层圆 + 剪纸光芒三角）
  s += circ(806, 300, 118, '#E8B33D')
  s += circ(806, 300, 118, 'none', `stroke='#C98F2A' stroke-width='4' stroke-dasharray='3 9'`)
  s += circ(806, 300, 88, '#F0C65C')
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const x1 = 806 + Math.cos(a) * 132, y1 = 300 + Math.sin(a) * 132
    const x2 = 806 + Math.cos(a + 0.13) * 132, y2 = 300 + Math.sin(a + 0.13) * 132
    const x3 = 806 + Math.cos(a + 0.065) * 176, y3 = 300 + Math.sin(a + 0.065) * 176
    s += poly([[x1, y1], [x2, y2], [x3, y3]], '#E8B33D', `opacity='0.85'`)
  }
  // 纸云（层叠圆弧剪纸，带投影）
  const paperCloud = (x: number, y: number, k: number, fill: string) => {
    const d = `M${x} ${y} a${44 * k} ${34 * k} 0 0 1 ${52 * k} ${-30 * k} a${56 * k} ${42 * k} 0 0 1 ${96 * k} ${-8 * k} a${44 * k} ${32 * k} 0 0 1 ${40 * k} ${38 * k} Z`
    return `<path d='${d}' fill='#C9B58C' opacity='0.5' transform='translate(7 9)'/><path d='${d}' fill='${fill}'/>`
  }
  s += paperCloud(120, 330, 1.15, '#FFFFFF')
  s += paperCloud(560, 196, 0.85, '#FFFDF4')
  s += paperCloud(150, 520, 0.7, '#FFFFFF')
  // 飞鸟剪纸
  const bird = (x: number, y: number, k: number) =>
    stroke(`M${x - 30 * k} ${y} Q${x - 10 * k} ${y - 18 * k} ${x} ${y} Q${x + 10 * k} ${y - 18 * k} ${x + 30 * k} ${y}`, ink, 5 * k)
  s += bird(330, 240, 1) + bird(428, 292, 0.75) + bird(262, 316, 0.6)
  // 五层山峦：每层先画投影错位，再画本层；脊线带剪纸锯齿细节
  const ridge = (baseY: number, peaks: Array<[number, number]>, fill: string, shadowC: string) => {
    let d = `M-20 ${baseY + 420} L-20 ${peaks[0][1]}`
    for (const [x, y] of peaks) d += ` L${x} ${y}`
    d += ` L1100 ${peaks[peaks.length - 1][1] + 30} L1100 ${baseY + 420} Z`
    return `<path d='${d}' fill='${shadowC}' opacity='0.45' transform='translate(0 14)'/><path d='${d}' fill='${fill}'/>`
  }
  s += ridge(560, [[0, 620], [170, 500], [320, 596], [500, 472], [680, 584], [850, 496], [1080, 600]], '#E7D9C4', '#C9B58C')
  s += ridge(700, [[0, 760], [200, 620], [380, 726], [560, 600], [740, 716], [920, 626], [1080, 720]], '#D9B98C', '#B39468')
  s += ridge(850, [[0, 900], [230, 756], [420, 862], [620, 736], [820, 850], [1080, 770]], '#C79A6A', '#9A7648')
  // 山腰小亭（第三层山脊上，剪纸亭：双层檐 + 柱 + 台基）
  const pavilion = (x: number, y: number, k: number, fill: string) => {
    let g = `<g fill='${fill}'>`
    g += `<path d='M${x - 62 * k} ${y} Q${x} ${y - 40 * k} ${x + 62 * k} ${y} L${x + 44 * k} ${y + 8 * k} L${x - 44 * k} ${y + 8 * k} Z'/>`
    g += `<path d='M${x - 44 * k} ${y + 34 * k} Q${x} ${y + 2 * k} ${x + 44 * k} ${y + 34 * k} L${x + 32 * k} ${y + 40 * k} L${x - 32 * k} ${y + 40 * k} Z'/>`
    g += `<rect x='${x - 30 * k}' y='${y + 40 * k}' width='${8 * k}' height='${44 * k}'/>`
    g += `<rect x='${x + 22 * k}' y='${y + 40 * k}' width='${8 * k}' height='${44 * k}'/>`
    g += `<rect x='${x - 4 * k}' y='${y + 40 * k}' width='${8 * k}' height='${44 * k}'/>`
    g += `<rect x='${x - 40 * k}' y='${y + 84 * k}' width='${80 * k}' height='${10 * k}'/>`
    g += `<circle cx='${x}' cy='${y - 34 * k}' r='${7 * k}'/>`
    return g + '</g>'
  }
  s += pavilion(620, 700, 1, '#7A4E2C')
  // 纸河：自山间蜿蜒而下（白纸带 + 投影 + 波纹剪线）
  s += `<path d='M560 800 C520 890 640 950 580 1040 C530 1116 420 1160 350 1350 L520 1350 C570 1210 690 1170 716 1080 C742 986 640 920 676 824 C648 792 586 782 560 800 Z' fill='#9A7648' opacity='0.4' transform='translate(0 12)'/>`
  s += `<path d='M560 800 C520 890 640 950 580 1040 C530 1116 420 1160 350 1350 L520 1350 C570 1210 690 1170 716 1080 C742 986 640 920 676 824 C648 792 586 782 560 800 Z' fill='#FDF8EC'/>`
  s += stroke('M560 850 C510 930 640 980 580 1060', '#C9B58C', 6)
  s += stroke('M640 880 C590 950 700 1000 660 1080 C620 1156 480 1190 420 1270', '#C9B58C', 5)
  for (const [x, y, rx] of [[600, 1010, 52], [560, 1120, 64], [430, 1240, 58]] as const) {
    s += `<ellipse cx='${x}' cy='${y}' rx='${rx}' ry='${r1(rx * 0.22)}' fill='none' stroke='#B39468' stroke-width='4' opacity='0.7'/>`
  }
  // 近景两层丘陵
  s += ridge(1020, [[0, 1080], [260, 972], [520, 1056], [1080, 990]], '#A97C50', '#7A5836')
  s += `<path d='M0 1350 L0 1180 Q300 1090 620 1160 Q880 1216 1080 1150 L1080 1350 Z' fill='#7A5836' opacity='0.45' transform='translate(0 14)'/>`
  s += `<path d='M0 1350 L0 1180 Q300 1090 620 1160 Q880 1216 1080 1150 L1080 1350 Z' fill='#8A6540'/>`
  // 松树剪纸（分层锯齿冠），远小近大
  const paperPine = (x: number, groundY: number, h: number, fill: string) => {
    const w = h * 0.46
    let d = `M${r1(x)} ${r1(groundY - h)}`
    const tiers = 5
    for (let i = 0; i < tiers; i++) {
      const ty = groundY - h + (h * 0.8 * (i + 1)) / tiers
      const tw = (w / 2) * (0.26 + (0.74 * (i + 1)) / tiers)
      d += ` L${r1(x + tw)} ${r1(ty)} L${r1(x + tw * 0.4)} ${r1(ty - h * 0.05)}`
    }
    d += ` L${r1(x + h * 0.04)} ${groundY} L${r1(x - h * 0.04)} ${groundY}`
    for (let i = tiers - 1; i >= 0; i--) {
      const ty = groundY - h + (h * 0.8 * (i + 1)) / tiers
      const tw = (w / 2) * (0.26 + (0.74 * (i + 1)) / tiers)
      d += ` L${r1(x - tw * 0.4)} ${r1(ty - h * 0.05)} L${r1(x - tw)} ${r1(ty)}`
    }
    return `<path d='${d} Z' fill='${fill}'/>`
  }
  const rndPine = seeded(173)
  for (let i = 0; i < 14; i++) s += paperPine(60 + rndPine() * 960, 900 + rndPine() * 60, 90 + rndPine() * 70, '#9A7648')
  for (let i = 0; i < 10; i++) s += paperPine(40 + rndPine() * 1000, 1090 + rndPine() * 70, 130 + rndPine() * 90, '#6E4E2E')
  s += paperPine(150, 1280, 300, '#4E3820')
  s += paperPine(950, 1300, 340, '#4E3820')
  s += paperPine(840, 1260, 220, '#5D4630')
  // 朱红印章小方（剪纸落款）
  s += `<rect x='918' y='118' width='74' height='74' rx='8' fill='${verm}' transform='rotate(3 955 155)'/>`
  s += stroke('M938 140 h34 M955 128 v44 M940 162 q15 12 30 0', '#FDF8EC', 6)
  return uri(W, H, s)
}

// ── 7. hy4-watercolor 水彩晕染（1080×1350）────────────────────────
// 水彩纸上两尾锦鲤绕荷：不规则湿边色晕（颜料在边缘沉积）、荷叶荷花、
// 涟漪与飞白；纸纹纤维、右下颜料盘与毛笔点题。
export function watercolorArt(): string {
  const W = 1080, H = 1350
  const ink = '#3C3A38'
  let s = ''
  // 水彩纸：纤维短线 +  deckle 毛边框
  const rndF = seeded(179)
  let fibers = ''
  for (let i = 0; i < 420; i++) {
    const x = rndF() * W, y = rndF() * H, a = rndF() * Math.PI
    fibers += `M${r1(x)} ${r1(y)} l${r1(Math.cos(a) * 16)} ${r1(Math.sin(a) * 16)} `
  }
  s += `<path d='${fibers}' stroke='#E4DCC8' stroke-width='2' opacity='0.65'/>`
  // 湿边色晕：不规则闭合曲线（半径抖动），多层叠加 + 边缘颜料沉积描边
  const wash = (cx: number, cy: number, rx: number, ry: number, color: string, seed: number, op: number) => {
    const rnd = seeded(seed)
    const n = 26
    const ptsArr: Pt[] = []
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n
      const j = 0.82 + rnd() * 0.36
      ptsArr.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j])
    }
    let d = `M${r1(ptsArr[0][0])} ${r1(ptsArr[0][1])}`
    for (let i = 0; i < n; i++) {
      const p1 = ptsArr[i], p2 = ptsArr[(i + 1) % n]
      const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2
      d += ` Q${r1(p1[0])} ${r1(p1[1])} ${r1(mx)} ${r1(my)}`
    }
    d += ' Z'
    return `<path d='${d}' fill='${color}' opacity='${op}'/><path d='${d}' fill='none' stroke='${color}' stroke-width='7' opacity='${r1(op + 0.22)}'/>`
  }
  // 池塘大晕染（青绿水色，三层）
  s += wash(540, 560, 470, 400, '#A8C7C0', 181, 0.4)
  s += wash(520, 580, 400, 338, '#7FA8A0', 191, 0.34)
  s += wash(560, 540, 310, 256, '#5E8F88', 193, 0.28)
  // 远处粉色花晕（荷花倒影感）
  s += wash(220, 300, 170, 120, '#EFB7B0', 197, 0.4)
  s += wash(860, 820, 190, 130, '#A8C7E8', 199, 0.36)
  // 荷叶：扇形叶面 + 放射叶脉 + 缺口
  const lotusLeaf = (cx: number, cy: number, r: number, rot: number, fill: string, vein: string) => {
    let g = `<g transform='rotate(${rot} ${cx} ${cy})'>`
    g += `<path d='M${cx} ${cy} L${cx - r * 0.24} ${cy - r * 0.94} A${r} ${r * 0.92} 0 1 0 ${cx + r * 0.3} ${cy - r * 0.9} Z' fill='${fill}' opacity='0.92'/>`
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.62 + (i * Math.PI * 1.1) / 8
      g += stroke(`M${cx} ${cy} Q${r1(cx + Math.cos(a) * r * 0.5)} ${r1(cy + Math.sin(a) * r * 0.46)} ${r1(cx + Math.cos(a) * r * 0.9)} ${r1(cy + Math.sin(a) * r * 0.82)}`, vein, 4, `opacity='0.55'`)
    }
    g += circ(cx, cy, r * 0.07, vein)
    return g + '</g>'
  }
  s += lotusLeaf(250, 430, 190, -18, '#7FA87A', '#4E7A4A')
  s += lotusLeaf(838, 392, 160, 24, '#93B88A', '#5C8A54')
  s += lotusLeaf(796, 756, 138, 130, '#6E9A6A', '#456E42')
  s += lotusLeaf(238, 792, 118, -120, '#86AC7E', '#527A4E')
  // 荷花：层叠花瓣（粉白渐层）+ 莲蓬
  const lotusFlower = (cx: number, cy: number, k: number) => {
    let g = ''
    const petal = (rot: number, len: number, fill: string, op: number) =>
      `<path d='M0 0 C${-len * 0.34} ${-len * 0.5} ${-len * 0.2} ${-len * 0.92} 0 ${-len} C${len * 0.2} ${-len * 0.92} ${len * 0.34} ${-len * 0.5} 0 0 Z' fill='${fill}' opacity='${op}' transform='translate(${cx} ${cy}) rotate(${rot})'/>`
    for (const rot of [-58, -30, 30, 58]) g += petal(rot, 150 * k, '#EFA8B8', 0.85)
    for (const rot of [-38, 0, 38]) g += petal(rot, 172 * k, '#F6C4CE', 0.92)
    g += petal(0, 128 * k, '#FBE3E8', 0.95)
    g += `<ellipse cx='${cx}' cy='${cy - 34 * k}' rx='${30 * k}' ry='${22 * k}' fill='#E8B33D'/>`
    g += dotField(scatter(cx, 14, cx - 24 * k, cy - 48 * k, 48 * k, 26 * k, 2.4, 4), '#A8741A', 0.8)
    return g
  }
  s += stroke('M700 560 C690 470 700 410 716 356', '#5C8A54', 11)
  s += lotusFlower(722, 356, 1)
  s += stroke('M356 640 C350 580 356 540 368 506', '#5C8A54', 9)
  s += lotusFlower(372, 508, 0.66)
  // 锦鲤：弯曲鱼身 + 鳞片弧 + 飘逸尾鳍胸鳍 + 斑纹
  const koi = (cx: number, cy: number, k: number, rot: number, body: string, patch: string) => {
    let g = `<g transform='translate(${cx} ${cy}) rotate(${rot}) scale(${k})'>`
    // 尾鳍（半透明双叶）
    g += `<path d='M-150 0 C-220 -64 -268 -58 -306 -104 C-286 -34 -286 34 -306 104 C-268 58 -220 64 -150 0 Z' fill='${patch}' opacity='0.55'/>`
    g += stroke('M-160 0 C-220 -30 -262 -52 -296 -88 M-160 0 C-220 30 -262 52 -296 88', patch, 5, `opacity='0.6'`)
    // 胸鳍腹鳍
    g += `<path d='M40 52 C10 104 -36 122 -78 112 C-40 76 0 58 40 52 Z' fill='${patch}' opacity='0.6'/>`
    g += `<path d='M30 -54 C4 -102 -40 -118 -80 -106 C-44 -74 -4 -58 30 -54 Z' fill='${patch}' opacity='0.6'/>`
    // 鱼身（头右尾左，微弯）
    g += `<path d='M190 0 C130 -62 20 -78 -70 -56 C-128 -42 -158 -20 -162 0 C-158 20 -128 42 -70 56 C20 78 130 62 190 0 Z' fill='${body}'/>`
    // 斑纹色块（不规则）
    g += `<path d='M96 -52 C130 -30 128 26 92 50 C60 30 58 -32 96 -52 Z' fill='${patch}' opacity='0.9'/>`
    g += `<path d='M-24 -62 C16 -44 14 40 -28 58 C-58 34 -56 -40 -24 -62 Z' fill='${patch}' opacity='0.85'/>`
    g += `<path d='M150 -34 C176 -18 176 18 150 34 C132 14 132 -14 150 -34 Z' fill='${patch}' opacity='0.9'/>`
    // 鳞片弧（成排）
    let scales = ''
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 9; col++) {
        const x = -120 + col * 34 + (row % 2) * 17
        const y = -44 + row * 22
        if (Math.abs(y) > 52 - Math.abs(x) * 0.12) continue
        scales += `M${x - 15} ${y} a15 12 0 0 0 30 0 `
      }
    }
    g += `<path d='${scales}' stroke='${ink}' stroke-width='2.6' fill='none' opacity='0.28'/>`
    // 眼、须、鳃线
    g += circ(148, -20, 10, ink)
    g += circ(151, -23, 3.4, '#FFFFFF')
    g += stroke('M188 6 q30 12 44 34 M188 -6 q30 -12 44 -34', ink, 4, `opacity='0.6'`)
    g += stroke('M112 -46 q26 46 0 92', ink, 4, `opacity='0.35'`)
    return g + '</g>'
  }
  s += koi(520, 500, 1.05, -24, '#FDF6EC', '#D9532E')
  s += koi(560, 700, 0.88, 148, '#F6E3CE', '#3C3A38')
  // 涟漪圈 + 水面飞白
  for (const [x, y, rx] of [[520, 500, 300], [520, 500, 228], [560, 700, 252], [722, 420, 120]] as const) {
    s += `<ellipse cx='${x}' cy='${y}' rx='${rx}' ry='${r1(rx * 0.34)}' fill='none' stroke='#FFFFFF' stroke-width='5' opacity='0.55'/>`
  }
  const rndS = seeded(211)
  let dry = ''
  for (let i = 0; i < 60; i++) {
    const x = 120 + rndS() * 840, y = 220 + rndS() * 680
    dry += `M${r1(x)} ${r1(y)} q${r1(20 + rndS() * 40)} ${r1(-6 + rndS() * 12)} ${r1(48 + rndS() * 60)} 0 `
  }
  s += `<path d='${dry}' stroke='#FFFFFF' stroke-width='4' fill='none' opacity='0.4' stroke-linecap='round'/>`
  // 颜料飞溅点
  s += dotField(scatter(223, 70, 60, 140, 960, 820, 1.4, 4.2), '#D9532E', 0.55)
  s += dotField(scatter(227, 60, 60, 140, 960, 820, 1.2, 3.6), '#5E8F88', 0.55)
  // 右下颜料盘 + 毛笔（点题工具）
  s += `<ellipse cx='884' cy='1086' rx='150' ry='86' fill='#FFFFFF' stroke='#D8CDB2' stroke-width='4'/>`
  const pan = (cx: number, cy: number, r: number, color: string) =>
    circ(cx, cy, r, color, `opacity='0.9'`) + circ(cx - r * 0.3, cy - r * 0.3, r * 0.3, '#FFFFFF', `opacity='0.4'`)
  s += pan(812, 1058, 34, '#D9532E') + pan(892, 1042, 30, '#E8B33D') + pan(958, 1080, 32, '#5E8F88')
  s += pan(856, 1122, 28, '#EFA8B8') + pan(936, 1140, 24, ink)
  s += `<g transform='rotate(38 760 1160)'><rect x='742' y='1020' width='34' height='210' rx='15' fill='#8A6D4A'/><path d='M742 1230 h34 l-6 74 q-11 26 -22 0 Z' fill='#4A4238'/><path d='M748 1272 h22 l-4 32 q-7 16 -14 0 Z' fill='#D9532E'/></g>`
  return uri(W, H, s)
}

// ── 8. trend-collage-tear 撕纸拼贴（1080×1440）─────────────────────
// 撕纸碎片里有真内容：红片是太阳与飞鸟的版画、蓝片是城市天际线与月亮、
// 米片是大眼睛与花、报纸栏、邮票、条码票根、地图路线，胶带与订书钉固定。
export function collageArt(): string {
  const W = 1080, H = 1440
  const ink = '#17140F', red = '#D92B3A', blue = '#1D4ED8', cream = '#F8F2E2'
  let s = ''
  // 撕纸碎片轮廓：矩形四边锯齿抖动
  const torn = (x: number, y: number, w: number, h: number, seed: number): string => {
    const rnd = seeded(seed)
    const step = 34
    let d = `M${r1(x + rnd() * 10)} ${r1(y + rnd() * 8)}`
    for (let px = x + step; px < x + w; px += step) d += ` L${r1(px)} ${r1(y + (rnd() - 0.5) * 16)}`
    d += ` L${r1(x + w)} ${r1(y + rnd() * 10)}`
    for (let py = y + step; py < y + h; py += step) d += ` L${r1(x + w + (rnd() - 0.5) * 16)} ${r1(py)}`
    d += ` L${r1(x + w - rnd() * 10)} ${r1(y + h)}`
    for (let px = x + w - step; px > x; px -= step) d += ` L${r1(px)} ${r1(y + h + (rnd() - 0.5) * 16)}`
    d += ` L${r1(x)} ${r1(y + h - rnd() * 10)}`
    for (let py = y + h - step; py > y; py -= step) d += ` L${r1(x + (rnd() - 0.5) * 16)} ${r1(py)}`
    return d + ' Z'
  }
  const scrapShadow = (d: string) => `<path d='${d}' fill='#17140F' opacity='0.22' transform='translate(10 14)'/>`
  // 红片（上）：版画太阳、飞鸟、山峦剪影、半调网点
  const redD = torn(70, 190, 900, 430, 229)
  s += scrapShadow(redD)
  s += `<path d='${redD}' fill='${red}'/>`
  s += `<clipPath id='ccRed'><path d='${redD}'/></clipPath>`
  s += `<g clip-path='url(#ccRed)'>`
  s += circ(760, 330, 108, '#F2C230')
  s += circ(760, 330, 108, 'none', `stroke='${cream}' stroke-width='5' stroke-dasharray='4 12'`)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    s += stroke(`M${r1(760 + Math.cos(a) * 126)} ${r1(330 + Math.sin(a) * 126)} L${r1(760 + Math.cos(a) * 162)} ${r1(330 + Math.sin(a) * 162)}`, '#F2C230', 10)
  }
  const birdW = (x: number, y: number, k: number) =>
    stroke(`M${x - 34 * k} ${y} Q${x - 10 * k} ${y - 22 * k} ${x} ${y} Q${x + 10 * k} ${y - 22 * k} ${x + 34 * k} ${y}`, cream, 7 * k)
  s += birdW(250, 300, 1.1) + birdW(380, 248, 0.85) + birdW(150, 380, 0.7)
  s += `<path d='M40 620 L240 470 L400 570 L560 450 L720 560 L900 470 L1010 550 L1010 660 L40 660 Z' fill='${ink}' opacity='0.88'/>`
  s += dotField(scatter(233, 220, 90, 210, 860, 380, 2, 3.6), cream, 0.3)
  s += '</g>'
  // 蓝片（中）：夜城市天际线、窗灯、月亮、电车
  const blueD = torn(120, 600, 880, 400, 239)
  s += scrapShadow(blueD)
  s += `<path d='${blueD}' fill='${blue}'/>`
  s += `<clipPath id='ccBlue'><path d='${blueD}'/></clipPath>`
  s += `<g clip-path='url(#ccBlue)'>`
  s += circ(240, 706, 54, cream)
  s += circ(262, 692, 48, blue)
  s += dotField(scatter(241, 90, 140, 620, 840, 200, 1.6, 3.4), cream, 0.85)
  const rndB = seeded(251)
  let bx = 130
  while (bx < 980) {
    const bw = 62 + rndB() * 70
    const bh = 150 + rndB() * 190
    const by = 1000 - bh
    s += `<rect x='${r1(bx)}' y='${r1(by)}' width='${r1(bw)}' height='${r1(bh)}' fill='#12275E'/>`
    if (rndB() > 0.55) s += `<rect x='${r1(bx + bw / 2 - 3)}' y='${r1(by - 34)}' width='6' height='34' fill='#12275E'/>`
    for (let wy = by + 18; wy < 980; wy += 30) {
      for (let wx = bx + 12; wx < bx + bw - 12; wx += 26) {
        if (rndB() > 0.42) s += `<rect x='${r1(wx)}' y='${r1(wy)}' width='13' height='17' fill='#F2C230' opacity='${r1(0.55 + rndB() * 0.45)}'/>`
      }
    }
    bx += bw + 10 + rndB() * 16
  }
  // 电车剪影（前景）
  s += `<rect x='560' y='912' width='330' height='74' rx='16' fill='${ink}'/>`
  for (let i = 0; i < 5; i++) s += `<rect x='${584 + i * 62}' y='928' width='42' height='34' fill='#F2C230'/>`
  s += circ(630, 992, 20, ink) + circ(820, 992, 20, ink)
  s += stroke('M540 912 L700 856 L860 912', ink, 6)
  s += '</g>'
  // 米片（左下）：大眼睛 + 花 + 报纸栏
  const creamD = torn(70, 1020, 560, 300, 257)
  s += scrapShadow(creamD)
  s += `<path d='${creamD}' fill='${cream}'/>`
  s += `<clipPath id='ccCream'><path d='${creamD}'/></clipPath>`
  s += `<g clip-path='url(#ccCream)'>`
  // 眼睛：杏仁眼形、虹膜、睫毛
  s += `<path d='M130 1146 Q260 1052 396 1146 Q260 1230 130 1146 Z' fill='#FFFFFF' stroke='${ink}' stroke-width='7'/>`
  s += circ(263, 1144, 52, blue)
  s += circ(263, 1144, 26, ink)
  s += circ(278, 1128, 10, '#FFFFFF')
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.12 + i * 0.13)
    const x = 263 + Math.cos(a) * 118, y = 1146 + Math.sin(a) * 66
    s += stroke(`M${r1(x)} ${r1(y)} l${r1(Math.cos(a) * 30)} ${r1(Math.sin(a) * 30)}`, ink, 7)
  }
  // 花朵（右）
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4
    s += `<ellipse cx='${r1(512 + Math.cos(a) * 44)}' cy='${r1(1128 + Math.sin(a) * 44)}' rx='34' ry='22' fill='${red}' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(512 + Math.cos(a) * 44)} ${r1(1128 + Math.sin(a) * 44)})'/>`
  }
  s += circ(512, 1128, 30, '#F2C230')
  s += stroke('M512 1176 C506 1230 516 1270 504 1310', '#2E7A4E', 10)
  s += `<path d='M508 1246 q-52 -26 -84 4 q40 34 84 -4 Z' fill='#2E7A4E'/>`
  // 报纸栏线（底部）
  for (let i = 0; i < 4; i++) {
    s += `<rect x='110' y='${1262 + i * 20}' width='${300 - i * 36}' height='9' fill='${ink}' opacity='0.55'/>`
  }
  s += '</g>'
  // 邮票（右下）：齿孔边 + 火车图案
  s += `<g transform='rotate(6 830 1160)'>`
  s += `<rect x='700' y='1046' width='260' height='228' fill='#FFFFFF'/>`
  let perf = ''
  for (let x = 706; x <= 954; x += 22) { perf += `M${x} 1046 a7 7 0 1 0 0.1 0 `; perf += `M${x} 1274 a7 7 0 1 0 0.1 0 ` }
  for (let y = 1068; y <= 1252; y += 22) { perf += `M700 ${y} a7 7 0 1 0 0.1 0 `; perf += `M960 ${y} a7 7 0 1 0 0.1 0 ` }
  s += `<path d='${perf}' fill='#EDE7DA'/>`
  s += `<rect x='726' y='1072' width='208' height='176' fill='#BFD3E8'/>`
  s += circ(884, 1112, 26, '#F2C230')
  s += `<path d='M726 1180 L800 1118 L862 1166 L934 1108 L934 1248 L726 1248 Z' fill='#5C7A52'/>`
  s += `<rect x='762' y='1186' width='118' height='38' rx='8' fill='${red}'/>`
  s += `<rect x='762' y='1172' width='40' height='20' fill='${ink}'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='${818 + i * 22}' y='1194' width='15' height='16' fill='${cream}'/>`
  s += circ(788, 1230, 13, ink) + circ(852, 1230, 13, ink)
  s += stroke('M726 1244 H934', ink, 5)
  s += '</g>'
  // 票根条码（右上小片）
  s += `<g transform='rotate(-8 902 150)'>`
  s += `<rect x='772' y='104' width='260' height='92' fill='${cream}' stroke='${ink}' stroke-width='3'/>`
  const rndBar = seeded(263)
  let barX = 792
  while (barX < 980) {
    const bw = 3 + rndBar() * 9
    s += `<rect x='${r1(barX)}' y='120' width='${r1(bw)}' height='44' fill='${ink}'/>`
    barX += bw + 4 + rndBar() * 6
  }
  s += `<text x='792' y='186' font-family='monospace' font-size='21' fill='${ink}'>ADMIT ONE · 2026</text>`
  s += '</g>'
  // 地图路线小片（左上）：等高线 + 虚线路线 + 定位点
  s += `<g transform='rotate(-5 220 150)'>`
  s += `<rect x='84' y='76' width='272' height='150' fill='#EFE6CC' stroke='${ink}' stroke-width='3'/>`
  for (let i = 0; i < 4; i++) {
    s += `<ellipse cx='168' cy='150' rx='${34 + i * 26}' ry='${24 + i * 18}' fill='none' stroke='#B39468' stroke-width='3'/>`
  }
  s += stroke('M104 206 C160 160 220 196 268 138 C292 110 318 116 340 96', red, 5, `stroke-dasharray='11 9'`)
  s += circ(104, 206, 8, 'none', `stroke='${red}' stroke-width='5'`)
  s += `<path d='M340 72 c-14 0 -22 10 -22 20 c0 16 22 34 22 34 c0 0 22 -18 22 -34 c0 -10 -8 -20 -22 -20 Z' fill='${red}'/>`
  s += '</g>'
  // 胶带（半透明米黄，锯齿端）压住碎片接缝
  const tape = (x: number, y: number, rot: number) =>
    `<g transform='rotate(${rot} ${x + 110} ${y + 30})' opacity='0.75'><path d='M${x} ${y + 8} l14 -8 l10 12 l12 -10 l182 6 l-8 14 l12 10 l-14 12 l8 12 l-196 -4 l10 -14 l-14 -10 l12 -12 Z' fill='#F2E3B8'/></g>`
  s += tape(430, 566, -7)
  s += tape(700, 976, 9)
  s += tape(120, 990, -12)
  // 订书钉
  const staple = (x: number, y: number, rot: number) =>
    `<g transform='rotate(${rot} ${x} ${y})'><path d='M${x - 26} ${y + 8} v-12 h52 v12' stroke='#8A8F96' stroke-width='7' fill='none'/></g>`
  s += staple(920, 640, 18) + staple(160, 1060, -14)
  return uri(W, H, s)
}

// ── 9. pixel-dungeon-quest 像素地牢（1000×1000）───────────────────
// 像素格地牢场景：石砖墙、拱门石阶、双火把、持剑勇者精灵、史莱姆、
// 蝙蝠、敞开的宝箱与金币、药水瓶、石板地面；全部 20px 像素格绘制。
export function pixelDungeonArt(): string {
  const W = 1000, H = 1000
  const U = 20 // 像素格
  let s = ''
  // 石砖墙：逐块砖（错缝）+ 高光/暗边，按色合并 path
  const wallShades = ['#3A3348', '#443C56', '#332C42', '#4A425E']
  const shadePaths: string[] = wallShades.map(() => '')
  let mortar = ''
  const rndW = seeded(269)
  for (let row = 0; row < 17; row++) {
    const y = row * 40
    const off = row % 2 ? -60 : 0
    for (let x = off; x < 1000; x += 120) {
      const si = Math.floor(rndW() * 4)
      shadePaths[si] += `M${x + 3} ${y + 3} h114 v34 h-114 Z `
      mortar += `M${x + 3} ${y + 3} h114 M${x + 3} ${y + 3} v34 `
    }
  }
  wallShades.forEach((c, i) => { s += `<path d='${shadePaths[i]}' fill='${c}'/>` })
  s += `<path d='${mortar}' stroke='#241E30' stroke-width='4'/>`
  // 墙面苔藓与裂纹
  s += dotField(scatter(271, 90, 0, 0, 1000, 680, 3, 7), '#3E6B4A', 0.55)
  s += stroke('M150 60 l30 50 l-18 44 l34 52 M830 40 l-26 56 l20 40 l-30 58', '#241E30', 6)
  // 中央拱门：石框 + 门洞暗部 + 向下石阶 + 门洞微光
  s += `<path d='M340 680 L340 300 Q340 130 500 130 Q660 130 660 300 L660 680 Z' fill='#241E30'/>`
  s += `<path d='M372 680 L372 308 Q372 164 500 164 Q628 164 628 308 L628 680 Z' fill='#14101C'/>`
  for (let i = 0; i < 6; i++) {
    const y = 680 - i * 52
    const inset = i * 26
    s += `<rect x='${372 + inset}' y='${y - 52}' width='${256 - inset * 2}' height='52' fill='${i % 2 ? '#2C2438' : '#362C46'}'/>`
    s += `<rect x='${372 + inset}' y='${y - 52}' width='${256 - inset * 2}' height='10' fill='#4A425E'/>`
  }
  s += `<ellipse cx='500' cy='300' rx='86' ry='120' fill='#E8B33D' opacity='0.13'/>`
  // 拱门楔石（放射石块）
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i * Math.PI) / 8
    const x1 = 500 + Math.cos(a) * 168, y1 = 300 + Math.sin(a) * 168
    const x2 = 500 + Math.cos(a) * 204, y2 = 300 + Math.sin(a) * 204
    s += stroke(`M${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)}`, '#241E30', 7)
  }
  s += `<path d='M318 680 L318 300 Q318 108 500 108 Q682 108 682 300 L682 680' fill='none' stroke='#5A5070' stroke-width='16'/>`
  // 像素精灵绘制器：字符串地图 → 按色合并矩形 path
  const sprite = (map: string[], palette: Record<string, string>, ox: number, oy: number, u: number) => {
    const byColor: Record<string, string> = {}
    map.forEach((rowStr, ry) => {
      let runCh = '', runStart = 0
      const flush = (end: number) => {
        if (!runCh || runCh === '.') return
        const c = palette[runCh]
        if (!c) return
        byColor[c] = (byColor[c] || '') + `M${ox + runStart * u} ${oy + ry * u} h${(end - runStart) * u} v${u} h${-(end - runStart) * u} Z `
      }
      for (let rx = 0; rx <= rowStr.length; rx++) {
        const ch = rx < rowStr.length ? rowStr[rx] : '.'
        if (ch !== runCh) { flush(rx); runCh = ch; runStart = rx }
      }
    })
    return Object.entries(byColor).map(([c, d]) => `<path d='${d}' fill='${c}'/>`).join('')
  }
  // 火把（双侧）：铁架、木柄、三层像素火焰
  const torch = (x: number, y: number) => {
    let g = `<ellipse cx='${x + 30}' cy='${y + 70}' rx='118' ry='150' fill='#E8873D' opacity='0.14'/>`
    g += sprite([
      '..r..',
      '.ror.',
      'rooor',
      'royor',
      '.oyy.',
      '..y..',
    ], { r: '#D9532E', o: '#E8873D', y: '#F2C230' }, x, y, 12)
    g += `<rect x='${x + 6}' y='${y + 76}' width='48' height='16' fill='#3A3630'/>`
    g += `<rect x='${x + 20}' y='${y + 92}' width='20' height='92' fill='#6B4A2E'/>`
    g += `<rect x='${x + 20}' y='${y + 116}' width='20' height='12' fill='#4E3420'/>`
    g += `<path d='M${x + 30} ${y + 184} l-34 40 M${x + 30} ${y + 184} l34 40' stroke='#3A3630' stroke-width='12'/>`
    return g
  }
  s += torch(150, 250)
  s += torch(790, 250)
  // 石板地面（透视横缝 + 纵缝 + 碎石）
  s += `<rect x='0' y='680' width='1000' height='320' fill='#2C2438'/>`
  let floorLines = ''
  for (let i = 0; i < 6; i++) floorLines += `M0 ${680 + i * 54} H1000 `
  for (let i = -4; i <= 4; i++) floorLines += `M${500 + i * 90} 680 L${500 + i * 190} 1000 `
  s += `<path d='${floorLines}' stroke='#1C1626' stroke-width='6'/>`
  s += dotField(scatter(277, 70, 20, 700, 960, 280, 3, 8), '#4A425E', 0.8)
  // 勇者精灵（左前）：头盔、脸、盔甲、剑、盾、靴
  const hero = [
    '....hhhh....',
    '...hhhhhh...',
    '..hhHHHHhh..',
    '..hffffffh..',
    '..fefeffef..',
    '...ffffff...',
    '....ssss....',
    '.aaAAAAAAaS.',
    'aAAAggggAAaS',
    'aAAgGGGGgAAS',
    '.aaAggggAab.',
    '..AAAAAAAA..',
    '..ppp..ppp..',
    '..ppp..ppp..',
    '.bbbb..bbbb.',
  ]
  s += `<ellipse cx='270' cy='884' rx='150' ry='26' fill='#14101C' opacity='0.6'/>`
  s += sprite(hero, {
    h: '#8A8F96', H: '#C9CCD1', f: '#F0C8A0', e: '#241E30', s: '#D9532E',
    a: '#5A6B8A', A: '#7A8FB0', g: '#E8B33D', G: '#B8862A', S: '#E8E2D4',
    b: '#4E3420', p: '#3A4A6B',
  }, 150, 560, 20)
  // 剑（斜举）与盾（圆盾带纹章）
  s += `<g transform='rotate(38 420 640)'><rect x='408' y='470' width='24' height='150' fill='#E8E2D4'/><path d='M408 470 h24 l-12 -40 Z' fill='#E8E2D4'/><rect x='386' y='618' width='68' height='18' fill='#E8B33D'/><rect x='410' y='636' width='20' height='52' fill='#6B4A2E'/></g>`
  s += circ(128, 716, 76, '#7A4E2C')
  s += circ(128, 716, 76, 'none', `stroke='#4E3420' stroke-width='12'`)
  s += circ(128, 716, 46, '#5A6B8A')
  s += poly([[128, 682], [142, 708], [170, 710], [148, 728], [156, 756], [128, 740], [100, 756], [108, 728], [86, 710], [114, 708]], '#E8B33D')
  // 史莱姆（右前）：果冻身、高光、眼睛、腮红
  const slime = [
    '....gggg....',
    '..gggggggg..',
    '.ggGGgggggg.',
    '.gGGggggggg.',
    'gggggggggggg',
    'ggwwggggwwgg',
    'ggwwggggwwgg',
    'gggggggggggg',
    'ggggrrrrgggg',
    '.gggggggggg.',
  ]
  s += `<ellipse cx='760' cy='886' rx='140' ry='24' fill='#14101C' opacity='0.6'/>`
  s += sprite(slime, { g: '#4EA86B', G: '#8FD0A4', w: '#1C2A1E', r: '#E88FA3' }, 640, 680, 20)
  // 蝙蝠（右上）
  const bat = [
    'ww........ww',
    'www..bb..www',
    '.wwwbbbbwww.',
    '..wbe bbew..'.replace(' ', ''),
    '...bbbbbb...',
    '....b..b....',
  ]
  s += sprite(bat, { w: '#4A3A5E', b: '#6B5484', e: '#F2C230' }, 724, 108, 16)
  s += sprite(bat, { w: '#3A2E4A', b: '#55436B', e: '#F2C230' }, 96, 92, 12)
  // 宝箱（中前右）：箱体、敞开的盖、金币堆、锁扣、铁箍
  s += `<ellipse cx='540' cy='930' rx='150' ry='24' fill='#14101C' opacity='0.6'/>`
  s += `<path d='M430 852 L430 764 Q540 706 650 764 L650 852 Z' fill='#6B4A2E' transform='rotate(-24 430 852)'/>`
  s += `<rect x='430' y='832' width='220' height='96' fill='#7A5836'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='430' y1='${856 + i * 24}' x2='650' y2='${856 + i * 24}' stroke='#543E24' stroke-width='5'/>`
  s += `<rect x='462' y='832' width='22' height='96' fill='#3A3630'/><rect x='596' y='832' width='22' height='96' fill='#3A3630'/>`
  const rndCoin = seeded(281)
  for (let i = 0; i < 42; i++) {
    const x = 448 + rndCoin() * 184, y = 806 + rndCoin() * 34 - Math.abs(x - 540) * 0.12
    s += circ(x, y, 11, '#F2C230', `stroke='#B8862A' stroke-width='3'`)
  }
  s += `<rect x='518' y='852' width='44' height='52' rx='6' fill='#E8B33D' stroke='#8A6420' stroke-width='5'/>`
  s += circ(540, 874, 9, '#543E24')
  // 散落金币与宝石
  for (let i = 0; i < 18; i++) {
    s += circ(380 + rndCoin() * 340, 936 + rndCoin() * 44, 9, '#F2C230', `stroke='#B8862A' stroke-width='3'`)
  }
  s += poly([[700, 930], [724, 906], [748, 930], [724, 962]], '#D9532E')
  s += poly([[700, 930], [724, 906], [724, 962]], '#F08A7E')
  s += poly([[330, 946], [350, 926], [370, 946], [350, 972]], '#3E9DB8')
  // 药水瓶（左前）：圆瓶、红药水、软木塞、气泡
  s += `<path d='M84 884 c-26 -34 -10 -84 24 -98 v-34 h36 v34 c34 14 50 64 24 98 c-20 26 -64 26 -84 0 Z' fill='#BFD8D2' opacity='0.5'/>`
  s += `<path d='M92 880 c-18 -26 -6 -62 20 -74 h28 c26 12 38 48 20 74 c-16 20 -52 20 -68 0 Z' fill='#D92B3A'/>`
  s += `<rect x='108' y='726' width='36' height='30' fill='#C4A173'/>`
  s += dotField(scatter(283, 16, 100, 820, 56, 70, 2.5, 5), '#F6C4CE', 0.9)
  void U
  return uri(W, H, s)
}

// ── 10. business-product-poster 产品海报（1080×1920）───────────────
// 山野背景剪影前一支徒步背包产品主体：包身分片、顶盖、前面袋、
// 侧袋水壶、肩带、扣具、拉链、登山杖；参数引线指向包体部位。
export function backpackArt(): string {
  const W = 1080, H = 1920
  const amber = '#E8A33D', amberD = '#B97A26', olive = '#5C6B46', oliveD = '#435136'
  const fabric = '#8A6A44', fabricD = '#6B5138', cream = '#F2EAD8', ink = '#1B1712'
  let s = ''
  // 夜空与远山（剪影三层）+ 雪线 + 星点
  s += `<rect x='0' y='0' width='1080' height='1920' fill='#241C12'/>`
  s += dotField(scatter(293, 130, 0, 0, W, 620, 1.4, 3.2), cream, 0.7)
  s += circ(880, 210, 62, cream)
  s += circ(880, 210, 62, 'none', `stroke='#D8CBB0' stroke-width='4' stroke-dasharray='3 10'`)
  s += `<path d='M0 640 L180 420 L340 560 L520 380 L700 560 L880 430 L1080 580 L1080 1920 L0 1920 Z' fill='#3A2E1E'/>`
  s += `<path d='M470 430 L520 380 L574 432 L544 446 L520 428 L496 448 Z' fill='#E8DFC8' opacity='0.85'/>`
  s += `<path d='M0 820 L240 620 L460 780 L680 600 L900 770 L1080 660 L1080 1920 L0 1920 Z' fill='#2E2416'/>`
  s += `<path d='M0 1080 Q300 960 600 1040 Q880 1110 1080 1020 L1080 1920 L0 1920 Z' fill='#1E170E'/>`
  // 等高线（山体纹理）
  for (let i = 0; i < 5; i++) {
    s += stroke(`M${60 + i * 30} ${700 + i * 66} Q540 ${620 + i * 66} ${1020 - i * 30} ${690 + i * 66}`, cream, 2, `opacity='0.1'`)
  }
  // 松林剪影（中景）
  const pine = (x: number, groundY: number, h: number, fill: string) => {
    const w = h * 0.44
    let d = `M${r1(x)} ${r1(groundY - h)}`
    for (let i = 0; i < 5; i++) {
      const ty = groundY - h + (h * 0.8 * (i + 1)) / 5
      const tw = (w / 2) * (0.26 + (0.74 * (i + 1)) / 5)
      d += ` L${r1(x + tw)} ${r1(ty)} L${r1(x + tw * 0.4)} ${r1(ty - h * 0.05)}`
    }
    d += ` L${r1(x + h * 0.04)} ${groundY} L${r1(x - h * 0.04)} ${groundY}`
    for (let i = 4; i >= 0; i--) {
      const ty = groundY - h + (h * 0.8 * (i + 1)) / 5
      const tw = (w / 2) * (0.26 + (0.74 * (i + 1)) / 5)
      d += ` L${r1(x - tw * 0.4)} ${r1(ty - h * 0.05)} L${r1(x - tw)} ${r1(ty)}`
    }
    return `<path d='${d} Z' fill='${fill}'/>`
  }
  const rndPine = seeded(307)
  for (let i = 0; i < 16; i++) s += pine(30 + rndPine() * 1020, 1080 + rndPine() * 90, 120 + rndPine() * 110, '#171208')
  // 产品台座投影
  s += `<ellipse cx='652' cy='1246' rx='360' ry='52' fill='#000000' opacity='0.55'/>`
  s += `<ellipse cx='652' cy='1238' rx='290' ry='40' fill='#000000' opacity='0.5'/>`
  // 登山杖（包后交叉两支）
  const pole = (x: number, rot: number) =>
    `<g transform='rotate(${rot} ${x} 1240)'><rect x='${x - 9}' y='620' width='18' height='560' rx='9' fill='#8A8F96'/><rect x='${x - 9}' y='760' width='18' height='16' fill='${ink}'/><rect x='${x - 9}' y='960' width='18' height='16' fill='${ink}'/><rect x='${x - 13}' y='540' width='26' height='92' rx='13' fill='${ink}'/><path d='M${x - 13} 556 q-44 20 -30 62' stroke='${amber}' stroke-width='9' fill='none'/><path d='M${x - 26} 1180 h52 l-26 60 Z' fill='${ink}'/></g>`
  s += pole(330, 9)
  s += pole(880, -8)
  // 背包主体（中心偏右，给左侧参数徽章留位）
  const bx = 652 // 包体中心 x
  // 肩带（两侧垂落，带调节扣）
  s += stroke(`M${bx - 190} 640 C${bx - 300} 780 ${bx - 310} 980 ${bx - 250} 1140`, oliveD, 44)
  s += stroke(`M${bx + 190} 640 C${bx + 300} 780 ${bx + 310} 980 ${bx + 250} 1140`, oliveD, 44)
  s += stroke(`M${bx - 190} 640 C${bx - 300} 780 ${bx - 310} 980 ${bx - 250} 1140`, olive, 30)
  s += stroke(`M${bx + 190} 640 C${bx + 300} 780 ${bx + 310} 980 ${bx + 250} 1140`, olive, 30)
  // 包身
  s += `<path d='M${bx - 215} 1240 L${bx - 228} 760 Q${bx - 228} 600 ${bx - 120} 560 L${bx + 120} 560 Q${bx + 228} 600 ${bx + 228} 760 L${bx + 215} 1240 Q${bx} 1276 ${bx - 215} 1240 Z' fill='${fabric}'/>`
  s += `<path d='M${bx - 215} 1240 L${bx - 228} 760 Q${bx - 228} 600 ${bx - 120} 560 L${bx - 40} 560 L${bx - 60} 1256 Q${bx - 150} 1258 ${bx - 215} 1240 Z' fill='${fabricD}' opacity='0.65'/>`
  s += `<path d='M${bx + 215} 1240 L${bx + 228} 760 Q${bx + 228} 600 ${bx + 120} 560 L${bx + 70} 560 L${bx + 90} 1258 Q${bx + 160} 1256 ${bx + 215} 1240 Z' fill='#9A7A52' opacity='0.8'/>`
  // 面料织纹（细密斜线，裁剪在包身内）
  s += `<clipPath id='packBody'><path d='M${bx - 215} 1240 L${bx - 228} 760 Q${bx - 228} 600 ${bx - 120} 560 L${bx + 120} 560 Q${bx + 228} 600 ${bx + 228} 760 L${bx + 215} 1240 Q${bx} 1276 ${bx - 215} 1240 Z'/></clipPath>`
  let weave = ''
  for (let x = bx - 420; x < bx + 240; x += 17) weave += `M${x} 1280 L${x + 300} 540 `
  s += `<g clip-path='url(#packBody)'><path d='${weave}' stroke='${ink}' stroke-width='2' opacity='0.13'/></g>`
  // 顶盖（brain lid）+ 提手 + 顶盖拉链
  s += `<path d='M${bx - 196} 668 Q${bx - 200} 540 ${bx - 96} 512 L${bx + 96} 512 Q${bx + 200} 540 ${bx + 196} 668 Q${bx} 706 ${bx - 196} 668 Z' fill='${olive}'/>`
  s += `<path d='M${bx - 196} 668 Q${bx} 706 ${bx + 196} 668 L${bx + 190} 700 Q${bx} 738 ${bx - 190} 700 Z' fill='${oliveD}'/>`
  s += stroke(`M${bx - 150} 640 Q${bx} 676 ${bx + 150} 640`, ink, 7, `stroke-dasharray='12 9' opacity='0.75'`)
  s += circ(bx + 150, 640, 13, amber)
  s += stroke(`M${bx - 56} 516 C${bx - 50} 452 ${bx + 50} 452 ${bx + 56} 516`, oliveD, 26)
  s += stroke(`M${bx - 56} 516 C${bx - 50} 452 ${bx + 50} 452 ${bx + 56} 516`, olive, 15)
  // 前面袋（大袋 + 拉链 + 反光条 + 品牌织标）
  s += `<path d='M${bx - 148} 1180 L${bx - 156} 880 Q${bx - 156} 812 ${bx - 84} 800 L${bx + 84} 800 Q${bx + 156} 812 ${bx + 156} 880 L${bx + 148} 1180 Q${bx} 1206 ${bx - 148} 1180 Z' fill='${olive}'/>`
  s += `<path d='M${bx - 148} 1180 L${bx - 156} 880 Q${bx - 156} 812 ${bx - 84} 800 L${bx - 20} 800 L${bx - 26} 1196 Q${bx - 96} 1198 ${bx - 148} 1180 Z' fill='${oliveD}' opacity='0.55'/>`
  s += stroke(`M${bx - 118} 862 Q${bx} 838 ${bx + 118} 862`, ink, 8, `stroke-dasharray='13 10' opacity='0.8'`)
  s += `<rect x='${bx + 104}' y='846' width='16' height='42' rx='8' fill='${amber}' transform='rotate(14 ${bx + 112} 867)'/>`
  s += `<rect x='${bx - 118}' y='1046' width='236' height='20' fill='${cream}' opacity='0.85'/>`
  s += `<rect x='${bx - 52}' y='940' width='104' height='52' fill='${amber}'/>`
  s += `<text x='${bx}' y='976' font-family='monospace' font-size='30' font-weight='700' fill='${ink}' text-anchor='middle'>RIDGE</text>`
  // 压缩带 + 插扣（左右各一，横贯包身）
  for (const y of [760, 1080]) {
    s += `<rect x='${bx - 232}' y='${y}' width='464' height='34' fill='${ink}' opacity='0.82'/>`
    s += `<rect x='${bx - 34}' y='${y - 8}' width='68' height='50' rx='9' fill='#3A3630'/>`
    s += `<rect x='${bx - 20}' y='${y + 2}' width='40' height='30' rx='6' fill='${amber}'/>`
  }
  // 侧袋 + 水壶（右）
  s += `<path d='M${bx + 196} 1140 L${bx + 196} 940 Q${bx + 282} 952 ${bx + 286} 1030 L${bx + 282} 1140 Q${bx + 240} 1164 ${bx + 196} 1140 Z' fill='${oliveD}'/>`
  s += `<rect x='${bx + 214}' y='872' width='56' height='150' rx='24' fill='#3E7A8C'/>`
  s += `<rect x='${bx + 226}' y='838' width='32' height='44' rx='8' fill='${ink}'/>`
  s += `<rect x='${bx + 214}' y='928' width='56' height='20' fill='${cream}' opacity='0.8'/>`
  // 左侧挂点：登山扣 + 哨子
  s += `<circle cx='${bx - 252}' cy='880' r='30' fill='none' stroke='${amber}' stroke-width='13'/>`
  s += `<rect x='${bx - 266}' y='908' width='28' height='58' rx='12' fill='${amberD}'/>`
  // 缝线（包身边缘虚线）
  s += stroke(`M${bx - 196} 1226 L${bx - 208} 770 Q${bx - 208} 622 ${bx - 112} 584`, cream, 4, `stroke-dasharray='11 10' opacity='0.55'`)
  s += stroke(`M${bx + 196} 1226 L${bx + 208} 770 Q${bx + 208} 622 ${bx + 112} 584`, cream, 4, `stroke-dasharray='11 10' opacity='0.55'`)
  s += stroke(`M${bx - 132} 1166 L${bx - 140} 886 Q${bx - 140} 828 ${bx - 80} 818`, cream, 4, `stroke-dasharray='11 10' opacity='0.5'`)
  // 参数引线：自包体部位引向左侧徽章区（徽章由模板元素排布）
  const leader = (x1: number, y1: number, x2: number, y2: number) =>
    circ(x1, y1, 10, amber) + circ(x1, y1, 10, 'none', `stroke='${ink}' stroke-width='3'`) +
    stroke(`M${x1} ${y1} L${x2 + 56} ${y2} L${x2} ${y2}`, amber, 4, `opacity='0.9'`) +
    circ(x2, y2, 6, amber)
  s += leader(bx - 120, 620, 396, 458)
  s += leader(bx - 170, 960, 396, 606)
  s += leader(bx - 140, 1160, 396, 754)
  return uri(W, H, s)
}

// ── 11. hy-foil-emboss 烫金压凹（1080×1350）───────────────────────
// 烫金器物纹样主体：拱形龛内一只描金花瓶，牡丹枝蔓自瓶口舒展，
// 飞鸟停枝；金线分粗细三档 + 压凹暗影错位，营造烫金凹凸。
export function foilEmbossArt(): string {
  const W = 1080, H = 1350
  const gold = '#E6C878', goldD = '#8A6A2E', goldL = '#F6E3AC'
  let s = ''
  // 拱形龛（双线）+ 龛内放射细纹
  const arch = (inset: number) =>
    `M${240 + inset} 880 L${240 + inset} 420 Q${240 + inset} 150 540 150 Q${840 - inset} 150 ${840 - inset} 420 L${840 - inset} 880`
  s += `<path d='${arch(0)}' fill='none' stroke='${gold}' stroke-width='3' opacity='0.75'/>`
  s += `<path d='${arch(22)}' fill='none' stroke='${goldD}' stroke-width='2' opacity='0.8'/>`
  let rays = ''
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI + (i * Math.PI) / 16
    rays += `M${r1(540 + Math.cos(a) * 120)} ${r1(430 + Math.sin(a) * 120)} L${r1(540 + Math.cos(a) * 272)} ${r1(430 + Math.sin(a) * 272)} `
  }
  s += `<path d='${rays}' stroke='${goldD}' stroke-width='2' opacity='0.35'/>`
  s += circ(540, 430, 272, 'none', `stroke='${goldD}' stroke-width='2' opacity='0.3' stroke-dasharray='3 12'`)
  // 牡丹花（描金层叠花瓣：外瓣/中瓣/内瓣 + 花蕊点）
  const peony = (cx: number, cy: number, r: number, seed: number) => {
    let g = ''
    const rnd = seeded(seed)
    for (let layer = 0; layer < 3; layer++) {
      const n = 8 - layer
      const rr = r * (1 - layer * 0.26)
      for (let k = 0; k < n; k++) {
        const a = (k * Math.PI * 2) / n + layer * 0.4 + rnd() * 0.12
        const px = cx + Math.cos(a) * rr * 0.52
        const py = cy + Math.sin(a) * rr * 0.52
        const rot = (a * 180) / Math.PI + 90
        g += `<path d='M0 ${-rr * 0.62} C${rr * 0.42} ${-rr * 0.3} ${rr * 0.36} ${rr * 0.34} 0 ${rr * 0.44} C${-rr * 0.36} ${rr * 0.34} ${-rr * 0.42} ${-rr * 0.3} 0 ${-rr * 0.62} Z' fill='none' stroke='${layer === 2 ? goldL : gold}' stroke-width='${layer === 0 ? 4.5 : 3.6}' transform='translate(${r1(px)} ${r1(py)}) rotate(${r1(rot)})'/>`
        g += `<path d='M0 ${-rr * 0.5} L0 ${rr * 0.32}' stroke='${goldD}' stroke-width='2' opacity='0.7' transform='translate(${r1(px)} ${r1(py)}) rotate(${r1(rot)})'/>`
      }
    }
    g += circ(cx, cy, r * 0.16, 'none', `stroke='${goldL}' stroke-width='3.5'`)
    const stamens: Array<[number, number, number]> = []
    for (let k = 0; k < 14; k++) {
      const a = (k * Math.PI * 2) / 14
      stamens.push([cx + Math.cos(a) * r * 0.24, cy + Math.sin(a) * r * 0.24, 4.6])
    }
    g += dotField(stamens, goldL, 0.95)
    return g
  }
  // 枝蔓（自瓶口向两侧舒展）+ 叶（描金叶形 + 叶脉）
  const leafG = (x: number, y: number, rot: number, k: number) => {
    let g = `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${k})'>`
    g += `<path d='M0 0 Q44 -38 104 -34 Q92 22 40 34 Q10 38 0 0 Z' fill='none' stroke='${gold}' stroke-width='4'/>`
    g += stroke('M6 2 Q52 -8 98 -30', goldD, 3)
    for (let i = 1; i < 5; i++) {
      g += stroke(`M${14 + i * 18} ${-2 - i * 4} l14 -18 M${14 + i * 18} ${2 - i * 3} l16 12`, goldD, 2.4, `opacity='0.75'`)
    }
    return g + '</g>'
  }
  s += stroke('M540 700 C470 590 380 540 300 470', gold, 6)
  s += stroke('M540 700 C620 580 716 536 792 452', gold, 6)
  s += stroke('M540 700 C536 590 540 500 540 420', gold, 6)
  s += stroke('M452 596 C410 540 396 500 402 452 M646 588 C694 536 706 496 698 448', goldD, 4)
  s += leafG(392, 540, -142, 1) + leafG(688, 532, -38, 1)
  s += leafG(452, 640, -168, 0.9) + leafG(636, 640, -12, 0.9)
  s += leafG(500, 520, -108, 0.8) + leafG(588, 514, -66, 0.8)
  // 三朵牡丹 + 两枚花苞
  s += peony(540, 372, 118, 311)
  s += peony(296, 458, 82, 313)
  s += peony(796, 442, 88, 317)
  const bud = (x: number, y: number, rot: number) =>
    `<g transform='translate(${x} ${y}) rotate(${rot})'><path d='M0 -52 C30 -22 30 30 0 52 C-30 30 -30 -22 0 -52 Z' fill='none' stroke='${gold}' stroke-width='4.5'/><path d='M0 -52 C12 -20 12 26 0 52 M0 -52 C-12 -20 -12 26 0 52' stroke='${goldD}' stroke-width='3' fill='none'/><path d='M-26 40 Q0 62 26 40' stroke='${gold}' stroke-width='4' fill='none'/></g>`
  s += bud(404, 430, -24) + bud(700, 424, 22)
  // 飞鸟（停枝，描金）
  s += `<g transform='translate(742 300)'>`
  s += `<path d='M0 0 C36 -34 84 -30 108 6 C84 34 34 38 0 14 Z' fill='none' stroke='${goldL}' stroke-width='4.5'/>`
  s += circ(102, -8, 20, 'none', `stroke='${goldL}' stroke-width='4.5'`)
  s += poly([[120, -14], [148, -6], [120, 2]], goldL)
  s += circ(106, -12, 4, goldL)
  s += `<path d='M14 12 C44 -8 78 -6 96 12 C66 28 34 28 14 12 Z' fill='none' stroke='${gold}' stroke-width='3.6'/>`
  s += stroke('M2 12 C-40 26 -70 52 -84 92 M14 20 C-22 40 -44 68 -52 102', gold, 5)
  s += stroke('M44 36 v26 M66 36 v26', gold, 4)
  s += '</g>'
  // 花瓶（描金轮廓 + 瓶身缠枝纹 + 底座）
  s += `<path d='M486 700 h108 l14 60 c58 34 86 92 78 160 c-9 76 -66 128 -146 128 c-80 0 -137 -52 -146 -128 c-8 -68 20 -126 78 -160 Z' fill='none' stroke='${goldL}' stroke-width='6'/>`
  s += `<path d='M486 700 h108 l6 34 h-120 Z' fill='none' stroke='${gold}' stroke-width='4'/>`
  s += `<ellipse cx='540' cy='700' rx='56' ry='13' fill='none' stroke='${goldL}' stroke-width='5'/>`
  // 瓶身缠枝卷草纹（螺旋卷须成带）
  let scrollBand = ''
  for (let i = 0; i < 7; i++) {
    const x = 448 + i * 31
    scrollBand += `M${x} 880 a17 17 0 1 1 17 17 a10 10 0 1 0 -10 -10 `
  }
  s += `<path d='${scrollBand}' fill='none' stroke='${gold}' stroke-width='3.6' opacity='0.9'/>`
  s += stroke('M428 826 Q540 856 652 826 M436 946 Q540 976 644 946', goldD, 3.5)
  s += peony(540, 884, 40, 331)
  // 底座几案 + 散落金点（压凹纸纹）
  s += stroke('M360 1064 H720', gold, 5)
  s += stroke('M392 1064 v34 M688 1064 v34 M392 1098 H688', goldD, 4)
  s += dotField(scatter(337, 130, 140, 120, 800, 1020, 1.4, 3), goldD, 0.4)
  // 四角如意纹角饰
  const corner = (x: number, y: number, sx: number, sy: number) =>
    `<g transform='translate(${x} ${y}) scale(${sx} ${sy})'><path d='M0 74 L0 26 Q0 0 26 0 L74 0' fill='none' stroke='${gold}' stroke-width='3.5'/><path d='M14 74 L14 34 Q14 14 34 14 L74 14' fill='none' stroke='${goldD}' stroke-width='2.5'/><circle cx='30' cy='30' r='7' fill='none' stroke='${gold}' stroke-width='3'/></g>`
  s += corner(120, 120, 1, 1) + corner(960, 120, -1, 1) + corner(120, 1230, 1, -1) + corner(960, 1230, -1, -1)
  return uri(W, H, s)
}

// ── 12. hy-foil-luxe 金属箔轻奢（1080×1350）───────────────────────
// 烫金星盘主体：悬环、刻度圈、星座点线、指针与底座——守恒与方位的器物；
// 删除无出处数字，三栏改为长期/审慎/守信（模板元素排布）。
export function foilLuxeArt(): string {
  const W = 1080, H = 1350
  const gold = '#C9A24B', goldL = '#E8CE8A', goldD = '#8A6E2E', cream = '#F3ECDD'
  let s = ''
  const cx = 540, cy = 520
  // 背景星图：淡星座连线 + 星点（有出处：星盘的星空）
  const rndStar = seeded(347)
  const stars: Array<[number, number, number]> = []
  for (let i = 0; i < 150; i++) stars.push([rndStar() * W, rndStar() * 980, 1.2 + rndStar() * 2.4])
  s += dotField(stars, cream, 0.5)
  const constellations: Array<Array<[number, number]>> = [
    [[140, 180], [220, 130], [310, 176], [392, 128]],
    [[720, 150], [806, 208], [884, 160], [950, 226]],
    [[120, 640], [196, 700], [176, 790]],
    [[900, 620], [962, 700], [920, 792]],
  ]
  for (const linePts of constellations) {
    s += `<polyline points='${pts(linePts)}' fill='none' stroke='${goldD}' stroke-width='2' opacity='0.65'/>`
    for (const [x, y] of linePts) s += circ(x, y, 5, goldL)
  }
  // 悬环 + 连接件
  s += circ(cx, 196, 52, 'none', `stroke='${goldL}' stroke-width='9'`)
  s += circ(cx, 196, 52, 'none', `stroke='${goldD}' stroke-width='3' stroke-dasharray='4 14'`)
  s += `<rect x='${cx - 20}' y='240' width='40' height='64' rx='10' fill='none' stroke='${goldL}' stroke-width='7'/>`
  // 星盘外圈（双环 + 刻度：长刻度每 30 度、短刻度每 6 度）
  s += circ(cx, cy, 300, 'none', `stroke='${goldL}' stroke-width='10'`)
  s += circ(cx, cy, 272, 'none', `stroke='${gold}' stroke-width='3'`)
  let ticks = ''
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30
    const long = i % 5 === 0
    const r0 = long ? 238 : 254
    ticks += `M${r1(cx + Math.cos(a) * r0)} ${r1(cy + Math.sin(a) * r0)} L${r1(cx + Math.cos(a) * 270)} ${r1(cy + Math.sin(a) * 270)} `
  }
  s += `<path d='${ticks}' stroke='${goldL}' stroke-width='4'/>`
  // 黄道带：十二宫格（扇区 + 宫位点）
  for (let i = 0; i < 12; i++) {
    const a0 = (i * Math.PI) / 6, a1 = ((i + 1) * Math.PI) / 6
    const p = (r: number, a: number): Pt => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
    const [x0, y0] = p(236, a0), [x1, y1] = p(236, a1), [x2, y2] = p(196, a1), [x3, y3] = p(196, a0)
    s += `<path d='M${r1(x0)} ${r1(y0)} A236 236 0 0 1 ${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)} A196 196 0 0 0 ${r1(x3)} ${r1(y3)} Z' fill='${i % 2 ? gold : goldD}' opacity='${i % 2 ? 0.2 : 0.32}' stroke='${gold}' stroke-width='2.5'/>`
    const am = (a0 + a1) / 2
    s += circ(cx + Math.cos(am) * 216, cy + Math.sin(am) * 216, 7, goldL)
    s += circ(cx + Math.cos(am - 0.09) * 216, cy + Math.sin(am - 0.09) * 216, 3.4, gold)
    s += circ(cx + Math.cos(am + 0.09) * 216, cy + Math.sin(am + 0.09) * 216, 3.4, gold)
  }
  // 内盘：同心圈 + 放射辐条 + 偏心小圈（本轮）
  s += circ(cx, cy, 196, 'none', `stroke='${gold}' stroke-width='3'`)
  s += circ(cx, cy, 150, 'none', `stroke='${goldD}' stroke-width='2.5' stroke-dasharray='3 10'`)
  s += circ(cx, cy, 104, 'none', `stroke='${gold}' stroke-width='2.5'`)
  let spokes = ''
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + 0.13
    spokes += `M${r1(cx + Math.cos(a) * 56)} ${r1(cy + Math.sin(a) * 56)} L${r1(cx + Math.cos(a) * 194)} ${r1(cy + Math.sin(a) * 194)} `
  }
  s += `<path d='${spokes}' stroke='${goldD}' stroke-width='2.5' opacity='0.8'/>`
  s += circ(cx + 96, cy - 78, 52, 'none', `stroke='${goldL}' stroke-width='3.5'`)
  s += circ(cx + 96, cy - 78, 52, 'none', `stroke='${goldD}' stroke-width='2' stroke-dasharray='3 9'`)
  s += circ(cx + 96, cy - 78, 9, goldL)
  s += circ(cx - 112, cy + 92, 38, 'none', `stroke='${gold}' stroke-width='3'`)
  s += circ(cx - 112, cy + 92, 7, gold)
  // 指针（照准仪）：长针 + 尾锤 + 中心轴
  s += `<g transform='rotate(-32 ${cx} ${cy})'>`
  s += poly([[cx - 16, cy + 26], [cx, cy - 262], [cx + 16, cy + 26]], goldL)
  s += poly([[cx - 13, cy + 20], [cx, cy + 168], [cx + 13, cy + 20]], gold)
  s += circ(cx, cy + 188, 26, 'none', `stroke='${goldL}' stroke-width='7'`)
  s += '</g>'
  s += circ(cx, cy, 34, goldD)
  s += circ(cx, cy, 34, 'none', `stroke='${goldL}' stroke-width='5'`)
  s += circ(cx, cy, 12, goldL)
  // 底座：支架 + 横梁 + 铭牌
  s += stroke(`M${cx - 150} 806 L${cx - 196} 934 M${cx + 150} 806 L${cx + 196} 934`, gold, 13)
  s += stroke(`M${cx - 196} 934 H${cx + 196}`, goldL, 11)
  s += `<rect x='${cx - 86}' y='902' width='172' height='44' rx='8' fill='none' stroke='${gold}' stroke-width='3.5'/>`
  s += stroke(`M${cx - 58} 924 H${cx + 58}`, goldL, 5, `stroke-dasharray='16 10'`)
  s += circ(cx - 196, 946, 13, gold) + circ(cx + 196, 946, 13, gold)
  return uri(W, H, s)
}
