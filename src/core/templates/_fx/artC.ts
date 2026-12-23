// src/core/templates/_fx/artC.ts
// C 组模板重做（handdrawn 8 张 + chinese 5 张）的 SVG 主体插画。
// 每张一幅完整场景，走 image 元素 data URI 通道；颜色写死为各模板默认
// preset 色板，preset 变体均在同一色族内。# 在 data URI 中编码为 %23。
// handdrawn 保持手绘感：抖线、纸纹、胶带，但主体是画出来的场景物件。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n)
const o2 = (n: number) => Math.round(n * 100) / 100

/** 纸纹颗粒 */
function grain(w: number, h: number, n: number, color: string, op: number, seed: number): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    s += `<circle cx='${r1(rnd() * w)}' cy='${r1(rnd() * h)}' r='${r1(0.8 + rnd() * 1.9)}' fill='${color}' opacity='${o2(op * (0.4 + rnd() * 0.6))}'/>`
  }
  return s
}
/** 手绘抖线：分段加垂直抖动 */
function wob(x1: number, y1: number, x2: number, y2: number, amp: number, seed: number): string {
  const rnd = seeded(seed)
  const seg = 7
  let d = `M${r1(x1)} ${r1(y1)}`
  for (let i = 1; i < seg; i++) {
    const t = i / seg
    const px = x1 + (x2 - x1) * t + (rnd() - 0.5) * amp * 2
    const py = y1 + (y2 - y1) * t + (rnd() - 0.5) * amp * 2
    d += ` L${r1(px)} ${r1(py)}`
  }
  return d + ` L${r1(x2)} ${r1(y2)}`
}
function wobRect(x: number, y: number, w: number, h: number, amp: number, seed: number): string {
  return wob(x, y, x + w, y, amp, seed) + ' ' + wob(x + w, y, x + w, y + h, amp, seed + 1) + ' ' +
    wob(x + w, y + h, x, y + h, amp, seed + 2) + ' ' + wob(x, y + h, x, y, amp, seed + 3)
}
/** 斜排线阴影（手绘 hatching） */
function hatch(x: number, y: number, w: number, h: number, gap: number, color: string, op: number, seed: number): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = -h; i < w; i += gap) {
    const x1 = x + Math.max(0, i), y1 = y + Math.max(0, -i)
    const x2 = x + Math.min(w, i + h), y2 = y + Math.min(h, w - i)
    if (x2 - x1 < 4) continue
    s += `<path d='M${r1(x1 + (rnd() - 0.5) * 3)} ${r1(y1)} L${r1(x2)} ${r1(y2 + (rnd() - 0.5) * 3)}' stroke='${color}' stroke-width='2' opacity='${op}' stroke-linecap='round'/>`
  }
  return s
}
/** 一片叶子（尖椭圆 + 叶脉） */
function leaf(x: number, y: number, size: number, rot: number, color: string, op = 1): string {
  const s = r1(size), w = r1(size * 0.6)
  return `<path d='M0 ${-s} Q${w} ${r1(-size * 0.2)} 0 ${s} Q${-w} ${r1(-size * 0.2)} 0 ${-s}Z' transform='translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})' fill='${color}' opacity='${o2(op)}'/>`
}
/** 草丛 */
function grass(x: number, y: number, h: number, color: string, seed: number, n = 7): string {
  const rnd = seeded(seed)
  let s = `<g stroke='${color}' stroke-width='3.2' fill='none' stroke-linecap='round'>`
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * h * 0.15 + (rnd() - 0.5) * 8
    const hh = h * (0.65 + rnd() * 0.55)
    s += `<path d='M${r1(x)} ${r1(y)} Q${r1(x + dx * 0.25)} ${r1(y - hh * 0.62)} ${r1(x + dx)} ${r1(y - hh)}' opacity='${o2(0.6 + rnd() * 0.4)}'/>`
  }
  return s + '</g>'
}
/** 飞鸟（双弧） */
function bird(x: number, y: number, s: number, color: string, op = 0.8): string {
  return `<path d='M${r1(x - s)} ${r1(y)} Q${r1(x - s * 0.45)} ${r1(y - s * 0.62)} ${r1(x)} ${r1(y)} Q${r1(x + s * 0.45)} ${r1(y - s * 0.62)} ${r1(x + s)} ${r1(y)}' stroke='${color}' stroke-width='${r1(Math.max(2, s * 0.14))}' fill='none' stroke-linecap='round' opacity='${op}'/>`
}
/** 手绘云朵轮廓 */
function cloudLine(x: number, y: number, s: number, color: string, op = 0.75): string {
  return `<path d='M${r1(x)} ${r1(y)} a${r1(s * 0.34)} ${r1(s * 0.3)} 0 0 1 ${r1(s * 0.3)} ${r1(-s * 0.42)} a${r1(s * 0.4)} ${r1(s * 0.38)} 0 0 1 ${r1(s * 0.72)} ${r1(-s * 0.1)} a${r1(s * 0.3)} ${r1(s * 0.28)} 0 0 1 ${r1(s * 0.42)} ${r1(s * 0.52)} Z' fill='none' stroke='${color}' stroke-width='3.4' stroke-linejoin='round' opacity='${op}'/>`
}
/** 水面波纹短线 */
function ripples(x: number, y: number, w: number, h: number, n: number, color: string, seed: number, op = 0.5): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const px = x + rnd() * w, py = y + rnd() * h, len = 26 + rnd() * 74
    s += `<path d='M${r1(px)} ${r1(py)} q${r1(len / 2)} ${r1(-4 - rnd() * 5)} ${r1(len)} 0' stroke='${color}' stroke-width='${r1(2 + rnd() * 2.2)}' fill='none' stroke-linecap='round' opacity='${o2(op * (0.45 + rnd() * 0.55))}'/>`
  }
  return s
}
/** 胶带条 */
function tape(x: number, y: number, w: number, h: number, rot: number, color: string): string {
  let stripes = ''
  for (let i = 1; i < 6; i++) stripes += `<line x1='${r1((w / 6) * i)}' y1='2' x2='${r1((w / 6) * i - 14)}' y2='${h - 2}' stroke='rgba(120,85,20,0.28)' stroke-width='5'/>`
  return `<g transform='translate(${x} ${y}) rotate(${rot})' opacity='0.82'><rect width='${w}' height='${h}' fill='${color}'/>${stripes}</g>`
}
/** 小花（五瓣） */
function flower(x: number, y: number, s: number, petal: string, core: string): string {
  let p = ''
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    p += `<circle cx='${r1(x + Math.cos(a) * s * 0.72)}' cy='${r1(y + Math.sin(a) * s * 0.72)}' r='${r1(s * 0.58)}' fill='${petal}'/>`
  }
  return p + `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(s * 0.42)}' fill='${core}'/>`
}

// ── 1. handdrawn-blueprint：图书馆立面草图（1920×1080）──────────────
// 左上标题区留空；主体是画满细节的建筑立面：坡屋面瓦线、拱窗、柱廊、
// 台阶、比例人、行道树、日照线与尺寸标注，全部铅笔抖线。
export function blueprintArt(): string {
  const ink = '#1E3A8A', soft = '#3D5A9E', red = '#DC2626'
  let s = `<rect width='1920' height='1080' fill='#EFF4FF'/>`
  for (let x = 48; x < 1920; x += 48) s += `<line x1='${x}' y1='0' x2='${x}' y2='1080' stroke='${ink}' stroke-width='1' opacity='0.07'/>`
  for (let y = 48; y < 1080; y += 48) s += `<line x1='0' y1='${y}' x2='1920' y2='${y}' stroke='${ink}' stroke-width='1' opacity='0.07'/>`
  s += `<rect x='36' y='36' width='1848' height='1008' fill='none' stroke='${ink}' stroke-width='3' opacity='0.55'/>`
  s += `<rect x='52' y='52' width='1816' height='976' fill='none' stroke='${ink}' stroke-width='1.4' opacity='0.35'/>`
  // 日照：右上太阳 + 光线打到屋面
  s += `<circle cx='1708' cy='168' r='52' fill='none' stroke='${red}' stroke-width='3.4'/>`
  s += `<circle cx='1708' cy='168' r='40' fill='none' stroke='${red}' stroke-width='1.8' opacity='0.6'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<path d='${wob(1708 + Math.cos(a) * 64, 168 + Math.sin(a) * 64, 1708 + Math.cos(a) * 88, 168 + Math.sin(a) * 88, 2, 40 + i)}' stroke='${red}' stroke-width='3' stroke-linecap='round'/>`
  }
  for (const [tx, ty] of [[1400, 420], [1560, 470], [1240, 400]] as const) {
    s += `<path d='M1648 216 L${tx} ${ty}' stroke='${red}' stroke-width='2' stroke-dasharray='10 9' opacity='0.55'/>`
    s += `<path d='M${tx} ${ty} l26 -4 M${tx} ${ty} l8 -24' stroke='${red}' stroke-width='2.6' fill='none' opacity='0.8'/>`
  }
  s += cloudLine(1050, 190, 150, soft, 0.6) + cloudLine(1330, 130, 110, soft, 0.5)
  s += bird(880, 170, 30, ink, 0.65) + bird(960, 215, 22, ink, 0.5) + bird(790, 235, 18, ink, 0.45)
  // 建筑主体：x 720–1720，地面 y=892
  const bx = 720, bw = 1000, ground = 892, wallTop = 560, peakY = 352, cx = bx + bw / 2
  // 屋面（双坡 + 瓦线 + 右坡排线阴影）
  s += `<path d='M${bx - 46} ${wallTop + 14} L${cx} ${peakY} L${bx + bw + 46} ${wallTop + 14} L${bx + bw - 30} ${wallTop + 14} L${cx} ${peakY + 58} L${bx + 30} ${wallTop + 14} Z' fill='#DCE8FB' stroke='${ink}' stroke-width='4' stroke-linejoin='round'/>`
  for (let i = 1; i <= 7; i++) {
    const t = i / 8
    const ly = wallTop + 14 - (wallTop + 14 - peakY) * t
    const lx = bx - 46 + (cx - bx + 46) * t, rx = bx + bw + 46 - (cx - bx + 46) * t
    s += `<path d='${wob(lx, ly, rx, ly, 2.4, 100 + i)}' stroke='${soft}' stroke-width='1.8' fill='none' opacity='0.55'/>`
  }
  for (let i = 0; i < 16; i++) {
    const t = i / 15
    const x0 = cx + (bx + bw + 30 - cx) * t
    s += `<path d='M${r1(cx + 6 + (x0 - cx) * 0.12)} ${r1(peakY + 30 + (wallTop - peakY) * t * 0.1)} L${r1(x0)} ${wallTop + 10}' stroke='${soft}' stroke-width='1.6' opacity='0.4'/>`
  }
  // 屋脊小塔楼（钟楼）+ 风向标
  s += `<path d='${wobRect(cx - 56, peakY - 96, 112, 110, 2, 210)}' fill='#EFF4FF' stroke='${ink}' stroke-width='3.6'/>`
  s += `<path d='M${cx - 72} ${peakY - 96} L${cx} ${peakY - 168} L${cx + 72} ${peakY - 96} Z' fill='#DCE8FB' stroke='${ink}' stroke-width='3.6' stroke-linejoin='round'/>`
  s += `<circle cx='${cx}' cy='${peakY - 46}' r='30' fill='#FFFFFF' stroke='${ink}' stroke-width='3.2'/>`
  s += `<path d='M${cx} ${peakY - 46} L${cx} ${peakY - 68} M${cx} ${peakY - 46} L${cx + 17} ${peakY - 38}' stroke='${ink}' stroke-width='3.4' stroke-linecap='round'/>`
  s += `<path d='M${cx} ${peakY - 168} L${cx} ${peakY - 208} M${cx} ${peakY - 208} l34 9 l-34 9' stroke='${red}' stroke-width='3' fill='${red}'/>`
  // 墙身
  s += `<path d='${wobRect(bx, wallTop, bw, ground - wallTop, 2.4, 300)}' fill='#F7FAFF' stroke='${ink}' stroke-width='4'/>`
  s += hatch(bx + bw - 210, wallTop + 8, 202, ground - wallTop - 16, 17, soft, 0.32, 310)
  // 檐口线 + 楼层线
  s += `<path d='${wob(bx - 18, wallTop + 26, bx + bw + 18, wallTop + 26, 2, 320)}' stroke='${ink}' stroke-width='3' fill='none'/>`
  s += `<path d='${wob(bx, 724, bx + bw, 724, 2, 321)}' stroke='${soft}' stroke-width='2.2' fill='none' opacity='0.8'/>`
  // 拱窗两排（上排小拱、下排大拱）+ 窗棂
  const archWin = (x: number, y: number, w: number, h: number, seed: number) => {
    let g = `<path d='M${x} ${y + h} L${x} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L${x + w} ${y + h} Z' fill='#C9DCF8' stroke='${ink}' stroke-width='3'/>`
    g += `<path d='M${x + w / 2} ${y + 6} L${x + w / 2} ${y + h} M${x + 4} ${y + h * 0.55} L${x + w - 4} ${y + h * 0.55}' stroke='${soft}' stroke-width='2'/>`
    g += hatch(x + w * 0.55, y + h * 0.3, w * 0.4, h * 0.66, 11, soft, 0.4, seed)
    return g
  }
  for (let i = 0; i < 6; i++) s += archWin(bx + 62 + i * 152, 596, 84, 108, 400 + i)
  for (let i = 0; i < 3; i++) s += archWin(bx + 70 + i * 160, 748, 96, 128, 430 + i)
  for (let i = 0; i < 3; i++) s += archWin(bx + bw - 166 - i * 160, 748, 96, 128, 440 + i)
  // 中央门廊：柱子 + 三角楣 + 大门
  s += `<path d='M${cx - 150} 724 L${cx} 652 L${cx + 150} 724 Z' fill='#DCE8FB' stroke='${ink}' stroke-width='3.6' stroke-linejoin='round'/>`
  s += `<circle cx='${cx}' cy='700' r='17' fill='none' stroke='${ink}' stroke-width='2.6'/>`
  for (const dx of [-128, -46, 46, 128]) {
    s += `<path d='${wob(cx + dx - 13, 724, cx + dx - 13, ground - 34, 1.8, 500 + dx)} ${wob(cx + dx + 13, 724, cx + dx + 13, ground - 34, 1.8, 510 + dx)}' stroke='${ink}' stroke-width='3.2' fill='none'/>`
    s += `<path d='M${cx + dx - 19} 724 h38 M${cx + dx - 19} ${ground - 34} h38' stroke='${ink}' stroke-width='3.4'/>`
    for (let i = 0; i < 5; i++) s += `<line x1='${cx + dx - 7 + i * 3.6}' y1='734' x2='${cx + dx - 7 + i * 3.6}' y2='${ground - 44}' stroke='${soft}' stroke-width='1.3' opacity='0.5'/>`
  }
  s += `<path d='M${cx - 52} ${ground - 34} L${cx - 52} 768 A52 52 0 0 1 ${cx + 52} 768 L${cx + 52} ${ground - 34} Z' fill='#9DBDEE' stroke='${ink}' stroke-width='3.6'/>`
  s += `<path d='M${cx} 720 L${cx} ${ground - 34} M${cx - 52} 806 L${cx + 52} 806' stroke='${ink}' stroke-width='2.4'/>`
  s += `<circle cx='${cx - 13}' cy='832' r='5' fill='${ink}'/><circle cx='${cx + 13}' cy='832' r='5' fill='${ink}'/>`
  // 台阶 + 地面线 + 铺地排线
  for (let i = 0; i < 4; i++) {
    const wdt = 420 + i * 66
    s += `<path d='${wob(cx - wdt / 2, ground + i * 17, cx + wdt / 2, ground + i * 17, 2, 600 + i)}' stroke='${ink}' stroke-width='3' fill='none'/>`
  }
  s += `<path d='${wob(620, ground + 68, 1820, ground + 68, 2.6, 620)}' stroke='${ink}' stroke-width='3.6' fill='none'/>`
  s += hatch(640, ground + 72, 1160, 26, 30, soft, 0.35, 621)
  // 行道树（抖线树冠 + 树干排线）
  const tree = (x: number, gy: number, hgt: number, seed: number) => {
    const rnd = seeded(seed)
    let g = `<path d='M${x - 9} ${gy} Q${x - 4} ${gy - hgt * 0.45} ${x - 16} ${gy - hgt * 0.62} M${x + 9} ${gy} Q${x + 5} ${gy - hgt * 0.45} ${x + 18} ${gy - hgt * 0.66} M${x} ${gy - hgt * 0.4} L${x - 34} ${gy - hgt * 0.72} M${x} ${gy - hgt * 0.42} L${x + 38} ${gy - hgt * 0.74}' stroke='${ink}' stroke-width='4' fill='none' stroke-linecap='round'/>`
    for (let i = 0; i < 19; i++) {
      const a = rnd() * Math.PI * 2, rr = hgt * (0.2 + rnd() * 0.24)
      const px = x + Math.cos(a) * rr * 1.15, py = gy - hgt * 0.78 + Math.sin(a) * rr * 0.72
      g += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(17 + rnd() * 24)}' fill='none' stroke='${soft}' stroke-width='2.2' opacity='${o2(0.4 + rnd() * 0.4)}'/>`
    }
    return g
  }
  s += tree(648, ground + 66, 330, 700) + tree(1796, ground + 66, 300, 720)
  // 比例人（两个小人 + 一条狗）
  const person = (x: number, gy: number, hgt: number, color: string) =>
    `<circle cx='${x}' cy='${gy - hgt + 11}' r='11' fill='none' stroke='${color}' stroke-width='3'/><path d='M${x} ${gy - hgt + 22} L${x} ${gy - hgt * 0.42} M${x} ${gy - hgt * 0.78} L${x - 17} ${gy - hgt * 0.55} M${x} ${gy - hgt * 0.78} L${x + 18} ${gy - hgt * 0.6} M${x} ${gy - hgt * 0.42} L${x - 14} ${gy} M${x} ${gy - hgt * 0.42} L${x + 15} ${gy}' stroke='${color}' stroke-width='3.2' fill='none' stroke-linecap='round'/>`
  s += person(1010, ground + 66, 96, red) + person(1064, ground + 66, 84, ink)
  s += `<path d='M1120 ${ground + 40} q26 -14 52 -4 l14 -16 M1172 ${ground + 36} l6 30 M1132 ${ground + 44} l-2 22 M1120 ${ground + 40} q-16 -4 -20 -20' stroke='${ink}' stroke-width='3' fill='none' stroke-linecap='round'/>`
  // 尺寸线：底部总宽 + 右侧总高（箭头与刻度）
  const dimH = (x1: number, x2: number, y: number) =>
    `<path d='M${x1} ${y} L${x2} ${y} M${x1} ${y - 12} L${x1} ${y + 12} M${x2} ${y - 12} L${x2} ${y + 12} M${x1} ${y} l22 -7 M${x1} ${y} l22 7 M${x2} ${y} l-22 -7 M${x2} ${y} l-22 7' stroke='${red}' stroke-width='2.6' fill='none'/>`
  s += dimH(bx, bx + bw, 1014)
  s += `<path d='M1808 ${peakY - 168} L1808 ${ground} M1796 ${peakY - 168} L1820 ${peakY - 168} M1796 ${ground} L1820 ${ground} M1808 ${peakY - 168} l-7 22 M1808 ${peakY - 168} l7 22 M1808 ${ground} l-7 -22 M1808 ${ground} l7 -22' stroke='${red}' stroke-width='2.6' fill='none'/>`
  // 指北针（左下标题块上方）
  s += `<circle cx='150' cy='520' r='44' fill='none' stroke='${ink}' stroke-width='2.6'/>`
  s += `<path d='M150 486 L163 534 L150 524 L137 534 Z' fill='${red}' stroke='${ink}' stroke-width='2'/>`
  s += grain(1920, 1080, 70, ink, 0.1, 900)
  return uri(1920, 1080, s)
}

// ── 2. handdrawn-postcard：洱海明信片（1920×1080）──────────────────
// 苍山层峦 + 洱海大水面 + 渔船 + 芦苇 + 沿岸白房，邮票邮戳在右上；
// 左上天空留标题，左下湖面压留言卡（元素层）。
export function postcardArt(): string {
  const ink = '#57534E'
  let s = `<rect width='1920' height='1080' fill='#E9DCC0'/>`
  s += grain(1920, 1080, 80, '#B49B6B', 0.16, 11)
  // 卡面
  s += `<rect x='64' y='56' width='1792' height='968' rx='10' fill='#FFFDF6' stroke='#D8C9A3' stroke-width='3'/>`
  s += `<clipPath id='pc'><rect x='92' y='84' width='1736' height='912' rx='6'/></clipPath><g clip-path='url(#pc)'>`
  // 天空（上浅下暖的同色带）
  s += `<rect x='92' y='84' width='1736' height='470' fill='#DCEEF2'/>`
  s += `<rect x='92' y='380' width='1736' height='180' fill='#F2E7C8' opacity='0.75'/>`
  s += `<circle cx='1380' cy='238' r='74' fill='#F6CE54'/>`
  s += `<circle cx='1380' cy='238' r='96' fill='none' stroke='#E8A93C' stroke-width='4' opacity='0.55'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2
    s += `<path d='${wob(1380 + Math.cos(a) * 112, 238 + Math.sin(a) * 112, 1380 + Math.cos(a) * 140, 238 + Math.sin(a) * 140, 3, 60 + i)}' stroke='#E8A93C' stroke-width='5' stroke-linecap='round'/>`
  }
  s += cloudLine(1150, 210, 170, '#FFFFFF', 0.95) + cloudLine(760, 150, 120, '#FFFFFF', 0.85)
  s += `<path d='M1150 210 a58 51 0 0 1 51 -71 a68 65 0 0 1 122 -17 a51 48 0 0 1 71 88 Z' fill='#FFFFFF' opacity='0.85'/>`
  s += bird(980, 300, 34, ink, 0.7) + bird(1075, 345, 25, ink, 0.55) + bird(890, 360, 20, ink, 0.45) + bird(1330, 180, 24, ink, 0.5)
  // 苍山三层（左起层峦，带山脊皴线）
  const ridge = (pts: [number, number][], fill: string, op: number, seed: number) => {
    const rnd = seeded(seed)
    let d = `M${pts[0][0]} ${pts[0][1]}`
    for (let i = 1; i < pts.length; i++) d += ` L${pts[i][0]} ${pts[i][1]}`
    d += ` L${pts[pts.length - 1][0]} 640 L${pts[0][0]} 640 Z`
    let g = `<path d='${d}' fill='${fill}' opacity='${op}'/>`
    for (let i = 0; i < 20; i++) {
      const t = rnd()
      const seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)))
      const lt = t * (pts.length - 1) - seg
      const px = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * lt
      const py = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * lt
      g += `<path d='M${r1(px)} ${r1(py + 8)} q${r1(10 + rnd() * 16)} ${r1(26 + rnd() * 40)} ${r1(4 + rnd() * 12)} ${r1(58 + rnd() * 60)}' stroke='rgba(40,70,60,0.35)' stroke-width='2.4' fill='none' stroke-linecap='round'/>`
    }
    return g
  }
  s += ridge([[92, 560], [300, 380], [470, 470], [640, 330], [830, 460], [1010, 380], [1180, 500], [1330, 450], [1500, 560]], '#9DB8A6', 0.75, 21)
  s += ridge([[92, 620], [260, 470], [430, 560], [590, 440], [780, 570], [950, 490], [1120, 590], [1290, 540], [1440, 620]], '#5F8570', 0.9, 22)
  s += ridge([[92, 680], [240, 560], [400, 640], [560, 540], [720, 650], [880, 590], [1040, 670]], '#3E6350', 1, 23)
  // 沿岸白房一排（白墙灰瓦小窗）
  const rndH = seeded(31)
  for (let i = 0; i < 11; i++) {
    const hx = 150 + i * 108 + rndH() * 22, hy = 648 + rndH() * 16, hw = 62 + rndH() * 26, hh = 40 + rndH() * 18
    s += `<rect x='${r1(hx)}' y='${r1(hy)}' width='${r1(hw)}' height='${r1(hh)}' fill='#FFFFFF' stroke='#8A9B8E' stroke-width='2'/>`
    s += `<path d='M${r1(hx - 7)} ${r1(hy)} L${r1(hx + hw / 2)} ${r1(hy - 22)} L${r1(hx + hw + 7)} ${r1(hy)} Z' fill='#5B6B63'/>`
    s += `<rect x='${r1(hx + hw * 0.18)}' y='${r1(hy + 12)}' width='11' height='14' fill='#7FA8B8'/><rect x='${r1(hx + hw * 0.62)}' y='${r1(hy + 12)}' width='11' height='14' fill='#7FA8B8'/>`
  }
  // 洱海水面（下半幅）+ 日光碎金 + 波纹
  s += `<path d='M92 700 Q600 648 1150 684 Q1560 708 1828 676 L1828 996 L92 996 Z' fill='#7FB3C4'/>`
  s += `<path d='M92 760 Q700 706 1828 742 L1828 996 L92 996 Z' fill='#5E97AC' opacity='0.65'/>`
  const rndG = seeded(41)
  for (let i = 0; i < 46; i++) {
    const gy = 716 + rndG() * 250, gx = 1310 + (rndG() - 0.5) * (120 + (gy - 700) * 0.9), len = 30 + rndG() * 90
    s += `<path d='M${r1(gx)} ${r1(gy)} q${r1(len / 2)} -5 ${r1(len)} 0' stroke='#F6CE54' stroke-width='${r1(3 + rndG() * 3)}' fill='none' stroke-linecap='round' opacity='${o2(0.5 + rndG() * 0.5)}'/>`
  }
  s += ripples(150, 730, 1500, 230, 38, '#EAF6F8', 42, 0.55)
  s += ripples(150, 800, 1500, 170, 20, '#3E7286', 43, 0.4)
  // 渔船（船身、桅杆、三角帆、渔夫、倒影）
  const boatX = 1080, boatY = 800
  s += `<path d='M${boatX - 150} ${boatY} Q${boatX} ${boatY + 52} ${boatX + 168} ${boatY - 6} L${boatX + 128} ${boatY - 34} L${boatX - 118} ${boatY - 30} Z' fill='#7A4A2B' stroke='#5C3620' stroke-width='4' stroke-linejoin='round'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${boatX - 128 + i * 8} ${boatY - 14 + i * 11} Q${boatX} ${boatY + 26 + i * 6} ${boatX + 140 - i * 10} ${boatY - 16 + i * 9}' stroke='#5C3620' stroke-width='2.4' fill='none' opacity='0.65'/>`
  s += `<path d='M${boatX + 6} ${boatY - 30} L${boatX + 6} ${boatY - 268}' stroke='#5C3620' stroke-width='6' stroke-linecap='round'/>`
  s += `<path d='M${boatX + 14} ${boatY - 262} L${boatX + 14} ${boatY - 44} Q${boatX + 128} ${boatY - 120} ${boatX + 14} ${boatY - 262} Z' fill='#FFF6E0' stroke='#C9A86B' stroke-width='3.4'/>`
  s += `<path d='M${boatX - 2} ${boatY - 240} L${boatX - 2} ${boatY - 48} Q${boatX - 96} ${boatY - 110} ${boatX - 2} ${boatY - 240} Z' fill='#F3E3BC' stroke='#C9A86B' stroke-width='3'/>`
  for (let i = 1; i < 4; i++) s += `<path d='M${boatX + 14} ${boatY - 262 + i * 54} Q${boatX + 70} ${boatY - 196 + i * 40} ${boatX + 14 + i * 8} ${boatY - 150 + i * 34}' stroke='#D9BE8C' stroke-width='2.2' fill='none'/>`
  s += `<circle cx='${boatX - 74}' cy='${boatY - 78}' r='17' fill='#E8B98A'/><path d='M${boatX - 102} ${boatY - 88} Q${boatX - 74} ${boatY - 116} ${boatX - 46} ${boatY - 88} Z' fill='#D9A441'/><path d='M${boatX - 88} ${boatY - 30} Q${boatX - 80} ${boatY - 66} ${boatX - 66} ${boatY - 62} L${boatX - 58} ${boatY - 30} Z' fill='#3E6350'/>`
  s += `<path d='M${boatX - 66} ${boatY - 52} L${boatX - 6} ${boatY - 84}' stroke='#5C3620' stroke-width='4' stroke-linecap='round'/>`
  s += ripples(boatX - 190, boatY + 44, 400, 40, 12, '#EAF6F8', 44, 0.7)
  // 前景芦苇（右下 + 左下角）与荷叶
  const reeds = (x0: number, n: number, seed: number) => {
    const rnd = seeded(seed)
    let g = ''
    for (let i = 0; i < n; i++) {
      const rx = x0 + rnd() * 300, rh = 150 + rnd() * 150, bend = (rnd() - 0.5) * 60
      g += `<path d='M${r1(rx)} 996 Q${r1(rx + bend * 0.3)} ${r1(996 - rh * 0.6)} ${r1(rx + bend)} ${r1(996 - rh)}' stroke='#4A6B4F' stroke-width='${r1(3.4 + rnd() * 2)}' fill='none' stroke-linecap='round'/>`
      g += `<ellipse cx='${r1(rx + bend)}' cy='${r1(996 - rh - 16)}' rx='8' ry='26' fill='#8A5A33' transform='rotate(${r1(bend * 0.4)} ${r1(rx + bend)} ${r1(996 - rh - 16)})'/>`
      g += leaf(rx + 14, 996 - rh * 0.45, 34 + rnd() * 22, 55 + rnd() * 30, '#5F8570', 0.9)
    }
    return g
  }
  s += reeds(1480, 15, 51) + reeds(110, 8, 52)
  for (const [lx, ly, lr] of [[700, 928, 52], [806, 956, 40], [620, 964, 34]] as const) {
    s += `<path d='M${lx} ${ly} L${lx + lr} ${ly - lr * 0.3} A${lr} ${lr * 0.42} 0 1 0 ${lx + lr * 0.4} ${ly + lr * 0.36} Z' fill='#4A7A5C' opacity='0.92'/>`
  }
  s += flower(748, 902, 17, '#F2A7BB', '#F6CE54')
  s += '</g>'
  // 邮票（右上，齿孔边 + 票面小景）与邮戳双圈
  s += `<g transform='rotate(2 1688 196)'><rect x='1596' y='104' width='184' height='196' fill='#FFFFFF' stroke='#B45309' stroke-width='3' stroke-dasharray='7 6'/><rect x='1612' y='120' width='152' height='132' fill='#DCEEF2'/><path d='M1612 252 L1662 178 L1706 222 L1740 190 L1764 252 Z' fill='#5F8570'/><circle cx='1736' cy='148' r='15' fill='#F6CE54'/><path d='M1612 252 Q1688 236 1764 252 L1764 252 L1612 252 Z' fill='#7FB3C4'/></g>`
  s += `<circle cx='1568' cy='238' r='86' fill='none' stroke='#B45309' stroke-width='4' opacity='0.75'/>`
  s += `<circle cx='1568' cy='238' r='66' fill='none' stroke='#B45309' stroke-width='2.4' opacity='0.65'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${1420} ${196 + i * 26} q40 -14 80 0 q40 14 80 0' stroke='#B45309' stroke-width='3.4' fill='none' opacity='0.6'/>`
  s += tape(120, 40, 230, 52, -6, '#F2D492') + tape(1580, 986, 230, 52, 5, '#F2D492')
  return uri(1920, 1080, s)
}

// ── 3. handdrawn-todo：桌面待办（1080×1080）────────────────────────
// 主体是桌上的一页清单 + 马克杯、铅笔、绿植、便利贴；清单行与勾选框
// 画在纸上，文字槽位与之对齐（行 y=445/605/765，框 x=175）。
export function todoArt(): string {
  const ink = '#57534E', orange = '#EA580C'
  let s = `<rect width='1080' height='1080' fill='#F3E3C2'/>`
  for (let y = 90; y < 1080; y += 128) s += `<path d='${wob(0, y, 1080, y + 6, 3, y)}' stroke='#D9BE8C' stroke-width='3' fill='none' opacity='0.7'/>`
  s += grain(1080, 1080, 130, '#B49B6B', 0.15, 61)
  // 清单纸（左主体）+ 纸影
  s += `<rect x='128' y='196' width='650' height='780' rx='8' fill='rgba(120,85,40,0.22)'/>`
  s += `<rect x='110' y='178' width='650' height='780' rx='8' fill='#FFFDF6' stroke='#E3D5B8' stroke-width='3'/>`
  for (let y = 268; y < 930; y += 80) s += `<path d='${wob(150, y, 720, y, 1.6, y)}' stroke='#EADFC6' stroke-width='2.4' fill='none'/>`
  s += `<path d='${wob(150, 178, 150, 958, 1.6, 71)}' stroke='#F2B8A0' stroke-width='2.6' fill='none' opacity='0.8'/>`
  // 勾选框三只 + 第一行大勾 + 删除线
  const rows = [445, 605, 765]
  rows.forEach((ry, i) => {
    s += `<path d='${wobRect(178, ry, 56, 56, 2.2, 80 + i * 4)}' fill='#FFFFFF' stroke='${ink}' stroke-width='4'/>`
  })
  s += `<path d='M186 472 L208 500 L252 428' stroke='#3E8E5A' stroke-width='10' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<path d='${wob(262, 478, 660, 470, 2.4, 96)}' stroke='${orange}' stroke-width='4.4' fill='none' stroke-linecap='round' opacity='0.75'/>`
  // 纸角胶带 + 回形针
  s += tape(96, 150, 190, 50, -32, '#F6CE54') + tape(640, 150, 190, 50, 30, '#F2A7BB')
  s += `<path d='M724 250 v120 a20 20 0 0 1 -40 0 v-96 a13 13 0 0 1 26 0 v104' fill='none' stroke='#9AA5B1' stroke-width='6' stroke-linecap='round'/>`
  // 马克杯（右上）：杯身、咖啡面、把手、热气、杯垫
  s += `<ellipse cx='892' cy='492' rx='128' ry='26' fill='#D9BE8C'/>`
  s += `<path d='M796 300 L812 478 Q814 502 842 502 L944 502 Q972 502 974 478 L990 300 Z' fill='#C75146' stroke='#9C3A32' stroke-width='4' stroke-linejoin='round'/>`
  s += `<ellipse cx='893' cy='300' rx='97' ry='24' fill='#6B3A26'/><ellipse cx='893' cy='297' rx='82' ry='18' fill='#8A5A33'/>`
  s += `<path d='M838 292 q30 -10 62 -2 q-24 12 -62 2Z' fill='#C89B6B' opacity='0.85'/>`
  s += `<path d='M986 336 q74 8 66 66 q-7 52 -72 52' fill='none' stroke='#9C3A32' stroke-width='17' stroke-linecap='round'/>`
  s += `<path d='M986 336 q74 8 66 66 q-7 52 -72 52' fill='none' stroke='#C75146' stroke-width='9' stroke-linecap='round'/>`
  s += flower(893, 402, 30, '#FFF3D6', '#F6CE54')
  for (const dx of [-44, 0, 44]) {
    s += `<path d='M${893 + dx} 252 q-16 -30 0 -56 q16 -26 2 -52' stroke='#B8A88F' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.8'/>`
  }
  // 便利贴（右中）+ 涂鸦线与小太阳
  s += `<g transform='rotate(4 900 640)'><rect x='806' y='556' width='196' height='186' fill='#FDE68A' stroke='#E3C878' stroke-width='3'/><rect x='806' y='556' width='196' height='34' fill='#F6CE54' opacity='0.7'/>`
  for (let i = 0; i < 3; i++) s += `<path d='${wob(830, 632 + i * 34, 952 - i * 26, 632 + i * 34, 2, 120 + i)}' stroke='${ink}' stroke-width='3.4' fill='none' opacity='0.65'/>`
  s += `<circle cx='958' cy='716' r='17' fill='none' stroke='${orange}' stroke-width='3.4'/>`
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += `<path d='M${r1(958 + Math.cos(a) * 24)} ${r1(716 + Math.sin(a) * 24)} L${r1(958 + Math.cos(a) * 33)} ${r1(716 + Math.sin(a) * 33)}' stroke='${orange}' stroke-width='3.2' stroke-linecap='round'/>` }
  s += '</g>'
  // 绿植（右下）：陶盆 + 茎叶
  s += `<path d='M826 918 L846 1022 Q848 1040 868 1040 L946 1040 Q966 1040 968 1022 L988 918 Z' fill='#C96F4A' stroke='#9C4F30' stroke-width='4' stroke-linejoin='round'/>`
  s += `<rect x='814' y='888' width='186' height='38' rx='8' fill='#B85C38' stroke='#9C4F30' stroke-width='3.4'/>`
  const rndL = seeded(131)
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI / 2 + (rndL() - 0.5) * 1.9, len = 90 + rndL() * 110
    const ex = 907 + Math.cos(a) * len, ey = 892 + Math.sin(a) * len
    s += `<path d='M907 892 Q${r1(907 + Math.cos(a) * len * 0.5)} ${r1(892 + Math.sin(a) * len * 0.55)} ${r1(ex)} ${r1(ey)}' stroke='#4A6B4F' stroke-width='3.4' fill='none'/>`
    s += leaf(ex, ey, 26 + rndL() * 20, (a * 180) / Math.PI + 90, i % 3 ? '#5F8570' : '#7FA88A', 0.95)
  }
  // 铅笔（底部斜放）：笔杆、木尖、铅芯、橡皮、笔影
  s += `<g transform='translate(300 1018) rotate(-7)'><rect x='0' y='14' width='430' height='10' fill='rgba(120,85,40,0.25)'/>`
  s += `<rect x='0' y='-17' width='372' height='34' fill='#F2A93C' stroke='#C47F1E' stroke-width='3'/><rect x='0' y='-17' width='372' height='11' fill='#F8C56B'/>`
  s += `<path d='M372 -17 L446 0 L372 17 Z' fill='#F0DDB8' stroke='#C4A878' stroke-width='3' stroke-linejoin='round'/><path d='M420 -6 L446 0 L420 6 Z' fill='#3A3428'/>`
  s += `<rect x='-58' y='-17' width='40' height='34' fill='#F2A7BB' stroke='#C47F96' stroke-width='3'/><rect x='-18' y='-17' width='18' height='34' fill='#B8C0C8' stroke='#8A949E' stroke-width='3'/>`
  s += `<path d='M30 6 q90 -8 180 0 q90 8 150 -2' stroke='#C47F1E' stroke-width='2.4' fill='none' opacity='0.6'/></g>`
  // 散落小物：橡皮屑、星形贴纸（画的）、爱心涂鸦
  const rndC = seeded(141)
  for (let i = 0; i < 22; i++) s += `<circle cx='${r1(790 + rndC() * 240)}' cy='${r1(120 + rndC() * 90)}' r='${r1(2 + rndC() * 3.4)}' fill='#C9B18C' opacity='0.8'/>`
  s += `<path d='M150 92 q14 -26 34 -12 q22 -14 34 12 q10 24 -34 44 q-44 -20 -34 -44Z' fill='none' stroke='${orange}' stroke-width='4.4' stroke-linejoin='round'/>`
  return uri(1080, 1080, s)
}

// ── 4. handdrawn-poem：风里的大树（1080×1920）──────────────────────
// 诗里有风、树替我翻动夏天——画面就画这棵被风吹弯的树：树冠偏左、
// 叶子成串向右飘，右侧留干净纸面给竖排诗句。
export function poemArt(): string {
  const ink = '#57534E'
  let s = `<rect width='1080' height='1920' fill='#FFFDF5'/>`
  for (let y = 120; y < 1920; y += 96) s += `<line x1='0' y1='${y}' x2='1080' y2='${y}' stroke='#EFE3C8' stroke-width='2'/>`
  s += `<line x1='96' y1='0' x2='96' y2='1920' stroke='#F2B8A0' stroke-width='2.4' opacity='0.65'/>`
  s += grain(1080, 1920, 80, '#C9B18C', 0.13, 201)
  // 太阳与云（左上，标题下方）
  s += `<circle cx='196' cy='430' r='58' fill='#F6CE54'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<path d='${wob(196 + Math.cos(a) * 72, 430 + Math.sin(a) * 72, 196 + Math.cos(a) * 98, 430 + Math.sin(a) * 98, 3, 210 + i)}' stroke='#E8A93C' stroke-width='5' stroke-linecap='round'/>`
  }
  s += cloudLine(430, 380, 140, '#B8C8C4', 0.8)
  s += bird(560, 300, 28, ink, 0.6) + bird(648, 348, 20, ink, 0.45)
  // 风的流线（五条长弧，带小叶）
  const wind = (y: number, seed: number, op: number) => {
    let g = `<path d='M60 ${y} C 260 ${y - 70}, 420 ${y + 46}, 640 ${y - 26} C 720 ${y - 64}, 780 ${y - 30}, 830 ${y - 58}' stroke='#8FB8AC' stroke-width='4.4' fill='none' stroke-linecap='round' opacity='${op}'/>`
    const rnd = seeded(seed)
    for (let i = 0; i < 6; i++) {
      const t = 0.15 + rnd() * 0.8
      g += leaf(60 + 760 * t, y - 40 * Math.sin(t * Math.PI) + (rnd() - 0.5) * 40, 15 + rnd() * 12, 70 + rnd() * 60, i % 2 ? '#7FA88A' : '#A8C69A', 0.9)
    }
    return g
  }
  s += wind(640, 221, 0.75) + wind(860, 222, 0.6) + wind(1120, 223, 0.5)
  // 大树：弯曲主干 + 分枝（向右倾，风的方向）
  s += `<path d='M268 1810 C 252 1560, 286 1330, 348 1140 C 392 1006, 452 920, 540 856 L 578 896 C 492 962, 446 1046, 410 1172 C 356 1360, 336 1580, 352 1810 Z' fill='#8A5A33' stroke='#6B4226' stroke-width='4' stroke-linejoin='round'/>`
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    s += `<path d='M${r1(292 + t * 150)} ${r1(1760 - t * 760)} q${r1(16 + t * 20)} ${r1(-90 - t * 40)} ${r1(30 + t * 46)} ${r1(-170 - t * 60)}' stroke='#6B4226' stroke-width='3' fill='none' opacity='0.55'/>`
  }
  const branches: [number, number, number, number, number][] = [
    [540, 870, 300, 640, 26], [556, 880, 470, 600, 24], [570, 892, 680, 640, 22],
    [520, 900, 210, 800, 20], [586, 900, 790, 800, 18], [500, 940, 330, 760, 16]
  ]
  for (const [x1, y1, x2, y2, wd] of branches) {
    s += `<path d='M${x1} ${y1} Q${r1((x1 + x2) / 2 + 30)} ${r1((y1 + y2) / 2 - 46)} ${x2} ${y2}' stroke='#7A4A2B' stroke-width='${wd}' fill='none' stroke-linecap='round'/>`
    s += `<path d='M${x2} ${y2} q${r1((x2 - x1) * 0.24)} ${r1(-34)} ${r1((x2 - x1) * 0.44)} ${r1(-58)}' stroke='#7A4A2B' stroke-width='${r1(wd * 0.45)}' fill='none' stroke-linecap='round'/>`
  }
  // 树冠：成簇叶子（左上密、向右被风拉长）
  const greens = ['#4A7A5C', '#5F8F6B', '#7FA88A', '#3E6B4F', '#93B98A']
  const clusters: [number, number, number, number][] = [
    [300, 620, 190, 120], [480, 580, 210, 130], [620, 640, 170, 110], [210, 790, 150, 105],
    [700, 800, 130, 95], [420, 740, 190, 120], [600, 760, 170, 105], [330, 900, 130, 90]
  ]
  const rndT = seeded(231)
  for (const [ccx, ccy, rx, ry] of clusters) {
    for (let i = 0; i < 23; i++) {
      const a = rndT() * Math.PI * 2, rr = Math.sqrt(rndT())
      const px = ccx + Math.cos(a) * rx * rr + rr * 46, py = ccy + Math.sin(a) * ry * rr
      s += leaf(px, py, 27 + rndT() * 28, rndT() * 360, greens[Math.floor(rndT() * greens.length)], 0.82 + rndT() * 0.18)
    }
  }
  // 飘落的叶子轨迹（旋向右下，止于诗句左侧）
  const rndF = seeded(241)
  for (let i = 0; i < 26; i++) {
    const t = i / 25
    const px = 520 + t * 150 + Math.sin(t * 9) * 66 + (rndF() - 0.5) * 44
    const py = 920 + t * 620 + (rndF() - 0.5) * 40
    s += leaf(px, py, 16 + rndF() * 17, 40 + t * 260 + rndF() * 50, greens[Math.floor(rndF() * greens.length)], 0.95)
  }
  // 树下：草地、野花、落叶、秋千
  s += `<path d='M0 1810 Q360 1746 720 1796 Q920 1822 1080 1790 L1080 1920 L0 1920 Z' fill='#DCE8C8'/>`
  for (let i = 0; i < 16; i++) s += grass(50 + i * 66 + (i % 3) * 14, 1868 - (i % 4) * 12, 62 + (i % 5) * 12, i % 2 ? '#5F8F6B' : '#7FA88A', 250 + i)
  const rndW = seeded(261)
  for (let i = 0; i < 18; i++) s += flower(60 + rndW() * 900, 1806 + rndW() * 78, 11 + rndW() * 8, i % 3 ? '#F2A7BB' : '#FFFFFF', '#F6CE54')
  for (let i = 0; i < 20; i++) s += leaf(140 + rndW() * 620, 1796 + rndW() * 90, 15 + rndW() * 13, rndW() * 360, greens[i % greens.length], 0.85)
  // 秋千（挂在右枝下，微微荡起）
  s += `<path d='M700 828 L648 1246 M812 856 L760 1246' stroke='#8A6B4A' stroke-width='4.4'/>`
  s += `<g transform='rotate(-4 704 1262)'><rect x='616' y='1246' width='178' height='22' rx='7' fill='#B07B45' stroke='#8A5A33' stroke-width='3.4'/></g>`
  s += `<path d='M620 1310 q84 34 172 4' stroke='#8FB8AC' stroke-width='3.6' fill='none' stroke-dasharray='3 12' stroke-linecap='round'/>`
  return uri(1080, 1920, s)
}

// ── 5. handdrawn-scrapbook：拍立得拼贴（1080×1080）─────────────────
// 两张拍立得里是画出来的照片：A 洱海渔船、B 晚风里的冰汽水；
// 配图与文案对齐，错字已改。胶带、票根、压花作拼贴层。
export function scrapbookArt(): string {
  const ink = '#44403C'
  let s = `<rect width='1080' height='1080' fill='#FEFCE8'/>`
  for (let x = 42; x < 1080; x += 66) for (let y = 42; y < 1080; y += 66) s += `<circle cx='${x}' cy='${y}' r='2.4' fill='#EAD9A8'/>`
  s += grain(1080, 1080, 110, '#C9B18C', 0.12, 301)
  // 票根（右上）
  s += `<g transform='rotate(7 880 150)'><rect x='742' y='92' width='276' height='118' rx='8' fill='#FDF3DC' stroke='#D8C9A3' stroke-width='3'/><line x1='922' y1='92' x2='922' y2='210' stroke='#D8C9A3' stroke-width='3' stroke-dasharray='6 6'/>`
  for (let i = 0; i < 3; i++) s += `<path d='${wob(768, 128 + i * 30, 892 - i * 34, 128 + i * 30, 2, 310 + i)}' stroke='${ink}' stroke-width='3.4' fill='none' opacity='0.55'/>`
  s += `<circle cx='970' cy='151' r='27' fill='none' stroke='#E11D48' stroke-width='3.4'/><path d='M956 151 l10 10 l18 -20' stroke='#E11D48' stroke-width='4' fill='none' stroke-linecap='round'/></g>`
  // 拍立得 A：洱海（左上，微左倾）
  s += `<g transform='rotate(-4 330 525)'><rect x='86' y='240' width='488' height='586' rx='6' fill='rgba(120,85,40,0.20)'/>`
  s += `<rect x='74' y='226' width='488' height='586' rx='6' fill='#FFFFFF' stroke='#E5DCC4' stroke-width='3'/>`
  s += `<clipPath id='sa'><rect x='100' y='252' width='436' height='436'/></clipPath><g clip-path='url(#sa)'>`
  s += `<rect x='100' y='252' width='436' height='240' fill='#DCEEF2'/><rect x='100' y='420' width='436' height='80' fill='#F2E7C8' opacity='0.8'/>`
  s += `<circle cx='452' cy='330' r='40' fill='#F6CE54'/>`
  s += `<path d='M100 492 L196 392 L268 452 L352 376 L440 462 L536 420 L536 540 L100 540 Z' fill='#5F8570'/>`
  s += `<path d='M100 520 L220 440 L330 506 L440 448 L536 500 L536 560 L100 560 Z' fill='#3E6350'/>`
  s += `<path d='M100 540 Q318 516 536 538 L536 688 L100 688 Z' fill='#7FB3C4'/>`
  s += ripples(120, 566, 380, 100, 26, '#EAF6F8', 321, 0.6)
  // 小船
  s += `<path d='M252 612 Q318 636 392 610 L368 588 L276 590 Z' fill='#7A4A2B' stroke='#5C3620' stroke-width='3.4' stroke-linejoin='round'/>`
  s += `<path d='M322 590 L322 478' stroke='#5C3620' stroke-width='4.4'/><path d='M328 484 L328 584 Q392 540 328 484Z' fill='#FFF6E0' stroke='#C9A86B' stroke-width='3'/>`
  s += `<path d='M316 496 L316 584 Q262 546 316 496Z' fill='#F3E3BC' stroke='#C9A86B' stroke-width='2.6'/>`
  s += bird(190, 330, 24, ink, 0.65) + bird(258, 366, 17, ink, 0.5)
  for (let i = 0; i < 7; i++) s += grass(118 + i * 18, 688, 84 + (i % 3) * 22, '#4A6B4F', 330 + i, 6)
  s += '</g></g>'
  // 拍立得 B：冰汽水（右下，微右倾）
  s += `<g transform='rotate(3 760 680)'><rect x='538' y='414' width='464' height='552' rx='6' fill='rgba(120,85,40,0.20)'/>`
  s += `<rect x='526' y='400' width='464' height='552' rx='6' fill='#FFFFFF' stroke='#E5DCC4' stroke-width='3'/>`
  s += `<clipPath id='sb'><rect x='550' y='424' width='416' height='408'/></clipPath><g clip-path='url(#sb)'>`
  // 黄昏窗景：晚霞带 + 远楼 + 窗框
  s += `<rect x='550' y='424' width='416' height='408' fill='#F7D9A8'/>`
  s += `<rect x='550' y='424' width='416' height='150' fill='#F2B880'/><rect x='550' y='560' width='416' height='90' fill='#E88F6B' opacity='0.75'/>`
  s += `<circle cx='858' cy='596' r='52' fill='#E86A4A'/>`
  s += `<path d='M550 700 L610 700 L610 622 L660 622 L660 700 L726 700 L726 646 L792 646 L792 700 L966 700 L966 832 L550 832 Z' fill='#7A4A52' opacity='0.85'/>`
  const rndWin = seeded(341)
  for (let i = 0; i < 22; i++) s += `<rect x='${r1(566 + rndWin() * 380)}' y='${r1(636 + rndWin() * 52)}' width='9' height='12' fill='#FDE68A' opacity='${o2(0.55 + rndWin() * 0.45)}'/>`
  s += `<rect x='550' y='424' width='416' height='408' fill='none' stroke='#8A5A44' stroke-width='16'/><line x1='758' y1='424' x2='758' y2='832' stroke='#8A5A44' stroke-width='10'/>`
  // 桌面 + 汽水瓶 + 玻璃杯（冰块、气泡、吸管、凝水珠）
  s += `<rect x='550' y='742' width='416' height='90' fill='#A9714B'/><path d='M550 742 L966 742' stroke='#8A5A33' stroke-width='5'/>`
  s += `<path d='M640 742 L640 612 Q640 578 664 560 L664 512 L700 512 L700 560 Q724 578 724 612 L724 742 Z' fill='#3E8E7A' opacity='0.92' stroke='#2E6B5C' stroke-width='3.6'/>`
  s += `<rect x='660' y='488' width='44' height='28' rx='5' fill='#C75146' stroke='#9C3A32' stroke-width='3'/>`
  s += `<rect x='640' y='636' width='84' height='62' fill='#FFF3D6'/><circle cx='682' cy='667' r='19' fill='none' stroke='#E11D48' stroke-width='3.2'/><path d='M668 667 q14 -12 28 0 q-14 12 -28 0Z' fill='#F2A7BB'/>`
  const rndB = seeded(351)
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(650 + rndB() * 64)}' cy='${r1(566 + rndB() * 166)}' r='${r1(2.4 + rndB() * 4.4)}' fill='#EAF6F2' opacity='${o2(0.5 + rndB() * 0.5)}'/>`
  s += `<path d='M792 742 L806 620 L906 620 L920 742 Z' fill='rgba(255,255,255,0.42)' stroke='#D8E4E2' stroke-width='4' stroke-linejoin='round'/>`
  s += `<path d='M800 742 L812 656 L900 656 L912 742 Z' fill='#E8A33C' opacity='0.9'/>`
  for (const [ix, iy, ir] of [[838, 686, -14], [878, 700, 18], [856, 664, 8]] as const) {
    s += `<rect x='${ix - 17}' y='${iy - 17}' width='34' height='34' rx='7' fill='#EAF6F8' opacity='0.9' transform='rotate(${ir} ${ix} ${iy})'/>`
  }
  for (let i = 0; i < 18; i++) s += `<circle cx='${r1(818 + rndB() * 76)}' cy='${r1(664 + rndB() * 70)}' r='${r1(2 + rndB() * 3.6)}' fill='#FFF3D6' opacity='0.9'/>`
  s += `<path d='M862 656 L918 548' stroke='#E11D48' stroke-width='11' stroke-linecap='round'/><path d='M862 656 L918 548' stroke='#F2A7BB' stroke-width='4' stroke-linecap='round' stroke-dasharray='14 16'/>`
  s += `<circle cx='820' cy='700' r='4' fill='#FFFFFF' opacity='0.9'/><circle cx='896' cy='716' r='3.4' fill='#FFFFFF' opacity='0.9'/><circle cx='852' cy='728' r='3' fill='#FFFFFF' opacity='0.85'/>`
  s += '</g></g>'
  // 胶带压角 + 压花 + 便签纸（左下，文字槽位在其上）
  s += tape(210, 196, 210, 52, -8, '#F2A7BB') + tape(660, 372, 210, 52, 6, '#A8D8C8')
  s += `<g transform='rotate(-3 228 936)'><rect x='84' y='852' width='288' height='168' fill='#FFF3D6' stroke='#EAD9A8' stroke-width='3'/><rect x='84' y='852' width='288' height='30' fill='#F6CE54' opacity='0.55'/></g>`
  const stem = (x: number, y: number, rot: number, petal: string) =>
    `<g transform='translate(${x} ${y}) rotate(${rot})'><path d='M0 0 Q6 -70 0 -138' stroke='#7A9B6D' stroke-width='4' fill='none'/>${leaf(-16, -64, 24, -52, '#A8C69A')}${leaf(16, -96, 22, 52, '#93B98A')}${flower(0, -152, 24, petal, '#F6CE54')}</g>`
  s += stem(1006, 392, 14, '#F2A7BB') + stem(64, 700, -12, '#E8B4D8')
  s += `<path d='M486 908 q12 -22 30 -10 q20 -12 30 10 q8 22 -30 38 q-38 -16 -30 -38Z' fill='#F28BA8' stroke='#E11D48' stroke-width='3.4' stroke-linejoin='round'/>`
  return uri(1080, 1080, s)
}

// ── 6. handdrawn-book-list：书架与书单（1080×1920）─────────────────
// 上半是画满的书架（书脊、绿植、睡猫、梯子），下半是书单纸面；
// 评分符号撤掉，换成一句手写短评槽位。
export function bookListArt(): string {
  const ink = '#7C2D12'
  let s = `<rect width='1080' height='1920' fill='#FFF7ED'/>`
  s += grain(1080, 1920, 140, '#D9B98C', 0.14, 401)
  s += `<rect x='0' y='0' width='1080' height='330' fill='#FBEEDC'/>`
  // 书架外框
  const sx = 84, sw = 912, shelfTops = [392, 668, 944], shelfH = 252
  s += `<rect x='${sx - 14}' y='360' width='${sw + 28}' height='${shelfH * 3 + 56}' rx='10' fill='#A9714B'/>`
  s += `<rect x='${sx}' y='374' width='${sw}' height='${shelfH * 3 + 28}' fill='#8A5A33'/>`
  const spineCols = ['#C75146', '#3E6B8E', '#4A7A5C', '#D9A441', '#7A5A8E', '#B85C38', '#2E6B6B', '#A63A5C', '#5C7A3E', '#8E4A2B']
  const rndS = seeded(411)
  shelfTops.forEach((top, si) => {
    s += `<rect x='${sx}' y='${top}' width='${sw}' height='${shelfH}' fill='#F3E3C8'/>`
    let x = sx + 26
    const baseY = top + shelfH - 22
    while (x < sx + sw - 120) {
      const roll = rndS()
      if (roll < 0.14) { // 横叠的一摞书
        const stackW = 128 + rndS() * 40
        let sy = baseY
        for (let i = 0; i < 3; i++) {
          const bh = 30 + rndS() * 12
          sy -= bh
          s += `<rect x='${r1(x)}' y='${r1(sy)}' width='${r1(stackW - i * 12)}' height='${r1(bh)}' rx='4' fill='${spineCols[Math.floor(rndS() * spineCols.length)]}'/>`
          s += `<rect x='${r1(x + 10)}' y='${r1(sy + bh / 2 - 3)}' width='${r1(stackW * 0.5)}' height='6' fill='rgba(255,246,224,0.75)'/>`
        }
        x += stackW + 22
      } else if (roll < 0.2 && si === 1) { // 中层留给睡猫
        x += 210
      } else {
        const bw = 40 + rndS() * 34, bh = 168 + rndS() * 52
        const col = spineCols[Math.floor(rndS() * spineCols.length)]
        const lean = rndS() < 0.12 ? -7 : 0
        s += `<g transform='rotate(${lean} ${r1(x + bw / 2)} ${baseY})'><rect x='${r1(x)}' y='${r1(baseY - bh)}' width='${r1(bw)}' height='${r1(bh)}' rx='4' fill='${col}'/>`
        s += `<rect x='${r1(x + 6)}' y='${r1(baseY - bh + 16)}' width='${r1(bw - 12)}' height='5' fill='rgba(255,246,224,0.8)'/>`
        s += `<rect x='${r1(x + bw / 2 - 3)}' y='${r1(baseY - bh + 40)}' width='6' height='${r1(bh * 0.42)}' fill='rgba(255,246,224,0.65)'/>`
        s += `<rect x='${r1(x + 6)}' y='${r1(baseY - 26)}' width='${r1(bw - 12)}' height='5' fill='rgba(255,246,224,0.8)'/></g>`
        x += bw + 7 + rndS() * 10
      }
    }
    s += `<rect x='${sx - 6}' y='${top + shelfH - 22}' width='${sw + 12}' height='22' fill='#A9714B'/>`
  })
  // 顶层绿植垂藤 + 中层睡猫 + 底层小钟
  s += `<path d='M150 392 L158 452 Q160 468 178 468 L222 468 Q240 468 242 452 L250 392 Z' fill='#C96F4A' stroke='#9C4F30' stroke-width='3.4'/>`
  const rndV = seeded(421)
  for (let i = 0; i < 9; i++) {
    const vx = 158 + i * 11, vl = 90 + rndV() * 130
    s += `<path d='M${vx} 396 Q${r1(vx + (rndV() - 0.5) * 44)} ${r1(396 + vl * 0.6)} ${r1(vx + (rndV() - 0.5) * 30)} ${r1(396 + vl)}' stroke='#5F8F6B' stroke-width='3.2' fill='none'/>`
    for (let j = 1; j <= 3; j++) s += leaf(vx + (rndV() - 0.5) * 26, 396 + (vl * j) / 3.4, 17 + rndV() * 10, rndV() * 360, j % 2 ? '#7FA88A' : '#5F8F6B', 0.95)
  }
  // 睡猫（蜷在中层右段）
  const catX = 800, catY = 668 + shelfH - 22
  s += `<ellipse cx='${catX}' cy='${catY - 42}' rx='104' ry='48' fill='#E8A33C'/>`
  s += `<circle cx='${catX - 78}' cy='${catY - 58}' r='42' fill='#E8A33C'/>`
  s += `<path d='M${catX - 112} ${catY - 88} L${catX - 104} ${catY - 122} L${catX - 78} ${catY - 96} Z' fill='#E8A33C'/><path d='M${catX - 66} ${catY - 98} L${catX - 44} ${catY - 124} L${catX - 38} ${catY - 88} Z' fill='#E8A33C'/>`
  s += `<path d='M${catX - 104} ${catY - 94} L${catX - 100} ${catY - 112} L${catX - 86} ${catY - 96} Z' fill='#F2A7BB'/><path d='M${catX - 58} ${catY - 98} L${catX - 46} ${catY - 114} L${catX - 44} ${catY - 92} Z' fill='#F2A7BB'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${catX - 30 + i * 30} ${catY - 88} q8 26 2 52' stroke='#C47F1E' stroke-width='7' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += `<path d='M${catX - 98} ${catY - 56} q9 8 18 0 M${catX - 66} ${catY - 56} q9 8 18 0' stroke='#7A4A2B' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${catX + 96} ${catY - 30} q44 6 40 -34 q-3 -28 -30 -30' stroke='#E8A33C' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${catX + 128} ${catY - 66} l14 10 M${catX + 118} ${catY - 44} l16 6' stroke='#C47F1E' stroke-width='6' stroke-linecap='round'/>`
  s += `<path d='M${catX - 40} ${catY - 138} q14 -16 4 -32 M${catX - 8} ${catY - 146} q14 -16 4 -32' stroke='#B8A88F' stroke-width='4' fill='none' stroke-linecap='round' opacity='0.8'/>`
  // 梯子（右侧斜靠）
  s += `<g stroke='#8A5A33' stroke-width='13' stroke-linecap='round'><path d='M986 1246 L892 420'/><path d='M1052 1246 L958 420'/></g>`
  for (let i = 0; i < 7; i++) {
    const t = i / 6, ly = 1180 - t * 700
    s += `<path d='M${r1(978 - t * 88)} ${r1(ly)} L${r1(1044 - t * 88)} ${r1(ly)}' stroke='#B07B45' stroke-width='11' stroke-linecap='round'/>`
  }
  // 书单纸面（下半）+ 行线 + 序号圆
  s += `<rect x='98' y='1296' width='884' height='500' rx='10' fill='rgba(120,85,40,0.18)'/>`
  s += `<rect x='84' y='1282' width='884' height='500' rx='10' fill='#FFFDF6' stroke='#EADFC6' stroke-width='3'/>`
  const rowYs = [1330, 1426, 1522, 1618, 1714]
  rowYs.forEach((ry, i) => {
    s += `<circle cx='150' cy='${ry + 26}' r='25' fill='none' stroke='#EA580C' stroke-width='3.4'/>`
    s += `<path d='${wob(196, ry + 66, 920, ry + 66, 1.8, 430 + i)}' stroke='#EADFC6' stroke-width='3' fill='none'/>`
  })
  s += tape(120, 1252, 200, 52, -6, '#F6CE54') + tape(760, 1252, 200, 52, 5, '#A8D8C8')
  // 铅笔搁在纸边
  s += `<g transform='translate(700 1836) rotate(-9)'><rect x='0' y='-13' width='250' height='26' fill='#C75146' stroke='#9C3A32' stroke-width='3'/><path d='M250 -13 L300 0 L250 13 Z' fill='#F0DDB8' stroke='#C4A878' stroke-width='3'/><path d='M282 -5 L300 0 L282 5 Z' fill='#3A3428'/><rect x='-34' y='-13' width='34' height='26' fill='#F2A7BB' stroke='#C47F96' stroke-width='3'/></g>`
  void ink
  return uri(1080, 1920, s)
}

// ── 7. handdrawn-word-note：钩子封面（1080×1350）────────────────────
// 不做教学：大单词 + 一句钩子，画面是「意外撞见好运」的场景——
// 弯路尽头透光的门、纸飞机、四叶草与守着发光新芽的猫。
export function wordNoteArt(): string {
  let s = `<rect width='1080' height='1350' fill='#FEFCE8'/>`
  s += grain(1080, 1350, 130, '#D9C98C', 0.14, 501)
  // 远山与太阳（上部留给单词，山压低）
  s += `<circle cx='896' cy='470' r='62' fill='#F6CE54'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<path d='${wob(896 + Math.cos(a) * 76, 470 + Math.sin(a) * 76, 896 + Math.cos(a) * 102, 470 + Math.sin(a) * 102, 3, 510 + i)}' stroke='#E8A93C' stroke-width='5' stroke-linecap='round'/>`
  }
  s += cloudLine(180, 520, 130, '#B8C8C4', 0.85) + cloudLine(620, 452, 105, '#B8C8C4', 0.7)
  s += `<path d='M0 700 L210 560 L390 660 L580 540 L760 650 L930 570 L1080 660 L1080 820 L0 820 Z' fill='#B9D2B4'/>`
  s += `<path d='M0 780 Q300 700 560 764 Q860 830 1080 756 L1080 1350 L0 1350 Z' fill='#8FBF8A'/>`
  s += `<path d='M0 920 Q360 836 720 902 Q940 940 1080 900 L1080 1350 L0 1350 Z' fill='#6FA873'/>`
  // 弯路（石板路从左下盘到门前）
  s += `<path d='M120 1350 C 300 1180, 240 1060, 420 972 C 560 904, 640 920, 700 852 L 792 880 C 716 972, 600 972, 500 1030 C 360 1112, 420 1220, 300 1350 Z' fill='#F0DDB8'/>`
  const rndSt = seeded(521)
  for (let i = 0; i < 26; i++) {
    const t = rndSt()
    const px = 210 + t * 520 + Math.sin(t * 7) * 90 + (rndSt() - 0.5) * 70
    const py = 1310 - t * 440 + (rndSt() - 0.5) * 34
    s += `<ellipse cx='${r1(px)}' cy='${r1(py)}' rx='${r1(26 + rndSt() * 30)}' ry='${r1(11 + rndSt() * 10)}' fill='#DCC49A' stroke='#C4A878' stroke-width='2.4'/>`
  }
  // 透光的门（路的尽头）：门框、半开的门、光束、台阶
  s += `<path d='M716 884 L716 612 Q716 566 762 566 L842 566 Q888 566 888 612 L888 884 Z' fill='#7A4A2B'/>`
  s += `<path d='M736 884 L736 622 Q736 586 770 586 L834 586 Q868 586 868 622 L868 884 Z' fill='#FDE9A8'/>`
  s += `<path d='M736 884 L736 622 Q736 586 770 586 L806 586 L806 884 Z' fill='#C75146'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='748' y='${626 + i * 62}' width='46' height='44' rx='5' fill='none' stroke='#9C3A32' stroke-width='3.4'/>`
  s += `<circle cx='792' cy='742' r='8' fill='#F6CE54' stroke='#B45309' stroke-width='2.6'/>`
  s += `<path d='M806 600 L1010 700 L1010 900 L806 884 Z' fill='#F6CE54' opacity='0.34'/>`
  s += `<path d='M806 660 L990 742 L990 850 L806 850 Z' fill='#F6CE54' opacity='0.3'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='${700 - i * 22}' y='${884 + i * 24}' width='${204 + i * 44}' height='22' rx='5' fill='#C9B18C' stroke='#A98F63' stroke-width='2.6'/>`
  // 门边藤蔓与小花
  const rndVn = seeded(531)
  for (let i = 0; i < 22; i++) {
    const t = i / 21
    const px = 716 + Math.sin(t * 12) * 20 - 8, py = 880 - t * 300
    s += leaf(px, py, 19 + rndVn() * 13, rndVn() * 360, i % 2 ? '#5F8F6B' : '#7FA88A', 0.95)
    if (i % 4 === 0) s += flower(px - 14, py - 10, 13, '#F2A7BB', '#F6CE54')
  }
  // 纸飞机 + 虚线轨迹（从左上盘旋落向门）
  s += `<path d='M96 640 C 260 540, 420 640, 520 540 C 600 462, 700 500, 742 566' stroke='#B45309' stroke-width='4' fill='none' stroke-dasharray='2 16' stroke-linecap='round'/>`
  s += `<g transform='translate(748 578) rotate(24)'><path d='M0 0 L96 -26 L34 30 L26 6 Z' fill='#FFFFFF' stroke='#C9B18C' stroke-width='3.4' stroke-linejoin='round'/><path d='M26 6 L96 -26' stroke='#C9B18C' stroke-width='2.6'/></g>`
  // 猫（坐看发光新芽）
  const cxp = 330, cyp = 1086
  s += `<ellipse cx='${cxp}' cy='${cyp + 66}' rx='86' ry='20' fill='rgba(60,90,55,0.3)'/>`
  s += `<path d='M${cxp - 62} ${cyp + 62} Q${cxp - 74} ${cyp - 44} ${cxp - 30} ${cyp - 84} L${cxp + 34} ${cyp - 84} Q${cxp + 76} ${cyp - 40} ${cxp + 62} ${cyp + 62} Z' fill='#4A4238'/>`
  s += `<circle cx='${cxp}' cy='${cyp - 116}' r='52' fill='#4A4238'/>`
  s += `<path d='M${cxp - 46} ${cyp - 146} L${cxp - 40} ${cyp - 196} L${cxp - 8} ${cyp - 160} Z' fill='#4A4238'/><path d='M${cxp + 10} ${cyp - 160} L${cxp + 42} ${cyp - 196} L${cxp + 48} ${cyp - 144} Z' fill='#4A4238'/>`
  s += `<path d='M${cxp - 38} ${cyp - 152} L${cxp - 35} ${cyp - 180} L${cxp - 16} ${cyp - 158} Z' fill='#F2A7BB'/><path d='M${cxp + 18} ${cyp - 158} L${cxp + 38} ${cyp - 180} L${cxp + 40} ${cyp - 150} Z' fill='#F2A7BB'/>`
  s += `<circle cx='${cxp - 19}' cy='${cyp - 118}' r='6' fill='#F6CE54'/><circle cx='${cxp + 19}' cy='${cyp - 118}' r='6' fill='#F6CE54'/>`
  s += `<path d='M${cxp - 52} ${cyp - 100} l-34 -6 M${cxp - 52} ${cyp - 90} l-32 6 M${cxp + 52} ${cyp - 100} l34 -6 M${cxp + 52} ${cyp - 90} l32 6' stroke='#4A4238' stroke-width='3.2' stroke-linecap='round'/>`
  s += `<path d='M${cxp + 58} ${cyp + 52} q86 18 96 -42 q6 -40 -30 -52' stroke='#4A4238' stroke-width='19' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${cxp - 34} ${cyp + 62} l0 -58 M${cxp + 34} ${cyp + 62} l0 -58' stroke='#3A342C' stroke-width='5'/>`
  // 发光新芽 + 光晕 + 四叶草丛
  s += `<circle cx='560' cy='1052' r='66' fill='#F6CE54' opacity='0.32'/><circle cx='560' cy='1052' r='40' fill='#F6CE54' opacity='0.36'/>`
  s += `<path d='M560 1112 Q556 1072 560 1038' stroke='#3E7A4F' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += leaf(534, 1032, 30, -48, '#4A9B5C') + leaf(588, 1026, 32, 48, '#5FB56E')
  const clover = (x: number, y: number, sc: number) => {
    let g = `<path d='M${x} ${y + 34 * sc} Q${x + 4} ${y + 12 * sc} ${x} ${y}' stroke='#3E7A4F' stroke-width='${3.4 * sc}' fill='none'/>`
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.78
      g += `<circle cx='${r1(x + Math.cos(a) * 15 * sc)}' cy='${r1(y - 6 * sc + Math.sin(a) * 15 * sc)}' r='${r1(14 * sc)}' fill='#4A9B5C'/>`
    }
    return g
  }
  s += clover(150, 1180, 1.25) + clover(212, 1236, 0.95) + clover(936, 1160, 1.1) + clover(880, 1240, 0.85)
  // 草地细节：草丛、野花、栅栏
  for (let i = 0; i < 15; i++) s += grass(46 + i * 72, 1330 - (i % 4) * 26, 58 + (i % 5) * 13, i % 2 ? '#4A7A5C' : '#5F9B6B', 540 + i)
  const rndFl = seeded(551)
  for (let i = 0; i < 22; i++) s += flower(50 + rndFl() * 980, 980 + rndFl() * 330, 10 + rndFl() * 9, i % 3 ? '#FFFFFF' : '#F2A7BB', '#F6CE54')
  for (let i = 0; i < 5; i++) {
    const fx = 60 + i * 86
    s += `<path d='M${fx} 1010 L${fx + 14} 982 L${fx + 28} 1010 L${fx + 28} 1086 L${fx} 1086 Z' fill='#E8DCC0' stroke='#C4A878' stroke-width='2.8'/>`
  }
  s += `<path d='M52 1032 L440 1014 M52 1066 L440 1050' stroke='#C4A878' stroke-width='7'/>`
  s += tape(70, 56, 210, 54, -7, '#F6CE54') + tape(806, 56, 210, 54, 6, '#A8D8C8')
  return uri(1080, 1350, s)
}

// ── 8. handdrawn-sketchbook：速写本页（1000×1000）───────────────────
// 主体是页上的一组铅笔速写：大猫坐姿（构造线+排线）、头部小稿、
// 马克杯与小屋速写；螺旋装订、铅笔橡皮压在页边。
export function sketchbookArt(): string {
  const pencil = '#5B4632', soft = '#8A7256', red = '#C0392B'
  let s = `<rect width='1000' height='1000' fill='#E8D5AE'/>`
  s += grain(1000, 1000, 130, '#B49B6B', 0.16, 601)
  // 本子页 + 页影
  s += `<rect x='104' y='96' width='812' height='824' rx='10' fill='rgba(120,85,40,0.28)'/>`
  s += `<rect x='88' y='80' width='812' height='824' rx='10' fill='#FEF6E0' stroke='#DCC49A' stroke-width='3'/>`
  // 螺旋装订孔与线圈（左缘）
  for (let i = 0; i < 11; i++) {
    const hy = 140 + i * 72
    s += `<circle cx='118' cy='${hy}' r='10' fill='#E8D5AE' stroke='#C4A878' stroke-width='2.6'/>`
    s += `<path d='M84 ${hy - 16} q44 -6 44 16 q0 22 -44 16' fill='none' stroke='#8A949E' stroke-width='5'/>`
  }
  s += `<line x1='158' y1='96' x2='158' y2='888' stroke='#F0DDB8' stroke-width='3'/>`
  // 大猫坐姿速写（中心偏右）：构造圆、双线轮廓、排线阴影
  const cxp = 540, top = 300
  s += `<circle cx='${cxp}' cy='${top + 96}' r='128' fill='none' stroke='${soft}' stroke-width='2' stroke-dasharray='7 9' opacity='0.65'/>`
  s += `<ellipse cx='${cxp}' cy='${top + 356}' rx='172' ry='196' fill='none' stroke='${soft}' stroke-width='2' stroke-dasharray='7 9' opacity='0.55'/>`
  s += `<path d='M${cxp - 250} ${top + 96} L${cxp + 250} ${top + 96} M${cxp} ${top - 60} L${cxp} ${top + 560}' stroke='${soft}' stroke-width='1.6' stroke-dasharray='4 10' opacity='0.5'/>`
  const catOutline = (dx: number, dy: number, wd: number, op: number) =>
    `<g transform='translate(${dx} ${dy})' opacity='${op}' fill='none' stroke='${pencil}' stroke-width='${wd}' stroke-linecap='round' stroke-linejoin='round'>` +
    `<path d='M${cxp - 104} ${top + 30} L${cxp - 118} ${top - 78} L${cxp - 30} ${top - 6}'/>` +
    `<path d='M${cxp + 104} ${top + 30} L${cxp + 118} ${top - 78} L${cxp + 30} ${top - 6}'/>` +
    `<path d='M${cxp - 118} ${top + 44} Q${cxp - 128} ${top + 168} ${cxp - 58} ${top + 208} Q${cxp} ${top + 236} ${cxp + 58} ${top + 208} Q${cxp + 128} ${top + 168} ${cxp + 118} ${top + 44}'/>` +
    `<path d='M${cxp - 66} ${top + 196} Q${cxp - 168} ${top + 300} ${cxp - 158} ${top + 470} Q${cxp - 150} ${top + 548} ${cxp - 70} ${top + 552} L${cxp + 70} ${top + 552} Q${cxp + 150} ${top + 548} ${cxp + 158} ${top + 470} Q${cxp + 168} ${top + 300} ${cxp + 66} ${top + 196}'/>` +
    `<path d='M${cxp - 52} ${top + 552} L${cxp - 46} ${top + 392} M${cxp + 52} ${top + 552} L${cxp + 46} ${top + 392}'/>` +
    `<path d='M${cxp - 96} ${top + 552} q-6 -26 22 -30 M${cxp + 96} ${top + 552} q6 -26 -22 -30'/></g>`
  s += catOutline(5, 4, 3, 0.35) + catOutline(0, 0, 4.6, 1)
  // 内耳、闭眼、鼻嘴、胡须、额纹
  s += `<path d='M${cxp - 96} ${top + 8} L${cxp - 102} ${top - 48} L${cxp - 52} ${top - 2} Z' fill='#F2C4CE' opacity='0.85'/><path d='M${cxp + 96} ${top + 8} L${cxp + 102} ${top - 48} L${cxp + 52} ${top - 2} Z' fill='#F2C4CE' opacity='0.85'/>`
  s += `<path d='M${cxp - 76} ${top + 102} q24 18 48 0 M${cxp + 28} ${top + 102} q24 18 48 0' stroke='${pencil}' stroke-width='4.6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${cxp - 11} ${top + 136} L${cxp + 11} ${top + 136} L${cxp} ${top + 150} Z' fill='#C97B84'/>`
  s += `<path d='M${cxp} ${top + 150} q0 14 -18 16 M${cxp} ${top + 150} q0 14 18 16' stroke='${pencil}' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
    s += `<path d='M${cxp + d * 66} ${top + 128 + i * 17} q${d * 66} ${-8 + i * 13} ${d * 122} ${-16 + i * 22}' stroke='${soft}' stroke-width='2.8' fill='none' stroke-linecap='round'/>`
  }
  for (let i = -1; i <= 1; i++) s += `<path d='M${cxp + i * 34} ${top - 2} l${i * 6} 34' stroke='${soft}' stroke-width='3.4' stroke-linecap='round'/>`
  // 身体排线（右侧阴影 + 胸口毛流）
  s += hatch(cxp + 66, top + 250, 84, 280, 15, soft, 0.5, 611)
  const rndFur = seeded(621)
  for (let i = 0; i < 26; i++) {
    const fx = cxp - 60 + rndFur() * 120, fy = top + 250 + rndFur() * 180
    s += `<path d='M${r1(fx)} ${r1(fy)} q6 16 2 32' stroke='${soft}' stroke-width='2.4' fill='none' opacity='0.55'/>`
  }
  // 尾巴盘在脚边 + 条纹
  s += `<path d='M${cxp + 148} ${top + 520} q120 30 128 -34 q6 -52 -48 -60' fill='none' stroke='${pencil}' stroke-width='30' stroke-linecap='round' opacity='0.92'/>`
  s += `<path d='M${cxp + 148} ${top + 520} q120 30 128 -34 q6 -52 -48 -60' fill='none' stroke='#FEF6E0' stroke-width='19' stroke-linecap='round'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${cxp + 196 + i * 22} ${top + 524 - i * 20} l16 20' stroke='${soft}' stroke-width='5' stroke-linecap='round'/>`
  // 地面影排线
  s += hatch(cxp - 190, top + 556, 420, 30, 17, soft, 0.42, 631)
  // 头部小稿（右上两只）+ 红笔圈注
  const headStudy = (hx: number, hy: number, sc: number, eye: string) => {
    let g = `<g transform='translate(${hx} ${hy}) scale(${sc})' fill='none' stroke='${pencil}' stroke-width='4' stroke-linecap='round'>`
    g += `<path d='M-52 -8 L-60 -62 L-14 -22 M52 -8 L60 -62 L14 -22'/><path d='M-60 6 Q-64 62 -26 84 Q0 98 26 84 Q64 62 60 6'/>`
    g += eye
    g += `<path d='M-7 44 L7 44 L0 54 Z' fill='#C97B84' stroke='none'/></g>`
    return g
  }
  s += headStudy(798, 238, 0.82, `<circle cx='-26' cy='30' r='6' fill='${pencil}' stroke='none'/><circle cx='26' cy='30' r='6' fill='${pencil}' stroke='none'/>`)
  s += headStudy(806, 428, 0.66, `<path d='M-42 28 q14 10 28 0 M14 28 q14 10 28 0'/>`)
  s += `<ellipse cx='800' cy='268' rx='86' ry='104' fill='none' stroke='${red}' stroke-width='3.6' transform='rotate(-5 800 268)' opacity='0.85'/>`
  s += `<path d='M742 386 q-40 26 -84 22' stroke='${red}' stroke-width='3.4' fill='none' stroke-linecap='round'/><path d='M658 408 l22 -12 M658 408 l24 6' stroke='${red}' stroke-width='3.4' stroke-linecap='round'/>`
  // 马克杯速写（左下）+ 小屋速写（左中）
  s += `<g fill='none' stroke='${pencil}' stroke-width='3.8' stroke-linecap='round'><path d='M212 700 L224 816 Q226 838 250 838 L316 838 Q340 838 342 816 L354 700'/><ellipse cx='283' cy='700' rx='71' ry='17'/><path d='M350 730 q52 6 46 44 q-5 34 -50 34'/></g>`
  s += `<path d='M252 648 q-12 -24 0 -46 q12 -20 2 -42 M302 648 q-12 -24 0 -46 q12 -20 2 -42' stroke='${soft}' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
  s += hatch(300, 716, 44, 108, 13, soft, 0.45, 641)
  s += `<g fill='none' stroke='${pencil}' stroke-width='3.6' stroke-linejoin='round'><path d='M196 540 L282 462 L368 540'/><path d='M220 528 L220 622 L344 622 L344 528'/><path d='M262 622 L262 556 L302 556 L302 622'/><rect x='232' y='548' width='22' height='22'/><rect x='312' y='548' width='22' height='22'/></g>`
  s += `<path d='M312 492 L312 452 L338 452 L338 516' fill='none' stroke='${pencil}' stroke-width='3.4'/>`
  s += `<path d='M325 430 q-10 -18 2 -34 q10 -14 2 -30' stroke='${soft}' stroke-width='3.2' fill='none' stroke-linecap='round'/>`
  // 爪印小径 + 铅笔与橡皮（页底）
  const paw = (x: number, y: number, rot: number) =>
    `<g transform='translate(${x} ${y}) rotate(${rot})' fill='${soft}' opacity='0.75'><ellipse cx='0' cy='8' rx='13' ry='10'/><circle cx='-15' cy='-6' r='5.6'/><circle cx='-5' cy='-12' r='5.6'/><circle cx='6' cy='-12' r='5.6'/><circle cx='16' cy='-6' r='5.6'/></g>`
  s += paw(420, 896, -18) + paw(478, 866, 12) + paw(532, 900, -10)
  s += `<g transform='translate(180 946) rotate(-5)'><rect x='0' y='-15' width='430' height='30' fill='#3E6B8E' stroke='#2C4E68' stroke-width='3'/><rect x='0' y='-15' width='430' height='10' fill='#5C8AA8'/><path d='M430 -15 L492 0 L430 15 Z' fill='#F0DDB8' stroke='#C4A878' stroke-width='3'/><path d='M466 -6 L492 0 L466 6 Z' fill='#3A3428'/><rect x='-46' y='-15' width='46' height='30' fill='#F2A7BB' stroke='#C47F96' stroke-width='3'/></g>`
  s += `<g transform='rotate(14 836 936)'><rect x='776' y='912' width='120' height='48' rx='10' fill='#F6E3EC' stroke='#C47F96' stroke-width='3.4'/><rect x='776' y='912' width='42' height='48' fill='#7FA8C9'/></g>`
  s += tape(760, 58, 200, 50, 8, '#F2D492')
  return uri(1000, 1000, s)
}

// ── 9. chinese-dunhuang-apsara：飞天本体（1000×1000）────────────────
// 壁画墙面 + 斜飞的飞天：高髻宝冠、裸肩、飘带大 S、长裙流转、
// 散花的手，头光与云纹、落花作三层。标题压左下暗部。
export function dunhuangArt(): string {
  let s = `<rect width='1000' height='1000' fill='#6B4423'/>`
  // 壁面斑驳（大块明暗 + 颗粒 + 裂纹）
  const rndW = seeded(701)
  for (let i = 0; i < 26; i++) {
    s += `<ellipse cx='${r1(rndW() * 1000)}' cy='${r1(rndW() * 1000)}' rx='${r1(70 + rndW() * 190)}' ry='${r1(46 + rndW() * 120)}' fill='${i % 2 ? '#7D5230' : '#5C3A1E'}' opacity='${o2(0.24 + rndW() * 0.3)}'/>`
  }
  s += grain(1000, 1000, 130, '#3E2812', 0.2, 702)
  s += grain(1000, 1000, 70, '#C9A86B', 0.16, 703)
  for (let i = 0; i < 7; i++) {
    const cx0 = 80 + rndW() * 840, cy0 = 60 + rndW() * 300
    s += `<path d='M${r1(cx0)} ${r1(cy0)} q${r1((rndW() - 0.5) * 60)} 90 ${r1((rndW() - 0.5) * 90)} 190 q${r1((rndW() - 0.5) * 50)} 80 ${r1((rndW() - 0.5) * 70)} 150' stroke='rgba(46,28,12,0.5)' stroke-width='2.2' fill='none'/>`
  }
  // 边框纹样（菱格 + 莲瓣点）
  s += `<rect x='34' y='34' width='932' height='932' fill='none' stroke='#C9A86B' stroke-width='3' opacity='0.8'/>`
  s += `<rect x='56' y='56' width='888' height='888' fill='none' stroke='#C9A86B' stroke-width='1.8' opacity='0.55'/>`
  for (let i = 0; i < 22; i++) {
    const px = 78 + i * 40
    s += `<path d='M${px} 34 l13 11 l-13 11 l-13 -11 Z' fill='#A63A2E' opacity='0.9'/><path d='M${px} 944 l13 11 l-13 11 l-13 -11 Z' fill='#2E7A6B' opacity='0.9'/>`
    s += `<path d='M34 ${px} l11 13 l-11 13 l-11 -13 Z' fill='#2E7A6B' opacity='0.9'/><path d='M944 ${px} l11 13 l-11 13 l-11 -13 Z' fill='#A63A2E' opacity='0.9'/>`
  }
  // 头光（同心圆 + 火焰瓣）
  const hx = 648, hy = 268
  s += `<circle cx='${hx}' cy='${hy}' r='168' fill='#8A5A30' opacity='0.65'/>`
  s += `<circle cx='${hx}' cy='${hy}' r='150' fill='none' stroke='#E8C87A' stroke-width='4' opacity='0.85'/>`
  s += `<circle cx='${hx}' cy='${hy}' r='128' fill='none' stroke='#C75146' stroke-width='10' opacity='0.55'/>`
  s += `<circle cx='${hx}' cy='${hy}' r='108' fill='#9C6B3A' opacity='0.8'/>`
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    const x1 = hx + Math.cos(a) * 152, y1 = hy + Math.sin(a) * 152
    const x2 = hx + Math.cos(a + 0.1) * 182, y2 = hy + Math.sin(a + 0.1) * 182
    s += `<path d='M${r1(x1)} ${r1(y1)} Q${r1(hx + Math.cos(a + 0.16) * 176)} ${r1(hy + Math.sin(a + 0.16) * 176)} ${r1(x2)} ${r1(y2)}' stroke='#E8C87A' stroke-width='4.4' fill='none' stroke-linecap='round' opacity='0.8'/>`
  }
  // 飘带（先画，在身后）：朱红大带 + 石绿小带，S 形流转
  s += `<path d='M612 420 C 470 340, 300 380, 196 300 C 120 242, 150 150, 248 138 C 330 128, 372 196, 322 252 C 286 292, 224 282, 224 232' fill='none' stroke='#B23A2E' stroke-width='44' stroke-linecap='round'/>`
  s += `<path d='M612 420 C 470 340, 300 380, 196 300 C 120 242, 150 150, 248 138 C 330 128, 372 196, 322 252 C 286 292, 224 282, 224 232' fill='none' stroke='#E8C87A' stroke-width='4' stroke-dasharray='2 18' stroke-linecap='round'/>`
  s += `<path d='M588 520 C 440 560, 300 520, 206 612 C 140 676, 176 768, 268 764 C 338 761, 362 700, 318 664' fill='none' stroke='#2E7A6B' stroke-width='36' stroke-linecap='round'/>`
  s += `<path d='M588 520 C 440 560, 300 520, 206 612 C 140 676, 176 768, 268 764 C 338 761, 362 700, 318 664' fill='none' stroke='#E8C87A' stroke-width='3.4' stroke-dasharray='2 16' stroke-linecap='round'/>`
  // 长裙（腰际斜向左下流转，裙摆波浪 + 纹样点）
  s += `<path d='M596 478 Q520 560 428 624 Q322 698 238 768 Q300 792 372 762 Q330 812 268 846 Q420 852 540 756 Q636 680 656 556 Q640 500 596 478 Z' fill='#2E7A6B' stroke='#1F574C' stroke-width='4' stroke-linejoin='round'/>`
  s += `<path d='M596 478 Q520 560 428 624 Q322 698 238 768 Q300 792 372 762 Q330 812 268 846 Q420 852 540 756 Q636 680 656 556' fill='none' stroke='#E8C87A' stroke-width='5'/>`
  const rndSk = seeded(711)
  for (let i = 0; i < 40; i++) {
    const t = rndSk()
    const px = 620 - t * 330 + (rndSk() - 0.5) * 90, py = 520 + t * 270 + (rndSk() - 0.5) * 70
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(4 + rndSk() * 5)}' fill='#E8C87A' opacity='${o2(0.5 + rndSk() * 0.5)}'/>`
  }
  for (let i = 0; i < 6; i++) {
    s += `<path d='M${600 - i * 8} ${500 + i * 26} Q${470 - i * 26} ${580 + i * 30} ${330 - i * 12} ${700 + i * 22}' stroke='#1F574C' stroke-width='3' fill='none' opacity='0.6'/>`
  }
  // 双足（裙摆下探出）
  s += `<path d='M330 838 q-40 26 -74 18 q-16 -4 -8 -16 q10 -14 44 -22 l30 -10 Z' fill='#E8B98A' stroke='#C48F5C' stroke-width='3'/>`
  s += `<path d='M452 796 q-30 34 -66 34 q-17 0 -12 -13 q7 -15 40 -28 l28 -14 Z' fill='#E8B98A' stroke='#C48F5C' stroke-width='3'/>`
  // 躯干（斜向，裸肩 + 抹胸 + 璎珞）
  s += `<path d='M668 330 Q700 400 676 470 Q664 520 624 540 Q580 556 556 516 Q540 470 566 412 Q592 352 668 330 Z' fill='#E8B98A' stroke='#C48F5C' stroke-width='3.6'/>`
  s += `<path d='M566 412 Q612 446 676 430 Q682 478 656 520 Q600 546 560 510 Q544 462 566 412 Z' fill='#B23A2E' stroke='#8C2B23' stroke-width='3.4'/>`
  s += `<path d='M566 412 Q612 446 676 430' fill='none' stroke='#E8C87A' stroke-width='7'/>`
  // 璎珞珠串
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    const px = 592 + t * 74, py = 372 + Math.sin(t * Math.PI) * 44
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='6.4' fill='${i % 2 ? '#2E7A6B' : '#E8C87A'}' stroke='#8A5A30' stroke-width='1.6'/>`
  }
  s += `<path d='M628 424 l0 34 M612 418 l-8 30 M644 418 l8 30' stroke='#E8C87A' stroke-width='3.4'/><circle cx='628' cy='466' r='8' fill='#B23A2E'/>`
  // 手臂：右臂上举散花，左臂舒展托莲
  s += `<path d='M664 356 Q742 300 776 208 Q786 178 812 172' fill='none' stroke='#E8B98A' stroke-width='34' stroke-linecap='round'/>`
  s += `<path d='M664 356 Q742 300 776 208' fill='none' stroke='#C48F5C' stroke-width='3' opacity='0.6'/>`
  s += `<circle cx='818' cy='168' r='19' fill='#E8B98A' stroke='#C48F5C' stroke-width='3'/>`
  s += `<path d='M830 152 q22 -16 34 -6 M834 168 q24 -6 32 6 M826 184 q20 4 26 16' stroke='#E8B98A' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M578 392 Q496 428 440 410 Q408 400 398 372' fill='none' stroke='#E8B98A' stroke-width='32' stroke-linecap='round'/>`
  s += `<circle cx='394' cy='364' r='18' fill='#E8B98A' stroke='#C48F5C' stroke-width='3'/>`
  // 托莲（左手上）
  s += `<path d='M394 352 q-34 -6 -48 -34 q30 -8 48 12 q18 -20 48 -12 q-14 28 -48 34Z' fill='#D87A8E' stroke='#B2546E' stroke-width='3'/>`
  s += `<path d='M394 350 q-16 -26 -8 -52 q16 14 16 38 q8 -24 26 -34 q4 28 -14 48Z' fill='#E8A0B2' stroke='#B2546E' stroke-width='3'/>`
  // 臂钏
  s += `<circle cx='756' cy='252' r='21' fill='none' stroke='#E8C87A' stroke-width='7'/><circle cx='486' cy='422' r='20' fill='none' stroke='#E8C87A' stroke-width='7'/>`
  // 头：侧脸微俯，高髻 + 宝冠 + 耳珰
  s += `<path d='M612 268 Q606 196 664 172 Q724 150 756 202 Q782 246 758 300 Q736 348 684 354 Q626 358 612 268 Z' fill='#E8B98A' stroke='#C48F5C' stroke-width='3.6'/>`
  // 头发（包髻 + 垂发）
  s += `<path d='M612 268 Q600 186 668 158 Q736 132 764 196 Q748 172 706 168 Q648 164 630 214 Q618 248 626 292 Q612 286 612 268 Z' fill='#2E2118'/>`
  s += `<ellipse cx='700' cy='138' rx='52' ry='40' fill='#2E2118'/>`
  s += `<path d='M652 128 q48 -30 96 0 M658 152 q42 -24 84 0' stroke='#4A3626' stroke-width='4' fill='none'/>`
  // 宝冠（金片 + 宝珠）
  s += `<path d='M648 168 Q700 128 754 166 L744 192 Q700 162 658 194 Z' fill='#E8C87A' stroke='#B48A3C' stroke-width='3'/>`
  for (let i = 0; i < 5; i++) s += `<circle cx='${664 + i * 18}' cy='${168 - Math.sin((i / 4) * Math.PI) * 14}' r='7' fill='${i % 2 ? '#B23A2E' : '#2E7A6B'}' stroke='#B48A3C' stroke-width='2'/>`
  s += `<circle cx='700' cy='104' r='13' fill='#B23A2E' stroke='#E8C87A' stroke-width='3.4'/>`
  // 面部：眉眼微垂、鼻、唇、腮红
  s += `<path d='M690 232 q26 -12 48 -2' stroke='#2E2118' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<path d='M694 256 q22 12 44 0' stroke='#2E2118' stroke-width='4.6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M700 262 l-4 10 M720 266 l-2 10 M736 262 l2 10' stroke='#2E2118' stroke-width='3' stroke-linecap='round'/>`
  s += `<path d='M748 262 q10 26 -4 40' stroke='#C48F5C' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M712 322 q18 -10 34 0 q-16 14 -34 0Z' fill='#B23A2E'/>`
  s += `<ellipse cx='682' cy='298' rx='20' ry='12' fill='#D87A6B' opacity='0.55'/>`
  s += `<circle cx='640' cy='292' r='9' fill='#E8C87A' stroke='#B48A3C' stroke-width='2.4'/><path d='M640 301 l0 26' stroke='#E8C87A' stroke-width='4'/><circle cx='640' cy='334' r='7' fill='#B23A2E'/>`
  // 散花（右手上方飘落的花瓣）
  const rndPt = seeded(721)
  for (let i = 0; i < 30; i++) {
    const px = 700 + rndPt() * 240, py = 90 + rndPt() * 300
    s += `<path d='M${r1(px)} ${r1(py)} q${r1(12 + rndPt() * 14)} ${r1(-6 + rndPt() * 12)} ${r1(22 + rndPt() * 16)} ${r1(6 + rndPt() * 14)} q${r1(-16 - rndPt() * 12)} ${r1(10 + rndPt() * 8)} ${r1(-22 - rndPt() * 16)} ${r1(-6 - rndPt() * 14)}Z' fill='${i % 3 ? '#E8A0B2' : '#E8C87A'}' opacity='${o2(0.65 + rndPt() * 0.35)}'/>`
  }
  // 云纹（四角卷云）
  const scroll = (x: number, y: number, sc: number, flip: number, color: string) =>
    `<g transform='translate(${x} ${y}) scale(${flip * sc} ${sc})' fill='none' stroke='${color}' stroke-width='7' stroke-linecap='round' opacity='0.85'>` +
    `<path d='M0 0 q70 -34 128 -8 q44 20 30 56 q-12 30 -48 26 q-30 -4 -26 -32 q3 -22 26 -20'/><path d='M-8 34 q60 26 128 10'/></g>`
  s += scroll(700, 900, 0.85, 1, '#C9A86B') + scroll(880, 130, 0.9, -1, '#C9A86B') + scroll(150, 150, 0.8, 1, '#8A9B7A')
  // 落花与金尘
  for (let i = 0; i < 18; i++) {
    const px = 120 + rndPt() * 760, py = 560 + rndPt() * 380
    s += flower(px, py, 9 + rndPt() * 8, i % 2 ? '#D87A8E' : '#E8C87A', '#B23A2E')
  }
  return uri(1000, 1000, s)
}

// ── 10. chinese-shanghai-vintage：月份牌（1000×1000）────────────────
// 旗袍女子立于外滩建筑前：波浪卷发、盘扣、开衩、折扇；
// 拱形画框 + 路灯 + 顶部刊头与底部标语带。
export function shanghaiArt(): string {
  let s = `<rect width='1000' height='1000' fill='#FDF3DC'/>`
  s += grain(1000, 1000, 150, '#D9BE8C', 0.15, 801)
  // 拱形画框（双线 + 放射纹）
  s += `<path d='M150 920 L150 420 A350 350 0 0 1 850 420 L850 920 Z' fill='#F2E3C2'/>`
  const rndRay = seeded(811)
  for (let i = 0; i < 28; i++) {
    const a = Math.PI + (i / 27) * Math.PI
    s += `<path d='M500 560 L${r1(500 + Math.cos(a) * 430)} ${r1(560 + Math.sin(a) * 430)}' stroke='#E3C878' stroke-width='13' opacity='${o2(0.16 + rndRay() * 0.14)}'/>`
  }
  s += `<path d='M150 920 L150 420 A350 350 0 0 1 850 420 L850 920' fill='none' stroke='#9F1239' stroke-width='5'/>`
  s += `<path d='M176 920 L176 428 A324 324 0 0 1 824 428 L824 920' fill='none' stroke='#B45309' stroke-width='2.6'/>`
  s += `<clipPath id='sh'><path d='M176 920 L176 428 A324 324 0 0 1 824 428 L824 920 Z'/></clipPath><g clip-path='url(#sh)'>`
  // 外滩建筑群（钟楼、圆顶、尖塔）剪影 + 窗灯
  const bld = (x: number, w: number, top: number, color: string) => {
    let g = `<rect x='${x}' y='${top}' width='${w}' height='${920 - top}' fill='${color}'/>`
    const rnd = seeded(x)
    for (let wy = top + 34; wy < 880; wy += 44) for (let wx = x + 16; wx < x + w - 20; wx += 34) {
      if (rnd() < 0.62) g += `<rect x='${wx}' y='${wy}' width='15' height='22' fill='#FDE9A8' opacity='${o2(0.5 + rnd() * 0.5)}'/>`
    }
    return g
  }
  s += bld(176, 128, 560, '#8E6B7A') + bld(700, 124, 540, '#8E6B7A')
  // 钟楼（左）
  s += `<rect x='300' y='470' width='86' height='450' fill='#6E4A5C'/><path d='M292 470 L343 372 L394 470 Z' fill='#54384A'/>`
  s += `<circle cx='343' cy='512' r='30' fill='#FDF3DC' stroke='#B45309' stroke-width='4'/>`
  s += `<path d='M343 512 L343 490 M343 512 L360 520' stroke='#54384A' stroke-width='4.4' stroke-linecap='round'/>`
  for (let wy = 576; wy < 880; wy += 46) s += `<rect x='330' y='${wy}' width='26' height='30' fill='#FDE9A8' opacity='0.85'/>`
  // 圆顶楼（右）
  s += `<rect x='596' y='520' width='112' height='400' fill='#6E4A5C'/><path d='M596 520 A56 62 0 0 1 708 520 Z' fill='#2E6B6B'/><path d='M652 452 l0 -34' stroke='#54384A' stroke-width='5'/><circle cx='652' cy='410' r='8' fill='#B45309'/>`
  for (let wy = 556; wy < 880; wy += 46) for (const wx of [616, 652, 682]) s += `<rect x='${wx}' y='${wy}' width='16' height='24' fill='#FDE9A8' opacity='0.8'/>`
  // 地面与倒影光
  s += `<rect x='176' y='868' width='648' height='52' fill='#D9BE8C'/>`
  s += ripples(220, 884, 560, 26, 16, '#B45309', 821, 0.35)
  s += '</g>'
  // 路灯（左前景）
  s += `<path d='M236 920 L236 560' stroke='#3E3A34' stroke-width='11' stroke-linecap='round'/>`
  s += `<path d='M236 560 q0 -44 44 -52' fill='none' stroke='#3E3A34' stroke-width='9'/>`
  s += `<circle cx='292' cy='516' r='30' fill='#FDE9A8' stroke='#3E3A34' stroke-width='5'/>`
  s += `<circle cx='292' cy='516' r='52' fill='#F6CE54' opacity='0.28'/>`
  s += `<path d='M218 920 L254 920 L246 868 L226 868 Z' fill='#3E3A34'/>`
  // 旗袍女子（中心偏右，立姿）
  const wx = 520
  // 腿（开衩露出右腿）+ 高跟鞋
  s += `<path d='M${wx - 34} 700 L${wx - 40} 872 L${wx - 14} 872 L${wx - 6} 706 Z' fill='#F0C8A0'/>`
  s += `<path d='M${wx + 30} 688 Q${wx + 66} 780 ${wx + 58} 868 L${wx + 32} 868 Q${wx + 22} 776 ${wx + 2} 700 Z' fill='#F0C8A0'/>`
  s += `<path d='M${wx - 46} 872 L${wx - 2} 872 L${wx + 4} 890 L${wx - 40} 890 L${wx - 44} 906 L${wx - 54} 906 Z' fill='#9F1239'/>`
  s += `<path d='M${wx + 26} 868 L${wx + 70} 868 L${wx + 78} 886 L${wx + 34} 886 L${wx + 30} 902 L${wx + 20} 902 Z' fill='#9F1239'/>`
  // 旗袍裙身（收腰、开衩、滚边）
  s += `<path d='M${wx - 62} 420 Q${wx - 78} 540 ${wx - 70} 716 L${wx - 2} 724 Q${wx + 8} 640 ${wx + 34} 668 Q${wx + 66} 700 ${wx + 74} 712 Q${wx + 84} 540 ${wx + 62} 420 Q${wx} 392 ${wx - 62} 420 Z' fill='#9F1239' stroke='#7A0E2C' stroke-width='4' stroke-linejoin='round'/>`
  s += `<path d='M${wx - 70} 716 L${wx - 2} 724 Q${wx + 8} 640 ${wx + 34} 668 Q${wx + 66} 700 ${wx + 74} 712' fill='none' stroke='#E8C87A' stroke-width='5'/>`
  // 旗袍花纹（金色小花枝）
  const rndQ = seeded(831)
  for (let i = 0; i < 30; i++) {
    const px = wx - 58 + rndQ() * 118, py = 440 + rndQ() * 258
    if (Math.abs(px - wx) < 14 && py > 620) continue
    s += flower(px, py, 8 + rndQ() * 6, '#E8C87A', '#FDF3DC')
  }
  for (let i = 0; i < 12; i++) {
    const px = wx - 52 + rndQ() * 106, py = 452 + rndQ() * 240
    s += leaf(px, py, 13 + rndQ() * 8, rndQ() * 360, '#2E7A6B', 0.9)
  }
  // 上身：立领、斜襟、盘扣
  s += `<path d='M${wx - 62} 420 Q${wx - 66} 372 ${wx - 30} 352 L${wx + 34} 352 Q${wx + 66} 374 ${wx + 62} 420 Q${wx} 394 ${wx - 62} 420 Z' fill='#9F1239' stroke='#7A0E2C' stroke-width='4'/>`
  s += `<path d='M${wx - 26} 352 L${wx - 26} 316 L${wx + 30} 316 L${wx + 30} 352 Q${wx + 2} 366 ${wx - 26} 352 Z' fill='#7A0E2C'/>`
  s += `<path d='M${wx - 26} 330 Q${wx + 2} 344 ${wx + 30} 330' stroke='#E8C87A' stroke-width='4' fill='none'/>`
  s += `<path d='M${wx + 28} 352 Q${wx - 6} 404 ${wx - 58} 428' stroke='#E8C87A' stroke-width='4.4' fill='none'/>`
  for (const [fx, fy] of [[wx + 14, 368], [wx - 12, 392], [wx - 38, 412]] as const) {
    s += `<circle cx='${fx}' cy='${fy}' r='8' fill='none' stroke='#E8C87A' stroke-width='3.6'/><circle cx='${fx}' cy='${fy}' r='3' fill='#E8C87A'/>`
  }
  // 手臂：左臂垂握小包，右臂抬起执扇
  s += `<path d='M${wx - 58} 386 Q${wx - 112} 470 ${wx - 104} 566 Q${wx - 100} 600 ${wx - 78} 604' fill='none' stroke='#F0C8A0' stroke-width='31' stroke-linecap='round'/>`
  s += `<path d='M${wx - 62} 380 Q${wx - 96} 428 ${wx - 104} 478 L${wx - 66} 492 Q${wx - 58} 436 ${wx - 40} 402 Z' fill='#9F1239' stroke='#7A0E2C' stroke-width='3.6'/>`
  s += `<circle cx='${wx - 76}' cy='608' r='17' fill='#F0C8A0'/>`
  s += `<path d='M${wx - 76} 620 L${wx - 118} 668 L${wx - 34} 668 L${wx - 66} 620 Z' fill='#2E6B6B' stroke='#1F4A4A' stroke-width='3.4'/>`
  s += `<circle cx='${wx - 76}' cy='646' r='9' fill='#E8C87A'/>`
  s += `<path d='M${wx + 58} 386 Q${wx + 124} 420 ${wx + 148} 500 Q${wx + 158} 536 ${wx + 138} 552' fill='none' stroke='#F0C8A0' stroke-width='31' stroke-linecap='round'/>`
  s += `<path d='M${wx + 62} 380 Q${wx + 104} 412 ${wx + 124} 462 L${wx + 84} 486 Q${wx + 66} 434 ${wx + 42} 402 Z' fill='#9F1239' stroke='#7A0E2C' stroke-width='3.6'/>`
  s += `<circle cx='${wx + 136}' cy='556' r='17' fill='#F0C8A0'/>`
  // 折扇（展开，扇面花枝）
  s += `<g transform='translate(${wx + 136} 556)'><path d='M0 0 L-118 -64 A134 134 0 0 1 66 -116 Z' fill='#FDF3DC' stroke='#B45309' stroke-width='3.6'/>`
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + 0.5 + (i / 6) * 1.62
    s += `<path d='M0 0 L${r1(Math.cos(a) * 130)} ${r1(Math.sin(a) * 130)}' stroke='#C9A86B' stroke-width='2.6'/>`
  }
  s += flower(-38, -72, 15, '#D87A8E', '#B45309') + flower(6, -92, 12, '#F2A7BB', '#B45309')
  s += leaf(-14, -52, 17, 40, '#5F8F6B') + '</g>'
  // 头：波浪卷发、脸、耳环、发簪花
  s += `<path d='M${wx - 24} 316 L${wx - 22} 282 L${wx + 26} 282 L${wx + 28} 316 Q${wx + 2} 330 ${wx - 24} 316Z' fill='#F0C8A0'/>`
  s += `<ellipse cx='${wx + 2}' cy='238' rx='56' ry='66' fill='#F6D2AE'/>`
  s += `<path d='M${wx - 62} 252 Q${wx - 74} 150 ${wx + 2} 140 Q${wx + 80} 150 ${wx + 66} 256 Q${wx + 62} 300 ${wx + 40} 306 Q${wx + 52} 252 ${wx + 44} 212 Q${wx + 20} 182 ${wx - 22} 186 Q${wx - 52} 192 ${wx - 48} 244 Q${wx - 44} 292 ${wx - 60} 300 Q${wx - 66} 282 ${wx - 62} 252 Z' fill='#2E2118'/>`
  for (let i = 0; i < 6; i++) {
    s += `<path d='M${wx - 44 + i * 17} ${196 + (i % 2) * 12} q10 26 -2 48' stroke='#4A3626' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  }
  s += flower(wx + 52, 176, 17, '#D87A8E', '#F6CE54')
  s += `<path d='M${wx - 36} 234 q15 -8 30 -1 M${wx + 14} 233 q15 -7 29 1' stroke='#2E2118' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${wx - 34} 250 q13 9 27 0 M${wx + 16} 250 q13 9 27 0' stroke='#2E2118' stroke-width='4' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='${wx - 20}' cy='247' r='4.6' fill='#2E2118'/><circle cx='${wx + 30}' cy='247' r='4.6' fill='#2E2118'/>`
  s += `<path d='M${wx + 6} 254 q6 16 -3 24' stroke='#D8A878' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${wx - 12} 292 q15 -9 30 0 q-14 13 -30 0Z' fill='#B23A2E'/>`
  s += `<ellipse cx='${wx - 36}' cy='276' rx='14' ry='9' fill='#E8A0A0' opacity='0.6'/><ellipse cx='${wx + 42}' cy='276' rx='14' ry='9' fill='#E8A0A0' opacity='0.6'/>`
  s += `<circle cx='${wx - 56}' cy='292' r='7' fill='#E8C87A'/><path d='M${wx - 56} 299 l0 20' stroke='#E8C87A' stroke-width='3.6'/><circle cx='${wx - 56}' cy='326' r='6' fill='#2E7A6B'/>`
  // 边框角饰（deco 扇形）
  const corner = (x: number, y: number, sxn: number, syn: number) => {
    let g = ''
    for (let i = 0; i < 5; i++) {
      const a = (i / 4) * Math.PI * 0.5
      g += `<path d='M${x} ${y} L${r1(x + sxn * Math.cos(a) * 74)} ${r1(y + syn * Math.sin(a) * 74)}' stroke='#B45309' stroke-width='3.4'/>`
    }
    g += `<path d='M${x + sxn * 74} ${y} A74 74 0 0 1 ${x} ${y + syn * 74}' fill='none' stroke='#9F1239' stroke-width='3.4'/>`
    return g
  }
  s += corner(56, 56, 1, 1) + corner(944, 56, -1, 1) + corner(56, 944, 1, -1) + corner(944, 944, -1, -1)
  s += `<rect x='40' y='40' width='920' height='920' fill='none' stroke='#B45309' stroke-width='3'/>`
  return uri(1000, 1000, s)
}

// ── 11. chinese-blue-green-shanshui：青绿山水（1000×1000）────────────
// 层叠峰峦（非三角形）：多层山脊带皴线与石青石绿分染，雾带、江流、
// 亭子、渔舟、松簇。标题左上，诗句压底部雾带（深字可读）。
export function shanshuiArt(): string {
  let s = `<rect width='1000' height='1000' fill='#F3EFE4'/>`
  s += grain(1000, 1000, 80, '#C9BFA4', 0.14, 901)
  // 远空淡金日
  s += `<circle cx='806' cy='196' r='66' fill='#E8C87A' opacity='0.9'/>`
  s += `<circle cx='806' cy='196' r='86' fill='none' stroke='#D9A441' stroke-width='3' opacity='0.55'/>`
  s += bird(640, 170, 26, '#3E4A42', 0.7) + bird(706, 214, 19, '#3E4A42', 0.55) + bird(586, 224, 15, '#3E4A42', 0.45)
  // 山脊生成：多峰起伏 + 皴线 + 分染
  const range = (baseY: number, amp: number, fill: string, stroke: string, seed: number, op = 1) => {
    const rnd = seeded(seed)
    const pts: [number, number][] = []
    const n = 26
    for (let i = 0; i <= n; i++) {
      const x = (1000 / n) * i
      const peak = Math.abs(Math.sin(i * 1.7 + seed)) * 0.62 + Math.abs(Math.sin(i * 0.53 + seed * 2)) * 0.38
      pts.push([x, baseY - peak * amp - rnd() * amp * 0.16])
    }
    let d = `M0 1000 L0 ${r1(pts[0][1])}`
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i - 1], [qx, qy] = pts[i]
      d += ` Q${r1((px + qx) / 2)} ${r1(Math.min(py, qy) - 14)} ${r1(qx)} ${r1(qy)}`
    }
    d += ' L1000 1000 Z'
    let g = `<path d='${d}' fill='${fill}' opacity='${op}'/>`
    // 山脊线
    let rd = `M0 ${r1(pts[0][1])}`
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i - 1], [qx, qy] = pts[i]
      rd += ` Q${r1((px + qx) / 2)} ${r1(Math.min(py, qy) - 14)} ${r1(qx)} ${r1(qy)}`
    }
    g += `<path d='${rd}' fill='none' stroke='${stroke}' stroke-width='3.4' opacity='0.75'/>`
    // 皴线（顺坡短笔）
    for (let i = 0; i < 34; i++) {
      const t = rnd()
      const seg = Math.min(n - 1, Math.floor(t * n)), lt = t * n - seg
      const px = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * lt
      const py = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * lt + 12 + rnd() * 90
      const len = 26 + rnd() * 54
      g += `<path d='M${r1(px)} ${r1(py)} q${r1(8 + rnd() * 14)} ${r1(len * 0.55)} ${r1(2 + rnd() * 10)} ${r1(len)}' stroke='${stroke}' stroke-width='${r1(2 + rnd() * 1.8)}' fill='none' stroke-linecap='round' opacity='${o2(0.3 + rnd() * 0.4)}'/>`
    }
    return g
  }
  s += range(520, 250, '#A8C8BC', '#5F8F7E', 911, 0.85)
  // 雾带一
  s += `<path d='M0 512 Q260 478 520 506 Q780 534 1000 498 L1000 566 Q720 596 440 570 Q200 548 0 578 Z' fill='#F3EFE4' opacity='0.82'/>`
  s += range(660, 300, '#4E968A', '#2E6B62', 912, 0.95)
  s += `<path d='M0 648 Q300 616 580 642 Q820 664 1000 636 L1000 700 Q760 728 460 704 Q220 686 0 712 Z' fill='#F3EFE4' opacity='0.78'/>`
  s += range(830, 330, '#1F6B5E', '#144A40', 913, 1)
  // 江流（S 形穿过近山，汇入底部）
  s += `<path d='M430 640 C 520 720, 380 780, 470 856 C 540 916, 500 962, 520 1000 L700 1000 C 660 930, 700 884, 612 824 C 536 772, 620 706, 540 636 Z' fill='#BFE0DC' opacity='0.92'/>`
  s += ripples(440, 700, 220, 260, 20, '#5F9B94', 921, 0.55)
  s += ripples(500, 880, 180, 100, 16, '#FFFFFF', 922, 0.7)
  // 渔舟
  s += `<path d='M512 884 Q566 906 626 882 L602 862 L536 864 Z' fill='#5C3A1E'/>`
  s += `<path d='M540 864 Q570 826 602 864 Z' fill='#8A5A33'/><path d='M570 830 l0 -34' stroke='#5C3A1E' stroke-width='4'/>`
  s += `<circle cx='620' cy='850' r='10' fill='#E8B98A'/><path d='M604 844 Q620 830 636 844 Z' fill='#D9A441'/><path d='M620 860 L646 884' stroke='#5C3A1E' stroke-width='3.6'/>`
  // 山亭（中峰右）+ 石径
  const px0 = 748, py0 = 520
  s += `<path d='M${px0 - 58} ${py0} L${px0} ${py0 - 52} L${px0 + 58} ${py0} L${px0 + 44} ${py0 + 6} L${px0 - 44} ${py0 + 6} Z' fill='#7A3B2E'/>`
  s += `<path d='M${px0 - 58} ${py0} Q${px0} ${py0 - 30} ${px0 + 58} ${py0}' fill='none' stroke='#E8C87A' stroke-width='3.4'/>`
  for (const dx of [-38, -13, 13, 38]) s += `<path d='M${px0 + dx} ${py0 + 6} L${px0 + dx} ${py0 + 56}' stroke='#5C3A1E' stroke-width='6'/>`
  s += `<path d='M${px0 - 48} ${py0 + 56} L${px0 + 48} ${py0 + 56}' stroke='#5C3A1E' stroke-width='6'/>`
  s += `<path d='M${px0 - 20} ${py0 + 56} q-30 60 -84 96 q-44 30 -52 74' stroke='#E8DCC0' stroke-width='9' fill='none' stroke-dasharray='3 15' stroke-linecap='round'/>`
  // 松簇（近山左右）
  const pine = (x: number, y: number, sc: number, seed: number) => {
    const rnd = seeded(seed)
    let g = `<path d='M${x} ${y} Q${x + 8 * sc} ${y - 60 * sc} ${x - 4 * sc} ${y - 118 * sc}' stroke='#3A2E22' stroke-width='${7 * sc}' fill='none' stroke-linecap='round'/>`
    const ends: [number, number][] = [[x - 4 * sc, y - 118 * sc], [x - 52 * sc, y - 92 * sc], [x + 46 * sc, y - 98 * sc], [x - 34 * sc, y - 66 * sc], [x + 38 * sc, y - 70 * sc]]
    for (const [ex, ey] of ends) {
      g += `<path d='M${x} ${r1(y - 62 * sc)} Q${r1((x + ex) / 2)} ${r1((y - 62 * sc + ey) / 2 - 12 * sc)} ${r1(ex)} ${r1(ey)}' stroke='#3A2E22' stroke-width='${4 * sc}' fill='none'/>`
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (rnd() - 0.5) * 2.2, len = (40 + rnd() * 42) * sc
        g += `<path d='M${r1(ex)} ${r1(ey)} L${r1(ex + Math.cos(a) * len)} ${r1(ey + Math.sin(a) * len + len * 0.22)}' stroke='#2E7A62' stroke-width='${r1(2.8 * sc)}' fill='none' stroke-linecap='round' opacity='${o2(0.6 + rnd() * 0.4)}'/>`
      }
    }
    return g
  }
  s += pine(150, 872, 1.25, 931) + pine(268, 916, 0.95, 932) + pine(884, 896, 1.1, 933) + pine(790, 940, 0.8, 934)
  // 近岸礁石与芦苇
  s += `<path d='M60 986 L150 934 L236 972 L268 1000 L40 1000 Z' fill='#144A40'/>`
  s += `<path d='M760 1000 L830 948 L926 978 L966 1000 Z' fill='#144A40'/>`
  for (let i = 0; i < 8; i++) s += grass(300 + i * 20, 992, 66 + (i % 3) * 20, '#2E6B62', 940 + i, 6)
  // 底部雾带（诗句落点，留白够深字）
  s += `<path d='M0 906 Q320 880 640 902 Q860 918 1000 900 L1000 1000 L0 1000 Z' fill='#F3EFE4' opacity='0.88'/>`
  s += `<rect x='30' y='30' width='940' height='940' fill='none' stroke='#B48A3C' stroke-width='3' opacity='0.7'/>`
  return uri(1000, 1000, s)
}

// ── 12. chinese-vermilion-palace：宫阙本体（1000×1000）──────────────
// 重檐庑殿顶（瓦垄、脊兽）、斗拱、朱柱、格扇门、石台基与御道、
// 宫灯、红墙延伸。标题压上方夜空红幕。
export function palaceArt(): string {
  let s = `<rect width='1000' height='1000' fill='#7F1D1D'/>`
  const rndSky = seeded(1001)
  for (let i = 0; i < 20; i++) {
    s += `<ellipse cx='${r1(rndSky() * 1000)}' cy='${r1(rndSky() * 420)}' rx='${r1(80 + rndSky() * 170)}' ry='${r1(30 + rndSky() * 60)}' fill='${i % 2 ? '#8C2626' : '#701818'}' opacity='${o2(0.3 + rndSky() * 0.35)}'/>`
  }
  s += grain(1000, 1000, 80, '#4A0E0E', 0.18, 1002)
  // 祥云（金线卷云）
  const cloudGold = (x: number, y: number, sc: number, flip: number) =>
    `<g transform='translate(${x} ${y}) scale(${flip * sc} ${sc})' fill='none' stroke='#E8C87A' stroke-width='6' stroke-linecap='round' opacity='0.8'>` +
    `<path d='M0 0 q64 -30 116 -6 q40 18 27 50 q-11 27 -43 23 q-27 -3 -23 -29 q3 -19 23 -17'/><path d='M-6 32 q56 22 118 8'/></g>`
  s += cloudGold(90, 300, 0.95, 1) + cloudGold(910, 270, 0.9, -1) + cloudGold(140, 120, 0.7, 1)
  s += `<circle cx='862' cy='128' r='42' fill='#E8C87A' opacity='0.92'/><circle cx='862' cy='128' r='58' fill='none' stroke='#E8C87A' stroke-width='3' opacity='0.5'/>`
  // 红墙延伸（两侧，墙帽瓦）
  const wall = (x: number, w: number, flip: number) => {
    let g = `<rect x='${x}' y='664' width='${w}' height='190' fill='#9C2B23'/>`
    g += `<path d='M${x - 8} 664 L${x + w + 8} 664 L${x + w - 14} 630 L${x + 14} 630 Z' fill='#3E4A52'/>`
    for (let i = 0; i < w / 26; i++) g += `<path d='M${r1(x + 8 + i * 26)} 662 L${r1(x + 18 + i * 26)} 634' stroke='#5C6B74' stroke-width='3.4'/>`
    const rnd = seeded(x)
    for (let i = 0; i < 14; i++) g += `<circle cx='${r1(x + rnd() * w)}' cy='${r1(690 + rnd() * 140)}' r='${r1(3 + rnd() * 6)}' fill='#7F1D1D' opacity='0.5'/>`
    void flip
    return g
  }
  s += wall(0, 196, 1) + wall(804, 196, -1)
  // 宫殿主体
  const cx = 500
  // 下层檐（重檐之下）
  const roof = (topY: number, halfW: number, hgt: number, ridgeHalf: number) => {
    let g = `<path d='M${cx - halfW} ${topY + hgt} Q${cx - halfW * 0.62} ${topY + hgt * 0.42} ${cx - ridgeHalf} ${topY} L${cx + ridgeHalf} ${topY} Q${cx + halfW * 0.62} ${topY + hgt * 0.42} ${cx + halfW} ${topY + hgt} Q${cx + halfW * 0.9} ${topY + hgt - 26} ${cx + halfW * 0.78} ${topY + hgt - 8} L${cx - halfW * 0.78} ${topY + hgt - 8} Q${cx - halfW * 0.9} ${topY + hgt - 26} ${cx - halfW} ${topY + hgt} Z' fill='#D9A441' stroke='#A87828' stroke-width='4' stroke-linejoin='round'/>`
    // 瓦垄
    const n = Math.floor(halfW / 27)
    for (let i = -n; i <= n; i++) {
      const t = i / n
      const bx2 = cx + t * halfW * 0.96
      const tx2 = cx + t * ridgeHalf * 0.98
      const by2 = topY + hgt - 12 - Math.abs(t) * 6
      g += `<path d='M${r1(tx2)} ${topY + 6} Q${r1((tx2 + bx2) / 2)} ${r1(topY + hgt * 0.5)} ${r1(bx2)} ${r1(by2)}' stroke='#B4832E' stroke-width='3' fill='none' opacity='0.75'/>`
    }
    // 檐口瓦当圆点
    for (let i = -n; i <= n; i++) {
      const bx2 = cx + (i / n) * halfW * 0.94
      g += `<circle cx='${r1(bx2)}' cy='${r1(topY + hgt - 14)}' r='6.4' fill='#A87828'/>`
    }
    // 正脊 + 脊兽
    g += `<rect x='${cx - ridgeHalf - 16}' y='${topY - 22}' width='${ridgeHalf * 2 + 32}' height='24' rx='7' fill='#C9973A' stroke='#A87828' stroke-width='3.4'/>`
    for (const d of [-1, 1]) {
      const rx = cx + d * (ridgeHalf + 16)
      g += `<path d='M${rx} ${topY - 22} q${d * 30} -6 ${d * 34} -44 q${d * -20} 12 ${d * -34} 8 q${d * 8} 18 0 36Z' fill='#C9973A' stroke='#A87828' stroke-width='3.2'/>`
      g += `<circle cx='${rx + d * 20}' cy='${topY - 52}' r='5' fill='#7F1D1D'/>`
    }
    return g
  }
  s += roof(348, 356, 128, 168)
  // 上层墙身（檐下短墙 + 额枋彩画带）
  s += `<rect x='${cx - 268}' y='468' width='536' height='64' fill='#8C2626'/>`
  for (let i = 0; i < 12; i++) {
    const px = cx - 244 + i * 44
    s += `<rect x='${px}' y='480' width='32' height='40' fill='${i % 2 ? '#2E6B62' : '#2C4E68'}'/><circle cx='${px + 16}' cy='500' r='9' fill='#E8C87A'/>`
  }
  s += roof(516, 392, 118, 300)
  // 斗拱排（下檐之下）
  for (let i = 0; i < 11; i++) {
    const px = cx - 320 + i * 64
    s += `<path d='M${px - 20} 634 L${px + 20} 634 L${px + 13} 656 L${px - 13} 656 Z' fill='#A87828'/>`
    s += `<rect x='${px - 8}' y='656' width='16' height='16' fill='#8C6238'/>`
  }
  s += `<rect x='${cx - 348}' y='668' width='696' height='20' fill='#6E1414'/>`
  // 匾额（金字位留给元素层小字，匾面先画）
  s += `<rect x='${cx - 104}' y='640' width='208' height='54' rx='6' fill='#1F3A5C' stroke='#E8C87A' stroke-width='4'/>`
  // 朱柱与格扇门
  const colXs = [-320, -214, -108, 108, 214, 320]
  for (const dx of colXs) {
    s += `<rect x='${cx + dx - 17}' y='688' width='34' height='150' fill='#B23A2E' stroke='#8C2626' stroke-width='3'/>`
    s += `<rect x='${cx + dx - 23}' y='688' width='46' height='15' fill='#E8C87A'/><rect x='${cx + dx - 23}' y='820' width='46' height='16' fill='#8A8F96'/>`
  }
  const door = (x: number, w: number) => {
    let g = `<rect x='${x}' y='696' width='${w}' height='142' fill='#5C2E1E' stroke='#3E1E12' stroke-width='3.4'/>`
    for (let i = 1; i < 4; i++) g += `<line x1='${x + (w / 4) * i}' y1='696' x2='${x + (w / 4) * i}' y2='838' stroke='#8A5A33' stroke-width='3'/>`
    for (let i = 1; i < 4; i++) g += `<line x1='${x}' y1='${696 + i * 36}' x2='${x + w}' y2='${696 + i * 36}' stroke='#8A5A33' stroke-width='3'/>`
    g += `<rect x='${x + 8}' y='704' width='${w - 16}' height='56' fill='#F6CE54' opacity='0.28'/>`
    return g
  }
  s += door(cx - 296, 76) + door(cx - 190, 76) + door(cx + 114, 76) + door(cx + 220, 76)
  // 中央大门（半开，透暖光）
  s += `<rect x='${cx - 84}' y='688' width='168' height='150' fill='#3E1E12'/>`
  s += `<rect x='${cx - 84}' y='688' width='66' height='150' fill='#8C2626' stroke='#6E1414' stroke-width='3'/>`
  s += `<rect x='${cx + 18}' y='688' width='66' height='150' fill='#8C2626' stroke='#6E1414' stroke-width='3'/>`
  s += `<rect x='${cx - 18}' y='688' width='36' height='150' fill='#F6CE54' opacity='0.9'/>`
  for (const d of [-1, 1]) for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 3; c2++) {
    s += `<circle cx='${cx + d * (34 + c2 * 20)}' cy='${716 + r2 * 34}' r='5.4' fill='#E8C87A'/>`
  }
  // 宫灯（檐下两盏）
  const lantern = (x: number, y: number) => {
    let g = `<path d='M${x} ${y - 44} L${x} ${y - 16}' stroke='#E8C87A' stroke-width='3.4'/>`
    g += `<ellipse cx='${x}' cy='${y + 22}' rx='34' ry='40' fill='#C75146' stroke='#8C2626' stroke-width='3.4'/>`
    for (let i = -2; i <= 2; i++) g += `<path d='M${x + i * 13} ${y - 14} Q${x + i * 17} ${y + 22} ${x + i * 13} ${y + 58}' stroke='#8C2626' stroke-width='2.6' fill='none' opacity='0.7'/>`
    g += `<rect x='${x - 16}' y='${y - 20}' width='32' height='10' fill='#E8C87A'/><rect x='${x - 16}' y='${y + 56}' width='32' height='10' fill='#E8C87A'/>`
    g += `<path d='M${x} ${y + 66} l0 30 M${x - 8} ${y + 66} l-4 26 M${x + 8} ${y + 66} l4 26' stroke='#E8C87A' stroke-width='3.2'/>`
    g += `<circle cx='${x}' cy='${y + 22}' r='52' fill='#F6CE54' opacity='0.2'/>`
    return g
  }
  s += lantern(cx - 320, 716) + lantern(cx + 320, 716)
  // 石台基 + 御道台阶 + 栏杆望柱
  s += `<rect x='${cx - 372}' y='838' width='744' height='34' fill='#9AA0A6'/><rect x='${cx - 372}' y='838' width='744' height='9' fill='#B8BEC4'/>`
  for (let i = 0; i < 16; i++) s += `<line x1='${cx - 350 + i * 46}' y1='847' x2='${cx - 350 + i * 46}' y2='872' stroke='#7E858C' stroke-width='3'/>`
  for (let i = 0; i < 4; i++) {
    const wdt = 252 + i * 58
    s += `<rect x='${cx - wdt / 2}' y='${872 + i * 24}' width='${wdt}' height='24' fill='${i % 2 ? '#8A9096' : '#9AA0A6'}' stroke='#7E858C' stroke-width='2.4'/>`
  }
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
    const px = cx + d * (150 + i * 74), py = 872 - i * 2
    s += `<rect x='${px - 11}' y='${py - 52}' width='22' height='56' fill='#B8BEC4'/><circle cx='${px}' cy='${py - 60}' r='14' fill='#C9CFD4'/>`
  }
  // 地面
  s += `<rect x='0' y='968' width='1000' height='32' fill='#5C1010'/>`
  // 松枝探入（左右上角）
  const pineBranch = (x: number, y: number, flip: number, seed: number) => {
    const rnd = seeded(seed)
    let g = `<path d='M${x} ${y} Q${x + flip * 130} ${y + 26} ${x + flip * 228} ${y + 84}' stroke='#2E2118' stroke-width='13' fill='none' stroke-linecap='round'/>`
    for (let i = 0; i < 5; i++) {
      const ex = x + flip * (70 + i * 42), ey = y + 18 + i * 17
      for (let j = 0; j < 13; j++) {
        const a = Math.PI / 2 + (rnd() - 0.5) * 2.4, len = 34 + rnd() * 40
        g += `<path d='M${r1(ex)} ${r1(ey)} L${r1(ex + Math.cos(a) * len)} ${r1(ey + Math.sin(a) * len)}' stroke='#1F4A3E' stroke-width='2.6' fill='none' stroke-linecap='round' opacity='${o2(0.65 + rnd() * 0.35)}'/>`
      }
    }
    return g
  }
  s += pineBranch(-6, 196, 1, 1011) + pineBranch(1006, 330, -1, 1012)
  s += `<rect x='28' y='28' width='944' height='944' fill='none' stroke='#E8C87A' stroke-width='3' opacity='0.65'/>`
  return uri(1000, 1000, s)
}

// ── 13. hy-ink-wash：墨里山河（1080×1350）──────────────────────────
// 水墨层山（墨色五分）、雾带、江面渔舟、前景松枝、朱日与飞鸟；
// 标题压上方留白，底部小注落在水面雾气上。
export function inkWashArt(): string {
  const ink = '#242421'
  let s = `<rect width='1080' height='1350' fill='#EFE7DA'/>`
  s += grain(1080, 1350, 90, '#B8AE9A', 0.15, 1101)
  // 朱日
  s += `<circle cx='836' cy='330' r='56' fill='#B4463A'/>`
  s += `<circle cx='836' cy='330' r='74' fill='none' stroke='#B4463A' stroke-width='2.6' opacity='0.45'/>`
  s += bird(300, 300, 30, ink, 0.75) + bird(392, 352, 22, ink, 0.55) + bird(232, 368, 17, ink, 0.45) + bird(660, 262, 20, ink, 0.5)
  // 墨山层（远淡近浓，山脊 + 皴擦）
  const inkRange = (baseY: number, amp: number, color: string, op: number, seed: number) => {
    const rnd = seeded(seed)
    const n = 24, pts: [number, number][] = []
    for (let i = 0; i <= n; i++) {
      const x = (1080 / n) * i
      const peak = Math.abs(Math.sin(i * 1.45 + seed)) * 0.6 + Math.abs(Math.sin(i * 0.47 + seed * 3)) * 0.4
      pts.push([x, baseY - peak * amp - rnd() * amp * 0.14])
    }
    let d = `M0 1350 L0 ${r1(pts[0][1])}`
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i - 1], [qx, qy] = pts[i]
      d += ` Q${r1((px + qx) / 2)} ${r1(Math.min(py, qy) - 18)} ${r1(qx)} ${r1(qy)}`
    }
    d += ' L1080 1350 Z'
    let g = `<path d='${d}' fill='${color}' opacity='${o2(op)}'/>`
    for (let i = 0; i < 50; i++) {
      const t = rnd()
      const seg = Math.min(n - 1, Math.floor(t * n)), lt = t * n - seg
      const px = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * lt
      const py = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * lt + 14 + rnd() * 120
      const len = 30 + rnd() * 66
      g += `<path d='M${r1(px)} ${r1(py)} q${r1(10 + rnd() * 16)} ${r1(len * 0.55)} ${r1(3 + rnd() * 12)} ${r1(len)}' stroke='${ink}' stroke-width='${r1(2.2 + rnd() * 2.4)}' fill='none' stroke-linecap='round' opacity='${o2(op * (0.35 + rnd() * 0.45))}'/>`
    }
    return g
  }
  s += inkRange(700, 300, '#8A8478', 0.42, 1111)
  s += `<path d='M0 668 Q300 634 580 660 Q840 684 1080 652 L1080 736 Q780 764 470 740 Q220 720 0 748 Z' fill='#EFE7DA' opacity='0.85'/>`
  s += inkRange(880, 340, '#4A463E', 0.72, 1112)
  s += `<path d='M0 852 Q320 820 620 846 Q870 866 1080 840 L1080 922 Q800 950 490 928 Q240 910 0 936 Z' fill='#EFE7DA' opacity='0.8'/>`
  // 近山（左右夹江）
  s += `<path d='M0 1350 L0 940 Q120 852 240 906 Q360 960 392 1080 Q410 1200 380 1350 Z' fill='${ink}' opacity='0.86'/>`
  s += `<path d='M1080 1350 L1080 920 Q960 838 838 898 Q716 958 690 1086 Q672 1210 706 1350 Z' fill='${ink}' opacity='0.86'/>`
  const rndCun = seeded(1121)
  for (let i = 0; i < 62; i++) {
    const left = i % 2 === 0
    const px = left ? 20 + rndCun() * 330 : 730 + rndCun() * 330
    const py = 950 + rndCun() * 330
    const len = 34 + rndCun() * 70
    s += `<path d='M${r1(px)} ${r1(py)} q${r1(12 + rndCun() * 18)} ${r1(len * 0.55)} ${r1(4 + rndCun() * 12)} ${r1(len)}' stroke='#EFE7DA' stroke-width='${r1(2 + rndCun() * 2.2)}' fill='none' stroke-linecap='round' opacity='${o2(0.14 + rndCun() * 0.26)}'/>`
  }
  // 江面（中轴留白水道）+ 波纹
  s += `<path d='M392 1080 Q470 1010 540 1064 Q612 1010 690 1086 Q706 1210 706 1350 L380 1350 Q410 1200 392 1080 Z' fill='#E7DFCE'/>`
  s += ripples(420, 1100, 240, 200, 30, '#8A8478', 1131, 0.5)
  // 渔舟（江心）
  const bx = 540, by = 1146
  s += `<path d='M${bx - 104} ${by} Q${bx} ${by + 40} ${bx + 112} ${by - 4} L${bx + 84} ${by - 26} L${bx - 80} ${by - 22} Z' fill='${ink}'/>`
  s += `<path d='M${bx - 52} ${by - 22} Q${bx - 6} ${by - 74} ${bx + 44} ${by - 24} Z' fill='#4A463E'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${bx - 40 + i * 20} ${by - 30 - Math.sin((i / 4) * Math.PI) * 30} l6 26' stroke='#EFE7DA' stroke-width='2.6' opacity='0.6'/>`
  s += `<circle cx='${bx + 76}' cy='${by - 62}' r='13' fill='${ink}'/><path d='M${bx + 52} ${by - 70} Q${bx + 76} ${by - 90} ${bx + 100} ${by - 70} Z' fill='${ink}'/>`
  s += `<path d='M${bx + 70} ${by - 48} L${bx + 64} ${by - 22} M${bx + 72} ${by - 40} L${bx + 128} ${by + 26}' stroke='${ink}' stroke-width='5' stroke-linecap='round'/>`
  s += ripples(bx - 150, by + 34, 320, 44, 14, '#8A8478', 1132, 0.65)
  // 前景松枝（左上探入，针簇放射）
  s += `<path d='M-10 470 Q160 430 300 486 Q400 526 470 512' stroke='#2E2A24' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M120 452 Q200 396 300 392' stroke='#2E2A24' stroke-width='10' fill='none' stroke-linecap='round'/>`
  const needleFan = (cx2: number, cy2: number, r: number, seed: number) => {
    const rnd = seeded(seed)
    let g = ''
    for (let i = 0; i < 21; i++) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 2.5
      const len = r * (0.7 + rnd() * 0.5)
      g += `<path d='M${r1(cx2)} ${r1(cy2)} L${r1(cx2 + Math.cos(a) * len)} ${r1(cy2 + Math.sin(a) * len + len * 0.2)}' stroke='${ink}' stroke-width='${r1(2.4 + rnd() * 1.8)}' fill='none' stroke-linecap='round' opacity='${o2(0.55 + rnd() * 0.45)}'/>`
    }
    return g
  }
  s += needleFan(300, 392, 96, 1141) + needleFan(196, 430, 82, 1142) + needleFan(392, 500, 88, 1143) + needleFan(96, 458, 74, 1144) + needleFan(472, 512, 66, 1145)
  // 远帆一点 + 芦苇岸
  s += `<path d='M742 986 L742 928 L776 986 Z' fill='${ink}' opacity='0.55'/><path d='M724 992 Q750 1004 782 990 L772 980 L734 982 Z' fill='${ink}' opacity='0.55'/>`
  for (let i = 0; i < 10; i++) s += grass(356 + i * 16, 1296, 84 + (i % 3) * 26, '#4A463E', 1150 + i, 6)
  for (let i = 0; i < 8; i++) s += grass(660 + i * 16, 1306, 76 + (i % 3) * 22, '#4A463E', 1160 + i, 6)
  return uri(1080, 1350, s)
}
