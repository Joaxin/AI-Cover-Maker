// src/core/templates/_fx/artI.ts
// I 组模板重做（video / music / film 共 15 张）的 SVG 插画主体。
// 每张一幅实物或实景：领奖台奖杯、直播间工位、爆炸贴纸里的惊讶脸、
// 双机对决、睡梦夜窗、棱镜分光、电容麦、音乐节舞台、深夜歌单唱片、
// 专辑封面画、雨夜剧照、影院银幕、雾中列车、片场、夜街景深。
// 颜色写死为各模板默认 preset 色板，其余 preset 同色族。
// # 在 data URI 中统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function rng(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 散点场：星点 / 尘埃 / 雪粒，按色分组合成 path */
function speck(x: number, y: number, w: number, h: number, n: number, seed: number, colors: string[], rMin: number, rMax: number, op: number): string {
  const f = rng(seed)
  const by = new Map<string, string>()
  for (let i = 0; i < n; i++) {
    const px = r1(x + f() * w), py = r1(y + f() * h), r = r1(rMin + f() * (rMax - rMin))
    const c = colors[Math.floor(f() * colors.length)]
    by.set(c, (by.get(c) ?? '') + `M${px - r} ${py}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`)
  }
  let s = ''
  for (const [c, d] of by) s += `<path d='${d}' fill='${c}' opacity='${op}'/>`
  return s
}

/** 五彩纸屑：小旋转矩形 */
function confetti(x: number, y: number, w: number, h: number, n: number, seed: number, colors: string[], op = 0.95): string {
  const f = rng(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const px = r1(x + f() * w), py = r1(y + f() * h), cw = r1(10 + f() * 16), ch = r1(4 + f() * 6), a = Math.round(f() * 360)
    s += `<rect x='${px}' y='${py}' width='${cw}' height='${ch}' rx='2' fill='${colors[i % colors.length]}' opacity='${op}' transform='rotate(${a} ${px} ${py})'/>`
  }
  return s
}

/** 斜雨丝 / 速度线 */
function streaks(x: number, y: number, w: number, h: number, n: number, seed: number, color: string, op: number, len: number, lean: number, width = 2.4): string {
  const f = rng(seed)
  let d = ''
  for (let i = 0; i < n; i++) {
    const px = x + f() * w, py = y + f() * h, l = len * (0.55 + f() * 0.9)
    d += `M${r1(px)} ${r1(py)}l${r1(lean * l)} ${r1(l)}`
  }
  return `<path d='${d}' stroke='${color}' stroke-width='${width}' fill='none' opacity='${op}' stroke-linecap='round'/>`
}

/** 人群剪影：多排头 + 肩，越靠前越大越暗 */
function crowd(x: number, y: number, w: number, rows: number, seed: number, colors: string[], headR = 30): string {
  const f = rng(seed)
  let s = ''
  for (let row = 0; row < rows; row++) {
    const scale = 0.72 + row * 0.34
    const ry = y + row * headR * 1.55
    const gap = headR * 2.35 * scale
    let d = ''
    for (let px = x + f() * gap * 0.5; px < x + w; px += gap * (0.82 + f() * 0.4)) {
      const r = headR * scale * (0.88 + f() * 0.24)
      const hy = ry + (f() - 0.5) * headR * 0.7
      d += `M${r1(px - r)} ${r1(hy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(r * 2)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-r * 2)} 0`
      d += `M${r1(px - r * 1.75)} ${r1(hy + r * 3.4)}q${r1(r * 0.25)} ${r1(-r * 2.3)} ${r1(r * 1.75)} ${r1(-r * 2.35)}q${r1(r * 1.5)} ${r1(r * 0.05)} ${r1(r * 1.75)} ${r1(r * 2.35)}Z`
    }
    s += `<path d='${d}' fill='${colors[Math.min(row, colors.length - 1)]}'/>`
  }
  return s
}

/** 举起的手臂：人群上方的小臂 + 手掌 */
function raisedHands(x: number, y: number, w: number, n: number, seed: number, color: string): string {
  const f = rng(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const px = x + f() * w, len = 90 + f() * 150, lean = (f() - 0.5) * 90
    const hx = px + lean, hy = y - len
    s += `<path d='M${r1(px)} ${y}Q${r1(px + lean * 0.4)} ${r1(y - len * 0.55)} ${r1(hx)} ${r1(hy)}' stroke='${color}' stroke-width='${r1(17 + f() * 9)}' fill='none' stroke-linecap='round'/>`
    s += `<circle cx='${r1(hx)}' cy='${r1(hy - 8)}' r='${r1(15 + f() * 6)}' fill='${color}'/>`
    if (f() < 0.4) s += `<rect x='${r1(hx - 13)}' y='${r1(hy - 62)}' width='26' height='46' rx='5' fill='${color}' transform='rotate(${Math.round((f() - 0.5) * 24)} ${r1(hx)} ${r1(hy - 40)})'/><rect x='${r1(hx - 9)}' y='${r1(hy - 57)}' width='18' height='34' rx='3' fill='#FFF3C4' opacity='0.9' transform='rotate(${Math.round((f() - 0.5) * 24)} ${r1(hx)} ${r1(hy - 40)})'/>`
  }
  return s
}

/** 楼群剪影 + 亮窗 */
function skyline(x: number, baseY: number, w: number, seed: number, body: string, lit: string[], maxH: number): string {
  const f = rng(seed)
  let s = '', px = x
  while (px < x + w) {
    const bw = 70 + f() * 130, bh = maxH * (0.35 + f() * 0.65)
    s += `<rect x='${r1(px)}' y='${r1(baseY - bh)}' width='${r1(bw)}' height='${r1(bh)}' fill='${body}'/>`
    if (f() < 0.5) s += `<rect x='${r1(px + bw * 0.32)}' y='${r1(baseY - bh - 26)}' width='${r1(bw * 0.36)}' height='26' fill='${body}'/>`
    if (f() < 0.35) s += `<path d='M${r1(px + bw / 2)} ${r1(baseY - bh)}v${r1(-40 - f() * 50)}' stroke='${body}' stroke-width='5'/>`
    const cols = Math.max(2, Math.floor(bw / 34)), rows = Math.max(3, Math.floor(bh / 46))
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (f() < 0.42) s += `<rect x='${r1(px + 12 + c * ((bw - 24) / cols))}' y='${r1(baseY - bh + 16 + r * ((bh - 30) / rows))}' width='13' height='18' fill='${lit[Math.floor(f() * lit.length)]}' opacity='${r1(0.55 + f() * 0.45)}'/>`
    }
    px += bw + 6 + f() * 26
  }
  return s
}

/** 半调网点，半径向右渐大 */
function halftone(x: number, y: number, cols: number, rows: number, gap: number, rMax: number, color: string, op: number): string {
  let d = ''
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const rad = Math.max(1.2, rMax * (c / cols) * (0.55 + 0.45 * Math.sin(r * 0.7 + c * 0.25)))
    const px = x + c * gap + (r % 2) * gap * 0.5, py = y + r * gap
    d += `M${r1(px - rad)} ${r1(py)}a${r1(rad)} ${r1(rad)} 0 1 0 ${r1(rad * 2)} 0a${r1(rad)} ${r1(rad)} 0 1 0 ${r1(-rad * 2)} 0`
  }
  return `<path d='${d}' fill='${color}' opacity='${op}'/>`
}

/** 爆炸贴纸外形 */
function burst(cx: number, cy: number, rOut: number, rIn: number, spikes: number, seed: number, fill: string): string {
  const f = rng(seed)
  let pts = ''
  for (let i = 0; i < spikes * 2; i++) {
    const a = (Math.PI * i) / spikes - Math.PI / 2
    const r = (i % 2 ? rIn : rOut) * (0.92 + f() * 0.16)
    pts += `${r1(cx + Math.cos(a) * r)},${r1(cy + Math.sin(a) * r)} `
  }
  return `<polygon points='${pts}' fill='${fill}'/>`
}

/** 五角星 path */
function star(cx: number, cy: number, r: number, fill: string, op = 1): string {
  let pts = ''
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 5
    const rr = i % 2 ? r * 0.46 : r
    pts += `${r1(cx + Math.cos(a) * rr)},${r1(cy + Math.sin(a) * rr)} `
  }
  return `<polygon points='${pts}' fill='${fill}' opacity='${op}'/>`
}

/** 黑胶沟槽同心环 */
function grooves(cx: number, cy: number, r0: number, r1v: number, n: number, color: string, op: number): string {
  let s = ''
  for (let i = 0; i < n; i++) {
    const r = r0 + ((r1v - r0) * i) / n
    s += `<circle cx='${cx}' cy='${cy}' r='${r1(r)}' fill='none' stroke='${color}' stroke-width='${i % 5 === 0 ? 2.6 : 1.3}' opacity='${op}'/>`
  }
  return s
}

/** 声波条 */
function waveBars(x: number, cy: number, w: number, n: number, seed: number, color: string, maxH: number, op = 0.9): string {
  const f = rng(seed)
  let s = ''
  const gap = w / n
  for (let i = 0; i < n; i++) {
    const h = maxH * (0.18 + 0.82 * Math.abs(Math.sin(i * 0.62 + f() * 0.8)) * (0.5 + f() * 0.6))
    s += `<rect x='${r1(x + i * gap)}' y='${r1(cy - h / 2)}' width='${r1(gap * 0.52)}' height='${r1(h)}' rx='${r1(gap * 0.26)}' fill='${color}' opacity='${op}'/>`
  }
  return s
}

/** 月桂枝：沿弧排小叶 */
function laurel(cx: number, cy: number, r: number, from: number, to: number, color: string): string {
  let s = ''
  const n = 11
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / (n - 1)
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r
    const deg = Math.round((a * 180) / Math.PI + 52)
    s += `<ellipse cx='${r1(px)}' cy='${r1(py)}' rx='34' ry='13' fill='${color}' transform='rotate(${deg} ${r1(px)} ${r1(py)})'/>`
  }
  return s
}

// ── 1. video-bili-top10：领奖台 + 金杯 + 纸屑雨，左留标题 ──────────
export function top10Art(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='0.6' y2='1'><stop offset='0' stop-color='#16233C'/><stop offset='0.55' stop-color='#101828'/><stop offset='1' stop-color='#0A0F1C'/></linearGradient><linearGradient id='gold' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#FFE9A8'/><stop offset='0.45' stop-color='#FBBF24'/><stop offset='1' stop-color='#B45309'/></linearGradient><linearGradient id='shade' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#070C16' stop-opacity='0.82'/><stop offset='0.5' stop-color='#070C16' stop-opacity='0.4'/><stop offset='1' stop-color='#070C16' stop-opacity='0'/></linearGradient><radialGradient id='halo' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#FBBF24' stop-opacity='0.5'/><stop offset='1' stop-color='#FBBF24' stop-opacity='0'/></radialGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += speck(0, 0, W, 760, 150, 41, ['#F8FAFC', '#FBBF24', '#93C5FD'], 1.2, 3.4, 0.75)
  // 追光束
  for (const [x0, x1] of [[1120, 1330], [1560, 1420], [1860, 1520]] as const) {
    s += `<polygon points='${x0},-20 ${x0 + 90},-20 ${x1 + 260},920 ${x1 - 260},920' fill='#FFE9A8' opacity='0.09'/>`
  }
  s += `<ellipse cx='1455' cy='430' rx='470' ry='420' fill='url(#halo)'/>`
  // 放射线背景
  let rays = ''
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * i) / 12
    rays += `M${r1(1455 + Math.cos(a) * 300)} ${r1(430 + Math.sin(a) * 300)}L${r1(1455 + Math.cos(a) * 560)} ${r1(430 + Math.sin(a) * 560)}`
  }
  s += `<path d='${rays}' stroke='#FBBF24' stroke-width='5' opacity='0.16' stroke-linecap='round'/>`
  s += laurel(1455, 455, 335, Math.PI * 0.62, Math.PI * 1.28, '#D97706')
  s += laurel(1455, 455, 335, -Math.PI * 0.28, Math.PI * 0.38, '#D97706')
  // 金杯
  s += `<path d='M1295 205h320v70c0 130-62 218-160 218s-160-88-160-218Z' fill='url(#gold)'/>`
  s += `<path d='M1295 235c-95-8-150 42-138 108 11 62 78 96 150 84l-6-58c-44 6-82-12-88-44-6-35 28-58 82-52Z' fill='url(#gold)'/>`
  s += `<path d='M1615 235c95-8 150 42 138 108-11 62-78 96-150 84l6-58c44 6 82-12 88-44 6-35-28-58-82-52Z' fill='url(#gold)'/>`
  s += `<rect x='1282' y='182' width='346' height='34' rx='14' fill='#FDE68A'/>`
  s += `<path d='M1330 250c6 105 34 180 78 222l-34 8c-52-48-82-128-88-222Z' fill='#FFF7D6' opacity='0.55'/>`
  s += star(1455, 345, 62, '#92400E', 0.9)
  s += star(1455, 345, 50, '#FFFBEB')
  s += `<path d='M1422 493h66l14 92h-94Z' fill='url(#gold)'/><rect x='1352' y='585' width='206' height='34' rx='10' fill='#92400E'/><rect x='1336' y='619' width='238' height='26' rx='10' fill='url(#gold)'/>`
  // 两侧奖牌
  for (const [cx, cy, col, rib] of [[1095, 520, '#E5E7EB', '#3B82F6'], [1820, 520, '#F59E0B', '#E63A2E']] as const) {
    s += `<polygon points='${cx - 34},${cy - 150} ${cx - 6},${cy - 150} ${cx + 8},${cy - 40} ${cx - 22},${cy - 40}' fill='${rib}'/><polygon points='${cx + 34},${cy - 150} ${cx + 6},${cy - 150} ${cx - 8},${cy - 40} ${cx + 22},${cy - 40}' fill='${rib}' opacity='0.72'/>`
    s += `<circle cx='${cx}' cy='${cy}' r='62' fill='${col}'/><circle cx='${cx}' cy='${cy}' r='48' fill='none' stroke='#00000033' stroke-width='5'/>`
    s += star(cx, cy, 30, '#00000038')
  }
  // 领奖台三级
  const steps: [number, number, number, string][] = [[1085, 800, 250, '#1E3A5F'], [1335, 712, 250, '#274B78'], [1585, 800, 250, '#1E3A5F']]
  for (const [x, y, w, c] of steps) {
    s += `<rect x='${x}' y='${y}' width='${w}' height='${950 - y}' fill='${c}'/><rect x='${x}' y='${y}' width='${w}' height='16' fill='#FBBF24'/>`
    s += `<path d='M${x} ${y + 16}h${w}l-26 34H${x + 26}Z' fill='#000000' opacity='0.22'/>`
  }
  s += `<text x='1210' y='905' font-family='Arial Black,Arial' font-size='92' font-weight='900' fill='#94A3B8' text-anchor='middle'>2</text>`
  s += `<text x='1460' y='845' font-family='Arial Black,Arial' font-size='110' font-weight='900' fill='#FBBF24' text-anchor='middle'>1</text>`
  s += `<text x='1710' y='905' font-family='Arial Black,Arial' font-size='92' font-weight='900' fill='#D97706' text-anchor='middle'>3</text>`
  s += confetti(880, 30, 1020, 780, 130, 97, ['#FBBF24', '#F8FAFC', '#38BDF8', '#F472B6', '#8AC926'])
  s += crowd(-40, 952, 2000, 2, 7, ['#0D1626', '#060B14'], 34)
  s += `<rect width='${W}' height='${H}' fill='url(#shade)'/>`
  return uri(W, H, s)
}

// ── 2. video-bili-steps：直播间工位实景（钩子封面，不做教学卡）─────
export function stepsArt(): string {
  const W = 1920, H = 1080
  const f = rng(23)
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='0.7' y2='1'><stop offset='0' stop-color='#0F6B4A'/><stop offset='0.6' stop-color='#0E5C3F'/><stop offset='1' stop-color='#083B29'/></linearGradient><linearGradient id='scr' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1D3B2E'/><stop offset='1' stop-color='#0E241B'/></linearGradient><linearGradient id='shade' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#052A1C' stop-opacity='0.8'/><stop offset='0.52' stop-color='#052A1C' stop-opacity='0.38'/><stop offset='1' stop-color='#052A1C' stop-opacity='0'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  // 黑板粉笔痕
  let chalk = ''
  for (let i = 0; i < 90; i++) {
    const px = f() * W, py = f() * 820, l = 40 + f() * 190
    chalk += `M${r1(px)} ${r1(py)}q${r1(l * 0.5)} ${r1((f() - 0.5) * 26)} ${r1(l)} ${r1((f() - 0.5) * 14)}`
  }
  s += `<path d='${chalk}' stroke='#FFFFFF' stroke-width='7' fill='none' opacity='0.05' stroke-linecap='round'/>`
  // 墙上便签与海报（右上）
  const notes: [number, number, string, number][] = [[1180, 96, '#FDE68A', -5], [1330, 82, '#FBCFE8', 4], [1478, 104, '#BAE6FD', -3], [1626, 88, '#BBF7D0', 6]]
  for (const [x, y, c, a] of notes) {
    s += `<g transform='rotate(${a} ${x + 62} ${y + 62})'><rect x='${x}' y='${y}' width='124' height='124' fill='${c}'/><rect x='${x + 16}' y='${y + 26}' width='92' height='10' rx='5' fill='#00000030'/><rect x='${x + 16}' y='${y + 52}' width='70' height='10' rx='5' fill='#00000026'/><rect x='${x + 16}' y='${y + 78}' width='84' height='10' rx='5' fill='#0000001F'/></g>`
  }
  s += `<rect x='1770' y='80' width='104' height='150' fill='#F2FAF5' transform='rotate(3 1822 155)'/><circle cx='1822' cy='140' r='30' fill='#E63A2E'/><rect x='1792' y='190' width='60' height='9' rx='4' fill='#0E5C3F'/>`
  // 环形灯（左于显示器）
  s += `<circle cx='1085' cy='430' r='168' fill='none' stroke='#10231B' stroke-width='34'/>`
  s += `<circle cx='1085' cy='430' r='168' fill='none' stroke='#FFF3C4' stroke-width='17'/>`
  s += `<circle cx='1085' cy='430' r='196' fill='none' stroke='#FFF3C4' stroke-width='44' opacity='0.14'/>`
  s += `<rect x='1062' y='596' width='46' height='190' fill='#10231B'/><path d='M1085 786l-96 150M1085 786l96 150M1085 786v150' stroke='#10231B' stroke-width='20' stroke-linecap='round'/>`
  // 显示器：直播预览画面
  s += `<rect x='1248' y='268' width='600' height='392' rx='20' fill='#0B1F16'/><rect x='1272' y='292' width='552' height='344' rx='10' fill='url(#scr)'/>`
  s += `<rect x='1272' y='292' width='552' height='344' rx='10' fill='#8AC926' opacity='0.1'/>`
  // 预览里的人：头肩剪影 + 耳机
  s += `<circle cx='1470' cy='452' r='74' fill='#F2C49B'/><path d='M1396 452a74 74 0 0 1 148 0l-8-58a84 84 0 0 0-132 0Z' fill='#2A211C'/><path d='M1338 636q14-104 132-104t132 104Z' fill='#E8B04B'/>`
  s += `<path d='M1392 438a84 84 0 0 1 156 0' fill='none' stroke='#10231B' stroke-width='17'/><rect x='1376' y='428' width='34' height='62' rx='15' fill='#10231B'/><rect x='1530' y='428' width='34' height='62' rx='15' fill='#10231B'/>`
  s += `<circle cx='1442' cy='458' r='7' fill='#2A211C'/><circle cx='1498' cy='458' r='7' fill='#2A211C'/><path d='M1446 496q24 16 48 0' stroke='#2A211C' stroke-width='7' fill='none' stroke-linecap='round'/>`
  // 预览 UI：LIVE 徽、弹幕条、音量柱
  s += `<rect x='1300' y='318' width='118' height='42' rx='21' fill='#E63A2E'/><circle cx='1330' cy='339' r='9' fill='#FFFFFF'/><text x='1348' y='352' font-family='Arial' font-size='26' font-weight='900' fill='#FFFFFF'>LIVE</text>`
  for (let i = 0; i < 4; i++) {
    const y = 392 + i * 56, w = 150 + ((i * 67) % 90)
    s += `<rect x='${1796 - w}' y='${y}' width='${w}' height='38' rx='19' fill='#FFFFFF' opacity='${0.24 - i * 0.04}'/><rect x='${1812 - w}' y='${y + 13}' width='${w - 44}' height='11' rx='5' fill='#F2FAF5' opacity='0.85'/>`
  }
  s += waveBars(1304, 596, 210, 14, 55, '#8AC926', 62)
  s += `<rect x='1518' y='660' width='60' height='96' fill='#0B1F16'/><rect x='1408' y='752' width='280' height='22' rx='11' fill='#0B1F16'/>`
  // 麦克风悬臂
  s += `<path d='M1878 300L1736 516L1652 622' stroke='#10231B' stroke-width='24' fill='none' stroke-linecap='round' stroke-linejoin='round'/><circle cx='1736' cy='516' r='24' fill='#1D3B2E'/>`
  s += `<g transform='rotate(38 1636 652)'><rect x='1602' y='586' width='68' height='132' rx='34' fill='#1D3B2E'/><path d='M1616 614h40M1616 638h40M1616 662h40' stroke='#8AC926' stroke-width='6' stroke-linecap='round'/></g>`
  // 桌面与物件
  s += `<rect x='980' y='800' width='940' height='280' fill='#07281B'/><rect x='980' y='800' width='940' height='18' fill='#14532D'/>`
  s += `<rect x='1252' y='846' width='470' height='64' rx='14' fill='#0B1F16'/>`
  for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) s += `<rect x='${1270 + c * 32}' y='${858 + r * 17}' width='24' height='11' rx='3' fill='#8AC926' opacity='${0.24 + ((r * 14 + c) % 5) * 0.11}'/>`
  s += `<ellipse cx='1810' cy='880' rx='86' ry='30' fill='#0B1F16'/><path d='M1762 816h96l-12 66h-72Z' fill='#F2FAF5'/><path d='M1858 832q44 8 30 42q-10 24-42 20' fill='none' stroke='#F2FAF5' stroke-width='13'/><path d='M1788 790q12-26 0-48M1828 790q12-26 0-48' stroke='#FFFFFF' stroke-width='8' fill='none' opacity='0.55' stroke-linecap='round'/>`
  // 线缆
  s += `<path d='M1100 936c120 60 260-30 380 26s240 30 330-16' stroke='#000000' stroke-width='10' fill='none' opacity='0.4' stroke-linecap='round'/>`
  s += `<path d='M1040 986c160 44 300-36 450 10' stroke='#8AC926' stroke-width='6' fill='none' opacity='0.5' stroke-linecap='round'/>`
  s += speck(940, 60, 940, 700, 60, 31, ['#FFFFFF', '#8AC926'], 1.4, 3.2, 0.5)
  s += `<rect width='${W}' height='${H}' fill='url(#shade)'/>`
  return uri(W, H, s)
}

// ── 3. video-bili-blast：红爆炸贴纸内真惊讶脸肖像卡，左大字 ────────
export function blastArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#FFE14D'/><stop offset='1' stop-color='#FFC400'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += halftone(-30, -20, 34, 19, 62, 15, '#E63A2E', 0.16)
  s += streaks(60, 40, 760, 980, 34, 13, '#171512', 0.13, 120, -0.55, 7)
  // 爆炸贴纸（白描边垫底 + 红面）
  s += burst(1430, 545, 512, 392, 13, 5, '#FFFFFF')
  s += burst(1430, 545, 478, 362, 13, 5, '#E63A2E')
  s += burst(1430, 545, 430, 330, 13, 9, '#C6281C')
  // 肖像卡（换图坑位默认有画）：惊讶脸
  s += `<g transform='rotate(-4 1400 540)'>`
  s += `<rect x='1176' y='252' width='448' height='576' rx='36' fill='#FFF6E8'/>`
  s += `<rect x='1176' y='252' width='448' height='576' rx='36' fill='none' stroke='#171512' stroke-width='10'/>`
  s += `<path d='M1176 288a36 36 0 0 1 36-36h376a36 36 0 0 1 36 36v150H1176Z' fill='#7ED6E8'/>`
  s += speck(1200, 272, 400, 140, 26, 71, ['#FFFFFF'], 2, 4.5, 0.8)
  // 脖子与衣服
  s += `<rect x='1352' y='640' width='96' height='96' fill='#F0B98A'/><path d='M1228 828q26-128 172-128t172 128Z' fill='#2E7DE0'/><path d='M1352 712l48 44 48-44-16-20h-64Z' fill='#FFF6E8'/>`
  // 脸
  s += `<ellipse cx='1400' cy='512' rx='152' ry='168' fill='#FFD9B0'/>`
  s += `<path d='M1248 496q-14-196 152-206 166 10 152 206-6-96-58-138-30 34-94 34t-94-34q-52 42-58 138Z' fill='#33241C'/>`
  s += `<ellipse cx='1252' cy='530' rx='26' ry='38' fill='#FFD9B0'/><ellipse cx='1548' cy='530' rx='26' ry='38' fill='#FFD9B0'/>`
  // 瞪眼、张嘴、挑眉、腮红
  s += `<path d='M1292 452q40-30 84-12M1424 440q44-18 84 12' stroke='#33241C' stroke-width='15' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='1336' cy='510' rx='37' ry='44' fill='#FFFFFF'/><ellipse cx='1464' cy='510' rx='37' ry='44' fill='#FFFFFF'/>`
  s += `<circle cx='1344' cy='516' r='16' fill='#241A14'/><circle cx='1472' cy='516' r='16' fill='#241A14'/><circle cx='1350' cy='509' r='5.5' fill='#FFFFFF'/><circle cx='1478' cy='509' r='5.5' fill='#FFFFFF'/>`
  s += `<ellipse cx='1400' cy='636' rx='46' ry='58' fill='#7C2D22'/><ellipse cx='1400' cy='668' rx='30' ry='22' fill='#E0655A'/><path d='M1362 592h76v18q-38 12-76 0Z' fill='#FFFFFF'/>`
  s += `<ellipse cx='1288' cy='600' rx='40' ry='22' fill='#FF9D8A' opacity='0.75'/><ellipse cx='1512' cy='600' rx='40' ry='22' fill='#FF9D8A' opacity='0.75'/>`
  // 双手捂脸
  s += `<ellipse cx='1258' cy='640' rx='42' ry='74' fill='#FFD9B0' transform='rotate(16 1258 640)'/><ellipse cx='1542' cy='640' rx='42' ry='74' fill='#FFD9B0' transform='rotate(-16 1542 640)'/>`
  s += `<path d='M1236 586v74M1262 580v82M1564 586v74M1538 580v82' stroke='#E8AC7C' stroke-width='7' stroke-linecap='round'/>`
  s += `</g>`
  // 汗滴与惊叹物件
  for (const [x, y, sc] of [[1120, 300, 1], [1690, 262, 1.25], [1736, 420, 0.85], [1084, 470, 0.8]] as const) {
    s += `<path d='M${x} ${y}q${26 * sc} ${44 * sc} 0 ${66 * sc}q${-26 * sc} ${-22 * sc} 0 ${-66 * sc}Z' fill='#38BDF8' stroke='#171512' stroke-width='6'/>`
  }
  s += star(1052, 180, 46, '#171512')
  s += star(1812, 760, 54, '#FFFFFF')
  s += star(1760, 140, 34, '#171512')
  // 爆米花桶（右下前景）
  s += `<g transform='rotate(8 1720 960)'><path d='M1628 880h184l-22 168h-140Z' fill='#FFFFFF'/><path d='M1662 880h34l8 168h-36Z' fill='#E63A2E'/><path d='M1744 880h34l-14 168h-36Z' fill='#E63A2E'/>`
  const f = rng(83)
  for (let i = 0; i < 16; i++) {
    const px = 1640 + f() * 165, py = 838 + f() * 52, r = 20 + f() * 15
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(r)}' fill='#FFF3C4' stroke='#E8B04B' stroke-width='4'/>`
  }
  s += `</g>`
  s += confetti(80, 60, 820, 940, 46, 19, ['#E63A2E', '#171512', '#FFFFFF', '#2E7DE0'], 0.85)
  return uri(W, H, s)
}

// ── 4. video-bili-review：双手机实物对决 + 闪电裂缝 ────────────────
function phone(x: number, y: number, w: number, h: number, rot: number, body: string, screen: string, glow: string, flip: boolean): string {
  const cx = x + w / 2, cy = y + h / 2
  let s = `<g transform='rotate(${rot} ${cx} ${cy})'>`
  s += `<rect x='${x - 14}' y='${y + 22}' width='${w + 28}' height='${h}' rx='58' fill='#000000' opacity='0.45'/>`
  s += `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='52' fill='${body}'/>`
  s += `<rect x='${x + 16}' y='${y + 16}' width='${w - 32}' height='${h - 32}' rx='40' fill='${screen}'/>`
  // 屏幕内容：取景画面（山峦日落 / 城市夜景）
  if (!flip) {
    s += `<circle cx='${x + w * 0.68}' cy='${y + h * 0.3}' r='${w * 0.17}' fill='#FDE68A'/>`
    s += `<path d='M${x + 16} ${y + h * 0.52}L${x + w * 0.4} ${y + h * 0.3}L${x + w * 0.62} ${y + h * 0.46}L${x + w * 0.8} ${y + h * 0.34}L${x + w - 16} ${y + h * 0.5}V${y + h - 16}H${x + 16}Z' fill='#0B2B4A' opacity='0.85'/>`
    s += `<path d='M${x + 16} ${y + h * 0.62}L${x + w * 0.34} ${y + h * 0.46}L${x + w * 0.58} ${y + h * 0.6}L${x + w * 0.82} ${y + h * 0.48}L${x + w - 16} ${y + h * 0.6}V${y + h - 16}H${x + 16}Z' fill='#071A30'/>`
  } else {
    s += skyline(x + 24, y + h - 18, w - 48, 61, '#2A1206', ['#FDE68A', '#FFEDD5', '#FDBA74'], h * 0.52)
    s += `<circle cx='${x + w * 0.3}' cy='${y + h * 0.24}' r='${w * 0.11}' fill='#FFEDD5'/>`
  }
  s += speck(x + 30, y + 40, w - 60, h * 0.4, 40, flip ? 67 : 59, ['#FFFFFF'], 1.2, 2.6, 0.8)
  // 相机模组与镜头
  const mx = flip ? x + w - 148 : x + 34
  s += `<rect x='${mx}' y='${y + 36}' width='114' height='114' rx='30' fill='#000000' opacity='0.34'/>`
  for (const [lx, ly] of [[mx + 34, y + 70], [mx + 80, y + 70], [mx + 34, y + 116]] as const) {
    s += `<circle cx='${lx}' cy='${ly}' r='21' fill='#0A0A12'/><circle cx='${lx}' cy='${ly}' r='12' fill='${glow}'/><circle cx='${lx - 4}' cy='${ly - 4}' r='4' fill='#FFFFFF'/>`
  }
  s += `<circle cx='${mx + 80}' cy='${y + 116}' r='9' fill='#FDE68A'/>`
  // 侧键、听筒、底部 UI 条
  s += `<rect x='${flip ? x - 6 : x + w - 2}' y='${y + 190}' width='8' height='96' rx='4' fill='${body}'/>`
  s += `<rect x='${cx - 52}' y='${y + 34}' width='104' height='13' rx='6.5' fill='#000000' opacity='0.55'/>`
  s += `<rect x='${x + 44}' y='${y + h - 108}' width='${w - 88}' height='54' rx='27' fill='#FFFFFF' opacity='0.16'/>`
  s += waveBars(x + 66, y + h - 81, w - 132, 16, flip ? 73 : 71, glow, 36, 0.95)
  // 屏幕斜面反光
  s += `<polygon points='${x + 40},${y + h - 16} ${x + w * 0.52},${y + 16} ${x + w * 0.78},${y + 16} ${x + w * 0.3},${y + h - 16}' fill='#FFFFFF' opacity='0.09'/>`
  s += `</g>`
  return s
}
export function reviewArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#0E1E3A'/><stop offset='0.5' stop-color='#12141A'/><stop offset='1' stop-color='#331A08'/></linearGradient><radialGradient id='gl' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#3B82F6' stop-opacity='0.55'/><stop offset='1' stop-color='#3B82F6' stop-opacity='0'/></radialGradient><radialGradient id='gr' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#F97316' stop-opacity='0.55'/><stop offset='1' stop-color='#F97316' stop-opacity='0'/></radialGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += `<ellipse cx='430' cy='480' rx='520' ry='500' fill='url(#gl)'/><ellipse cx='1490' cy='480' rx='520' ry='500' fill='url(#gr)'/>`
  s += speck(0, 0, W, 700, 110, 37, ['#F5F7FA', '#93C5FD', '#FDBA74'], 1.2, 3, 0.7)
  // 竞技场地面透视格
  let floor = ''
  for (let i = 0; i <= 12; i++) floor += `M${i * 160} 1080L${760 + i * 34} 830`
  for (let i = 0; i < 5; i++) { const y = 848 + i * i * 13 + i * 22; floor += `M0 ${y}H1920` }
  s += `<path d='${floor}' stroke='#F5F7FA' stroke-width='2.5' opacity='0.14'/>`
  s += `<ellipse cx='430' cy='872' rx='330' ry='44' fill='#3B82F6' opacity='0.35'/><ellipse cx='1490' cy='872' rx='330' ry='44' fill='#F97316' opacity='0.35'/>`
  // 速度线向中心汇聚
  s += streaks(30, 120, 560, 620, 30, 43, '#93C5FD', 0.5, 90, 0.9, 5)
  s += streaks(1330, 120, 560, 620, 30, 47, '#FDBA74', 0.5, 90, -0.9, 5)
  s += phone(238, 168, 384, 696, -7, '#1D4ED8', '#123B73', '#7DD3FC', false)
  s += phone(1298, 168, 384, 696, 7, '#C2410C', '#5C2408', '#FDBA74', true)
  // 中央闪电裂缝
  s += `<polygon points='986,120 896,470 962,470 884,820 1062,430 986,430 1054,120' fill='#FDE047'/>`
  s += `<polygon points='986,120 896,470 962,470 884,820 1062,430 986,430 1054,120' fill='none' stroke='#FFFFFF' stroke-width='7' stroke-linejoin='round' opacity='0.85'/>`
  // 火花
  const f = rng(53)
  let sparks = ''
  for (let i = 0; i < 70; i++) {
    const a = f() * Math.PI * 2, d = 90 + f() * 330
    const px = 960 + Math.cos(a) * d, py = 470 + Math.sin(a) * d * 0.92
    sparks += `M${r1(px)} ${r1(py)}l${r1(Math.cos(a) * (16 + f() * 30))} ${r1(Math.sin(a) * (16 + f() * 30))}`
  }
  s += `<path d='${sparks}' stroke='#FDE047' stroke-width='5' stroke-linecap='round' opacity='0.9'/>`
  s += `<circle cx='960' cy='470' r='150' fill='#FDE047' opacity='0.16'/>`
  return uri(W, H, s)
}

// ── 5. video-bili-explained：夜窗、弯月、床上睡影与脑电波 ──────────
export function explainedArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='0.7' y2='1'><stop offset='0' stop-color='#12263F'/><stop offset='0.6' stop-color='#0E1B2E'/><stop offset='1' stop-color='#081120'/></linearGradient><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1B3A5F'/><stop offset='1' stop-color='#0C1E36'/></linearGradient><linearGradient id='shade' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#060F1D' stop-opacity='0.85'/><stop offset='0.52' stop-color='#060F1D' stop-opacity='0.42'/><stop offset='1' stop-color='#060F1D' stop-opacity='0'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += speck(0, 0, W, 900, 170, 101, ['#F2F6FC', '#4CC9F0', '#FFB703'], 1.2, 3.4, 0.8)
  // 拱形夜窗（右）
  s += `<path d='M1140 830V360a340 340 0 0 1 680 0v470Z' fill='#071426'/>`
  s += `<path d='M1176 830V368a304 304 0 0 1 608 0v462Z' fill='url(#sky)'/>`
  s += speck(1200, 110, 560, 560, 90, 103, ['#FFFFFF', '#BAE6FD'], 1.4, 3.6, 0.9)
  // 弯月与光晕
  s += `<circle cx='1588' cy='300' r='168' fill='#FFB703' opacity='0.16'/>`
  s += `<path d='M1648 176a138 138 0 1 0 74 238 112 112 0 1 1-74-238Z' fill='#FFE9A8'/>`
  s += `<circle cx='1568' cy='300' r='17' fill='#F5D67B'/><circle cx='1596' cy='368' r='12' fill='#F5D67B'/><circle cx='1540' cy='382' r='9' fill='#F5D67B'/>`
  // 窗外远山与松林
  s += `<path d='M1176 640L1360 500l150 104 150-128 124 96v258h-608Z' fill='#10283F'/>`
  const f = rng(107)
  for (let i = 0; i < 26; i++) {
    const px = 1200 + f() * 560, py = 660 + f() * 150, h = 54 + f() * 76
    s += `<path d='M${r1(px)} ${r1(py - h)}l${r1(h * 0.3)} ${r1(h * 0.55)}h${r1(-h * 0.16)}l${r1(h * 0.24)} ${r1(h * 0.45)}h${r1(-h * 0.76)}l${r1(h * 0.24)} ${r1(-h * 0.45)}h${r1(-h * 0.16)}Z' fill='#081A2C'/>`
  }
  // 窗框十字与窗帘
  s += `<path d='M1480 66v764M1176 500h608' stroke='#071426' stroke-width='22'/>`
  s += `<path d='M1140 830V360a340 340 0 0 1 120-262c-38 220-34 470 6 732Z' fill='#123B5C'/><path d='M1820 830V360a340 340 0 0 0-120-262c38 220 34 470-6 732Z' fill='#123B5C'/>`
  let fold = ''
  for (let i = 0; i < 7; i++) { fold += `M${1170 + i * 15} 180q-14 320 8 640`; fold += `M${1790 - i * 15} 180q14 320-8 640` }
  s += `<path d='${fold}' stroke='#0B2A44' stroke-width='8' fill='none' opacity='0.8'/>`
  // 床与睡影（右下前景）
  s += `<rect x='1010' y='876' width='910' height='204' fill='#050D18'/>`
  s += `<path d='M1040 920q120-66 300-40 260 38 580 6v194H1040Z' fill='#173A5E'/>`
  s += `<path d='M1040 920q120-66 300-40 260 38 580 6l-6 44q-310 30-574-8-170-24-300 40Z' fill='#2A5A8C'/>`
  let quilt = ''
  for (let i = 0; i < 9; i++) quilt += `M${1120 + i * 92} 906q30 80 6 174`
  s += `<path d='${quilt}' stroke='#0E2A46' stroke-width='7' fill='none' opacity='0.75'/>`
  // 枕头与头
  s += `<rect x='1064' y='788' width='360' height='132' rx='62' fill='#EAF2FB' transform='rotate(-5 1244 854)'/>`
  s += `<circle cx='1276' cy='828' r='76' fill='#F2C49B'/><path d='M1200 820a76 76 0 0 1 144-34q-64-20-102 10-32 24-42 24Z' fill='#2A211C'/>`
  s += `<path d='M1288 838q20 12 42 2' stroke='#2A211C' stroke-width='6' fill='none' stroke-linecap='round'/><circle cx='1320' cy='872' r='16' fill='#FF9D8A' opacity='0.7'/>`
  // 梦境泡泡：小月亮、星球、鲸鱼剪影
  for (const [cx, cy, r] of [[1436, 700, 30], [1520, 616, 46], [1646, 512, 74]] as const) {
    s += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='#BAE6FD' opacity='0.14'/><circle cx='${cx}' cy='${cy}' r='${r}' fill='none' stroke='#4CC9F0' stroke-width='3.5' opacity='0.65'/>`
  }
  s += `<path d='M1672 472a44 44 0 1 0 24 76 36 36 0 1 1-24-76Z' fill='#FFE9A8'/>`
  s += star(1608, 492, 15, '#FFFFFF')
  s += `<path d='M1492 616q28-22 56 0-14 20-28 20t-28-20Z' fill='#4CC9F0'/><path d='M1544 610l22-16-2 30Z' fill='#4CC9F0'/>`
  // 脑电波横贯中景
  let eeg = 'M60 800'
  const g = rng(109)
  for (let x = 60; x < 1060; x += 42) {
    const amp = 16 + Math.abs(Math.sin(x * 0.011)) * 74 * (0.5 + g() * 0.7)
    eeg += `L${x + 14} ${r1(800 - amp)}L${x + 28} ${r1(800 + amp * 0.72)}L${x + 42} 800`
  }
  s += `<path d='${eeg}' stroke='#4CC9F0' stroke-width='7' fill='none' opacity='0.28' stroke-linejoin='round'/>`
  s += `<path d='${eeg}' stroke='#7DD3FC' stroke-width='3' fill='none' opacity='0.9' stroke-linejoin='round'/>`
  // 床头闹钟
  s += `<rect x='922' y='902' width='130' height='178' fill='#071426'/>`
  s += `<circle cx='987' cy='872' r='58' fill='#F2F6FC'/><circle cx='987' cy='872' r='48' fill='none' stroke='#0E1B2E' stroke-width='5'/>`
  s += `<path d='M987 872V838M987 872l26 14' stroke='#0E1B2E' stroke-width='8' stroke-linecap='round'/>`
  s += `<path d='M944 826l-30-34M1030 826l30-34' stroke='#FFB703' stroke-width='13' stroke-linecap='round'/><circle cx='908' cy='786' r='17' fill='#FFB703'/><circle cx='1066' cy='786' r='17' fill='#FFB703'/>`
  s += `<rect width='${W}' height='${H}' fill='url(#shade)'/>`
  return uri(W, H, s)
}

// ── 6. hy-chroma-mesh：三棱镜分光 + 色卡扇 + 颜料管 ────────────────
export function chromaArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#F7F4FF'/><stop offset='0.6' stop-color='#F5F3FF'/><stop offset='1' stop-color='#EDE7FB'/></linearGradient><linearGradient id='glass' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#FFFFFF' stop-opacity='0.92'/><stop offset='0.5' stop-color='#C4B5FD' stop-opacity='0.4'/><stop offset='1' stop-color='#86EFAC' stop-opacity='0.55'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  // 画室墙面细格
  let grid = ''
  for (let x = 120; x < W; x += 120) grid += `M${x} 0V1080`
  for (let y = 120; y < H; y += 120) grid += `M0 ${y}H1920`
  s += `<path d='${grid}' stroke='#16161D' stroke-width='1.6' opacity='0.055'/>`
  // 入射白光束（左上斜入棱镜）
  s += `<polygon points='700,-40 800,-40 1236,470 1136,520' fill='#FFFFFF' opacity='0.85'/>`
  s += `<polygon points='724,-40 772,-40 1196,486 1152,512' fill='#FFF3C4' opacity='0.9'/>`
  s += `<circle cx='752' cy='26' r='86' fill='#FDBA74' opacity='0.35'/><circle cx='752' cy='26' r='44' fill='#FFF3C4'/>`
  // 光谱扇（棱镜向右下展开七带）
  const bands = ['#F87171', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#818CF8', '#C084FC']
  for (let i = 0; i < bands.length; i++) {
    const y0 = 492 + i * 30, y1 = 300 + i * 104
    s += `<polygon points='1306,${y0} 1920,${y1} 1920,${y1 + 104} 1306,${y0 + 30}' fill='${bands[i]}' opacity='0.78'/>`
  }
  s += speck(1330, 320, 560, 640, 80, 113, ['#FFFFFF'], 1.6, 4, 0.75)
  // 三棱镜本体
  s += `<polygon points='1180,240 1436,700 924,700' fill='url(#glass)' stroke='#16161D' stroke-width='7' stroke-linejoin='round'/>`
  s += `<polygon points='1180,240 1436,700 1180,700' fill='#C4B5FD' opacity='0.34'/>`
  s += `<polygon points='1180,240 1064,700 924,700' fill='#86EFAC' opacity='0.3'/>`
  s += `<path d='M1180 240L1180 700M1180 240L1064 700' stroke='#16161D' stroke-width='3.5' opacity='0.4'/>`
  s += `<path d='M1124 330L1018 636' stroke='#FFFFFF' stroke-width='15' stroke-linecap='round' opacity='0.85'/>`
  s += star(1180, 222, 30, '#F59E0B')
  s += star(1468, 668, 22, '#6366F1')
  // 木桌
  s += `<rect x='820' y='700' width='1100' height='26' fill='#8A5A34'/><rect x='820' y='726' width='1100' height='354' fill='#6E4525'/>`
  let wood = ''
  for (let i = 0; i < 12; i++) wood += `M820 ${756 + i * 28}q420 ${i % 2 ? 16 : -16} 1100 0`
  s += `<path d='${wood}' stroke='#59371D' stroke-width='5' fill='none' opacity='0.65'/>`
  s += `<ellipse cx='1180' cy='712' rx='300' ry='20' fill='#000000' opacity='0.2'/>`
  // 色卡扇（桌上右）
  const swatches = ['#86EFAC', '#C4B5FD', '#FDBA74', '#F9A8D4', '#93C5FD', '#FDE68A']
  for (let i = 0; i < swatches.length; i++) {
    const a = -52 + i * 21
    s += `<g transform='rotate(${a} 1620 1010)'><rect x='1552' y='740' width='136' height='272' rx='14' fill='#FFFFFF' stroke='#16161D' stroke-width='4'/><rect x='1568' y='756' width='104' height='176' rx='8' fill='${swatches[i]}'/><rect x='1568' y='950' width='72' height='11' rx='5' fill='#16161D' opacity='0.4'/><rect x='1568' y='972' width='50' height='11' rx='5' fill='#16161D' opacity='0.24'/></g>`
  }
  s += `<circle cx='1620' cy='1010' r='22' fill='#16161D'/><circle cx='1620' cy='1010' r='9' fill='#F5F3FF'/>`
  // 颜料管（桌上左横躺）
  const tubes: [number, number, string, number][] = [[880, 820, '#6366F1', -9], [896, 916, '#EC4899', 5], [1050, 864, '#22C55E', -16]]
  for (const [x, y, c, a] of tubes) {
    s += `<g transform='rotate(${a} ${x + 110} ${y + 34})'><path d='M${x} ${y}h196l26 34-26 34H${x}Z' fill='#FFFFFF' stroke='#16161D' stroke-width='4'/><rect x='${x + 18}' y='${y + 10}' width='120' height='48' rx='8' fill='${c}'/><rect x='${x - 34}' y='${y + 14}' width='36' height='40' rx='7' fill='#16161D'/><path d='M${x + 196} ${y + 8}v52M${x + 208} ${y + 16}v36' stroke='#16161D' stroke-width='4' opacity='0.35'/></g>`
  }
  // 挤出的颜料滴与笔刷
  for (const [x, y, c] of [[852, 884, '#6366F1'], [872, 976, '#EC4899'], [1018, 932, '#22C55E']] as const) {
    s += `<path d='M${x} ${y}q26 8 40 26-22 14-48 2-8-16 8-28Z' fill='${c}'/>`
  }
  s += `<g transform='rotate(24 1300 900)'><rect x='1288' y='760' width='24' height='190' rx='11' fill='#B45309'/><rect x='1284' y='944' width='32' height='40' fill='#9CA3AF'/><path d='M1284 984h32l-6 66q-10 16-20 0Z' fill='#6366F1'/></g>`
  // 漂浮颜料泡
  s += speck(80, 620, 760, 400, 60, 127, ['#86EFAC', '#C4B5FD', '#FDBA74', '#F9A8D4'], 3, 9, 0.55)
  return uri(W, H, s)
}

// ── 7. hy-music-pod-intro：电容麦 + 防喷罩 + 悬臂 + 耳机（1:1）─────
export function podIntroArt(): string {
  const W = 1080, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='0.6' y2='1'><stop offset='0' stop-color='#2A1D26'/><stop offset='0.6' stop-color='#1A1420'/><stop offset='1' stop-color='#100B14'/></linearGradient><radialGradient id='lamp' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#E8B04B' stop-opacity='0.5'/><stop offset='1' stop-color='#E8B04B' stop-opacity='0'/></radialGradient><linearGradient id='mic' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#4A3A44'/><stop offset='0.38' stop-color='#8A7280'/><stop offset='0.62' stop-color='#5C4854'/><stop offset='1' stop-color='#2E222B'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += `<ellipse cx='850' cy='210' rx='430' ry='360' fill='url(#lamp)'/>`
  s += speck(0, 0, W, 800, 70, 131, ['#E8B04B', '#F6EFE3'], 1.4, 3.6, 0.55)
  // 背景唱片架（右上）
  s += `<rect x='700' y='96' width='330' height='16' fill='#3A2A30'/>`
  const sleeves = ['#D96C4F', '#E8B04B', '#7A9B76', '#5B7FA6', '#A65B7E', '#E6DCC8']
  for (let i = 0; i < sleeves.length; i++) {
    s += `<rect x='${712 + i * 52}' y='${150 - (i % 3) * 8}' width='44' height='${150 + (i % 3) * 8}' fill='${sleeves[i]}' transform='rotate(${-3 + i} ${734 + i * 52} 300)'/>`
  }
  s += `<rect x='700' y='300' width='330' height='16' fill='#3A2A30'/>`
  // 台灯（右上）
  s += `<path d='M1010 470V250' stroke='#0E0A10' stroke-width='20' stroke-linecap='round'/><path d='M1010 250L918 176' stroke='#0E0A10' stroke-width='18' stroke-linecap='round'/>`
  s += `<path d='M862 132l96-34 40 84-96 34Z' fill='#E8B04B'/><ellipse cx='918' cy='196' rx='52' ry='20' fill='#FFE9A8' transform='rotate(-20 918 196)'/>`
  // 声波同心弧（麦后）
  for (let i = 0; i < 5; i++) {
    const r = 250 + i * 74
    s += `<path d='M${660 - r} 640a${r} ${r} 0 0 1 ${r * 2} 0' fill='none' stroke='#E8B04B' stroke-width='6' opacity='${0.34 - i * 0.055}' stroke-linecap='round'/>`
  }
  // 悬臂（左上斜入）
  s += `<path d='M-30 210L330 420L560 520' stroke='#0E0A10' stroke-width='34' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<path d='M-30 268L330 478L560 578' stroke='#0E0A10' stroke-width='12' fill='none' opacity='0.7'/>`
  s += `<circle cx='330' cy='449' r='34' fill='#241A20'/><circle cx='330' cy='449' r='14' fill='#E8B04B'/>`
  // 防震架
  s += `<circle cx='660' cy='650' r='196' fill='none' stroke='#0E0A10' stroke-width='17'/>`
  let bands = ''
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 6
    bands += `M${r1(660 + Math.cos(a) * 196)} ${r1(650 + Math.sin(a) * 196)}L${r1(660 + Math.cos(a + 0.5) * 128)} ${r1(650 + Math.sin(a + 0.5) * 128)}`
  }
  s += `<path d='${bands}' stroke='#D96C4F' stroke-width='7' opacity='0.9'/>`
  // 电容麦本体
  s += `<rect x='566' y='436' width='188' height='428' rx='92' fill='url(#mic)'/>`
  // 网罩纹理：横竖细线裁进上半
  let mesh = ''
  for (let y = 462; y < 700; y += 17) mesh += `M574 ${y}h172`
  for (let x = 592; x < 740; x += 17) mesh += `M${x} 446v262`
  s += `<clipPath id='mc'><rect x='566' y='436' width='188' height='428' rx='92'/></clipPath>`
  s += `<g clip-path='url(#mc)'><path d='${mesh}' stroke='#171016' stroke-width='4.5' opacity='0.55'/><rect x='596' y='436' width='42' height='428' fill='#FFFFFF' opacity='0.17'/></g>`
  s += `<rect x='566' y='706' width='188' height='26' fill='#E8B04B'/>`
  s += `<circle cx='660' cy='786' r='25' fill='#171016'/><circle cx='660' cy='786' r='11' fill='#D96C4F'/>`
  s += `<rect x='616' y='826' width='88' height='13' rx='6.5' fill='#F6EFE3' opacity='0.65'/>`
  // 防喷罩（左前）
  s += `<path d='M430 830L372 700' stroke='#0E0A10' stroke-width='16' stroke-linecap='round'/>`
  s += `<circle cx='352' cy='612' r='128' fill='#F6EFE3' opacity='0.13'/>`
  s += `<circle cx='352' cy='612' r='128' fill='none' stroke='#0E0A10' stroke-width='15'/>`
  let net = ''
  for (let i = -6; i <= 6; i++) { net += `M${352 + i * 19} 492v240`; net += `M232 ${612 + i * 19}h240` }
  s += `<clipPath id='pf'><circle cx='352' cy='612' r='120'/></clipPath><g clip-path='url(#pf)'><path d='${net}' stroke='#F6EFE3' stroke-width='2.6' opacity='0.34'/></g>`
  // 耳机挂在右下支架
  s += `<path d='M930 1080V760' stroke='#0E0A10' stroke-width='22'/><ellipse cx='930' cy='1072' rx='110' ry='20' fill='#0E0A10'/>`
  s += `<path d='M826 856a118 118 0 0 1 208 0' fill='none' stroke='#241A20' stroke-width='30'/>`
  s += `<rect x='792' y='830' width='72' height='128' rx='34' fill='#3A2A30'/><rect x='996' y='830' width='72' height='128' rx='34' fill='#3A2A30'/>`
  s += `<rect x='806' y='846' width='44' height='96' rx='22' fill='#D96C4F'/><rect x='1010' y='846' width='44' height='96' rx='22' fill='#D96C4F'/>`
  // 桌面与声波
  s += `<rect x='0' y='958' width='1080' height='122' fill='#0C0810'/>`
  s += waveBars(70, 1018, 560, 30, 137, '#E8B04B', 74)
  // 咖啡杯
  s += `<path d='M120 884h104l-14 76h-76Z' fill='#F6EFE3'/><path d='M224 902q42 6 30 38-9 25-40 20' fill='none' stroke='#F6EFE3' stroke-width='12'/><path d='M150 856q11-24 0-44M188 856q11-24 0-44' stroke='#F6EFE3' stroke-width='7' fill='none' opacity='0.5' stroke-linecap='round'/>`
  return uri(W, H, s)
}

// ── 8. hy-music-festival：主舞台 + 灯光 + 人群（4:5）────────────────
export function festivalArt(): string {
  const W = 1080, H = 1350
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2A1745'/><stop offset='0.45' stop-color='#1C1226'/><stop offset='1' stop-color='#120A1C'/></linearGradient><linearGradient id='scr' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#7C3AED'/><stop offset='0.55' stop-color='#C026D3'/><stop offset='1' stop-color='#FF6B9A'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  s += speck(0, 0, W, 620, 120, 139, ['#FFFFFF', '#FBCFE8', '#C4B5FD'], 1.3, 3.4, 0.85)
  // 摩天轮剪影（右上远景）
  const fx = 884, fy = 300, fr = 196
  s += `<circle cx='${fx}' cy='${fy}' r='${fr}' fill='none' stroke='#0E0818' stroke-width='13'/>`
  s += `<circle cx='${fx}' cy='${fy}' r='${fr * 0.72}' fill='none' stroke='#0E0818' stroke-width='7'/>`
  let spokes = ''
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 6
    const px = fx + Math.cos(a) * fr, py = fy + Math.sin(a) * fr
    spokes += `M${fx} ${fy}L${r1(px)} ${r1(py)}`
    s += `<rect x='${r1(px - 17)}' y='${r1(py - 4)}' width='34' height='30' rx='9' fill='${i % 3 ? '#0E0818' : '#FF6B9A'}' opacity='${i % 3 ? 1 : 0.9}'/>`
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='5.5' fill='#FDE68A'/>`
  }
  s += `<path d='${spokes}' stroke='#0E0818' stroke-width='6'/>`
  s += `<path d='M${fx} ${fy}L${fx - 120} 660M${fx} ${fy}L${fx + 130} 660' stroke='#0E0818' stroke-width='15'/>`
  s += `<circle cx='${fx}' cy='${fy}' r='20' fill='#FF6B9A'/>`
  // 远山与帐篷灯串
  s += `<path d='M0 640L210 540l190 76 240-104 220 92 220-64v180H0Z' fill='#170D26'/>`
  const f = rng(149)
  let bulbs = ''
  for (let i = 0; i < 42; i++) {
    const px = 24 + i * 25, py = 652 + Math.sin(i * 0.55) * 17 + f() * 8
    bulbs += `<circle cx='${r1(px)}' cy='${r1(py)}' r='5' fill='${['#FDE68A', '#FF6B9A', '#7DD3FC'][i % 3]}'/>`
  }
  s += bulbs
  // 灯光束（舞台顶向天空扇射）
  for (const [x0, x1, c] of [[300, 60, '#B06CFF'], [420, 300, '#FF6B9A'], [540, 560, '#7DD3FC'], [660, 800, '#B06CFF'], [780, 1020, '#FF6B9A']] as const) {
    s += `<polygon points='${x0},640 ${x0 + 26},640 ${x1 + 90},60 ${x1 - 90},60' fill='${c}' opacity='0.15'/>`
  }
  // 舞台桁架与顶棚
  s += `<rect x='120' y='612' width='840' height='34' fill='#0B0614'/>`
  let truss = ''
  for (let x = 120; x < 960; x += 52) truss += `M${x} 646l52-34M${x} 612l52 34`
  s += `<path d='${truss}' stroke='#3B2A55' stroke-width='6'/>`
  s += `<rect x='132' y='646' width='30' height='330' fill='#0B0614'/><rect x='918' y='646' width='30' height='330' fill='#0B0614'/>`
  // LED 大屏：落日山海画
  s += `<rect x='196' y='660' width='688' height='316' rx='14' fill='url(#scr)'/>`
  s += `<circle cx='540' cy='800' r='104' fill='#FDE68A'/>`
  s += `<path d='M196 880L380 756l140 84 150-108 214 128v116H196Z' fill='#2A1745'/>`
  s += `<path d='M196 928q90-34 180 0t180 0 180 0 148-6v54H196Z' fill='#170D26'/>`
  let scan = ''
  for (let y = 668; y < 976; y += 13) scan += `M196 ${y}h688`
  s += `<path d='${scan}' stroke='#000000' stroke-width='3' opacity='0.14'/>`
  // 乐手剪影（屏前）
  s += `<circle cx='430' cy='866' r='30' fill='#0B0614'/><path d='M398 976q4-84 32-84t32 84Z' fill='#0B0614'/><path d='M452 902l96-58 16 22-92 62Z' fill='#0B0614'/><circle cx='566' cy='838' r='17' fill='#0B0614'/>`
  s += `<circle cx='650' cy='856' r='30' fill='#0B0614'/><path d='M616 976q6-92 34-92t34 92Z' fill='#0B0614'/><path d='M668 884l58-74 14 10-52 80Z' fill='#0B0614'/>`
  s += `<ellipse cx='540' cy='948' rx='66' ry='30' fill='#0B0614'/><path d='M492 928l-52-44M588 928l52-44' stroke='#0B0614' stroke-width='9' stroke-linecap='round'/>`
  // 两侧音箱阵列
  for (const x of [64, 952]) {
    for (let i = 0; i < 5; i++) {
      s += `<rect x='${x}' y='${676 + i * 62}' width='64' height='54' rx='9' fill='#0B0614'/><circle cx='${x + 32}' cy='${703 + i * 62}' r='17' fill='#241538'/><circle cx='${x + 32}' cy='${703 + i * 62}' r='8' fill='#B06CFF' opacity='0.8'/>`
    }
  }
  // 舞台地台与前排灯
  s += `<rect x='90' y='976' width='900' height='34' fill='#0B0614'/>`
  for (let i = 0; i < 9; i++) s += `<circle cx='${150 + i * 98}' cy='993' r='10' fill='${i % 2 ? '#FF6B9A' : '#B06CFF'}'/>`
  s += confetti(60, 560, 960, 420, 80, 151, ['#FF6B9A', '#B06CFF', '#FDE68A', '#7DD3FC'], 0.9)
  // 人群与举手
  s += crowd(-30, 1052, 1140, 3, 157, ['#1E1233', '#150B24', '#0B0614'], 36)
  s += raisedHands(40, 1130, 1000, 26, 163, '#0B0614')
  s += `<rect x='0' y='1246' width='1080' height='104' fill='#0B0614'/>`
  return uri(W, H, s)
}

// ── 9. video-mix-night：深夜房间 + 专辑封面画 + 耳机架 ──────────────
export function mixNightArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='0.7' y2='1'><stop offset='0' stop-color='#131C42'/><stop offset='0.6' stop-color='#0B1026'/><stop offset='1' stop-color='#06091A'/></linearGradient><linearGradient id='sea' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1E3A6E'/><stop offset='0.52' stop-color='#274B8C'/><stop offset='0.54' stop-color='#0E2148'/><stop offset='1' stop-color='#081631'/></linearGradient><linearGradient id='shade' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#05081A' stop-opacity='0.78'/><stop offset='0.45' stop-color='#05081A' stop-opacity='0.34'/><stop offset='1' stop-color='#05081A' stop-opacity='0'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += speck(0, 0, W, 820, 150, 167, ['#EAF0FF', '#7C9BFF', '#FDE68A'], 1.2, 3.2, 0.8)
  // 落地窗与城市夜景（右）
  s += `<rect x='1300' y='70' width='550' height='760' fill='#0A1430'/>`
  s += skyline(1316, 830, 518, 173, '#0D1B40', ['#FDE68A', '#BAE6FD', '#FBCFE8'], 430)
  s += `<circle cx='1708' cy='196' r='54' fill='#F5EFD8'/><circle cx='1686' cy='182' r='12' fill='#E3D9BC'/><circle cx='1726' cy='218' r='9' fill='#E3D9BC'/>`
  s += `<path d='M1575 70v760M1300 450h550' stroke='#05081A' stroke-width='18'/>`
  s += `<rect x='1300' y='70' width='550' height='760' fill='none' stroke='#05081A' stroke-width='22'/>`
  // 窗帘
  s += `<path d='M1300 70h96c-24 250-20 510 10 760h-106Z' fill='#1B2650'/><path d='M1850 70h-96c24 250 20 510-10 760h106Z' fill='#1B2650'/>`
  let fold = ''
  for (let i = 0; i < 5; i++) { fold += `M${1322 + i * 17} 84q-12 370 6 730`; fold += `M${1828 - i * 17} 84q12 370-6 730` }
  s += `<path d='${fold}' stroke='#111A3E' stroke-width='7' fill='none'/>`
  // 专辑封面画（中央偏左）：月下海面与小船
  s += `<rect x='596' y='212' width='520' height='520' rx='18' fill='#000000' opacity='0.5'/>`
  s += `<rect x='576' y='192' width='520' height='520' rx='18' fill='url(#sea)'/>`
  s += `<clipPath id='alb'><rect x='576' y='192' width='520' height='520' rx='18'/></clipPath><g clip-path='url(#alb)'>`
  s += speck(590, 206, 490, 250, 70, 179, ['#FFFFFF', '#BAE6FD'], 1.3, 3, 0.9)
  s += `<circle cx='836' cy='368' r='86' fill='#FDE68A'/><circle cx='836' cy='368' r='122' fill='#FDE68A' opacity='0.18'/>`
  s += `<path d='M576 470l150-92 120 62 130-84 120 70v286H576Z' fill='#10264E'/>`
  // 海面月光碎金
  const f = rng(181)
  let glint = ''
  for (let i = 0; i < 90; i++) {
    const py = 492 + f() * 200, spread = 26 + (py - 492) * 0.55
    const px = 836 + (f() - 0.5) * spread * 2, l = 14 + f() * 44
    glint += `M${r1(px - l / 2)} ${r1(py)}h${r1(l)}`
  }
  s += `<path d='${glint}' stroke='#FDE68A' stroke-width='4.5' stroke-linecap='round' opacity='0.8'/>`
  let waves = ''
  for (let i = 0; i < 26; i++) {
    const px = 590 + f() * 480, py = 500 + f() * 196, l = 30 + f() * 70
    waves += `M${r1(px)} ${r1(py)}q${r1(l / 2)} ${r1(-7 - f() * 7)} ${r1(l)} 0`
  }
  s += `<path d='${waves}' stroke='#7C9BFF' stroke-width='3.5' fill='none' opacity='0.55' stroke-linecap='round'/>`
  // 小船与渔灯
  s += `<path d='M742 586h188l-30 40H776Z' fill='#05081A'/><path d='M836 586V478' stroke='#05081A' stroke-width='9'/><path d='M844 486l74 92h-74Z' fill='#EAF0FF'/><path d='M828 500l-58 78h58Z' fill='#B9C8F2'/>`
  s += `<circle cx='836' cy='466' r='11' fill='#FFB703'/><circle cx='836' cy='466' r='24' fill='#FFB703' opacity='0.3'/>`
  s += `</g><rect x='576' y='192' width='520' height='520' rx='18' fill='none' stroke='#EAF0FF' stroke-width='5' opacity='0.5'/>`
  // 播放器底栏（封面下）：进度与按键画在图里
  s += `<rect x='576' y='748' width='520' height='118' rx='24' fill='#111A3E'/>`
  s += `<rect x='616' y='786' width='440' height='10' rx='5' fill='#2A3866'/><rect x='616' y='786' width='196' height='10' rx='5' fill='#7C9BFF'/><circle cx='812' cy='791' r='15' fill='#EAF0FF'/>`
  s += `<circle cx='836' cy='838' r='0' fill='none'/>`
  s += `<path d='M772 818v40l-34-20Z' fill='#EAF0FF'/><path d='M900 818v40l34-20Z' fill='#EAF0FF'/>`
  s += `<circle cx='836' cy='838' r='27' fill='#7C9BFF'/><polygon points='828,824 828,852 852,838' fill='#0B1026'/>`
  s += waveBars(616, 838, 110, 9, 191, '#7C9BFF', 40)
  s += waveBars(946, 838, 110, 9, 193, '#7C9BFF', 40)
  // 耳机架（左下前景）
  s += `<path d='M330 1080V700' stroke='#05081A' stroke-width='26'/><ellipse cx='330' cy='1072' rx='150' ry='24' fill='#05081A'/>`
  s += `<path d='M186 806a158 158 0 0 1 288 0' fill='none' stroke='#2A3866' stroke-width='40'/>`
  s += `<rect x='140' y='772' width='96' height='168' rx='46' fill='#1B2650'/><rect x='424' y='772' width='96' height='168' rx='46' fill='#1B2650'/>`
  s += `<rect x='158' y='792' width='60' height='128' rx='30' fill='#7C9BFF'/><rect x='442' y='792' width='60' height='128' rx='30' fill='#7C9BFF'/>`
  s += `<path d='M472 940q70 90 6 140' stroke='#05081A' stroke-width='11' fill='none' stroke-linecap='round'/>`
  // 地面
  s += `<rect x='0' y='980' width='1920' height='100' fill='#04061A'/>`
  s += `<ellipse cx='836' cy='996' rx='420' ry='26' fill='#7C9BFF' opacity='0.16'/>`
  s += `<rect width='${W}' height='${H}' fill='url(#shade)'/>`
  return uri(W, H, s)
}

// ── 10. video-mix-album：专辑封面画 + 半抽黑胶 + 唱机臂（纸面）─────
export function mixAlbumArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#F8F3E7'/><stop offset='1' stop-color='#EFE6D2'/></linearGradient><linearGradient id='sleeve' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2A1A3E'/><stop offset='0.55' stop-color='#5C2A4A'/><stop offset='1' stop-color='#C2410C'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  // 纸纹与乐谱线
  s += speck(0, 0, W, H, 200, 197, ['#D8CBAE', '#C9B992'], 1, 2.4, 0.6)
  let staff = ''
  for (let gIdx = 0; gIdx < 4; gIdx++) for (let i = 0; i < 5; i++) staff += `M980 ${660 + gIdx * 108 + i * 13}H1880`
  s += `<path d='${staff}' stroke='#26211A' stroke-width='2' opacity='0.1'/>`
  // 半抽出的黑胶（封套右侧，标题在更右，不压字）
  s += `<circle cx='722' cy='492' r='252' fill='#171310'/>`
  s += grooves(722, 492, 102, 240, 24, '#F5F1E6', 0.16)
  s += `<path d='M566 330a252 252 0 0 1 206-88' stroke='#FFFFFF' stroke-width='30' fill='none' opacity='0.1' stroke-linecap='round'/>`
  s += `<circle cx='722' cy='492' r='94' fill='#C2410C'/><circle cx='722' cy='492' r='94' fill='none' stroke='#E8A13A' stroke-width='5'/>`
  s += `<circle cx='722' cy='492' r='15' fill='#F5F1E6'/>`
  let labelTxt = ''
  for (let i = 0; i < 3; i++) labelTxt += `M${676 + i * 8} ${448 + i * 22}h${92 - i * 14}`
  s += `<path d='${labelTxt}' stroke='#F5F1E6' stroke-width='8' stroke-linecap='round' opacity='0.85'/>`
  // 专辑封套：霓虹雨街画
  s += `<rect x='138' y='196' width='620' height='620' rx='10' fill='#000000' opacity='0.22'/>`
  s += `<rect x='116' y='172' width='620' height='620' rx='10' fill='url(#sleeve)'/>`
  s += `<clipPath id='slv'><rect x='116' y='172' width='620' height='620' rx='10'/></clipPath><g clip-path='url(#slv)'>`
  s += speck(130, 186, 590, 300, 60, 199, ['#FFFFFF', '#FBCFE8'], 1.3, 3, 0.85)
  s += skyline(116, 640, 620, 211, '#1A1026', ['#FDE68A', '#F9A8D4', '#7DD3FC'], 380)
  // 霓虹招牌
  for (const [x, y, w, h, c] of [[168, 300, 54, 190, '#FF6B9A'], [640, 268, 48, 220, '#38BDF8'], [262, 356, 40, 130, '#FDE68A']] as const) {
    s += `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='10' fill='none' stroke='${c}' stroke-width='6'/>`
    let glyphs = ''
    for (let i = 0; i < 3; i++) {
      const gy = y + 26 + i * (h / 3)
      glyphs += `M${x + 12} ${r1(gy)}h${w - 24}M${x + w / 2} ${r1(gy - 12)}v34`
    }
    s += `<path d='${glyphs}' stroke='${c}' stroke-width='6' stroke-linecap='round'/>`
  }
  // 湿街与撑伞人
  s += `<rect x='116' y='640' width='620' height='152' fill='#140B20'/>`
  s += streaks(140, 650, 570, 120, 70, 223, '#F9A8D4', 0.35, 46, 0, 5)
  s += streaks(140, 650, 570, 120, 50, 227, '#7DD3FC', 0.3, 40, 0, 5)
  s += `<path d='M330 560a96 96 0 0 1 192 0q-24-18-48 0-24-18-48 0-24-18-48 0-24-18-48 0Z' fill='#F5F1E6'/>`
  s += `<path d='M426 560v96q0 26-28 24' stroke='#F5F1E6' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='426' cy='600' r='27' fill='#0E0818'/><path d='M392 792q2-140 34-140t34 140l-20-88-14 88Z' fill='#0E0818'/>`
  s += streaks(130, 190, 590, 560, 120, 229, '#BAE6FD', 0.4, 54, -0.16, 2.6)
  s += `</g><rect x='116' y='172' width='620' height='620' rx='10' fill='none' stroke='#26211A' stroke-width='5' opacity='0.55'/>`
  // 胶带角
  s += `<rect x='84' y='140' width='150' height='44' fill='#E8A13A' opacity='0.55' transform='rotate(-38 159 162)'/>`
  s += `<rect x='648' y='756' width='150' height='44' fill='#E8A13A' opacity='0.45' transform='rotate(-38 723 778)'/>`
  // 五星（画的，不是字形）
  for (let i = 0; i < 5; i++) s += star(1024 + i * 76, 596, 31, '#E8A13A')
  // 唱机臂与旋钮（右下）
  s += `<circle cx='1746' cy='902' r='74' fill='#26211A'/><circle cx='1746' cy='902' r='30' fill='#E8A13A'/>`
  s += `<path d='M1746 902L1330 1018' stroke='#26211A' stroke-width='20' stroke-linecap='round'/>`
  s += `<rect x='1272' y='992' width='86' height='42' rx='12' fill='#C2410C' transform='rotate(16 1315 1013)'/>`
  // 咖啡杯与杯渍、铅笔批注线
  s += `<circle cx='1664' cy='300' r='72' fill='none' stroke='#B98A5A' stroke-width='9' opacity='0.5'/>`
  s += `<g transform='rotate(32 1726 470)'><rect x='1712' y='356' width='28' height='210' fill='#E8A13A'/><polygon points='1712,566 1740,566 1726,616' fill='#F2D8B0'/><polygon points='1720,592 1732,592 1726,616' fill='#26211A'/><rect x='1712' y='356' width='28' height='30' fill='#F9A8D4'/></g>`
  return uri(W, H, s)
}

// ── 11. film-recap-cover：右半雨夜剧照（老街、电车、撑伞人）────────
export function recapArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#F5EFE1'/><stop offset='1' stop-color='#EDE3CE'/></linearGradient><linearGradient id='still' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2E3A4A'/><stop offset='0.55' stop-color='#3D4A57'/><stop offset='1' stop-color='#1C242E'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += speck(0, 0, 980, H, 130, 233, ['#D8CBAE', '#C9B992'], 1, 2.4, 0.65)
  // 左侧稿纸横线
  let lines = ''
  for (let y = 150; y < 1020; y += 64) lines += `M84 ${y}H940`
  s += `<path d='${lines}' stroke='#1A1714' stroke-width='2' opacity='0.09'/>`
  s += `<path d='M84 120V1020' stroke='#C8442B' stroke-width='3' opacity='0.4'/>`
  // 剧照框（右半）
  s += `<rect x='1046' y='104' width='790' height='872' rx='8' fill='#000000' opacity='0.25'/>`
  s += `<rect x='1024' y='82' width='790' height='872' rx='8' fill='url(#still)'/>`
  s += `<clipPath id='st'><rect x='1024' y='82' width='790' height='872' rx='8'/></clipPath><g clip-path='url(#st)'>`
  // 远处楼群与雾
  s += skyline(1024, 560, 790, 239, '#232E3A', ['#FDE68A', '#F5EFE1'], 360)
  s += `<rect x='1024' y='380' width='790' height='190' fill='#CBD5E1' opacity='0.16'/>`
  s += `<rect x='1024' y='470' width='790' height='120' fill='#CBD5E1' opacity='0.12'/>`
  // 老街店面（左排透视）
  const shops: [number, number, number, number, string][] = [[1024, 430, 190, 330, '#4A3428'], [1214, 470, 150, 290, '#3E4A3A'], [1364, 500, 118, 260, '#54402E']]
  for (const [x, y, w, h, c] of shops) {
    s += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${c}'/>`
    s += `<polygon points='${x - 8},${y} ${x + w + 8},${y} ${x + w - 14},${y - 34} ${x + 14},${y - 34}' fill='#1C242E'/>`
    s += `<rect x='${x + 18}' y='${y + 66}' width='${w - 36}' height='${h - 110}' fill='#FDE68A' opacity='0.92'/>`
    s += `<path d='M${x + w / 2} ${y + 66}v${h - 110}M${x + 18} ${y + 66 + (h - 110) / 2}h${w - 36}' stroke='#1C242E' stroke-width='8'/>`
    // 招牌字笔画
    s += `<rect x='${x + 14}' y='${y + 14}' width='${w - 28}' height='38' fill='#1C242E'/>`
    let gl = ''
    for (let i = 0; i < 4; i++) {
      const gx = x + 30 + i * ((w - 60) / 4)
      gl += `M${r1(gx)} ${y + 26}h26M${r1(gx + 13)} ${y + 18}v26`
    }
    s += `<path d='${gl}' stroke='#F5EFE1' stroke-width='5' stroke-linecap='round'/>`
  }
  // 电车（右中景）
  s += `<rect x='1520' y='470' width='294' height='252' rx='26' fill='#7A2E22'/>`
  s += `<rect x='1520' y='470' width='294' height='58' rx='26' fill='#5C2118'/>`
  for (let i = 0; i < 3; i++) {
    s += `<rect x='${1546 + i * 92}' y='548' width='74' height='88' rx='10' fill='#FDE68A'/>`
    s += `<circle cx='${1583 + i * 92}' cy='606' r='17' fill='#2E3A4A'/>`
  }
  s += `<circle cx='1667' cy='668' r='21' fill='#FFF3C4'/><circle cx='1667' cy='668' r='40' fill='#FFF3C4' opacity='0.28'/>`
  s += `<path d='M1667 470l-70-84h140Z' fill='none' stroke='#1C242E' stroke-width='9'/>`
  s += `<circle cx='1580' cy='742' r='27' fill='#141A21'/><circle cx='1754' cy='742' r='27' fill='#141A21'/>`
  // 街面、电车轨道、倒影
  s += `<rect x='1024' y='760' width='790' height='194' fill='#141A21'/>`
  s += `<path d='M1120 954L1460 760M1400 954L1620 760M1700 954L1760 760' stroke='#8A97A5' stroke-width='7' opacity='0.8'/>`
  s += streaks(1050, 776, 740, 160, 90, 241, '#FDE68A', 0.32, 54, 0, 6)
  s += streaks(1050, 776, 740, 160, 60, 251, '#F5EFE1', 0.2, 44, 0, 5)
  // 路灯与撑伞主角（前景）
  s += `<path d='M1306 954V560' stroke='#0E141B' stroke-width='16'/><path d='M1306 560q60-34 104-8' stroke='#0E141B' stroke-width='13' fill='none'/>`
  s += `<circle cx='1422' cy='562' r='26' fill='#FFE9A8'/><circle cx='1422' cy='562' r='72' fill='#FFE9A8' opacity='0.24'/>`
  s += `<path d='M1336 668a104 104 0 0 1 208 0q-26-20-52 0-26-20-52 0-26-20-52 0-26-20-52 0Z' fill='#C8442B'/>`
  s += `<path d='M1440 668v104q0 28-30 26' stroke='#0E141B' stroke-width='10' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='1440' cy='712' r='30' fill='#0E141B'/><path d='M1402 954q4-168 38-168t38 168l-22-104-16 104Z' fill='#0E141B'/>`
  s += `<ellipse cx='1440' cy='962' rx='96' ry='15' fill='#C8442B' opacity='0.4'/>`
  // 雨幕
  s += streaks(1024, 82, 790, 840, 240, 257, '#E2E8F0', 0.34, 62, -0.14, 2.4)
  s += `</g>`
  // 胶片齿孔边（剧照左缘）
  s += `<rect x='1024' y='82' width='44' height='872' fill='#14100C'/>`
  let perf = ''
  for (let y = 116; y < 930; y += 58) perf += `<rect x='1036' y='${y}' width='20' height='30' rx='5' fill='#F2EDE3'/>`
  s += perf
  s += `<rect x='1024' y='82' width='790' height='872' rx='8' fill='none' stroke='#1A1714' stroke-width='6'/>`
  return uri(W, H, s)
}

// ── 12. hy-08-cinematic-bar：影院银幕 + 放映光束 + 座椅剪影 ─────────
export function cinematicBarArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='hall' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#14101A'/><stop offset='1' stop-color='#07060A'/></linearGradient><linearGradient id='dawn' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#F2C879'/><stop offset='0.42' stop-color='#E08A4A'/><stop offset='0.72' stop-color='#7A3A3A'/><stop offset='1' stop-color='#2A1A26'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#hall)'/>`
  // 银幕
  s += `<rect x='330' y='150' width='1260' height='560' fill='#000000'/>`
  s += `<rect x='352' y='172' width='1216' height='516' fill='url(#dawn)'/>`
  s += `<clipPath id='scr2'><rect x='352' y='172' width='1216' height='516'/></clipPath><g clip-path='url(#scr2)'>`
  s += `<circle cx='960' cy='520' r='150' fill='#FFE9A8'/><circle cx='960' cy='520' r='230' fill='#FFE9A8' opacity='0.22'/>`
  s += speck(380, 190, 1160, 220, 60, 263, ['#FFFFFF'], 1.4, 3, 0.7)
  // 山峦三层与湖面
  s += `<path d='M352 520L620 356l220 116 240-148 220 120 268-96v340H352Z' fill='#5C2E33'/>`
  s += `<path d='M352 588L560 466l260 96 280-120 260 104 208-70v212H352Z' fill='#38202C'/>`
  s += `<rect x='352' y='612' width='1216' height='76' fill='#241623'/>`
  const f = rng(269)
  let glint = ''
  for (let i = 0; i < 70; i++) {
    const py = 620 + f() * 58, px = 960 + (f() - 0.5) * (120 + (py - 612) * 6), l = 16 + f() * 52
    glint += `M${r1(px - l / 2)} ${r1(py)}h${r1(l)}`
  }
  s += `<path d='${glint}' stroke='#F2C879' stroke-width='4.5' stroke-linecap='round' opacity='0.85'/>`
  // 孤影立于山脊、飞鸟
  s += `<circle cx='1108' cy='438' r='15' fill='#140B12'/><path d='M1094 540q2-76 14-76t14 76l-9-46-5 46Z' fill='#140B12'/>`
  let birds = ''
  for (let i = 0; i < 9; i++) {
    const px = 520 + i * 96 + f() * 40, py = 250 + (f() - 0.5) * 80, sz = 15 + f() * 13
    birds += `M${r1(px - sz)} ${r1(py)}Q${r1(px - sz * 0.4)} ${r1(py - sz * 0.7)} ${r1(px)} ${r1(py)}Q${r1(px + sz * 0.4)} ${r1(py - sz * 0.7)} ${r1(px + sz)} ${r1(py)}`
  }
  s += `<path d='${birds}' stroke='#2A1A26' stroke-width='4.5' fill='none' stroke-linecap='round'/>`
  // 松林剪影
  for (let i = 0; i < 34; i++) {
    const px = 380 + f() * 1160, py = 596 + f() * 26, h = 44 + f() * 62
    s += `<path d='M${r1(px)} ${r1(py - h)}l${r1(h * 0.3)} ${r1(h * 0.55)}h${r1(-h * 0.16)}l${r1(h * 0.24)} ${r1(h * 0.45)}h${r1(-h * 0.76)}l${r1(h * 0.24)} ${r1(-h * 0.45)}h${r1(-h * 0.16)}Z' fill='#140B12'/>`
  }
  s += `</g>`
  // 幕布两侧
  for (const x of [238, 1590]) {
    s += `<path d='M${x} 130h92v620q-46-26-92 0Z' fill='#3A1420'/>`
    let folds = ''
    for (let i = 0; i < 6; i++) folds += `M${x + 12 + i * 15} 140q-8 300 2 596`
    s += `<path d='${folds}' stroke='#240C14' stroke-width='8' fill='none'/>`
    s += `<rect x='${x - 6}' y='118' width='104' height='22' rx='10' fill='#E0A85A'/>`
  }
  // 放映光束（自画面外上方打向银幕）与浮尘
  s += `<polygon points='880,-30 1040,-30 1568,688 352,688' fill='#FFE9A8' opacity='0.1'/>`
  s += `<polygon points='920,-30 1000,-30 1400,688 520,688' fill='#FFE9A8' opacity='0.08'/>`
  s += speck(560, 60, 800, 560, 110, 271, ['#FFE9A8', '#FFFFFF'], 1.2, 2.8, 0.65)
  // 座椅与观众头（前景三排）
  s += crowd(-60, 742, 2040, 3, 277, ['#1C1420', '#120C16', '#08060C'], 44)
  for (let i = 0; i < 11; i++) {
    const x = 90 + i * 172
    s += `<rect x='${x}' y='952' width='132' height='128' rx='30' fill='#0A070E'/><rect x='${x + 12}' y='964' width='108' height='60' rx='24' fill='#1C1420'/>`
  }
  // 过道地灯
  for (let i = 0; i < 6; i++) {
    s += `<circle cx='${180 + i * 312}' cy='${1018 + (i % 2) * 22}' r='7' fill='#E0A85A'/>`
    s += `<ellipse cx='${180 + i * 312}' cy='${1032 + (i % 2) * 22}' rx='34' ry='8' fill='#E0A85A' opacity='0.3'/>`
  }
  return uri(W, H, s)
}

// ── 13. hy-cinematic-wide：雾中列车驶出站台 ─────────────────────────
export function cinematicWideArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='fog' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#3A4552'/><stop offset='0.5' stop-color='#232B36'/><stop offset='1' stop-color='#11161D'/></linearGradient><linearGradient id='train' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#4A5A68'/><stop offset='0.5' stop-color='#2E3A46'/><stop offset='1' stop-color='#1A232E'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#fog)'/>`
  // 远山与松林（雾后）
  s += `<path d='M0 470L340 300l300 128 360-168 340 140 300-110 280 120v240H0Z' fill='#2C3744' opacity='0.8'/>`
  const f = rng(281)
  for (let i = 0; i < 44; i++) {
    const px = f() * W, py = 520 + f() * 90, h = 70 + f() * 110
    s += `<path d='M${r1(px)} ${r1(py - h)}l${r1(h * 0.3)} ${r1(h * 0.55)}h${r1(-h * 0.16)}l${r1(h * 0.24)} ${r1(h * 0.45)}h${r1(-h * 0.76)}l${r1(h * 0.24)} ${r1(-h * 0.45)}h${r1(-h * 0.16)}Z' fill='#1B242F' opacity='0.9'/>`
  }
  // 电线杆与接触网
  for (const [x, h] of [[210, 470], [560, 400], [1780, 440]] as const) {
    s += `<rect x='${x - 9}' y='${700 - h}' width='18' height='${h}' fill='#0E141B'/><rect x='${x - 86}' y='${716 - h}' width='172' height='15' fill='#0E141B'/>`
  }
  s += `<path d='M0 268Q700 340 1920 300M0 316Q760 392 1920 352' stroke='#0E141B' stroke-width='6' fill='none' opacity='0.8'/>`
  // 列车（右中景，车头朝左前方）
  s += `<path d='M560 760V470q0-64 72-72l980-58q120-6 150 74l36 220q8 74-66 82l-1104 44q-68 2-68 0Z' fill='url(#train)'/>`
  s += `<path d='M560 760V470q0-64 72-72l980-58q120-6 150 74l8 52-1210 62Z' fill='#5C6E7E' opacity='0.65'/>`
  // 车头面
  s += `<path d='M560 760V470q0-64 72-72l150-9v379l-154 6q-68 2-68-14Z' fill='#232E3A'/>`
  s += `<path d='M600 500l150-8v104l-150 6Z' fill='#FFE9A8'/><path d='M675 496v106' stroke='#232E3A' stroke-width='12'/>`
  s += `<circle cx='632' cy='682' r='30' fill='#FFF3C4'/><circle cx='632' cy='682' r='64' fill='#FFF3C4' opacity='0.26'/>`
  s += `<polygon points='632,682 -60,600 -60,900' fill='#FFE9A8' opacity='0.16'/>`
  s += `<rect x='588' y='730' width='168' height='26' rx='12' fill='#E0A253'/>`
  // 车厢窗带（暖光，乘客剪影）
  for (let i = 0; i < 8; i++) {
    const x = 836 + i * 116, y = 452 - i * 7
    s += `<rect x='${x}' y='${y}' width='92' height='96' rx='14' fill='#F6C87E'/>`
    if (i % 2 === 0) s += `<circle cx='${x + 46}' cy='${y + 58}' r='19' fill='#2A2118'/><path d='M${x + 18} ${y + 96}q6-30 28-30t28 30Z' fill='#2A2118'/>`
    else s += `<rect x='${x + 14}' y='${y + 16}' width='64' height='12' rx='6' fill='#2A2118' opacity='0.35'/>`
  }
  s += `<path d='M782 592l1016-62v34L782 630Z' fill='#E0A253'/>`
  s += `<path d='M782 648l1016-60v16L782 666Z' fill='#141C25'/>`
  // 车门与转向架
  for (const x of [800, 1252, 1680]) s += `<rect x='${x}' y='${470 - (x - 800) * 0.055}' width='62' height='210' rx='12' fill='none' stroke='#141C25' stroke-width='7'/>`
  for (const x of [700, 1080, 1460, 1760]) {
    s += `<rect x='${x}' y='756' width='190' height='52' rx='16' fill='#0B1016'/>`
    s += `<circle cx='${x + 44}' cy='822' r='30' fill='#0B1016'/><circle cx='${x + 146}' cy='822' r='30' fill='#0B1016'/>`
    s += `<circle cx='${x + 44}' cy='822' r='12' fill='#3A4552'/><circle cx='${x + 146}' cy='822' r='12' fill='#3A4552'/>`
  }
  // 蒸汽与雾团
  for (let i = 0; i < 26; i++) {
    const px = 480 + f() * 1380, py = 300 + f() * 480, r = 60 + f() * 150
    s += `<ellipse cx='${r1(px)}' cy='${r1(py)}' rx='${r1(r)}' ry='${r1(r * 0.42)}' fill='#CBD5E1' opacity='${r1(0.05 + f() * 0.1)}'/>`
  }
  for (let i = 0; i < 16; i++) {
    const px = 560 + i * 52 + f() * 30, py = 396 - i * 15 - f() * 26, r = 30 + i * 6
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(r)}' fill='#E2E8F0' opacity='${r1(0.34 - i * 0.016)}'/>`
  }
  // 站台（左前景）与候车人、信号灯
  s += `<polygon points='0,1080 0,830 640,790 900,1080' fill='#141C25'/>`
  s += `<polygon points='0,830 640,790 676,830 0,884' fill='#E0A253' opacity='0.85'/>`
  let tiles = ''
  for (let i = 0; i < 8; i++) tiles += `M${i * 96} 1080L${430 + i * 52} 806`
  s += `<path d='${tiles}' stroke='#0B1016' stroke-width='6' opacity='0.7'/>`
  s += `<circle cx='300' cy='664' r='27' fill='#0B1016'/><path d='M264 856q4-142 36-142t36 142l-21-88-15 88Z' fill='#0B1016'/><rect x='348' y='772' width='56' height='84' rx='10' fill='#0B1016'/>`
  s += `<rect x='118' y='520' width='20' height='330' fill='#0B1016'/><rect x='92' y='420' width='72' height='128' rx='16' fill='#0B1016'/>`
  s += `<circle cx='128' cy='456' r='17' fill='#3A4552'/><circle cx='128' cy='512' r='17' fill='#52E0A5'/><circle cx='128' cy='512' r='34' fill='#52E0A5' opacity='0.28'/>`
  // 轨道前景
  s += `<path d='M620 1080L1080 812M1180 1080L1420 806M1740 1080L1760 800' stroke='#8A97A5' stroke-width='9' opacity='0.75'/>`
  let ties = ''
  for (let i = 0; i < 7; i++) ties += `M${640 + i * 30} ${1052 - i * 36}H${1900 - i * 8}`
  s += `<path d='${ties}' stroke='#0B1016' stroke-width='13' opacity='0.8'/>`
  s += streaks(0, 120, W, 820, 130, 283, '#E2E8F0', 0.2, 56, -0.12, 2.2)
  // 底部压暗留片名
  s += `<rect x='0' y='820' width='1920' height='260' fill='#0A0A0C' opacity='0.42'/>`
  return uri(W, H, s)
}

// ── 14. hy-filmstrip-edit：胶片框内片场（摄影机、导演椅、场记板）───
export function filmstripArt(): string {
  const W = 1080, H = 1350
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#191922'/><stop offset='0.55' stop-color='#0E0E12'/><stop offset='1' stop-color='#08080C'/></linearGradient><linearGradient id='win' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#3D4A57'/><stop offset='1' stop-color='#1C242E'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  // 背景布景：雨窗与吊灯（幕间场景）
  s += `<rect x='300' y='330' width='480' height='560' fill='url(#win)'/>`
  s += skyline(312, 760, 456, 293, '#232E3A', ['#FDE68A', '#F5EFE1'], 300)
  s += `<circle cx='664' cy='452' r='42' fill='#F5EFE1'/><circle cx='648' cy='440' r='10' fill='#D8D2C2'/>`
  s += `<path d='M540 330v560M300 610h480' stroke='#0E0E12' stroke-width='18'/>`
  s += `<rect x='300' y='330' width='480' height='560' fill='none' stroke='#0E0E12' stroke-width='20'/>`
  s += streaks(312, 342, 456, 530, 150, 307, '#E2E8F0', 0.36, 54, -0.14, 2.3)
  s += `<path d='M250 330h70c-18 190-14 380 8 560h-78Z' fill='#3A1420'/><path d='M830 330h-70c18 190 14 380-8 560h78Z' fill='#3A1420'/>`
  // 吊灯
  s += `<path d='M540 250v120' stroke='#0E0E12' stroke-width='9'/><path d='M478 430l62-70 62 70Z' fill='#FF6B4A'/><ellipse cx='540' cy='436' rx='62' ry='15' fill='#FFE9A8'/><ellipse cx='540' cy='520' rx='210' ry='130' fill='#FFE9A8' opacity='0.14'/>`
  // 地板
  s += `<rect x='110' y='890' width='860' height='460' fill='#0A0A0F'/>`
  let boards = ''
  for (let i = 0; i < 9; i++) boards += `M${150 + i * 96} 1350L${430 + i * 30} 896`
  for (let i = 0; i < 5; i++) boards += `M110 ${946 + i * i * 18 + i * 30}H970`
  s += `<path d='${boards}' stroke='#1E1E28' stroke-width='6'/>`
  s += `<ellipse cx='540' cy='952' rx='360' ry='36' fill='#FF6B4A' opacity='0.12'/>`
  // 摄影机（右前景剪影）+ 三脚架 + 监视器
  s += `<path d='M742 1350L820 1010M968 1350L884 1010M856 1350L852 1010' stroke='#050508' stroke-width='30' stroke-linecap='round'/>`
  s += `<rect x='700' y='806' width='300' height='196' rx='26' fill='#050508'/>`
  s += `<polygon points='700,856 596,806 596,1002 700,952' fill='#050508'/><rect x='556' y='842' width='44' height='124' rx='12' fill='#050508'/>`
  s += `<circle cx='578' cy='904' r='34' fill='#1E2A38'/><circle cx='578' cy='904' r='18' fill='#38BDF8' opacity='0.75'/><circle cx='570' cy='896' r='6' fill='#FFFFFF'/>`
  s += `<rect x='742' y='742' width='190' height='118' rx='14' fill='#050508'/><rect x='756' y='756' width='162' height='90' rx='8' fill='#2E3A4A'/>`
  s += `<circle cx='884' cy='786' r='17' fill='#F5EFE1'/><path d='M756 846l60-44 52 30 50-38v52H756Z' fill='#141C25'/>`
  s += `<circle cx='964' cy='846' r='13' fill='#E63A2E'/><circle cx='964' cy='846' r='26' fill='#E63A2E' opacity='0.3'/>`
  s += `<path d='M760 1002q-60 130 30 210t-10 138' stroke='#050508' stroke-width='13' fill='none'/>`
  // 导演椅（左前景）
  s += `<path d='M196 1350l70-330M420 1350l-70-330M226 1180h164M238 1090h140' stroke='#050508' stroke-width='24' stroke-linecap='round'/>`
  s += `<rect x='188' y='880' width='240' height='96' rx='14' fill='#5C2A22'/><rect x='188' y='880' width='240' height='96' rx='14' fill='none' stroke='#050508' stroke-width='9'/>`
  let chairTxt = ''
  for (let i = 0; i < 2; i++) chairTxt += `M${226 + i * 20} ${916 + i * 30}h${164 - i * 40}`
  s += `<path d='${chairTxt}' stroke='#F2F0EA' stroke-width='11' stroke-linecap='round' opacity='0.85'/>`
  s += `<rect x='196' y='1020' width='224' height='34' rx='12' fill='#3E1D17'/>`
  // 场记板（中下，斜放）
  s += `<g transform='rotate(-8 540 1160)'><rect x='404' y='1086' width='272' height='168' rx='14' fill='#111116'/><rect x='404' y='1086' width='272' height='168' rx='14' fill='none' stroke='#F2F0EA' stroke-width='6'/>`
  for (let i = 0; i < 6; i++) s += `<polygon points='${404 + i * 46},1086 ${450 + i * 46},1086 ${428 + i * 46},1128 ${404 + i * 46},1128' fill='${i % 2 ? '#111116' : '#F2F0EA'}'/>`
  let slate = ''
  for (let i = 0; i < 3; i++) slate += `M428 ${1164 + i * 30}h${150 - i * 34}`
  s += `<path d='${slate}' stroke='#F2F0EA' stroke-width='10' stroke-linecap='round' opacity='0.8'/></g>`
  // 沙袋与苹果箱
  s += `<rect x='128' y='1226' width='190' height='86' rx='38' fill='#23232E'/><rect x='760' y='1246' width='196' height='76' rx='36' fill='#23232E'/>`
  s += `<rect x='452' y='1262' width='176' height='88' fill='#3A2A1C'/><path d='M452 1306h176M540 1262v88' stroke='#241A10' stroke-width='9'/>`
  // 光漏（左上暖橙）
  s += `<polygon points='110,180 470,180 240,900 110,900' fill='#FF6B4A' opacity='0.13'/>`
  s += speck(130, 200, 820, 900, 90, 311, ['#F2F0EA', '#FF6B4A'], 1.2, 2.8, 0.5)
  // 胶片齿孔边（左右）
  for (const x of [0, 1016]) {
    s += `<rect x='${x}' y='0' width='64' height='1350' fill='#050508'/>`
    let perf = ''
    for (let y = 34; y < 1300; y += 76) perf += `<rect x='${x + 16}' y='${y}' width='32' height='44' rx='7' fill='#EDEDED'/>`
    s += perf
  }
  // 上下压暗留标题与演职员
  s += `<rect x='64' y='0' width='952' height='300' fill='#08080C' opacity='0.55'/>`
  s += `<rect x='64' y='1180' width='952' height='170' fill='#08080C' opacity='0.45'/>`
  return uri(W, H, s)
}

// ── 15. st-bokeh-night：夜街景深（前景虚焦光斑 + 中景街景）─────────
export function bokehNightArt(): string {
  const W = 1080, H = 1350
  let s = `<defs><linearGradient id='bg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1A140E'/><stop offset='0.55' stop-color='#12100D'/><stop offset='1' stop-color='#0A0806'/></linearGradient><radialGradient id='orb' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#F4DFB4' stop-opacity='0.85'/><stop offset='0.7' stop-color='#E8A85C' stop-opacity='0.4'/><stop offset='1' stop-color='#E8A85C' stop-opacity='0'/></radialGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#bg)'/>`
  s += speck(0, 0, W, 520, 80, 313, ['#F4DFB4', '#FFFFFF'], 1.2, 2.8, 0.7)
  // 远景楼群与塔
  s += skyline(-20, 640, 1120, 317, '#1E1812', ['#F4DFB4', '#E8A85C', '#BFD4EA'], 430)
  s += `<path d='M806 640l26-330 26 330Z' fill='#241B12'/><circle cx='832' cy='296' r='13' fill='#E8A85C'/><circle cx='832' cy='296' r='30' fill='#E8A85C' opacity='0.3'/>`
  // 中景店面（左排）
  const shops: [number, number, number, number][] = [[0, 520, 250, 330], [250, 560, 196, 290], [446, 596, 150, 254]]
  for (const [x, y, w, h] of shops) {
    s += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#241A10'/>`
    s += `<polygon points='${x - 6},${y} ${x + w + 6},${y} ${x + w - 18},${y - 40} ${x + 18},${y - 40}' fill='#120D08'/>`
    s += `<rect x='${x + 22}' y='${y + 78}' width='${w - 44}' height='${h - 122}' fill='#F4C87E'/>`
    s += `<path d='M${x + w / 2} ${y + 78}v${h - 122}M${x + 22} ${y + 78 + (h - 122) / 2}h${w - 44}' stroke='#241A10' stroke-width='9'/>`
    // 店内人影与吊灯
    s += `<circle cx='${x + w * 0.36}' cy='${y + h - 108}' r='19' fill='#3A2814'/><path d='M${x + w * 0.36 - 26} ${y + h - 44}q4-46 26-46t26 46Z' fill='#3A2814'/>`
    s += `<circle cx='${x + w * 0.68}' cy='${y + 118}' r='15' fill='#FFF3C4'/>`
    // 招牌
    s += `<rect x='${x + 16}' y='${y + 16}' width='${w - 32}' height='42' fill='#120D08'/>`
    let gl = ''
    for (let i = 0; i < 4; i++) {
      const gx = x + 34 + i * ((w - 68) / 4)
      gl += `M${r1(gx)} ${y + 32}h28M${r1(gx + 14)} ${y + 22}v28`
    }
    s += `<path d='${gl}' stroke='#F4DFB4' stroke-width='5.5' stroke-linecap='round'/>`
  }
  // 右侧路灯列（景深递减）
  const lamps: [number, number, number][] = [[962, 470, 34], [884, 560, 27], [822, 636, 21], [776, 696, 16]]
  for (const [x, y, r] of lamps) {
    s += `<path d='M${x} 900V${y}' stroke='#0A0806' stroke-width='${Math.round(r * 0.5)}'/>`
    s += `<circle cx='${x}' cy='${y}' r='${r * 2.6}' fill='url(#orb)'/>`
    s += `<circle cx='${x}' cy='${y}' r='${r}' fill='#FFE9A8'/>`
  }
  // 电车线
  s += `<path d='M0 430Q540 510 1080 452M0 486Q560 566 1080 512' stroke='#0A0806' stroke-width='6' fill='none' opacity='0.85'/>`
  // 湿街面与倒影
  s += `<rect x='0' y='850' width='1080' height='500' fill='#0D0A07'/>`
  s += streaks(20, 866, 560, 300, 56, 331, '#F4C87E', 0.3, 52, 0, 7)
  s += streaks(640, 866, 420, 300, 42, 337, '#E8A85C', 0.28, 48, 0, 6)
  s += streaks(20, 866, 1040, 380, 60, 347, '#BFD4EA', 0.16, 46, 0, 5)
  let cobble = ''
  for (let i = 0; i < 7; i++) cobble += `M0 ${892 + i * i * 11 + i * 26}H1080`
  s += `<path d='${cobble}' stroke='#000000' stroke-width='5' opacity='0.55'/>`
  // 撑伞行人（中景焦点）
  s += `<path d='M540 764a118 118 0 0 1 236 0q-29-23-59 0-29-23-59 0-29-23-59 0-30-23-59 0Z' fill='#7E96B8'/>`
  s += `<path d='M658 764v104q0 28-30 26' stroke='#0A0806' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='658' cy='812' r='33' fill='#14100C' stroke='#E8A85C' stroke-width='4' stroke-opacity='0.55'/><path d='M616 1032q4-186 42-186t42 186l-25-114-17 114Z' fill='#14100C' stroke='#E8A85C' stroke-width='4' stroke-opacity='0.45'/>`
  s += `<ellipse cx='658' cy='1046' rx='98' ry='15' fill='#7E96B8' opacity='0.4'/>`
  s += streaks(0, 60, W, 980, 170, 349, '#E8EEF7', 0.22, 52, -0.13, 2.2)
  // 前景虚焦光斑（只在边缘，不抢主体）
  const orbs: [number, number, number][] = [[-40, 180, 150], [1120, 120, 170], [1060, 560, 120], [-60, 640, 110], [150, 60, 84], [940, 330, 76]]
  for (const [cx, cy, r] of orbs) {
    s += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='url(#orb)'/>`
    s += `<circle cx='${cx}' cy='${cy}' r='${Math.round(r * 0.62)}' fill='none' stroke='#F4DFB4' stroke-width='3' opacity='0.35'/>`
  }
  // 底部压暗留标题
  s += `<rect x='0' y='1010' width='1080' height='340' fill='#080605' opacity='0.62'/>`
  return uri(W, H, s)
}
