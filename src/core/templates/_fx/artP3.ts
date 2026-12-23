// src/core/templates/_fx/artP3.ts
// 第3组（cute/scifi/chinese/acg）B 级打磨 + scifi-cyber-city 弱图重做的主体/细节层。
// 每张一幅手写路径场景（远/中/近三层），走 image data URI 通道；颜色取各模板默认
// preset 色族，换 preset 不与底色打架。SVG 内不排字：招牌字走模板 text 元素，
// 招牌图形（碗/伞/钥匙等）画成路径。# 统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 区域内撒点：糖霜/砂粒/星尘/釉面气泡等，密度随层级 */
function speck(x: number, y: number, w: number, h: number, n: number, color: string, seed: number, rMax = 3, op = 0.5): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(x + rnd() * w)}' cy='${r1(y + rnd() * h)}' r='${r1(0.8 + rnd() * rMax)}' fill='${color}' opacity='${r1(op * (0.4 + rnd() * 0.6))}'/>`
  return s
}
/** 椭圆内短弧毛流：兔/猫/熊的绒毛走向 */
function fur(cx: number, cy: number, rx: number, ry: number, n: number, color: string, seed: number, len = 16, op = 0.35): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.92
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d
    const dx = (rnd() - 0.5) * len, dy = len * (0.5 + rnd() * 0.7)
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(dx * 0.4)} ${r1(dy * 0.6)} ${r1(dx)} ${r1(dy)}' stroke='${color}' stroke-width='2.2' fill='none' stroke-linecap='round' opacity='${r1(op * (0.5 + rnd() * 0.5))}'/>`
  }
  return s
}
/** 星野：大小两档 + 少数十字芒 */
function starfield(w: number, h: number, n: number, seed: number, color = '#FFFFFF'): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = rnd() < 0.12 ? 2.6 + rnd() * 1.8 : 0.9 + rnd() * 1.5
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='${color}' opacity='${r1(0.35 + rnd() * 0.65)}'/>`
    if (rnd() < 0.06) s += `<path d='M${r1(x - r * 4)} ${r1(y)} H${r1(x + r * 4)} M${r1(x)} ${r1(y - r * 4)} V${r1(y + r * 4)}' stroke='${color}' stroke-width='1.4' opacity='0.55'/>`
  }
  return s
}
/** 雨丝：斜短线，近粗远细 */
function rain(w: number, h: number, n: number, seed: number, color: string, op = 0.4): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, l = 26 + rnd() * 54
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x - l * 0.22)}' y2='${r1(y + l)}' stroke='${color}' stroke-width='${r1(1.2 + rnd() * 1.8)}' opacity='${r1(op * (0.4 + rnd() * 0.6))}' stroke-linecap='round'/>`
  }
  return s
}
/** 草叶/芦苇束 */
function grass(x: number, y: number, h: number, color: string, seed: number, n = 9, wdt = 3): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * h * 0.14 + (rnd() - 0.5) * 8, hh = h * (0.65 + rnd() * 0.55)
    s += `<path d='M${r1(x)} ${r1(y)} Q${r1(x + dx * 0.3)} ${r1(y - hh * 0.62)} ${r1(x + dx)} ${r1(y - hh)}' stroke='${color}' stroke-width='${wdt}' fill='none' stroke-linecap='round' opacity='${r1(0.6 + rnd() * 0.4)}'/>`
  }
  return s
}
/** 花瓣/落叶飘散 */
function petals(x: number, y: number, w: number, h: number, n: number, color: string, seed: number, sz = 13): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const px = x + rnd() * w, py = y + rnd() * h, k = sz * (0.6 + rnd() * 0.8), rot = Math.round(rnd() * 360)
    s += `<path d='M0 ${r1(-k)} Q${r1(k * 0.75)} ${r1(-k * 0.2)} 0 ${r1(k)} Q${r1(-k * 0.75)} ${r1(-k * 0.2)} 0 ${r1(-k)} Z' fill='${color}' opacity='${r1(0.5 + rnd() * 0.5)}' transform='translate(${r1(px)} ${r1(py)}) rotate(${rot})'/>`
  }
  return s
}
/** 建筑窗格：亮窗比例与色温随机 */
function windows(x: number, y: number, w: number, h: number, cols: number, rows: number, lit: string[], seed: number, litRatio = 0.55): string {
  const rnd = seeded(seed); let s = ''
  const cw = w / cols, ch = h / rows
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = rnd() < litRatio
    s += `<rect x='${r1(x + c * cw + cw * 0.22)}' y='${r1(y + r * ch + ch * 0.24)}' width='${r1(cw * 0.56)}' height='${r1(ch * 0.5)}' fill='${on ? lit[Math.floor(rnd() * lit.length)] : '#1B2440'}' opacity='${on ? r1(0.55 + rnd() * 0.45) : 0.85}'/>`
  }
  return s
}
/** 同心涟漪/砂纹环（椭圆） */
function ripples(cx: number, cy: number, r0: number, r1v: number, n: number, color: string, squash = 0.42, op = 0.5): string {
  let s = ''
  for (let i = 0; i < n; i++) {
    const r = r0 + ((r1v - r0) * i) / Math.max(1, n - 1)
    s += `<ellipse cx='${cx}' cy='${cy}' rx='${r1(r)}' ry='${r1(r * squash)}' fill='none' stroke='${color}' stroke-width='${r1(2.6 - i * 0.08)}' opacity='${r1(op * (1 - i / (n + 2)))}'/>`
  }
  return s
}

// ── SVG 字形通道（替代 ♡★✓♪ 文本字形）────────────────────────────
export function glyphHeart(color: string): string {
  return uri(100, 100, `<path d='M50 86 C18 62 8 44 8 30 C8 16 19 7 31 7 C40 7 47 12 50 20 C53 12 60 7 69 7 C81 7 92 16 92 30 C92 44 82 62 50 86 Z' fill='none' stroke='${color}' stroke-width='7' stroke-linejoin='round'/><path d='M24 26 q4 -8 12 -8' stroke='${color}' stroke-width='6' fill='none' stroke-linecap='round'/>`)
}
export function glyphStar(color: string): string {
  let pts = ''
  for (let k = 0; k < 10; k++) { const rr = k % 2 === 0 ? 42 : 18, a = (Math.PI / 5) * k - Math.PI / 2; pts += `${r1(50 + Math.cos(a) * rr)},${r1(52 + Math.sin(a) * rr)} ` }
  return uri(100, 100, `<polygon points='${pts.trim()}' fill='${color}' stroke='${color}' stroke-width='6' stroke-linejoin='round'/>`)
}
export function glyphCheck(color: string): string {
  return uri(100, 100, `<path d='M14 54 L40 80 L88 20' fill='none' stroke='${color}' stroke-width='13' stroke-linecap='round' stroke-linejoin='round'/>`)
}
export function glyphNote(color: string): string {
  return uri(100, 100, `<path d='M38 78 V22 L78 12 V66' fill='none' stroke='${color}' stroke-width='8' stroke-linejoin='round'/><ellipse cx='28' cy='80' rx='13' ry='10' fill='${color}' transform='rotate(-18 28 80)'/><ellipse cx='68' cy='68' rx='13' ry='10' fill='${color}' transform='rotate(-18 68 68)'/>`)
}

// ── 弱图重做：scifi-cyber-city 赛博霓虹都市（1080×1920）────────────
// 提亮三层楼群（远青灰/中靛蓝/近深蓝紫但窗光足），街道积水反光，雨丝，
// 竖招牌只画图形符号（拉面碗/雨伞/钥匙/药十字），可读字由模板 text 叠加。
export function cyberCityP3(): string {
  let s = `<rect width='1080' height='1920' fill='#141A33'/>`
  s += `<rect width='1080' height='760' fill='#1B2347'/>` + starfield(1080, 520, 60, 71, '#BFE3FF')
  s += `<circle cx='884' cy='210' r='86' fill='#E8F2FF' opacity='0.92'/><circle cx='852' cy='188' r='78' fill='#1B2347' opacity='0.88'/>`
  // 远景楼群（提亮的青灰，窗光细密）
  const far: Array<[number, number, number]> = [[-20, 560, 170], [140, 470, 150], [280, 610, 190], [460, 500, 160], [610, 580, 180], [780, 460, 150], [920, 560, 180]]
  far.forEach(([x, top, w], i) => {
    s += `<rect x='${x}' y='${top}' width='${w}' height='${1500 - top}' fill='#2C3A63'/>`
    s += windows(x + 12, top + 26, w - 24, 900, 3, 10, ['#FFE9B8', '#BFE3FF', '#FFD1E8'], 100 + i, 0.5)
    s += `<rect x='${x + w / 2 - 3}' y='${top - 54}' width='6' height='54' fill='#2C3A63'/><circle cx='${x + w / 2}' cy='${top - 60}' r='7' fill='#FF5C7A'/>`
  })
  // 中景楼群（靛蓝，招牌底板留给 text 元素）
  const mid: Array<[number, number, number, string]> = [[30, 820, 230, '#232E55'], [300, 720, 200, '#27335E'], [560, 800, 240, '#212B50'], [830, 700, 220, '#26315C']]
  mid.forEach(([x, top, w, fill], i) => {
    s += `<rect x='${x}' y='${top}' width='${w}' height='${1560 - top}' fill='${fill}'/>`
    s += windows(x + 16, top + 30, w - 32, 640, 3, 8, ['#FFF3C4', '#A5F3FC', '#FBCFE8'], 200 + i, 0.62)
    s += `<rect x='${x}' y='${top}' width='${w}' height='10' fill='#3D4E86'/>`
  })
  // 高架轨道 + 列车（中景横贯）
  s += `<rect x='0' y='1064' width='1080' height='16' fill='#39497C'/><rect x='0' y='1096' width='1080' height='8' fill='#2C3A63'/>`
  for (let x = 60; x < 1080; x += 180) s += `<rect x='${x}' y='1104' width='22' height='300' fill='#232E55'/>`
  s += `<g><rect x='596' y='972' width='452' height='92' rx='26' fill='#D7E6F5'/><rect x='596' y='972' width='452' height='26' rx='13' fill='#22D3EE'/>`
  for (let i = 0; i < 7; i++) s += `<rect x='${624 + i * 60}' y='1012' width='42' height='34' rx='6' fill='#FFF3C4'/>`
  s += `<circle cx='1030' cy='1030' r='10' fill='#FFE9B8'/></g>`
  // 近景两侧楼体（深但不死黑，边缘有光）
  s += `<path d='M0 1920 V980 L196 920 V1920 Z' fill='#1A2145'/><path d='M1080 1920 V900 L884 960 V1920 Z' fill='#1C2450'/>`
  s += windows(18, 1040, 150, 560, 2, 8, ['#FFF3C4', '#A5F3FC'], 301, 0.66)
  s += windows(912, 1030, 150, 560, 2, 8, ['#FBCFE8', '#FFF3C4'], 302, 0.66)
  s += `<path d='M196 920 V1920' stroke='#F0ABFC' stroke-width='5' opacity='0.75'/><path d='M884 960 V1920' stroke='#22D3EE' stroke-width='5' opacity='0.75'/>`
  // 竖招牌板（图形符号；字在模板层）：左拉面碗 / 右雨伞 / 左下钥匙 / 右下药十字
  const sign = (x: number, y: number, w: number, h: number, fill: string, edge: string) =>
    `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='14' fill='${fill}' stroke='${edge}' stroke-width='5'/>`
  s += sign(52, 1120, 104, 330, '#2A1450', '#F0ABFC')
  s += `<g stroke='#FFD1E8' stroke-width='7' fill='none' stroke-linecap='round'><path d='M70 1206 h68 q-6 34 -34 34 q-28 0 -34 -34 Z' fill='#FFD1E8' stroke='none'/><path d='M82 1188 q6 -14 0 -26 M104 1188 q6 -14 0 -26 M126 1188 q6 -14 0 -26'/><line x1='78' y1='1262' x2='130' y2='1262'/></g>`
  s += sign(924, 1080, 104, 330, '#0B2B3D', '#22D3EE')
  s += `<g stroke='#A5F3FC' stroke-width='7' fill='none' stroke-linecap='round'><path d='M940 1196 a36 36 0 0 1 72 0 q-12 -10 -24 0 q-12 -10 -24 0 q-12 -10 -24 0 Z' fill='#A5F3FC' stroke='none'/><path d='M976 1160 v74 q0 16 -16 14'/></g>`
  s += sign(52, 1490, 104, 250, '#0B2B3D', '#22D3EE')
  s += `<g stroke='#A5F3FC' stroke-width='7' fill='none' stroke-linecap='round'><circle cx='104' cy='1560' r='22'/><path d='M104 1582 v74 M104 1628 h24 M104 1656 h18'/></g>`
  s += sign(924, 1450, 104, 250, '#2A1450', '#F0ABFC')
  s += `<path d='M962 1510 h28 v28 h28 v28 h-28 v28 h-28 v-28 h-28 v-28 h28 Z' fill='#FFD1E8'/>`
  // 街道与积水反光（近景）
  s += `<path d='M196 1560 H884 L1080 1920 H0 Z' fill='#11172F'/>`
  const rnd = seeded(909)
  for (let i = 0; i < 90; i++) {
    const y = 1580 + rnd() * 320, wdt = 26 + rnd() * 150, x = 120 + rnd() * (840 - wdt)
    const col = ['#F0ABFC', '#22D3EE', '#FFE9B8', '#A5F3FC'][Math.floor(rnd() * 4)]
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(wdt)}' height='${r1(3 + rnd() * 5)}' rx='3' fill='${col}' opacity='${r1(0.14 + rnd() * 0.4)}'/>`
  }
  s += `<path d='M300 1920 L486 1560 M780 1920 L594 1560' stroke='#3D4E86' stroke-width='6' opacity='0.8'/>`
  // 撑伞行人剪影（近景主体锚点）
  s += `<g fill='#0B1026'><path d='M452 1696 a88 88 0 0 1 176 0 q-22 -18 -44 0 q-22 -18 -44 0 q-22 -18 -44 0 q-22 -18 -44 0 Z'/><rect x='536' y='1608' width='7' height='150'/><circle cx='540' cy='1728' r='24'/><path d='M514 1750 q26 -14 52 0 l10 96 h-24 l-12 -64 l-14 64 h-24 Z'/></g>`
  s += `<ellipse cx='540' cy='1862' rx='96' ry='14' fill='#22D3EE' opacity='0.22'/>`
  s += rain(1080, 1920, 120, 55, '#BFE3FF', 0.34)
  return uri(1080, 1920, s)
}

// ── cute ────────────────────────────────────────────────────────────
// 云朵小兔：垂耳兔抱胡萝卜坐云团，绒毛/围巾针脚/云层三档（360×408）
export function bunnyP3(): string {
  let s = ''
  s += `<ellipse cx='180' cy='352' rx='158' ry='46' fill='#FFFFFF'/><ellipse cx='104' cy='330' rx='84' ry='42' fill='#F2F8FF'/><ellipse cx='262' cy='328' rx='80' ry='40' fill='#FFFFFF'/>`
  s += speck(40, 300, 280, 70, 60, '#Bcd9f2'.toLowerCase(), 12, 2.4, 0.5)
  // 垂耳
  s += `<path d='M118 96 C70 110 52 196 76 262 C88 292 122 288 128 252 C134 204 132 140 138 104 Z' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='4'/>`
  s += `<path d='M242 96 C290 110 308 196 284 262 C272 292 238 288 232 252 C226 204 228 140 222 104 Z' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='4'/>`
  s += `<path d='M104 128 C84 160 80 214 92 248 C100 266 116 260 118 238 C120 200 118 156 118 128 Z' fill='#FFC9D6'/><path d='M256 128 C276 160 280 214 268 248 C260 266 244 260 242 238 C240 200 242 156 242 128 Z' fill='#FFC9D6'/>`
  // 身体与头
  s += `<ellipse cx='180' cy='288' rx='92' ry='72' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='4'/>`
  s += `<circle cx='180' cy='168' r='86' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='4'/>`
  s += fur(180, 168, 78, 78, 120, '#C9DDF0', 21, 13, 0.4) + fur(180, 292, 84, 62, 90, '#C9DDF0', 22, 13, 0.35)
  // 脸
  s += `<circle cx='146' cy='164' r='9' fill='#334155'/><circle cx='214' cy='164' r='9' fill='#334155'/><circle cx='149' cy='160' r='3' fill='#FFFFFF'/><circle cx='217' cy='160' r='3' fill='#FFFFFF'/>`
  s += `<path d='M172 188 q8 7 16 0 q-2 10 -8 10 q-6 0 -8 -10 Z' fill='#FB7185'/><path d='M180 198 v8 M180 206 q-10 10 -20 2 M180 206 q10 10 20 2' stroke='#94A3B8' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='122' cy='196' rx='17' ry='11' fill='#FFB7C5' opacity='0.85'/><ellipse cx='238' cy='196' rx='17' ry='11' fill='#FFB7C5' opacity='0.85'/>`
  s += `<path d='M96 182 h-34 M100 200 l-30 10 M264 182 h34 M260 200 l30 10' stroke='#C9DDF0' stroke-width='3' stroke-linecap='round'/>`
  // 围巾（针脚虚线）+ 胡萝卜
  s += `<path d='M112 238 q68 30 136 0 l-6 34 q-62 24 -124 0 Z' fill='#FFB7C5'/><path d='M118 252 q62 26 124 0' stroke='#FB7185' stroke-width='3' stroke-dasharray='7 6' fill='none'/>`
  s += `<path d='M232 262 l34 44 l-14 12 l-30 -42 Z' fill='#FF9EBB'/>`
  s += `<g transform='rotate(18 180 318)'><path d='M158 286 h44 l-22 74 Z' fill='#FB923C'/><path d='M164 306 h32 M170 328 h20' stroke='#EA580C' stroke-width='4' stroke-linecap='round'/><path d='M180 286 q-16 -26 -34 -30 M180 286 q0 -30 12 -42 M180 286 q18 -22 34 -24' stroke='#4ADE80' stroke-width='7' fill='none' stroke-linecap='round'/></g>`
  s += `<ellipse cx='128' cy='310' rx='26' ry='17' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='3.4' transform='rotate(-24 128 310)'/><ellipse cx='234' cy='310' rx='26' ry='17' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='3.4' transform='rotate(24 234 310)'/>`
  s += `<ellipse cx='118' cy='356' rx='34' ry='15' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='3.4'/><ellipse cx='244' cy='356' rx='34' ry='15' fill='#FFFFFF' stroke='#D8E6F2' stroke-width='3.4'/>`
  s += petals(10, 10, 340, 200, 16, '#FFD1DC', 31, 9)
  return uri(360, 408, s)
}
// 蜜桃波波：一整颗带绒毛/叶/水珠的蜜桃 + 切开的桃瓣与汽水泡（440×495）
export function peachP3(): string {
  let s = `<ellipse cx='220' cy='452' rx='168' ry='30' fill='#9A3412' opacity='0.14'/>`
  s += `<path d='M220 96 C160 52 66 96 54 198 C42 306 116 442 220 442 C324 442 398 306 386 198 C374 96 280 52 220 96 Z' fill='#FFB59E'/>`
  s += `<path d='M220 96 C180 66 104 92 82 180 C62 262 104 386 176 428 C120 360 104 240 138 156 C160 104 196 92 220 96 Z' fill='#FFD3B8' opacity='0.85'/>`
  s += `<path d='M220 96 C262 62 348 92 372 186 C392 268 356 388 282 430 C336 356 348 238 312 152 C292 104 248 90 220 96 Z' fill='#FB8FA5' opacity='0.75'/>`
  s += `<path d='M220 100 C206 200 206 330 220 438' stroke='#E56B7F' stroke-width='5' fill='none' opacity='0.55'/>`
  s += fur(220, 272, 158, 162, 260, '#FFD9C9', 41, 11, 0.4)
  // 叶与梗
  s += `<path d='M220 96 q6 -34 30 -52' stroke='#92400E' stroke-width='11' fill='none' stroke-linecap='round'/>`
  s += `<path d='M248 52 C300 6 366 14 392 44 C352 92 282 96 248 52 Z' fill='#65A30D'/><path d='M256 52 C306 38 350 40 384 44' stroke='#3F6212' stroke-width='4' fill='none'/>`
  s += `<path d='M214 66 C168 22 104 26 78 54 C116 98 182 102 214 66 Z' fill='#84CC16'/><path d='M206 64 C160 50 116 52 86 54' stroke='#4D7C0F' stroke-width='4' fill='none'/>`
  // 水珠
  const rnd = seeded(43)
  for (let i = 0; i < 46; i++) {
    const x = 80 + rnd() * 280, y = 130 + rnd() * 280, r = 3 + rnd() * 6
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#FFFFFF' opacity='${r1(0.35 + rnd() * 0.4)}'/><circle cx='${r1(x - r * 0.3)}' cy='${r1(y - r * 0.3)}' r='${r1(r * 0.32)}' fill='#FFFFFF' opacity='0.9'/>`
  }
  // 切开的桃瓣（前景右下，露核）
  s += `<g transform='rotate(-16 348 408)'><path d='M292 408 a56 56 0 0 1 112 0 Z' fill='#FFE3C2' stroke='#FB8FA5' stroke-width='7'/><ellipse cx='348' cy='400' rx='17' ry='22' fill='#92400E'/><path d='M348 382 q8 18 0 36' stroke='#78350F' stroke-width='3.4' fill='none'/></g>`
  // 汽水泡升腾
  for (let i = 0; i < 34; i++) {
    const x = 30 + rnd() * 380, y = 20 + rnd() * 430, r = 4 + rnd() * 13
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='none' stroke='#FB7185' stroke-width='2.6' opacity='${r1(0.25 + rnd() * 0.45)}'/>`
  }
  return uri(440, 495, s)
}
// 猫咪咖啡馆：窗台上抱杯的虎斑猫，窗格光/盆栽/吊牌（420×440，压在拱窗内）
export function catCafeP3(): string {
  let s = ''
  s += `<rect x='18' y='372' width='384' height='26' rx='8' fill='#B45309'/><rect x='18' y='372' width='384' height='9' fill='#D97706'/>`
  // 盆栽与小牌（两侧）
  s += `<path d='M52 372 l10 -52 h52 l10 52 Z' fill='#C2410C'/>` + grass(88, 326, 74, '#65A30D', 51, 11, 5)
  s += `<rect x='318' y='300' width='62' height='72' rx='6' fill='#FFFBEB' stroke='#B45309' stroke-width='4'/><path d='M330 322 h38 M330 340 h38 M330 358 h24' stroke='#D97706' stroke-width='4' stroke-linecap='round'/>`
  // 尾巴绕身
  s += `<path d='M318 356 C376 350 392 292 356 262 C330 240 300 258 306 288 C311 314 338 320 348 300' fill='none' stroke='#D97706' stroke-width='30' stroke-linecap='round'/>`
  s += `<path d='M352 268 l14 18 M366 300 l-20 8 M356 334 l-22 -4' stroke='#92400E' stroke-width='7' stroke-linecap='round'/>`
  // 身体/头/耳
  s += `<ellipse cx='210' cy='300' rx='104' ry='82' fill='#F59E0B'/>`
  s += `<path d='M128 128 L112 52 L186 92 Z' fill='#F59E0B'/><path d='M292 128 L308 52 L234 92 Z' fill='#F59E0B'/>`
  s += `<path d='M132 112 L124 72 L166 94 Z' fill='#FBCFE8'/><path d='M288 112 L296 72 L254 94 Z' fill='#FBCFE8'/>`
  s += `<circle cx='210' cy='176' r='96' fill='#FBBF24'/>`
  s += fur(210, 176, 88, 88, 130, '#D97706', 52, 12, 0.32) + fur(210, 306, 96, 74, 100, '#D97706', 53, 12, 0.3)
  // 虎斑纹
  s += `<path d='M176 92 v30 M210 84 v34 M244 92 v30 M122 168 h34 M122 196 h30 M298 168 h-34 M298 196 h-30' stroke='#92400E' stroke-width='7' stroke-linecap='round' opacity='0.75'/>`
  s += `<ellipse cx='210' cy='216' rx='52' ry='38' fill='#FFFBEB'/>`
  s += `<path d='M146 176 q14 12 28 0 M246 176 q14 12 28 0' stroke='#78350F' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M202 204 h16 l-8 10 Z' fill='#E11D48'/><path d='M210 214 q-4 12 -18 8 M210 214 q4 12 18 8' stroke='#92400E' stroke-width='4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M128 208 h-44 M132 226 l-40 12 M292 208 h44 M288 226 l40 12' stroke='#FFFBEB' stroke-width='3.4' stroke-linecap='round'/>`
  s += `<ellipse cx='140' cy='214' rx='18' ry='11' fill='#FDA4AF' opacity='0.8'/><ellipse cx='280' cy='214' rx='18' ry='11' fill='#FDA4AF' opacity='0.8'/>`
  // 抱着的拿铁杯（拉花心形为路径）
  s += `<path d='M164 292 h92 l-10 76 q-36 12 -72 0 Z' fill='#FFFBEB' stroke='#B45309' stroke-width='5'/>`
  s += `<ellipse cx='210' cy='292' rx='46' ry='11' fill='#B45309'/><path d='M210 298 c-10 -10 -26 -2 -20 8 c4 7 14 10 20 14 c6 -4 16 -7 20 -14 c6 -10 -10 -18 -20 -8 Z' fill='#FFFBEB'/>`
  s += `<path d='M256 308 q34 4 28 30 q-5 22 -34 18' fill='none' stroke='#B45309' stroke-width='7'/>`
  s += `<path d='M188 268 q8 -16 0 -30 M222 268 q8 -16 0 -30' stroke='#FFFFFF' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.85'/>`
  s += `<ellipse cx='152' cy='330' rx='30' ry='19' fill='#F59E0B' transform='rotate(-28 152 330)'/><ellipse cx='270' cy='330' rx='30' ry='19' fill='#F59E0B' transform='rotate(28 270 330)'/>`
  s += `<path d='M138 322 l10 12 M152 318 l8 14 M282 322 l-10 12 M268 318 l-8 14' stroke='#92400E' stroke-width='4' stroke-linecap='round'/>`
  // 项圈铃铛
  s += `<path d='M156 258 q54 26 108 0 l-4 18 q-50 20 -100 0 Z' fill='#E11D48'/><circle cx='210' cy='284' r='13' fill='#FDE047' stroke='#B45309' stroke-width='3.4'/><path d='M198 288 h24' stroke='#B45309' stroke-width='3'/>`
  return uri(420, 440, s)
}
// 星空猫猫枕：蜷睡的猫 + 月亮枕 + 被角星图（520×338，深蓝夜）
export function starryKittyP3(): string {
  let s = starfield(520, 200, 70, 61, '#FFE9B8')
  // 月亮枕
  s += `<path d='M428 40 a96 96 0 1 0 54 168 a76 76 0 1 1 -54 -168 Z' fill='#FCD34D'/>`
  s += speck(392, 60, 90, 150, 40, '#D97706', 62, 3, 0.35)
  s += `<path d='M452 118 q10 8 20 0' stroke='#92400E' stroke-width='4.4' fill='none' stroke-linecap='round'/><ellipse cx='446' cy='140' rx='11' ry='7' fill='#FDA4AF' opacity='0.8'/>`
  // 毯子（星图纹）
  s += `<path d='M28 338 C60 262 180 232 300 244 C410 255 486 292 500 338 Z' fill='#1E3A5F'/>`
  s += starfield(480, 90, 60, 63, '#BFDBFE').replace(/cy='([\d.]+)'/g, (_m, v) => `cy='${r1(248 + parseFloat(v) * 0.9)}'`)
  s += `<path d='M60 300 q120 -44 240 -34 q110 9 170 40' stroke='#7DD3FC' stroke-width='3' stroke-dasharray='8 8' fill='none' opacity='0.7'/>`
  // 蜷睡猫身（环抱尾巴）
  s += `<ellipse cx='238' cy='252' rx='168' ry='82' fill='#E8EEF7'/>`
  s += `<path d='M84 268 C60 320 150 344 252 338 C356 332 420 306 404 262 C392 230 330 224 300 248' fill='none' stroke='#C7D5E8' stroke-width='34' stroke-linecap='round'/>`
  s += `<path d='M120 318 l18 -16 M190 330 l14 -18 M268 330 l10 -20 M340 318 l4 -22' stroke='#8FA8C4' stroke-width='6' stroke-linecap='round'/>`
  s += fur(238, 250, 156, 74, 170, '#A9BED6', 64, 12, 0.38)
  // 头枕在爪上
  s += `<path d='M118 176 L104 108 L168 142 Z' fill='#E8EEF7'/><path d='M232 168 L252 102 L292 158 Z' fill='#E8EEF7'/>`
  s += `<path d='M124 158 L116 124 L150 142 Z' fill='#FDA4AF'/><path d='M234 150 L246 118 L268 148 Z' fill='#FDA4AF'/>`
  s += `<circle cx='196' cy='206' r='78' fill='#F2F6FC'/>`
  s += fur(196, 206, 70, 70, 110, '#A9BED6', 65, 11, 0.34)
  s += `<path d='M150 140 v24 M186 132 v26 M222 140 v24' stroke='#8FA8C4' stroke-width='6' stroke-linecap='round' opacity='0.8'/>`
  s += `<path d='M138 206 q13 11 26 0 M228 206 q13 11 26 0' stroke='#334155' stroke-width='5.4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M190 228 h13 l-6.5 8 Z' fill='#FB7185'/><ellipse cx='132' cy='232' rx='16' ry='10' fill='#FDA4AF' opacity='0.75'/><ellipse cx='262' cy='232' rx='16' ry='10' fill='#FDA4AF' opacity='0.75'/>`
  s += `<ellipse cx='196' cy='282' rx='62' ry='20' fill='#F2F6FC'/><path d='M162 272 v18 M196 270 v20 M230 272 v18' stroke='#A9BED6' stroke-width='4' stroke-linecap='round'/>`
  // 呼吸泡泡
  s += `<circle cx='306' cy='168' r='17' fill='none' stroke='#BFDBFE' stroke-width='3.4' opacity='0.85'/><circle cx='338' cy='132' r='12' fill='none' stroke='#BFDBFE' stroke-width='3' opacity='0.7'/><circle cx='362' cy='104' r='8' fill='none' stroke='#BFDBFE' stroke-width='2.6' opacity='0.55'/>`
  return uri(520, 338, s)
}
// 软糖小熊：四只姿势各异（挥手/咬耳/蝴蝶结/打盹），糖霜颗粒（170×182/只）
export function gummyBearP3(color: string, dark: string, pose: number): string {
  let s = `<ellipse cx='85' cy='170' rx='56' ry='10' fill='${dark}' opacity='0.16'/>`
  const armL = pose === 0 ? `<path d='M40 96 C14 84 6 52 20 34 C32 20 50 30 50 50 C50 70 52 86 56 98 Z' fill='${color}'/>`
    : `<ellipse cx='36' cy='112' rx='17' ry='30' fill='${color}' transform='rotate(24 36 112)'/>`
  const armR = pose === 3 ? `<ellipse cx='134' cy='112' rx='17' ry='30' fill='${color}' transform='rotate(-24 134 112)'/>`
    : `<ellipse cx='134' cy='104' rx='17' ry='30' fill='${color}' transform='rotate(-38 134 104)'/>`
  s += armL + armR
  s += `<ellipse cx='52' cy='158' rx='22' ry='15' fill='${color}'/><ellipse cx='118' cy='158' rx='22' ry='15' fill='${color}'/>`
  s += `<ellipse cx='85' cy='116' rx='46' ry='50' fill='${color}'/><ellipse cx='85' cy='126' rx='28' ry='34' fill='#FFFFFF' opacity='0.42'/>`
  s += `<circle cx='48' cy='42' r='21' fill='${color}'/><circle cx='122' cy='42' r='21' fill='${color}'/>`
  s += `<circle cx='48' cy='42' r='10' fill='#FFFFFF' opacity='0.5'/><circle cx='122' cy='42' r='10' fill='#FFFFFF' opacity='0.5'/>`
  if (pose === 1) s += `<circle cx='136' cy='28' r='13' fill='#FFF7ED'/><circle cx='126' cy='20' r='9' fill='#FFF7ED'/>` // 被咬掉一口的耳
  s += `<circle cx='85' cy='66' r='42' fill='${color}'/>`
  s += `<ellipse cx='85' cy='80' rx='20' ry='15' fill='#FFFFFF' opacity='0.55'/>`
  if (pose === 3) s += `<path d='M58 62 q8 7 16 0 M96 62 q8 7 16 0' stroke='${dark}' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  else s += `<circle cx='66' cy='60' r='5.4' fill='${dark}'/><circle cx='104' cy='60' r='5.4' fill='${dark}'/><circle cx='68' cy='58' r='1.8' fill='#FFFFFF'/><circle cx='106' cy='58' r='1.8' fill='#FFFFFF'/>`
  s += `<ellipse cx='85' cy='74' rx='7' ry='5.4' fill='${dark}'/><path d='M85 79 q-2 8 -11 6 M85 79 q2 8 11 6' stroke='${dark}' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='54' cy='78' rx='10' ry='6.4' fill='#FFFFFF' opacity='0.55'/><ellipse cx='116' cy='78' rx='10' ry='6.4' fill='#FFFFFF' opacity='0.55'/>`
  if (pose === 2) s += `<g fill='#E11D48'><path d='M85 26 L58 10 q-12 18 0 32 Z'/><path d='M85 26 L112 10 q12 18 0 32 Z'/><circle cx='85' cy='26' r='8'/></g>`
  if (pose === 3) s += `<path d='M126 34 q14 -6 20 4 q-12 8 -20 -4 Z' fill='#FFFFFF' opacity='0.8'/>`
  // 半透明高光 + 糖霜
  s += `<ellipse cx='62' cy='44' rx='16' ry='9' fill='#FFFFFF' opacity='0.65' transform='rotate(-28 62 44)'/>`
  s += speck(34, 22, 102, 140, 170, '#FFFFFF', 70 + pose, 1.9, 0.75)
  s += speck(40, 30, 90, 126, 60, dark, 80 + pose, 1.4, 0.28)
  return uri(170, 182, s)
}

// 抱抱小恐龙：张开双臂的三角龙宝宝，背鳍/肚皮纹/脚印草丛（540×480）
export function dinoP3(): string {
  let s = `<ellipse cx='270' cy='448' rx='196' ry='28' fill='#1F5B33' opacity='0.14'/>`
  s += grass(70, 452, 66, '#4ADE80', 91, 11, 5) + grass(472, 452, 74, '#22C55E', 92, 11, 5) + grass(150, 458, 44, '#86EFAC', 93, 8, 4)
  // 尾巴
  s += `<path d='M392 356 C478 340 512 282 486 226 C512 300 470 386 386 402 Z' fill='#4ADE80'/>`
  s += `<path d='M452 300 l26 -8 M436 344 l28 -4' stroke='#16A34A' stroke-width='7' stroke-linecap='round'/>`
  // 双臂张开（抱抱姿势）
  s += `<path d='M150 268 C84 240 44 182 58 128 C66 98 104 96 118 124 C136 160 156 206 182 238 Z' fill='#4ADE80'/>`
  s += `<path d='M390 268 C456 240 496 182 482 128 C474 98 436 96 422 124 C404 160 384 206 358 238 Z' fill='#4ADE80'/>`
  s += `<path d='M66 122 l-16 -18 M84 110 l-8 -24 M474 122 l16 -18 M456 110 l8 -24' stroke='#16A34A' stroke-width='7' stroke-linecap='round'/>`
  // 腿脚
  s += `<ellipse cx='196' cy='424' rx='52' ry='30' fill='#4ADE80'/><ellipse cx='344' cy='424' rx='52' ry='30' fill='#4ADE80'/>`
  s += `<path d='M168 414 v18 M196 410 v20 M224 414 v18 M316 414 v18 M344 410 v20 M372 414 v18' stroke='#16A34A' stroke-width='5' stroke-linecap='round'/>`
  // 身体与肚皮
  s += `<ellipse cx='270' cy='322' rx='128' ry='118' fill='#6EE7A0'/>`
  s += `<ellipse cx='270' cy='344' rx='78' ry='88' fill='#FEF9C3'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${206 + i * 4} ${292 + i * 30} q64 ${18 - i * 2} ${128 - i * 8} 0' stroke='#FDE68A' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += speck(160, 230, 220, 190, 90, '#16A34A', 94, 3, 0.22)
  // 头盾（三角龙褶边）+ 脸
  s += `<path d='M270 36 C372 36 430 116 414 206 C402 272 340 306 270 306 C200 306 138 272 126 206 C110 116 168 36 270 36 Z' fill='#22C55E'/>`
  const rnd = seeded(95)
  for (let i = 0; i < 22; i++) {
    const a = (Math.PI * 2 * i) / 22, x = 270 + Math.cos(a) * 132, y = 172 + Math.sin(a) * 124
    if (y > 286) continue
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(9 + rnd() * 5)}' fill='#FEF9C3' opacity='0.9'/>`
  }
  s += `<circle cx='270' cy='188' r='96' fill='#86EFAC'/>`
  s += `<path d='M270 96 l14 40 h-28 Z' fill='#FFFBEB' stroke='#FDE68A' stroke-width='3'/>`
  s += `<circle cx='226' cy='178' r='11' fill='#14532D'/><circle cx='314' cy='178' r='11' fill='#14532D'/><circle cx='230' cy='173' r='3.6' fill='#FFFFFF'/><circle cx='318' cy='173' r='3.6' fill='#FFFFFF'/>`
  s += `<ellipse cx='270' cy='232' rx='46' ry='32' fill='#BBF7D0'/><circle cx='252' cy='222' r='5' fill='#16A34A'/><circle cx='288' cy='222' r='5' fill='#16A34A'/>`
  s += `<path d='M238 244 q32 24 64 0' stroke='#14532D' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='188' cy='222' rx='20' ry='12' fill='#FDA4AF' opacity='0.85'/><ellipse cx='352' cy='222' rx='20' ry='12' fill='#FDA4AF' opacity='0.85'/>`
  // 头顶小花
  s += `<g transform='translate(348 78)'><circle cx='0' cy='-16' r='13' fill='#F9A8D4'/><circle cx='15' cy='-5' r='13' fill='#F9A8D4'/><circle cx='9' cy='13' r='13' fill='#F9A8D4'/><circle cx='-9' cy='13' r='13' fill='#F9A8D4'/><circle cx='-15' cy='-5' r='13' fill='#F9A8D4'/><circle r='9' fill='#FDE047'/></g>`
  return uri(540, 480, s)
}
// 北极熊的围巾：坐姿白熊织围巾，针织纹/毛流/雪堆冰面（640×500）
export function polarP3(): string {
  let s = `<ellipse cx='320' cy='466' rx='252' ry='34' fill='#7FB3D5' opacity='0.35'/>`
  s += `<path d='M60 470 q90 -26 180 -8 M400 462 q110 -18 190 6' stroke='#FFFFFF' stroke-width='7' fill='none' stroke-linecap='round' opacity='0.9'/>`
  // 后腿与脚掌
  s += `<ellipse cx='168' cy='428' rx='86' ry='46' fill='#F4F9FC'/><ellipse cx='472' cy='428' rx='86' ry='46' fill='#F4F9FC'/>`
  s += `<ellipse cx='150' cy='438' rx='34' ry='20' fill='#FBCFE8'/><ellipse cx='490' cy='438' rx='34' ry='20' fill='#FBCFE8'/>`
  s += `<circle cx='116' cy='416' r='10' fill='#F9A8D4'/><circle cx='146' cy='408' r='11' fill='#F9A8D4'/><circle cx='178' cy='414' r='10' fill='#F9A8D4'/><circle cx='462' cy='414' r='10' fill='#F9A8D4'/><circle cx='494' cy='408' r='11' fill='#F9A8D4'/><circle cx='524' cy='416' r='10' fill='#F9A8D4'/>`
  // 身体
  s += `<ellipse cx='320' cy='330' rx='168' ry='142' fill='#FFFFFF'/>`
  s += `<ellipse cx='320' cy='356' rx='104' ry='102' fill='#EFF6FB'/>`
  s += fur(320, 330, 158, 132, 150, '#C9DDF0', 101, 15, 0.4)
  // 手臂捧着毛线球与织针
  s += `<path d='M176 300 C120 330 112 396 156 428 C188 450 226 424 222 382 C218 342 206 316 176 300 Z' fill='#FFFFFF'/>`
  s += `<path d='M464 300 C520 330 528 396 484 428 C452 450 414 424 418 382 C422 342 434 316 464 300 Z' fill='#FFFFFF'/>`
  s += `<circle cx='320' cy='414' r='46' fill='#F97316'/>`
  const rnd = seeded(102)
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI, y = 376 + rnd() * 76
    s += `<path d='M${r1(320 - Math.cos(a) * 42)} ${r1(y)} q42 ${r1((rnd() - 0.5) * 30)} ${r1(Math.cos(a) * 84)} 0' stroke='#EA580C' stroke-width='3.4' fill='none' opacity='0.8'/>`
  }
  s += `<path d='M282 392 L196 322 M358 392 L444 322' stroke='#92400E' stroke-width='7' stroke-linecap='round'/><circle cx='192' cy='318' r='9' fill='#B45309'/><circle cx='448' cy='318' r='9' fill='#B45309'/>`
  s += `<path d='M362 440 q60 26 118 6' stroke='#F97316' stroke-width='5' fill='none' stroke-linecap='round'/>`
  // 头与耳
  s += `<circle cx='222' cy='104' r='40' fill='#FFFFFF'/><circle cx='418' cy='104' r='40' fill='#FFFFFF'/>`
  s += `<circle cx='222' cy='104' r='20' fill='#FBCFE8'/><circle cx='418' cy='104' r='20' fill='#FBCFE8'/>`
  s += `<circle cx='320' cy='168' r='112' fill='#FFFFFF'/>`
  s += fur(320, 168, 102, 102, 110, '#C9DDF0', 103, 13, 0.38)
  s += `<ellipse cx='320' cy='206' rx='56' ry='42' fill='#EFF6FB'/>`
  s += `<circle cx='272' cy='156' r='10' fill='#1E3A4C'/><circle cx='368' cy='156' r='10' fill='#1E3A4C'/><circle cx='275' cy='152' r='3.4' fill='#FFFFFF'/><circle cx='371' cy='152' r='3.4' fill='#FFFFFF'/>`
  s += `<ellipse cx='320' cy='192' rx='17' ry='12' fill='#1E3A4C'/><path d='M320 204 v10 M320 214 q-14 13 -28 4 M320 214 q14 13 28 4' stroke='#5B7A90' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='238' cy='200' rx='22' ry='13' fill='#FDA4AF' opacity='0.8'/><ellipse cx='402' cy='200' rx='22' ry='13' fill='#FDA4AF' opacity='0.8'/>`
  // 橘子围巾（针织 V 纹 + 流苏）
  s += `<path d='M222 262 q98 44 196 0 l-8 52 q-90 36 -180 0 Z' fill='#F97316'/>`
  for (let i = 0; i < 9; i++) s += `<path d='M${240 + i * 20} 282 l10 14 l10 -14' stroke='#C2410C' stroke-width='4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M392 306 l44 96 l-52 18 l-30 -92 Z' fill='#FB923C'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${392 + i * 13} ${414 - i * 2} v26' stroke='#EA580C' stroke-width='5' stroke-linecap='round'/>`
  s += speck(30, 20, 580, 300, 50, '#FFFFFF', 104, 3.4, 0.9)
  return uri(640, 500, s)
}
// 手帐拍立得：芋泥奶茶 + 窗台多肉（与清单文案对位，180×180）
export function stickerPhotoP3(): string {
  let s = `<rect width='180' height='180' fill='#FEF3C7'/><rect width='180' height='104' fill='#BAE6FD'/>`
  s += `<circle cx='146' cy='34' r='17' fill='#FDE047'/>` + speck(0, 0, 180, 100, 40, '#FFFFFF', 111, 2, 0.7)
  s += `<rect y='128' width='180' height='52' fill='#D6A05A'/><path d='M0 140 h180 M0 158 h180' stroke='#B45309' stroke-width='2.4' opacity='0.5'/>`
  // 芋泥奶茶杯（分层/珍珠/吸管）
  s += `<path d='M34 58 h62 l-7 84 q-24 8 -48 0 Z' fill='#FFFBEB' opacity='0.92'/>`
  s += `<path d='M37 84 h56 l-2 26 h-52 Z' fill='#C4B5FD'/><path d='M39 110 h52 l-2 32 q-24 7 -48 0 Z' fill='#8B5CF6' opacity='0.75'/>`
  const rnd = seeded(112)
  for (let i = 0; i < 16; i++) s += `<circle cx='${r1(46 + rnd() * 38)}' cy='${r1(122 + rnd() * 16)}' r='${r1(3.4 + rnd() * 2)}' fill='#292524'/>`
  s += `<ellipse cx='65' cy='58' rx='31' ry='7' fill='#EDE9FE'/><path d='M78 56 L98 16' stroke='#E11D48' stroke-width='9' stroke-linecap='round'/>`
  s += speck(38, 62, 54, 76, 36, '#FFFFFF', 113, 1.8, 0.8)
  // 多肉盆栽（层叠叶瓣）
  s += `<path d='M112 142 l7 -34 h44 l7 34 Z' fill='#C2410C'/><rect x='108' y='102' width='66' height='12' rx='4' fill='#9A3412'/>`
  for (let ring = 0; ring < 3; ring++) {
    const n = 8 - ring * 2, rr = 30 - ring * 9, cy = 96 - ring * 12
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * (i + 0.5)) / n
      const x = 141 + Math.cos(a + Math.PI) * rr, y = cy - Math.sin(a) * rr * 0.55
      s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(13 - ring * 2.4)}' ry='${r1(8 - ring * 1.4)}' fill='${ring === 2 ? '#86EFAC' : '#4ADE80'}' stroke='#16A34A' stroke-width='1.6' transform='rotate(${r1((a * 180) / Math.PI - 90)} ${r1(x)} ${r1(y)})'/>`
    }
  }
  s += speck(112, 62, 58, 44, 30, '#BBF7D0', 114, 1.6, 0.8)
  return uri(180, 180, s)
}
// 软萌块团：完整吉祥物（垂耳/腮红/小脚/草莓发夹/缝线），盖住旧色块（740×760）
export function blobP3(): string {
  let s = `<ellipse cx='370' cy='706' rx='248' ry='40' fill='#5B4353' opacity='0.14'/>`
  // 垂耳
  s += `<path d='M196 210 C120 250 104 400 150 500 C176 556 244 540 250 470 C256 390 244 290 252 224 Z' fill='#FFB6C9'/>`
  s += `<path d='M544 210 C620 250 636 400 590 500 C564 556 496 540 490 470 C484 390 496 290 488 224 Z' fill='#FFB6C9'/>`
  s += `<path d='M196 286 C160 340 156 440 184 488 C200 514 228 500 230 462 C232 404 224 340 222 292 Z' fill='#FFD9E4'/><path d='M544 286 C580 340 584 440 556 488 C540 514 512 500 510 462 C508 404 516 340 518 292 Z' fill='#FFD9E4'/>`
  // 小脚与手
  s += `<ellipse cx='252' cy='682' rx='74' ry='38' fill='#FFB6C9'/><ellipse cx='488' cy='682' rx='74' ry='38' fill='#FFB6C9'/>`
  s += `<ellipse cx='238' cy='690' rx='30' ry='16' fill='#FFD9E4'/><ellipse cx='502' cy='690' rx='30' ry='16' fill='#FFD9E4'/>`
  s += `<ellipse cx='140' cy='520' rx='44' ry='66' fill='#FFB6C9' transform='rotate(28 140 520)'/><ellipse cx='600' cy='520' rx='44' ry='66' fill='#FFB6C9' transform='rotate(-28 600 520)'/>`
  // 身体（软块团，边缘微波浪）+ 肚皮
  s += `<path d='M370 130 C520 130 614 250 606 420 C598 580 500 690 370 690 C240 690 142 580 134 420 C126 250 220 130 370 130 Z' fill='#FFC7D6'/>`
  s += `<ellipse cx='370' cy='540' rx='150' ry='122' fill='#FFF1F5'/>`
  s += fur(370, 410, 220, 260, 220, '#FF9EBB', 121, 14, 0.32)
  s += `<path d='M370 158 C500 158 584 262 578 416' stroke='#FF8FA3' stroke-width='4' stroke-dasharray='10 9' fill='none' opacity='0.8'/>`
  // 脸
  s += `<circle cx='282' cy='368' r='27' fill='#5B4353'/><circle cx='458' cy='368' r='27' fill='#5B4353'/>`
  s += `<circle cx='291' cy='358' r='9' fill='#FFFFFF'/><circle cx='467' cy='358' r='9' fill='#FFFFFF'/><circle cx='274' cy='380' r='4.4' fill='#FFFFFF' opacity='0.85'/><circle cx='450' cy='380' r='4.4' fill='#FFFFFF' opacity='0.85'/>`
  s += `<path d='M246 330 q30 -22 62 -8 M432 322 q32 -14 62 8' stroke='#5B4353' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<path d='M344 446 q26 24 52 0 q-4 34 -26 34 q-22 0 -26 -34 Z' fill='#8A4B5E'/><ellipse cx='370' cy='470' rx='15' ry='8' fill='#FB7185'/>`
  s += `<ellipse cx='212' cy='452' rx='44' ry='27' fill='#FF8FA3' opacity='0.75'/><ellipse cx='528' cy='452' rx='44' ry='27' fill='#FF8FA3' opacity='0.75'/>`
  s += `<path d='M188 440 l20 16 M204 434 l18 18 M532 440 l-20 16 M516 434 l-18 18' stroke='#E11D48' stroke-width='4.4' stroke-linecap='round' opacity='0.65'/>`
  // 草莓发夹
  s += `<g transform='translate(508 196) rotate(18)'><path d='M0 44 C-34 16 -36 -22 -12 -34 C4 -42 30 -36 36 -16 C42 8 24 32 0 44 Z' fill='#F43F5E'/><path d='M-16 -32 q16 -18 36 -6 q-8 14 -20 14 q-12 0 -16 -8 Z' fill='#4ADE80'/>`
  const rnd = seeded(122)
  for (let i = 0; i < 22; i++) s += `<ellipse cx='${r1(-22 + rnd() * 46)}' cy='${r1(-22 + rnd() * 52)}' rx='2.6' ry='4' fill='#FFE4E6'/>`
  s += `</g>`
  // 捧着的奶茶小杯
  s += `<path d='M322 596 h96 l-10 84 q-38 12 -76 0 Z' fill='#FFFBEB' stroke='#E7C9A9' stroke-width='4'/><path d='M326 632 h88 l-3 30 h-82 Z' fill='#FBCFE8'/><ellipse cx='370' cy='596' rx='48' ry='10' fill='#FDE68A'/><path d='M392 594 L420 540' stroke='#F43F5E' stroke-width='11' stroke-linecap='round'/>`
  for (let i = 0; i < 12; i++) s += `<circle cx='${r1(340 + rnd() * 60)}' cy='${r1(656 + rnd() * 16)}' r='5' fill='#5B4353'/>`
  s += speck(150, 160, 440, 480, 110, '#FFFFFF', 123, 2.4, 0.55)
  return uri(740, 760, s)
}
// 果冻软糖细节层：果肉块/气泡/凝水/勺子/薄荷，叠在旧果冻形体上（560×720 透明）
export function jellyDetailP3(): string {
  let s = ''
  const rnd = seeded(131)
  // 果肉块（草莓片/猕猴桃/蜜桃丁）分布在果冻体内
  const strawberry = (x: number, y: number, k: number, rot: number) =>
    `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${k})'><path d='M0 34 C-30 8 -30 -26 -8 -34 C6 -39 28 -32 31 -12 C34 10 18 26 0 34 Z' fill='#FB7185' opacity='0.92'/><path d='M0 26 C-20 6 -20 -18 -5 -25 C5 -28 20 -23 22 -9 C24 7 13 20 0 26 Z' fill='#FDA4AF'/></g>`
  const kiwi = (x: number, y: number, k: number, rot: number) => {
    let g = `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${k})'><ellipse rx='30' ry='24' fill='#84CC16'/><ellipse rx='22' ry='17' fill='#D9F99D'/><ellipse rx='9' ry='7' fill='#F7FEE7'/>`
    for (let i = 0; i < 14; i++) { const a = (Math.PI * 2 * i) / 14; g += `<circle cx='${r1(Math.cos(a) * 15)}' cy='${r1(Math.sin(a) * 11)}' r='1.9' fill='#365314'/>` }
    return g + '</g>'
  }
  s += strawberry(170, 210, 1.15, -14) + strawberry(330, 330, 0.95, 20) + strawberry(210, 430, 0.8, 8)
  s += kiwi(320, 180, 1.1, 12) + kiwi(150, 340, 0.9, -20)
  for (let i = 0; i < 9; i++) s += `<rect x='${r1(110 + rnd() * 300)}' y='${r1(120 + rnd() * 380)}' width='${r1(20 + rnd() * 16)}' height='${r1(18 + rnd() * 14)}' rx='7' fill='#FDBA74' opacity='0.9' transform='rotate(${Math.round(rnd() * 50 - 25)} 260 320)'/>`
  // 气泡与凝水珠
  for (let i = 0; i < 90; i++) {
    const x = 90 + rnd() * 380, y = 70 + rnd() * 500, r = 2.4 + rnd() * 8
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#FFFFFF' opacity='${r1(0.18 + rnd() * 0.4)}'/><circle cx='${r1(x - r * 0.32)}' cy='${r1(y - r * 0.32)}' r='${r1(r * 0.3)}' fill='#FFFFFF' opacity='0.85'/>`
  }
  // 勺子斜插 + 薄荷叶
  s += `<g transform='rotate(24 430 300)'><rect x='420' y='90' width='17' height='300' rx='8' fill='#E5E7EB'/><ellipse cx='428' cy='420' rx='34' ry='48' fill='#F3F4F6'/><ellipse cx='428' cy='420' rx='24' ry='37' fill='#FFD9EA'/></g>`
  s += `<path d='M118 108 C160 66 220 66 246 92 C214 132 150 138 118 108 Z' fill='#4ADE80'/><path d='M128 106 C168 92 208 90 238 92' stroke='#16A34A' stroke-width='4' fill='none'/>`
  s += `<path d='M150 130 C120 96 74 92 52 112 C80 146 128 152 150 130 Z' fill='#86EFAC'/>`
  // 底盘糖霜与散落软糖
  s += `<ellipse cx='270' cy='618' rx='230' ry='42' fill='#FFFFFF' opacity='0.75'/><ellipse cx='270' cy='610' rx='196' ry='32' fill='#FFF1F5'/>`
  s += speck(70, 584, 400, 52, 130, '#FF9DC6', 132, 2.6, 0.7)
  for (let i = 0; i < 7; i++) {
    const x = 60 + rnd() * 440, y = 640 + rnd() * 52
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='30' height='26' rx='9' fill='${['#FF9DC6', '#FDE68A', '#A7F3D0'][i % 3]}' transform='rotate(${Math.round(rnd() * 60 - 30)} ${r1(x)} ${r1(y)})'/>`
  }
  return uri(560, 720, s)
}

// ── scifi ───────────────────────────────────────────────────────────
// 星舰HUD：环内星舰剪影（舰体/引擎/舷窗/天线）+ 行星地表（760×760 透明）
export function hudShipP3(): string {
  let s = starfield(760, 760, 150, 141, '#BFE3FF')
  // 目标行星地表（与旧圆对位：中心约 320,360）
  s += `<circle cx='320' cy='360' r='82' fill='#2E5E8C'/>`
  const rnd = seeded(142)
  for (let i = 0; i < 42; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 70
    s += `<circle cx='${r1(320 + Math.cos(a) * d)}' cy='${r1(360 + Math.sin(a) * d)}' r='${r1(3 + rnd() * 11)}' fill='${rnd() < 0.5 ? '#3E7CB1' : '#1D4266'}' opacity='${r1(0.4 + rnd() * 0.5)}'/>`
  }
  s += `<path d='M252 322 q60 -26 128 -6 M246 378 q74 24 148 2' stroke='#BFE3FF' stroke-width='5' fill='none' opacity='0.5' stroke-linecap='round'/>`
  s += `<path d='M356 292 a82 82 0 0 1 0 136 a96 96 0 0 0 0 -136 Z' fill='#050B18' opacity='0.55'/>`
  // 星舰（斜贯右下，舰艏向右上）
  s += `<g transform='rotate(-16 470 540)'>`
  s += `<path d='M250 540 L560 492 L700 528 L560 576 L300 586 Z' fill='#9FB6CC'/>`
  s += `<path d='M250 540 L560 492 L700 528 L470 540 Z' fill='#C9D9E8'/>`
  s += `<path d='M360 506 L470 452 L560 492 L430 522 Z' fill='#7E97B0'/><path d='M380 578 L480 628 L560 576 L440 560 Z' fill='#6B849C'/>`
  s += `<rect x='206' y='512' width='58' height='64' rx='12' fill='#5B728C'/>`
  s += `<path d='M206 528 L120 540 L206 556 Z' fill='#22D3EE' opacity='0.85'/><path d='M206 536 L156 544 L206 550 Z' fill='#E0F7FF'/>`
  for (let i = 0; i < 16; i++) s += `<rect x='${330 + i * 21}' y='${522 - (i % 3) * 4}' width='11' height='7' rx='2' fill='#FFE9B8' opacity='${r1(0.6 + rnd() * 0.4)}'/>`
  s += `<path d='M300 586 L560 576 M360 506 L430 522 L440 560' stroke='#46617C' stroke-width='4' fill='none'/>`
  s += `<circle cx='596' cy='524' r='15' fill='#E0F7FF'/><circle cx='596' cy='524' r='15' fill='none' stroke='#46617C' stroke-width='4'/>`
  s += `<path d='M470 452 V398 M470 398 h44' stroke='#9FB6CC' stroke-width='6' stroke-linecap='round'/><circle cx='520' cy='398' r='7' fill='#FB7185'/>`
  s += `</g>`
  // 轨道虚线与小卫星
  s += `<ellipse cx='320' cy='360' rx='196' ry='64' fill='none' stroke='#22D3EE' stroke-width='3' stroke-dasharray='10 12' opacity='0.65' transform='rotate(-18 320 360)'/>`
  s += `<g transform='translate(128 268) rotate(-24)'><rect x='-16' y='-11' width='32' height='22' rx='4' fill='#C9D9E8'/><rect x='-58' y='-8' width='38' height='16' fill='#2E5E8C'/><rect x='20' y='-8' width='38' height='16' fill='#2E5E8C'/><path d='M-50 -8 v16 M-38 -8 v16 M28 -8 v16 M40 -8 v16' stroke='#7DD3FC' stroke-width='2.4'/></g>`
  s += speck(0, 0, 760, 760, 70, '#22D3EE', 143, 1.8, 0.5)
  return uri(760, 760, s)
}
// 外星信号：大口径射电望远镜（抛物面网面/馈源支架/基座/山脊）（340×390）
export function signalDishP3(): string {
  let s = starfield(340, 220, 80, 151, '#D9F99D')
  s += `<path d='M0 390 L60 322 L140 348 L230 318 L340 356 V390 Z' fill='#0E2417'/>`
  s += grass(40, 372, 34, '#3F6212', 152, 9, 3.4) + grass(300, 380, 30, '#365314', 153, 8, 3.4)
  // 基座塔架
  s += `<path d='M138 390 L162 268 h34 L222 390 Z' fill='#1F2937'/>`
  s += `<path d='M146 350 h68 M152 314 h56 M146 350 L208 314 M214 350 L152 314' stroke='#4B5563' stroke-width='5'/>`
  s += `<rect x='150' y='248' width='60' height='26' rx='6' fill='#374151'/><circle cx='180' cy='261' r='9' fill='#A3E635'/>`
  // 抛物面（朝左上接收）
  s += `<path d='M42 66 C110 150 236 196 322 176 C268 268 150 292 78 240 C20 198 8 122 42 66 Z' fill='#E5E7EB'/>`
  s += `<path d='M42 66 C110 150 236 196 322 176 C250 226 132 232 72 184 C26 148 20 100 42 66 Z' fill='#F9FAFB'/>`
  const rnd = seeded(154)
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    s += `<path d='M${r1(52 + t * 258)} ${r1(84 + t * 92)} C${r1(110 + t * 60)} ${r1(168 + t * 40)} ${r1(180 + t * 40)} ${r1(196 + t * 22)} ${r1(300 - t * 190)} ${r1(238 - t * 10)}' stroke='#9CA3AF' stroke-width='2.6' fill='none' opacity='0.75'/>`
  }
  for (let i = 0; i < 11; i++) {
    const t = i / 10, x = 60 + t * 244, y = 96 + Math.sin(t * Math.PI) * 66 + t * 62
    s += `<line x1='${r1(x)}' y1='${r1(y - 34)}' x2='${r1(x - 18)}' y2='${r1(y + 52)}' stroke='#9CA3AF' stroke-width='2.2' opacity='0.6'/>`
  }
  s += speck(50, 80, 260, 170, 90, '#6B7280', 155, 2, 0.4)
  // 馈源与三脚支架
  s += `<path d='M70 96 L176 168 M300 176 L176 168 M150 252 L176 168' stroke='#374151' stroke-width='6' stroke-linecap='round'/>`
  s += `<circle cx='176' cy='168' r='17' fill='#111827'/><circle cx='176' cy='168' r='8' fill='#A3E635'/>`
  // 接收波弧
  for (let i = 0; i < 4; i++) s += `<path d='M${26 + i * 26} ${30 + i * 8} a${70 + i * 30} ${70 + i * 30} 0 0 1 ${58 + i * 22} ${-6 - i * 4}' stroke='#A3E635' stroke-width='${5 - i * 0.7}' fill='none' opacity='${0.9 - i * 0.18}' stroke-linecap='round'/>`
  s += `<circle cx='30' cy='26' r='6' fill='#D9F99D'/>`
  return uri(340, 390, s)
}
// 星球档案：行星地表（大陆/陨石坑/极冠/云带/昼夜线）+ 小卫星（440×440）
export function planetP3(): string {
  let s = starfield(440, 440, 110, 161, '#FDE68A')
  s += `<circle cx='220' cy='220' r='168' fill='#8A4B2A'/>`
  s += `<clipPath id='pl'><circle cx='220' cy='220' r='168'/></clipPath><g clip-path='url(#pl)'>`
  const rnd = seeded(162)
  for (let i = 0; i < 26; i++) {
    const x = 70 + rnd() * 300, y = 70 + rnd() * 300, r = 18 + rnd() * 54
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(r)} ${r1(-r * 0.6)} ${r1(r * 1.5)} ${r1(r * 0.2)} q${r1(-r * 0.4)} ${r1(r * 0.9)} ${r1(-r * 1.3)} ${r1(r * 0.7)} q${r1(-r * 0.8)} ${r1(-r * 0.5)} ${r1(r * 0.1)} ${r1(-r * 0.9)} Z' fill='${['#B4663A', '#6E3A20', '#C97E4A', '#7A5A34'][i % 4]}' opacity='${r1(0.5 + rnd() * 0.45)}'/>`
  }
  for (let i = 0; i < 34; i++) {
    const x = 66 + rnd() * 308, y = 66 + rnd() * 308, r = 4 + rnd() * 13
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#5E3018' opacity='0.65'/><path d='M${r1(x - r)} ${r1(y)} a${r1(r)} ${r1(r)} 0 0 1 ${r1(r * 2)} 0' stroke='#E8B07D' stroke-width='2.6' fill='none' opacity='0.8'/>`
  }
  s += `<ellipse cx='220' cy='66' rx='118' ry='34' fill='#F5E6D3' opacity='0.92'/><ellipse cx='220' cy='380' rx='104' ry='28' fill='#EAD9C2' opacity='0.85'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M${70 + i * 8} ${140 + i * 34} q150 ${i % 2 ? 26 : -20} 300 0' stroke='#FDEBD2' stroke-width='${7 - i * 0.5}' fill='none' opacity='${0.34 - i * 0.03}' stroke-linecap='round'/>`
  s += speck(56, 56, 328, 328, 220, '#3E2412', 163, 2.2, 0.4)
  s += `<path d='M292 60 a168 168 0 0 1 0 320 a210 210 0 0 0 0 -320 Z' fill='#04070F' opacity='0.62'/></g>`
  s += `<circle cx='220' cy='220' r='168' fill='none' stroke='#FB923C' stroke-width='3' opacity='0.7'/>`
  s += `<circle cx='220' cy='220' r='186' fill='none' stroke='#FB923C' stroke-width='1.6' stroke-dasharray='4 10' opacity='0.45'/>`
  // 小卫星与轨道
  s += `<ellipse cx='220' cy='220' rx='208' ry='76' fill='none' stroke='#E2E8F0' stroke-width='2.2' stroke-dasharray='8 10' opacity='0.5' transform='rotate(-16 220 220)'/>`
  s += `<circle cx='392' cy='128' r='24' fill='#CBD5E1'/><circle cx='384' cy='120' r='6' fill='#94A3B8'/><circle cx='402' cy='138' r='4.4' fill='#94A3B8'/><path d='M404 108 a24 24 0 0 1 0 40 a30 30 0 0 0 0 -40 Z' fill='#04070F' opacity='0.5'/>`
  return uri(440, 440, s)
}
// 虫洞：螺旋吸积流 + 被拉长的星光 + 小飞船（960×960 透明，蓝移配色）
export function wormholeP3(): string {
  let s = starfield(960, 960, 170, 171, '#BFDBFE')
  const cx = 480, cy = 480
  // 螺旋臂（多股，越近喉部越密越亮）
  for (let arm = 0; arm < 5; arm++) {
    let d = ''
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, a = arm * ((Math.PI * 2) / 5) + t * Math.PI * 3.4
      const r = 448 - t * 356
      d += `${i === 0 ? 'M' : 'L'}${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r * 0.94)} `
    }
    s += `<path d='${d}' stroke='${arm % 2 ? '#60A5FA' : '#93C5FD'}' stroke-width='${7 - arm * 0.7}' fill='none' opacity='${0.34 + arm * 0.09}' stroke-linecap='round'/>`
  }
  // 沿螺旋的物质点
  const rnd = seeded(172)
  for (let i = 0; i < 340; i++) {
    const t = Math.pow(rnd(), 0.7), a = rnd() * Math.PI * 2 + t * Math.PI * 3.2
    const r = 452 - t * 362
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.94
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.2 + t * 3.4 + rnd() * 1.6)}' fill='${rnd() < 0.24 ? '#FDE68A' : '#DBEAFE'}' opacity='${r1(0.3 + t * 0.65)}'/>`
  }
  // 喉部光环与内壁
  s += `<circle cx='${cx}' cy='${cy}' r='96' fill='#020617'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='96' fill='none' stroke='#E0F2FE' stroke-width='7' opacity='0.95'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='112' fill='none' stroke='#3B82F6' stroke-width='16' opacity='0.4'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='70' fill='none' stroke='#93C5FD' stroke-width='3' stroke-dasharray='6 14' opacity='0.8'/>`
  s += starfield(150, 150, 36, 173, '#FFFFFF').replace(/cx='([\d.]+)' cy='([\d.]+)'/g, (_m, a, b) => `cx='${r1(405 + parseFloat(a))}' cy='${r1(405 + parseFloat(b))}'`)
  // 被引力拉长的星光（切向短线）
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2, r = 150 + rnd() * 300
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.94
    const tx = -Math.sin(a), ty = Math.cos(a) * 0.94, l = 12 + (1 - r / 460) * 44
    s += `<line x1='${r1(x - tx * l / 2)}' y1='${r1(y - ty * l / 2)}' x2='${r1(x + tx * l / 2)}' y2='${r1(y + ty * l / 2)}' stroke='#BFDBFE' stroke-width='2.4' opacity='${r1(0.3 + rnd() * 0.5)}' stroke-linecap='round'/>`
  }
  // 小飞船沿切线坠入
  s += `<g transform='translate(742 300) rotate(38)'><path d='M-44 0 L34 -13 L58 0 L34 13 Z' fill='#E2E8F0'/><path d='M-6 -10 L-30 -34 L2 -12 Z' fill='#93C5FD'/><path d='M-6 10 L-30 34 L2 12 Z' fill='#60A5FA'/><circle cx='30' cy='0' r='6' fill='#0EA5E9'/><path d='M-44 0 L-84 -5 L-70 0 L-84 5 Z' fill='#FDE68A' opacity='0.9'/></g>`
  return uri(960, 960, s)
}
// 复古太空海报：细节火箭 + 环形行星 + 宇航员 + 星尘网点（380×700）
export function pulpRocketP3(): string {
  let s = ''
  const rnd = seeded(181)
  for (let i = 0; i < 120; i++) s += `<circle cx='${r1(rnd() * 380)}' cy='${r1(rnd() * 700)}' r='${r1(1 + rnd() * 2.6)}' fill='#1E3A8A' opacity='${r1(0.25 + rnd() * 0.55)}'/>`
  // 环形行星（左上）
  s += `<circle cx='76' cy='104' r='46' fill='#F59E0B'/><path d='M36 88 q40 -16 80 0 M32 116 q44 18 88 0' stroke='#B45309' stroke-width='6' fill='none'/>`
  s += `<ellipse cx='76' cy='104' rx='82' ry='20' fill='none' stroke='#B91C1C' stroke-width='7' transform='rotate(-16 76 104)'/>`
  s += speck(38, 66, 76, 76, 40, '#92400E', 182, 2, 0.4)
  // 月面（底部）
  s += `<path d='M0 700 L0 640 Q120 600 230 632 Q330 660 380 636 V700 Z' fill='#D6C7A8'/>`
  for (let i = 0; i < 16; i++) s += `<ellipse cx='${r1(rnd() * 380)}' cy='${r1(640 + rnd() * 52)}' rx='${r1(8 + rnd() * 22)}' ry='${r1(3 + rnd() * 6)}' fill='#B8A67E' opacity='0.8'/>`
  // 火箭主体
  s += `<path d='M196 60 C248 140 262 260 254 400 L138 400 C130 260 144 140 196 60 Z' fill='#F8FAFC' stroke='#1F2937' stroke-width='6' stroke-linejoin='round'/>`
  s += `<path d='M196 60 C224 104 240 160 248 230 L144 230 C152 160 168 104 196 60 Z' fill='#DC2626'/>`
  s += `<path d='M138 400 L84 520 L146 462 Z' fill='#DC2626' stroke='#1F2937' stroke-width='6' stroke-linejoin='round'/>`
  s += `<path d='M254 400 L308 520 L246 462 Z' fill='#DC2626' stroke='#1F2937' stroke-width='6' stroke-linejoin='round'/>`
  s += `<rect x='158' y='400' width='76' height='58' fill='#374151' stroke='#1F2937' stroke-width='5'/>`
  s += `<path d='M146 318 h100 M142 362 h108' stroke='#1E3A8A' stroke-width='8'/>`
  // 舷窗与宇航员脸
  s += `<circle cx='196' cy='282' r='37' fill='#7DD3FC' stroke='#1F2937' stroke-width='7'/>`
  s += `<circle cx='196' cy='288' r='21' fill='#FDE68A'/><path d='M176 276 a21 21 0 0 1 40 0 l0 -6 a21 15 0 0 0 -40 0 Z' fill='#92400E'/>`
  s += `<circle cx='188' cy='288' r='3.4' fill='#1F2937'/><circle cx='204' cy='288' r='3.4' fill='#1F2937'/><path d='M188 300 q8 7 16 0' stroke='#1F2937' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M172 262 a30 30 0 0 1 20 -14' stroke='#FFFFFF' stroke-width='6' fill='none' stroke-linecap='round'/>`
  // 铆钉与面板线
  for (let i = 0; i < 9; i++) { s += `<circle cx='152' cy='${250 + i * 17}' r='3' fill='#6B7280'/><circle cx='240' cy='${250 + i * 17}' r='3' fill='#6B7280'/>` }
  s += `<path d='M196 398 V458' stroke='#6B7280' stroke-width='4' stroke-dasharray='7 7'/>`
  // 尾焰三层 + 烟团
  s += `<path d='M164 458 C172 540 186 596 196 640 C206 596 220 540 228 458 Z' fill='#F97316'/>`
  s += `<path d='M178 458 C184 522 190 566 196 600 C202 566 208 522 214 458 Z' fill='#FDE047'/>`
  s += `<path d='M188 458 C192 500 194 532 196 556 C198 532 200 500 204 458 Z' fill='#FFFBEB'/>`
  for (let i = 0; i < 22; i++) {
    const x = 96 + rnd() * 200, y = 560 + rnd() * 96, r = 14 + rnd() * 30
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#E7E5E4' opacity='${r1(0.35 + rnd() * 0.4)}'/>`
  }
  s += speck(120, 470, 152, 180, 80, '#FDBA74', 183, 2.6, 0.8)
  return uri(380, 700, s)
}
// 深空禁区：卡戎轨道视觉（冥王星/卡戎双星 + 碎片带 + 残骸卫星）（560×760 透明）
export function hazardOrbitP3(): string {
  let s = starfield(560, 760, 150, 191, '#FECACA')
  // 碎片带轨道
  s += `<ellipse cx='280' cy='380' rx='252' ry='150' fill='none' stroke='#EF4444' stroke-width='3' stroke-dasharray='12 14' opacity='0.75' transform='rotate(-18 280 380)'/>`
  s += `<ellipse cx='280' cy='380' rx='212' ry='118' fill='none' stroke='#FCA5A5' stroke-width='2' stroke-dasharray='4 12' opacity='0.5' transform='rotate(-18 280 380)'/>`
  const rnd = seeded(192)
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, rr = 196 + rnd() * 66
    const x = 280 + Math.cos(a) * rr, y = 380 + Math.sin(a) * rr * 0.58
    const k = 2.4 + rnd() * 8
    s += `<path d='M${r1(x)} ${r1(y - k)} L${r1(x + k)} ${r1(y + k * 0.6)} L${r1(x - k * 0.7)} ${r1(y + k)} Z' fill='${rnd() < 0.3 ? '#FCA5A5' : '#9CA3AF'}' opacity='${r1(0.4 + rnd() * 0.6)}' transform='rotate(${Math.round(rnd() * 360)} ${r1(x)} ${r1(y)})'/>`
  }
  // 冥王星（心形冰原为路径）与卡戎
  s += `<circle cx='248' cy='372' r='104' fill='#C8A687'/>`
  s += `<clipPath id='hz'><circle cx='248' cy='372' r='104'/></clipPath><g clip-path='url(#hz)'>`
  for (let i = 0; i < 20; i++) s += `<circle cx='${r1(156 + rnd() * 184)}' cy='${r1(280 + rnd() * 184)}' r='${r1(6 + rnd() * 24)}' fill='${i % 2 ? '#A97E5C' : '#DEC3A3'}' opacity='0.6'/>`
  s += `<path d='M248 430 C196 392 184 344 214 322 C234 308 248 322 248 338 C248 322 262 308 282 322 C312 344 300 392 248 430 Z' fill='#F3E2C7' opacity='0.95'/>`
  s += speck(150, 274, 196, 196, 130, '#7C5A3A', 193, 2, 0.4)
  s += `<path d='M306 282 a104 104 0 0 1 0 180 a128 128 0 0 0 0 -180 Z' fill='#0A0A0A' opacity='0.55'/></g>`
  s += `<circle cx='430' cy='238' r='46' fill='#9AA3AD'/>`
  for (let i = 0; i < 14; i++) s += `<circle cx='${r1(396 + rnd() * 68)}' cy='${r1(204 + rnd() * 68)}' r='${r1(3 + rnd() * 9)}' fill='#6B7280' opacity='0.7'/>`
  s += `<path d='M456 202 a46 46 0 0 1 0 72 a56 56 0 0 0 0 -72 Z' fill='#0A0A0A' opacity='0.5'/>`
  // 残骸卫星（折断的太阳翼）
  s += `<g transform='translate(118 596) rotate(26)'><rect x='-34' y='-16' width='68' height='32' rx='6' fill='#D1D5DB'/><rect x='-128' y='-13' width='88' height='26' fill='#7F1D1D'/><path d='M-116 -13 v26 M-94 -13 v26 M-72 -13 v26' stroke='#FCA5A5' stroke-width='2.6'/><path d='M34 -10 L104 -34 L118 -16 L48 8 Z' fill='#991B1B'/><circle cx='0' cy='0' r='9' fill='#374151'/><path d='M-20 16 q6 26 -8 44' stroke='#FCA5A5' stroke-width='3.4' fill='none'/></g>`
  s += speck(0, 0, 560, 760, 60, '#EF4444', 194, 1.8, 0.5)
  return uri(560, 760, s)
}
// 戴森球：壳层节点阵列（六边形面板/经纬环/未完工缺口/工程船）（560×560 透明）
export function dysonShellP3(): string {
  let s = starfield(560, 560, 90, 201, '#FDE68A')
  const cx = 280, cy = 280
  // 恒星表面颗粒
  s += `<circle cx='${cx}' cy='${cy}' r='104' fill='#F59E0B'/>`
  const rnd = seeded(202)
  for (let i = 0; i < 160; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 96
    s += `<circle cx='${r1(cx + Math.cos(a) * d)}' cy='${r1(cy + Math.sin(a) * d)}' r='${r1(2 + rnd() * 7)}' fill='${rnd() < 0.5 ? '#FBBF24' : '#D97706'}' opacity='${r1(0.4 + rnd() * 0.55)}'/>`
  }
  s += `<path d='M196 236 q40 -20 76 -4 M300 330 q44 14 78 -8' stroke='#92400E' stroke-width='6' fill='none' opacity='0.5' stroke-linecap='round'/>`
  // 经纬壳层环
  for (let i = 0; i < 5; i++) {
    const rx = 238 - i * 8, ry = 60 + i * 44
    s += `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='${ry}' fill='none' stroke='#FDE68A' stroke-width='${i === 2 ? 5 : 2.6}' opacity='${0.85 - i * 0.12}'/>`
  }
  for (let i = 0; i < 4; i++) {
    const rx = 52 + i * 58
    s += `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='238' fill='none' stroke='#FBBF24' stroke-width='2.4' opacity='0.55'/>`
  }
  // 节点面板（球面分布，右上留未完工缺口）
  for (let i = 0; i < 190; i++) {
    const a = rnd() * Math.PI * 2, d = 150 + rnd() * 96
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.96
    if (x > 400 && y < 190 && rnd() < 0.82) continue
    const k = 5 + rnd() * 8
    s += `<path d='M${r1(x)} ${r1(y - k)} L${r1(x + k * 0.87)} ${r1(y - k / 2)} L${r1(x + k * 0.87)} ${r1(y + k / 2)} L${r1(x)} ${r1(y + k)} L${r1(x - k * 0.87)} ${r1(y + k / 2)} L${r1(x - k * 0.87)} ${r1(y - k / 2)} Z' fill='${rnd() < 0.36 ? '#FDE68A' : '#92600F'}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  // 缺口处的工程船与牵引线
  s += `<g transform='translate(452 128) rotate(-24)'><path d='M-40 0 L30 -12 L52 0 L30 12 Z' fill='#E7E5E4'/><rect x='-14' y='-22' width='34' height='12' fill='#F59E0B'/><circle cx='28' cy='0' r='6' fill='#0EA5E9'/><path d='M-40 0 L-74 -4 L-62 0 L-74 4 Z' fill='#FDE68A'/></g>`
  s += `<path d='M430 150 L386 196 M452 158 L420 210' stroke='#FDE68A' stroke-width='2.6' stroke-dasharray='6 7' opacity='0.8'/>`
  s += `<rect x='368' y='196' width='30' height='24' fill='none' stroke='#FDE68A' stroke-width='3' transform='rotate(18 383 208)'/>`
  return uri(560, 560, s)
}
// 深空漫游：小飞船 + 航迹 + 行星边缘（840×300 透明）
export function odysseyShipP3(): string {
  let s = starfield(840, 300, 130, 211, '#E0F2FE')
  // 航迹虚线（弯向右上航点）
  s += `<path d='M60 252 C260 226 470 160 700 66' stroke='#818CF8' stroke-width='3.4' stroke-dasharray='12 14' fill='none' opacity='0.8'/>`
  s += `<circle cx='716' cy='58' r='17' fill='none' stroke='#E0F2FE' stroke-width='3.4'/><circle cx='716' cy='58' r='5' fill='#E0F2FE'/>`
  s += `<path d='M716 30 v-18 M716 86 v18 M688 58 h-18 M744 58 h18' stroke='#E0F2FE' stroke-width='3' stroke-linecap='round'/>`
  // 飞船（侧影，太阳翼/天线/引擎光）
  s += `<g transform='translate(330 196) rotate(-13)'>`
  s += `<path d='M-150 0 L96 -26 L176 0 L96 26 Z' fill='#CBD5E1'/><path d='M-150 0 L96 -26 L176 0 L20 8 Z' fill='#F1F5F9'/>`
  s += `<path d='M-30 -22 L-96 -84 L30 -30 Z' fill='#64748B'/><path d='M-30 22 L-96 84 L30 30 Z' fill='#475569'/>`
  s += `<rect x='-196' y='-52' width='64' height='104' rx='8' fill='#1E3A5F'/><path d='M-180 -52 v104 M-164 -52 v104 M-148 -52 v104 M-196 -18 h64 M-196 16 h64' stroke='#38BDF8' stroke-width='2.6' opacity='0.8'/>`
  s += `<circle cx='112' cy='-4' r='13' fill='#38BDF8'/><circle cx='112' cy='-4' r='13' fill='none' stroke='#334155' stroke-width='4'/>`
  const rnd = seeded(212)
  for (let i = 0; i < 14; i++) s += `<rect x='${-96 + i * 15}' y='${i % 2 ? 8 : -16}' width='8' height='6' rx='2' fill='#FDE68A' opacity='${r1(0.6 + rnd() * 0.4)}'/>`
  s += `<path d='M-150 -14 L-238 -6 L-214 0 L-238 8 L-150 14 Z' fill='#7DD3FC' opacity='0.85'/><path d='M-150 -6 L-202 0 L-150 6 Z' fill='#FFFFFF'/>`
  s += `<path d='M60 -24 V-72 M60 -72 h40' stroke='#94A3B8' stroke-width='5' stroke-linecap='round'/><circle cx='106' cy='-72' r='6' fill='#FB7185'/>`
  s += `</g>`
  // 远处小行星群
  for (let i = 0; i < 26; i++) {
    const x = 560 + rnd() * 260, y = 150 + rnd() * 130, k = 3 + rnd() * 10
    s += `<path d='M${r1(x)} ${r1(y - k)} L${r1(x + k)} ${r1(y + k * 0.5)} L${r1(x - k * 0.6)} ${r1(y + k)} Z' fill='#94A3B8' opacity='${r1(0.4 + rnd() * 0.55)}'/>`
  }
  s += speck(0, 0, 840, 300, 60, '#818CF8', 213, 1.8, 0.5)
  return uri(840, 300, s)
}
// 石碑：碑面轨道刻线/石纹/基座小宇航员/倒影（320×760 透明）
export function monolithP3(): string {
  let s = ''
  const rnd = seeded(221)
  // 石纹与边缘磨损（碑体 90..230）
  for (let i = 0; i < 130; i++) {
    const x = 96 + rnd() * 128, y = 16 + rnd() * 640, l = 10 + rnd() * 44
    s += `<path d='M${r1(x)} ${r1(y)} q${r1((rnd() - 0.5) * 14)} ${r1(l / 2)} ${r1((rnd() - 0.5) * 10)} ${r1(l)}' stroke='${rnd() < 0.5 ? '#0B2B3D' : '#7DD3FC'}' stroke-width='${r1(1.4 + rnd() * 2)}' fill='none' opacity='${r1(0.14 + rnd() * 0.3)}'/>`
  }
  // 碑面刻的轨道图（圆与连线，非伪字）
  s += `<circle cx='160' cy='190' r='52' fill='none' stroke='#E0F2FE' stroke-width='3.4' opacity='0.9'/>`
  s += `<ellipse cx='160' cy='190' rx='52' ry='19' fill='none' stroke='#7DD3FC' stroke-width='2.6' opacity='0.85'/>`
  s += `<circle cx='160' cy='190' r='9' fill='#E0F2FE'/><circle cx='204' cy='158' r='6' fill='#FDE68A'/>`
  s += `<path d='M160 190 L204 158 M118 226 L160 190 L196 232' stroke='#7DD3FC' stroke-width='2.2' stroke-dasharray='5 6' fill='none' opacity='0.8'/>`
  for (let i = 0; i < 5; i++) s += `<circle cx='160' cy='${330 + i * 62}' r='${30 - i * 4}' fill='none' stroke='#BAE6FD' stroke-width='2.4' opacity='${0.75 - i * 0.11}'/>`
  s += `<path d='M112 640 h96 M126 664 h68' stroke='#E0F2FE' stroke-width='3' opacity='0.7' stroke-linecap='round'/>`
  // 基座与小宇航员剪影
  s += `<path d='M40 700 h240 l22 26 H18 Z' fill='#111827'/><path d='M40 700 h240' stroke='#38BDF8' stroke-width='3.4' opacity='0.8'/>`
  s += `<g fill='#E5E7EB'><circle cx='262' cy='648' r='13'/><path d='M248 662 q14 -8 28 0 l4 38 h-13 l-5 -24 l-5 24 h-13 Z'/><rect x='238' y='664' width='12' height='28' rx='5'/></g>`
  s += `<circle cx='262' cy='648' r='13' fill='none' stroke='#38BDF8' stroke-width='3'/><path d='M254 642 a10 10 0 0 1 12 -6' stroke='#FFFFFF' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='160' cy='742' rx='118' ry='12' fill='#38BDF8' opacity='0.2'/>`
  s += speck(86, 8, 148, 660, 70, '#FFFFFF', 222, 1.7, 0.55)
  return uri(320, 760, s)
}
// 星轨宇宙：行星云带/极光/环系颗粒 + 前景观测台剪影（640×640 透明）
export function cosmosP3(): string {
  let s = starfield(640, 640, 140, 231, '#EAF2FF')
  // 行星（中心约 320,320，r=190，与旧形体对位）
  s += `<clipPath id='cs'><circle cx='320' cy='320' r='190'/></clipPath><g clip-path='url(#cs)'>`
  const bands = ['#8FB8E8', '#6E97C4', '#A9C8EC', '#5E84B4', '#9DBEDF', '#7196BE', '#86AED6']
  bands.forEach((c, i) => { s += `<rect x='120' y='${138 + i * 54}' width='400' height='56' fill='${c}' opacity='0.88'/>` })
  const rnd = seeded(232)
  for (let i = 0; i < 30; i++) {
    const x = 150 + rnd() * 340, y = 150 + rnd() * 340
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(30 + rnd() * 70)} ${r1((rnd() - 0.5) * 26)} ${r1(80 + rnd() * 110)} 0' stroke='${rnd() < 0.5 ? '#EAF2FF' : '#4A6E96'}' stroke-width='${r1(3 + rnd() * 7)}' fill='none' opacity='${r1(0.24 + rnd() * 0.4)}' stroke-linecap='round'/>`
  }
  s += `<ellipse cx='396' cy='392' rx='52' ry='30' fill='#E8B07D' opacity='0.9'/><ellipse cx='396' cy='392' rx='34' ry='19' fill='#D98E5A'/><ellipse cx='396' cy='392' rx='16' ry='9' fill='#B4663A'/>`
  // 极光弧
  for (let i = 0; i < 4; i++) s += `<path d='M${196 + i * 22} ${196 - i * 12} q124 ${-58 - i * 16} 248 0' stroke='#86D9C8' stroke-width='${9 - i * 1.6}' fill='none' opacity='${0.5 - i * 0.09}' stroke-linecap='round'/>`
  s += speck(140, 140, 360, 360, 180, '#FFFFFF', 233, 2, 0.4)
  s += `<path d='M404 140 a190 190 0 0 1 0 360 a238 238 0 0 0 0 -360 Z' fill='#05070F' opacity='0.58'/></g>`
  // 环系颗粒（前后两段）
  for (let i = 0; i < 240; i++) {
    const a = rnd() * Math.PI * 2, rr = 226 + rnd() * 74
    const x = 320 + Math.cos(a) * rr, y = 320 + Math.sin(a) * rr * 0.34
    const front = Math.sin(a) > 0
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.1 + rnd() * 2.8)}' fill='${rnd() < 0.3 ? '#EAF2FF' : '#9DB4C8'}' opacity='${r1((front ? 0.55 : 0.3) + rnd() * 0.4)}' transform='rotate(-14 320 320)'/>`
  }
  // 小卫星
  s += `<circle cx='96' cy='150' r='27' fill='#C7D2DE'/><circle cx='86' cy='140' r='7' fill='#8FA3B5'/><circle cx='108' cy='162' r='5' fill='#8FA3B5'/><path d='M112 128 a27 27 0 0 1 0 44 a34 34 0 0 0 0 -44 Z' fill='#05070F' opacity='0.5'/>`
  return uri(640, 640, s)
}

// ── chinese ─────────────────────────────────────────────────────────
// 景泰蓝：掐丝珐琅瓶（铜丝卷草/牡丹/双耳/木座），补器物形体（400×520）
export function cloisonneP3(): string {
  let s = `<ellipse cx='200' cy='492' rx='132' ry='22' fill='#04263B' opacity='0.55'/>`
  // 木座
  s += `<path d='M112 452 h176 l16 34 H96 Z' fill='#5B3A24'/><path d='M112 452 h176' stroke='#D97706' stroke-width='4'/>`
  s += `<path d='M128 470 q72 -14 144 0' stroke='#3E2716' stroke-width='4' fill='none'/>`
  // 瓶身
  s += `<path d='M168 44 h64 l6 54 c64 26 96 84 92 162 c-4 104 -58 188 -130 188 c-72 0 -126 -84 -130 -188 c-4 -78 28 -136 92 -162 Z' fill='#155E9E'/>`
  s += `<path d='M168 44 h64 l4 34 h-72 Z' fill='#1D6FB8'/><rect x='156' y='36' width='88' height='18' rx='7' fill='#D97706'/>`
  s += `<path d='M120 150 C96 220 104 340 156 414 C104 356 82 240 104 168 Z' fill='#2E7FC2' opacity='0.8'/>`
  s += `<path d='M292 160 C318 240 306 352 252 420 C306 356 324 242 304 176 Z' fill='#0B3D66' opacity='0.75'/>`
  // 双耳（螭龙耳简化为卷云耳）
  s += `<path d='M128 150 C76 150 58 210 84 252 C100 278 134 272 140 244 C145 220 122 208 108 224' fill='none' stroke='#D97706' stroke-width='13' stroke-linecap='round'/>`
  s += `<path d='M272 150 C324 150 342 210 316 252 C300 278 266 272 260 244 C255 220 278 208 292 224' fill='none' stroke='#D97706' stroke-width='13' stroke-linecap='round'/>`
  // 掐丝卷草（金丝螺旋藤蔓满布）
  const rnd = seeded(241)
  for (let i = 0; i < 34; i++) {
    const x = 96 + rnd() * 208, y = 116 + rnd() * 306, r = 9 + rnd() * 17
    s += `<path d='M${r1(x)} ${r1(y)} a${r1(r)} ${r1(r)} 0 1 1 ${r1(r * 1.4)} ${r1(r * 0.6)} a${r1(r * 0.55)} ${r1(r * 0.55)} 0 1 0 ${r1(-r * 0.7)} ${r1(-r * 0.3)}' stroke='#E8B34B' stroke-width='2.8' fill='none' opacity='${r1(0.55 + rnd() * 0.4)}'/>`
  }
  // 牡丹三朵（层叠花瓣）
  const peony = (cx: number, cy: number, k: number, c1: string, c2: string) => {
    let g = ''
    for (let ring = 0; ring < 3; ring++) {
      const n = 8 - ring * 2, rr = (34 - ring * 9) * k
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + ring * 0.4
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr
        g += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(19 * k - ring * 3)}' ry='${r1(12 * k - ring * 2)}' fill='${ring === 2 ? c2 : c1}' stroke='#E8B34B' stroke-width='2.2' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(x)} ${r1(y)})'/>`
      }
    }
    g += `<circle cx='${cx}' cy='${cy}' r='${r1(9 * k)}' fill='#FDE047'/>`
    for (let i = 0; i < 9; i++) { const a = (Math.PI * 2 * i) / 9; g += `<circle cx='${r1(cx + Math.cos(a) * 13 * k)}' cy='${r1(cy + Math.sin(a) * 13 * k)}' r='${r1(2.6 * k)}' fill='#D97706'/>` }
    return g
  }
  s += peony(200, 262, 1.25, '#BE123C', '#FB7185') + peony(128, 368, 0.8, '#0E7490', '#67E8F9') + peony(276, 368, 0.8, '#7C3AED', '#C4B5FD')
  // 叶与釉面气泡
  s += `<path d='M150 318 q-44 -6 -58 -40 q42 -4 58 40 Z' fill='#15803D' stroke='#E8B34B' stroke-width='2.4'/><path d='M252 318 q44 -6 58 -40 q-42 -4 -58 40 Z' fill='#16A34A' stroke='#E8B34B' stroke-width='2.4'/>`
  s += speck(84, 100, 232, 336, 200, '#BAE6FD', 242, 1.9, 0.4)
  s += `<path d='M104 428 q96 26 192 0' stroke='#D97706' stroke-width='6' fill='none'/><path d='M118 140 q82 24 164 0' stroke='#D97706' stroke-width='5' fill='none'/>`
  return uri(400, 520, s)
}
// 藏山阁跋尾：纸纹/虫蛀/栏线/折角/印泥肌理细节层（1080×1080 透明）
export function colophonP3(): string {
  let s = ''
  const rnd = seeded(251)
  // 纸纤维
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 1080, y = rnd() * 1080, l = 8 + rnd() * 30, a = rnd() * Math.PI
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + Math.cos(a) * l)}' y2='${r1(y + Math.sin(a) * l)}' stroke='${rnd() < 0.5 ? '#D8CBB0' : '#EFE6D2'}' stroke-width='1.6' opacity='${r1(0.3 + rnd() * 0.45)}'/>`
  }
  // 虫蛀孔与蛀道
  for (let i = 0; i < 26; i++) {
    const x = 70 + rnd() * 940, y = 70 + rnd() * 940
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(2.4 + rnd() * 4.4)}' fill='#C9B892' opacity='0.85'/><path d='M${r1(x)} ${r1(y)} q${r1((rnd() - 0.5) * 70)} ${r1((rnd() - 0.5) * 70)} ${r1((rnd() - 0.5) * 110)} ${r1((rnd() - 0.5) * 110)}' stroke='#C9B892' stroke-width='2.2' fill='none' opacity='0.55'/>`
  }
  // 水渍晕与霉点
  for (let i = 0; i < 7; i++) {
    const x = 100 + rnd() * 880, y = 100 + rnd() * 880, r = 40 + rnd() * 90
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(r)}' ry='${r1(r * 0.7)}' fill='#E7DCC2' opacity='0.5'/>`
  }
  s += speck(60, 60, 960, 960, 120, '#8A7A58', 252, 2.2, 0.4)
  // 版框双栏线（与竖排文对位的外框）
  s += `<rect x='84' y='84' width='912' height='912' fill='none' stroke='#26221C' stroke-width='4' opacity='0.75'/>`
  s += `<rect x='100' y='100' width='880' height='880' fill='none' stroke='#26221C' stroke-width='1.8' opacity='0.6'/>`
  // 左下：毛笔与砚台小景（填左栏空白）
  s += `<g transform='translate(168 470) rotate(24)'><rect x='-9' y='-150' width='18' height='210' rx='8' fill='#8A5A34'/><path d='M-11 60 q11 58 0 96 q-11 -38 0 -96 Z' fill='#26221C'/><rect x='-11' y='44' width='22' height='20' fill='#B4442F'/></g>`
  s += `<ellipse cx='168' cy='640' rx='74' ry='34' fill='#3A342D'/><ellipse cx='168' cy='632' rx='58' ry='24' fill='#1C1917'/><ellipse cx='150' cy='626' rx='22' ry='8' fill='#57534E' opacity='0.8'/>`
  s += `<path d='M104 700 q64 -18 128 0' stroke='#B4442F' stroke-width='4' fill='none' opacity='0.7'/>`
  // 折角
  s += `<path d='M996 84 L996 168 L912 84 Z' fill='#E3D7BC'/><path d='M996 168 L912 84' stroke='#C9B892' stroke-width='3'/>`
  return uri(1080, 1080, s)
}
// 杨柳青年画：娃娃抱鲤（年画人物主体），莲花/元宝/鞭炮（360×300）
export function nianhuaP3(): string {
  let s = ''
  // 鞭炮串（两侧）
  const crackers = (x: number) => {
    let g = `<path d='M${x} 6 v40' stroke='#7C2D12' stroke-width='4'/>`
    for (let i = 0; i < 7; i++) {
      g += `<rect x='${x - 13}' y='${44 + i * 27}' width='26' height='23' rx='5' fill='#DC2626' stroke='#7C2D12' stroke-width='2.4' transform='rotate(${i % 2 ? 7 : -7} ${x} ${55 + i * 27})'/><path d='M${x - 13} ${55 + i * 27} h26' stroke='#FACC15' stroke-width='3.4'/>`
    }
    return g
  }
  s += crackers(34) + crackers(326)
  // 大鲤鱼（娃娃抱着，鳞片层叠）
  s += `<path d='M84 236 C60 176 96 116 168 104 C244 92 306 140 300 196 C294 250 228 282 162 272 C116 265 94 258 84 236 Z' fill='#F97316'/>`
  s += `<path d='M292 150 L348 104 L340 176 L352 236 L296 214 Z' fill='#EA580C'/>`
  const rnd = seeded(261)
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
    const x = 118 + c * 24 + (r % 2) * 12, y = 140 + r * 26
    s += `<path d='M${x - 13} ${y} a13 13 0 0 0 26 0' fill='none' stroke='#C2410C' stroke-width='3' opacity='0.75'/>`
  }
  s += `<path d='M150 118 q26 -30 62 -26 q-14 28 -62 26 Z' fill='#EA580C'/><path d='M196 262 q30 22 66 12 q-20 -26 -66 -12 Z' fill='#EA580C'/>`
  s += `<circle cx='124' cy='168' r='13' fill='#FFFBEB'/><circle cx='124' cy='168' r='7' fill='#1C1917'/><circle cx='127' cy='164' r='2.6' fill='#FFFFFF'/>`
  s += `<path d='M92 196 q-16 8 -6 24 q16 4 24 -10' fill='none' stroke='#C2410C' stroke-width='5' stroke-linecap='round'/>`
  s += `<path d='M96 224 q10 6 8 16 M112 232 q10 4 10 14' stroke='#FACC15' stroke-width='4' fill='none' stroke-linecap='round'/>`
  s += speck(96, 112, 196, 150, 70, '#FDE68A', 262, 2.2, 0.6)
  // 娃娃（冲天辫/红肚兜/抱鱼的手）
  s += `<circle cx='180' cy='74' r='52' fill='#FFE4C7'/>`
  s += `<path d='M132 52 a52 52 0 0 1 96 0 l0 -8 a52 40 0 0 0 -96 0 Z' fill='#1C1917'/>`
  s += `<circle cx='180' cy='14' r='17' fill='#1C1917'/><path d='M164 22 q16 -12 32 0' stroke='#DC2626' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='158' cy='76' r='6' fill='#1C1917'/><circle cx='202' cy='76' r='6' fill='#1C1917'/>`
  s += `<path d='M146 62 q12 -8 24 -2 M190 60 q12 -6 24 2' stroke='#1C1917' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M164 98 q16 14 32 0' stroke='#B91C1C' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='140' cy='94' r='12' fill='#FB7185' opacity='0.85'/><circle cx='220' cy='94' r='12' fill='#FB7185' opacity='0.85'/>`
  s += `<circle cx='180' cy='88' r='4' fill='#DC2626'/>`
  s += `<path d='M128 122 q52 -20 104 0 l10 62 q-62 22 -124 0 Z' fill='#DC2626'/>`
  s += `<path d='M180 128 l14 22 l-14 22 l-14 -22 Z' fill='#FACC15'/>`
  s += `<path d='M126 140 C92 156 78 196 96 224 C108 242 134 234 140 212 C146 188 142 162 126 140 Z' fill='#FFE4C7'/>`
  s += `<path d='M234 140 C268 156 282 196 264 224 C252 242 226 234 220 212 C214 188 218 162 234 140 Z' fill='#FFE4C7'/>`
  // 莲花与元宝（前景）
  const lotus = (x: number, y: number, k: number) =>
    `<g transform='translate(${x} ${y}) scale(${k})'><path d='M0 -34 C16 -14 16 10 0 26 C-16 10 -16 -14 0 -34 Z' fill='#F9A8D4'/><path d='M-34 -16 C-14 -12 0 4 -2 24 C-22 16 -34 2 -34 -16 Z' fill='#F472B6'/><path d='M34 -16 C14 -12 0 4 2 24 C22 16 34 2 34 -16 Z' fill='#F472B6'/><circle cy='6' r='7' fill='#FDE047'/></g>`
  s += lotus(66, 268, 0.9) + lotus(298, 272, 0.75)
  s += `<path d='M150 284 q30 -22 60 0 q-6 18 -30 18 q-24 0 -30 -18 Z' fill='#FACC15' stroke='#B45309' stroke-width='3.4'/><ellipse cx='180' cy='280' rx='17' ry='9' fill='#FDE047' stroke='#B45309' stroke-width='3'/>`
  return uri(360, 300, s)
}
// 青花瓷：盘心山水（远山/宝塔/渔舟/松）钴蓝分水（520×520 透明）
export function porcelainP3(): string {
  let s = `<clipPath id='pc'><circle cx='260' cy='260' r='196'/></clipPath><g clip-path='url(#pc)'>`
  s += `<circle cx='260' cy='260' r='196' fill='#F8FAFC'/>`
  const rnd = seeded(271)
  // 远山分水（浓淡三档）
  const ridge = (base: number, amp: number, color: string, op: number, seed: number) => {
    const r = seeded(seed); let d = `M40 ${base}`
    for (let x = 40; x <= 480; x += 36) d += ` L${x} ${r1(base - amp * (0.35 + r() * 0.75))}`
    d += ` L480 ${base + 130} L40 ${base + 130} Z`
    return `<path d='${d}' fill='${color}' opacity='${op}'/>`
  }
  s += ridge(250, 120, '#93C5FD', 0.55, 272) + ridge(310, 104, '#3B82C4', 0.72, 273) + ridge(376, 84, '#1E40AF', 0.88, 274)
  // 皴线
  for (let i = 0; i < 110; i++) {
    const x = 70 + rnd() * 380, y = 190 + rnd() * 220, l = 12 + rnd() * 30
    s += `<path d='M${r1(x)} ${r1(y)} l${r1(l * 0.5)} ${r1(l)}' stroke='#1E3A8A' stroke-width='2' opacity='${r1(0.2 + rnd() * 0.4)}' stroke-linecap='round'/>`
  }
  // 宝塔（左）与亭子（右）
  s += `<g fill='#1E40AF'><rect x='128' y='238' width='34' height='96'/><path d='M112 244 L145 214 L178 244 Z'/><path d='M118 282 L145 258 L172 282 Z'/><path d='M122 318 L145 298 L168 318 Z'/><rect x='141' y='188' width='8' height='30'/></g>`
  s += `<rect x='137' y='252' width='16' height='22' fill='#F8FAFC'/><rect x='137' y='292' width='16' height='22' fill='#F8FAFC'/>`
  s += `<g fill='#1E3A8A'><path d='M356 300 L402 268 L448 300 Z'/><rect x='368' y='300' width='8' height='44'/><rect x='428' y='300' width='8' height='44'/><rect x='362' y='342' width='80' height='9'/></g>`
  // 江面与渔舟
  s += `<rect x='40' y='392' width='440' height='90' fill='#DBEAFE' opacity='0.85'/>`
  for (let i = 0; i < 26; i++) {
    const y = 402 + rnd() * 66, x = 60 + rnd() * 340, w = 26 + rnd() * 70
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(w / 2)} -7 ${r1(w)} 0' stroke='#2563EB' stroke-width='2.6' fill='none' opacity='${r1(0.3 + rnd() * 0.45)}' stroke-linecap='round'/>`
  }
  s += `<g><path d='M216 428 q44 20 96 0 l-14 20 h-68 Z' fill='#1E40AF'/><path d='M262 428 V384 M262 384 l34 40 M262 384 l-28 40' stroke='#1E40AF' stroke-width='4.4'/><path d='M262 388 L292 424 H262 Z' fill='#EFF6FF'/><circle cx='238' cy='412' r='8' fill='#1E40AF'/><path d='M238 420 l-4 12 M246 416 l22 14' stroke='#1E40AF' stroke-width='4.4' stroke-linecap='round'/></g>`
  // 松枝探入（前景右上）
  s += `<path d='M480 120 C420 140 380 176 362 224' stroke='#1E3A8A' stroke-width='9' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 34; i++) {
    const t = rnd(), x = 478 - t * 118, y = 118 + t * 104
    const a = -0.4 - rnd() * 1.8, l = 13 + rnd() * 18
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + Math.cos(a) * l)}' y2='${r1(y + Math.sin(a) * l)}' stroke='#1E40AF' stroke-width='2.6' opacity='${r1(0.5 + rnd() * 0.5)}' stroke-linecap='round'/>`
  }
  // 飞鸟与钴料斑
  s += `<path d='M150 128 q12 -12 24 0 q12 -12 24 0 M226 104 q10 -10 20 0 q10 -10 20 0' stroke='#1E40AF' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
  s += speck(70, 80, 380, 380, 150, '#1D4ED8', 275, 2, 0.35)
  s += `</g><circle cx='260' cy='260' r='196' fill='none' stroke='#1E40AF' stroke-width='4' opacity='0.8'/>`
  s += `<circle cx='260' cy='260' r='212' fill='none' stroke='#60A5FA' stroke-width='2.4' stroke-dasharray='3 9' opacity='0.7'/>`
  return uri(520, 520, s)
}
// 方寸篆刻：印石侧面/刻刀/印泥盒/拓片纸场景（640×300 透明，标题压中部留白）
export function sealSceneP3(): string {
  let s = ''
  const rnd = seeded(281)
  // 拓片纸（两侧，朱文小印为路径方块）
  s += `<g transform='rotate(-6 110 170)'><rect x='34' y='66' width='152' height='208' fill='#FFFBF0' stroke='#D6C7A8' stroke-width='3'/><rect x='74' y='104' width='72' height='72' fill='#B91C1C'/><circle cx='110' cy='140' r='24' fill='none' stroke='#FFFBF0' stroke-width='6'/><circle cx='110' cy='140' r='7' fill='#FFFBF0'/><circle cx='92' cy='122' r='5' fill='#FFFBF0'/><circle cx='128' cy='122' r='5' fill='#FFFBF0'/><circle cx='92' cy='158' r='5' fill='#FFFBF0'/><circle cx='128' cy='158' r='5' fill='#FFFBF0'/><path d='M58 204 h104 M58 228 h84' stroke='#A89B7D' stroke-width='4' stroke-linecap='round'/></g>`
  s += `<g transform='rotate(5 534 170)'><rect x='458' y='66' width='152' height='208' fill='#FFFBF0' stroke='#D6C7A8' stroke-width='3'/><rect x='498' y='104' width='72' height='72' fill='none' stroke='#292524' stroke-width='5'/><path d='M534 116 L556 152 L512 152 Z' fill='none' stroke='#292524' stroke-width='6' stroke-linejoin='round'/><circle cx='534' cy='140' r='6' fill='#292524'/><path d='M482 204 h104 M482 228 h84' stroke='#A89B7D' stroke-width='4' stroke-linecap='round'/></g>`
  // 印石（侧面，钮雕小兽简化）
  s += `<path d='M258 286 V168 q0 -14 14 -14 h96 q14 0 14 14 V286 Z' fill='#C9A86A'/>`
  s += `<path d='M258 286 V168 q0 -14 14 -14 h30 V286 Z' fill='#E3C98F'/>`
  s += `<path d='M382 286 V168 q0 -14 -14 -14 h-24 V286 Z' fill='#A9824C'/>`
  s += speck(264, 162, 112, 118, 110, '#8A6A34', 282, 2.2, 0.5)
  s += `<path d='M282 154 C282 112 306 92 320 92 C334 92 358 112 358 154 Z' fill='#B98F4E'/>`
  s += `<circle cx='304' cy='118' r='6' fill='#6E5226'/><circle cx='336' cy='118' r='6' fill='#6E5226'/><path d='M306 140 q14 10 28 0' stroke='#6E5226' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M286 104 q-14 -16 -6 -30 M354 104 q14 -16 6 -30' stroke='#B98F4E' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<rect x='258' y='262' width='124' height='24' fill='#B91C1C' opacity='0.88'/>`
  // 刻刀斜靠 + 石屑
  s += `<g transform='rotate(38 430 230)'><rect x='420' y='110' width='19' height='150' rx='8' fill='#57534E'/><path d='M420 260 h19 l-4 44 h-11 Z' fill='#D6D3D1'/><path d='M424 128 h11 M424 148 h11' stroke='#292524' stroke-width='3.4'/></g>`
  for (let i = 0; i < 40; i++) s += `<circle cx='${r1(230 + rnd() * 220)}' cy='${r1(278 + rnd() * 18)}' r='${r1(1.6 + rnd() * 3)}' fill='#C9A86A' opacity='${r1(0.4 + rnd() * 0.6)}'/>`
  // 印泥盒（前景左下）
  s += `<ellipse cx='196' cy='272' rx='62' ry='24' fill='#292524'/><ellipse cx='196' cy='264' rx='54' ry='19' fill='#991B1B'/>`
  s += speck(152, 250, 88, 26, 60, '#DC2626', 283, 2, 0.7)
  s += `<ellipse cx='178' cy='258' rx='18' ry='6' fill='#FCA5A5' opacity='0.7'/>`
  return uri(640, 300, s)
}
// 水墨禅意：圆相内渔舟江景，把竹/梅/远山串成一景（560×640 透明）
export function inkZenP3(): string {
  let s = ''
  const rnd = seeded(291)
  // 远山墨色五分
  const ridge = (base: number, amp: number, color: string, op: number, seed: number) => {
    const r = seeded(seed); let d = `M30 ${base}`
    for (let x = 30; x <= 530; x += 42) d += ` L${x} ${r1(base - amp * (0.3 + r() * 0.8))}`
    d += ` L530 ${base + 90} L30 ${base + 90} Z`
    return `<path d='${d}' fill='${color}' opacity='${op}'/>`
  }
  s += ridge(300, 150, '#6B7280', 0.34, 292) + ridge(372, 118, '#374151', 0.5, 293)
  // 皴线与雾带
  for (let i = 0; i < 90; i++) {
    const x = 50 + rnd() * 460, y = 210 + rnd() * 190, l = 14 + rnd() * 34
    s += `<path d='M${r1(x)} ${r1(y)} l${r1(l * 0.45)} ${r1(l)}' stroke='#1C1917' stroke-width='2' opacity='${r1(0.14 + rnd() * 0.3)}' stroke-linecap='round'/>`
  }
  s += `<path d='M20 356 q130 -30 260 -8 q140 22 260 -6 l0 34 q-260 40 -520 6 Z' fill='#F7F4ED' opacity='0.82'/>`
  // 江面
  s += `<path d='M30 470 q250 -34 500 0 l0 120 q-250 30 -500 0 Z' fill='#D8DEE2' opacity='0.75'/>`
  for (let i = 0; i < 30; i++) {
    const y = 478 + rnd() * 96, x = 50 + rnd() * 380, w = 30 + rnd() * 84
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(w / 2)} -8 ${r1(w)} 0' stroke='#4B5563' stroke-width='2.8' fill='none' opacity='${r1(0.28 + rnd() * 0.42)}' stroke-linecap='round'/>`
  }
  // 渔舟与渔翁
  s += `<g><path d='M168 512 q92 34 196 0 l-26 34 H198 Z' fill='#292524'/><path d='M188 512 q78 24 156 0' stroke='#F7F4ED' stroke-width='4' fill='none' opacity='0.7'/>`
  s += `<path d='M266 512 V424 M266 424 l52 82 M266 424 l-42 82' stroke='#292524' stroke-width='5'/><path d='M266 432 L312 506 H266 Z' fill='#EDE7DA'/><path d='M266 440 L232 506 H266 Z' fill='#D8CBB0'/>`
  s += `<circle cx='216' cy='472' r='13' fill='#292524'/><path d='M192 462 q24 -16 48 0 l-6 8 h-36 Z' fill='#57534E'/><path d='M216 486 l-6 28 M228 490 l40 26' stroke='#292524' stroke-width='6' stroke-linecap='round'/>`
  s += `<path d='M268 516 l44 30' stroke='#292524' stroke-width='4' stroke-linecap='round'/></g>`
  s += ripples(266, 556, 40, 150, 5, '#6B7280', 0.2, 0.55)
  // 芦苇与石
  s += grass(76, 586, 120, '#4B5563', 294, 13, 4) + grass(486, 592, 104, '#374151', 295, 11, 4)
  s += `<path d='M420 596 q40 -34 84 -12 q22 12 10 28 H432 Z' fill='#57534E'/><path d='M446 578 q22 -12 44 -2' stroke='#EDE7DA' stroke-width='4' fill='none' opacity='0.7'/>`
  // 飞鸟与淡日
  s += `<circle cx='452' cy='128' r='34' fill='#B91C1C' opacity='0.82'/>`
  s += `<path d='M120 140 q13 -13 26 0 q13 -13 26 0 M196 108 q10 -10 20 0 q10 -10 20 0 M286 156 q9 -9 18 0 q9 -9 18 0' stroke='#292524' stroke-width='3.8' fill='none' stroke-linecap='round'/>`
  s += speck(40, 60, 480, 520, 90, '#57534E', 296, 1.9, 0.35)
  return uri(560, 640, s)
}
// 侘寂石庭：石体刻面/苔痕/砂纹/小石组细节层（800×800 透明）
export function zenStoneP3(): string {
  let s = ''
  const rnd = seeded(301)
  // 砂纹（偏心环，绕石）
  for (let i = 0; i < 13; i++) {
    const r = 128 + i * 26
    s += `<ellipse cx='400' cy='400' rx='${r}' ry='${r1(r * 0.94)}' fill='none' stroke='#A99B82' stroke-width='${r1(3.4 - i * 0.14)}' opacity='${r1(0.62 - i * 0.032)}' stroke-dasharray='${i % 3 === 2 ? '26 14' : 'none'}'/>`
  }
  s += speck(30, 30, 740, 740, 240, '#B4A586', 302, 2.2, 0.5)
  s += speck(30, 30, 740, 740, 90, '#8A7A5C', 303, 1.7, 0.4)
  // 主石刻面（盖在旧椭圆上：多边形岩体）
  s += `<path d='M400 286 L492 330 L522 428 L470 514 L362 528 L288 462 L292 356 Z' fill='#6E675C'/>`
  s += `<path d='M400 286 L492 330 L446 410 L356 396 L320 330 Z' fill='#8A8272'/>`
  s += `<path d='M356 396 L446 410 L470 514 L362 528 L306 452 Z' fill='#575046'/>`
  s += `<path d='M400 286 L356 396 L292 356 Z' fill='#7A7266'/><path d='M492 330 L522 428 L446 410 Z' fill='#4A443B'/>`
  for (let i = 0; i < 90; i++) {
    const x = 306 + rnd() * 200, y = 300 + rnd() * 210, l = 8 + rnd() * 30
    s += `<path d='M${r1(x)} ${r1(y)} l${r1((rnd() - 0.5) * l)} ${r1(l * 0.7)}' stroke='${rnd() < 0.5 ? '#3A352D' : '#B9B0A0'}' stroke-width='${r1(1.6 + rnd() * 2.2)}' opacity='${r1(0.24 + rnd() * 0.42)}' stroke-linecap='round'/>`
  }
  // 苔痕（石脚与阴面）
  for (let i = 0; i < 46; i++) {
    const a = Math.PI * (0.15 + rnd() * 0.75), x = 400 + Math.cos(a) * (96 + rnd() * 36), y = 468 + Math.sin(a) * 52
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(4 + rnd() * 11)}' fill='${rnd() < 0.5 ? '#6B7A52' : '#87986A'}' opacity='${r1(0.4 + rnd() * 0.5)}'/>`
  }
  // 伴石两块（石组三尊）
  s += `<path d='M168 556 L226 528 L268 574 L240 626 L172 620 L146 584 Z' fill='#7A7266'/><path d='M168 556 L226 528 L214 580 L160 592 Z' fill='#958B7A'/>`
  s += `<path d='M606 592 L660 568 L696 606 L672 650 L612 644 L590 616 Z' fill='#6E675C'/><path d='M606 592 L660 568 L650 612 L600 620 Z' fill='#8A8272'/>`
  s += speck(150, 530, 120, 96, 50, '#4A443B', 304, 2, 0.45) + speck(594, 566, 104, 84, 44, '#3A352D', 305, 2, 0.45)
  // 落叶数片
  s += petals(90, 120, 620, 560, 18, '#B4462F', 306, 10)
  return uri(800, 800, s)
}

// ── acg ─────────────────────────────────────────────────────────────
// 复古都会黄昏：霓虹巷 + 末班电车场景（替代调音台照片，400×280）
export function citypopAlleyP3(): string {
  let s = `<rect width='400' height='280' fill='#241455'/>`
  s += `<rect width='400' height='150' fill='#3B2A6E'/>` + starfield(400, 120, 50, 311, '#FDE68A')
  s += `<circle cx='330' cy='58' r='30' fill='#FDBA74'/><path d='M300 58 h60 M304 74 h52' stroke='#241455' stroke-width='5'/>`
  // 两侧楼与窗
  s += `<path d='M0 280 V70 L118 96 V280 Z' fill='#1A103C'/><path d='M400 280 V56 L292 92 V280 Z' fill='#1E1245'/>`
  s += windows(12, 104, 92, 140, 3, 6, ['#FDE68A', '#F9A8D4', '#A5F3FC'], 312, 0.66)
  s += windows(304, 102, 84, 140, 3, 6, ['#FDBA74', '#F9A8D4'], 313, 0.66)
  // 招牌图形（唱片/酒杯）+ 灯串
  s += `<circle cx='66' cy='150' r='24' fill='#111827' stroke='#F472B6' stroke-width='4'/><circle cx='66' cy='150' r='8' fill='#F472B6'/>`
  s += `<path d='M318 138 h34 l-6 26 h-22 Z' fill='none' stroke='#FDBA74' stroke-width='4.4'/><path d='M335 164 v22 M320 192 h30' stroke='#FDBA74' stroke-width='4.4' stroke-linecap='round'/>`
  s += `<path d='M104 108 Q200 146 296 104' stroke='#FDE68A' stroke-width='2.6' fill='none'/>`
  for (let i = 0; i <= 10; i++) { const t = i / 10, x = 104 + t * 192, y = 108 + Math.sin(t * Math.PI) * 30 - t * 4; s += `<circle cx='${r1(x)}' cy='${r1(y + 8)}' r='4.4' fill='${i % 2 ? '#F9A8D4' : '#FDE68A'}'/>` }
  // 巷口电车（末班车）
  s += `<rect x='142' y='158' width='116' height='84' rx='14' fill='#E8EEF7'/>`
  s += `<rect x='142' y='158' width='116' height='22' rx='11' fill='#F472B6'/>`
  s += `<rect x='156' y='190' width='38' height='30' rx='5' fill='#FDE68A'/><rect x='206' y='190' width='38' height='30' rx='5' fill='#FDE68A'/>`
  s += `<circle cx='176' cy='205' r='8' fill='#7C4A2D'/><circle cx='226' cy='205' r='8' fill='#334155'/>`
  s += `<circle cx='158' cy='234' r='6' fill='#FDE047'/><circle cx='242' cy='234' r='6' fill='#FDE047'/>`
  s += `<path d='M200 158 V128 M172 128 h56' stroke='#CBD5E1' stroke-width='4.4' stroke-linecap='round'/>`
  s += `<circle cx='172' cy='246' r='9' fill='#111827'/><circle cx='228' cy='246' r='9' fill='#111827'/><path d='M128 258 h144 M142 258 l-14 18 M258 258 l14 18' stroke='#94A3B8' stroke-width='4' stroke-linecap='round'/>`
  // 路面反光
  s += `<path d='M118 280 L160 242 H240 L292 280 Z' fill='#150B33'/>`
  const rnd = seeded(314)
  for (let i = 0; i < 40; i++) s += `<rect x='${r1(96 + rnd() * 208)}' y='${r1(246 + rnd() * 30)}' width='${r1(12 + rnd() * 44)}' height='3.4' rx='2' fill='${['#F472B6', '#FDBA74', '#A5F3FC'][i % 3]}' opacity='${r1(0.25 + rnd() * 0.5)}'/>`
  return uri(400, 280, s)
}
// 机甲启动：同调环内的机甲胸像（头/天线/肩甲/散热口/驾驶舱光）（620×620 透明）
export function mechaBustP3(): string {
  let s = ''
  const rnd = seeded(321)
  // 肩甲（大块装甲 + 面板线 + 警示条）
  s += `<path d='M310 330 L120 386 L66 560 L196 620 L310 560 Z' fill='#2B3A4A'/>`
  s += `<path d='M310 330 L500 386 L554 560 L424 620 L310 560 Z' fill='#243242'/>`
  s += `<path d='M120 386 L196 620 M500 386 L424 620 M96 486 L236 560 M524 486 L384 560' stroke='#7DD3FC' stroke-width='3.4' opacity='0.55'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${92 + i * 22} 548 l16 34 h-20 Z' fill='#FACC15' opacity='0.9'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${528 - i * 22} 548 l-16 34 h20 Z' fill='#FACC15' opacity='0.9'/>`
  // 胸甲与驾驶舱核心
  s += `<path d='M310 318 L196 368 L224 560 L310 604 L396 560 L424 368 Z' fill='#3A4E63'/>`
  s += `<path d='M310 318 L310 604 M224 440 H396' stroke='#7DD3FC' stroke-width='3' opacity='0.5'/>`
  s += `<circle cx='310' cy='462' r='46' fill='#0A0F14'/><circle cx='310' cy='462' r='46' fill='none' stroke='#FACC15' stroke-width='5'/>`
  s += `<circle cx='310' cy='462' r='27' fill='#FACC15' opacity='0.92'/><circle cx='310' cy='462' r='13' fill='#FFFBEB'/>`
  // 散热口
  for (let i = 0; i < 4; i++) { s += `<rect x='238' y='${380 + i * 17}' width='44' height='8' rx='4' fill='#111C28'/><rect x='338' y='${380 + i * 17}' width='44' height='8' rx='4' fill='#111C28'/>` }
  // 头部（面甲/双目/天线/下巴）
  s += `<path d='M310 84 L402 140 L388 272 L310 330 L232 272 L218 140 Z' fill='#46586C'/>`
  s += `<path d='M310 84 L402 140 L388 272 L310 330 Z' fill='#36485C'/>`
  s += `<path d='M218 140 L310 196 L402 140 L388 108 L310 62 L232 108 Z' fill='#5B7189'/>`
  s += `<path d='M310 62 L310 8 M310 8 l34 20' stroke='#CBD5E1' stroke-width='7' stroke-linecap='round'/><circle cx='350' cy='32' r='8' fill='#FACC15'/>`
  s += `<path d='M232 150 L176 196 L218 240 Z' fill='#2B3A4A'/><path d='M388 150 L444 196 L402 240 Z' fill='#2B3A4A'/>`
  // 双目与面甲缝
  s += `<path d='M246 216 L296 206 L296 228 L252 234 Z' fill='#7DD3FC'/><path d='M374 216 L324 206 L324 228 L368 234 Z' fill='#7DD3FC'/>`
  s += `<path d='M246 216 L296 206 M374 216 L324 206' stroke='#E0F7FF' stroke-width='4' stroke-linecap='round'/>`
  s += `<path d='M282 292 h56 M292 308 h36' stroke='#111C28' stroke-width='7' stroke-linecap='round'/>`
  s += `<path d='M310 196 V292' stroke='#22303F' stroke-width='4'/>`
  // 装甲磨损与铆钉
  for (let i = 0; i < 70; i++) {
    const x = 90 + rnd() * 440, y = 90 + rnd() * 500, l = 6 + rnd() * 26
    s += `<path d='M${r1(x)} ${r1(y)} l${r1(l)} ${r1((rnd() - 0.5) * 12)}' stroke='${rnd() < 0.5 ? '#8FA6BC' : '#182635'}' stroke-width='${r1(1.6 + rnd() * 2)}' opacity='${r1(0.25 + rnd() * 0.45)}' stroke-linecap='round'/>`
  }
  for (let i = 0; i < 24; i++) s += `<circle cx='${r1(110 + rnd() * 400)}' cy='${r1(360 + rnd() * 230)}' r='3.2' fill='#8FA6BC' opacity='0.8'/>`
  return uri(620, 620, s)
}
// 应援棒海前景：举棒的手/袖口/腕带/近景棒体（1080×1020 透明）
export function penlightHandsP3(): string {
  let s = ''
  const rnd = seeded(331)
  const colors = ['#F472B6', '#60A5FA', '#FBBF24', '#34D399', '#F9A8D4']
  // 后排小棒（虚化）
  for (let i = 0; i < 46; i++) {
    const x = 30 + rnd() * 1020, y = 90 + rnd() * 300, k = 0.5 + rnd() * 0.5, c = colors[i % colors.length]
    s += `<g transform='translate(${r1(x)} ${r1(y)}) rotate(${Math.round(rnd() * 36 - 18)}) scale(${r1(k)})' opacity='${r1(0.35 + rnd() * 0.4)}'><rect x='-17' y='-96' width='34' height='104' rx='17' fill='${c}'/><rect x='-6' y='8' width='12' height='66' rx='6' fill='#E5E7EB'/></g>`
  }
  // 近景大棒 + 手（五只，袖口各异）
  const hands: Array<[number, number, string, string]> = [
    [150, 640, '#F472B6', '#1F2937'], [372, 700, '#60A5FA', '#7C2D12'], [576, 620, '#FBBF24', '#134E4A'],
    [786, 706, '#34D399', '#581C87'], [964, 636, '#F9A8D4', '#831843'],
  ]
  hands.forEach(([x, y, c, sleeve], idx) => {
    const tilt = idx % 2 ? 9 : -8
    s += `<g transform='translate(${x} ${y}) rotate(${tilt})'>`
    s += `<rect x='-30' y='-330' width='60' height='252' rx='30' fill='${c}'/>`
    s += `<rect x='-30' y='-330' width='22' height='252' rx='11' fill='#FFFFFF' opacity='0.55'/>`
    s += `<path d='M0 -306 l11 22 l24 3 l-17 17 l4 24 l-22 -11 l-22 11 l4 -24 l-17 -17 l24 -3 Z' fill='#FFFFFF' opacity='0.92'/>`
    s += `<rect x='-13' y='-78' width='26' height='150' rx='11' fill='#F3F4F6'/>`
    s += `<rect x='-13' y='-40' width='26' height='13' fill='${c}'/>`
    // 手（握柄手指）
    s += `<path d='M-34 66 C-44 10 -24 -26 4 -30 C34 -34 48 -6 42 30 C38 58 48 84 40 116 L-26 116 C-34 98 -30 82 -34 66 Z' fill='#F2C9A4'/>`
    for (let f = 0; f < 4; f++) s += `<path d='M${-26 + f * 4} ${-6 + f * 24} q30 -12 58 -2' stroke='#D9A06B' stroke-width='5' fill='none' stroke-linecap='round'/>`
    s += `<path d='M38 44 q26 8 20 34 q-5 22 -30 18' fill='#F2C9A4'/>`
    // 腕带与袖口
    s += `<rect x='-38' y='112' width='82' height='34' rx='10' fill='${c}'/><path d='M-38 129 h82' stroke='#FFFFFF' stroke-width='4' stroke-dasharray='8 7'/>`
    s += `<path d='M-52 146 h110 l16 190 H-68 Z' fill='${sleeve}'/>`
    s += `<path d='M-52 146 h110' stroke='#FFFFFF' stroke-width='6' opacity='0.65'/>`
    s += `</g>`
  })
  // 彩带与光尘
  for (let i = 0; i < 30; i++) {
    const x = rnd() * 1080, y = rnd() * 620
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(14 + rnd() * 22)}' height='6' rx='3' fill='${colors[i % colors.length]}' opacity='${r1(0.5 + rnd() * 0.5)}' transform='rotate(${Math.round(rnd() * 180)} ${r1(x)} ${r1(y)})'/>`
  }
  s += speck(0, 0, 1080, 760, 130, '#FFFFFF', 332, 2.4, 0.6)
  return uri(1080, 1020, s)
}
// 波子汽水瓶细节（玻璃/弹珠/标签/凝水/开瓶器）（360×580 透明）
export function ramuneBottleP3(): string {
  let s = `<ellipse cx='180' cy='552' rx='112' ry='20' fill='#0C4A6E' opacity='0.18'/>`
  // 瓶身轮廓（经典波子瓶：细颈+球腔+宽身）
  s += `<path d='M156 44 h48 l4 40 c26 14 34 34 30 58 c-3 20 -14 32 -14 52 c34 22 52 62 52 124 c0 92 -34 208 -96 208 c-62 0 -96 -116 -96 -208 c0 -62 18 -102 52 -124 c0 -20 -11 -32 -14 -52 c-4 -24 4 -44 30 -58 Z' fill='#BAE6FD' opacity='0.62'/>`
  s += `<path d='M156 44 h48 l4 40 c26 14 34 34 30 58 c-3 20 -14 32 -14 52 c34 22 52 62 52 124 c0 92 -34 208 -96 208 c-62 0 -96 -116 -96 -208 c0 -62 18 -102 52 -124 c0 -20 -11 -32 -14 -52 c-4 -24 4 -44 30 -58 Z' fill='none' stroke='#0284C7' stroke-width='6'/>`
  // 汽水液面与气泡
  s += `<path d='M92 300 q88 -26 176 0 c10 90 -16 226 -88 226 c-72 0 -98 -136 -88 -226 Z' fill='#38BDF8' opacity='0.55'/>`
  const rnd = seeded(341)
  for (let i = 0; i < 130; i++) {
    const x = 104 + rnd() * 152, y = 210 + rnd() * 300, r = 2 + rnd() * 6.4
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#FFFFFF' opacity='${r1(0.3 + rnd() * 0.55)}'/>`
  }
  // 弹珠与卡口
  s += `<circle cx='180' cy='158' r='27' fill='#E0F2FE' stroke='#0284C7' stroke-width='5'/>`
  s += `<circle cx='170' cy='148' r='8' fill='#FFFFFF'/><path d='M162 172 a24 24 0 0 0 36 0' stroke='#7DD3FC' stroke-width='5' fill='none'/>`
  s += `<path d='M138 132 q42 18 84 0 M140 188 q40 16 80 0' stroke='#0284C7' stroke-width='5' fill='none' opacity='0.8'/>`
  // 瓶口盖与开瓶器
  s += `<rect x='150' y='22' width='60' height='28' rx='8' fill='#0C4A6E'/><path d='M158 22 v28 M172 22 v28 M186 22 v28 M200 22 v28' stroke='#38BDF8' stroke-width='4'/>`
  s += `<g transform='translate(268 120) rotate(32)'><rect x='-11' y='-70' width='22' height='110' rx='10' fill='#E11D48'/><circle cx='0' cy='58' r='24' fill='none' stroke='#E11D48' stroke-width='11'/></g>`
  // 标签（波浪与鱼图形）
  s += `<path d='M96 356 q84 -22 168 0 l-4 104 q-80 20 -160 0 Z' fill='#FFFBEB' stroke='#0284C7' stroke-width='4'/>`
  s += `<path d='M108 404 q18 -16 36 0 q18 16 36 0 q18 -16 36 0 q18 16 36 0 M108 428 q18 -16 36 0 q18 16 36 0 q18 -16 36 0 q18 16 36 0' stroke='#0284C7' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<g transform='translate(180 382)'><path d='M-30 0 q30 -22 58 0 q-28 22 -58 0 Z' fill='#F97316'/><path d='M26 0 l24 -14 v28 Z' fill='#EA580C'/><circle cx='-14' cy='-3' r='4.4' fill='#1C1917'/></g>`
  // 高光与凝水
  s += `<path d='M122 220 C104 300 108 420 140 500' stroke='#FFFFFF' stroke-width='15' fill='none' stroke-linecap='round' opacity='0.75'/>`
  for (let i = 0; i < 52; i++) {
    const x = 96 + rnd() * 168, y = 120 + rnd() * 400, r = 2.6 + rnd() * 5
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#FFFFFF' opacity='${r1(0.4 + rnd() * 0.5)}'/><circle cx='${r1(x - r * 0.3)}' cy='${r1(y - r * 0.3)}' r='${r1(r * 0.32)}' fill='#FFFFFF'/>`
  }
  return uri(360, 580, s)
}
// 波子汽水照片位替代：海边小卖部汽水箱 + 遮阳伞（440×230）
export function ramuneCrateP3(): string {
  let s = `<rect width='440' height='230' fill='#BAE6FD'/><rect y='150' width='440' height='80' fill='#FDE68A'/>`
  s += `<circle cx='392' cy='42' r='26' fill='#FDE047'/>`
  s += `<path d='M0 150 q60 -16 120 0 q60 16 120 0 q60 -16 120 0 q44 12 80 2 v28 H0 Z' fill='#38BDF8'/>`
  const rnd = seeded(351)
  for (let i = 0; i < 24; i++) s += `<path d='M${r1(rnd() * 400)} ${r1(156 + rnd() * 18)} q18 -7 36 0' stroke='#FFFFFF' stroke-width='3.4' fill='none' opacity='0.85' stroke-linecap='round'/>`
  // 遮阳伞
  s += `<path d='M66 128 a86 86 0 0 1 172 0 q-22 -16 -43 0 q-22 -16 -43 0 q-22 -16 -43 0 q-22 -16 -43 0 Z' fill='#F43F5E'/>`
  s += `<path d='M152 46 a86 86 0 0 1 44 82 q-22 -16 -44 0 Z' fill='#FFFBEB'/><path d='M152 46 a86 86 0 0 0 -44 82 q22 -16 44 0 Z' fill='#FFFBEB'/>`
  s += `<rect x='148' y='120' width='8' height='96' fill='#92400E'/>`
  // 汽水箱与瓶列
  s += `<rect x='196' y='150' width='196' height='66' rx='8' fill='#B45309'/>`
  s += `<path d='M196 172 h196 M196 194 h196' stroke='#92400E' stroke-width='5'/>`
  for (let i = 0; i < 6; i++) {
    const x = 216 + i * 31, c = ['#38BDF8', '#F87171', '#A3E635', '#FBBF24'][i % 4]
    s += `<path d='M${x} 150 v-34 q0 -8 7 -10 v-14 h10 v14 q7 2 7 10 v34 Z' fill='${c}' opacity='0.9'/><rect x='${x + 6}' y='84' width='12' height='10' fill='#0C4A6E'/><circle cx='${x + 12}' cy='124' r='6' fill='#FFFFFF' opacity='0.85'/>`
  }
  s += speck(200, 152, 188, 60, 130, '#FDE68A', 352, 2, 0.5)
  // 沙滩巾与拖鞋
  s += `<path d='M36 206 h120 l14 18 H24 Z' fill='#38BDF8'/><path d='M52 206 l10 18 M84 206 l10 18 M116 206 l10 18' stroke='#FFFBEB' stroke-width='6'/>`
  s += `<ellipse cx='330' cy='216' rx='24' ry='9' fill='#F43F5E' transform='rotate(-12 330 216)'/><ellipse cx='382' cy='220' rx='24' ry='9' fill='#F43F5E' transform='rotate(8 382 220)'/>`
  return uri(440, 230, s)
}
// 漫速线：刺猬头少年出拳（发带/夹克/拳头特写），承接爆炸字（600×600 透明）
export function speedBoyP3(): string {
  let s = ''
  // 身体（夹克，侧身出拳）
  s += `<path d='M188 600 L210 392 C216 330 262 292 330 288 L452 300 L470 600 Z' fill='#1F2937'/>`
  s += `<path d='M300 292 L356 600 H300 L262 330 Z' fill='#F8FAFC'/>`
  s += `<path d='M210 392 L470 300 L478 380 L226 470 Z' fill='#EF4444' opacity='0.92'/>`
  s += `<path d='M330 288 L356 600' stroke='#111827' stroke-width='6'/>`
  const rnd = seeded(361)
  for (let i = 0; i < 60; i++) s += `<path d='M${r1(200 + rnd() * 260)} ${r1(320 + rnd() * 260)} l${r1(14 + rnd() * 34)} ${r1((rnd() - 0.5) * 16)}' stroke='${rnd() < 0.5 ? '#374151' : '#111827'}' stroke-width='3' opacity='0.6' stroke-linecap='round'/>`
  // 左臂后摆
  s += `<path d='M232 340 C150 366 104 440 116 512 C124 556 176 560 196 518 C216 476 238 414 262 372 Z' fill='#1F2937'/>`
  s += `<circle cx='146' cy='532' r='34' fill='#F2C9A4'/><path d='M122 516 q24 -14 48 0 M120 540 q26 -12 52 0' stroke='#D9A06B' stroke-width='5' fill='none'/>`
  // 出拳右臂 + 大拳头（前景）
  s += `<path d='M420 330 C486 316 528 348 534 404 L452 448 C424 412 412 368 420 330 Z' fill='#1F2937'/>`
  s += `<g><circle cx='500' cy='452' r='74' fill='#F2C9A4'/>`
  for (let i = 0; i < 4; i++) s += `<circle cx='${452 + i * 34}' cy='398' r='21' fill='#F2C9A4' stroke='#D9A06B' stroke-width='3.4'/>`
  s += `<path d='M440 452 q60 -26 120 0 M446 492 q54 -20 108 0' stroke='#D9A06B' stroke-width='5' fill='none'/>`
  s += `<path d='M428 470 q-26 30 2 56 q24 20 48 -2' fill='#EAB88F'/></g>`
  // 头（刺猬头 + 发带 + 咬牙）
  s += `<circle cx='330' cy='196' r='92' fill='#F2C9A4'/>`
  s += `<path d='M238 196 L206 84 L268 138 L282 34 L330 122 L372 26 L398 124 L458 52 L434 152 L486 116 L428 210 C400 150 262 150 238 196 Z' fill='#111827'/>`
  s += `<path d='M242 168 q88 -34 176 0 l-4 34 q-84 -30 -168 0 Z' fill='#EF4444'/>`
  s += `<path d='M414 178 l66 26 l-12 30 l-58 -28 Z' fill='#DC2626'/><path d='M420 206 l52 44 l-20 24 l-44 -46 Z' fill='#B91C1C'/>`
  s += `<circle cx='330' cy='182' r='13' fill='#F8FAFC'/><circle cx='330' cy='182' r='6' fill='#EF4444'/>`
  // 眉眼（怒目）与咬牙
  s += `<path d='M258 226 L312 240 M402 226 L348 240' stroke='#111827' stroke-width='9' stroke-linecap='round'/>`
  s += `<circle cx='288' cy='256' r='10' fill='#111827'/><circle cx='372' cy='256' r='10' fill='#111827'/>`
  s += `<path d='M330 262 l-8 24 h16' stroke='#D9A06B' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<rect x='292' y='302' width='76' height='26' rx='8' fill='#FFFFFF' stroke='#111827' stroke-width='4'/>`
  s += `<path d='M311 302 v26 M330 302 v26 M349 302 v26 M292 315 h76' stroke='#9CA3AF' stroke-width='3'/>`
  s += `<path d='M252 282 q-18 6 -12 22 M408 282 q18 6 12 22' stroke='#D9A06B' stroke-width='4.4' fill='none'/>`
  // 汗珠与冲击线
  for (let i = 0; i < 12; i++) {
    const x = 180 + rnd() * 300, y = 60 + rnd() * 200
    s += `<path d='M${r1(x)} ${r1(y)} q8 14 0 22 q-8 -8 0 -22 Z' fill='#7DD3FC'/>`
  }
  s += speck(120, 300, 420, 280, 70, '#111827', 362, 2.2, 0.35)
  return uri(600, 600, s)
}
// 魔阵卡阵心：打开的魔导书 + 悬浮钥匙 + 烛火（500×500 透明，苍蓝配色）
export function grimoireP3(): string {
  let s = ''
  // 书页（摊开，页线与星图图形）
  s += `<path d='M250 330 C190 292 110 282 52 306 V452 C110 428 190 438 250 474 Z' fill='#E8E4D8'/>`
  s += `<path d='M250 330 C310 292 390 282 448 306 V452 C390 428 310 438 250 474 Z' fill='#F4F0E4'/>`
  s += `<path d='M250 330 V474' stroke='#B8AE96' stroke-width='5'/>`
  s += `<path d='M52 306 C110 282 190 292 250 330 C310 292 390 282 448 306 L448 326 C390 302 310 312 250 350 C190 312 110 302 52 326 Z' fill='#1E3A5F'/>`
  const rnd = seeded(371)
  for (let i = 0; i < 8; i++) {
    s += `<path d='M${78 + i * 3} ${344 + i * 14} q74 -20 148 8' stroke='#8A94A6' stroke-width='3.4' fill='none' opacity='0.75'/>`
    s += `<path d='M${274} ${352 + i * 14} q74 -28 148 -8' stroke='#8A94A6' stroke-width='3.4' fill='none' opacity='0.75'/>`
  }
  // 页上星图（圆与连线）
  s += `<circle cx='150' cy='386' r='42' fill='none' stroke='#2563EB' stroke-width='3.4'/><ellipse cx='150' cy='386' rx='42' ry='16' fill='none' stroke='#38BDF8' stroke-width='2.6'/>`
  s += `<circle cx='150' cy='386' r='7' fill='#2563EB'/>`
  for (let i = 0; i < 12; i++) { const a = rnd() * Math.PI * 2; s += `<circle cx='${r1(150 + Math.cos(a) * 34)}' cy='${r1(386 + Math.sin(a) * 34)}' r='3' fill='#38BDF8'/>` }
  s += `<path d='M316 372 l18 36 l38 4 l-28 26 l8 38 l-36 -20 l-36 20 l8 -38 l-28 -26 l38 -4 Z' fill='none' stroke='#2563EB' stroke-width='3.4' stroke-linejoin='round'/>`
  // 书封与书签带
  s += `<path d='M40 452 C104 426 188 436 250 474 C312 436 396 426 460 452 L460 478 C396 452 312 462 250 500 C188 462 104 452 40 478 Z' fill='#16304F'/>`
  s += `<path d='M250 474 l-14 26 h28 Z' fill='#DC2626'/>`
  // 悬浮钥匙（阵心上方）
  s += `<g transform='translate(250 196) rotate(-18)'><circle cx='-64' cy='0' r='40' fill='none' stroke='#FDE68A' stroke-width='13'/><circle cx='-64' cy='0' r='18' fill='none' stroke='#F59E0B' stroke-width='6'/>`
  s += `<rect x='-28' y='-9' width='150' height='18' rx='9' fill='#FDE68A'/><rect x='86' y='9' width='17' height='42' fill='#FDE68A'/><rect x='52' y='9' width='15' height='30' fill='#F59E0B'/>`
  s += `<circle cx='8' cy='0' r='11' fill='#38BDF8'/></g>`
  // 光尘升腾
  for (let i = 0; i < 110; i++) {
    const x = 70 + rnd() * 360, y = 60 + rnd() * 380
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rnd() * 3.4)}' fill='${rnd() < 0.4 ? '#FDE68A' : '#7DD3FC'}' opacity='${r1(0.35 + rnd() * 0.6)}'/>`
  }
  // 两侧蜡烛
  const candle = (x: number, h: number) =>
    `<rect x='${x - 17}' y='${470 - h}' width='34' height='${h}' rx='7' fill='#E8E4D8'/><path d='M${x - 17} ${486 - h} q17 14 34 0 v14 q-17 12 -34 0 Z' fill='#D8CFB8'/><ellipse cx='${x}' cy='${452 - h}' rx='11' ry='19' fill='#FBBF24'/><ellipse cx='${x}' cy='${458 - h}' rx='5.4' ry='10' fill='#FFFBEB'/>`
  s += candle(52, 96) + candle(448, 76)
  return uri(500, 500, s)
}
// 漫画分格：波波头少女挥拳呐喊（水手领/发箍），冲击有落点（480×480 透明）
export function mangaGirlP3(): string {
  let s = ''
  // 身体（水手服）
  s += `<path d='M150 480 L168 330 C174 282 214 254 272 252 L372 262 L392 480 Z' fill='#F8FAFC'/>`
  s += `<path d='M196 258 L272 340 L348 258 L372 262 L300 392 L244 392 L172 266 Z' fill='#1E3A5F'/>`
  s += `<path d='M244 392 h56 l-8 44 h-40 Z' fill='#DC2626'/><circle cx='272' cy='392' r='13' fill='#B91C1C'/>`
  s += `<path d='M186 300 L358 300' stroke='#F8FAFC' stroke-width='5' opacity='0.8'/>`
  const rnd = seeded(381)
  for (let i = 0; i < 50; i++) s += `<path d='M${r1(170 + rnd() * 210)} ${r1(300 + rnd() * 160)} l${r1(12 + rnd() * 28)} ${r1((rnd() - 0.5) * 12)}' stroke='#CBD5E1' stroke-width='3' opacity='0.7' stroke-linecap='round'/>`
  // 左臂叉腰
  s += `<path d='M196 292 C128 312 96 378 118 434 C130 464 172 458 184 424 C196 390 210 340 224 310 Z' fill='#F8FAFC'/>`
  s += `<circle cx='142' cy='442' r='27' fill='#F6CFA9'/><path d='M122 430 q20 -12 40 0' stroke='#D9A06B' stroke-width='4.4' fill='none'/>`
  // 右拳高举
  s += `<path d='M352 286 C414 252 442 196 430 140 L366 122 C356 182 346 234 330 268 Z' fill='#F8FAFC'/>`
  s += `<g><circle cx='402' cy='104' r='52' fill='#F6CFA9'/>`
  for (let i = 0; i < 4; i++) s += `<circle cx='${366 + i * 25}' cy='64' r='16' fill='#F6CFA9' stroke='#D9A06B' stroke-width='3'/>`
  s += `<path d='M362 104 q40 -20 80 0 M368 132 q34 -16 68 0' stroke='#D9A06B' stroke-width='4.4' fill='none'/></g>`
  // 头（波波头 + 发箍）
  s += `<path d='M176 196 C160 92 214 34 272 34 C330 34 384 92 368 196 L356 262 C330 236 214 236 188 262 Z' fill='#3B2A20'/>`
  s += `<circle cx='272' cy='168' r='76' fill='#F6CFA9'/>`
  s += `<path d='M196 168 C192 96 226 58 272 58 C318 58 352 96 348 168 C330 118 308 104 272 104 C236 104 214 118 196 168 Z' fill='#3B2A20'/>`
  s += `<path d='M204 104 q68 -44 136 0' stroke='#DC2626' stroke-width='13' fill='none' stroke-linecap='round'/>`
  s += `<path d='M340 88 l34 -22 l6 30 l-32 12 Z' fill='#DC2626'/>`
  for (let i = 0; i < 40; i++) {
    const x = 196 + rnd() * 152, y = 52 + rnd() * 190
    if (x > 222 && x < 322 && y > 104) continue
    s += `<path d='M${r1(x)} ${r1(y)} q${r1((rnd() - 0.5) * 16)} ${r1(18 + rnd() * 26)} ${r1((rnd() - 0.5) * 10)} ${r1(34 + rnd() * 30)}' stroke='#5B4232' stroke-width='2.6' fill='none' opacity='0.65'/>`
  }
  // 眉眼与张口呐喊
  s += `<path d='M216 168 L258 180 M328 168 L286 180' stroke='#2A1D16' stroke-width='7.4' stroke-linecap='round'/>`
  s += `<ellipse cx='238' cy='192' rx='11' ry='14' fill='#2A1D16'/><ellipse cx='306' cy='192' rx='11' ry='14' fill='#2A1D16'/>`
  s += `<circle cx='242' cy='186' r='3.8' fill='#FFFFFF'/><circle cx='310' cy='186' r='3.8' fill='#FFFFFF'/>`
  s += `<ellipse cx='272' cy='232' rx='21' ry='25' fill='#8A3B2E'/><ellipse cx='272' cy='246' rx='13' ry='9' fill='#FB7185'/>`
  s += `<path d='M254 216 q18 -8 36 0 l-4 10 h-28 Z' fill='#FFFFFF'/>`
  s += `<ellipse cx='212' cy='222' rx='16' ry='10' fill='#FDA4AF' opacity='0.85'/><ellipse cx='332' cy='222' rx='16' ry='10' fill='#FDA4AF' opacity='0.85'/>`
  // 汗珠
  for (let i = 0; i < 9; i++) {
    const x = 150 + rnd() * 240, y = 40 + rnd() * 150
    s += `<path d='M${r1(x)} ${r1(y)} q7 12 0 19 q-7 -7 0 -19 Z' fill='#7DD3FC'/>`
  }
  return uri(480, 480, s)
}
