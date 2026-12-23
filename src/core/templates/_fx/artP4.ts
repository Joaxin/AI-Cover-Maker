// src/core/templates/_fx/artP4.ts
// 第4组打磨（video/retro/quotes/minimal/pixel）新增 SVG 主体：每张一个具体物件/场景，
// 走 image 元素 data URI 通道。颜色由调用方按默认 preset 色板传入，preset 均同色族。
// 单幅输出目标 10–60KB：细节靠循环生成的纹理/网点/砖缝/星点/缝线撑起三层密度。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 细颗粒：纸面/墙面/夜空的底纹层 */
function grain(w: number, h: number, n: number, color: string, seed: number, op = 0.16, rMax = 2.2): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(rnd() * w)}' cy='${r1(rnd() * h)}' r='${r1(0.7 + rnd() * rMax)}' fill='${color}' opacity='${r1(op * (0.4 + rnd()))}'/>`
  return s
}
/** 四芒星（贴纸/霓虹/夜空点缀，替代符号字形） */
function spark(cx: number, cy: number, r: number, color: string, op = 1): string {
  const q = r * 0.22
  return `<path d='M${cx} ${cy - r} L${r1(cx + q)} ${r1(cy - q)} L${cx + r} ${cy} L${r1(cx + q)} ${r1(cy + q)} L${cx} ${cy + r} L${r1(cx - q)} ${r1(cy + q)} L${cx - r} ${cy} L${r1(cx - q)} ${r1(cy - q)} Z' fill='${color}' opacity='${op}'/>`
}
function sparkField(w: number, h: number, n: number, color: string, seed: number, rMax = 16): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) s += spark(r1(20 + rnd() * (w - 40)), r1(20 + rnd() * (h - 40)), r1(5 + rnd() * rMax), color, r1(0.35 + rnd() * 0.6))
  return s
}
/** 斜排线（阴影/印刷感） */
function hatch(x: number, y: number, w: number, h: number, gap: number, color: string, op = 0.3, sw = 2): string {
  let s = ''
  for (let d = -h; d < w; d += gap) {
    const x1 = x + Math.max(0, d), y1 = y + Math.max(0, -d)
    const x2 = x + Math.min(w, d + h), y2 = y + Math.min(h, h - Math.max(0, d + h - w))
    if (x2 > x1) s += `<line x1='${r1(x1)}' y1='${r1(y1)}' x2='${r1(x2)}' y2='${r1(y2)}' stroke='${color}' stroke-width='${sw}' opacity='${op}'/>`
  }
  return s
}
/** 砖墙缝线 */
function bricks(w: number, h: number, bw: number, bh: number, color: string, op = 0.14): string {
  let s = ''
  for (let y = 0, row = 0; y <= h; y += bh, row++) {
    s += `<line x1='0' y1='${y}' x2='${w}' y2='${y}' stroke='${color}' stroke-width='2' opacity='${op}'/>`
    for (let x = row % 2 ? bw / 2 : 0; x <= w; x += bw) s += `<line x1='${x}' y1='${y}' x2='${x}' y2='${y + bh}' stroke='${color}' stroke-width='2' opacity='${op}'/>`
  }
  return s
}
/** 半调网点：半径由 fn(x,y) 决定（0–1），做明暗塑造 */
function halftone(x0: number, y0: number, w: number, h: number, gap: number, color: string, fn: (u: number, v: number) => number, op = 0.9): string {
  let s = ''
  for (let y = y0 + gap / 2; y < y0 + h; y += gap) for (let x = x0 + gap / 2; x < x0 + w; x += gap) {
    const t = fn((x - x0) / w, (y - y0) / h)
    if (t > 0.04) s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(Math.min(gap * 0.52, t * gap * 0.62))}' fill='${color}' opacity='${op}'/>`
  }
  return s
}
/** 像素精灵：字符网格 → 方块（不平滑化） */
function pxSprite(rows: string[], pal: Record<string, string>, ox: number, oy: number, s: number): string {
  let out = ''
  rows.forEach((row, y) => { [...row].forEach((c, x) => { const f = pal[c]; if (f) out += `<rect x='${ox + x * s}' y='${oy + y * s}' width='${s}' height='${s}' fill='${f}'/>` }) })
  return out
}
/** 像素底纹：棋盘抖动 */
function pxDither(w: number, h: number, cell: number, color: string, seed: number, op = 0.5): string {
  const rnd = seeded(seed); let s = ''
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) if (rnd() > 0.62) s += `<rect x='${x}' y='${y}' width='${cell}' height='${cell}' fill='${color}' opacity='${r1(op * rnd())}'/>`
  return s
}

// ── A. hy-chrome-y2k：铬字雕塑加深场景 ─────────────────────────
// 拱形展墙 + 棋盘地面 + 粉铬立体 Y 字雕塑（多层反射条纹）+ 铬球/光盘/星芒贴纸。
export function chromeSceneArt(ink: string, a: string, b: string): string {
  let s = grain(1080, 1080, 260, b, 41, 0.1, 1.8)
  // 展墙拱门与贴纸格
  s += `<path d='M560 980 L560 430 A250 250 0 0 1 1060 430 L1060 980 Z' fill='#FFFFFF' opacity='0.34'/>`
  s += `<path d='M600 980 L600 450 A210 210 0 0 1 1020 450 L1020 980' fill='none' stroke='${b}' stroke-width='3' opacity='0.4'/>`
  for (let x = 84; x < 520; x += 54) for (let y = 400; y < 940; y += 54) s += `<circle cx='${x}' cy='${y}' r='3' fill='${b}' opacity='0.22'/>`
  // 棋盘地面（透视）
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
    const y0 = 884 + j * 48, y1 = y0 + 48, skew = (j) * 26
    const x0 = 60 + i * 112 - skew, x1 = x0 + 112
    if ((i + j) % 2 === 0) s += `<path d='M${x0} ${y0} L${x1} ${y0} L${x1 - 26} ${y1} L${x0 - 26} ${y1} Z' fill='${ink}' opacity='${0.1 + j * 0.045}'/>`
  }
  s += `<line x1='40' y1='884' x2='1040' y2='884' stroke='${ink}' stroke-width='3' opacity='0.35'/>`
  // 基座
  s += `<path d='M640 884 L980 884 L940 800 L680 800 Z' fill='${ink}' opacity='0.88'/>`
  s += `<rect x='680' y='776' width='260' height='26' fill='${b}'/>`
  for (let x = 700; x < 930; x += 28) s += `<line x1='${x}' y1='812' x2='${x - 8}' y2='872' stroke='#FFFFFF' stroke-width='3' opacity='0.28'/>`
  // 立体 Y 字雕塑：挤出层 + 正面铬面 + 反射条纹
  const yPath = 'M668 380 L758 380 L810 500 L862 380 L952 380 L856 590 L856 776 L764 776 L764 590 Z'
  for (let i = 5; i >= 1; i--) s += `<path d='${yPath}' fill='${b}' opacity='${0.32 + i * 0.1}' transform='translate(${i * 9} ${i * 7})'/>`
  s += `<path d='${yPath}' fill='${a}' stroke='${ink}' stroke-width='5'/>`
  s += `<clipPath id='yc'><path d='${yPath}'/></clipPath><g clip-path='url(#yc)'>`
  const bands: Array<[number, string, number]> = [[392, '#FFFFFF', 0.85], [438, '#FBDCE8', 0.9], [486, b, 0.55], [528, '#FFFFFF', 0.95], [566, a, 0.8], [612, ink, 0.34], [656, '#FFFFFF', 0.8], [706, '#F6C3D4', 0.9], [748, b, 0.5]]
  for (const [y, c, o] of bands) s += `<path d='M620 ${y + 60} L1000 ${y - 40} L1000 ${y - 8} L620 ${y + 92} Z' fill='${c}' opacity='${o}'/>`
  s += hatch(640, 360, 360, 430, 17, '#FFFFFF', 0.13, 3)
  s += `</g><path d='${yPath}' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M688 404 L740 404 L792 512' fill='none' stroke='#FFFFFF' stroke-width='13' stroke-linecap='round' opacity='0.9'/>`
  // 铬球（带环境反射带）与光盘
  const ball = (cx: number, cy: number, r: number) => {
    let g = `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${a}' stroke='${ink}' stroke-width='4'/>`
    g += `<clipPath id='b${cx}'><circle cx='${cx}' cy='${cy}' r='${r}'/></clipPath><g clip-path='url(#b${cx})'>`
    g += `<rect x='${cx - r}' y='${cy - r}' width='${r * 2}' height='${r * 0.52}' fill='#FFFFFF' opacity='0.85'/>`
    g += `<rect x='${cx - r}' y='${cy - r * 0.1}' width='${r * 2}' height='${r * 0.3}' fill='${b}' opacity='0.65'/>`
    g += `<rect x='${cx - r}' y='${cy + r * 0.42}' width='${r * 2}' height='${r * 0.6}' fill='${ink}' opacity='0.4'/>`
    g += hatch(cx - r, cy - r, r * 2, r * 2, 11, '#FFFFFF', 0.14, 2.4) + '</g>'
    g += `<ellipse cx='${cx - r * 0.36}' cy='${cy - r * 0.44}' rx='${r * 0.3}' ry='${r * 0.16}' fill='#FFFFFF' transform='rotate(-28 ${cx - r * 0.36} ${cy - r * 0.44})'/>`
    return g
  }
  s += ball(452, 742, 104) + ball(972, 700, 58) + ball(150, 852, 44)
  s += `<ellipse cx='452' cy='858' rx='118' ry='18' fill='${ink}' opacity='0.2'/><ellipse cx='810' cy='892' rx='210' ry='20' fill='${ink}' opacity='0.22'/>`
  const cd = (cx: number, cy: number, r: number) => {
    let g = `<circle cx='${cx}' cy='${cy}' r='${r}' fill='#FFFFFF' opacity='0.55' stroke='${b}' stroke-width='3'/>`
    for (let i = 1; i < 6; i++) g += `<circle cx='${cx}' cy='${cy}' r='${r1(r * i / 6)}' fill='none' stroke='${a}' stroke-width='2' opacity='${0.25 + i * 0.1}'/>`
    g += `<circle cx='${cx}' cy='${cy}' r='${r * 0.18}' fill='#FFFFFF' stroke='${ink}' stroke-width='3'/>`
    g += `<path d='M${cx} ${cy} L${cx + r * 0.72} ${cy - r * 0.7} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z' fill='${a}' opacity='0.4'/>`
    return g
  }
  s += cd(196, 540, 92) + cd(986, 330, 64)
  // 贴纸星芒与小标签
  s += spark(560, 330, 46, '#FFFFFF') + spark(560, 330, 46, b, 0.25) + spark(120, 700, 34, a) + spark(1006, 560, 38, '#FFFFFF', 0.9) + spark(330, 420, 26, b, 0.8)
  s += sparkField(1080, 760, 26, b, 7, 13)
  for (let i = 0; i < 7; i++) s += `<rect x='${110 + i * 8}' y='${946 - i * 4}' width='120' height='34' rx='17' fill='none' stroke='${b}' stroke-width='2.5' opacity='${0.5 - i * 0.05}' transform='rotate(-6 170 963)'/>`
  return uri(1080, 1080, s)
}

// ── video：反应脸默认插画（圆内，抱头大笑） ────────────────────
export function faceShockArt(ink: string, accent: string, pop: string): string {
  let s = `<circle cx='280' cy='280' r='272' fill='${pop}'/>`
  s += halftone(8, 8, 544, 544, 26, accent, (u, v) => Math.max(0, Math.hypot(u - 0.5, v - 0.5) - 0.34) * 1.5, 0.32)
  // 肩/衣领
  s += `<path d='M96 552 C120 452 190 420 280 420 C370 420 440 452 464 552 Z' fill='${accent}'/>`
  s += hatch(110, 440, 340, 110, 15, ink, 0.18, 3)
  s += `<path d='M226 424 L280 492 L334 424 L306 414 L280 446 L254 414 Z' fill='${pop}'/>`
  // 脸
  s += `<ellipse cx='280' cy='272' rx='152' ry='168' fill='#FFD9B0' stroke='${ink}' stroke-width='7'/>`
  s += `<path d='M128 250 C116 120 196 66 280 66 C372 66 444 128 432 252 C410 168 356 138 280 140 C204 138 150 170 128 250 Z' fill='${ink}'/>`
  for (let i = 0; i < 26; i++) { const x = 150 + i * 10.4; s += `<path d='M${r1(x)} ${r1(96 + Math.abs(i - 13) * 4.6)} q6 34 -4 62' stroke='${pop}' stroke-width='3.4' fill='none' opacity='0.32'/>` }
  // 眉眼：瞪大
  s += `<path d='M176 226 q34 -26 66 -6 M318 220 q32 -20 66 6' stroke='${ink}' stroke-width='11' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='212' cy='272' rx='34' ry='42' fill='#FFFFFF' stroke='${ink}' stroke-width='6'/><ellipse cx='348' cy='272' rx='34' ry='42' fill='#FFFFFF' stroke='${ink}' stroke-width='6'/>`
  s += `<circle cx='220' cy='282' r='13' fill='${ink}'/><circle cx='340' cy='282' r='13' fill='${ink}'/><circle cx='225' cy='277' r='4.5' fill='#FFF'/><circle cx='345' cy='277' r='4.5' fill='#FFF'/>`
  // 腮红与汗滴
  s += `<ellipse cx='168' cy='348' rx='34' ry='18' fill='${accent}' opacity='0.55'/><ellipse cx='392' cy='348' rx='34' ry='18' fill='${accent}' opacity='0.55'/>`
  for (const [x, y, r] of [[96, 190, 20], [470, 170, 24], [452, 300, 16], [104, 330, 15]] as const)
    s += `<path d='M${x} ${y - r} C${x + r * 0.8} ${y + r * 0.2} ${x + r * 0.62} ${y + r} ${x} ${y + r} C${x - r * 0.62} ${y + r} ${x - r * 0.8} ${y + r * 0.2} ${x} ${y - r} Z' fill='#7FD6F5' stroke='${ink}' stroke-width='4'/>`
  // 大张的嘴
  s += `<ellipse cx='280' cy='392' rx='58' ry='66' fill='#7A1F2B' stroke='${ink}' stroke-width='7'/>`
  s += `<path d='M228 356 h104 v26 c-34 14 -70 14 -104 0 Z' fill='#FFFFFF'/>`
  s += `<ellipse cx='280' cy='432' rx='36' ry='20' fill='#E86A7A'/>`
  // 双手扶脸
  for (const dir of [-1, 1]) {
    const cx = 280 + dir * 168
    s += `<ellipse cx='${cx}' cy='368' rx='44' ry='78' fill='#FFD9B0' stroke='${ink}' stroke-width='6' transform='rotate(${dir * 14} ${cx} 368)'/>`
    for (let i = 0; i < 4; i++) s += `<path d='M${cx - 26 + i * 17} ${316 + Math.abs(i - 1.5) * 8} q${dir * 4} 52 ${dir * 10} 96' stroke='${ink}' stroke-width='4' fill='none' opacity='0.55'/>`
  }
  s += spark(84, 96, 30, accent) + spark(486, 92, 24, ink, 0.8) + spark(500, 452, 20, accent, 0.85)
  s += grain(560, 560, 180, ink, 13, 0.08, 1.6)
  return uri(560, 560, s)
}

/** 箭头贴纸（替代 →/↘ 符号字形）：粗箭头 + 速度线 */
export function arrowArt(color: string, ink: string): string {
  let s = ''
  for (let i = 0; i < 86; i++) { const y = 4 + i * 1.24; s += `<line x1='${r1(4 + (i % 5) * 9)}' y1='${r1(y)}' x2='${r1(52 + (i % 7) * 6)}' y2='${r1(y)}' stroke='${ink}' stroke-width='3' opacity='${r1(0.14 + (i % 4) * 0.07)}' stroke-linecap='round'/>` }
  s += `<path d='M18 42 L84 42 L84 16 L140 55 L84 94 L84 68 L18 68 Z' fill='${color}' stroke='${ink}' stroke-width='6' stroke-linejoin='round'/>`
  s += hatch(24, 46, 56, 20, 8, '#FFFFFF', 0.5, 3)
  s += `<path d='M92 30 L126 55 L92 80' fill='none' stroke='#FFFFFF' stroke-width='7' opacity='0.75'/>`
  return uri(150, 110, s)
}

// ── video：VLOG 默认生活场景（窗台猫 + 小葱 + 搬家箱） ──────────
export function vlogRoomArt(ink: string, accent: string, dim: string): string {
  let s = `<rect width='720' height='640' fill='#FBEED3'/>`
  s += bricks(720, 470, 118, 54, dim, 0.1)
  // 窗：晴天、楼对面、晾衣绳
  s += `<rect x='66' y='52' width='392' height='356' fill='#BFE3F2' stroke='${ink}' stroke-width='10'/>`
  s += `<circle cx='392' cy='128' r='40' fill='#FFD166' stroke='${ink}' stroke-width='5'/>`
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1='${r1(392 + Math.cos(a) * 52)}' y1='${r1(128 + Math.sin(a) * 52)}' x2='${r1(392 + Math.cos(a) * 68)}' y2='${r1(128 + Math.sin(a) * 68)}' stroke='${accent}' stroke-width='5' stroke-linecap='round'/>` }
  s += `<path d='M66 408 L66 300 L150 300 L150 408 M150 408 L150 262 L268 262 L268 408 M268 408 L268 322 L458 322 L458 408 Z' fill='#8FB6C9'/>`
  for (let i = 0; i < 42; i++) { const x = 84 + (i % 7) * 52, y = 282 + Math.floor(i / 7) * 20; s += `<rect x='${x}' y='${y}' width='22' height='13' fill='#FFF6E0' opacity='${0.5 + (i % 3) * 0.2}'/>` }
  s += `<path d='M66 196 Q262 246 458 188' stroke='${ink}' stroke-width='4' fill='none'/>`
  const cloth: Array<[number, string]> = [[120, accent], [196, '#FFFFFF'], [272, '#7FB069'], [348, '#FFD166']]
  for (const [x, c] of cloth) { s += `<path d='M${x} ${208 - Math.abs(x - 262) * 0.08} h58 v74 q-29 14 -58 0 Z' fill='${c}' stroke='${ink}' stroke-width='4'/>`; s += hatch(x + 4, 216, 50, 58, 9, ink, 0.12, 2) }
  s += `<line x1='262' y1='52' x2='262' y2='408' stroke='${ink}' stroke-width='8'/><line x1='66' y1='230' x2='458' y2='230' stroke='${ink}' stroke-width='6' opacity='0.7'/>`
  s += `<rect x='48' y='408' width='428' height='20' fill='${ink}'/>`
  // 窗台小葱盆
  s += `<path d='M96 408 L112 356 h76 l16 52 Z' fill='${accent}' stroke='${ink}' stroke-width='5'/>`
  for (let i = 0; i < 15; i++) { const x = 118 + i * 4.6, hh = 62 + (i % 5) * 13; s += `<path d='M${r1(x)} 358 Q${r1(x + (i - 7) * 3.4)} ${358 - hh * 0.6} ${r1(x + (i - 7) * 6)} ${358 - hh}' stroke='#2F9E44' stroke-width='5' fill='none' stroke-linecap='round'/>` }
  // 猫（窗台右侧，尾巴垂下）
  s += `<ellipse cx='368' cy='372' rx='74' ry='38' fill='${ink}'/>`
  s += `<circle cx='434' cy='344' r='36' fill='${ink}'/><path d='M408 322 L402 288 L432 308 M446 310 L466 284 L468 320 Z' fill='${ink}'/>`
  s += `<circle cx='424' cy='342' r='5' fill='#FFD166'/><circle cx='448' cy='342' r='5' fill='#FFD166'/>`
  s += `<path d='M300 386 q-44 34 -30 78 q6 20 26 14' stroke='${ink}' stroke-width='17' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 18; i++) s += `<path d='M${318 + i * 6} ${352 + (i % 4) * 9} q10 12 4 26' stroke='#FFFFFF' stroke-width='3' fill='none' opacity='0.24'/>`
  // 地面、地毯、搬家箱、台灯
  s += `<rect y='470' width='720' height='170' fill='#E4C79A'/>`
  for (let x = -80; x < 760; x += 92) s += `<line x1='${x}' y1='640' x2='${x + 130}' y2='470' stroke='${dim}' stroke-width='3' opacity='0.4'/>`
  s += `<ellipse cx='330' cy='566' rx='252' ry='52' fill='${accent}' opacity='0.82'/><ellipse cx='330' cy='566' rx='196' ry='36' fill='none' stroke='#FFFFFF' stroke-width='5' stroke-dasharray='16 12' opacity='0.8'/>`
  s += `<rect x='520' y='392' width='158' height='128' fill='#C89B6A' stroke='${ink}' stroke-width='6'/><path d='M520 392 L599 344 L678 392 M599 344 v176' stroke='${ink}' stroke-width='5' fill='none'/>`
  s += hatch(528, 400, 142, 112, 13, ink, 0.12, 2.4)
  s += `<rect x='548' y='430' width='102' height='44' fill='#FFF6E0' stroke='${ink}' stroke-width='4'/>`
  for (let i = 0; i < 3; i++) s += `<line x1='560' y1='${444 + i * 12}' x2='${630 - i * 18}' y2='${444 + i * 12}' stroke='${ink}' stroke-width='4' opacity='0.6'/>`
  s += `<path d='M560 128 L616 128 L640 206 L536 206 Z' fill='#FFD166' stroke='${ink}' stroke-width='6'/><line x1='588' y1='206' x2='588' y2='392' stroke='${ink}' stroke-width='8'/><path d='M536 392 h104' stroke='${ink}' stroke-width='10' stroke-linecap='round'/>`
  for (let i = 0; i < 20; i++) { const a = -0.4 + i * 0.16; s += `<line x1='${r1(588 + Math.cos(a + Math.PI / 2) * 66)}' y1='${r1(214 + Math.sin(a + Math.PI / 2) * 10)}' x2='${r1(588 + Math.cos(a + Math.PI / 2) * 118)}' y2='${r1(214 + Math.sin(a + Math.PI / 2) * 118)}' stroke='#FFD166' stroke-width='4' opacity='0.35'/>` }
  s += grain(720, 640, 320, ink, 23, 0.07, 1.7)
  return uri(720, 640, s)
}

// ── video：悬念案件板（照片/指纹/红线） ────────────────────────
export function caseBoardArt(red: string, ink: string, dim: string): string {
  let s = `<rect x='8' y='8' width='544' height='344' fill='#17130F' stroke='${dim}' stroke-width='4'/>`
  s += grain(560, 360, 260, ink, 31, 0.1, 1.6)
  const photo = (x: number, y: number, rot: number, kind: number) => {
    let g = `<g transform='rotate(${rot} ${x + 70} ${y + 80})'><rect x='${x}' y='${y}' width='140' height='164' fill='#EDE6D6'/>`
    g += `<rect x='${x + 12}' y='${y + 12}' width='116' height='106' fill='#2A2620'/>`
    if (kind === 0) { g += `<circle cx='${x + 70}' cy='${y + 52}' r='24' fill='${dim}'/><path d='M${x + 30} ${y + 118} q40 -44 80 0 Z' fill='${dim}'/>` }
    else if (kind === 1) { g += `<path d='M${x + 18} ${y + 118} L${x + 52} ${y + 44} L${x + 84} ${y + 92} L${x + 104} ${y + 58} L${x + 124} ${y + 118} Z' fill='${dim}'/><circle cx='${x + 100}' cy='${y + 36}' r='11' fill='${ink}' opacity='0.8'/>` }
    else { for (let i = 0; i < 5; i++) g += `<rect x='${x + 22 + i * 20}' y='${y + 34 + (i % 3) * 18}' width='13' height='${84 - (i % 3) * 18}' fill='${dim}' opacity='${0.55 + i * 0.09}'/>` }
    g += hatch(x + 12, y + 12, 116, 106, 9, ink, 0.1, 1.6)
    for (let i = 0; i < 3; i++) g += `<line x1='${x + 18}' y1='${y + 134 + i * 11}' x2='${x + 112 - i * 24}' y2='${y + 134 + i * 11}' stroke='#3A342A' stroke-width='4' opacity='0.65'/>`
    g += `<circle cx='${x + 70}' cy='${y + 8}' r='9' fill='${red}'/></g>`
    return g
  }
  s += photo(36, 44, -5, 0) + photo(212, 30, 3, 1) + photo(388, 52, -3, 2)
  // 红线连接
  s += `<path d='M106 52 L282 38 L458 60 L282 150 L106 52 M282 150 L458 60' stroke='${red}' stroke-width='3.5' fill='none' opacity='0.85'/>`
  // 指纹卡
  s += `<rect x='70' y='238' width='180' height='96' fill='#EDE6D6' transform='rotate(-2 160 286)'/>`
  for (let i = 0; i < 9; i++) s += `<path d='M${118 + i * 4} ${306 - i * 3} a${34 - i * 3.2} ${30 - i * 2.8} 0 1 1 ${68 - i * 6.4} 0' fill='none' stroke='#3A342A' stroke-width='3' opacity='${0.85 - i * 0.06}'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='196' y1='${258 + i * 17}' x2='${238 - i * 9}' y2='${258 + i * 17}' stroke='#3A342A' stroke-width='4' opacity='0.6'/>`
  // 便签与涂黑条
  s += `<rect x='300' y='226' width='210' height='110' fill='#F5D90A' opacity='0.92' transform='rotate(2 405 281)'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='322' y1='${254 + i * 21}' x2='${478 - i * 34}' y2='${250 + i * 21}' stroke='#3A342A' stroke-width='5' opacity='0.75'/>`
  s += `<rect x='318' y='292' width='128' height='24' fill='#0B0B0F' transform='rotate(2 382 304)'/>`
  s += spark(520, 300, 20, red, 0.9)
  return uri(560, 360, s)
}

// ── video：播客头像（主播戴耳机 / 嘉宾戴眼镜） ──────────────────
export function avatarArt(bg: string, accent: string, ink: string, guest: boolean): string {
  let s = `<circle cx='75' cy='75' r='73' fill='${accent}'/>`
  s += halftone(2, 2, 146, 146, 13, bg, (u, v) => Math.max(0, Math.hypot(u - 0.5, v - 0.5) - 0.3) * 1.6, 0.35)
  s += `<path d='M14 150 C22 112 48 100 75 100 C102 100 128 112 136 150 Z' fill='${bg}'/>`
  s += `<ellipse cx='75' cy='68' rx='34' ry='38' fill='#FFD9B0' stroke='${bg}' stroke-width='4'/>`
  if (!guest) {
    s += `<path d='M41 62 C38 26 58 16 75 16 C94 16 112 28 109 62 C100 38 88 32 75 32 C60 32 48 40 41 62 Z' fill='${bg}'/>`
    s += `<path d='M34 74 a41 41 0 0 1 82 0' fill='none' stroke='${ink}' stroke-width='8'/>`
    s += `<rect x='24' y='66' width='20' height='36' rx='8' fill='${ink}'/><rect x='106' y='66' width='20' height='36' rx='8' fill='${ink}'/>`
    s += `<path d='M116 100 q-4 22 -30 26' stroke='${ink}' stroke-width='6' fill='none'/><circle cx='82' cy='127' r='8' fill='${ink}'/>`
  } else {
    s += `<path d='M40 58 C44 22 106 22 110 58 L110 92 q-8 -34 -35 -36 q-27 2 -35 36 Z' fill='${bg}'/>`
    s += `<circle cx='60' cy='70' r='14' fill='none' stroke='${ink}' stroke-width='4.5'/><circle cx='91' cy='70' r='14' fill='none' stroke='${ink}' stroke-width='4.5'/><line x1='74' y1='70' x2='77' y2='70' stroke='${ink}' stroke-width='4.5'/>`
    s += `<circle cx='60' cy='71' r='3.6' fill='${bg}'/><circle cx='91' cy='71' r='3.6' fill='${bg}'/>`
  }
  if (!guest) s += `<circle cx='62' cy='70' r='4' fill='${bg}'/><circle cx='89' cy='70' r='4' fill='${bg}'/>`
  s += `<path d='M62 90 q13 10 26 0' stroke='${bg}' stroke-width='4.5' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='50' cy='84' rx='8' ry='5' fill='${accent}' opacity='0.7'/><ellipse cx='101' cy='84' rx='8' ry='5' fill='${accent}' opacity='0.7'/>`
  s += grain(150, 150, 90, bg, guest ? 53 : 47, 0.12, 1.3)
  return uri(150, 150, s)
}

// ── video：游戏竞技场锚点（右侧英雄剪影 + 擂台柱 + 碎片） ──────
export function gamingArenaArt(neon: string, neon2: string, ink: string): string {
  let s = ''
  // 远景擂台柱与拱门（右侧）
  for (const [x, h, o] of [[1330, 560, 0.35], [1500, 700, 0.5], [1680, 620, 0.42], [1830, 760, 0.55]] as const) {
    s += `<rect x='${x}' y='${1080 - h}' width='74' height='${h}' fill='#000000' opacity='${o}'/>`
    s += `<rect x='${x - 12}' y='${1064 - h}' width='98' height='26' fill='${neon}' opacity='${o}'/>`
    for (let y = 1080 - h + 50; y < 1040; y += 64) s += `<line x1='${x + 8}' y1='${y}' x2='${x + 66}' y2='${y}' stroke='${neon2}' stroke-width='3' opacity='${o * 0.7}'/>`
  }
  s += `<circle cx='1620' cy='330' r='215' fill='none' stroke='${neon}' stroke-width='5' opacity='0.4'/><circle cx='1620' cy='330' r='168' fill='none' stroke='${neon2}' stroke-width='3' stroke-dasharray='18 14' opacity='0.5'/>`
  // 地面透视线
  for (let i = 0; i < 10; i++) s += `<line x1='${1050 + i * 96}' y1='1080' x2='${1380 + i * 52}' y2='860' stroke='${neon2}' stroke-width='3' opacity='${0.12 + i * 0.03}'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='1020' y1='${884 + i * 46}' x2='1920' y2='${884 + i * 46}' stroke='${neon}' stroke-width='3' opacity='${0.1 + i * 0.05}'/>`
  // 英雄剪影：披风、剑、发光眼
  s += `<path d='M1546 470 C1468 570 1436 730 1452 884 L1540 812 L1602 884 L1668 800 L1752 884 C1768 706 1732 556 1658 470 C1624 444 1580 444 1546 470 Z' fill='#120826' stroke='${neon2}' stroke-width='5'/>`
  s += `<circle cx='1602' cy='420' r='52' fill='#0A0618' stroke='${neon2}' stroke-width='4'/>`
  s += `<path d='M1556 402 L1602 330 L1648 402 L1626 388 L1602 420 L1578 388 Z' fill='#0A0618' stroke='${neon}' stroke-width='4'/>`
  s += `<circle cx='1584' cy='424' r='7' fill='${neon2}'/><circle cx='1622' cy='424' r='7' fill='${neon2}'/>`
  s += `<path d='M1672 566 L1806 424 L1834 446 L1708 604 Z' fill='${neon2}' opacity='0.88'/><path d='M1806 424 L1858 372 L1834 446 Z' fill='${ink}'/>`
  s += `<rect x='1636' y='586' width='66' height='18' fill='${neon}' transform='rotate(48 1669 595)'/>`
  s += hatch(1506, 520, 190, 340, 19, neon, 0.16, 3)
  // 碎片与火花
  const rnd = seeded(61)
  for (let i = 0; i < 90; i++) { const x = 1080 + rnd() * 800, y = 180 + rnd() * 780, r = 3 + rnd() * 11; s += `<path d='M${r1(x)} ${r1(y - r)} L${r1(x + r)} ${r1(y + r)} L${r1(x - r)} ${r1(y + r)} Z' fill='${i % 3 ? neon : neon2}' opacity='${r1(0.25 + rnd() * 0.65)}'/>` }
  s += sparkField(1920, 700, 22, neon2, 67, 15)
  return uri(1920, 1080, s)
}

// ── video：播客徽标录音麦（防喷罩/减震架/线缆） ────────────────
export function studioMicArt(ink: string, accent: string, bg: string): string {
  let s = grain(400, 380, 200, ink, 71, 0.09, 1.5)
  // 声波弧
  for (let i = 0; i < 5; i++) {
    s += `<path d='M${84 - i * 18} ${120 + i * 8} a${86 + i * 20} ${86 + i * 20} 0 0 0 0 ${140 - i * 16}' fill='none' stroke='${accent}' stroke-width='5' opacity='${0.75 - i * 0.13}' stroke-linecap='round'/>`
    s += `<path d='M${316 + i * 18} ${120 + i * 8} a${86 + i * 20} ${86 + i * 20} 0 0 1 0 ${140 - i * 16}' fill='none' stroke='${accent}' stroke-width='5' opacity='${0.75 - i * 0.13}' stroke-linecap='round'/>`
  }
  // 防喷罩
  s += `<circle cx='128' cy='168' r='76' fill='${ink}' opacity='0.1'/><circle cx='128' cy='168' r='76' fill='none' stroke='${ink}' stroke-width='6'/>`
  s += halftone(58, 98, 140, 140, 13, ink, (u, v) => Math.hypot(u - 0.5, v - 0.5) < 0.48 ? 0.75 : 0, 0.4)
  s += `<path d='M196 216 q44 26 62 8' stroke='${ink}' stroke-width='7' fill='none'/>`
  // 麦克风本体 + 网罩
  s += `<rect x='252' y='52' width='96' height='196' rx='48' fill='${accent}' stroke='${ink}' stroke-width='6'/>`
  s += `<clipPath id='mc'><rect x='252' y='52' width='96' height='196' rx='48'/></clipPath><g clip-path='url(#mc)'>`
  for (let y = 66; y < 160; y += 13) s += `<line x1='252' y1='${y}' x2='348' y2='${y}' stroke='${bg}' stroke-width='4' opacity='0.65'/>`
  for (let x = 266; x < 348; x += 13) s += `<line x1='${x}' y1='52' x2='${x}' y2='164' stroke='${bg}' stroke-width='3' opacity='0.4'/>`
  s += `<rect x='252' y='164' width='96' height='14' fill='${ink}'/></g>`
  s += `<circle cx='300' cy='206' r='11' fill='${bg}' stroke='${ink}' stroke-width='4'/>`
  // 减震架与支架线缆
  s += `<path d='M228 118 a84 96 0 0 0 144 0' fill='none' stroke='${ink}' stroke-width='7'/>`
  for (const [x1, y1, x2, y2] of [[238, 96, 258, 130], [362, 96, 342, 130], [232, 168, 254, 188], [368, 168, 346, 188]] as const)
    s += `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' stroke='${ink}' stroke-width='4' opacity='0.7'/>`
  s += `<line x1='300' y1='248' x2='300' y2='330' stroke='${ink}' stroke-width='11'/><path d='M238 344 h124' stroke='${ink}' stroke-width='13' stroke-linecap='round'/>`
  s += `<path d='M322 252 q52 40 22 84 q-16 24 30 26' stroke='${ink}' stroke-width='6' fill='none' opacity='0.75'/>`
  s += spark(356, 44, 18, accent) + spark(52, 300, 14, ink, 0.6)
  return uri(400, 380, s)
}

// ── video：播客单集通勤车窗（拉环/耳机线/窗外灯） ──────────────
export function commuteArt(accent: string, ink: string, dim: string): string {
  let s = `<rect x='10' y='10' width='300' height='420' rx='26' fill='#0E2233' stroke='${dim}' stroke-width='5'/>`
  const rnd = seeded(73)
  for (let i = 0; i < 130; i++) { const x = 24 + rnd() * 272, y = 30 + rnd() * 330; s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(8 + rnd() * 42)}' height='4' fill='${i % 4 ? accent : ink}' opacity='${r1(0.2 + rnd() * 0.75)}'/>` }
  s += `<path d='M10 356 L96 286 L168 330 L238 272 L310 322 L310 430 L10 430 Z' fill='#081521'/>`
  for (let i = 0; i < 36; i++) s += `<rect x='${24 + (i % 9) * 32}' y='${330 + Math.floor(i / 9) * 24}' width='13' height='9' fill='${accent}' opacity='${0.45 + (i % 3) * 0.22}'/>`
  s += `<line x1='160' y1='10' x2='160' y2='430' stroke='${dim}' stroke-width='7' opacity='0.8'/>`
  // 拉环
  s += `<line x1='160' y1='430' x2='160' y2='478' stroke='${ink}' stroke-width='7'/><path d='M118 478 h84 l-14 62 h-56 Z' fill='none' stroke='${accent}' stroke-width='11' stroke-linejoin='round'/>`
  // 耳机与线
  s += `<path d='M52 452 q-30 58 22 84 q44 22 84 -6' stroke='${ink}' stroke-width='6' fill='none'/>`
  s += `<circle cx='52' cy='446' r='17' fill='${accent}' stroke='${ink}' stroke-width='5'/><circle cx='248' cy='500' r='17' fill='${accent}' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M248 500 q34 30 8 54' stroke='${ink}' stroke-width='6' fill='none'/>`
  s += grain(320, 560, 160, ink, 79, 0.08, 1.4)
  return uri(320, 560, s)
}

// ── retro：Y2K 翻盖机 + 光盘 + 贴纸本 ───────────────────────────
export function flipPhoneArt(ink: string, accent: string, accent2: string): string {
  let s = grain(800, 300, 220, ink, 83, 0.07, 1.5)
  // 光盘（左后）
  const cd = (cx: number, cy: number, r: number) => {
    let g = `<circle cx='${cx}' cy='${cy}' r='${r}' fill='#FFFFFF' opacity='0.75' stroke='${accent2}' stroke-width='4'/>`
    for (let i = 1; i < 7; i++) g += `<circle cx='${cx}' cy='${cy}' r='${r1(r * i / 7)}' fill='none' stroke='${i % 2 ? accent : accent2}' stroke-width='3' opacity='${0.3 + i * 0.09}'/>`
    g += `<path d='M${cx} ${cy} L${cx + r * 0.8} ${cy - r * 0.6} A${r} ${r} 0 0 1 ${cx + r} ${cy + r * 0.2} Z' fill='${accent}' opacity='0.45'/>`
    g += `<circle cx='${cx}' cy='${cy}' r='${r * 0.2}' fill='#FFFFFF' stroke='${ink}' stroke-width='4'/>`
    return g
  }
  s += cd(150, 150, 128) + cd(688, 168, 96)
  // 翻盖机（中，微旋）
  s += `<g transform='rotate(-7 400 150)'>`
  s += `<rect x='318' y='18' width='164' height='150' rx='26' fill='${accent2}' stroke='${ink}' stroke-width='6'/>`
  s += `<rect x='340' y='42' width='120' height='92' rx='12' fill='#DFF6FF' stroke='${ink}' stroke-width='5'/>`
  s += halftone(346, 48, 108, 80, 12, accent, (u, v) => Math.max(0, 0.9 - Math.hypot(u - 0.7, v - 0.3)), 0.55)
  s += `<circle cx='400' cy='88' r='24' fill='${accent}' stroke='${ink}' stroke-width='4'/>` + spark(400, 88, 15, '#FFFFFF')
  s += `<rect x='306' y='164' width='188' height='22' rx='11' fill='${ink}'/>`
  s += `<rect x='318' y='182' width='164' height='112' rx='24' fill='${accent}' stroke='${ink}' stroke-width='6'/>`
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    s += `<rect x='${342 + c * 42}' y='${198 + r * 23}' width='32' height='16' rx='8' fill='#FFFFFF' opacity='0.92' stroke='${ink}' stroke-width='3'/>`
    s += `<circle cx='${358 + c * 42}' cy='${206 + r * 23}' r='3.4' fill='${ink}'/>`
  }
  s += `<path d='M482 60 q54 18 44 74' stroke='${ink}' stroke-width='7' fill='none'/><circle cx='526' cy='140' r='13' fill='${accent}' stroke='${ink}' stroke-width='5'/>`
  s += `</g>`
  // 贴纸星与吊坠
  s += spark(268, 52, 30, accent) + spark(556, 238, 26, accent2) + spark(96, 262, 20, ink, 0.7) + spark(742, 52, 22, accent)
  s += sparkField(800, 300, 20, accent, 89, 11)
  for (let i = 0; i < 8; i++) s += `<circle cx='${548 + i * 15}' cy='${66 + Math.sin(i * 0.9) * 16}' r='6' fill='${i % 2 ? accent : accent2}' stroke='${ink}' stroke-width='2.5'/>`
  return uri(800, 300, s)
}

// ── retro：蒸汽波棕榈 + 敞篷车剪影（叠在落日网格上） ────────────
export function vaporPalmsArt(neon: string, sun: string, ink: string): string {
  let s = sparkField(1080, 620, 42, ink, 97, 12)
  const palm = (x: number, baseY: number, h: number, dir: number) => {
    let g = `<path d='M${x} ${baseY} Q${x + dir * 34} ${baseY - h * 0.55} ${x + dir * 74} ${baseY - h}' stroke='#0D0820' stroke-width='30' fill='none' stroke-linecap='round'/>`
    for (let i = 0; i < 16; i++) s += `<line x1='${r1(x + dir * i * 4.4)}' y1='${r1(baseY - i * h / 16)}' x2='${r1(x + dir * i * 4.4 + 20)}' y2='${r1(baseY - i * h / 16 - 12)}' stroke='${neon}' stroke-width='3' opacity='0.4'/>`
    const tx = x + dir * 74, ty = baseY - h
    for (let i = 0; i < 11; i++) {
      const ang = (-168 + i * 16.5) * Math.PI / 180
      const len = 168 + (i % 4) * 34
      const ex = tx + Math.cos(ang) * len, ey = ty + Math.sin(ang) * len * 0.62 + 74
      g += `<path d='M${tx} ${ty} Q${r1(tx + Math.cos(ang) * len * 0.55)} ${r1(ty + Math.sin(ang) * len * 0.62 - 34)} ${r1(ex)} ${r1(ey)}' stroke='#0D0820' stroke-width='11' fill='none' stroke-linecap='round'/>`
      for (let j = 1; j < 7; j++) { const t = j / 7; const px = tx + (ex - tx) * t, py = ty + (ey - ty) * t - Math.sin(t * Math.PI) * 40; g += `<line x1='${r1(px)}' y1='${r1(py)}' x2='${r1(px + (i < 5 ? -13 : 13))}' y2='${r1(py + 30)}' stroke='#0D0820' stroke-width='4.6' opacity='0.85'/>` }
    }
    g += `<circle cx='${tx - 16}' cy='${ty + 22}' r='17' fill='#0D0820'/><circle cx='${tx + 20}' cy='${ty + 26}' r='14' fill='#0D0820'/>`
    return g
  }
  s += palm(88, 1240, 560, 1) + palm(992, 1260, 640, -1)
  // 敞篷车（底部中右，霓虹描边）
  s += `<path d='M470 1218 L540 1148 L700 1136 L792 1082 L900 1088 L962 1150 L1010 1164 L1016 1218 Z' fill='#0D0820' stroke='${neon}' stroke-width='5'/>`
  s += `<path d='M716 1136 L800 1096 L884 1100 L934 1144 Z' fill='${sun}' opacity='0.5'/>`
  s += `<circle cx='588' cy='1224' r='44' fill='#0D0820' stroke='${neon}' stroke-width='6'/><circle cx='588' cy='1224' r='17' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += `<circle cx='892' cy='1224' r='44' fill='#0D0820' stroke='${neon}' stroke-width='6'/><circle cx='892' cy='1224' r='17' fill='none' stroke='${ink}' stroke-width='5'/>`
  for (let i = 0; i < 7; i++) s += `<line x1='${500 + i * 12}' y1='${1188 + i * 3}' x2='${640 + i * 12}' y2='${1188 + i * 3}' stroke='${sun}' stroke-width='4' opacity='${0.75 - i * 0.09}'/>`
  s += `<ellipse cx='740' cy='1276' rx='300' ry='20' fill='${neon}' opacity='0.18'/>`
  return uri(1080, 1350, s)
}

// ── retro：票据中段（杂货袋 + 印泥盒 + 条码） ───────────────────
export function receiptArt(ink: string, stamp: string, faint: string): string {
  let s = grain(460, 440, 240, ink, 101, 0.08, 1.5)
  // 纸袋
  s += `<path d='M92 150 L128 420 L332 420 L368 150 Z' fill='#E8D9B8' stroke='${ink}' stroke-width='6'/>`
  s += hatch(104, 166, 252, 240, 16, ink, 0.1, 2.4)
  s += `<path d='M92 150 h276 l-16 52 H108 Z' fill='${faint}' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M168 150 q62 -72 124 0' fill='none' stroke='${ink}' stroke-width='9'/>`
  // 袋口露出：法棍、瓶、青菜
  s += `<path d='M150 152 L196 34 q26 -16 40 8 L214 152 Z' fill='#D9A45B' stroke='${ink}' stroke-width='5'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${182 + i * 8} ${62 + i * 20} q20 4 26 20' stroke='${ink}' stroke-width='4' fill='none' opacity='0.55'/>`
  s += `<rect x='252' y='74' width='44' height='80' fill='#7FB069' stroke='${ink}' stroke-width='5'/><rect x='264' y='44' width='20' height='34' fill='#7FB069' stroke='${ink}' stroke-width='5'/><rect x='260' y='34' width='28' height='14' fill='${stamp}'/>`
  for (let i = 0; i < 12; i++) { const a = -1.2 + i * 0.22; s += `<path d='M322 152 Q${r1(322 + Math.sin(a) * 44)} ${r1(104 - Math.cos(a) * 30)} ${r1(322 + Math.sin(a) * 72)} ${r1(66 - Math.cos(a) * 34)}' stroke='#2F9E44' stroke-width='7' fill='none' stroke-linecap='round'/>` }
  // 印章与印泥盒（右下）
  s += `<rect x='330' y='330' width='112' height='58' rx='10' fill='${stamp}' stroke='${ink}' stroke-width='5'/>`
  s += halftone(338, 338, 96, 42, 11, '#FFFFFF', () => 0.55, 0.35)
  s += `<rect x='366' y='262' width='42' height='72' fill='#8A5A3C' stroke='${ink}' stroke-width='5'/><circle cx='387' cy='250' r='27' fill='#8A5A3C' stroke='${ink}' stroke-width='5'/>`
  for (let i = 0; i < 8; i++) s += `<line x1='${372 + i * 4.4}' y1='268' x2='${372 + i * 4.4}' y2='328' stroke='${ink}' stroke-width='2.4' opacity='0.4'/>`
  return uri(460, 440, s)
}

/** 条码条（票据底部，单独一幅小图） */
export function barcodeArt(ink: string): string {
  let s = ''; let x = 6; const rnd = seeded(107)
  while (x < 330) { const wdt = 2 + rnd() * 8; s += `<rect x='${r1(x)}' y='4' width='${r1(wdt)}' height='52' fill='${ink}' opacity='${r1(0.72 + rnd() * 0.28)}'/>`; x += wdt + 2 + rnd() * 6 }
  s += grain(340, 64, 130, ink, 109, 0.14, 1.1)
  for (let i = 0; i < 46; i++) s += `<rect x='${6 + i * 7.2}' y='58' width='4' height='4' fill='${ink}' opacity='0.5'/>`
  return uri(340, 64, s)
}

// ── retro：胶片放映机（双片盘 + 光束） ──────────────────────────
export function projectorArt(primary: string, accent: string, bg: string): string {
  let s = grain(440, 340, 200, primary, 113, 0.08, 1.5)
  // 光束
  s += `<path d='M300 168 L440 92 L440 252 Z' fill='${accent}' opacity='0.2'/>`
  for (let i = 0; i < 26; i++) s += `<line x1='306' y1='168' x2='438' y2='${r1(100 + i * 5.8)}' stroke='${accent}' stroke-width='2.4' opacity='${r1(0.1 + (i % 5) * 0.05)}'/>`
  // 双片盘
  const reel = (cx: number, cy: number, r: number) => {
    let g = `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${primary}'/>`
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g += `<circle cx='${r1(cx + Math.cos(a) * r * 0.58)}' cy='${r1(cy + Math.sin(a) * r * 0.58)}' r='${r * 0.26}' fill='${bg}'/>` }
    g += `<circle cx='${cx}' cy='${cy}' r='${r * 0.2}' fill='${accent}' stroke='${bg}' stroke-width='4'/>`
    for (let i = 1; i < 4; i++) g += `<circle cx='${cx}' cy='${cy}' r='${r1(r * i / 4)}' fill='none' stroke='${bg}' stroke-width='2' opacity='0.35'/>`
    return g
  }
  s += reel(118, 96, 82) + reel(268, 76, 64)
  // 胶片带
  s += `<path d='M170 150 q60 44 84 6 q14 -24 44 -18' stroke='${primary}' stroke-width='17' fill='none'/>`
  for (let i = 0; i < 12; i++) s += `<rect x='${176 + i * 11}' y='${158 - Math.sin(i * 0.55) * 16}' width='6' height='6' fill='${bg}'/>`
  // 机身、镜头、底座
  s += `<rect x='86' y='168' width='196' height='104' rx='14' fill='${primary}'/>`
  s += hatch(94, 178, 180, 86, 14, bg, 0.14, 2.4)
  s += `<rect x='104' y='190' width='74' height='52' fill='${bg}' opacity='0.9'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='114' y1='${204 + i * 11}' x2='${166 - i * 10}' y2='${204 + i * 11}' stroke='${primary}' stroke-width='4' opacity='0.65'/>`
  s += `<circle cx='238' cy='220' r='27' fill='${accent}' stroke='${bg}' stroke-width='5'/><circle cx='238' cy='220' r='11' fill='${primary}'/>`
  s += `<path d='M282 188 L330 168 L330 252 L282 240 Z' fill='${primary}'/><circle cx='330' cy='210' r='30' fill='${accent}' stroke='${primary}' stroke-width='6'/><circle cx='330' cy='210' r='15' fill='#FFF3D6'/><circle cx='322' cy='202' r='5' fill='#FFFFFF'/>`
  s += `<path d='M120 272 L96 330 M248 272 L276 330 M104 302 h164' stroke='${primary}' stroke-width='13' stroke-linecap='round'/>`
  s += spark(404, 66, 18, accent) + spark(52, 300, 14, accent, 0.8)
  return uri(440, 340, s)
}

// ── retro：黑胶音符（替代 ♪♫，带五线谱碎片） ───────────────────
export function vinylNotesArt(primary: string, accent: string): string {
  let s = ''
  const staff = (x: number, y: number, w: number, rot: number) => {
    let g = `<g transform='rotate(${rot} ${x} ${y})'>`
    for (let i = 0; i < 5; i++) g += `<line x1='${x}' y1='${y + i * 13}' x2='${x + w}' y2='${y + i * 13}' stroke='${primary}' stroke-width='2.4' opacity='0.32'/>`
    g += '</g>'; return g
  }
  const note = (x: number, y: number, sc: number, color: string, dbl: boolean) => {
    let g = `<g transform='translate(${x} ${y}) scale(${sc})'>`
    g += `<ellipse cx='0' cy='44' rx='17' ry='12' fill='${color}' transform='rotate(-18 0 44)'/>`
    g += `<rect x='13' y='-34' width='6' height='78' fill='${color}'/>`
    if (dbl) {
      g += `<ellipse cx='58' cy='36' rx='17' ry='12' fill='${color}' transform='rotate(-18 58 36)'/><rect x='71' y='-42' width='6' height='78' fill='${color}'/>`
      g += `<path d='M13 -34 L77 -42 L77 -24 L13 -16 Z' fill='${color}'/>`
    } else g += `<path d='M19 -34 q30 8 24 38 q-4 -20 -24 -24 Z' fill='${color}'/>`
    return g + '</g>'
  }
  s += staff(96, 196, 210, -6) + note(168, 238, 1.15, accent, false)
  s += staff(742, 520, 220, 5) + note(820, 566, 1.05, primary, true)
  s += grain(1000, 1000, 420, primary, 127, 0.05, 1.5)
  s += spark(330, 150, 15, accent, 0.75) + spark(700, 660, 13, accent, 0.7)
  return uri(1000, 1000, s)
}

// ── retro：旧报半调照片（唱片店街景，网点塑造明暗） ────────────
export function newsPhotoArt(primary: string, accent: string): string {
  let s = `<rect width='150' height='190' fill='#E9E2D0'/>`
  // 场景剪影：店面、橱窗唱片、行人、路灯
  s += `<rect x='8' y='58' width='134' height='104' fill='${primary}' opacity='0.88'/>`
  s += `<path d='M2 60 L75 22 L148 60 Z' fill='${primary}'/>`
  s += `<rect x='20' y='84' width='52' height='58' fill='#E9E2D0'/><circle cx='46' cy='113' r='20' fill='${primary}'/><circle cx='46' cy='113' r='7' fill='${accent}'/>`
  s += `<rect x='88' y='84' width='40' height='78' fill='#E9E2D0' opacity='0.85'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='94' y1='${96 + i * 16}' x2='122' y2='${96 + i * 16}' stroke='${primary}' stroke-width='4' opacity='0.6'/>`
  s += `<circle cx='64' cy='140' r='9' fill='${primary}'/><path d='M64 149 v26 M64 158 l-14 12 M64 158 l15 10 M64 175 l-11 15 M64 175 l12 15' stroke='${primary}' stroke-width='6' stroke-linecap='round'/>`
  s += `<line x1='136' y1='96' x2='136' y2='178' stroke='${primary}' stroke-width='5'/><circle cx='136' cy='88' r='10' fill='${accent}'/>`
  // 半调网点罩
  s += halftone(0, 0, 150, 190, 9, primary, (u, v) => 0.25 + v * 0.75, 0.34)
  s += `<rect x='3' y='3' width='144' height='184' fill='none' stroke='${primary}' stroke-width='4'/>`
  return uri(150, 190, s)
}

// ── retro：西部警徽（替代 ★，长角牛头 + 徽章） ─────────────────
export function badgeArt(primary: string, accent: string, bg: string): string {
  let s = grain(1000, 1000, 380, primary, 131, 0.05, 1.5)
  // 小星三枚
  const star5 = (cx: number, cy: number, r: number, color: string) => {
    let p = ''
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r; p += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)} ` }
    return `<path d='${p}Z' fill='${color}'/>`
  }
  s += star5(464, 246, 17, accent) + star5(500, 246, 19, accent) + star5(536, 246, 17, accent)
  // 大警徽：五角星 + 圆环 + 铆钉
  s += `<circle cx='500' cy='382' r='104' fill='${accent}' opacity='0.24'/>`
  s += star5(500, 382, 118, primary)
  s += star5(500, 382, 96, accent)
  s += `<circle cx='500' cy='382' r='52' fill='${bg}' stroke='${primary}' stroke-width='5'/>`
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<circle cx='${r1(500 + Math.cos(a) * 44)}' cy='${r1(382 + Math.sin(a) * 44)}' r='3.6' fill='${primary}'/>` }
  // 长角牛头（圆内）
  s += `<path d='M462 362 q-34 -22 -52 -6 M538 362 q34 -22 52 -6' stroke='${primary}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M474 352 h52 l-8 58 q-18 14 -36 0 Z' fill='${primary}'/>`
  s += `<circle cx='488' cy='376' r='5' fill='${bg}'/><circle cx='512' cy='376' r='5' fill='${bg}'/>`
  s += `<ellipse cx='500' cy='404' rx='13' ry='9' fill='${bg}'/><circle cx='494' cy='404' r='3' fill='${primary}'/><circle cx='506' cy='404' r='3' fill='${primary}'/>`
  s += hatch(452, 300, 96, 160, 12, bg, 0.16, 2.2)
  return uri(1000, 1000, s)
}

// ── retro：拍立得晴天照片（汽水瓶 + 街道 + 长影） ───────────────
export function sodaPhotoArt(accent: string, sun: string, primary: string): string {
  let s = `<rect width='332' height='332' fill='#A8D8EA'/>`
  s += `<circle cx='262' cy='66' r='38' fill='${sun}' stroke='${primary}' stroke-width='4'/>`
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1='${r1(262 + Math.cos(a) * 48)}' y1='${r1(66 + Math.sin(a) * 48)}' x2='${r1(262 + Math.cos(a) * 62)}' y2='${r1(66 + Math.sin(a) * 62)}' stroke='${sun}' stroke-width='5' stroke-linecap='round'/>` }
  // 远楼与电线杆
  s += `<path d='M0 232 L0 150 L64 150 L64 232 M64 232 L64 118 L138 118 L138 232 M238 232 L238 140 L332 140 L332 232 Z' fill='#7FA8BC'/>`
  for (let i = 0; i < 30; i++) s += `<rect x='${12 + (i % 6) * 52}' y='${132 + Math.floor(i / 6) * 20}' width='18' height='12' fill='#FFF6E0' opacity='${0.5 + (i % 3) * 0.2}'/>`
  s += `<line x1='196' y1='86' x2='196' y2='250' stroke='${primary}' stroke-width='7'/><line x1='158' y1='104' x2='234' y2='104' stroke='${primary}' stroke-width='6'/>`
  s += `<path d='M0 96 Q166 138 332 84 M0 118 Q166 158 332 108' stroke='${primary}' stroke-width='3' fill='none' opacity='0.65'/>`
  for (const x of [70, 108, 268]) s += `<path d='M${x} 112 q8 -10 16 0 q8 -10 16 0' stroke='${primary}' stroke-width='4' fill='none'/>`
  // 街道与长影
  s += `<rect y='232' width='332' height='100' fill='#E8D9B8'/>`
  for (let x = -40; x < 380; x += 58) s += `<line x1='${x}' y1='332' x2='${x + 66}' y2='232' stroke='${primary}' stroke-width='3' opacity='0.28'/>`
  s += `<path d='M120 332 L196 252 L228 252 L196 332 Z' fill='${primary}' opacity='0.3'/>`
  // 汽水瓶（前景左）
  s += `<path d='M62 332 L62 238 q0 -26 20 -40 l0 -34 h30 l0 34 q20 14 20 40 L132 332 Z' fill='#2E7D5B' stroke='${primary}' stroke-width='5'/>`
  s += `<rect x='78' y='146' width='38' height='20' fill='${accent}' stroke='${primary}' stroke-width='4'/>`
  s += `<rect x='62' y='262' width='70' height='44' fill='#FFF6E0' stroke='${primary}' stroke-width='4'/>`
  s += `<circle cx='97' cy='284' r='15' fill='${accent}'/>` + spark(97, 284, 9, '#FFFFFF')
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(72 + (i % 5) * 13)}' cy='${r1(222 + Math.floor(i / 5) * 20)}' r='${r1(2.4 + (i % 3))}' fill='#FFFFFF' opacity='0.65'/>`
  s += `<path d='M97 146 q-8 -34 22 -52' stroke='${accent}' stroke-width='8' fill='none' stroke-linecap='round'/>`
  // 少年剪影（右，举瓶）
  s += `<circle cx='248' cy='212' r='21' fill='${primary}'/><path d='M248 233 v52 M248 246 l-38 -26 M248 246 l34 18 M248 285 l-22 47 M248 285 l26 47' stroke='${primary}' stroke-width='13' stroke-linecap='round'/>`
  s += grain(332, 332, 240, primary, 137, 0.07, 1.4)
  return uri(332, 332, s)
}

// ── retro：活字盘（格子 + 活字块 + 镊子 + 墨辊） ────────────────
export function typeCaseArt(ink: string, accent: string, surface: string): string {
  let s = `<rect x='6' y='26' width='388' height='196' fill='${surface}' stroke='${ink}' stroke-width='6'/>`
  const rnd = seeded(139)
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
    const x = 18 + c * 37.4, y = 38 + r * 36
    s += `<rect x='${r1(x)}' y='${y}' width='34' height='32' fill='none' stroke='${ink}' stroke-width='2' opacity='0.55'/>`
    if (rnd() > 0.34) {
      const hot = rnd() > 0.86
      s += `<rect x='${r1(x + 5)}' y='${y + 5}' width='24' height='22' fill='${hot ? accent : ink}' opacity='${hot ? 1 : 0.82}'/>`
      s += `<path d='M${r1(x + 10)} ${y + 11} h14 M${r1(x + 17)} ${y + 8} v13 M${r1(x + 11)} ${y + 21} h12' stroke='${surface}' stroke-width='2.6' opacity='0.9'/>`
    }
  }
  // 镊子夹一块活字（右上斜入）
  s += `<path d='M356 6 L300 96 M384 14 L316 100' stroke='${ink}' stroke-width='7' stroke-linecap='round'/>`
  s += `<rect x='282' y='92' width='40' height='36' fill='${accent}' stroke='${ink}' stroke-width='4' transform='rotate(-12 302 110)'/>`
  s += `<path d='M292 104 h20 M302 98 v22' stroke='${surface}' stroke-width='4'/>`
  // 墨辊（底部）
  s += `<rect x='60' y='228' width='240' height='30' rx='15' fill='${ink}'/>`
  s += hatch(66, 232, 228, 22, 11, surface, 0.35, 2.4)
  s += `<path d='M180 228 v-22 M140 206 h80' stroke='${ink}' stroke-width='9' stroke-linecap='round'/>`
  s += grain(400, 270, 180, ink, 149, 0.07, 1.4)
  return uri(400, 270, s)
}

// ── retro：复古未来公路（圆头车 + 火箭 + 路牌） ─────────────────
export function retroRoadArt(sun: string, ring: string, cream: string, sky: string): string {
  let s = ''
  // 公路透视
  s += `<path d='M430 560 L516 0 L564 0 L650 560 Z' fill='#000000' opacity='0.34'/>`
  for (let i = 0; i < 9; i++) { const y = 26 + i * 62, wdt = 5 + i * 3.4; s += `<rect x='${r1(540 - wdt / 2)}' y='${y}' width='${r1(wdt)}' height='${16 + i * 6}' fill='${cream}' opacity='${0.85 - i * 0.06}'/>` }
  for (let i = 0; i < 12; i++) { const y = i * 50; s += `<line x1='${r1(512 - i * 7)}' y1='${y}' x2='${r1(430 - i * 2)}' y2='${y + 50}' stroke='${ring}' stroke-width='4' opacity='0.55'/><line x1='${r1(568 + i * 7)}' y1='${y}' x2='${r1(650 + i * 2)}' y2='${y + 50}' stroke='${ring}' stroke-width='4' opacity='0.55'/>` }
  // 圆头小车（左）
  s += `<path d='M96 452 q6 -72 84 -84 q22 -58 96 -58 q72 0 98 56 q66 10 76 62 l6 46 q2 26 -26 26 L122 500 q-30 0 -28 -30 Z' fill='${sun}' stroke='${sky}' stroke-width='6'/>`
  s += `<path d='M196 368 q20 -44 78 -44 q56 0 80 42 Z' fill='${cream}' opacity='0.92'/>`
  s += `<line x1='276' y1='326' x2='276' y2='368' stroke='${sky}' stroke-width='6'/>`
  s += `<circle cx='176' cy='502' r='40' fill='${sky}' stroke='${cream}' stroke-width='6'/><circle cx='176' cy='502' r='15' fill='${cream}'/>`
  s += `<circle cx='382' cy='502' r='40' fill='${sky}' stroke='${cream}' stroke-width='6'/><circle cx='382' cy='502' r='15' fill='${cream}'/>`
  s += `<circle cx='438' cy='428' r='15' fill='${cream}'/><rect x='104' y='414' width='52' height='15' rx='7' fill='${sky}' opacity='0.65'/>`
  s += hatch(110, 386, 320, 96, 17, sky, 0.14, 3)
  // 火箭（右）
  s += `<g transform='rotate(24 856 300)'>`
  s += `<path d='M856 92 q62 84 54 210 l-108 0 q-8 -126 54 -210 Z' fill='${cream}' stroke='${sky}' stroke-width='6'/>`
  s += `<circle cx='856' cy='196' r='34' fill='${ring}' stroke='${sky}' stroke-width='6'/><circle cx='844' cy='184' r='10' fill='#FFFFFF'/>`
  s += `<path d='M802 268 q-58 34 -62 104 l64 -26 Z M910 268 q58 34 62 104 l-64 -26 Z' fill='${sun}' stroke='${sky}' stroke-width='6'/>`
  s += `<path d='M824 302 h64 l-12 66 q-20 26 -40 0 Z' fill='${sun}'/>`
  s += `<path d='M836 368 q20 66 20 108 q0 -42 20 -108' fill='${cream}' opacity='0.9'/>`
  s += `</g>`
  for (let i = 0; i < 40; i++) { const x = 700 + (i % 8) * 44, y = 420 + Math.floor(i / 8) * 30; s += `<circle cx='${x}' cy='${y}' r='${3 + (i % 4)}' fill='${cream}' opacity='${0.3 + (i % 5) * 0.13}'/>` }
  // 路牌
  s += `<line x1='118' y1='560' x2='118' y2='330' stroke='${cream}' stroke-width='9'/>`
  s += `<rect x='52' y='262' width='132' height='72' rx='12' fill='${ring}' stroke='${sky}' stroke-width='5'/>`
  s += `<path d='M76 298 h64 M118 278 l24 20 l-24 20' stroke='${sky}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += sparkField(1080, 300, 24, cream, 151, 12)
  return uri(1080, 560, s)
}

// ── quotes：静句叠石 + 茶盏 + 窗光（淡，退到文字后） ────────────
export function calmStonesArt(ink: string, accent: string, muted: string): string {
  let s = grain(1080, 1350, 520, muted, 157, 0.09, 1.6)
  // 窗光斜带（右上）
  for (let i = 0; i < 16; i++) s += `<path d='M${700 + i * 26} 0 L${1080} ${300 + i * 30} L${1080} ${330 + i * 30} L${660 + i * 26} 0 Z' fill='${accent}' opacity='${r1(0.028 + (i % 4) * 0.012)}'/>`
  // 叠石（右下）
  const stone = (cx: number, cy: number, rx: number, ry: number, o: number) => {
    let g = `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='${ry}' fill='${ink}' opacity='${o}'/>`
    g += `<path d='M${cx - rx * 0.7} ${cy - ry * 0.4} q${rx * 0.7} ${-ry * 0.7} ${rx * 1.4} 0' stroke='#FFFFFF' stroke-width='4' fill='none' opacity='0.5'/>`
    g += hatch(cx - rx, cy - ry, rx * 2, ry * 2, 13, '#FFFFFF', 0.1, 2.2)
    return g
  }
  s += stone(856, 1086, 128, 46, 0.72) + stone(848, 1006, 98, 40, 0.8) + stone(862, 936, 70, 34, 0.88) + stone(850, 876, 44, 27, 0.95)
  s += `<ellipse cx='856' cy='1144' rx='168' ry='20' fill='${ink}' opacity='0.14'/>`
  for (let i = 0; i < 5; i++) s += `<ellipse cx='856' cy='${1152 + i * 17}' rx='${120 + i * 44}' ry='${12 + i * 5}' fill='none' stroke='${muted}' stroke-width='2.6' opacity='${0.5 - i * 0.09}'/>`
  // 茶盏（左下）与热气
  s += `<path d='M118 1064 h168 q-8 76 -84 76 q-76 0 -84 -76 Z' fill='none' stroke='${ink}' stroke-width='7'/>`
  s += `<ellipse cx='202' cy='1064' rx='84' ry='17' fill='${accent}' opacity='0.5'/>`
  s += `<path d='M286 1082 q52 6 40 40 q-10 28 -52 22' fill='none' stroke='${ink}' stroke-width='7'/>`
  s += `<line x1='96' y1='1166' x2='308' y2='1166' stroke='${ink}' stroke-width='5' opacity='0.7'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${168 + i * 36} 1028 q-16 -34 4 -62 q18 -26 2 -56' stroke='${muted}' stroke-width='5' fill='none' opacity='${0.75 - i * 0.16}' stroke-linecap='round'/>`
  // 枝条（左上垂入）
  s += `<path d='M0 210 Q180 260 300 190' stroke='${ink}' stroke-width='7' fill='none' opacity='0.75'/>`
  for (let i = 0; i < 22; i++) { const x = 24 + i * 13, y = 216 + Math.sin(i * 0.5) * 22 - i * 1.2; s += `<path d='M${r1(x)} ${r1(y)} q14 22 4 44 q-18 -16 -4 -44' fill='${accent}' opacity='${r1(0.35 + (i % 4) * 0.14)}'/>` }
  return uri(1080, 1350, s)
}

// ── quotes：纸飞机与日出地平线（字体海报底部） ──────────────────
export function paperPlaneArt(primary: string, accent: string): string {
  let s = grain(860, 190, 200, primary, 163, 0.07, 1.4)
  // 地平线山峦与日出
  s += `<path d='M0 168 L150 104 L300 150 L470 88 L640 146 L860 100 L860 190 L0 190 Z' fill='${primary}' opacity='0.88'/>`
  s += hatch(0, 96, 860, 92, 16, '#FFFFFF', 0.12, 2.4)
  s += `<circle cx='690' cy='104' r='44' fill='${accent}'/><circle cx='690' cy='104' r='60' fill='none' stroke='${accent}' stroke-width='3' stroke-dasharray='8 10' opacity='0.7'/>`
  for (let i = 0; i < 7; i++) s += `<line x1='${600 + i * 30}' y1='${158 + (i % 2) * 12}' x2='${622 + i * 30}' y2='${158 + (i % 2) * 12}' stroke='#FFFFFF' stroke-width='4' opacity='0.55'/>`
  // 纸飞机与虚线航迹
  s += `<path d='M60 150 Q300 20 560 74' stroke='${accent}' stroke-width='4' stroke-dasharray='3 15' stroke-linecap='round' fill='none'/>`
  s += `<g transform='rotate(14 596 70)'><path d='M520 96 L676 34 L606 118 L588 84 Z' fill='#FFFFFF' stroke='${primary}' stroke-width='5' stroke-linejoin='round'/><path d='M588 84 L676 34 L606 118' fill='none' stroke='${primary}' stroke-width='4'/><path d='M520 96 L588 84 L606 118' fill='${accent}' opacity='0.55'/></g>`
  for (const [x, y] of [[180, 60], [300, 34], [420, 52]] as const) s += `<path d='M${x} ${y} q10 -12 20 0 q10 -12 20 0' stroke='${primary}' stroke-width='4' fill='none' opacity='0.7'/>`
  s += spark(120, 40, 15, accent) + spark(790, 36, 12, accent, 0.8)
  return uri(860, 190, s)
}

// ── quotes：深夜星野（替代 ✦） ──────────────────────────────────
export function starFieldArt(primary: string, accent: string): string {
  let s = grain(1080, 620, 460, primary, 167, 0.5, 1.9)
  s += sparkField(1080, 620, 46, primary, 173, 17)
  s += spark(642, 142, 30, primary) + spark(218, 318, 24, accent) + spark(914, 486, 20, primary, 0.85) + spark(420, 180, 16, accent, 0.9)
  // 流星
  s += `<path d='M820 90 L660 210' stroke='${primary}' stroke-width='5' stroke-linecap='round' opacity='0.85'/>`
  for (let i = 0; i < 9; i++) s += `<line x1='${820 + i * 13}' y1='${90 - i * 9}' x2='${700 + i * 10}' y2='${186 - i * 7}' stroke='${accent}' stroke-width='2.6' opacity='${0.5 - i * 0.05}'/>`
  return uri(1080, 620, s)
}

// ── quotes：窗台夜景（猫/马克杯/书/城市灯，填 9:16 下半） ───────
export function nightSillArt(primary: string, accent: string): string {
  let s = ''
  // 远处城市灯火
  const rnd = seeded(179)
  for (let i = 0; i < 150; i++) { const x = rnd() * 860, y = 30 + rnd() * 200; s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(5 + rnd() * 10)}' height='${r1(4 + rnd() * 8)}' fill='${i % 5 ? accent : primary}' opacity='${r1(0.25 + rnd() * 0.7)}'/>` }
  s += `<path d='M0 252 L120 196 L260 238 L420 182 L580 232 L720 192 L860 236 L860 380 L0 380 Z' fill='#060B1C'/>`
  for (let i = 0; i < 60; i++) s += `<rect x='${16 + (i % 12) * 70}' y='${252 + Math.floor(i / 12) * 24}' width='16' height='11' fill='${accent}' opacity='${0.4 + (i % 4) * 0.16}'/>`
  // 窗台板
  s += `<rect x='-10' y='300' width='880' height='26' fill='${primary}' opacity='0.28'/>`
  // 猫剪影（左，望月）
  s += `<path d='M118 300 q-8 -84 44 -118 q14 -34 52 -30 q36 4 44 38 q38 30 30 110 Z' fill='#04060F' stroke='${primary}' stroke-width='3' stroke-opacity='0.5'/>`
  s += `<path d='M176 168 L166 122 L204 148 M232 150 L256 112 L262 156 Z' fill='#04060F'/>`
  s += `<circle cx='196' cy='186' r='5' fill='${accent}'/><circle cx='232' cy='186' r='5' fill='${accent}'/>`
  s += `<path d='M120 292 q-64 18 -84 -28 q-10 -26 14 -34' stroke='#04060F' stroke-width='22' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 16; i++) s += `<path d='M${140 + i * 8} ${214 + (i % 4) * 14} q8 14 2 30' stroke='${primary}' stroke-width='2.6' fill='none' opacity='0.22'/>`
  // 马克杯热气（中）
  s += `<rect x='420' y='238' width='86' height='64' rx='10' fill='${accent}'/><path d='M506 252 q40 4 32 28 q-7 22 -38 18' fill='none' stroke='${accent}' stroke-width='10'/>`
  s += `<ellipse cx='463' cy='240' rx='43' ry='9' fill='#3A2410'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${442 + i * 22} 216 q-12 -26 2 -46 q12 -18 0 -38' stroke='${primary}' stroke-width='5' fill='none' opacity='${0.8 - i * 0.18}' stroke-linecap='round'/>`
  // 一摞书 + 台灯（右）
  const books: Array<[number, number, string]> = [[600, 272, accent], [612, 244, primary], [624, 218, accent]]
  for (const [x, y, c] of books) { s += `<rect x='${x}' y='${y}' width='150' height='27' fill='${c}' opacity='0.92'/>`; s += hatch(x + 4, y + 3, 142, 21, 12, '#060B1C', 0.25, 2) }
  s += `<path d='M806 300 L806 196 M762 196 h88 l-18 -52 h-52 Z' fill='${accent}'/>`
  s += `<path d='M752 150 L860 150 L860 300 L806 300 Z' fill='${accent}' opacity='0.14'/>`
  s += grain(860, 380, 260, primary, 181, 0.16, 1.5)
  return uri(860, 380, s)
}

// ── quotes：手账日历与晨光（日出对位） ──────────────────────────
export function calendarArt(primary: string, accent: string): string {
  let s = grain(440, 280, 200, primary, 191, 0.07, 1.4)
  // 台历
  s += `<path d='M52 262 L84 62 L300 62 L332 262 Z' fill='#FFFFFF' stroke='${primary}' stroke-width='6'/>`
  s += `<rect x='76' y='62' width='232' height='44' fill='${accent}'/>`
  for (let i = 0; i < 7; i++) s += `<circle cx='${104 + i * 30}' cy='62' r='8' fill='none' stroke='${primary}' stroke-width='4'/>`
  // 日出图（历面）
  s += `<circle cx='192' cy='176' r='42' fill='#FFD166' stroke='${primary}' stroke-width='4'/>`
  for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; s += `<line x1='${r1(192 + Math.cos(a) * 54)}' y1='${r1(176 + Math.sin(a) * 54)}' x2='${r1(192 + Math.cos(a) * 68)}' y2='${r1(176 + Math.sin(a) * 68)}' stroke='${accent}' stroke-width='5' stroke-linecap='round'/>` }
  s += `<path d='M92 218 L150 178 L206 208 L252 182 L300 218 Z' fill='${primary}' opacity='0.85'/>`
  for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) s += `<rect x='${104 + c * 26}' y='${226 + r * 18}' width='17' height='12' fill='${primary}' opacity='${(r * 7 + c) === 9 ? 0 : 0.28}'/>`
  s += `<circle cx='${104 + 2 * 26 + 8}' cy='${226 + 18 + 6}' r='14' fill='none' stroke='${accent}' stroke-width='4.5'/>`
  // 铅笔与咖啡（右）
  s += `<g transform='rotate(38 372 170)'><rect x='358' y='66' width='26' height='168' fill='#FFD166' stroke='${primary}' stroke-width='4'/><path d='M358 234 L371 272 L384 234 Z' fill='#F3D9B8' stroke='${primary}' stroke-width='4'/><path d='M366 258 L371 272 L376 258 Z' fill='${primary}'/><rect x='358' y='66' width='26' height='22' fill='${accent}'/></g>`
  s += `<rect x='330' y='216' width='72' height='50' rx='8' fill='${primary}'/><path d='M402 228 q30 4 24 22 q-5 16 -28 14' fill='none' stroke='${primary}' stroke-width='8'/>`
  for (let i = 0; i < 2; i++) s += `<path d='M${352 + i * 24} 198 q-10 -22 2 -40' stroke='${primary}' stroke-width='4.5' fill='none' opacity='0.55' stroke-linecap='round'/>`
  return uri(440, 280, s)
}

// ── quotes：剪报配图（半开的门与灯，对位金句） ──────────────────
export function doorLightArt(primary: string, accent: string): string {
  let s = `<rect width='940' height='200' fill='#EFE7D4'/>`
  s += bricks(940, 200, 116, 42, primary, 0.12)
  // 门框与半开门扇
  s += `<rect x='392' y='18' width='156' height='182' fill='#2A2118'/>`
  s += `<path d='M548 18 L640 44 L640 200 L548 200 Z' fill='#8A5A3C' stroke='${primary}' stroke-width='5'/>`
  s += hatch(556, 30, 76, 160, 13, primary, 0.22, 2.4)
  s += `<circle cx='624' cy='122' r='9' fill='${accent}' stroke='${primary}' stroke-width='3.5'/>`
  // 门缝光与地面光毯
  s += `<path d='M410 200 L548 200 L820 200 L470 200 Z' fill='#FFD166' opacity='0.55'/>`
  s += `<rect x='404' y='30' width='132' height='170' fill='#FFD166' opacity='0.85'/>`
  s += `<path d='M404 200 L536 200 L800 200 L520 200 Z' fill='#FFD166' opacity='0.4'/>`
  // 门内人影（顺手开门的人）
  s += `<circle cx='470' cy='84' r='24' fill='${primary}'/><path d='M470 108 v58 M470 124 l44 -14 M470 166 l-20 34 M470 166 l24 34' stroke='${primary}' stroke-width='15' stroke-linecap='round'/>`
  // 壁灯（左）与挂画（右）
  s += `<line x1='150' y1='30' x2='150' y2='78' stroke='${primary}' stroke-width='6'/><path d='M112 118 L188 118 L168 78 L132 78 Z' fill='${accent}' stroke='${primary}' stroke-width='5'/>`
  s += `<path d='M112 118 L188 118 L248 200 L52 200 Z' fill='#FFD166' opacity='0.3'/>`
  s += `<rect x='726' y='36' width='150' height='104' fill='#FFFFFF' stroke='${primary}' stroke-width='6'/>`
  s += `<circle cx='801' cy='76' r='22' fill='${accent}'/><path d='M736 140 L782 96 L824 126 L852 104 L866 140 Z' fill='${primary}' opacity='0.8'/>`
  s += halftone(0, 0, 940, 200, 24, primary, (u, v) => 0.12 + v * 0.3, 0.2)
  s += grain(940, 200, 180, primary, 193, 0.08, 1.4)
  return uri(940, 200, s)
}

// ── quotes：竖排诗远山竹影（左下留白一层） ──────────────────────
export function inkMountainsArt(primary: string, accent: string): string {
  let s = grain(420, 680, 300, primary, 197, 0.06, 1.4)
  // 三层远山（墨色递减）
  const ridge = (base: number, amp: number, o: number, seed: number) => {
    const rnd = seeded(seed); let d = `M0 ${base}`
    for (let x = 0; x <= 420; x += 42) d += ` L${x} ${r1(base - amp * (0.35 + rnd() * 0.85))}`
    return `<path d='${d} L420 680 L0 680 Z' fill='${primary}' opacity='${o}'/>`
  }
  s += ridge(430, 150, 0.16, 199) + ridge(520, 130, 0.3, 211) + ridge(610, 110, 0.52, 223)
  // 山纹皴线
  for (let i = 0; i < 70; i++) { const x = 16 + (i % 10) * 42, y = 470 + Math.floor(i / 10) * 30; s += `<path d='M${x} ${y} q14 16 8 36' stroke='${primary}' stroke-width='2.6' fill='none' opacity='${0.2 + (i % 4) * 0.08}'/>` }
  // 江面与小舟
  for (let i = 0; i < 6; i++) s += `<path d='M${20 + i * 14} ${636 + i * 7} q90 -12 190 0 q90 10 170 -2' stroke='${primary}' stroke-width='2.6' fill='none' opacity='${0.4 - i * 0.05}'/>`
  s += `<path d='M150 622 q60 20 128 0 l-18 20 h-92 Z' fill='${primary}'/><line x1='214' y1='622' x2='214' y2='566' stroke='${primary}' stroke-width='5'/><path d='M214 566 L262 606 L214 606 Z' fill='${accent}' opacity='0.85'/>`
  s += `<circle cx='182' cy='600' r='11' fill='${primary}'/><path d='M182 611 v14 M182 616 l26 10' stroke='${primary}' stroke-width='7' stroke-linecap='round'/>`
  // 竹影（左缘垂入）
  for (let i = 0; i < 4; i++) {
    const x = 26 + i * 30
    s += `<path d='M${x} 0 Q${x + 26} 190 ${x + 8} 380' stroke='${primary}' stroke-width='7' fill='none' opacity='${0.62 - i * 0.1}'/>`
    for (let j = 0; j < 9; j++) { const y = 36 + j * 42; s += `<path d='M${x + 14} ${y} q40 -16 66 6 q-36 18 -66 -6 M${x + 12} ${y + 18} q-34 -8 -52 14 q30 12 52 -14' fill='${primary}' opacity='${0.4 - i * 0.06}'/>` }
  }
  // 飞鸟
  for (const [x, y, sc] of [[286, 120, 1], [340, 168, 0.75], [238, 196, 0.6]] as const)
    s += `<path d='M${x} ${y} q${14 * sc} ${-13 * sc} ${28 * sc} 0 q${14 * sc} ${-13 * sc} ${28 * sc} 0' stroke='${primary}' stroke-width='${4 * sc}' fill='none' opacity='0.75'/>`
  s += `<circle cx='352' cy='76' r='26' fill='${accent}' opacity='0.75'/>`
  return uri(420, 680, s)
}

// ── quotes：演讲舞台（观众剪影 + 手机灯） ───────────────────────
export function stageAudienceArt(accent: string, primary: string): string {
  let s = ''
  const rnd = seeded(227)
  // 手机灯点
  for (let i = 0; i < 90; i++) s += `<rect x='${r1(rnd() * 1880 + 20)}' y='${r1(120 + rnd() * 130)}' width='9' height='14' fill='${i % 4 ? primary : accent}' opacity='${r1(0.35 + rnd() * 0.6)}'/>`
  // 三排人头剪影
  for (let row = 0; row < 3; row++) {
    const baseY = 196 + row * 44, r = 34 + row * 9, gap = 92 - row * 8
    for (let x = 30 + row * 34; x < 1920; x += gap) {
      const jx = x + (rnd() - 0.5) * 22, jy = baseY + (rnd() - 0.5) * 14
      s += `<circle cx='${r1(jx)}' cy='${r1(jy)}' r='${r}' fill='#050505'/>`
      s += `<path d='M${r1(jx - r * 1.5)} 320 q${r * 1.5} ${-r * 1.1} ${r * 3} 0 Z' fill='#050505'/>`
      if (rnd() > 0.78) s += `<path d='M${r1(jx + r)} ${r1(jy + 16)} q26 -52 18 -96' stroke='#050505' stroke-width='17' fill='none' stroke-linecap='round'/>`
    }
  }
  s += grain(1920, 320, 360, primary, 229, 0.1, 1.5)
  return uri(1920, 320, s)
}

/** 演讲麦克风（大号，替代小图标 + ✦ 尘） */
export function stageMicArt(accent: string, primary: string): string {
  let s = sparkField(320, 460, 26, primary, 233, 13) + grain(320, 460, 300, primary, 234, 0.12, 1.4)
  s += `<circle cx='160' cy='108' r='74' fill='${accent}' stroke='${primary}' stroke-width='6'/>`
  s += `<clipPath id='sm'><circle cx='160' cy='108' r='74'/></clipPath><g clip-path='url(#sm)'>`
  for (let y = 44; y < 176; y += 13) s += `<line x1='86' y1='${y}' x2='234' y2='${y}' stroke='#0C0A09' stroke-width='4' opacity='0.5'/>`
  for (let x = 96; x < 234; x += 13) s += `<line x1='${x}' y1='34' x2='${x}' y2='182' stroke='#0C0A09' stroke-width='3' opacity='0.32'/>`
  s += `<ellipse cx='128' cy='74' rx='30' ry='17' fill='#FFFFFF' opacity='0.75' transform='rotate(-28 128 74)'/></g>`
  s += `<rect x='138' y='176' width='44' height='150' rx='18' fill='${primary}'/>`
  s += hatch(142, 186, 36, 130, 11, '#0C0A09', 0.3, 2.4)
  s += `<rect x='138' y='196' width='44' height='16' fill='${accent}'/>`
  s += `<path d='M160 326 L160 420 M96 440 h128 M160 420 l-44 20 M160 420 l44 20' stroke='${primary}' stroke-width='12' stroke-linecap='round'/>`
  s += `<path d='M182 300 q56 44 30 104 q-14 32 34 40' stroke='${primary}' stroke-width='6' fill='none' opacity='0.7'/>`
  return uri(320, 460, s)
}

// ── quotes：俳句古池（青蛙/荷叶/涟漪/芦苇） ─────────────────────
export function pondArt(primary: string, accent: string): string {
  let s = grain(640, 360, 260, primary, 239, 0.06, 1.4)
  // 涟漪
  for (let i = 0; i < 7; i++) s += `<ellipse cx='330' cy='238' rx='${52 + i * 42}' ry='${13 + i * 10}' fill='none' stroke='${accent}' stroke-width='${4.5 - i * 0.4}' opacity='${0.85 - i * 0.11}'/>`
  for (let i = 0; i < 26; i++) { const x = 40 + (i % 9) * 68, y = 286 + Math.floor(i / 9) * 26; s += `<path d='M${x} ${y} q24 -8 48 0' stroke='${accent}' stroke-width='3.4' fill='none' opacity='${0.3 + (i % 3) * 0.14}'/>` }
  // 荷叶三片
  const leaf = (cx: number, cy: number, r: number, o: number) => {
    let g = `<path d='M${cx} ${cy} L${cx + r} ${cy - r * 0.34} A${r} ${r * 0.42} 0 1 0 ${cx + r * 0.72} ${cy + r * 0.3} Z' fill='${accent}' opacity='${o}'/>`
    for (let i = 0; i < 9; i++) { const a = i * Math.PI / 4.4; g += `<line x1='${cx}' y1='${cy}' x2='${r1(cx + Math.cos(a) * r * 0.92)}' y2='${r1(cy + Math.sin(a) * r * 0.38)}' stroke='#FFFFFF' stroke-width='2.6' opacity='0.45'/>` }
    return g
  }
  s += leaf(150, 268, 104, 0.75) + leaf(512, 282, 88, 0.65) + leaf(330, 226, 118, 0.95)
  // 青蛙（跃入瞬间，蹲在主荷叶上）
  s += `<ellipse cx='330' cy='196' rx='52' ry='40' fill='#4C8055' stroke='${primary}' stroke-width='4.5'/>`
  s += `<circle cx='302' cy='162' r='17' fill='#4C8055' stroke='${primary}' stroke-width='4'/><circle cx='358' cy='162' r='17' fill='#4C8055' stroke='${primary}' stroke-width='4'/>`
  s += `<circle cx='302' cy='162' r='8' fill='#FFFFFF'/><circle cx='358' cy='162' r='8' fill='#FFFFFF'/><circle cx='304' cy='164' r='4' fill='${primary}'/><circle cx='356' cy='164' r='4' fill='${primary}'/>`
  s += `<path d='M300 204 q30 16 60 0' stroke='${primary}' stroke-width='4.5' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='330' cy='216' rx='30' ry='17' fill='#DCE8C8'/>`
  s += `<path d='M282 224 q-38 22 -30 48 M378 224 q38 22 30 48' stroke='#4C8055' stroke-width='17' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 20; i++) s += `<circle cx='${r1(292 + (i % 6) * 16)}' cy='${r1(178 + Math.floor(i / 6) * 16)}' r='3.4' fill='${primary}' opacity='0.3'/>`
  // 水花
  for (let i = 0; i < 16; i++) { const a = Math.PI + i * Math.PI / 15; s += `<path d='M330 238 q${r1(Math.cos(a) * 56)} ${r1(Math.sin(a) * 44 - 26)} ${r1(Math.cos(a) * 88)} ${r1(Math.sin(a) * 30)}' stroke='${accent}' stroke-width='4' fill='none' opacity='0.8' stroke-linecap='round'/>` }
  // 芦苇与蜻蜓
  for (const x of [52, 84, 574, 606]) {
    s += `<path d='M${x} 330 Q${x + 10} 200 ${x - 6} 92' stroke='${accent}' stroke-width='6' fill='none'/>`
    s += `<rect x='${x - 13}' y='56' width='17' height='52' rx='8' fill='#8A5A3C'/>`
    for (let i = 0; i < 6; i++) s += `<path d='M${x} ${150 + i * 30} q${i % 2 ? 44 : -44} -18 ${i % 2 ? 62 : -62} 8' stroke='${accent}' stroke-width='4.5' fill='none' opacity='0.8'/>`
  }
  s += `<ellipse cx='478' cy='92' rx='34' ry='9' fill='${primary}' opacity='0.35' transform='rotate(-24 478 92)'/><ellipse cx='478' cy='92' rx='34' ry='9' fill='${primary}' opacity='0.35' transform='rotate(24 478 92)'/><line x1='448' y1='118' x2='508' y2='70' stroke='${primary}' stroke-width='5' stroke-linecap='round'/>`
  return uri(640, 360, s)
}

// ── quotes：霓虹街景下半（砖墙/暖门/猫/水洼倒影） ──────────────
export function neonStreetArt(accent: string, primary: string): string {
  let s = bricks(860, 560, 128, 46, primary, 0.13)
  s += grain(860, 560, 340, primary, 241, 0.1, 1.5)
  // 暖光门洞（栖息之地）
  s += `<path d='M330 470 L330 190 A100 100 0 0 1 530 190 L530 470 Z' fill='#FFD9A0'/>`
  s += `<path d='M330 470 L330 190 A100 100 0 0 1 530 190 L530 470' fill='none' stroke='${accent}' stroke-width='7'/>`
  s += `<path d='M356 470 L356 210 A74 74 0 0 1 504 210 L504 470 Z' fill='#8A5A3C'/>`
  s += hatch(362, 150, 136, 310, 15, '#2A1A0E', 0.3, 2.6)
  s += `<circle cx='482' cy='340' r='10' fill='${accent}'/>`
  s += `<path d='M330 470 L530 470 L660 560 L200 560 Z' fill='#FFD9A0' opacity='0.32'/>`
  // 门楣小灯串
  for (let i = 0; i < 11; i++) { const x = 120 + i * 62, y = 96 + Math.sin(i * 0.62) * 22; s += `<circle cx='${x}' cy='${r1(y)}' r='9' fill='${i % 2 ? accent : '#FFD9A0'}'/>`; if (i) s += `<line x1='${x - 62}' y1='${r1(96 + Math.sin((i - 1) * 0.62) * 22)}' x2='${x}' y2='${r1(y)}' stroke='${primary}' stroke-width='3' opacity='0.5'/>` }
  // 猫（门前）与纸箱
  s += `<rect x='118' y='402' width='128' height='72' fill='#6B4A2E' stroke='${primary}' stroke-width='4'/>`
  s += hatch(124, 408, 116, 60, 13, primary, 0.25, 2.2)
  s += `<ellipse cx='182' cy='386' rx='46' ry='26' fill='#0A0A12'/><circle cx='222' cy='368' r='21' fill='#0A0A12'/>`
  s += `<path d='M208 354 L202 330 L224 344 M232 346 L246 326 L248 352 Z' fill='#0A0A12'/>`
  s += `<circle cx='216' cy='366' r='3.6' fill='${accent}'/><circle cx='234' cy='366' r='3.6' fill='${accent}'/>`
  s += `<path d='M140 398 q-40 10 -48 -22' stroke='#0A0A12' stroke-width='13' fill='none' stroke-linecap='round'/>`
  // 水洼倒影（右下）
  s += `<ellipse cx='668' cy='502' rx='168' ry='40' fill='${accent}' opacity='0.16'/>`
  for (let i = 0; i < 22; i++) s += `<line x1='${540 + (i % 8) * 34}' y1='${478 + Math.floor(i / 8) * 24}' x2='${566 + (i % 8) * 34}' y2='${478 + Math.floor(i / 8) * 24}' stroke='${i % 3 ? accent : '#FFD9A0'}' stroke-width='5' opacity='${0.35 + (i % 4) * 0.15}' stroke-linecap='round'/>`
  // 插座与电线（接上招牌电源）
  s += `<path d='M430 60 q6 60 -34 92' stroke='${primary}' stroke-width='5' fill='none' opacity='0.6'/>`
  s += `<rect x='366' y='140' width='58' height='42' rx='8' fill='${primary}' opacity='0.22' stroke='${primary}' stroke-width='3'/>`
  s += `<circle cx='384' cy='161' r='5' fill='${primary}'/><circle cx='406' cy='161' r='5' fill='${primary}'/>`
  s += spark(150, 210, 18, accent) + spark(720, 180, 22, accent, 0.9) + spark(790, 330, 15, primary, 0.8)
  return uri(860, 560, s)
}

// ── quotes：电影字幕卡前景剪影（海边两人 + 单车） ───────────────
export function filmFiguresArt(accent: string): string {
  let s = ''
  // 胶片齿孔边（左右）
  for (let y = 90; y < 1000; y += 84) {
    s += `<rect x='26' y='${y}' width='44' height='52' rx='8' fill='#FFFFFF' opacity='0.14'/>`
    s += `<rect x='1850' y='${y}' width='44' height='52' rx='8' fill='#FFFFFF' opacity='0.14'/>`
  }
  // 左：推单车的人
  s += `<circle cx='238' cy='700' r='34' fill='#0A0A0C'/><path d='M238 734 v118 M238 762 l62 34 M238 852 l-40 118 M238 852 l52 104' stroke='#0A0A0C' stroke-width='30' stroke-linecap='round'/>`
  s += `<circle cx='356' cy='932' r='62' fill='none' stroke='#0A0A0C' stroke-width='13'/><circle cx='512' cy='932' r='62' fill='none' stroke='#0A0A0C' stroke-width='13'/>`
  s += `<path d='M356 932 L438 820 L512 932 L408 932 L462 812 M438 820 h-44 M462 812 l26 -34 h40' stroke='#0A0A0C' stroke-width='12' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1='356' y1='932' x2='${r1(356 + Math.cos(a) * 58)}' y2='${r1(932 + Math.sin(a) * 58)}' stroke='#0A0A0C' stroke-width='4' opacity='0.8'/><line x1='512' y1='932' x2='${r1(512 + Math.cos(a) * 58)}' y2='${r1(932 + Math.sin(a) * 58)}' stroke='#0A0A0C' stroke-width='4' opacity='0.8'/>` }
  // 右：站着望海的人 + 狗
  s += `<circle cx='1608' cy='684' r='32' fill='#0A0A0C'/><path d='M1608 716 v132 M1608 748 l-54 44 M1608 748 l58 30 M1608 848 l-34 124 M1608 848 l40 124' stroke='#0A0A0C' stroke-width='29' stroke-linecap='round'/>`
  s += `<path d='M1576 660 q32 -30 66 -6 l6 30 q-40 -18 -78 4 Z' fill='#0A0A0C'/>`
  s += `<ellipse cx='1768' cy='922' rx='62' ry='34' fill='#0A0A0C'/><circle cx='1828' cy='896' r='26' fill='#0A0A0C'/><path d='M1814 876 L1804 848 L1830 864 Z' fill='#0A0A0C'/>`
  s += `<path d='M1728 946 v40 M1804 946 v40 M1710 906 q-36 -22 -30 -56' stroke='#0A0A0C' stroke-width='15' fill='none' stroke-linecap='round'/>`
  // 地面影与海鸥
  s += `<ellipse cx='400' cy='1006' rx='330' ry='26' fill='#000000' opacity='0.4'/><ellipse cx='1660' cy='1006' rx='280' ry='24' fill='#000000' opacity='0.4'/>`
  for (const [x, y] of [[620, 240], [760, 190], [1180, 220], [1320, 160]] as const)
    s += `<path d='M${x} ${y} q18 -16 36 0 q18 -16 36 0' stroke='#0A0A0C' stroke-width='6' fill='none' opacity='0.75'/>`
  s += grain(1920, 1080, 420, accent, 251, 0.06, 1.5)
  return uri(1920, 1080, s)
}

// ── quotes：早安早餐桌（吐司/煎蛋/咖啡壶/报纸） ────────────────
export function breakfastArt(primary: string, accent: string): string {
  let s = grain(860, 270, 240, primary, 257, 0.06, 1.4)
  // 桌面
  s += `<rect y='216' width='860' height='54' fill='${primary}' opacity='0.16'/>`
  for (let x = 0; x < 880; x += 86) s += `<line x1='${x}' y1='270' x2='${x + 60}' y2='216' stroke='${primary}' stroke-width='3' opacity='0.22'/>`
  // 盘子：吐司 + 煎蛋
  s += `<ellipse cx='252' cy='216' rx='188' ry='40' fill='#FFFFFF' stroke='${primary}' stroke-width='5'/>`
  s += `<ellipse cx='252' cy='212' rx='142' ry='28' fill='none' stroke='${primary}' stroke-width='3' opacity='0.4'/>`
  s += `<path d='M128 206 L128 116 q0 -44 52 -44 q52 0 52 44 L232 206 Z' fill='#E8B36A' stroke='${primary}' stroke-width='6'/>`
  s += `<path d='M146 196 L146 122 q0 -32 34 -32 q34 0 34 32 L214 196 Z' fill='#F7DCA8'/>`
  s += hatch(150, 104, 60, 88, 12, primary, 0.14, 2.2)
  s += `<path d='M268 196 q-44 -34 6 -52 q30 -30 66 -8 q44 -6 40 30 q26 30 -14 42 q-52 16 -98 -12 Z' fill='#FFFFFF' stroke='${primary}' stroke-width='5'/>`
  s += `<circle cx='326' cy='172' r='27' fill='#FFB703' stroke='${primary}' stroke-width='4'/><circle cx='316' cy='162' r='8' fill='#FFFFFF' opacity='0.85'/>`
  // 咖啡壶与杯（右）
  s += `<path d='M560 216 L576 108 h104 l16 108 Z' fill='${primary}'/>`
  s += hatch(570, 116, 116, 94, 14, '#FFFFFF', 0.16, 2.4)
  s += `<path d='M576 128 L508 168 l14 26 L584 162 Z M696 124 q58 10 44 52 q-10 32 -54 28' fill='none' stroke='${primary}' stroke-width='13'/>`
  s += `<rect x='604' y='82' width='48' height='28' rx='8' fill='${accent}' stroke='${primary}' stroke-width='4'/>`
  s += `<rect x='736' y='164' width='84' height='54' rx='9' fill='${accent}' stroke='${primary}' stroke-width='5'/><path d='M820 176 q34 4 26 24 q-6 18 -30 16' fill='none' stroke='${primary}' stroke-width='9'/>`
  s += `<ellipse cx='778' cy='166' rx='42' ry='8' fill='#3A2410'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${752 + i * 26} 146 q-12 -24 2 -44 q12 -17 0 -36' stroke='${primary}' stroke-width='5' fill='none' opacity='${0.65 - i * 0.14}' stroke-linecap='round'/>`
  // 报纸（左下斜放）
  s += `<g transform='rotate(-7 110 220)'><rect x='18' y='176' width='184' height='84' fill='#FFFFFF' stroke='${primary}' stroke-width='4'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='34' y1='${196 + i * 13}' x2='${186 - (i % 3) * 26}' y2='${196 + i * 13}' stroke='${primary}' stroke-width='4.5' opacity='0.5'/>`
  s += `<rect x='34' y='184' width='66' height='10' fill='${accent}'/></g>`
  s += spark(492, 70, 17, accent) + spark(96, 62, 14, accent, 0.8)
  return uri(860, 270, s)
}

// ── quotes：超现实门（开门透光 + 钥匙 + 云，梯子加实） ──────────
export function surrealDoorArt(ink: string, object: string, sky: string): string {
  let s = grain(780, 580, 300, ink, 263, 0.06, 1.4)
  // 拱门内开门透光
  s += `<path d='M430 470 L430 210 A118 118 0 0 1 666 210 L666 470 Z' fill='${ink}'/>`
  s += `<path d='M458 470 L458 226 A90 90 0 0 1 638 226 L638 470 Z' fill='${object}'/>`
  s += `<path d='M548 140 L638 176 L638 470 L548 470 Z' fill='#FFFFFF' opacity='0.92' stroke='${ink}' stroke-width='5'/>`
  s += hatch(556, 160, 74, 300, 15, ink, 0.14, 2.4)
  s += `<circle cx='618' cy='322' r='10' fill='${ink}'/>`
  s += `<path d='M458 470 L638 470 L740 560 L360 560 Z' fill='${object}' opacity='0.5'/>`
  // 门内远山小景
  s += `<circle cx='508' cy='238' r='30' fill='#FFFFFF' opacity='0.9'/>`
  s += `<path d='M458 420 L522 344 L578 398 L620 360 L638 386 L638 470 L458 470 Z' fill='${ink}' opacity='0.72'/>`
  // 梯子（实色，靠向门）
  s += `<g transform='rotate(13 250 330)'><rect x='206' y='120' width='15' height='420' fill='${ink}'/><rect x='286' y='120' width='15' height='420' fill='${ink}'/>`
  for (let y = 152; y < 530; y += 44) s += `<rect x='206' y='${y}' width='95' height='13' fill='${ink}'/>`
  s += `</g>`
  s += hatch(196, 130, 120, 400, 19, sky, 0.35, 3)
  // 悬浮钥匙与云
  s += `<g transform='rotate(-24 150 120)'><circle cx='104' cy='120' r='34' fill='none' stroke='${ink}' stroke-width='13'/><rect x='132' y='112' width='104' height='16' fill='${ink}'/><rect x='196' y='128' width='15' height='34' fill='${ink}'/><rect x='224' y='128' width='15' height='26' fill='${ink}'/></g>`
  const cloud = (cx: number, cy: number, sc: number) => {
    let g = `<g fill='#FFFFFF' opacity='0.95'>`
    for (const [dx, dy, r] of [[-70, 12, 40], [-26, -14, 52], [28, -18, 58], [76, 10, 42], [0, 18, 54]] as const) g += `<circle cx='${cx + dx * sc}' cy='${cy + dy * sc}' r='${r * sc}'/>`
    return g + '</g>'
  }
  s += cloud(150, 500, 0.82) + cloud(700, 96, 0.66)
  for (const [x, y] of [[96, 300], [360, 110], [716, 300]] as const) s += `<path d='M${x} ${y} q14 -13 28 0 q14 -13 28 0' stroke='${ink}' stroke-width='5' fill='none' opacity='0.8'/>`
  s += spark(392, 180, 17, ink, 0.75) + spark(706, 430, 15, ink, 0.65)
  return uri(780, 580, s)
}

// ── minimal：枯笔圆相（笔锋/飞白/墨点，留白不破） ───────────────
export function ensoArt(ink: string, accent: string): string {
  let s = grain(440, 440, 260, accent, 271, 0.1, 1.3)
  // 主笔：分段弧，粗细与透明度渐变（起笔重、收笔飞白）
  const cx = 220, cy = 220, R = 152
  for (let i = 0; i < 64; i++) {
    const t = i / 64, a0 = -0.5 + t * Math.PI * 1.78, a1 = a0 + Math.PI * 1.78 / 64 + 0.012
    const wdt = 7 + Math.sin(Math.min(1, t * 1.25) * Math.PI) * 30 * (1 - t * 0.55)
    s += `<path d='M${r1(cx + Math.cos(a0) * R)} ${r1(cy + Math.sin(a0) * R)} A${R} ${R} 0 0 1 ${r1(cx + Math.cos(a1) * R)} ${r1(cy + Math.sin(a1) * R)}' stroke='${ink}' stroke-width='${r1(wdt)}' fill='none' stroke-linecap='round' opacity='${r1(0.96 - t * 0.42)}'/>`
  }
  // 飞白细丝（收笔段）
  for (let i = 0; i < 30; i++) {
    const t = 0.72 + i * 0.009, a = -0.5 + t * Math.PI * 1.78, rr = R + (i % 5 - 2) * 7
    s += `<path d='M${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)} A${rr} ${rr} 0 0 1 ${r1(cx + Math.cos(a + 0.16) * rr)} ${r1(cy + Math.sin(a + 0.16) * rr)}' stroke='${ink}' stroke-width='${r1(2.6 - i * 0.05)}' fill='none' opacity='${r1(0.75 - i * 0.02)}'/>`
  }
  // 起笔墨团与溅点
  s += `<ellipse cx='${r1(cx + Math.cos(-0.5) * R)}' cy='${r1(cy + Math.sin(-0.5) * R)}' rx='30' ry='21' fill='${ink}' transform='rotate(38 ${r1(cx + Math.cos(-0.5) * R)} ${r1(cy + Math.sin(-0.5) * R)})'/>`
  const rnd = seeded(277)
  for (let i = 0; i < 42; i++) { const a = rnd() * Math.PI * 2, rr = R + 26 + rnd() * 52; s += `<circle cx='${r1(cx + Math.cos(a) * rr)}' cy='${r1(cy + Math.sin(a) * rr)}' r='${r1(1.2 + rnd() * 3.6)}' fill='${ink}' opacity='${r1(0.25 + rnd() * 0.55)}'/>` }
  // 圆心小石与淡影
  s += `<ellipse cx='220' cy='262' rx='46' ry='17' fill='${accent}' opacity='0.4'/>`
  s += `<path d='M188 252 q32 -30 64 0 q-8 18 -32 18 q-24 0 -32 -18 Z' fill='${ink}' opacity='0.82'/>`
  s += hatch(196, 232, 48, 34, 9, '#FFFFFF', 0.3, 2)
  return uri(440, 440, s)
}

// ── minimal：斜裂第二层（平行回声带 + 撕纸边 + 细排线） ─────────
export function diagonalHatchArt(ink: string, accent: string): string {
  let s = ''
  for (let i = 0; i < 9; i++) {
    const y = 26 + i * 34
    s += `<path d='M0 ${y + 64} L440 ${y} L440 ${y + 9 - i} L0 ${y + 73 - i} Z' fill='${i % 3 === 2 ? accent : ink}' opacity='${r1(0.62 - i * 0.062)}'/>`
  }
  s += hatch(0, 0, 440, 320, 15, ink, 0.1, 1.8)
  // 撕纸锯齿边
  let d = 'M0 306'
  for (let x = 0; x <= 440; x += 22) d += ` L${x + 11} ${r1(292 + (x / 22 % 3) * 7)} L${x + 22} 306`
  s += `<path d='${d} L440 320 L0 320 Z' fill='${ink}' opacity='0.85'/>`
  s += grain(440, 320, 200, ink, 281, 0.08, 1.3)
  return uri(440, 320, s)
}

// ── minimal：半调球（网点明暗塑造，非同心环） ────────────────────
export function halftoneSphereArt(ink: string, accent: string): string {
  let s = grain(360, 360, 160, accent, 283, 0.12, 1.3)
  s += halftone(6, 6, 348, 348, 15, ink, (u, v) => {
    const dx = u - 0.5, dy = v - 0.5, d = Math.hypot(dx, dy)
    if (d > 0.48) return 0
    const light = Math.max(0, 1 - Math.hypot(u - 0.34, v - 0.3) * 1.55)
    return Math.min(1, (1 - light * 0.92) * (0.55 + d * 0.9))
  }, 0.95)
  s += `<ellipse cx='180' cy='340' rx='128' ry='15' fill='${ink}' opacity='0.18'/>`
  s += `<circle cx='122' cy='108' r='17' fill='#FFFFFF' opacity='0.85'/>`
  return uri(360, 360, s)
}

// ── minimal：蚀环日冕（流光射线 + 星点 + 轨道） ─────────────────
export function eclipseArt(ink: string, accent: string): string {
  let s = grain(520, 520, 380, ink, 293, 0.4, 1.6)
  const cx = 260, cy = 260
  // 日冕射线（长短交替，弯曲）
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, len = 56 + (i % 6) * 21 + Math.sin(i * 2.3) * 16
    const x1 = cx + Math.cos(a) * 196, y1 = cy + Math.sin(a) * 196
    const x2 = cx + Math.cos(a + 0.09) * (196 + len), y2 = cy + Math.sin(a + 0.09) * (196 + len)
    s += `<path d='M${r1(x1)} ${r1(y1)} Q${r1(cx + Math.cos(a + 0.04) * (196 + len * 0.55))} ${r1(cy + Math.sin(a + 0.04) * (196 + len * 0.55))} ${r1(x2)} ${r1(y2)}' stroke='${ink}' stroke-width='${r1(3.6 - (i % 4) * 0.6)}' fill='none' opacity='${r1(0.82 - (i % 5) * 0.13)}' stroke-linecap='round'/>`
  }
  // 轨道椭圆与卫星点
  s += `<ellipse cx='${cx}' cy='${cy}' rx='244' ry='86' fill='none' stroke='${accent}' stroke-width='2.6' stroke-dasharray='4 11' opacity='0.85' transform='rotate(-18 ${cx} ${cy})'/>`
  s += `<circle cx='462' cy='196' r='9' fill='${ink}'/><circle cx='66' cy='338' r='6' fill='${accent}'/>`
  s += spark(84, 84, 15, ink, 0.9) + spark(448, 420, 13, ink, 0.8) + spark(452, 76, 11, accent)
  return uri(520, 520, s)
}

// ── minimal：水磨石样本片（三块材料切面） ────────────────────────
export function terrazzoSwatchesArt(chip1: string, chip2: string, chip3: string, accent: string, ink: string): string {
  let s = ''
  const swatch = (cx: number, cy: number, r: number, base: string, seed: number) => {
    let g = `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${base}' stroke='${ink}' stroke-width='4'/>`
    g += `<clipPath id='tz${cx}'><circle cx='${cx}' cy='${cy}' r='${r}'/></clipPath><g clip-path='url(#tz${cx})'>`
    const rnd = seeded(seed), cols = [chip1, chip2, chip3, accent, ink]
    for (let i = 0; i < 130; i++) {
      const x = cx - r + rnd() * r * 2, y = cy - r + rnd() * r * 2, wdt = 5 + rnd() * 24, hgt = 4 + rnd() * 17
      g += `<path d='M${r1(x)} ${r1(y)} l${r1(wdt)} ${r1(hgt * 0.3)} l${r1(-wdt * 0.4)} ${r1(hgt)} l${r1(-wdt * 0.8)} ${r1(-hgt * 0.5)} Z' fill='${cols[i % 5]}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
    }
    g += `<path d='M${cx - r} ${cy - r * 0.42} A${r} ${r} 0 0 1 ${cx + r * 0.4} ${cy - r * 0.92} L${cx - r * 0.2} ${cy - r * 0.1} Z' fill='#FFFFFF' opacity='0.34'/>`
    return g + '</g>'
  }
  s += swatch(112, 150, 98, chip1, 307) + swatch(292, 118, 82, chip2, 311) + swatch(448, 168, 92, chip3, 313)
  s += `<ellipse cx='112' cy='262' rx='92' ry='13' fill='${ink}' opacity='0.16'/><ellipse cx='292' cy='214' rx='76' ry='11' fill='${ink}' opacity='0.14'/><ellipse cx='448' cy='274' rx='86' ry='12' fill='${ink}' opacity='0.16'/>`
  return uri(560, 300, s)
}

// ── pixel：高分榜机厅柱廊（像素砖柱 + 地面） ─────────────────────
export function pixelPillarsArt(primary: string, accent: string): string {
  let s = pxDither(1080, 1920, 50, primary, 317, 0.07)
  const pillar = (x: number) => {
    let g = ''
    for (let y = 0; y < 1920; y += 44) {
      g += `<rect x='${x}' y='${y}' width='66' height='40' fill='${primary}' opacity='${y % 176 === 0 ? 0.34 : 0.17}'/>`
      g += `<rect x='${x + 8}' y='${y + 8}' width='50' height='9' fill='${accent}' opacity='0.32'/>`
    }
    g += `<rect x='${x - 10}' y='0' width='86' height='34' fill='${accent}' opacity='0.75'/><rect x='${x - 10}' y='1886' width='86' height='34' fill='${accent}' opacity='0.75'/>`
    return g
  }
  s += pillar(18) + pillar(996)
  // 像素地面
  for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) s += `<rect x='${i * 45}' y='${1790 + j * 44}' width='45' height='44' fill='${primary}' opacity='${0.1 + j * 0.07}'/>`
  // 顶部像素拱
  for (let i = 0; i < 16; i++) { const x = 120 + i * 56, y = 44 + Math.abs(i - 7.5) * 13; s += `<rect x='${x}' y='${r1(y)}' width='48' height='26' fill='${accent}' opacity='${0.5 - Math.abs(i - 7.5) * 0.04}'/>` }
  return uri(1080, 1920, s)
}

// ── pixel：落日前景（星/光束/草地花/萤火，方块不平滑） ──────────
export function pixelSunsetFxArt(accent: string, primary: string): string {
  let s = ''
  const rnd = seeded(331)
  for (let i = 0; i < 130; i++) { const x = Math.floor(rnd() * 132) * 8, y = Math.floor(rnd() * 66) * 8, sz = i % 9 === 0 ? 16 : 8; s += `<rect x='${x}' y='${y}' width='${sz}' height='${sz}' fill='#FFFFFF' opacity='${r1(0.3 + rnd() * 0.7)}'/>` }
  // 灯塔光束（阶梯像素）
  for (let i = 0; i < 26; i++) { const x = 216 + i * 30, y = 836 - i * 13; s += `<rect x='${x}' y='${y}' width='30' height='${18 + i * 2}' fill='${accent}' opacity='${r1(0.4 - i * 0.013)}'/>` }
  // 前景草与花（像素簇）
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(rnd() * 108) * 10, y = 1180 + Math.floor(rnd() * 15) * 10
    s += `<rect x='${x}' y='${y - 20}' width='8' height='30' fill='${primary}' opacity='${r1(0.35 + rnd() * 0.55)}'/>`
    if (i % 6 === 0) s += `<rect x='${x - 6}' y='${y - 34}' width='20' height='14' fill='${accent}' opacity='0.9'/>`
  }
  // 萤火
  for (let i = 0; i < 44; i++) s += `<rect x='${Math.floor(rnd() * 130) * 8}' y='${760 + Math.floor(rnd() * 48) * 8}' width='9' height='9' fill='${accent}' opacity='${r1(0.4 + rnd() * 0.6)}'/>`
  // 像素云（阶梯）
  const cloud = (x: number, y: number, sc: number) => {
    let g = ''
    for (const [dx, dy, wdt] of [[0, 24, 190], [36, 0, 118], [78, -22, 74]] as const) g += `<rect x='${x + dx * sc}' y='${y + dy * sc}' width='${wdt * sc}' height='${26 * sc}' fill='#FFFFFF' opacity='0.2'/>`
    return g
  }
  s += cloud(96, 430, 1) + cloud(742, 356, 0.8) + cloud(560, 512, 0.62)
  return uri(1080, 1350, s)
}

// ── pixel：掌机屏幕关卡（砖块/管道/金币/旗帜） ──────────────────
export function pixelPlatformArt(): string {
  let s = `<rect width='440' height='320' fill='#9BBC0F'/>`
  s += pxDither(440, 320, 16, '#0F380F', 337, 0.14)
  // 云与山
  const cloud = (x: number, y: number) => `<rect x='${x}' y='${y}' width='96' height='22' fill='#E0F8D0'/><rect x='${x + 22}' y='${y - 18}' width='52' height='20' fill='#E0F8D0'/>`
  s += cloud(36, 52) + cloud(286, 38)
  s += `<path d='M0 262 L92 168 L184 262 Z' fill='#306230'/><path d='M238 262 L330 184 L422 262 Z' fill='#306230' opacity='0.75'/>`
  for (let i = 0; i < 8; i++) s += `<rect x='${36 + i * 13}' y='${226 - i * 8}' width='11' height='11' fill='#0F380F' opacity='0.5'/>`
  // 砖块平台与问号砖
  const brick = (x: number, y: number, q: boolean) => {
    let g = `<rect x='${x}' y='${y}' width='44' height='44' fill='${q ? '#E0A800' : '#B45A32'}' stroke='#0F380F' stroke-width='4'/>`
    if (q) g += `<rect x='${x + 15}' y='${y + 8}' width='15' height='9' fill='#0F380F'/><rect x='${x + 24}' y='${y + 15}' width='9' height='12' fill='#0F380F'/><rect x='${x + 16}' y='${y + 25}' width='13' height='8' fill='#0F380F'/><rect x='${x + 17}' y='${y + 36}' width='10' height='7' fill='#0F380F'/>`
    else g += `<path d='M${x} ${y + 15} h44 M${x} ${y + 30} h44 M${x + 22} ${y} v15 M${x + 11} ${y + 15} v15 M${x + 33} ${y + 15} v15 M${x + 22} ${y + 30} v14' stroke='#0F380F' stroke-width='3.4'/>`
    return g
  }
  s += brick(120, 138, false) + brick(164, 138, true) + brick(208, 138, false) + brick(252, 138, true) + brick(330, 96, false)
  // 金币列
  for (let i = 0; i < 5; i++) { const x = 128 + i * 46; s += `<rect x='${x}' y='92' width='24' height='32' fill='#F8D838' stroke='#0F380F' stroke-width='4'/><rect x='${x + 8}' y='100' width='8' height='16' fill='#E0A800'/>` }
  // 管道
  s += `<rect x='318' y='196' width='78' height='70' fill='#2E9E4F' stroke='#0F380F' stroke-width='5'/><rect x='306' y='172' width='102' height='30' fill='#37B85C' stroke='#0F380F' stroke-width='5'/>`
  s += `<rect x='330' y='204' width='14' height='62' fill='#8FE3A8' opacity='0.8'/>`
  // 地面砖
  for (let x = 0; x < 440; x += 44) { s += `<rect x='${x}' y='266' width='44' height='54' fill='#B45A32' stroke='#0F380F' stroke-width='4'/>`; s += `<path d='M${x} 284 h44 M${x + 22} 266 v18 M${x + 11} 284 v18 M${x + 33} 284 v18' stroke='#0F380F' stroke-width='3.2'/>` }
  // 旗帜
  s += `<rect x='52' y='84' width='9' height='182' fill='#0F380F'/><path d='M61 88 h62 l-20 22 l20 22 h-62 Z' fill='#D82800' stroke='#0F380F' stroke-width='4'/><circle cx='56' cy='80' r='10' fill='#F8D838' stroke='#0F380F' stroke-width='4'/>`
  return uri(440, 320, s)
}

// ── pixel：BOSS 本体（像素魔王：角/翼/巨眼/利爪） ───────────────
export function pixelBossArt(accent: string, primary: string): string {
  let s = pxDither(640, 430, 20, primary, 347, 0.13)
  // 锁链（两侧）
  for (const x of [36, 572]) for (let y = 0; y < 300; y += 34) s += `<rect x='${x}' y='${y}' width='30' height='22' fill='none' stroke='${primary}' stroke-width='7' opacity='${0.75 - y / 600}'/>`
  // 翼（像素阶梯）
  const wing = (dir: number) => {
    let g = ''
    for (let i = 0; i < 9; i++) {
      const wdt = 150 - i * 13, x = dir > 0 ? 320 + 66 : 320 - 66 - wdt
      g += `<rect x='${x}' y='${86 + i * 26}' width='${wdt}' height='24' fill='${accent}' opacity='${0.92 - i * 0.085}'/>`
      g += `<rect x='${dir > 0 ? x + wdt - 26 : x}' y='${110 + i * 26}' width='26' height='30' fill='${accent}' opacity='${0.8 - i * 0.07}'/>`
    }
    return g
  }
  s += wing(-1) + wing(1)
  // 躯干精灵
  const boss = [
    '......KK..........KK......',
    '.....KAAK........KAAK.....',
    '....KAAAAK......KAAAAK....',
    '.....KAAAKKKKKKKKAAAK.....',
    '......KBBBBBBBBBBBBK......',
    '....KBBBBBBBBBBBBBBBBK....',
    '...KBBWWBBBBBBBBBBWWBBK...',
    '...KBWWWWBBBBBBBBWWWWBK...',
    '..KBBBWWBBBBBBBBBBWWBBBK..',
    '..KBBBBBBBBBBBBBBBBBBBBK..',
    '..KBBBBBBBKKKKKKBBBBBBBK..',
    '...KBBBBBKAAAAAAKBBBBBK...',
    '....KBBBBKAKAAKAKBBBBK....',
    '.....KBBBKAAAAAAKBBBK.....',
    '......KBBKKKKKKKKBBK......',
    '....KKKBBBBBBBBBBBBKKK....',
    '..KKAAAKBBBBBBBBBBKAAAKK..',
    '.KAAAAAKBBBBBBBBBBKAAAAAK.',
    '.KAAKAAKBBBBBBBBBBKAAKAAK.',
    '..KK.KK.KBBBBBBBBK.KK.KK..',
    '.......KBBBK..KBBBK.......',
    '......KBBBBK..KBBBBK......',
    '.....KAAAKK....KKAAAK.....',
  ]
  s += pxSprite(boss, { K: '#0B0614', A: accent, B: '#3B1D5E', W: primary }, 320 - 13 * 17, 36, 17)
  // 巨眼（胸口）
  s += `<rect x='272' y='196' width='96' height='62' fill='${primary}'/><rect x='296' y='206' width='48' height='42' fill='${accent}'/><rect x='312' y='216' width='16' height='22' fill='#0B0614'/>`
  // 地面裂纹与余烬
  for (let i = 0; i < 14; i++) s += `<rect x='${60 + i * 38}' y='${404 + (i % 3) * 8}' width='30' height='8' fill='${accent}' opacity='${0.5 + (i % 4) * 0.13}'/>`
  const rnd = seeded(349)
  for (let i = 0; i < 70; i++) s += `<rect x='${Math.floor(rnd() * 78) * 8}' y='${Math.floor(rnd() * 52) * 8}' width='8' height='8' fill='${accent}' opacity='${r1(0.3 + rnd() * 0.7)}'/>`
  return uri(640, 430, s)
}

// ── pixel：开机桌面（CRT + 卡带 + 软盘 + 键盘） ─────────────────
export function pixelDeskArt(primary: string, accent: string): string {
  let s = pxDither(820, 180, 18, primary, 353, 0.12)
  // CRT 显示器（左）
  s += `<rect x='30' y='14' width='230' height='128' fill='${primary}' opacity='0.16' stroke='${primary}' stroke-width='7'/>`
  s += `<rect x='52' y='32' width='186' height='92' fill='#04140A' stroke='${primary}' stroke-width='5'/>`
  for (let i = 0; i < 6; i++) s += `<rect x='66' y='${46 + i * 13}' width='${120 - (i % 3) * 34}' height='7' fill='${i === 4 ? accent : primary}' opacity='0.9'/>`
  s += `<rect x='118' y='142' width='54' height='16' fill='${primary}'/><rect x='82' y='158' width='126' height='12' fill='${primary}'/>`
  // 主机 + 卡带（中）
  s += `<rect x='300' y='104' width='240' height='58' fill='${primary}' opacity='0.2' stroke='${primary}' stroke-width='6'/>`
  s += `<rect x='356' y='18' width='128' height='92' fill='${accent}' stroke='${primary}' stroke-width='6'/>`
  for (let i = 0; i < 6; i++) s += `<rect x='${372 + i * 16}' y='30' width='9' height='34' fill='#0B0614' opacity='0.65'/>`
  s += `<rect x='372' y='72' width='96' height='26' fill='#0B0614' opacity='0.8'/><rect x='384' y='80' width='52' height='9' fill='${accent}'/>`
  s += `<rect x='322' y='126' width='66' height='14' fill='${accent}'/><rect x='462' y='126' width='52' height='14' fill='${primary}'/>`
  // 软盘与手柄（右）
  s += `<rect x='584' y='34' width='104' height='104' fill='${primary}' opacity='0.85'/><rect x='606' y='34' width='58' height='44' fill='#0B0614'/><rect x='638' y='42' width='18' height='28' fill='${primary}'/><rect x='600' y='92' width='72' height='34' fill='${accent}'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='608' y='${100 + i * 9}' width='${48 - i * 12}' height='5' fill='#0B0614' opacity='0.7'/>`
  s += `<path d='M712 96 h84 v40 l-26 30 h-34 l-12 -20 h-24 l-12 20 h-34 l-26 -30 v-40 Z' fill='${primary}' opacity='0.2' stroke='${primary}' stroke-width='6'/>`
  s += `<rect x='668' y='108' width='14' height='42' fill='${primary}'/><rect x='654' y='122' width='42' height='14' fill='${primary}'/>`
  s += `<rect x='742' y='106' width='18' height='18' fill='${accent}'/><rect x='766' y='128' width='18' height='18' fill='${accent}'/>`
  // 桌面线
  s += `<rect x='0' y='170' width='820' height='8' fill='${primary}' opacity='0.55'/>`
  return uri(820, 180, s)
}

// ── pixel：街机后巷背景（砖墙/霓虹牌/雨/水洼，淡） ─────────────
export function pixelAlleyArt(primary: string, accent: string, danger: string): string {
  let s = ''
  // 像素砖墙
  for (let y = 0, row = 0; y < 1000; y += 42, row++) for (let x = row % 2 ? -40 : 0; x < 1000; x += 84)
    s += `<rect x='${x + 3}' y='${y + 3}' width='78' height='36' fill='${primary}' opacity='${(row + x / 84) % 5 === 0 ? 0.07 : 0.03}'/>`
  // 霓虹牌（右上，像素字形框）
  s += `<rect x='742' y='120' width='196' height='300' fill='none' stroke='${danger}' stroke-width='9' opacity='0.38'/>`
  s += `<rect x='758' y='136' width='164' height='268' fill='none' stroke='${accent}' stroke-width='5' opacity='0.32'/>`
  const glyph = ['.XX.', 'X..X', 'X..X', '.XX.', 'X..X', 'X..X', 'X..X']
  s += `<g opacity='0.42'>` + pxSprite(glyph, { X: danger }, 798, 168, 21) + `</g>`
  s += `<g opacity='0.38'>` + pxSprite(['XXXX', 'X...', 'XXX.', 'X...', 'X...', 'XXXX'], { X: accent }, 800, 336, 19) + `</g>`
  // 雨（像素斜线）
  const rnd = seeded(359)
  for (let i = 0; i < 170; i++) { const x = Math.floor(rnd() * 122) * 8, y = Math.floor(rnd() * 118) * 8; s += `<rect x='${x}' y='${y}' width='5' height='22' fill='${accent}' opacity='${r1(0.07 + rnd() * 0.22)}' transform='rotate(14 ${x} ${y})'/>` }
  // 水洼反光
  for (let i = 0; i < 30; i++) s += `<rect x='${60 + (i % 10) * 92}' y='${918 + Math.floor(i / 10) * 26}' width='${44 + (i % 3) * 18}' height='8' fill='${i % 4 ? accent : danger}' opacity='${0.18 + (i % 4) * 0.09}'/>`
  // 面摊暖棚（左下小景，呼应文案）
  s += `<rect x='52' y='742' width='190' height='16' fill='${danger}' opacity='0.4'/>`
  for (let i = 0; i < 6; i++) s += `<rect x='${58 + i * 32}' y='742' width='16' height='30' fill='${i % 2 ? primary : danger}' opacity='0.38'/>`
  s += `<rect x='72' y='800' width='150' height='74' fill='${primary}' opacity='0.16' stroke='${primary}' stroke-width='5'/>`
  s += `<circle cx='118' cy='826' r='17' fill='${primary}' opacity='0.75'/><path d='M96 852 h44 l-8 18 h-28 Z' fill='${accent}' opacity='0.9'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='${104 + i * 14}' y='${788 - i * 4}' width='6' height='18' fill='${primary}' opacity='0.6'/>`
  return uri(1000, 1000, s)
}
