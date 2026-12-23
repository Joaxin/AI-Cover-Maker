// src/core/templates/_fx/artP1.ts
// 第 1 组（handdrawn / art / tech）B 级打磨 + 3 张弱项加深的 SVG 主体。
// 每张一个函数、一种构图，颜色取各模板默认 preset 色板（同色族，换 preset 不打架）。
// 走 image 元素 data URI 通道；# 统一编码为 %23。纹理（排线/网点/笔触/颗粒）
// 用 seeded 循环生成，保证同一模板每次渲染一致。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed >>> 0
  return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296 }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 颗粒/尘点：在矩形内撒 n 个小圆 */
function speck(n: number, x: number, y: number, w: number, h: number, color: string, op: number, rMax: number, seed: number): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(x + rnd() * w)}' cy='${r1(y + rnd() * h)}' r='${r1(0.8 + rnd() * rMax)}' fill='${color}' opacity='${r1(op * (0.4 + rnd() * 0.6))}'/>`
  return s
}
/** 斜排线：矩形内一组平行斜线（阴影/质感） */
function hatch(x: number, y: number, w: number, h: number, gap: number, color: string, op: number, sw = 2): string {
  let s = ''
  for (let d = -h; d < w; d += gap) {
    const x1 = Math.max(x, x + d), y1 = d < 0 ? y - d : y
    const x2 = Math.min(x + w, x + d + h), y2 = d + h > w ? y + (w - d) : y + h
    if (x2 > x1) s += `<line x1='${r1(x1)}' y1='${r1(y1)}' x2='${r1(x2)}' y2='${r1(y2)}' stroke='${color}' stroke-width='${sw}' opacity='${op}'/>`
  }
  return s
}
/** 网点阵：半径随位置渐变的圆点（波普/半调） */
function halftone(x: number, y: number, cols: number, rows: number, gap: number, r0: number, r1v: number, color: string, op: number): string {
  let s = ''
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const t = (c + r) / Math.max(1, cols + rows - 2)
    const rad = r0 + (r1v - r0) * t
    if (rad > 0.6) s += `<circle cx='${r1(x + c * gap + (r % 2 ? gap / 2 : 0))}' cy='${r1(y + r * gap)}' r='${r1(rad)}' fill='${color}' opacity='${op}'/>`
  }
  return s
}
/** 涂抹椭圆：多道抖动弧线叠出蜡笔/粉笔质感 */
function scribbleEllipse(cx: number, cy: number, rx: number, ry: number, color: string, n: number, seed: number, sw = 5, op = 0.75): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const t = 0.35 + (0.65 * i) / n, a0 = rnd() * 6.28, sweep = 3.6 + rnd() * 2.4
    const pts: string[] = []
    for (let k = 0; k <= 14; k++) {
      const a = a0 + (sweep * k) / 14, j = 1 + (rnd() - 0.5) * 0.09
      pts.push(`${k ? 'L' : 'M'}${r1(cx + Math.cos(a) * rx * t * j)} ${r1(cy + Math.sin(a) * ry * t * j)}`)
    }
    s += `<path d='${pts.join(' ')}' fill='none' stroke='${color}' stroke-width='${r1(sw * (0.7 + rnd() * 0.6))}' stroke-linecap='round' opacity='${r1(op * (0.55 + rnd() * 0.45))}'/>`
  }
  return s
}
/** 笔触弧段：星夜/水纹用的短弧 */
function brushArc(cx: number, cy: number, rad: number, a0: number, a1: number, color: string, sw: number, op: number): string {
  const x1 = cx + Math.cos(a0) * rad, y1 = cy + Math.sin(a0) * rad
  const x2 = cx + Math.cos(a1) * rad, y2 = cy + Math.sin(a1) * rad
  return `<path d='M${r1(x1)} ${r1(y1)} A${r1(rad)} ${r1(rad)} 0 0 1 ${r1(x2)} ${r1(y2)}' fill='none' stroke='${color}' stroke-width='${sw}' stroke-linecap='round' opacity='${op}'/>`
}
function star5(cx: number, cy: number, rad: number, fill: string, op = 1, rot = -90): string {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = ((rot + i * 36) * Math.PI) / 180, rr = i % 2 ? rad * 0.45 : rad
    d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)} `
  }
  return `<path d='${d}Z' fill='${fill}' opacity='${op}'/>`
}
/** 一片带叶脉的叶子（基部在 x,y，朝 angle 方向） */
function leaf(x: number, y: number, len: number, wid: number, angle: number, fill: string, vein: string, op = 1): string {
  const a = (angle * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx
  const tx = x + dx * len, ty = y + dy * len
  const c1x = x + dx * len * 0.35 + px * wid, c1y = y + dy * len * 0.35 + py * wid
  const c2x = x + dx * len * 0.35 - px * wid, c2y = y + dy * len * 0.35 - py * wid
  let s = `<path d='M${r1(x)} ${r1(y)} Q${r1(c1x)} ${r1(c1y)} ${r1(tx)} ${r1(ty)} Q${r1(c2x)} ${r1(c2y)} ${r1(x)} ${r1(y)} Z' fill='${fill}' opacity='${op}'/>`
  s += `<path d='M${r1(x)} ${r1(y)} L${r1(tx)} ${r1(ty)}' stroke='${vein}' stroke-width='2' opacity='0.55'/>`
  for (let i = 1; i <= 5; i++) {
    const t = i / 6, bx = x + dx * len * t, by = y + dy * len * t, wl = wid * (1 - t) * 0.85
    s += `<path d='M${r1(bx)} ${r1(by)} L${r1(bx + px * wl + dx * len * 0.1)} ${r1(by + py * wl + dy * len * 0.1)} M${r1(bx)} ${r1(by)} L${r1(bx - px * wl + dx * len * 0.1)} ${r1(by - py * wl + dy * len * 0.1)}' stroke='${vein}' stroke-width='1.4' opacity='0.4' fill='none'/>`
  }
  return s
}
/** 草叶束 */
function grass(x: number, y: number, h: number, color: string, seed: number, n = 9, sw = 4): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * h * 0.17 + (rnd() - 0.5) * 8, hh = h * (0.65 + rnd() * 0.55)
    s += `<path d='M${r1(x)} ${r1(y)} Q${r1(x + dx * 0.25)} ${r1(y - hh * 0.62)} ${r1(x + dx)} ${r1(y - hh)}' stroke='${color}' stroke-width='${sw}' fill='none' stroke-linecap='round' opacity='${r1(0.6 + rnd() * 0.4)}'/>`
  }
  return s
}
/** 泡沫簇：一串大小不一的白圈（浪花/汽水） */
function foam(cx: number, cy: number, spread: number, n: number, color: string, seed: number, rMax = 16): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.28, d = rnd() * spread
    s += `<circle cx='${r1(cx + Math.cos(a) * d)}' cy='${r1(cy + Math.sin(a) * d * 0.55)}' r='${r1(3 + rnd() * rMax)}' fill='${color}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  return s
}

// ── A1 trend-liquid-blob：熔岩灯房间（窗/书架/绿植/地毯，灯是主角不是孤品）──
export function lavaRoomArt(wax: string, liquid: string, ink: string): string {
  let s = ''
  // 墙面：竖条纹壁纸 + 踢脚线 + 地板木纹
  for (let x = 30; x < 1080; x += 60) s += `<line x1='${x}' y1='0' x2='${x}' y2='1330' stroke='${ink}' stroke-width='2' opacity='0.05'/>`
  s += `<rect x='0' y='1330' width='1080' height='14' fill='${ink}' opacity='0.16'/>`
  s += `<rect x='0' y='1344' width='1080' height='576' fill='${ink}' opacity='0.07'/>`
  for (let y = 1400; y < 1920; y += 64) s += `<line x1='0' y1='${y}' x2='1080' y2='${y}' stroke='${ink}' stroke-width='2' opacity='0.08'/>`
  s += speck(160, 0, 0, 1080, 1330, ink, 0.1, 2, 11)
  // 左上窗：夜色、百叶、窗外楼影与月亮
  s += `<rect x='84' y='210' width='330' height='470' fill='#22303C'/>`
  s += `<circle cx='336' cy='300' r='34' fill='#F6E7C8'/><circle cx='322' cy='290' r='30' fill='#22303C'/>`
  const rndW = seeded(7)
  for (let i = 0; i < 7; i++) { const bw = 34 + rndW() * 30, bh = 90 + rndW() * 190, bx = 96 + i * 44
    s += `<rect x='${r1(bx)}' y='${r1(680 - bh)}' width='${r1(bw)}' height='${r1(bh)}' fill='#16222B'/>`
    for (let wy = 680 - bh + 16; wy < 664; wy += 26) if (rndW() > 0.45) s += `<rect x='${r1(bx + 7 + rndW() * (bw - 18))}' y='${r1(wy)}' width='8' height='11' fill='#F2C879' opacity='${r1(0.5 + rndW() * 0.5)}'/>` }
  s += speck(70, 92, 218, 314, 300, '#FFFFFF', 0.8, 1.6, 21)
  for (let y = 226; y < 680; y += 34) s += `<rect x='84' y='${y}' width='330' height='9' fill='#E9E2D2' opacity='0.5'/>`
  s += `<rect x='84' y='210' width='330' height='470' fill='none' stroke='#8A6F52' stroke-width='14'/>`
  s += `<line x1='249' y1='210' x2='249' y2='680' stroke='#8A6F52' stroke-width='10'/>`
  s += `<rect x='66' y='680' width='366' height='20' fill='#8A6F52'/>`
  // 窗台小盆栽
  s += `<path d='M150 680 L162 628 H214 L226 680 Z' fill='#B4552E'/>`
  for (let i = 0; i < 7; i++) s += leaf(188, 632, 66 + (i % 3) * 18, 15, -160 + i * 24, '#3E7A4C', '#2C5A38')
  // 右上挂画：抽象山与太阳（画里画）
  s += `<rect x='742' y='226' width='254' height='330' fill='#FBF7EC' stroke='#8A6F52' stroke-width='10'/>`
  s += `<circle cx='918' cy='318' r='40' fill='#D98E4A'/>`
  s += `<path d='M762 520 L846 396 L906 478 L950 420 L976 520 Z' fill='#5C7263'/>`
  s += `<path d='M762 520 L830 448 L884 520 Z' fill='#42564A'/>`
  s += hatch(762, 470, 214, 50, 14, '#2E4036', 0.35, 2)
  // 熔岩灯本体：锥形玻璃瓶 + 蜡团群 + 气泡 + 高光带
  const cx = 566
  s += `<ellipse cx='${cx}' cy='1396' rx='300' ry='34' fill='${ink}' opacity='0.14'/>`
  // 暖光晕：同心椭圆递降（灯光打在墙上，有出处）
  for (let i = 5; i >= 1; i--) s += `<ellipse cx='${cx}' cy='880' rx='${150 + i * 78}' ry='${260 + i * 86}' fill='#F2C879' opacity='${r1(0.028 + (5 - i) * 0.012)}'/>`
  s += `<path d='M${cx - 118} 356 L${cx + 118} 356 L${cx + 196} 1146 Q${cx} 1186 ${cx - 196} 1146 Z' fill='${liquid}' opacity='0.4'/>`
  const rndB = seeded(31)
  const blobs: Array<[number, number, number, number]> = [[-58, 1062, 108, 66], [66, 1006, 84, 96], [-24, 884, 66, 104], [52, 748, 56, 82], [-46, 622, 48, 70], [30, 502, 38, 54], [-8, 418, 28, 38]]
  for (const [dx, by, rx, ry] of blobs) {
    s += `<ellipse cx='${cx + dx}' cy='${by}' rx='${rx}' ry='${ry}' fill='${wax}' opacity='0.92'/>`
    s += `<ellipse cx='${cx + dx - rx * 0.34}' cy='${by - ry * 0.36}' rx='${r1(rx * 0.36)}' ry='${r1(ry * 0.3)}' fill='#FFFFFF' opacity='0.5'/>`
    s += `<path d='M${cx + dx - rx * 0.7} ${by + ry * 0.55} Q${cx + dx} ${by + ry * 0.95} ${cx + dx + rx * 0.7} ${by + ry * 0.55}' stroke='#2E7A4C' stroke-width='5' fill='none' opacity='0.35' stroke-linecap='round'/>`
  }
  // 拉丝：蜡团之间细颈
  s += `<path d='M${cx - 30} 990 Q${cx - 18} 940 ${cx - 26} 896 M${cx + 44} 692 Q${cx + 40} 660 ${cx + 34} 628 M${cx - 40} 560 Q${cx - 30} 532 ${cx - 16} 506' stroke='${wax}' stroke-width='17' fill='none' stroke-linecap='round' opacity='0.85'/>`
  for (let i = 0; i < 90; i++) { const by = 390 + rndB() * 730, half = 108 + (by - 356) * 0.1
    s += `<circle cx='${r1(cx + (rndB() - 0.5) * 2 * (half - 22))}' cy='${r1(by)}' r='${r1(2 + rndB() * 6)}' fill='#FFFFFF' opacity='${r1(0.25 + rndB() * 0.5)}'/>` }
  s += `<path d='M${cx - 118} 356 L${cx + 118} 356 L${cx + 196} 1146 Q${cx} 1186 ${cx - 196} 1146 Z' fill='none' stroke='#7E97A3' stroke-width='7'/>`
  s += `<path d='M${cx - 88} 400 L${cx - 142} 1080' stroke='#FFFFFF' stroke-width='20' opacity='0.4' stroke-linecap='round'/>`
  s += `<path d='M${cx + 92} 430 L${cx + 150} 1020' stroke='#FFFFFF' stroke-width='9' opacity='0.3' stroke-linecap='round'/>`
  // 灯盖与底座（金属拉丝）
  s += `<path d='M${cx - 96} 356 L${cx - 70} 268 Q${cx} 244 ${cx + 70} 268 L${cx + 96} 356 Z' fill='#3E4A56'/>`
  s += hatch(cx - 92, 262, 184, 92, 11, '#FFFFFF', 0.14, 3)
  s += `<circle cx='${cx}' cy='252' r='17' fill='#3E4A56'/><circle cx='${cx - 5}' cy='246' r='6' fill='#FFFFFF' opacity='0.55'/>`
  s += `<path d='M${cx - 206} 1148 L${cx + 206} 1148 L${cx + 238} 1348 Q${cx} 1376 ${cx - 238} 1348 Z' fill='#3E4A56'/>`
  s += hatch(cx - 230, 1156, 460, 200, 13, '#FFFFFF', 0.1, 3)
  s += `<path d='M${cx - 196} 1196 Q${cx} 1224 ${cx + 196} 1196' stroke='${wax}' stroke-width='9' fill='none' opacity='0.75'/>`
  s += `<circle cx='${cx + 150}' cy='1284' r='15' fill='#F2C879'/><circle cx='${cx + 150}' cy='1284' r='26' fill='none' stroke='#F2C879' stroke-width='3' opacity='0.5'/>`
  // 电源线垂到插座
  s += `<path d='M${cx + 226} 1310 C 880 1360, 920 1280, 946 1180' stroke='${ink}' stroke-width='7' fill='none' opacity='0.65' stroke-linecap='round'/>`
  s += `<rect x='924' y='1106' width='52' height='76' rx='9' fill='#FBF7EC' stroke='${ink}' stroke-width='3' opacity='0.9'/>`
  s += `<circle cx='942' cy='1132' r='5' fill='${ink}'/><circle cx='958' cy='1132' r='5' fill='${ink}'/><circle cx='950' cy='1158' r='5' fill='${ink}'/>`
  // 左下边桌：书堆 + 马克杯；右下地毯与猫
  s += `<rect x='84' y='1160' width='268' height='22' fill='#8A6F52'/><rect x='108' y='1182' width='20' height='160' fill='#75593E'/><rect x='308' y='1182' width='20' height='160' fill='#75593E'/>`
  const bookCols = ['#B4552E', '#3C5A78', '#C9A227', '#5C7263']
  bookCols.forEach((c, i) => { s += `<rect x='${118 + i * 6}' y='${1122 - i * 34}' width='${168 - i * 14}' height='32' fill='${c}'/><rect x='${126 + i * 6}' y='${1130 - i * 34}' width='${120 - i * 12}' height='7' fill='#FFFFFF' opacity='0.55'/>` })
  s += `<path d='M300 1160 L306 1106 H358 L364 1160 Z' fill='#FBF7EC' stroke='${ink}' stroke-width='3'/><path d='M364 1118 Q396 1128 364 1148' fill='none' stroke='${ink}' stroke-width='6'/>`
  s += `<path d='M322 1092 Q314 1064 326 1042 M344 1092 Q336 1064 348 1042' stroke='${ink}' stroke-width='5' fill='none' opacity='0.4' stroke-linecap='round'/>`
  s += `<ellipse cx='856' cy='1408' rx='196' ry='40' fill='#C9A227' opacity='0.5'/><ellipse cx='856' cy='1408' rx='150' ry='29' fill='none' stroke='#8A6F52' stroke-width='4' opacity='0.6'/><ellipse cx='856' cy='1408' rx='102' ry='19' fill='none' stroke='#8A6F52' stroke-width='3' opacity='0.5'/>`
  // 蜷睡的猫
  s += `<ellipse cx='856' cy='1372' rx='92' ry='42' fill='#4A423A'/><circle cx='782' cy='1356' r='34' fill='#4A423A'/>`
  s += `<path d='M758 1334 L752 1306 L778 1324 M800 1330 L812 1304 L822 1332 Z' fill='#4A423A'/>`
  s += `<path d='M934 1386 Q982 1370 968 1332' stroke='#4A423A' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M764 1358 Q774 1364 784 1358' stroke='#E9E2D2' stroke-width='4' fill='none' stroke-linecap='round'/>`
  s += hatch(800, 1344, 130, 44, 16, '#E9E2D2', 0.25, 4)
  return uri(1080, 1920, s)
}

// ── A2 hy-glass-aurora：暗房棱镜台（光源/棱镜架/光谱屏/桌面杂物）──
export function prismDarkroomArt(warm: string, teal: string): string {
  let s = ''
  // 暗房墙：砖缝 + 墙上光学挂图（标题区下方才开始，y>760）
  s += speck(220, 0, 720, 1080, 760, '#BFD4E6', 0.35, 1.8, 41)
  for (let y = 780; y < 1480; y += 72) s += `<line x1='0' y1='${y}' x2='1080' y2='${y}' stroke='#BFD4E6' stroke-width='2' opacity='0.07'/>`
  // 桌面
  s += `<rect x='0' y='1408' width='1080' height='26' fill='#2A2118'/>`
  s += `<rect x='0' y='1434' width='1080' height='90' fill='#1C150E'/>`
  for (let x = 40; x < 1080; x += 90) s += `<line x1='${x}' y1='1408' x2='${x - 26}' y2='1524' stroke='#F2C879' stroke-width='2' opacity='0.09'/>`
  // 左：狭缝光源箱 + 灯头 + 支架 + 电缆
  s += `<rect x='64' y='1086' width='196' height='238' rx='16' fill='#141C26' stroke='#3D5A6B' stroke-width='4'/>`
  s += hatch(76, 1100, 172, 210, 15, '#BFD4E6', 0.12, 3)
  s += `<rect x='92' y='1120' width='140' height='92' rx='10' fill='#0A0F16' stroke='#3D5A6B' stroke-width='3'/>`
  s += `<rect x='152' y='1132' width='16' height='68' fill='${warm}'/>`
  s += `<circle cx='116' cy='1264' r='17' fill='none' stroke='${warm}' stroke-width='5'/><line x1='116' y1='1264' x2='128' y2='1252' stroke='${warm}' stroke-width='5'/>`
  s += `<circle cx='196' cy='1264' r='9' fill='#D9534A'/><circle cx='228' cy='1264' r='9' fill='${teal}'/>`
  s += `<path d='M260 1138 L336 1160 L336 1212 L260 1194 Z' fill='#1E2C38' stroke='#3D5A6B' stroke-width='4'/>`
  s += `<rect x='132' y='1324' width='60' height='84' fill='#141C26'/><rect x='92' y='1396' width='140' height='16' fill='#141C26'/>`
  s += `<path d='M96 1324 C 60 1380, 150 1420, 260 1412' stroke='#0A0F16' stroke-width='9' fill='none' stroke-linecap='round'/>`
  // 白光束：多层收窄打到棱镜左面
  s += `<polygon points='336,1166 560,1096 560,1188 336,1206' fill='#FFF3D0' opacity='0.34'/>`
  s += `<polygon points='336,1178 560,1122 560,1168 336,1196' fill='#FFF8E2' opacity='0.55'/>`
  s += speck(60, 350, 1100, 200, 100, '#FFF3D0', 0.8, 2.2, 53)
  // 中：三棱镜（大）+ 光学支架 + 刻度转台
  s += `<ellipse cx='660' cy='1414' rx='210' ry='20' fill='#000000' opacity='0.45'/>`
  s += `<rect x='636' y='1246' width='48' height='150' fill='#22303C'/><rect x='548' y='1388' width='224' height='22' rx='8' fill='#22303C'/>`
  for (let i = 0; i <= 12; i++) s += `<line x1='${560 + i * 17}' y1='1388' x2='${560 + i * 17}' y2='${i % 3 ? 1400 : 1408}' stroke='#BFD4E6' stroke-width='2' opacity='0.6'/>`
  s += `<polygon points='660,906 806,1248 514,1248' fill='#DCEFEA' opacity='0.3'/>`
  s += `<polygon points='660,906 806,1248 660,1248' fill='#FFFFFF' opacity='0.13'/>`
  s += `<polygon points='660,906 806,1248 514,1248' fill='none' stroke='#EAF6F4' stroke-width='6' stroke-linejoin='round'/>`
  s += `<path d='M660 906 L660 1248' stroke='#EAF6F4' stroke-width='3' opacity='0.5'/>`
  s += `<path d='M596 1060 L640 966' stroke='#FFFFFF' stroke-width='13' opacity='0.5' stroke-linecap='round'/>`
  s += `<path d='M716 1080 L772 1210' stroke='${teal}' stroke-width='8' opacity='0.45' stroke-linecap='round'/>`
  // 棱镜内光路折线
  s += `<path d='M560 1144 L648 1152 L756 1130' stroke='#FFF3D0' stroke-width='7' fill='none' opacity='0.85'/>`
  // 右：光谱扇面打到白屏，屏上色斑 + 屏架
  const bands = ['#D9534A', '#E8873A', warm, '#7FB069', teal, '#3D7EA6', '#5B5EA6']
  bands.forEach((c, i) => {
    const y1 = 1010 + i * 44
    s += `<polygon points='756,1130 962,${y1} 962,${y1 + 40} 756,1146' fill='${c}' opacity='0.5'/>`
  })
  s += `<rect x='962' y='952' width='66' height='400' fill='#F4EFE2'/>`
  bands.forEach((c, i) => { s += `<rect x='962' y='${1010 + i * 44}' width='66' height='40' fill='${c}' opacity='0.85'/>` })
  s += `<rect x='962' y='952' width='66' height='400' fill='none' stroke='#8A7A63' stroke-width='5'/>`
  s += `<path d='M995 1352 L952 1410 M995 1352 L1038 1410' stroke='#22303C' stroke-width='12' stroke-linecap='round'/>`
  s += speck(90, 760, 980, 200, 360, '#FFFFFF', 0.55, 2, 67)
  // 桌面杂物：实验记录本、铅笔、量角器、备用透镜
  s += `<g transform='rotate(-4 300 1380)'><rect x='196' y='1336' width='208' height='76' fill='#E9E2D2'/><rect x='196' y='1336' width='26' height='76' fill='#B4552E'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='238' y='${1352 + i * 16}' width='${140 - i * 22}' height='6' fill='#334155' opacity='0.55'/>`
  s += `</g>`
  s += `<g transform='rotate(18 470 1396)'><rect x='404' y='1388' width='132' height='15' fill='#C9A227'/><path d='M536 1388 L566 1395 L536 1403 Z' fill='#E9E2D2'/><path d='M556 1393 L566 1395 L556 1398 Z' fill='#1C1917'/></g>`
  s += `<path d='M820 1408 A74 74 0 0 1 968 1408 Z' fill='#DCEFEA' opacity='0.35' stroke='#BFD4E6' stroke-width='3'/>`
  for (let i = 0; i <= 9; i++) { const a = Math.PI + (Math.PI * i) / 9
    s += `<line x1='${r1(894 + Math.cos(a) * 58)}' y1='${r1(1408 + Math.sin(a) * 58)}' x2='${r1(894 + Math.cos(a) * 70)}' y2='${r1(1408 + Math.sin(a) * 70)}' stroke='#BFD4E6' stroke-width='2.5' opacity='0.7'/>` }
  s += `<circle cx='452' cy='1330' r='40' fill='#DCEFEA' opacity='0.3' stroke='#BFD4E6' stroke-width='5'/><path d='M428 1306 Q452 1292 478 1308' stroke='#FFFFFF' stroke-width='6' fill='none' opacity='0.6' stroke-linecap='round'/>`
  // 墙上挂图：光路草图（线条，不写字）
  s += `<rect x='96' y='806' width='250' height='190' fill='#E9E2D2' opacity='0.92'/><rect x='96' y='806' width='250' height='190' fill='none' stroke='#8A7A63' stroke-width='4'/>`
  s += `<polygon points='220,846 268,946 172,946' fill='none' stroke='#334155' stroke-width='4'/>`
  s += `<line x1='116' y1='900' x2='196' y2='908' stroke='#334155' stroke-width='4'/>`
  bands.slice(0, 5).forEach((c, i) => { s += `<line x1='244' y1='906' x2='328' y2='${856 + i * 24}' stroke='${c}' stroke-width='5'/>` })
  s += `<circle cx='120' cy='824' r='7' fill='#B4552E'/><circle cx='322' cy='824' r='7' fill='#B4552E'/>`
  return uri(1080, 1920, s)
}

// ── A3 cm-xray：安检通道全景（传送带/双行李/托盘/监视屏）──
export function xrayScannerArt(cyan: string, pale: string): string {
  let s = ''
  const dim = '#0E2A38'
  // 地面与墙面网格
  for (let x = 980; x < 1920; x += 78) s += `<line x1='${x}' y1='120' x2='${x}' y2='880' stroke='${cyan}' stroke-width='1.5' opacity='0.1'/>`
  for (let y = 160; y < 880; y += 78) s += `<line x1='960' y1='${y}' x2='1920' y2='${y}' stroke='${cyan}' stroke-width='1.5' opacity='0.1'/>`
  s += `<rect x='0' y='880' width='1920' height='200' fill='${dim}' opacity='0.55'/>`
  for (let i = 0; i < 16; i++) s += `<line x1='${i * 140}' y1='1080' x2='${i * 140 + 260}' y2='880' stroke='${cyan}' stroke-width='2' opacity='0.12'/>`
  // 警示条纹带（通道口地面）
  for (let i = 0; i < 12; i++) s += `<polygon points='${1000 + i * 76},952 ${1038 + i * 76},952 ${1014 + i * 76},992 ${976 + i * 76},992' fill='${i % 2 ? '#C9A227' : '#14232E'}' opacity='0.85'/>`
  // 扫描门洞：大框 + 内腔 + 顶部灯条 + 侧面状态灯
  s += `<rect x='1130' y='150' width='640' height='640' rx='26' fill='#0A1E2A' stroke='${cyan}' stroke-width='5'/>`
  s += `<rect x='1196' y='216' width='508' height='508' rx='18' fill='#04121A' stroke='${cyan}' stroke-width='3' opacity='0.95'/>`
  s += hatch(1146, 166, 608, 608, 26, cyan, 0.07, 2)
  for (let i = 0; i < 6; i++) s += `<rect x='${1230 + i * 76}' y='176' width='46' height='12' rx='6' fill='${i === 2 ? '#D9534A' : cyan}' opacity='0.9'/>`
  for (let i = 0; i < 4; i++) s += `<circle cx='1164' cy='${300 + i * 90}' r='13' fill='${i < 3 ? cyan : '#334155'}' opacity='0.9'/>`
  // 扫描光幕：竖向细线 + 一道亮扫描线
  for (let x = 1220; x < 1690; x += 26) s += `<line x1='${x}' y1='224' x2='${x}' y2='716' stroke='${cyan}' stroke-width='1.5' opacity='0.16'/>`
  s += `<rect x='1446' y='216' width='7' height='508' fill='${pale}' opacity='0.95'/>`
  s += `<rect x='1428' y='216' width='42' height='508' fill='${cyan}' opacity='0.18'/>`
  // 传送带：贯穿门洞向左右延伸，滚筒逐个
  s += `<rect x='880' y='724' width='1040' height='34' fill='#10262F' stroke='${cyan}' stroke-width='3'/>`
  for (let x = 908; x < 1900; x += 54) { s += `<circle cx='${x}' cy='741' r='13' fill='none' stroke='${cyan}' stroke-width='3' opacity='0.65'/><circle cx='${x}' cy='741' r='4' fill='${cyan}' opacity='0.8'/>` }
  s += `<path d='M940 758 L920 880 M1820 758 L1850 880' stroke='${cyan}' stroke-width='9' opacity='0.5'/>`
  // 主行李箱（门洞内，X 光显形）：箱体 + 拉杆 + 轮
  const bx = 1246, by = 380, bw = 420, bh = 330
  s += `<rect x='${bx}' y='${by}' width='${bw}' height='${bh}' rx='30' fill='${cyan}' opacity='0.1'/>`
  s += `<rect x='${bx}' y='${by}' width='${bw}' height='${bh}' rx='30' fill='none' stroke='${pale}' stroke-width='6'/>`
  s += `<line x1='${bx + bw / 2}' y1='${by}' x2='${bx + bw / 2}' y2='${by + bh}' stroke='${cyan}' stroke-width='3' opacity='0.6'/>`
  for (let i = 1; i < 5; i++) s += `<line x1='${bx + 26}' y1='${by + i * 62}' x2='${bx + bw - 26}' y2='${by + i * 62}' stroke='${cyan}' stroke-width='2' opacity='0.22'/>`
  s += `<path d='M${bx + 150} ${by} V${by - 74} M${bx + 270} ${by} V${by - 74} M${bx + 138} ${by - 74} H${bx + 282}' stroke='${pale}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='${bx + 66}' cy='${by + bh + 16}' r='19' fill='none' stroke='${pale}' stroke-width='6'/><circle cx='${bx + bw - 66}' cy='${by + bh + 16}' r='19' fill='none' stroke='${pale}' stroke-width='6'/>`
  // 箱内物品逐件：笔记本电脑、相机、保温杯、鞋、线缆、书、雨伞
  s += `<g stroke='${cyan}' fill='none' stroke-width='4'><rect x='${bx + 34}' y='${by + 40}' width='150' height='102' rx='8'/><rect x='${bx + 48}' y='${by + 54}' width='122' height='74' opacity='0.7'/><path d='M${bx + 26} ${by + 150} H${bx + 192}'/></g>`
  s += `<g stroke='${pale}' fill='none' stroke-width='4'><rect x='${bx + 232}' y='${by + 52}' width='128' height='86' rx='12'/><circle cx='${bx + 296}' cy='${by + 95}' r='30'/><circle cx='${bx + 296}' cy='${by + 95}' r='16' opacity='0.7'/><rect x='${bx + 262}' y='${by + 34}' width='44' height='20' rx='5'/><circle cx='${bx + 340}' cy='${by + 70}' r='7' fill='${pale}'/></g>`
  s += `<g stroke='${cyan}' fill='none' stroke-width='4'><path d='M${bx + 58} ${by + 196} H${bx + 104} L${bx + 98} ${by + 292} H${bx + 64} Z'/><path d='M${bx + 54} ${by + 196} H${bx + 108}'/><path d='M${bx + 62} ${by + 238} H${bx + 100}' opacity='0.7'/></g>`
  s += `<path d='M${bx + 150} ${by + 286} L${bx + 150} ${by + 238} Q${bx + 196} ${by + 226} ${bx + 238} ${by + 252} L${bx + 292} ${by + 272} Q${bx + 300} ${by + 286} ${bx + 284} ${by + 288} Z' fill='none' stroke='${pale}' stroke-width='4'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='${bx + 168 + i * 20}' y1='${by + 244 + i * 3}' x2='${bx + 182 + i * 20}' y2='${by + 258 + i * 3}' stroke='${cyan}' stroke-width='3.5'/>`
  const rndC = seeded(97)
  let cable = `M${bx + 322} ${by + 196}`
  for (let i = 0; i < 7; i++) cable += ` q${r1((rndC() - 0.5) * 90)} ${r1(14 + rndC() * 22)} ${r1((rndC() - 0.5) * 70)} ${r1(26 + rndC() * 18)}`
  s += `<path d='${cable}' fill='none' stroke='${cyan}' stroke-width='4' opacity='0.85'/><rect x='${bx + 306}' y='${by + 300}' width='34' height='18' rx='4' fill='none' stroke='${cyan}' stroke-width='3.5'/>`
  s += `<g stroke='${cyan}' fill='none' stroke-width='3.5' opacity='0.8'><rect x='${bx + 196}' y='${by + 168}' width='86' height='58' rx='5'/><line x1='${bx + 210}' y1='${by + 168}' x2='${bx + 210}' y2='${by + 226}'/></g>`
  // 识别框：虚线框 + 角标（安检系统标注）
  const tag = (x: number, y: number, w: number, h: number, c: string) => `<g stroke='${c}' stroke-width='3.5' fill='none'><path d='M${x} ${y + 22} V${y} H${x + 22} M${x + w - 22} ${y} H${x + w} V${y + 22} M${x + w} ${y + h - 22} V${y + h} H${x + w - 22} M${x + 22} ${y + h} H${x} V${y + h - 22}'/></g>`
  s += tag(bx + 22, by + 26, 176, 140, cyan) + tag(bx + 220, by + 24, 152, 128, '#F2C879') + tag(bx + 138, by + 216, 168, 88, cyan)
  // 左侧待检托盘：手机、钥匙、硬币、钱包
  s += `<path d='M906 724 L938 648 H1150 L1182 724 Z' fill='#0A1E2A' stroke='${cyan}' stroke-width='4'/>`
  s += `<g stroke='${pale}' fill='none' stroke-width='3.5'><rect x='968' y='664' width='52' height='46' rx='8'/><line x1='968' y1='678' x2='1020' y2='678' opacity='0.7'/></g>`
  s += `<circle cx='1072' cy='682' r='17' fill='none' stroke='${cyan}' stroke-width='4'/><path d='M1084 694 L1116 716 M1104 706 L1118 696 M1112 712 L1126 704' stroke='${cyan}' stroke-width='4' fill='none'/>`
  for (let i = 0; i < 5; i++) s += `<circle cx='${1046 + i * 17}' cy='${716 - (i % 2) * 8}' r='9' fill='none' stroke='#F2C879' stroke-width='3'/>`
  // 右侧已检背包
  s += `<path d='M1796 724 V560 Q1796 486 1862 486 Q1928 486 1928 560 V724 Z' fill='${cyan}' opacity='0.1' stroke='${pale}' stroke-width='5'/>`
  s += `<path d='M1824 724 V618 Q1824 584 1862 584 Q1900 584 1900 618 V724' fill='none' stroke='${cyan}' stroke-width='4'/>`
  s += `<path d='M1836 486 Q1862 446 1888 486' fill='none' stroke='${pale}' stroke-width='7'/>`
  s += `<circle cx='1862' cy='652' r='24' fill='none' stroke='${cyan}' stroke-width='4'/><path d='M1848 652 H1876 M1862 638 V666' stroke='${cyan}' stroke-width='3.5'/>`
  // 右上监视屏：缩略扫描图 + 波形
  s += `<rect x='1560' y='56' width='300' height='150' rx='12' fill='#04121A' stroke='${cyan}' stroke-width='4'/>`
  s += `<rect x='1584' y='82' width='104' height='86' rx='8' fill='none' stroke='${pale}' stroke-width='3.5'/><circle cx='1652' cy='114' r='17' fill='none' stroke='${cyan}' stroke-width='3'/>`
  let wave = 'M1716 150'
  for (let i = 1; i <= 12; i++) wave += ` L${1716 + i * 10} ${150 - (i % 3) * 17 - (i === 6 ? 30 : 0)}`
  s += `<path d='${wave}' fill='none' stroke='${cyan}' stroke-width='3.5'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='1716' y='${84 + i * 15}' width='${96 - i * 18}' height='7' fill='${cyan}' opacity='${r1(0.75 - i * 0.14)}'/>`
  s += speck(140, 960, 60, 940, 800, cyan, 0.3, 1.7, 113)
  return uri(1920, 1080, s)
}

// ── handdrawn ──────────────────────────────────────────────────────────────

/** 手帐月历条：月历格（打勾/圈日）+ 铅笔 + 小绿植 */
export function bulletCalendarArt(ink: string, accent: string): string {
  let s = `<rect x='4' y='6' width='560' height='158' rx='14' fill='#FFFFFF' opacity='0.65' stroke='${ink}' stroke-width='3'/>`
  s += `<rect x='4' y='6' width='560' height='40' rx='14' fill='${accent}' opacity='0.85'/>`
  const rnd = seeded(5)
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const x = 22 + c * 76, y = 58 + r * 26
    s += `<rect x='${x}' y='${y}' width='64' height='20' rx='5' fill='none' stroke='${ink}' stroke-width='1.6' opacity='0.4'/>`
    const v = rnd()
    if (v > 0.72) s += `<path d='M${x + 20} ${y + 11} L${x + 29} ${y + 17} L${x + 46} ${y + 4}' stroke='${accent}' stroke-width='4' fill='none' stroke-linecap='round'/>`
    else if (v > 0.6) s += `<ellipse cx='${x + 32}' cy='${y + 10}' rx='17' ry='8.5' fill='none' stroke='${accent}' stroke-width='3'/>`
    else if (v > 0.5) s += `<circle cx='${x + 32}' cy='${y + 10}' r='4.5' fill='${ink}' opacity='0.5'/>`
  }
  // 铅笔斜搭
  s += `<g transform='rotate(-16 680 90)'><rect x='596' y='76' width='196' height='26' rx='6' fill='#F2C879' stroke='${ink}' stroke-width='3'/><path d='M792 76 L838 89 L792 102 Z' fill='#F6E7C8' stroke='${ink}' stroke-width='3'/><path d='M822 85 L838 89 L822 93 Z' fill='${ink}'/><rect x='596' y='76' width='26' height='26' fill='#F2A7B8' stroke='${ink}' stroke-width='3'/></g>`
  // 小绿植与贴纸星
  s += `<path d='M700 164 L710 116 H764 L774 164 Z' fill='#B4552E'/>`
  for (let i = 0; i < 8; i++) s += leaf(737, 120, 58 + (i % 3) * 16, 13, -165 + i * 22, '#3E7A4C', '#2C5A38')
  s += star5(816, 40, 24, accent, 0.9) + star5(596, 34, 15, '#C9A227', 0.9, -70)
  s += speck(90, 0, 0, 840, 170, ink, 0.16, 1.8, 17)
  return uri(840, 170, s)
}

/** 信封里抽出的车票 + 压花 + 邮票边 */
export function letterTicketArt(ink: string): string {
  let s = ''
  s += `<g transform='rotate(-3 280 90)'><rect x='60' y='34' width='440' height='112' rx='10' fill='#FBF3DF' stroke='${ink}' stroke-width='3.5'/>`
  s += `<line x1='372' y1='34' x2='372' y2='146' stroke='${ink}' stroke-width='2.5' stroke-dasharray='7 7' opacity='0.6'/>`
  s += `<path d='M92 66 H300 M92 92 H262 M92 118 H286' stroke='${ink}' stroke-width='7' opacity='0.32' stroke-linecap='round'/>`
  s += `<circle cx='436' cy='74' r='25' fill='none' stroke='#B4442F' stroke-width='4'/><path d='M424 74 L433 83 L450 62' stroke='#B4442F' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<path d='M398 122 H474' stroke='${ink}' stroke-width='6' opacity='0.4' stroke-linecap='round'/>`
  for (let x = 76; x < 500; x += 26) { s += `<circle cx='${x}' cy='34' r='5' fill='#E0B98A'/><circle cx='${x}' cy='146' r='5' fill='#E0B98A'/>` }
  s += `</g>`
  // 压花枝
  s += `<path d='M96 168 Q200 128 320 150' stroke='#5C7263' stroke-width='5' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 7; i++) s += leaf(120 + i * 30, 158 - Math.sin(i) * 12, 44, 11, -120 + i * 26, i % 2 ? '#C98A9B' : '#8FAE94', '#5C7263', 0.92)
  s += speck(70, 40, 10, 480, 170, ink, 0.18, 1.8, 23)
  return uri(560, 190, s)
}

/** 一碗番茄意面：叉子卷面、蒸汽、罗勒、桌布格纹 */
export function pastaBowlArt(accent: string, ink: string): string {
  let s = ''
  for (let i = 0; i < 7; i++) s += `<line x1='${i * 50}' y1='238' x2='${i * 50 - 30}' y2='300' stroke='${accent}' stroke-width='3' opacity='0.3'/>`
  s += `<ellipse cx='150' cy='262' rx='128' ry='20' fill='${ink}' opacity='0.14'/>`
  // 蒸汽
  for (let i = 0; i < 3; i++) s += `<path d='M${104 + i * 46} 96 Q${88 + i * 46} 62 ${106 + i * 46} 34 Q${122 + i * 46} 12 ${112 + i * 46} 2' stroke='${ink}' stroke-width='6' fill='none' opacity='0.32' stroke-linecap='round'/>`
  // 碗
  s += `<path d='M22 150 H278 Q268 244 190 260 H110 Q32 244 22 150 Z' fill='#FBF7EC' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M34 196 Q150 224 266 196' stroke='${accent}' stroke-width='7' fill='none' opacity='0.8'/>`
  s += `<ellipse cx='150' cy='150' rx='128' ry='30' fill='#F6E3B8' stroke='${ink}' stroke-width='5'/>`
  // 面条团：多道弧线
  const rnd = seeded(29)
  for (let i = 0; i < 26; i++) {
    const cx = 66 + rnd() * 168, cy = 132 + rnd() * 34, rx = 22 + rnd() * 42
    s += `<path d='M${r1(cx - rx)} ${r1(cy)} Q${r1(cx)} ${r1(cy - 15 - rnd() * 13)} ${r1(cx + rx)} ${r1(cy)}' stroke='#E3B34E' stroke-width='7' fill='none' stroke-linecap='round' opacity='${r1(0.75 + rnd() * 0.25)}'/>`
  }
  // 番茄块与罗勒
  for (let i = 0; i < 8; i++) { const cx = 58 + rnd() * 184, cy = 128 + rnd() * 36
    s += `<ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(13 + rnd() * 9)}' ry='${r1(9 + rnd() * 6)}' fill='${accent}' opacity='0.92'/><ellipse cx='${r1(cx - 4)}' cy='${r1(cy - 3)}' rx='5' ry='3.4' fill='#FFFFFF' opacity='0.55'/>` }
  for (let i = 0; i < 6; i++) s += leaf(70 + rnd() * 160, 142 + rnd() * 22, 34, 10, -160 + rnd() * 140, '#3E7A4C', '#2C5A38')
  s += speck(46, 44, 118, 212, 52, '#8A5A2B', 0.7, 2.4, 37)
  // 叉子卷起一缕面
  s += `<g transform='rotate(24 246 84)'><rect x='240' y='6' width='13' height='104' rx='6' fill='#9AA7B4' stroke='${ink}' stroke-width='3'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='${228 + i * 11}' y='106' width='6' height='34' rx='3' fill='#9AA7B4' stroke='${ink}' stroke-width='2'/>`
  s += `</g>`
  for (let i = 0; i < 5; i++) s += `<path d='M${206 + i * 9} 128 Q${196 + i * 10} 168 ${188 + i * 12} 196' stroke='#E3B34E' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += scribbleEllipse(246, 122, 34, 17, '#E3B34E', 7, 43, 6, 0.9)
  return uri(300, 300, s)
}

/** 蜡笔童趣全景：涂抹质感的彩虹/太阳/房子/树/火柴人/花草 */
export function crayonSceneArt(accent: string): string {
  let s = ''
  // 彩虹：五道涂抹弧
  const rainbow = ['#E4572E', '#F2A03D', '#F6D743', '#5DA85F', '#4A90C2']
  rainbow.forEach((c, i) => { for (let k = 0; k < 3; k++) s += brushArc(330, 560, 300 - i * 42 + (k - 2) * 7, Math.PI * 1.04, Math.PI * 1.96, c, 13, 0.5) })
  // 太阳：涂抹圆 + 光芒
  s += scribbleEllipse(896, 196, 92, 92, '#F2B705', 11, 51, 11, 0.85)
  const rnd = seeded(53)
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.2
    s += `<path d='M${r1(896 + Math.cos(a) * 116)} ${r1(196 + Math.sin(a) * 116)} L${r1(896 + Math.cos(a) * (152 + rnd() * 26))} ${r1(196 + Math.sin(a) * (152 + rnd() * 26))}' stroke='#F28C28' stroke-width='11' stroke-linecap='round' opacity='0.85'/>` }
  s += `<circle cx='868' cy='182' r='9' fill='#5B4632'/><circle cx='924' cy='182' r='9' fill='#5B4632'/><path d='M866 222 Q896 248 926 222' stroke='#5B4632' stroke-width='8' fill='none' stroke-linecap='round'/>`
  // 云朵涂抹
  s += scribbleEllipse(560, 170, 128, 46, '#FFFFFF', 8, 59, 12, 0.95)
  s += scribbleEllipse(150, 300, 96, 38, '#FFFFFF', 7, 61, 11, 0.9)
  s += scribbleEllipse(742, 392, 88, 34, '#FFFFFF', 9, 67, 10, 0.85)
  // 鸟：小弯钩
  for (const [bx, by, bs] of [[452, 300, 30], [540, 352, 22], [660, 272, 26]] as const)
    s += `<path d='M${bx - bs} ${by} Q${bx - bs / 2} ${by - bs * 0.7} ${bx} ${by} Q${bx + bs / 2} ${by - bs * 0.7} ${bx + bs} ${by}' stroke='#334155' stroke-width='7' fill='none' stroke-linecap='round'/>`
  // 草地：涂抹带 + 草叶 + 花
  for (let i = 0; i < 15; i++) s += `<path d='M-20 ${884 + i * 13} Q 300 ${866 + i * 9} 560 ${886 + i * 9} T 1100 ${880 + i * 9}' stroke='${i % 3 ? '#5DA85F' : '#3E7A4C'}' stroke-width='10' fill='none' opacity='0.55' stroke-linecap='round'/>`
  for (let i = 0; i < 10; i++) s += grass(50 + rnd() * 980, 1010 + rnd() * 50, 54 + rnd() * 40, '#3E7A4C', 70 + i, 7, 6)
  const petal = ['#F28BB4', '#F6D743', '#FFFFFF', '#E4572E']
  for (let i = 0; i < 10; i++) { const fx = 60 + rnd() * 960, fy = 920 + rnd() * 110
    s += `<line x1='${r1(fx)}' y1='${r1(fy + 34)}' x2='${r1(fx)}' y2='${r1(fy)}' stroke='#3E7A4C' stroke-width='6' stroke-linecap='round'/>`
    for (let p = 0; p < 5; p++) { const a = (p * Math.PI * 2) / 5 - 1.57
      s += `<circle cx='${r1(fx + Math.cos(a) * 15)}' cy='${r1(fy + Math.sin(a) * 15)}' r='11' fill='${petal[i % 4]}' opacity='0.95'/>` }
    s += `<circle cx='${r1(fx)}' cy='${r1(fy)}' r='8' fill='#F2B705'/>` }
  // 房子：涂抹墙面、屋顶瓦线、门窗、烟囱烟
  s += `<rect x='392' y='700' width='296' height='216' fill='#FDF3D8'/>`
  s += hatch(392, 700, 296, 216, 40, '#E8C87E', 0.4, 7)
  s += `<path d='M362 706 L540 566 L718 706 Z' fill='#E4572E'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${396 + i * 8} ${692 - i * 4} L540 ${580 + i * 3} L${684 - i * 8} ${692 - i * 4}' stroke='#B23A1E' stroke-width='6' fill='none' opacity='0.5'/>`
  s += `<rect x='618' y='586' width='44' height='76' fill='#9A6B4F'/>`
  s += scribbleEllipse(652, 540, 34, 24, '#CBD5E1', 7, 71, 8, 0.8) + scribbleEllipse(686, 486, 44, 30, '#CBD5E1', 7, 73, 8, 0.65)
  s += `<rect x='506' y='792' width='72' height='124' fill='#8A5A2B'/><circle cx='562' cy='858' r='7' fill='#F6D743'/>`
  s += `<rect x='424' y='736' width='58' height='58' fill='#BFE3F2' stroke='#5B4632' stroke-width='6'/><path d='M453 736 V794 M424 765 H482' stroke='#5B4632' stroke-width='5'/>`
  s += `<rect x='602' y='736' width='58' height='58' fill='#BFE3F2' stroke='#5B4632' stroke-width='6'/><path d='M631 736 V794 M602 765 H660' stroke='#5B4632' stroke-width='5'/>`
  s += `<rect x='392' y='700' width='296' height='216' fill='none' stroke='#5B4632' stroke-width='7'/>`
  // 大树：树干纹 + 涂抹树冠 + 苹果
  s += `<path d='M158 916 L176 742 H206 L224 916 Z' fill='#8A5A2B'/>`
  s += `<path d='M186 800 Q140 760 116 712 M194 780 Q244 736 268 690' stroke='#8A5A2B' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += scribbleEllipse(192, 640, 138, 122, '#5DA85F', 17, 79, 13, 0.8)
  s += scribbleEllipse(192, 640, 96, 84, '#3E7A4C', 12, 83, 11, 0.6)
  for (let i = 0; i < 9; i++) s += `<circle cx='${r1(96 + rnd() * 192)}' cy='${r1(556 + rnd() * 160)}' r='13' fill='#E4572E'/><path d='M0 0' />`
  // 火柴人小孩牵着气球
  s += `<circle cx='826' cy='742' r='42' fill='#FDE8D7' stroke='#334155' stroke-width='8'/>`
  s += `<circle cx='812' cy='734' r='5.5' fill='#334155'/><circle cx='840' cy='734' r='5.5' fill='#334155'/><path d='M810 756 Q826 770 842 756' stroke='#334155' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M826 784 V884 M826 812 L762 856 M826 812 L892 764 M826 884 L778 962 M826 884 L876 962' stroke='${accent}' stroke-width='13' fill='none' stroke-linecap='round'/>`
  s += `<path d='M892 764 Q936 700 928 632' stroke='#334155' stroke-width='4' fill='none'/>`
  s += scribbleEllipse(928, 572, 52, 62, '#F28BB4', 13, 89, 10, 0.9)
  s += `<path d='M916 634 L940 634 L928 652 Z' fill='#D96C9E'/>`
  // 小狗
  s += `<ellipse cx='330' cy='946' rx='56' ry='34' fill='#F6E7C8' stroke='#5B4632' stroke-width='6'/><circle cx='392' cy='922' r='27' fill='#F6E7C8' stroke='#5B4632' stroke-width='6'/>`
  s += `<path d='M376 902 Q362 876 384 868 Q398 884 392 904 Z' fill='#8A5A2B'/><circle cx='402' cy='918' r='5' fill='#334155'/><circle cx='416' cy='930' r='6' fill='#334155'/>`
  s += `<path d='M300 972 V1002 M356 972 V1002 M278 936 Q248 920 252 892' stroke='#5B4632' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += speck(90, 0, 0, 1080, 1080, '#FFFFFF', 0.35, 2.2, 97)
  return uri(1080, 1080, s)
}

/** 咖啡桌一角：杯碟、拉花、勺、咖啡豆、渍环 */
export function coffeeDeskArt(ink: string, accent: string): string {
  let s = ''
  s += `<ellipse cx='170' cy='282' rx='146' ry='30' fill='${ink}' opacity='0.13'/>`
  s += `<ellipse cx='170' cy='252' rx='138' ry='34' fill='#FBF7EC' stroke='${ink}' stroke-width='4'/>`
  s += `<ellipse cx='170' cy='246' rx='104' ry='24' fill='none' stroke='${ink}' stroke-width='2.5' opacity='0.35'/>`
  // 杯身
  s += `<path d='M66 128 H274 L258 238 Q170 262 82 238 Z' fill='#FFFFFF' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M274 150 Q336 160 322 202 Q312 232 262 226' fill='none' stroke='${ink}' stroke-width='11'/>`
  s += `<path d='M76 186 Q170 208 264 186 L258 238 Q170 262 82 238 Z' fill='${accent}' opacity='0.16'/>`
  s += hatch(84, 196, 172, 44, 17, accent, 0.3, 3)
  // 咖啡面 + 拉花叶
  s += `<ellipse cx='170' cy='128' rx='104' ry='27' fill='#4A2E1B'/>`
  s += `<ellipse cx='170' cy='126' rx='88' ry='21' fill='#6B4429'/>`
  for (let i = 0; i < 6; i++) { const t = i / 5
    s += `<path d='M${118 + t * 104} 126 Q${140 + t * 70} ${108 + t * 8} ${170} ${116 + t * 18} Q${196 - t * 40} ${140 - t * 6} ${222 - t * 104} 126' stroke='#E9D8B8' stroke-width='4.5' fill='none' opacity='${r1(0.9 - t * 0.45)}' stroke-linecap='round'/>` }
  s += `<path d='M112 126 H228' stroke='#E9D8B8' stroke-width='4' opacity='0.8' stroke-linecap='round'/>`
  // 蒸汽与勺
  for (let i = 0; i < 3; i++) s += `<path d='M${122 + i * 48} 88 Q${106 + i * 48} 56 ${124 + i * 48} 30 Q${140 + i * 48} 10 ${130 + i * 48} 0' stroke='${ink}' stroke-width='6' fill='none' opacity='0.3' stroke-linecap='round'/>`
  s += `<g transform='rotate(-24 96 292)'><ellipse cx='66' cy='292' rx='30' ry='15' fill='#C7D0D8' stroke='${ink}' stroke-width='3'/><rect x='92' y='286' width='118' height='11' rx='5' fill='#C7D0D8' stroke='${ink}' stroke-width='3'/></g>`
  // 咖啡豆散布
  const rnd = seeded(101)
  for (let i = 0; i < 11; i++) { const bx = 24 + rnd() * 292, by = 282 + rnd() * 44, a = rnd() * 180
    s += `<g transform='rotate(${r1(a)} ${r1(bx)} ${r1(by)})'><ellipse cx='${r1(bx)}' cy='${r1(by)}' rx='13' ry='9' fill='#5B3A22'/><path d='M${r1(bx - 11)} ${r1(by)} Q${r1(bx)} ${r1(by - 6)} ${r1(bx + 11)} ${r1(by)}' stroke='#33200F' stroke-width='3' fill='none'/></g>` }
  // 渍环
  s += `<circle cx='292' cy='66' r='42' fill='none' stroke='#A16207' stroke-width='9' opacity='0.3'/><circle cx='292' cy='66' r='42' fill='none' stroke='#854D0E' stroke-width='3' opacity='0.4'/>`
  s += speck(170, 0, 0, 340, 340, ink, 0.16, 1.8, 103)
  return uri(340, 340, s)
}

/** 植物标本：主茎对生叶 + 头状花序 + 根须 + 种子荚 + 固定胶带 */
export function botanicalSpecimenArt(ink: string, accent: string): string {
  let s = ''
  const rnd = seeded(107)
  // 主茎
  s += `<path d='M400 392 C 392 300, 408 190, 398 66' stroke='#5C6B4C' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M400 392 C 392 300, 408 190, 398 66' stroke='#42513A' stroke-width='3' fill='none' opacity='0.6'/>`
  // 对生叶（越往上越小，锯齿边用多段折线模拟叶缘）
  const leafPairs: Array<[number, number, number]> = [[352, 168, 30], [300, 196, 24], [246, 176, 18], [196, 140, 13], [152, 104, 9]]
  for (const [y, len, wid] of leafPairs) {
    s += leaf(402, y, len, wid, 180 + 32, '#7A9A6B', '#42513A', 0.95)
    s += leaf(402, y - 8, len * 0.92, wid, -32, '#8FAE7E', '#42513A', 0.95)
  }
  // 侧枝与小叶
  s += `<path d='M404 286 Q300 252 236 196 M402 226 Q506 196 566 140' stroke='#5C6B4C' stroke-width='6' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 5; i++) { s += leaf(330 - i * 24, 258 - i * 15, 74 - i * 8, 15, 205 - i * 9, '#8FAE7E', '#42513A', 0.9)
    s += leaf(468 + i * 24, 202 - i * 14, 70 - i * 8, 14, -38 + i * 8, '#7A9A6B', '#42513A', 0.9) }
  // 头状花序（干花）：花盘 + 舌状花瓣 + 花苞
  const flower = (cx: number, cy: number, rad: number, petalC: string) => {
    let f = ''
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8
      f += `<ellipse cx='${r1(cx + Math.cos(a) * rad * 0.95)}' cy='${r1(cy + Math.sin(a) * rad * 0.95)}' rx='${r1(rad * 0.52)}' ry='${r1(rad * 0.2)}' fill='${petalC}' opacity='0.92' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(cx + Math.cos(a) * rad * 0.95)} ${r1(cy + Math.sin(a) * rad * 0.95)})'/>` }
    f += `<circle cx='${cx}' cy='${cy}' r='${r1(rad * 0.52)}' fill='#8A5A2B'/>`
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = rnd() * rad * 0.44
      f += `<circle cx='${r1(cx + Math.cos(a) * d)}' cy='${r1(cy + Math.sin(a) * d)}' r='${r1(2 + rnd() * 3)}' fill='${i % 3 ? '#C9A227' : '#5B3A22'}'/>` }
    return f
  }
  s += flower(398, 58, 46, '#D9B45B') + flower(226, 182, 32, '#C9A86B') + flower(576, 126, 28, '#D9B45B')
  s += `<path d='M404 118 Q470 92 522 84' stroke='#5C6B4C' stroke-width='5' fill='none'/>` + flower(540, 80, 20, '#B98A4B')
  // 种子荚串
  for (let i = 0; i < 7; i++) { const px = 610 + Math.sin(i * 1.2) * 14, py = 210 + i * 24
    s += `<ellipse cx='${r1(px)}' cy='${py}' rx='13' ry='17' fill='#A98A5B' stroke='#6B5636' stroke-width='2.5'/><path d='M${r1(px)} ${py - 15} V${py + 15}' stroke='#6B5636' stroke-width='2' opacity='0.6'/>` }
  s += `<path d='M566 150 Q604 176 612 204' stroke='#5C6B4C' stroke-width='5' fill='none'/>`
  // 根须
  for (let i = 0; i < 9; i++) { const dx = (i - 4) * 17
    s += `<path d='M400 392 Q${400 + dx * 0.6} ${392 + 26 + rnd() * 14} ${400 + dx + (rnd() - 0.5) * 22} ${392 + 44 + rnd() * 26}' stroke='#8A7350' stroke-width='4' fill='none' stroke-linecap='round' opacity='0.85'/>` }
  // 固定胶带三处 + 比例尺
  for (const [tx, ty, rot] of [[352, 330, -8], [150, 236, 14], [596, 300, -18]] as const)
    s += `<g transform='rotate(${rot} ${tx} ${ty})'><rect x='${tx - 52}' y='${ty - 17}' width='104' height='34' fill='#E9D8A8' opacity='0.75'/><path d='M${tx - 52} ${ty - 17} L${tx - 38} ${ty} L${tx - 52} ${ty + 17} M${tx + 52} ${ty - 17} L${tx + 38} ${ty} L${tx + 52} ${ty + 17}' stroke='#C9B578' stroke-width='2.5' fill='none'/></g>`
  s += `<g stroke='${ink}' stroke-width='3'><line x1='96' y1='452' x2='296' y2='452'/>`
  for (let i = 0; i <= 10; i++) s += `<line x1='${96 + i * 20}' y1='452' x2='${96 + i * 20}' y2='${i % 5 ? 440 : 432}'/>`
  s += `</g>`
  s += speck(120, 60, 20, 680, 440, ink, 0.13, 1.7, 109)
  void accent
  return uri(800, 470, s)
}

/** 圆规画圆 + 绳子绕圈量周长 + 直尺（封面钩子图，不做推导） */
export function mathCircleArt(ink: string, accent: string): string {
  let s = ''
  // 方格纸底
  for (let x = 0; x <= 900; x += 45) s += `<line x1='${x}' y1='0' x2='${x}' y2='560' stroke='${accent}' stroke-width='1.5' opacity='0.13'/>`
  for (let y = 0; y <= 560; y += 45) s += `<line x1='0' y1='${y}' x2='900' y2='${y}' stroke='${accent}' stroke-width='1.5' opacity='0.13'/>`
  const cx = 330, cy = 262, rad = 196
  // 扇形涂色（几瓣不同浓度）
  for (let i = 0; i < 6; i++) { const a0 = (i * Math.PI) / 3 - 0.5, a1 = a0 + Math.PI / 3
    s += `<path d='M${cx} ${cy} L${r1(cx + Math.cos(a0) * rad)} ${r1(cy + Math.sin(a0) * rad)} A${rad} ${rad} 0 0 1 ${r1(cx + Math.cos(a1) * rad)} ${r1(cy + Math.sin(a1) * rad)} Z' fill='${accent}' opacity='${r1(0.08 + (i % 3) * 0.07)}'/>` }
  // 圆：手绘双圈（第二圈错开）
  s += `<circle cx='${cx}' cy='${cy}' r='${rad}' fill='none' stroke='${ink}' stroke-width='6'/>`
  s += `<circle cx='${cx + 5}' cy='${cy - 4}' r='${rad - 7}' fill='none' stroke='${ink}' stroke-width='2.5' opacity='0.4'/>`
  // 半径与圆心
  s += `<line x1='${cx}' y1='${cy}' x2='${cx + rad * 0.72}' y2='${cy - rad * 0.7}' stroke='${accent}' stroke-width='6' stroke-linecap='round'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='11' fill='${accent}'/>`
  s += `<path d='M${cx + 58} ${cy} A58 58 0 0 0 ${cx + 42} ${cy - 40}' stroke='${accent}' stroke-width='4' fill='none'/>`
  // 圆规：铰链、两腿、铅笔尖
  const hx = 548, hy = 66
  s += `<circle cx='${hx}' cy='${hy}' r='24' fill='#C7D0D8' stroke='${ink}' stroke-width='5'/><circle cx='${hx}' cy='${hy}' r='8' fill='${ink}'/>`
  s += `<path d='M${hx} ${hy} L${cx} ${cy}' stroke='#7A8A99' stroke-width='15' stroke-linecap='round'/>`
  s += `<path d='M${hx} ${hy} L${cx + rad * 0.72} ${cy - rad * 0.7}' stroke='#7A8A99' stroke-width='15' stroke-linecap='round'/>`
  s += `<path d='M${cx} ${cy} L${cx - 12} ${cy + 34}' stroke='${ink}' stroke-width='7' stroke-linecap='round'/>`
  s += `<g transform='rotate(38 ${cx + rad * 0.72} ${cy - rad * 0.7})'><rect x='${cx + rad * 0.72 - 11}' y='${cy - rad * 0.7 - 58}' width='22' height='62' fill='#F2C879' stroke='${ink}' stroke-width='3.5'/><path d='M${cx + rad * 0.72 - 11} ${cy - rad * 0.7 + 4} L${cx + rad * 0.72} ${cy - rad * 0.7 + 26} L${cx + rad * 0.72 + 11} ${cy - rad * 0.7 + 4} Z' fill='#F6E7C8' stroke='${ink}' stroke-width='3'/></g>`
  // 绳子：绕圆大半圈后垂下，末端打结，量到直尺
  s += `<path d='M${cx - rad} ${cy + 30} A${rad + 12} ${rad + 12} 0 0 1 ${cx + 60} ${cy - rad - 4}' fill='none' stroke='#B4442F' stroke-width='7' stroke-dasharray='13 9' stroke-linecap='round'/>`
  s += `<path d='M${cx - rad - 4} ${cy + 34} C ${cx - rad - 60} ${cy + 150}, 210 470, 330 492' fill='none' stroke='#B4442F' stroke-width='7' stroke-dasharray='13 9' stroke-linecap='round'/>`
  s += `<circle cx='336' cy='494' r='13' fill='none' stroke='#B4442F' stroke-width='6'/>`
  // 直尺
  s += `<g transform='rotate(-2 600 508)'><rect x='330' y='486' width='540' height='52' rx='7' fill='#F2D492' stroke='${ink}' stroke-width='4'/>`
  for (let i = 0; i <= 26; i++) s += `<line x1='${352 + i * 20}' y1='486' x2='${352 + i * 20}' y2='${i % 5 ? 506 : 518}' stroke='${ink}' stroke-width='3'/>`
  s += `</g>`
  // 右上小图：圆滚一圈的轨迹（虚线 + 滚动小圆）
  s += `<line x1='640' y1='330' x2='884' y2='330' stroke='${ink}' stroke-width='4' opacity='0.6'/>`
  for (let i = 0; i < 4; i++) s += `<circle cx='${676 + i * 62}' cy='286' r='44' fill='none' stroke='${accent}' stroke-width='3.5' stroke-dasharray='8 8' opacity='${r1(0.35 + i * 0.18)}'/>`
  s += `<circle cx='862' cy='286' r='44' fill='${accent}' opacity='0.16'/><circle cx='862' cy='286' r='44' fill='none' stroke='${ink}' stroke-width='5'/><circle cx='862' cy='286' r='7' fill='${accent}'/><line x1='862' y1='286' x2='894' y2='258' stroke='${accent}' stroke-width='5'/>`
  s += speck(90, 0, 0, 900, 560, ink, 0.12, 1.8, 113)
  return uri(900, 560, s)
}

/** 头脑风暴墙面涂鸦层：图钉、胶带、连接箭头、涂改痕、小速写 */
export function brainstormWallArt(ink: string, accent: string): string {
  let s = ''
  const rnd = seeded(127)
  // 墙面点阵
  for (let y = 40; y < 1080; y += 56) for (let x = 40; x < 1080; x += 56) s += `<circle cx='${x}' cy='${y}' r='2.6' fill='${ink}' opacity='0.1'/>`
  // 连接箭头（虚线曲线 + 箭头头）
  const arrow = (x1: number, y1: number, x2: number, y2: number, bend: number) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend
    const ang = Math.atan2(y2 - my, x2 - mx)
    return `<path d='M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}' fill='none' stroke='${ink}' stroke-width='5' stroke-dasharray='12 10' stroke-linecap='round' opacity='0.55'/>` +
      `<path d='M${x2} ${y2} L${r1(x2 - Math.cos(ang - 0.45) * 30)} ${r1(y2 - Math.sin(ang - 0.45) * 30)} M${x2} ${y2} L${r1(x2 - Math.cos(ang + 0.45) * 30)} ${r1(y2 - Math.sin(ang + 0.45) * 30)}' stroke='${ink}' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.65'/>`
  }
  s += arrow(316, 400, 392, 478, -40) + arrow(764, 392, 700, 478, -46) + arrow(330, 812, 408, 640, 30) + arrow(756, 826, 686, 642, 36)
  s += arrow(206, 300, 206, 262, 0)
  // 图钉（四张便利贴顶部）+ 胶带
  for (const [px, py] of [[206, 306], [874, 296], [220, 746], [866, 762]] as const) {
    s += `<circle cx='${px}' cy='${py}' r='17' fill='${accent}' stroke='${ink}' stroke-width='3'/><circle cx='${px - 5}' cy='${py - 5}' r='5.5' fill='#FFFFFF' opacity='0.75'/>`
  }
  for (const [tx, ty, rot] of [[120, 452, -32], [952, 442, 28], [128, 908, 24], [948, 916, -26]] as const)
    s += `<g transform='rotate(${rot} ${tx} ${ty})'><rect x='${tx - 58}' y='${ty - 18}' width='116' height='36' fill='#E9D8A8' opacity='0.7'/></g>`
  // 涂改痕：划掉的词 + 圈注 + 问号（画在贴纸空白处）
  s += `<path d='M130 452 Q180 440 238 450 M132 478 Q186 468 226 476' stroke='${ink}' stroke-width='6' fill='none' opacity='0.4' stroke-linecap='round'/>`
  s += `<path d='M126 466 L244 458' stroke='#D9534A' stroke-width='5' stroke-linecap='round'/>`
  s += `<ellipse cx='874' cy='452' rx='76' ry='30' fill='none' stroke='#D9534A' stroke-width='5' transform='rotate(-3 874 452)'/>`
  s += `<path d='M852 892 Q852 862 880 862 Q908 862 906 886 Q904 904 880 910 L880 928' stroke='${accent}' stroke-width='9' fill='none' stroke-linecap='round'/><circle cx='880' cy='950' r='7' fill='${accent}'/>`
  // 小速写：手机线框、火箭、放大镜（贴纸角落）
  s += `<g stroke='${ink}' fill='none' stroke-width='4.5' opacity='0.75'><rect x='248' y='428' width='46' height='80' rx='9'/><line x1='248' y1='446' x2='294' y2='446'/><circle cx='271' cy='494' r='5'/></g>`
  s += `<g transform='rotate(28 806 880)'><path d='M806 806 Q838 852 832 906 L780 906 Q774 852 806 806 Z' fill='#FFFFFF' stroke='${ink}' stroke-width='4.5'/><circle cx='806' cy='862' r='14' fill='none' stroke='${accent}' stroke-width='5'/><path d='M780 906 L754 944 L792 928 M832 906 L858 944 L820 928' fill='${accent}' opacity='0.85'/><path d='M792 928 Q806 968 820 928 Q806 942 792 928 Z' fill='#F2A03D'/></g>`
  s += `<circle cx='282' cy='884' r='34' fill='#FFFFFF' opacity='0.5' stroke='${ink}' stroke-width='6'/><line x1='306' y1='908' x2='342' y2='944' stroke='${ink}' stroke-width='11' stroke-linecap='round'/>`
  // 边缘小贴纸（半出血，增加墙面感）
  const mini: Array<[number, number, number, string]> = [[-30, 560, -7, '#FBCFE8'], [1010, 540, 6, '#BBF7D0'], [470, -36, 4, '#BFDBFE'], [430, 1018, -5, '#FEF08A']]
  for (const [mx, my, rot, c] of mini) {
    s += `<g transform='rotate(${rot} ${mx + 70} ${my + 70})'><rect x='${mx}' y='${my}' width='140' height='140' fill='${c}' opacity='0.92'/><path d='M${mx + 22} ${my + 44} H${mx + 104} M${mx + 22} ${my + 74} H${mx + 88} M${mx + 22} ${my + 104} H${mx + 112}' stroke='${ink}' stroke-width='6' opacity='0.32' stroke-linecap='round'/></g>`
  }
  // 马克笔横在底部
  s += `<g transform='rotate(-7 540 1006)'><rect x='412' y='990' width='216' height='34' rx='12' fill='${ink}'/><rect x='412' y='990' width='58' height='34' fill='${accent}'/><path d='M628 994 L676 1007 L628 1020 Z' fill='${accent}'/></g>`
  s += speck(130, 0, 0, 1080, 1080, ink, 0.13, 1.9, 131)
  void rnd
  return uri(1080, 1080, s)
}

/** 涂鸦墙：砖缝、喷漆滴落、飞溅、喷罐 */
export function graffitiWallArt(primary: string, accent: string): string {
  let s = ''
  // 砖墙
  const bh = 64, bw = 176
  for (let row = 0, y = 0; y < 1350; y += bh, row++) {
    s += `<line x1='0' y1='${y}' x2='1080' y2='${y}' stroke='#FFFFFF' stroke-width='3' opacity='0.1'/>`
    const off = row % 2 ? bw / 2 : 0
    for (let x = off; x < 1080; x += bw) s += `<line x1='${x}' y1='${y}' x2='${x}' y2='${y + bh}' stroke='#FFFFFF' stroke-width='3' opacity='0.08'/>`
  }
  s += speck(170, 0, 0, 1080, 1350, '#FFFFFF', 0.16, 2.4, 137)
  s += speck(90, 0, 0, 1080, 1350, '#000000', 0.3, 3, 139)
  // 喷漆雾面：密集小点云（两团，替代光斑圆）
  const spray = (cx: number, cy: number, rx: number, ry: number, color: string, seed: number) => {
    const rnd = seeded(seed); let g = ''
    for (let i = 0; i < 82; i++) { const a = rnd() * 6.28, d = Math.pow(rnd(), 0.55)
      g += `<circle cx='${r1(cx + Math.cos(a) * rx * d)}' cy='${r1(cy + Math.sin(a) * ry * d)}' r='${r1(1.4 + rnd() * 3.4)}' fill='${color}' opacity='${r1(0.1 + (1 - d) * 0.4)}'/>` }
    return g
  }
  s += spray(250, 330, 300, 240, primary, 149) + spray(830, 610, 320, 260, accent, 151) + spray(420, 1100, 300, 200, primary, 157)
  // 滴漆：从巨字下方垂下的漆道
  const rnd = seeded(163)
  for (let i = 0; i < 16; i++) { const dx = 130 + rnd() * 820, dy = 700 + rnd() * 130, len = 60 + rnd() * 190, c = i % 2 ? accent : primary
    s += `<path d='M${r1(dx)} ${r1(dy)} V${r1(dy + len)}' stroke='${c}' stroke-width='${r1(6 + rnd() * 7)}' stroke-linecap='round' opacity='0.85'/><circle cx='${r1(dx)}' cy='${r1(dy + len + 8)}' r='${r1(7 + rnd() * 6)}' fill='${c}' opacity='0.9'/>` }
  // 飞溅点
  for (let i = 0; i < 55; i++) { const fx = rnd() * 1080, fy = 120 + rnd() * 1120
    s += `<circle cx='${r1(fx)}' cy='${r1(fy)}' r='${r1(2 + rnd() * 6)}' fill='${i % 3 ? primary : accent}' opacity='${r1(0.35 + rnd() * 0.55)}'/>` }
  // 墙根：喷罐两支 + 漆渍
  const can = (x: number, y: number, c: string, rot: number) =>
    `<g transform='rotate(${rot} ${x + 42} ${y + 110})'><rect x='${x}' y='${y + 34}' width='84' height='188' rx='14' fill='#D8DDE3'/><rect x='${x}' y='${y + 92}' width='84' height='76' fill='${c}'/><path d='M${x + 12} ${y + 128} Q${x + 42} ${y + 106} ${x + 72} ${y + 128} Q${x + 42} ${y + 150} ${x + 12} ${y + 128} Z' fill='#1C1917' opacity='0.75'/><rect x='${x + 8}' y='${y + 12}' width='68' height='30' rx='8' fill='#3A3F46'/><rect x='${x + 32}' y='${y}' width='20' height='16' rx='4' fill='#1C1917'/><path d='M${x + 16} ${y + 44} V${y + 210}' stroke='#FFFFFF' stroke-width='9' opacity='0.55' stroke-linecap='round'/></g>`
  s += can(884, 1086, accent, 6) + can(96, 1108, primary, -9)
  s += `<ellipse cx='926' cy='1330' rx='86' ry='15' fill='${accent}' opacity='0.5'/><ellipse cx='150' cy='1336' rx='74' ry='13' fill='${primary}' opacity='0.5'/>`
  // 旧海报残片
  s += `<g transform='rotate(-4 180 180)' opacity='0.85'><rect x='96' y='96' width='168' height='200' fill='#E9E2D2'/><path d='M96 250 L150 176 L196 228 L228 192 L264 250 L264 296 L96 296 Z' fill='#5C7263'/><circle cx='226' cy='140' r='22' fill='#D98E4A'/><path d='M112 118 H196 M112 138 H168' stroke='#334155' stroke-width='7' opacity='0.5' stroke-linecap='round'/><path d='M264 296 L226 258 L264 258 Z' fill='#CFC4AC'/></g>`
  return uri(1080, 1350, s)
}

/** 旅行地形图：山峦、洱海、城镇、松林、路线（节点与模板图钉对位） */
export function travelTerrainArt(ink: string, accent: string): string {
  let s = ''
  const rnd = seeded(167)
  // 远山带（顶部，标题下方）
  s += `<path d='M0 420 L180 300 L340 396 L520 282 L700 392 L900 296 L1100 400 L1300 300 L1500 396 L1700 308 L1920 404 V1080 H0 Z' fill='#D8C49A' opacity='0.55'/>`
  s += `<path d='M0 520 L240 408 L460 512 L700 400 L940 516 L1200 412 L1460 520 L1700 424 L1920 516 V1080 H0 Z' fill='#C4AC7C' opacity='0.5'/>`
  // 山体皴线
  for (let i = 0; i < 90; i++) { const mx = rnd() * 1920, my = 330 + rnd() * 200
    s += `<path d='M${r1(mx)} ${r1(my)} l${r1(16 + rnd() * 30)} ${r1(20 + rnd() * 26)}' stroke='${ink}' stroke-width='2.6' opacity='0.28' stroke-linecap='round'/>` }
  // 雪线小帽
  for (const [sx, sy] of [[520, 282], [900, 296], [1300, 300], [1700, 308]] as const)
    s += `<path d='M${sx - 44} ${sy + 34} L${sx} ${sy} L${sx + 44} ${sy + 34} L${sx + 20} ${sy + 24} L${sx} ${sy + 38} L${sx - 22} ${sy + 22} Z' fill='#FFFFFF' opacity='0.9'/>`
  // 洱海：左下大水面 + 波纹 + 渔船
  s += `<path d='M60 1080 C 90 860, 210 760, 400 742 C 560 728, 640 800, 620 920 C 606 1006, 520 1052, 430 1080 Z' fill='#7FB3C8' opacity='0.75'/>`
  for (let i = 0; i < 34; i++) { const wx = 130 + rnd() * 430, wy = 790 + rnd() * 260
    s += `<path d='M${r1(wx)} ${r1(wy)} q18 -9 36 0 q18 9 36 0' stroke='#FFFFFF' stroke-width='3.4' fill='none' opacity='${r1(0.35 + rnd() * 0.45)}' stroke-linecap='round'/>` }
  const boat = (x: number, y: number, sc: number) =>
    `<g transform='translate(${x} ${y}) scale(${sc})'><path d='M-52 0 H52 L34 20 H-34 Z' fill='#6B4A2E'/><line x1='0' y1='0' x2='0' y2='-58' stroke='#4A3220' stroke-width='5'/><path d='M4 -56 L44 -6 L4 -6 Z' fill='#FBF3DF' stroke='#8A7350' stroke-width='3'/><path d='M-4 -48 L-34 -6 L-4 -6 Z' fill='#E9D8A8' stroke='#8A7350' stroke-width='3'/></g>`
  s += boat(300, 920, 1) + boat(480, 840, 0.72) + boat(196, 1010, 0.6)
  // 虎跳峡：中部峡谷 + 江流
  s += `<path d='M1060 1080 L1140 700 L1210 820 L1280 690 L1360 1080 Z' fill='#9A7E58' opacity='0.65'/>`
  s += `<path d='M1212 1080 C 1200 940, 1226 840, 1214 742' stroke='#5E97B0' stroke-width='17' fill='none' opacity='0.85' stroke-linecap='round'/>`
  s += foam(1214, 880, 42, 26, '#FFFFFF', 173, 9) + foam(1218, 990, 48, 26, '#FFFFFF', 179, 10)
  // 城镇簇（白墙小屋群）：大理/沙溪/丽江三处
  const town = (cx: number, cy: number, n: number, seed: number) => {
    const r = seeded(seed); let g = ''
    for (let i = 0; i < n; i++) { const hx = cx + (r() - 0.5) * 230, hy = cy + (r() - 0.5) * 92, hw = 34 + r() * 30, hh = 26 + r() * 22
      g += `<rect x='${r1(hx)}' y='${r1(hy)}' width='${r1(hw)}' height='${r1(hh)}' fill='#FBF7EC' stroke='${ink}' stroke-width='2.4' opacity='0.95'/>` +
        `<path d='M${r1(hx - 5)} ${r1(hy)} L${r1(hx + hw / 2)} ${r1(hy - 17)} L${r1(hx + hw + 5)} ${r1(hy)} Z' fill='#7A5A40'/>` +
        `<rect x='${r1(hx + hw * 0.36)}' y='${r1(hy + hh * 0.42)}' width='${r1(hw * 0.26)}' height='${r1(hh * 0.58)}' fill='${ink}' opacity='0.55'/>` }
    return g
  }
  s += town(520, 800, 13, 181) + town(920, 620, 11, 191) + town(1560, 580, 15, 197)
  // 松林点布
  const pine = (x: number, y: number, h: number) =>
    `<path d='M${x} ${y - h} L${x + h * 0.3} ${y - h * 0.42} L${x + h * 0.14} ${y - h * 0.42} L${x + h * 0.36} ${y} L${x - h * 0.36} ${y} L${x - h * 0.14} ${y - h * 0.42} L${x - h * 0.3} ${y - h * 0.42} Z' fill='#4C6B4F' opacity='0.9'/>`
  for (let i = 0; i < 46; i++) { const px = 80 + rnd() * 1760, py = 560 + rnd() * 440
    if (px < 660 && py > 730) continue
    s += pine(r1(px), r1(py), 44 + rnd() * 52) }
  // 田垄弧线（右下）
  for (let i = 0; i < 7; i++) s += `<path d='M${1420 + i * 12} 1080 Q ${1620 + i * 30} ${880 + i * 26} 1920 ${920 + i * 24}' stroke='#8FAE6B' stroke-width='9' fill='none' opacity='0.5'/>`
  // 路线：穿过图钉点 (421,845)(829,569)(1175,655)(1486,516)
  s += `<path d='M421 845 C 560 760, 680 660, 829 569 C 950 496, 1060 590, 1175 655 C 1300 724, 1390 590, 1486 516' fill='none' stroke='${accent}' stroke-width='9' stroke-dasharray='3 27' stroke-linecap='round'/>`
  s += `<path d='M421 845 C 560 760, 680 660, 829 569 C 950 496, 1060 590, 1175 655 C 1300 724, 1390 590, 1486 516' fill='none' stroke='${accent}' stroke-width='2.6' opacity='0.4'/>`
  // 沿途小旗与里程刻度
  for (const [fx, fy] of [[620, 706], [1010, 566], [1340, 640]] as const)
    s += `<line x1='${fx}' y1='${fy}' x2='${fx}' y2='${fy - 52}' stroke='${ink}' stroke-width='4.5'/><path d='M${fx} ${fy - 52} L${fx + 38} ${fy - 40} L${fx} ${fy - 28} Z' fill='${accent}'/>`
  s += speck(180, 0, 300, 1920, 780, ink, 0.14, 2, 199)
  return uri(1920, 1080, s)
}

/** 存钱罐 + 硬币堆 + 小票 + 计算器 */
export function budgetJarArt(ink: string, accent: string): string {
  let s = ''
  s += `<ellipse cx='150' cy='272' rx='128' ry='20' fill='${ink}' opacity='0.13'/>`
  // 玻璃罐
  s += `<path d='M62 84 H238 L248 252 Q150 276 52 252 Z' fill='#DCEFEA' opacity='0.55'/>`
  // 罐内硬币层
  const rnd = seeded(211)
  for (let i = 0; i < 42; i++) { const cx = 72 + rnd() * 156, cy = 168 + rnd() * 82
    s += `<ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(17 + rnd() * 9)}' ry='${r1(7 + rnd() * 4)}' fill='${i % 3 ? '#E3B34E' : '#C9A227'}' stroke='#8A6A1E' stroke-width='2'/>` }
  for (let i = 0; i < 14; i++) s += `<circle cx='${r1(84 + rnd() * 132)}' cy='${r1(128 + rnd() * 44)}' r='${r1(11 + rnd() * 7)}' fill='#EBCB7E' stroke='#8A6A1E' stroke-width='2.4'/>`
  // 纸币卷
  s += `<g transform='rotate(-14 196 132)'><rect x='158' y='96' width='76' height='72' rx='8' fill='#B9D8B4' stroke='#3E7A4C' stroke-width='3.5'/><circle cx='196' cy='132' r='19' fill='none' stroke='#3E7A4C' stroke-width='3.5'/><rect x='188' y='96' width='16' height='72' fill='#3E7A4C' opacity='0.65'/></g>`
  s += `<path d='M62 84 H238 L248 252 Q150 276 52 252 Z' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += `<rect x='52' y='58' width='196' height='30' rx='9' fill='${accent}' stroke='${ink}' stroke-width='4'/>`
  s += `<rect x='122' y='68' width='56' height='9' rx='4.5' fill='#1C1917' opacity='0.8'/>`
  s += `<path d='M84 108 L74 228' stroke='#FFFFFF' stroke-width='13' opacity='0.55' stroke-linecap='round'/>`
  // 投入中的硬币 + 轨迹
  s += `<circle cx='150' cy='30' r='21' fill='#EBCB7E' stroke='#8A6A1E' stroke-width='3.5'/><circle cx='150' cy='30' r='12' fill='none' stroke='#8A6A1E' stroke-width='2.5'/>`
  s += `<path d='M112 8 Q132 30 138 52 M188 8 Q168 30 162 52' stroke='${accent}' stroke-width='4.5' fill='none' stroke-dasharray='8 8' stroke-linecap='round'/>`
  // 小票与计算器
  s += `<g transform='rotate(7 300 210)'><rect x='252' y='128' width='96' height='168' fill='#FFFFFF' stroke='${ink}' stroke-width='3.5'/>`
  for (let i = 0; i < 7; i++) s += `<rect x='266' y='${148 + i * 19}' width='${i === 6 ? 68 : 44 + (i % 3) * 10}' height='7' fill='${ink}' opacity='${i === 6 ? 0.75 : 0.35}'/>`
  s += `<path d='M252 296 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10' fill='none' stroke='${ink}' stroke-width='3.5'/></g>`
  s += speck(60, 0, 0, 360, 300, ink, 0.14, 1.8, 223)
  return uri(360, 300, s)
}

/** 深蹲架场景：杠铃、配重片、蹲姿人物、镜面与地垫 */
export function workoutRackArt(ink: string, accent: string): string {
  let s = ''
  // 镜面墙
  s += `<rect x='60' y='18' width='640' height='216' fill='#DCE8EC' opacity='0.65'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='${60 + i * 160}' y1='18' x2='${60 + i * 160}' y2='234' stroke='#FFFFFF' stroke-width='4' opacity='0.8'/>`
  s += `<path d='M120 234 L300 18 M330 234 L510 18' stroke='#FFFFFF' stroke-width='22' opacity='0.35'/>`
  // 地垫
  s += `<rect x='20' y='252' width='720' height='34' fill='${ink}' opacity='0.88'/>`
  for (let x = 44; x < 740; x += 44) s += `<line x1='${x}' y1='252' x2='${x - 16}' y2='286' stroke='#FFFFFF' stroke-width='3' opacity='0.2'/>`
  s += `<ellipse cx='380' cy='258' rx='270' ry='13' fill='#000000' opacity='0.2'/>`
  // 深蹲架立柱 + 安全臂 + 孔位
  for (const px of [168, 576]) {
    s += `<rect x='${px}' y='52' width='26' height='202' fill='#3A3F46'/>`
    for (let y = 76; y < 240; y += 24) s += `<circle cx='${px + 13}' cy='${y}' r='4.6' fill='#15181C'/>`
    s += `<rect x='${px - 8}' y='238' width='86' height='16' fill='#3A3F46'/>`
  }
  s += `<rect x='168' y='52' width='434' height='18' fill='#3A3F46'/>`
  // 杠铃杆 + 配重片（两侧三片）
  s += `<rect x='52' y='104' width='656' height='13' rx='6' fill='#7A8A99'/>`
  for (let x = 300; x < 470; x += 17) s += `<line x1='${x}' y1='104' x2='${x}' y2='117' stroke='#4A5560' stroke-width='3.4'/>`
  const plate = (x: number, r: number, c: string) =>
    `<circle cx='${x}' cy='110' r='${r}' fill='${c}' stroke='${ink}' stroke-width='4'/><circle cx='${x}' cy='110' r='${r * 0.62}' fill='none' stroke='#FFFFFF' stroke-width='3.4' opacity='0.4'/><circle cx='${x}' cy='110' r='13' fill='#7A8A99' stroke='${ink}' stroke-width='3.4'/>`
  s += plate(128, 82, ink) + plate(96, 66, accent) + plate(70, 48, ink)
  s += plate(632, 82, ink) + plate(664, 66, accent) + plate(690, 48, ink)
  // 蹲姿人物（侧面，杠铃压肩）
  s += `<circle cx='356' cy='86' r='27' fill='#E8B48C' stroke='${ink}' stroke-width='4.5'/>`
  s += `<path d='M332 72 Q356 52 382 70 L380 84 Q356 68 334 84 Z' fill='${ink}'/>`
  s += `<path d='M368 108 Q404 128 416 168' stroke='${accent}' stroke-width='30' fill='none' stroke-linecap='round'/>`
  s += `<path d='M416 168 L352 196 L366 250' stroke='${ink}' stroke-width='25' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<path d='M416 168 L470 200 L452 250' stroke='${ink}' stroke-width='25' fill='none' stroke-linecap='round' stroke-linejoin='round' opacity='0.82'/>`
  s += `<path d='M340 252 H396 M426 252 H482' stroke='${accent}' stroke-width='15' stroke-linecap='round'/>`
  s += `<path d='M388 128 L332 116 M392 140 L448 118' stroke='#E8B48C' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='330' cy='115' r='13' fill='#E8B48C' stroke='${ink}' stroke-width='3.6'/><circle cx='450' cy='117' r='13' fill='#E8B48C' stroke='${ink}' stroke-width='3.6'/>`
  // 汗珠与发力线
  const rnd = seeded(227)
  for (let i = 0; i < 8; i++) s += `<path d='M${r1(306 + rnd() * 110)} ${r1(40 + rnd() * 44)} q6 13 0 20 q-6 -7 0 -20' fill='#7FB3C8'/>`
  for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.34
    s += `<line x1='${r1(380 + Math.cos(a) * 128)}' y1='${r1(160 + Math.sin(a) * 104)}' x2='${r1(380 + Math.cos(a) * 152)}' y2='${r1(160 + Math.sin(a) * 126)}' stroke='${accent}' stroke-width='6' stroke-linecap='round' opacity='0.7'/>` }
  // 旁置哑铃与水壶
  s += `<g><rect x='84' y='232' width='76' height='13' rx='6' fill='#7A8A99'/><rect x='72' y='214' width='24' height='50' rx='8' fill='${ink}'/><rect x='148' y='214' width='24' height='50' rx='8' fill='${ink}'/></g>`
  s += `<path d='M648 252 L656 206 H692 L700 252 Z' fill='${accent}' opacity='0.9'/><rect x='664' y='192' width='20' height='16' rx='4' fill='${ink}'/>`
  s += speck(190, 0, 0, 760, 300, ink, 0.13, 1.8, 449)
  return uri(760, 300, s)
}

/** 心情格表情层：与模板 8 个色点对位的脸 + 空格天气小图 */
export function moodFacesArt(ink: string): string {
  let s = ''
  const face = (cx: number, cy: number, kind: string) => {
    let f = ''
    if (kind === 'happy') f += `<circle cx='${cx - 8}' cy='${cy - 5}' r='3.4' fill='${ink}'/><circle cx='${cx + 8}' cy='${cy - 5}' r='3.4' fill='${ink}'/><path d='M${cx - 10} ${cy + 4} Q${cx} ${cy + 15} ${cx + 10} ${cy + 4}' stroke='${ink}' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
    else if (kind === 'focus') f += `<path d='M${cx - 12} ${cy - 8} H${cx - 3} M${cx + 3} ${cy - 8} H${cx + 12}' stroke='${ink}' stroke-width='3.6' stroke-linecap='round'/><circle cx='${cx - 7.5}' cy='${cy - 1}' r='3.2' fill='${ink}'/><circle cx='${cx + 7.5}' cy='${cy - 1}' r='3.2' fill='${ink}'/><path d='M${cx - 7} ${cy + 10} H${cx + 7}' stroke='${ink}' stroke-width='3.6' stroke-linecap='round'/>`
    else if (kind === 'calm') f += `<path d='M${cx - 13} ${cy - 4} Q${cx - 7} ${cy + 1} ${cx - 1} ${cy - 4} M${cx + 1} ${cy - 4} Q${cx + 7} ${cy + 1} ${cx + 13} ${cy - 4}' stroke='${ink}' stroke-width='3.6' fill='none' stroke-linecap='round'/><path d='M${cx - 6} ${cy + 9} Q${cx} ${cy + 13} ${cx + 6} ${cy + 9}' stroke='${ink}' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
    else if (kind === 'grateful') f += `<path d='M${cx - 8} ${cy + 2} C ${cx - 16} ${cy - 6}, ${cx - 8} ${cy - 13}, ${cx - 8} ${cy - 5} C ${cx - 8} ${cy - 13}, ${cx} ${cy - 6}, ${cx - 8} ${cy + 2} Z' fill='#D9536B'/><path d='M${cx + 8} ${cy + 2} C ${cx} ${cy - 6}, ${cx + 8} ${cy - 13}, ${cx + 8} ${cy - 5} C ${cx + 8} ${cy - 13}, ${cx + 16} ${cy - 6}, ${cx + 8} ${cy + 2} Z' fill='#D9536B'/><path d='M${cx - 8} ${cy + 7} Q${cx} ${cy + 15} ${cx + 8} ${cy + 7}' stroke='${ink}' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
    else f += `<path d='M${cx - 13} ${cy - 3} H${cx - 2} M${cx + 2} ${cy - 3} H${cx + 13}' stroke='${ink}' stroke-width='3.6' stroke-linecap='round'/><ellipse cx='${cx}' cy='${cy + 9}' rx='6' ry='7.5' fill='none' stroke='${ink}' stroke-width='3.2'/><path d='M${cx + 15} ${cy - 14} q5 9 0 14 q-5 -5 0 -14' fill='#7FB3C8'/>`
    return f
  }
  const dots: Array<[number, number, string]> = [[57, 40, 'happy'], [280, 40, 'focus'], [503, 120, 'calm'], [726, 40, 'happy'], [166, 200, 'grateful'], [389, 280, 'tired'], [612, 200, 'calm'], [726, 360, 'focus']]
  for (const [x, y, k] of dots) s += face(x, y, k)
  // 空格天气小图：太阳/云/雨/月（格阵 7 列 x 5 行，格 114x80）
  const cell = (c: number, r: number) => [c * 114 + 57, r * 80 + 40] as const
  const [sx, sy] = cell(1, 0)
  s += `<circle cx='${sx}' cy='${sy}' r='17' fill='#F2C879' stroke='#D98E2B' stroke-width='3.4'/>`
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4
    s += `<line x1='${r1(sx + Math.cos(a) * 24)}' y1='${r1(sy + Math.sin(a) * 24)}' x2='${r1(sx + Math.cos(a) * 33)}' y2='${r1(sy + Math.sin(a) * 33)}' stroke='#D98E2B' stroke-width='4' stroke-linecap='round'/>` }
  const [cx2, cy2] = cell(4, 1)
  s += `<path d='M${cx2 - 34} ${cy2 + 14} a17 17 0 0 1 4 -33 a20 20 0 0 1 38 -5 a15 15 0 0 1 22 18 a13 13 0 0 1 -6 20 Z' fill='#FFFFFF' stroke='#94A3B8' stroke-width='3.6'/>`
  const [rx2, ry2] = cell(2, 2)
  s += `<path d='M${rx2 - 32} ${ry2 - 6} a16 16 0 0 1 4 -31 a19 19 0 0 1 36 -5 a14 14 0 0 1 20 17 a12 12 0 0 1 -5 19 Z' fill='#DCE8EC' stroke='#7A9AB0' stroke-width='3.6'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='${rx2 - 24 + i * 17}' y1='${ry2 + 8}' x2='${rx2 - 30 + i * 17}' y2='${ry2 + 26}' stroke='#5E97B0' stroke-width='4' stroke-linecap='round'/>`
  const [mx, my] = cell(0, 3)
  s += `<path d='M${mx + 20} ${my - 24} A27 27 0 1 0 ${mx + 20} ${my + 24} A21 21 0 1 1 ${mx + 20} ${my - 24} Z' fill='#F2D492' stroke='#C9A227' stroke-width='3.4'/>`
  s += star5(mx + 34, my - 16, 10, '#C9A227', 0.95)
  const [lx, ly] = cell(5, 3)
  s += leaf(lx - 6, ly + 24, 52, 17, -78, '#7A9A6B', '#42513A')
  const [hx, hy] = cell(3, 4)
  s += `<path d='M${hx} ${hy + 22} C ${hx - 34} ${hy - 2}, ${hx - 22} ${hy - 30}, ${hx} ${hy - 12} C ${hx + 22} ${hy - 30}, ${hx + 34} ${hy - 2}, ${hx} ${hy + 22} Z' fill='#F2A7B8' stroke='#D9536B' stroke-width='3.6'/>`
  s += speck(230, 0, 0, 800, 400, ink, 0.13, 1.7, 229)
  return uri(800, 400, s)
}

/** 课表空格涂鸦：午睡/图书馆/社团/自习小图（与格子对位，透明层） */
export function scheduleDoodlesArt(ink: string, accent: string): string {
  let s = ''
  // 格：列宽168，行高128；元素区 840x640
  const at = (c: number, r: number) => [c * 168 + 84, r * 128 + 64] as const
  // 午睡（周三第2行 c2 r1）：月亮枕头
  const [ax, ay] = at(2, 1)
  s += `<path d='M${ax + 26} ${ay - 30} A34 34 0 1 0 ${ax + 26} ${ay + 30} A27 27 0 1 1 ${ax + 26} ${ay - 30} Z' fill='#F2D492' stroke='#C9A227' stroke-width='4'/>`
  s += star5(ax + 44, ay - 26, 13, accent, 0.95) + star5(ax - 46, ay + 30, 10, accent, 0.8, -60)
  // 图书馆（周一第4行 c0 r3）：书堆
  const [bx, by] = at(0, 3)
  const cols = ['#B4552E', '#3C5A78', '#C9A227']
  cols.forEach((c, i) => { s += `<rect x='${bx - 52 + i * 7}' y='${by + 26 - i * 27}' width='${104 - i * 13}' height='25' rx='4' fill='${c}'/><rect x='${bx - 42 + i * 7}' y='${by + 33 - i * 27}' width='${64 - i * 10}' height='6' fill='#FFFFFF' opacity='0.6'/>` })
  // 社团（周五第1行 c4 r0）：吉他
  const [gx, gy] = at(4, 0)
  s += `<g transform='rotate(32 ${gx} ${gy})'><ellipse cx='${gx}' cy='${gy + 22}' rx='34' ry='30' fill='#D98E4A' stroke='#8A5A2B' stroke-width='4'/><ellipse cx='${gx}' cy='${gy - 2}' rx='25' ry='23' fill='#D98E4A' stroke='#8A5A2B' stroke-width='4'/><circle cx='${gx}' cy='${gy + 8}' r='12' fill='#4A3220'/><rect x='${gx - 7}' y='${gy - 74}' width='14' height='58' fill='#8A5A2B'/><rect x='${gx - 11}' y='${gy - 92}' width='22' height='22' rx='5' fill='#6B4A2E'/></g>`
  // 自习（周四第4行 c3 r3）：台灯
  const [lx, ly] = at(3, 3)
  s += `<path d='M${lx - 36} ${ly - 6} L${lx} ${ly - 52} L${lx + 36} ${ly - 6} Z' fill='#F2C879' stroke='#C98A2B' stroke-width='4'/>`
  s += `<path d='M${lx} ${ly - 6} L${lx - 14} ${ly + 40} M${lx - 42} ${ly + 44} H${lx + 16}' stroke='${ink}' stroke-width='7' stroke-linecap='round'/>`
  s += `<path d='M${lx - 26} ${ly + 4} L${lx - 40} ${ly + 34} M${lx} ${ly + 8} V${ly + 38} M${lx + 26} ${ly + 4} L${lx + 40} ${ly + 34}' stroke='#F2C879' stroke-width='5' stroke-linecap='round' opacity='0.85'/>`
  // 晨跑（周二第4行 c1 r3）：鞋印轨迹
  const [rx, ry] = at(1, 3)
  for (let i = 0; i < 4; i++) s += `<ellipse cx='${rx - 48 + i * 32}' cy='${ry + (i % 2 ? 18 : -14)}' rx='11' ry='19' fill='${accent}' opacity='${r1(0.45 + i * 0.15)}' transform='rotate(24 ${rx - 48 + i * 32} ${ry + (i % 2 ? 18 : -14)})'/>`
  s += speck(270, 0, 0, 840, 640, ink, 0.12, 1.7, 233)
  return uri(840, 640, s)
}

/** 记号笔火柴人：站稳的、摔倒的、橡皮与记号笔 */
export function markerStickArt(ink: string, accent: string): string {
  let s = ''
  // 地面涂抹线
  for (let i = 0; i < 4; i++) s += `<path d='M16 ${368 + i * 11} Q 180 ${356 + i * 11} 340 ${368 + i * 11} T 510 ${362 + i * 11}' stroke='${ink}' stroke-width='7' fill='none' opacity='${r1(0.75 - i * 0.16)}' stroke-linecap='round'/>`
  // 站稳的火柴人：双臂平衡，头顶小旗
  s += `<circle cx='196' cy='96' r='40' fill='none' stroke='${ink}' stroke-width='10'/>`
  s += `<circle cx='182' cy='88' r='5.5' fill='${ink}'/><circle cx='210' cy='88' r='5.5' fill='${ink}'/><path d='M180 110 Q196 124 212 110' stroke='${ink}' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M196 136 V248 M196 168 L112 128 M196 168 L284 118 M196 248 L138 360 M196 248 L262 360' stroke='${ink}' stroke-width='13' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<line x1='196' y1='56' x2='196' y2='14' stroke='${ink}' stroke-width='6'/><path d='M196 14 L244 26 L196 40 Z' fill='${accent}'/>`
  // 平衡虚线与汗
  s += `<path d='M84 108 Q196 66 312 96' stroke='${accent}' stroke-width='5' fill='none' stroke-dasharray='10 10' stroke-linecap='round'/>`
  for (const [dx, dy] of [[140, 66], [256, 58], [282, 92]] as const) s += `<path d='M${dx} ${dy} q7 14 0 22 q-7 -8 0 -22' fill='#7FB3C8'/>`
  // 摔倒的火柴人（涂坏的那一格）
  s += `<g transform='translate(-52 6) rotate(64 410 300)'><circle cx='410' cy='196' r='34' fill='none' stroke='${ink}' stroke-width='9' opacity='0.8'/>`
  s += `<path d='M396 190 L410 202 M410 190 L396 202 M424 190 L438 202 M438 190 L424 202' stroke='${ink}' stroke-width='5' stroke-linecap='round'/>`
  s += `<path d='M410 230 V326 M410 256 L344 292 M410 256 L476 224 M410 326 L362 402 M410 326 L462 396' stroke='${ink}' stroke-width='12' fill='none' stroke-linecap='round' opacity='0.8'/></g>`
  s += star5(330, 238, 17, accent, 0.95) + star5(478, 196, 13, accent, 0.85, -55) + star5(452, 140, 10, accent, 0.7, -110)
  // 记号笔与橡皮
  s += `<g transform='rotate(-18 110 330)'><rect x='24' y='312' width='150' height='36' rx='13' fill='${ink}'/><rect x='24' y='312' width='44' height='36' fill='${accent}'/><path d='M174 317 L216 330 L174 343 Z' fill='${accent}'/></g>`
  s += `<g transform='rotate(9 420 392)'><rect x='368' y='374' width='104' height='38' rx='9' fill='#F2A7B8' stroke='${ink}' stroke-width='4.5'/><rect x='368' y='374' width='40' height='38' fill='#3C5A78'/></g>`
  s += speck(250, 0, 0, 520, 420, ink, 0.14, 1.9, 239)
  return uri(520, 420, s)
}

// ── art ────────────────────────────────────────────────────────────────────

/** 展墙两幅画的画心：左静物（花瓶果盘）、中山海（与展签对位，1920x700 透明层） */
export function galleryPaintingsArt(art1: string, art2: string, ink: string): string {
  let s = ''
  // 作品一画心 186,328 228x308：静物
  s += `<clipPath id='gw1'><rect x='186' y='328' width='228' height='308'/></clipPath><g clip-path='url(#gw1)'>`
  s += `<rect x='186' y='328' width='228' height='308' fill='#EFE3CE'/>`
  s += hatch(186, 328, 228, 308, 17, art1, 0.16, 4)
  s += `<rect x='186' y='520' width='228' height='116' fill='#8A6F52'/>`
  s += `<path d='M186 520 H414' stroke='#5E4630' stroke-width='6'/>`
  // 花瓶与枝
  s += `<path d='M282 520 L292 440 Q282 414 300 396 Q318 414 308 440 L318 520 Z' fill='${art1}'/>`
  s += `<path d='M300 400 Q268 352 232 336 M300 400 Q302 344 330 318 M300 400 Q340 362 376 352' stroke='#42513A' stroke-width='6' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 9; i++) s += leaf(238 + i * 16, 344 - Math.sin(i * 0.9) * 26, 40, 11, -140 + i * 30, '#5C7263', '#33402F', 0.95)
  for (const [fx, fy] of [[232, 332], [332, 312], [380, 348]] as const) {
    for (let p = 0; p < 6; p++) { const a = (p * Math.PI) / 3
      s += `<circle cx='${r1(fx + Math.cos(a) * 15)}' cy='${r1(fy + Math.sin(a) * 15)}' r='11' fill='#C96F4A' opacity='0.95'/>` }
    s += `<circle cx='${fx}' cy='${fy}' r='8' fill='#8A5A2B'/>`
  }
  // 果盘与杯
  s += `<ellipse cx='352' cy='548' rx='52' ry='13' fill='#3C5A78'/><path d='M312 548 Q352 576 392 548' fill='#3C5A78'/>`
  for (const [fx, fy, c] of [[326, 532, '#D98E2B'], [352, 522, '#B4442F'], [376, 534, '#7A9A4B']] as const)
    s += `<circle cx='${fx}' cy='${fy}' r='17' fill='${c}'/><path d='M${fx} ${fy - 17} q4 -10 12 -12' stroke='#42513A' stroke-width='4' fill='none'/>`
  s += `<path d='M222 520 L228 478 H262 L268 520 Z' fill='#FBF7EC' stroke='${ink}' stroke-width='3.5'/><path d='M268 488 Q288 496 268 510' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += `</g>`
  // 作品二画心 698,332 524x300：山海之间
  s += `<clipPath id='gw2'><rect x='698' y='332' width='524' height='300'/></clipPath><g clip-path='url(#gw2)'>`
  s += `<rect x='698' y='332' width='524' height='300' fill='#E8E2D2'/>`
  s += `<circle cx='1110' cy='410' r='42' fill='#D98E4A'/>`
  s += `<path d='M698 520 L830 408 L940 500 L1040 424 L1222 540 V632 H698 Z' fill='${art2}' opacity='0.82'/>`
  s += `<path d='M698 566 L860 462 L990 552 L1100 486 L1222 566 V632 H698 Z' fill='#2E4036' opacity='0.88'/>`
  const rnd = seeded(241)
  for (let i = 0; i < 46; i++) { const mx = 720 + rnd() * 480, my = 440 + rnd() * 130
    s += `<path d='M${r1(mx)} ${r1(my)} l${r1(14 + rnd() * 26)} ${r1(16 + rnd() * 22)}' stroke='#FFFFFF' stroke-width='2.6' opacity='0.3' stroke-linecap='round'/>` }
  // 海面波纹带
  s += `<rect x='698' y='566' width='524' height='66' fill='#7FB3C8' opacity='0.85'/>`
  for (let i = 0; i < 26; i++) { const wx = 716 + rnd() * 470, wy = 580 + rnd() * 42
    s += `<path d='M${r1(wx)} ${r1(wy)} q16 -8 32 0 q16 8 32 0' stroke='#FFFFFF' stroke-width='3.2' fill='none' opacity='${r1(0.4 + rnd() * 0.45)}' stroke-linecap='round'/>` }
  // 渔船剪影
  s += `<path d='M880 592 H946 L928 608 H898 Z' fill='#22303C'/><line x1='913' y1='592' x2='913' y2='548' stroke='#22303C' stroke-width='4.5'/><path d='M917 550 L944 590 L917 590 Z' fill='#FBF3DF'/>`
  s += speck(160, 698, 332, 524, 300, '#FFFFFF', 0.3, 1.9, 251)
  s += `</g>`
  return uri(1920, 700, s)
}

/** 星夜致敬：漩涡笔触、星月、柏树、村庄教堂（1000x760） */
export function starryNightArt(primary: string, accent: string): string {
  let s = ''
  const rnd = seeded(257)
  // 夜空底纹：横向笔触带
  for (let y = 16; y < 620; y += 26) {
    s += `<path d='M-10 ${y} Q 260 ${y - 18} 520 ${y} T 1010 ${y - 8}' stroke='${accent}' stroke-width='15' fill='none' opacity='${r1(0.1 + rnd() * 0.14)}' stroke-linecap='round'/>`
  }
  // 大漩涡：同心笔触弧（中心 430,290）
  const swirlCols = [accent, '#7FB3E8', primary, '#BFD9F2']
  for (let ring = 0; ring < 9; ring++) {
    const rad = 36 + ring * 27
    for (let k = 0; k < 5; k++) {
      const a0 = rnd() * 6.28 + ring * 0.55
      s += brushArc(430, 290, rad + (rnd() - 0.5) * 12, a0, a0 + 1.5 + rnd() * 1.6, swirlCols[(ring + k) % 4], 13 - ring * 0.7, r1(0.5 + rnd() * 0.45))
    }
  }
  s += `<circle cx='430' cy='290' r='17' fill='${primary}'/>`
  // 小漩涡（右下）
  for (let ring = 0; ring < 5; ring++) for (let k = 0; k < 4; k++) {
    const a0 = rnd() * 6.28 - ring * 0.7
    s += brushArc(790, 470, 22 + ring * 19, a0, a0 + 1.8 + rnd(), swirlCols[(ring + k + 1) % 4], 10, r1(0.45 + rnd() * 0.4))
  }
  // 星星：光晕圈 + 星体
  const starAt = (x: number, y: number, r: number) => {
    let g = ''
    for (let i = 3; i >= 1; i--) g += `<circle cx='${x}' cy='${y}' r='${r + i * 13}' fill='none' stroke='${primary}' stroke-width='4' opacity='${r1(0.14 + (3 - i) * 0.13)}'/>`
    g += `<circle cx='${x}' cy='${y}' r='${r}' fill='${primary}'/>`
    g += star5(x, y, r * 1.7, primary, 0.9)
    return g
  }
  s += starAt(150, 150, 15) + starAt(660, 120, 12) + starAt(120, 420, 11) + starAt(920, 330, 13) + starAt(560, 540, 9)
  s += speck(150, 20, 20, 960, 560, '#FFFFFF', 0.75, 2, 263)
  // 月亮：新月 + 光晕
  for (let i = 3; i >= 1; i--) s += `<circle cx='872' cy='128' r='${52 + i * 22}' fill='none' stroke='${primary}' stroke-width='5' opacity='${r1(0.12 + (3 - i) * 0.12)}'/>`
  s += `<path d='M902 74 A62 62 0 1 0 902 182 A50 50 0 1 1 902 74 Z' fill='${primary}'/>`
  // 远山与村庄
  s += `<path d='M0 612 L180 556 L360 600 L560 548 L760 598 L920 560 L1000 592 V760 H0 Z' fill='#16294F'/>`
  s += `<path d='M0 648 L240 606 L520 644 L800 608 L1000 640 V760 H0 Z' fill='#0E1E3C'/>`
  const house = (x: number, y: number, w: number, h: number) => {
    let g = `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#1D3560'/><path d='M${x - 5} ${y} L${x + w / 2} ${y - h * 0.55} L${x + w + 5} ${y} Z' fill='#12264A'/>`
    const r = seeded(x * 3 + y)
    for (let wy = y + 9; wy < y + h - 8; wy += 17) for (let wx = x + 8; wx < x + w - 8; wx += 16)
      if (r() > 0.42) g += `<rect x='${wx}' y='${wy}' width='8' height='10' fill='${primary}' opacity='${r1(0.65 + r() * 0.35)}'/>`
    return g
  }
  s += house(300, 640, 74, 62) + house(392, 656, 58, 48) + house(470, 632, 84, 72) + house(576, 652, 62, 52) + house(660, 640, 78, 64) + house(758, 660, 56, 44)
  // 教堂尖塔
  s += `<rect x='828' y='622' width='66' height='82' fill='#1D3560'/><path d='M822 622 L861 536 L900 622 Z' fill='#12264A'/><line x1='861' y1='536' x2='861' y2='512' stroke='${primary}' stroke-width='5'/><rect x='850' y='648' width='22' height='34' rx='11' fill='${primary}' opacity='0.92'/>`
  // 柏树前景（左）：火焰形 + 卷曲笔触
  s += `<path d='M128 760 C 92 640, 108 520, 138 430 C 152 386, 146 330, 168 268 C 176 330, 206 386, 216 452 C 232 560, 224 668, 206 760 Z' fill='#0B2A22'/>`
  for (let i = 0; i < 30; i++) { const ty = 300 + rnd() * 430, tx = 128 + rnd() * 84
    s += `<path d='M${r1(tx)} ${r1(ty)} q${r1(14 + rnd() * 22)} ${r1(-16 - rnd() * 20)} ${r1(6 + rnd() * 18)} ${r1(-38 - rnd() * 26)}' stroke='${i % 3 ? '#1E5A44' : accent}' stroke-width='6' fill='none' opacity='0.65' stroke-linecap='round'/>` }
  s += `<path d='M150 760 C 138 640, 150 520, 168 440' stroke='#2E7A5C' stroke-width='7' fill='none' opacity='0.6'/>`
  return uri(1000, 760, s)
}

/** 马蒂斯剪纸：舞者、叶片、星形、剪刀与纸屑（880x640） */
export function matisseCutoutArt(coral: string, teal: string, ink: string): string {
  let s = ''
  const rnd = seeded(269)
  // 纸面阴影层（剪纸微微翘起）
  const shadow = (d: string) => `<path d='${d}' fill='${ink}' opacity='0.14' transform='translate(9 12)'/>`
  // 大叶形背景（teal）
  const bigLeaf = 'M120 560 C 60 380, 130 180, 300 96 C 330 280, 280 470, 120 560 Z'
  s += shadow(bigLeaf) + `<path d='${bigLeaf}' fill='${teal}'/>`
  s += `<path d='M140 540 C 200 400, 250 250, 296 116' stroke='#FFFFFF' stroke-width='5' fill='none' opacity='0.35'/>`
  // 舞者剪影（coral）：躯干曲线 + 扬起的手臂 + 裙摆
  const dancer = 'M470 120 C 500 96, 540 108, 544 142 C 546 168, 528 184, 512 196 C 560 226, 640 224, 706 182 C 722 172, 740 186, 732 206 C 700 282, 620 318, 556 312 C 596 380, 640 470, 716 540 C 736 558, 722 588, 694 584 C 600 566, 516 486, 478 396 C 452 470, 420 548, 348 596 C 322 612, 296 588, 314 562 C 376 478, 414 384, 420 300 C 368 306, 300 282, 258 226 C 244 206, 262 184, 284 194 C 340 224, 404 228, 452 206 C 436 178, 440 138, 470 120 Z'
  s += shadow(dancer) + `<path d='${dancer}' fill='${coral}'/>`
  // 叶片簇（右上与左下，大小交错）
  for (let i = 0; i < 7; i++) s += leaf(700 + rnd() * 130, 90 + rnd() * 150, 92 + rnd() * 60, 30, -150 + rnd() * 120, i % 2 ? teal : '#2E7A6B', '#FFFFFF', 0.95)
  for (let i = 0; i < 5; i++) s += leaf(70 + rnd() * 120, 470 + rnd() * 130, 76 + rnd() * 48, 26, -120 + rnd() * 110, i % 2 ? coral : '#E8873A', '#FFFFFF', 0.92)
  // 星形与圆点
  s += star5(806, 420, 44, '#F2C14E', 0.98) + star5(140, 130, 32, coral, 0.95, -64) + star5(646, 96, 24, ink, 0.9, -110)
  for (let i = 0; i < 12; i++) s += `<circle cx='${r1(50 + rnd() * 780)}' cy='${r1(40 + rnd() * 560)}' r='${r1(7 + rnd() * 15)}' fill='${[coral, teal, ink, '#F2C14E'][i % 4]}' opacity='0.9'/>`
  // 波浪带（底部）
  s += `<path d='M0 612 Q 110 566 220 612 T 440 612 T 660 612 T 880 612 V640 H0 Z' fill='${ink}' opacity='0.92'/>`
  s += `<path d='M0 588 Q 110 546 220 588 T 440 588 T 660 588 T 880 588' stroke='${coral}' stroke-width='10' fill='none'/>`
  // 剪刀（右下）+ 纸屑
  s += `<g transform='rotate(-24 760 540)'><path d='M760 540 L668 442 L690 430 L772 522 Z' fill='#C7D0D8' stroke='${ink}' stroke-width='3.5'/><path d='M760 540 L700 636 L678 622 L748 528 Z' fill='#AEB9C4' stroke='${ink}' stroke-width='3.5'/><circle cx='760' cy='540' r='10' fill='${ink}'/><circle cx='790' cy='586' r='24' fill='none' stroke='${coral}' stroke-width='11'/><circle cx='806' cy='520' r='24' fill='none' stroke='${coral}' stroke-width='11'/></g>`
  for (let i = 0; i < 16; i++) { const px = rnd() * 880, py = rnd() * 620, pr = rnd() * 180
    s += `<path d='M${r1(px)} ${r1(py)} l${r1(16 + rnd() * 26)} ${r1((rnd() - 0.5) * 22)} l${r1((rnd() - 0.5) * 20)} ${r1(14 + rnd() * 20)} Z' fill='${[coral, teal, '#F2C14E'][i % 3]}' opacity='0.75' transform='rotate(${r1(pr)} ${r1(px)} ${r1(py)})'/>` }
  // 撕纸边小条（左）
  s += `<path d='M26 200 L58 208 L44 260 L62 316 L40 380 L56 440 L28 448 Z' fill='${coral}' opacity='0.9'/>`
  return uri(880, 640, s)
}

/** 浮世绘浪：爪形浪花、内纹、富士、渔船、飞沫（880x560） */
export function ukiyoeWaveArt(primary: string, accent: string): string {
  let s = ''
  // 天空晕染带（bokashi 渐层改多层平涂）
  const sky = ['#B9CFE4', '#C9DCEC', '#D9E7F2', '#EAF2FB']
  sky.forEach((c, i) => { s += `<rect x='0' y='${i * 44}' width='880' height='46' fill='${c}'/>` })
  s += speck(120, 0, 0, 880, 240, '#FFFFFF', 0.5, 2, 271)
  // 富士（右后）雪顶
  s += `<path d='M520 330 L668 168 L816 330 Z' fill='#5E7FA6'/>`
  s += `<path d='M616 226 L668 168 L720 226 L694 212 L668 232 L642 210 Z' fill='#FFFFFF'/>`
  s += hatch(560, 250, 220, 80, 18, '#3C5A78', 0.35, 3)
  // 后浪（右）
  s += `<path d='M470 560 C 500 420, 600 350, 720 356 C 810 360, 862 430, 880 500 V560 Z' fill='#2E5A86'/>`
  for (let i = 0; i < 8; i++) s += brushArc(700, 470, 60 + i * 17, Math.PI * 1.05, Math.PI * 1.75, '#BFD9F2', 5, 0.5)
  s += foam(760, 368, 90, 34, accent, 277, 13)
  // 主浪：大卷浪体
  s += `<path d='M-20 560 C 30 380, 90 240, 220 160 C 340 86, 500 92, 580 190 C 640 264, 622 356, 548 398 C 640 380, 720 440, 760 560 Z' fill='${primary}'/>`
  s += `<path d='M40 560 C 84 420, 140 300, 248 232 C 340 176, 452 182, 516 252 C 566 306, 556 372, 500 404 C 580 396, 656 456, 700 560 Z' fill='#1D5A8A' opacity='0.85'/>`
  // 浪体内纹：同心弧线
  for (let i = 0; i < 11; i++) s += brushArc(360, 330, 66 + i * 21, Math.PI * 0.95, Math.PI * 1.92, i % 2 ? '#7FB3D8' : '#BFD9F2', 5.5, r1(0.4 + (i % 4) * 0.14))
  for (let i = 0; i < 7; i++) s += brushArc(360, 330, 88 + i * 24, Math.PI * 1.6, Math.PI * 2.05, '#FFFFFF', 4, 0.45)
  // 爪形浪花：沿浪脊一串钩爪
  const rnd = seeded(281)
  const claw = (x: number, y: number, len: number, ang: number) => {
    const a = (ang * Math.PI) / 180, tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len
    const mx = x + Math.cos(a - 0.7) * len * 0.62, my = y + Math.sin(a - 0.7) * len * 0.62
    return `<path d='M${r1(x)} ${r1(y)} Q${r1(mx)} ${r1(my)} ${r1(tx)} ${r1(ty)} Q${r1(x + Math.cos(a + 0.35) * len * 0.55)} ${r1(y + Math.sin(a + 0.35) * len * 0.55)} ${r1(x + Math.cos(a + 0.9) * len * 0.34)} ${r1(y + Math.sin(a + 0.9) * len * 0.34)} Z' fill='${accent}'/>`
  }
  const ridge: Array<[number, number, number, number]> = [[150, 238, 74, -96], [216, 176, 88, -84], [298, 132, 96, -70], [392, 116, 92, -52], [478, 134, 84, -34], [546, 178, 76, -14], [588, 240, 64, 8], [596, 312, 52, 30]]
  for (const [x, y, len, ang] of ridge) s += claw(x, y, len, ang)
  s += foam(330, 128, 210, 60, accent, 283, 15) + foam(560, 210, 110, 36, accent, 293, 12) + foam(150, 300, 90, 30, accent, 307, 11)
  // 飞沫点
  for (let i = 0; i < 110; i++) { const fx = 60 + rnd() * 720, fy = 40 + rnd() * 300
    s += `<circle cx='${r1(fx)}' cy='${r1(fy)}' r='${r1(2 + rnd() * 6)}' fill='${accent}' opacity='${r1(0.4 + rnd() * 0.6)}'/>` }
  // 渔船（浪谷两艘，船员剪影）
  const boat = (x: number, y: number, sc: number, rot: number) => {
    let g = `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${sc})'>`
    g += `<path d='M-96 0 Q0 30 96 0 L72 30 H-72 Z' fill='#6B4A2E'/><path d='M-96 0 Q0 30 96 0' fill='none' stroke='#4A3220' stroke-width='6'/>`
    for (let i = 0; i < 5; i++) { const px = -58 + i * 29
      g += `<circle cx='${px}' cy='-16' r='10' fill='#22303C'/><path d='M${px - 11} 2 Q${px} -12 ${px + 11} 2 Z' fill='#22303C'/>` }
    g += `<line x1='60' y1='-6' x2='96' y2='-44' stroke='#4A3220' stroke-width='6' stroke-linecap='round'/></g>`
    return g
  }
  s += boat(560, 486, 1, -7) + boat(770, 522, 0.78, 5)
  // 前景水纹
  for (let i = 0; i < 16; i++) { const wx = rnd() * 820, wy = 486 + rnd() * 64
    s += `<path d='M${r1(wx)} ${r1(wy)} q20 -10 40 0 q20 10 40 0' stroke='#BFD9F2' stroke-width='4.4' fill='none' opacity='${r1(0.4 + rnd() * 0.45)}' stroke-linecap='round'/>` }
  // 题签框（右上竖条，留白给字？画框线与朱印）
  s += `<rect x='788' y='26' width='62' height='196' fill='#FBF3DF' stroke='${primary}' stroke-width='4'/>`
  s += `<rect x='800' y='172' width='38' height='38' fill='#B4442F'/>`
  s += `<path d='M808 182 H830 M819 176 V204 M808 196 H830' stroke='#FBF3DF' stroke-width='3.4'/>`
  return uri(880, 560, s)
}

/** 欧普幻视：扭曲同心环 + 红扇区 + 摩尔纹（1080x1080） */
export function opArtTunnelArt(ink: string, accent: string, bg: string): string {
  let s = ''
  const cx = 540, cy = 540
  // 扭曲环：半径随角度调制，越外越扭
  for (let ring = 26; ring >= 1; ring--) {
    const base = ring * 21
    const amp = Math.min(46, ring * 2.1)
    let d = ''
    for (let k = 0; k <= 72; k++) {
      const a = (k * Math.PI) / 36
      const rad = base + Math.sin(a * 3 + ring * 0.42) * amp * 0.42 + Math.cos(a * 5 - ring * 0.3) * amp * 0.2
      d += `${k ? 'L' : 'M'}${r1(cx + Math.cos(a) * rad)} ${r1(cy + Math.sin(a) * rad)} `
    }
    s += `<path d='${d}Z' fill='${ring % 2 ? ink : bg}'/>`
  }
  // 红扇区楔子（错视焦点）
  s += `<path d='M${cx} ${cy} L${cx + 470} ${cy - 190} A505 505 0 0 1 ${cx + 500} ${cy + 90} Z' fill='${accent}' opacity='0.92'/>`
  for (let ring = 24; ring >= 2; ring -= 2) {
    const base = ring * 21
    s += brushArc(cx, cy, base, -0.4, 0.19, bg, 9, 0.85)
  }
  s += `<circle cx='${cx}' cy='${cy}' r='30' fill='${accent}'/><circle cx='${cx}' cy='${cy}' r='13' fill='${bg}'/>`
  // 摩尔细线（左缘渐入）
  for (let i = 0; i < 30; i++) s += `<line x1='${i * 13}' y1='0' x2='${i * 13 + 190}' y2='1080' stroke='${ink}' stroke-width='2.4' opacity='${r1(0.16 - i * 0.004)}'/>`
  return uri(1080, 1080, s)
}

/** 液态铬浇铸：坩埚倾倒、铬流、熔池、反射条纹（984x470） */
export function chromePourArt(metal: string, steel: string, accent: string): string {
  let s = ''
  // 背景反射条纹（铬面映出的环境）
  for (let i = 0; i < 9; i++) s += `<rect x='${i * 118}' y='0' width='${i % 2 ? 34 : 58}' height='470' fill='${i % 3 ? steel : accent}' opacity='${r1(0.07 + (i % 3) * 0.035)}'/>`
  s += speck(130, 0, 0, 984, 470, '#FFFFFF', 0.4, 1.9, 311)
  // 台面
  s += `<rect x='0' y='392' width='984' height='78' fill='#0D1118'/>`
  s += `<line x1='0' y1='392' x2='984' y2='392' stroke='${metal}' stroke-width='3' opacity='0.55'/>`
  // 熔池：不规则铬液面 + 反射带 + 涟漪
  s += `<path d='M238 392 C 300 348, 470 340, 610 356 C 730 370, 800 382, 836 392 C 800 424, 640 440, 500 438 C 360 436, 272 416, 238 392 Z' fill='${metal}'/>`
  s += `<path d='M300 388 C 420 366, 620 366, 760 386' stroke='#FFFFFF' stroke-width='13' fill='none' opacity='0.75' stroke-linecap='round'/>`
  s += `<path d='M340 404 C 470 390, 640 392, 730 402' stroke='${steel}' stroke-width='9' fill='none' opacity='0.7' stroke-linecap='round'/>`
  s += `<path d='M430 378 C 520 368, 610 370, 680 380' stroke='${accent}' stroke-width='7' fill='none' opacity='0.65' stroke-linecap='round'/>`
  for (let i = 0; i < 5; i++) s += `<ellipse cx='540' cy='392' rx='${70 + i * 52}' ry='${10 + i * 6}' fill='none' stroke='#FFFFFF' stroke-width='3' opacity='${r1(0.5 - i * 0.09)}'/>`
  // 铬流：自坩埚口垂落，带高光与拉丝
  s += `<path d='M470 128 C 500 210, 516 300, 528 378 L566 378 C 556 292, 540 206, 522 122 Z' fill='${metal}'/>`
  s += `<path d='M492 140 C 516 224, 530 306, 538 372' stroke='#FFFFFF' stroke-width='11' fill='none' opacity='0.85' stroke-linecap='round'/>`
  s += `<path d='M520 136 C 540 220, 552 300, 558 370' stroke='${steel}' stroke-width='7' fill='none' opacity='0.8'/>`
  s += `<path d='M506 150 C 528 232, 540 310, 546 374' stroke='${accent}' stroke-width='4.5' fill='none' opacity='0.6'/>`
  // 飞溅铬珠
  const rnd = seeded(313)
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = 40 + rnd() * 150
    const px = 545 + Math.cos(a) * d, py = 386 + Math.sin(a) * d * 0.24 - rnd() * 60
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(3 + rnd() * 9)}' fill='${metal}'/><circle cx='${r1(px - 2)}' cy='${r1(py - 2)}' r='${r1(1.4 + rnd() * 3)}' fill='#FFFFFF' opacity='0.9'/>` }
  // 坩埚（倾斜）+ 夹具臂
  s += `<g transform='rotate(26 392 110)'><path d='M292 34 H492 L462 168 Q392 196 322 168 Z' fill='#232B36' stroke='${steel}' stroke-width='5'/>`
  s += `<ellipse cx='392' cy='36' rx='100' ry='21' fill='${metal}'/><ellipse cx='392' cy='34' rx='76' ry='14' fill='#FFFFFF' opacity='0.8'/>`
  s += hatch(310, 60, 164, 104, 15, '#FFFFFF', 0.13, 4)
  s += `<path d='M322 92 Q392 116 462 92' stroke='${accent}' stroke-width='6' fill='none' opacity='0.7'/></g>`
  s += `<path d='M238 44 L330 96 M238 44 L206 150' stroke='${steel}' stroke-width='17' stroke-linecap='round'/>`
  s += `<circle cx='238' cy='44' r='21' fill='#232B36' stroke='${steel}' stroke-width='5'/><circle cx='238' cy='44' r='7' fill='${metal}'/>`
  s += `<rect x='176' y='150' width='60' height='242' fill='#161C26'/><rect x='146' y='382' width='120' height='18' fill='#161C26'/>`
  // 右侧铬球静物（映出条纹）
  s += `<circle cx='884' cy='318' r='66' fill='${metal}'/>`
  s += `<path d='M830 272 Q884 248 938 272 L938 300 Q884 276 830 300 Z' fill='${steel}' opacity='0.75'/>`
  s += `<path d='M824 330 Q884 308 944 330 L942 356 Q884 336 826 356 Z' fill='${accent}' opacity='0.55'/>`
  s += `<ellipse cx='858' cy='282' rx='22' ry='13' fill='#FFFFFF' opacity='0.92' transform='rotate(-24 858 282)'/>`
  s += `<ellipse cx='884' cy='394' rx='76' ry='12' fill='#000000' opacity='0.5'/>`
  // 小铬滴列
  for (let i = 0; i < 4; i++) { const dx = 120 + i * 44, dy = 356 - i * 8
    s += `<path d='M${dx} ${dy - 26} Q${dx + 17} ${dy + 4} ${dx} ${dy + 18} Q${dx - 17} ${dy + 4} ${dx} ${dy - 26} Z' fill='${metal}'/><circle cx='${dx - 5}' cy='${dy - 2}' r='4' fill='#FFFFFF' opacity='0.9'/>` }
  return uri(984, 470, s)
}

/** 波普漫画罐：汽水罐、爆炸框、半调点、星芒（720x500） */
export function popCanArt(pop: string, ink: string): string {
  let s = ''
  // 爆炸框
  let burst = ''
  for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14, rad = i % 2 ? 196 : 248
    burst += `${i ? 'L' : 'M'}${r1(330 + Math.cos(a) * rad)} ${r1(252 + Math.sin(a) * rad * 0.92)} ` }
  s += `<path d='${burst}Z' fill='#FFFFFF' stroke='${ink}' stroke-width='7' stroke-linejoin='round'/>`
  s += halftone(150, 70, 13, 13, 30, 9, 2.5, pop, 0.5)
  // 汽水罐
  s += `<g transform='rotate(-7 330 252)'><rect x='238' y='92' width='184' height='322' rx='26' fill='${pop}' stroke='${ink}' stroke-width='7'/>`
  s += `<ellipse cx='330' cy='96' rx='92' ry='24' fill='#D8DDE3' stroke='${ink}' stroke-width='6'/><ellipse cx='330' cy='94' rx='40' ry='11' fill='none' stroke='${ink}' stroke-width='4'/><circle cx='330' cy='94' r='8' fill='${ink}'/>`
  s += `<path d='M238 196 Q330 162 422 196 L422 262 Q330 228 238 262 Z' fill='#FFFFFF'/>`
  s += `<path d='M238 300 Q330 268 422 300 L422 352 Q330 320 238 352 Z' fill='${ink}' opacity='0.88'/>`
  s += halftone(262, 282, 8, 4, 24, 6, 2, '#FFFFFF', 0.75)
  s += `<path d='M268 120 V388' stroke='#FFFFFF' stroke-width='17' opacity='0.5' stroke-linecap='round'/>`
  s += `<circle cx='330' cy='228' r='34' fill='${pop}' stroke='${ink}' stroke-width='5'/>`
  s += star5(330, 228, 24, '#FFFFFF', 0.98)
  s += `</g>`
  // 吸管与气泡
  s += `<path d='M372 84 L452 8' stroke='${ink}' stroke-width='21' stroke-linecap='round'/><path d='M372 84 L452 8' stroke='#FFFFFF' stroke-width='8' stroke-linecap='round'/>`
  const rnd = seeded(317)
  for (let i = 0; i < 22; i++) { const bx = 420 + rnd() * 190, by = 30 + rnd() * 300
    s += `<circle cx='${r1(bx)}' cy='${r1(by)}' r='${r1(5 + rnd() * 15)}' fill='#FFFFFF' opacity='0.85' stroke='${ink}' stroke-width='3.4'/><circle cx='${r1(bx - 4)}' cy='${r1(by - 4)}' r='3' fill='${pop}'/>` }
  s += star5(618, 396, 40, '#FFE14D', 1) + star5(96, 420, 30, pop, 1, -60) + star5(648, 120, 26, ink, 0.95, -100)
  s += speck(90, 0, 0, 720, 500, ink, 0.18, 2.2, 331)
  return uri(720, 500, s)
}

/** 孟菲斯房间：三角腿椅、波浪台灯、几何花瓶与墙面图形（900x620） */
export function memphisRoomArt(pop1: string, pop2: string, pop3: string, ink: string): string {
  let s = ''
  // 地面斜线
  s += `<path d='M0 520 H900 V620 H0 Z' fill='${ink}' opacity='0.07'/>`
  for (let x = -80; x < 940; x += 54) s += `<line x1='${x}' y1='620' x2='${x + 90}' y2='520' stroke='${ink}' stroke-width='3' opacity='0.16'/>`
  // 墙面图形系统：半圆、波浪、十字、点阵
  s += `<path d='M96 210 A86 86 0 0 1 268 210 Z' fill='${pop2}'/>`
  s += `<path d='M620 120 q34 -44 68 0 t68 0 t68 0' stroke='${pop1}' stroke-width='15' fill='none' stroke-linecap='round'/>`
  s += halftone(700, 210, 6, 5, 34, 10, 4, ink, 0.75)
  s += `<path d='M120 320 h64 M152 288 v64' stroke='${pop3}' stroke-width='17' stroke-linecap='round'/>`
  s += `<circle cx='830' cy='420' r='44' fill='none' stroke='${ink}' stroke-width='13'/>`
  s += `<path d='M420 96 L486 210 H354 Z' fill='${pop3}'/>`
  s += `<rect x='520' y='300' width='58' height='58' fill='${pop1}' transform='rotate(18 549 329)'/>`
  // 椅子：圆靠背 + 方座 + 三角腿
  s += `<circle cx='330' cy='300' r='96' fill='${pop1}'/>`
  s += `<circle cx='330' cy='300' r='62' fill='#FDF6E3'/>`
  s += `<path d='M268 300 A62 62 0 0 1 392 300 Z' fill='${pop2}'/>`
  s += `<rect x='216' y='408' width='232' height='42' rx='12' fill='${ink}'/>`
  s += `<path d='M240 450 L292 450 L266 540 Z' fill='${pop3}'/><path d='M376 450 L428 450 L402 540 Z' fill='${pop2}'/>`
  s += `<ellipse cx='332' cy='548' rx='150' ry='15' fill='${ink}' opacity='0.16'/>`
  // 波浪台灯（右）
  s += `<path d='M668 540 C 620 470, 716 430, 668 362 C 632 312, 690 282, 672 226' stroke='${ink}' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M606 226 L672 138 L738 226 Z' fill='${pop2}' stroke='${ink}' stroke-width='5' stroke-linejoin='round'/>`
  s += `<circle cx='672' cy='238' r='17' fill='#FFF3C8' stroke='${ink}' stroke-width='4'/>`
  for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.4
    s += `<line x1='${r1(672 + Math.cos(a) * 44)}' y1='${r1(244 + Math.sin(a) * 34)}' x2='${r1(672 + Math.cos(a) * 66)}' y2='${r1(244 + Math.sin(a) * 52)}' stroke='${pop2}' stroke-width='7' stroke-linecap='round'/>` }
  s += `<ellipse cx='668' cy='548' rx='72' ry='13' fill='${ink}' opacity='0.2'/><rect x='612' y='532' width='112' height='15' rx='7' fill='${ink}'/>`
  // 边桌与几何花瓶
  s += `<rect x='96' y='452' width='150' height='17' fill='${ink}'/><path d='M116 469 L140 469 L128 540 Z' fill='${pop1}'/><path d='M202 469 L226 469 L214 540 Z' fill='${pop3}'/>`
  s += `<path d='M150 452 L162 388 H196 L208 452 Z' fill='${pop3}'/><circle cx='179' cy='420' r='17' fill='#FDF6E3'/>`
  for (let i = 0; i < 6; i++) s += leaf(179, 392, 74 + (i % 3) * 18, 16, -165 + i * 28, i % 2 ? pop1 : '#3E7A4C', ink, 0.95)
  s += speck(110, 0, 0, 900, 620, ink, 0.14, 2, 337)
  return uri(900, 620, s)
}

/** 纸雕浮雕：拱窗内层叠日出海面、撕纸边、刻刀与纸屑（900x760） */
export function paperReliefArt(paperA: string, paperB: string, accent: string, ink: string): string {
  let s = ''
  // 外层纸板 + 撕边
  s += `<rect x='30' y='16' width='840' height='700' fill='${paperA}'/>`
  s += hatch(30, 16, 840, 700, 22, ink, 0.06, 3)
  s += `<rect x='86' y='66' width='728' height='604' fill='${paperB}'/>`
  // 拱窗镂空：内景分层（天/日/山/海/阶梯），每层带投影错位
  const arch = 'M262 670 V330 A188 188 0 0 1 638 330 V670 Z'
  s += `<clipPath id='pr-arch'><path d='${arch}'/></clipPath>`
  s += `<path d='${arch}' fill='#F6E8CF' transform='translate(10 12)' opacity='0.55'/>`
  s += `<g clip-path='url(#pr-arch)'>`
  s += `<rect x='262' y='130' width='376' height='540' fill='#F6E8CF'/>`
  s += `<circle cx='450' cy='356' r='86' fill='${accent}'/><circle cx='450' cy='356' r='104' fill='none' stroke='${accent}' stroke-width='5' opacity='0.5'/>`
  // 纸云层
  const cloud = (x: number, y: number, w: number, c: string, op: number) =>
    `<path d='M${x} ${y} a${w * 0.24} ${w * 0.24} 0 0 1 ${w * 0.34} -${w * 0.2} a${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.44} ${w * 0.06} a${w * 0.2} ${w * 0.2} 0 0 1 ${w * 0.22} ${w * 0.14} Z' fill='${c}' opacity='${op}'/>`
  s += cloud(300, 262, 170, '#FFFFFF', 0.95) + cloud(470, 216, 140, '#FFFFFF', 0.85) + cloud(340, 452, 190, '#EFE0C4', 0.9)
  // 山层（剪纸锯齿边）
  const ridge = (y: number, amp: number, c: string, seed: number) => {
    const rnd = seeded(seed); let d = `M252 ${y}`
    for (let x = 252; x < 648; x += 44) d += ` L${x + 22} ${r1(y - amp * (0.5 + rnd()))} L${x + 44} ${r1(y - amp * rnd() * 0.5)}`
    return `<path d='${d} L648 680 L252 680 Z' fill='${c}'/>`
  }
  s += ridge(486, 66, '#C8A87E', 347) + ridge(540, 52, '#A98A5B', 349)
  // 海面纸波
  s += `<rect x='252' y='566' width='396' height='114' fill='#7FA8A0'/>`
  const rnd = seeded(353)
  for (let i = 0; i < 22; i++) { const wx = 272 + rnd() * 330, wy = 584 + rnd() * 82
    s += `<path d='M${r1(wx)} ${r1(wy)} q17 -9 34 0 q17 9 34 0' stroke='#FFFFFF' stroke-width='4.4' fill='none' opacity='${r1(0.45 + rnd() * 0.45)}' stroke-linecap='round'/>` }
  // 帆船剪纸
  s += `<path d='M420 612 H492 L472 634 H440 Z' fill='${ink}'/><line x1='456' y1='612' x2='456' y2='548' stroke='${ink}' stroke-width='5'/><path d='M461 552 L496 608 L461 608 Z' fill='#FBF3DF'/><path d='M451 562 L424 608 L451 608 Z' fill='${accent}'/>`
  // 飞鸟
  for (const [bx, by, bs] of [[356, 300, 24], [548, 272, 19], [500, 330, 15]] as const)
    s += `<path d='M${bx - bs} ${by} Q${bx - bs / 2} ${by - bs * 0.72} ${bx} ${by} Q${bx + bs / 2} ${by - bs * 0.72} ${bx + bs} ${by}' stroke='${ink}' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `</g>`
  s += `<path d='${arch}' fill='none' stroke='${ink}' stroke-width='4' opacity='0.45'/>`
  // 拱外纸雕元素：太阳射线条、阶梯、松枝
  for (let i = 0; i < 9; i++) { const a = Math.PI + (Math.PI * i) / 8
    s += `<line x1='${r1(450 + Math.cos(a) * 222)}' y1='${r1(330 + Math.sin(a) * 222)}' x2='${r1(450 + Math.cos(a) * 262)}' y2='${r1(330 + Math.sin(a) * 262)}' stroke='${accent}' stroke-width='11' stroke-linecap='round' opacity='0.85'/>` }
  for (let i = 0; i < 5; i++) s += `<rect x='${118 + i * 30}' y='${622 - i * 34}' width='${150 - i * 24}' height='26' fill='${i % 2 ? paperB : accent}' opacity='${r1(0.95 - i * 0.1)}'/>`
  s += `<path d='M814 120 Q742 190 724 286' stroke='#5C6B4C' stroke-width='9' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 8; i++) s += leaf(788 - i * 9, 150 + i * 18, 76 - i * 5, 17, 24 + i * 13, '#6B8A5E', '#42513A', 0.95)
  // 刻刀与纸屑（底部）
  s += `<g transform='rotate(-16 700 692)'><rect x='606' y='680' width='150' height='24' rx='11' fill='${ink}'/><path d='M756 680 L816 692 L756 704 Z' fill='#C7D0D8' stroke='${ink}' stroke-width='3.4'/></g>`
  for (let i = 0; i < 18; i++) { const px = 60 + rnd() * 780, py = 676 + rnd() * 66
    s += `<path d='M${r1(px)} ${r1(py)} l${r1(14 + rnd() * 24)} ${r1((rnd() - 0.5) * 18)} l${r1((rnd() - 0.5) * 16)} ${r1(12 + rnd() * 16)} Z' fill='${[paperB, accent, '#FFFFFF'][i % 3]}' opacity='0.85'/>` }
  s += speck(150, 30, 16, 840, 700, ink, 0.13, 1.9, 359)
  return uri(900, 760, s)
}

/** 光棱台面：大棱镜、光束、光谱屏、尘埃、笔记本（960x760） */
export function holoPrismArt(s1: string, s2: string, s3: string): string {
  let s = ''
  s += speck(240, 0, 0, 960, 640, '#BFD4E6', 0.5, 1.9, 367)
  // 桌面
  s += `<rect x='0' y='636' width='960' height='20' fill='#1C2733'/><rect x='0' y='656' width='960' height='104' fill='#121A23'/>`
  for (let x = 30; x < 960; x += 82) s += `<line x1='${x}' y1='636' x2='${x - 22}' y2='760' stroke='#BFD4E6' stroke-width='2' opacity='0.1'/>`
  // 左光源：小台灯
  s += `<path d='M86 636 L118 470' stroke='#3D5A6B' stroke-width='15' stroke-linecap='round'/>`
  s += `<ellipse cx='86' cy='642' rx='56' ry='12' fill='#22303C'/>`
  s += `<path d='M118 470 L196 420 L232 478 L150 520 Z' fill='#22303C' stroke='#3D5A6B' stroke-width='4'/>`
  s += `<circle cx='206' cy='470' r='19' fill='#FFF3D0'/>`
  for (let i = 0; i < 8; i++) { const a = -0.9 + i * 0.26
    s += `<line x1='${r1(206 + Math.cos(a) * 30)}' y1='${r1(470 + Math.sin(a) * 30)}' x2='${r1(206 + Math.cos(a) * 50)}' y2='${r1(470 + Math.sin(a) * 50)}' stroke='#FFF3D0' stroke-width='5' stroke-linecap='round' opacity='0.8'/>` }
  // 白光束
  s += `<polygon points='224,452 428,392 428,486 224,492' fill='#FFF3D0' opacity='0.3'/>`
  s += `<polygon points='224,464 428,420 428,462 224,482' fill='#FFF8E2' opacity='0.55'/>`
  s += speck(50, 240, 400, 180, 84, '#FFF3D0', 0.85, 2.2, 373)
  // 大棱镜 + 支架
  s += `<ellipse cx='520' cy='644' rx='190' ry='17' fill='#000000' opacity='0.5'/>`
  s += `<rect x='500' y='556' width='40' height='80' fill='#22303C'/><rect x='424' y='626' width='192' height='18' rx='7' fill='#22303C'/>`
  s += `<polygon points='520,168 668,560 372,560' fill='#DCEFEA' opacity='0.28'/>`
  s += `<polygon points='520,168 668,560 520,560' fill='#FFFFFF' opacity='0.12'/>`
  s += `<polygon points='520,168 668,560 372,560' fill='none' stroke='#EAF6F4' stroke-width='6' stroke-linejoin='round'/>`
  s += `<path d='M520 168 L520 560' stroke='#EAF6F4' stroke-width='3' opacity='0.5'/>`
  s += `<path d='M452 330 L500 216' stroke='#FFFFFF' stroke-width='14' opacity='0.5' stroke-linecap='round'/>`
  s += `<path d='M428 440 L640 440' stroke='#EAF6F4' stroke-width='3' opacity='0.35'/>`
  s += `<path d='M428 442 L516 452 L624 428' stroke='#FFF3D0' stroke-width='7' fill='none' opacity='0.9'/>`
  // 光谱扇 + 白屏
  const bands = [s1, '#E8873A', s2, '#7FB069', '#3D9B8A', s3, '#5B5EA6']
  bands.forEach((c, i) => { const y1 = 300 + i * 42
    s += `<polygon points='624,428 856,${y1} 856,${y1 + 38} 624,446' fill='${c}' opacity='0.52'/>` })
  s += `<rect x='856' y='252' width='58' height='384' fill='#F4EFE2'/>`
  bands.forEach((c, i) => { s += `<rect x='856' y='${300 + i * 42}' width='58' height='38' fill='${c}' opacity='0.88'/>` })
  s += `<rect x='856' y='252' width='58' height='384' fill='none' stroke='#8A7A63' stroke-width='5'/>`
  s += `<path d='M885 636 L846 690 M885 636 L924 690' stroke='#22303C' stroke-width='11' stroke-linecap='round'/>`
  s += speck(80, 640, 280, 210, 320, '#FFFFFF', 0.55, 2, 379)
  // 笔记本与铅笔（左下）
  s += `<g transform='rotate(-3 300 686)'><rect x='196' y='648' width='208' height='76' fill='#E9E2D2'/><rect x='196' y='648' width='24' height='76' fill='${s1}'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='236' y='${664 + i * 16}' width='${138 - i * 24}' height='6' fill='#334155' opacity='0.55'/>`
  s += `</g>`
  s += `<g transform='rotate(14 500 700)'><rect x='438' y='692' width='124' height='14' fill='#C9A227'/><path d='M562 692 L590 699 L562 706 Z' fill='#E9E2D2'/></g>`
  return uri(960, 760, s)
}

// ── tech ───────────────────────────────────────────────────────────────────

/** 等轴三层平台：每层有物（笔记本/数据库/图表/绿植/小人）（960x880） */
export function isoPlatformsArt(deck1: string, deck2: string, deck3: string, accent: string, ink: string): string {
  let s = ''
  const rnd = seeded(383)
  s += speck(120, 0, 0, 960, 880, ink, 0.14, 2.2, 389)
  // 等轴平台绘制：顶面菱形 + 两侧面
  const deck = (cx: number, cy: number, w: number, thick: number, top: string, left: string, right: string) => {
    const hw = w / 2, hh = w / 4
    return `<polygon points='${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}' fill='${top}'/>` +
      `<polygon points='${cx - hw},${cy} ${cx},${cy + hh} ${cx},${cy + hh + thick} ${cx - hw},${cy + thick}' fill='${left}'/>` +
      `<polygon points='${cx + hw},${cy} ${cx},${cy + hh} ${cx},${cy + hh + thick} ${cx + hw},${cy + thick}' fill='${right}'/>` +
      `<polygon points='${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}' fill='none' stroke='${ink}' stroke-width='3.4' opacity='0.35'/>`
  }
  // 底层大平台 + 服务器柜 + 绿植
  s += `<ellipse cx='480' cy='800' rx='400' ry='52' fill='${ink}' opacity='0.12'/>`
  s += deck(480, 640, 820, 64, deck3, '#5E9A72', '#4C8262')
  // 网格纹顶面
  for (let i = -4; i <= 4; i++) {
    s += `<line x1='${480 + i * 92 - 150}' y1='${640 - Math.abs(i) * 8 + 66}' x2='${480 + i * 92 + 150}' y2='${640 - Math.abs(i) * 8 - 66}' stroke='${ink}' stroke-width='2' opacity='0.13'/>`
  }
  // 服务器柜（左）
  s += `<g><polygon points='196,560 268,524 268,640 196,676' fill='#2E3A46'/><polygon points='268,524 330,556 330,672 268,640' fill='#3D4C5C'/><polygon points='196,560 258,528 330,556 268,524' fill='#54687C' transform='translate(0 -32)'/>`
  for (let r = 0; r < 4; r++) { s += `<polygon points='206,${576 + r * 26} 258,${550 + r * 26} 258,${566 + r * 26} 206,${592 + r * 26}' fill='#151D26'/>`
    for (let d = 0; d < 4; d++) s += `<circle cx='${218 + d * 12}' cy='${582 + r * 26 - d * 6}' r='3.6' fill='${d === r ? accent : '#7FE0A0'}'/>` }
  s += `</g>`
  // 绿植（右）
  s += `<path d='M742 668 L754 606 H812 L824 668 Z' fill='#B4552E'/>`
  for (let i = 0; i < 9; i++) s += leaf(783, 612, 84 + (i % 3) * 22, 19, -168 + i * 21, '#3E7A4C', '#2C5A38')
  // 中层平台 + 数据库圆柱 + 图表柱
  s += deck(480, 452, 640, 54, deck2, '#8E7FC4', '#7768AE')
  const db = (cx: number, cy: number, r: number, h: number, c: string) => {
    let g = `<path d='M${cx - r} ${cy - h} V${cy} A${r} ${r * 0.36} 0 0 0 ${cx + r} ${cy} V${cy - h}' fill='${c}'/>`
    g += `<ellipse cx='${cx}' cy='${cy - h}' rx='${r}' ry='${r * 0.36}' fill='#FFFFFF' opacity='0.55'/>`
    for (let i = 1; i < 4; i++) g += `<path d='M${cx - r} ${cy - h + (h * i) / 4} A${r} ${r * 0.36} 0 0 0 ${cx + r} ${cy - h + (h * i) / 4}' fill='none' stroke='${ink}' stroke-width='3' opacity='0.3'/>`
    return g
  }
  s += db(300, 478, 62, 128, '#4A6FA5') + db(414, 500, 46, 88, '#5E86B8')
  // 柱状图（右）
  const bars: Array<[number, number, string]> = [[586, 84, accent], [646, 132, '#F2C14E'], [706, 104, '#3E9A72']]
  for (const [bx, bh, c] of bars) {
    s += `<polygon points='${bx},${492 - bh} ${bx + 26},${478 - bh} ${bx + 26},478 ${bx},492' fill='${c}'/>`
    s += `<polygon points='${bx + 26},${478 - bh} ${bx + 52},${492 - bh} ${bx + 52},492 ${bx + 26},478' fill='${c}' opacity='0.72'/>`
    s += `<polygon points='${bx},${492 - bh} ${bx + 26},${478 - bh} ${bx + 52},${492 - bh} ${bx + 26},${506 - bh}' fill='#FFFFFF' opacity='0.5'/>`
  }
  s += `<path d='M586 396 L672 348 L758 372' stroke='${accent}' stroke-width='6' fill='none' stroke-linecap='round'/>`
  for (const [px, py] of [[586, 396], [672, 348], [758, 372]] as const) s += `<circle cx='${px}' cy='${py}' r='9' fill='#FFFFFF' stroke='${accent}' stroke-width='5'/>`
  // 顶层平台 + 笔记本电脑 + 小人
  s += deck(480, 268, 460, 46, deck1, '#7E93C4', '#687FAE')
  s += `<g><polygon points='400,268 520,268 566,300 446,300' fill='#2E3A46'/><polygon points='400,268 400,168 520,168 520,268' fill='#151D26'/><rect x='412' y='180' width='96' height='76' fill='#DCEFEA'/>`
  for (let i = 0; i < 5; i++) s += `<rect x='422' y='${192 + i * 13}' width='${76 - (i % 3) * 18}' height='6' fill='${i === 2 ? accent : '#4A6FA5'}' opacity='0.85'/>`
  s += `<polygon points='446,300 566,300 566,312 446,312' fill='#3D4C5C'/></g>`
  // 小人（站顶层右）
  s += `<circle cx='636' cy='196' r='21' fill='#E8B48C' stroke='${ink}' stroke-width='3.6'/>`
  s += `<path d='M618 184 Q636 166 654 184 L652 194 Q636 182 620 194 Z' fill='${ink}'/>`
  s += `<path d='M636 217 V262 M636 232 L600 252 M636 232 L672 210 M636 262 L618 300 M636 262 L656 300' stroke='${accent}' stroke-width='13' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  // 层间连接线与数据点
  for (const [x1, y1, x2, y2] of [[300, 360, 300, 420], [660, 330, 660, 404], [480, 512, 480, 574]] as const) {
    s += `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' stroke='${ink}' stroke-width='3.4' stroke-dasharray='8 8' opacity='0.5'/>`
    s += `<circle cx='${x1}' cy='${(y1 + y2) / 2}' r='8' fill='${accent}' stroke='#FFFFFF' stroke-width='3'/>`
  }
  // 漂浮小立方
  const cube = (cx: number, cy: number, r: number, c: string) =>
    `<polygon points='${cx},${cy - r} ${cx + r},${cy - r / 2} ${cx},${cy} ${cx - r},${cy - r / 2}' fill='${c}'/><polygon points='${cx - r},${cy - r / 2} ${cx},${cy} ${cx},${cy + r} ${cx - r},${cy + r / 2}' fill='${c}' opacity='0.72'/><polygon points='${cx + r},${cy - r / 2} ${cx},${cy} ${cx},${cy + r} ${cx + r},${cy + r / 2}' fill='${c}' opacity='0.52'/>`
  s += cube(150, 220, 42, deck2) + cube(824, 300, 34, deck3) + cube(120, 470, 28, accent) + cube(856, 560, 26, deck1)
  void rnd
  return uri(960, 880, s)
}

/** 蓝图自行车：车架几何、轮组辐条、尺寸标注（940x580） */
export function blueprintBikeArt(line: string, accent: string): string {
  let s = ''
  const rnd = seeded(397)
  s += speck(90, 0, 0, 940, 580, line, 0.3, 1.8, 401)
  const wheel = (cx: number, cy: number, r: number) => {
    let g = `<circle cx='${cx}' cy='${cy}' r='${r}' fill='none' stroke='${line}' stroke-width='5'/>`
    g += `<circle cx='${cx}' cy='${cy}' r='${r - 16}' fill='none' stroke='${line}' stroke-width='2.6' opacity='0.7'/>`
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8
      g += `<line x1='${cx}' y1='${cy}' x2='${r1(cx + Math.cos(a) * (r - 14))}' y2='${r1(cy + Math.sin(a) * (r - 14))}' stroke='${line}' stroke-width='2.2' opacity='0.65'/>` }
    g += `<circle cx='${cx}' cy='${cy}' r='13' fill='none' stroke='${accent}' stroke-width='4.5'/><circle cx='${cx}' cy='${cy}' r='4.5' fill='${accent}'/>`
    return g
  }
  const rear: [number, number] = [252, 420], front: [number, number] = [716, 420], wr = 138
  s += wheel(rear[0], rear[1], wr) + wheel(front[0], front[1], wr)
  // 车架三角
  const seat: [number, number] = [368, 196], head: [number, number] = [656, 218], bb: [number, number] = [452, 428]
  const tube = (p: [number, number], q: [number, number], w = 9, c = line) =>
    `<line x1='${p[0]}' y1='${p[1]}' x2='${q[0]}' y2='${q[1]}' stroke='${c}' stroke-width='${w}' stroke-linecap='round'/>`
  s += tube(seat, head) + tube(head, bb) + tube(bb, seat) + tube(seat, rear, 7) + tube(bb, rear, 7) + tube(head, front, 8)
  s += tube(seat, [356, 158], 8) + tube(head, [642, 168], 8)
  // 车座与车把
  s += `<path d='M306 152 Q356 138 404 150 Q400 168 356 168 Q314 168 306 152 Z' fill='none' stroke='${accent}' stroke-width='6'/>`
  s += `<path d='M642 168 Q612 138 576 146 M642 168 Q668 140 700 150' fill='none' stroke='${accent}' stroke-width='7' stroke-linecap='round'/>`
  // 牙盘、曲柄、脚踏、链条
  s += `<circle cx='${bb[0]}' cy='${bb[1]}' r='42' fill='none' stroke='${accent}' stroke-width='5'/>`
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6
    s += `<line x1='${r1(bb[0] + Math.cos(a) * 42)}' y1='${r1(bb[1] + Math.sin(a) * 42)}' x2='${r1(bb[0] + Math.cos(a) * 52)}' y2='${r1(bb[1] + Math.sin(a) * 52)}' stroke='${accent}' stroke-width='4'/>` }
  s += `<line x1='${bb[0]}' y1='${bb[1]}' x2='${bb[0] + 52}' y2='${bb[1] + 44}' stroke='${line}' stroke-width='8' stroke-linecap='round'/><rect x='${bb[0] + 36}' y='${bb[1] + 44}' width='52' height='11' rx='5' fill='${line}'/>`
  s += `<line x1='${bb[0]}' y1='${bb[1]}' x2='${bb[0] - 52}' y2='${bb[1] - 44}' stroke='${line}' stroke-width='8' stroke-linecap='round' opacity='0.7'/><rect x='${bb[0] - 88}' y='${bb[1] - 56}' width='52' height='11' rx='5' fill='${line}' opacity='0.7'/>`
  s += `<path d='M${rear[0]} ${rear[1] - 26} L${bb[0]} ${bb[1] - 46} M${rear[0]} ${rear[1] + 26} L${bb[0]} ${bb[1] + 46}' stroke='${line}' stroke-width='3.4' stroke-dasharray='9 7' opacity='0.85'/>`
  s += `<circle cx='${rear[0]}' cy='${rear[1]}' r='26' fill='none' stroke='${line}' stroke-width='4'/>`
  // 挡泥板与货架
  s += `<path d='M${rear[0] - 128} ${rear[1] - 52} A${wr + 14} ${wr + 14} 0 0 1 ${rear[0] + 96} ${rear[1] - 108}' fill='none' stroke='${line}' stroke-width='5' opacity='0.8'/>`
  s += `<line x1='196' y1='262' x2='348' y2='252' stroke='${line}' stroke-width='6'/><line x1='230' y1='260' x2='${rear[0]}' y2='${rear[1]}' stroke='${line}' stroke-width='4.5' opacity='0.8'/>`
  // 尺寸标注：轴距、轮径、车架高
  const dim = (x1: number, y: number, x2: number, label: string) =>
    `<line x1='${x1}' y1='${y}' x2='${x2}' y2='${y}' stroke='${accent}' stroke-width='3'/><path d='M${x1} ${y} l16 -7 v14 Z M${x2} ${y} l-16 -7 v14 Z' fill='${accent}'/><text x='${(x1 + x2) / 2}' y='${y - 12}' font-size='27' text-anchor='middle' fill='${accent}' font-family='monospace' font-weight='700'>${label}</text>`
  s += dim(rear[0], 566, front[0], 'WHEELBASE 1040')
  s += `<line x1='${front[0]}' y1='${front[1] - wr}' x2='${front[0] + 148}' y2='${front[1] - wr - 66}' stroke='${accent}' stroke-width='3'/><circle cx='${front[0]}' cy='${front[1] - wr}' r='6' fill='${accent}'/><text x='${front[0] + 152}' y='${front[1] - wr - 58}' font-size='27' fill='${accent}' font-family='monospace' font-weight='700'>700C</text>`
  s += `<line x1='368' y1='196' x2='452' y2='428' stroke='${accent}' stroke-width='2.6' stroke-dasharray='8 8' opacity='0.7'/><text x='330' y='330' font-size='25' fill='${accent}' font-family='monospace' font-weight='700' transform='rotate(70 330 330)'>540</text>`
  // 地面线
  s += `<line x1='60' y1='558' x2='900' y2='558' stroke='${line}' stroke-width='3.4' opacity='0.7'/>`
  for (let x = 76; x < 900; x += 42) s += `<line x1='${x}' y1='558' x2='${x - 16}' y2='576' stroke='${line}' stroke-width='2.6' opacity='0.5'/>`
  void rnd
  return uri(940, 580, s)
}

/** 算力立方堆栈：三层服务器板、散热孔、线缆、节点网（560x820） */
export function datacubeStackArt(accent: string, primary: string): string {
  let s = ''
  const rnd = seeded(409)
  // 地面等距网格
  for (let i = -5; i <= 5; i++) {
    s += `<line x1='${280 + i * 56 - 190}' y1='${716 + Math.abs(i) * 4}' x2='${280 + i * 56 + 190}' y2='${716 + Math.abs(i) * 4 - 96}' stroke='${accent}' stroke-width='2' opacity='0.22'/>`
    s += `<line x1='${280 + i * 56 - 190}' y1='${716 + Math.abs(i) * 4 - 96}' x2='${280 + i * 56 + 190}' y2='${716 + Math.abs(i) * 4}' stroke='${accent}' stroke-width='2' opacity='0.16'/>`
  }
  s += `<ellipse cx='280' cy='724' rx='238' ry='40' fill='#000000' opacity='0.45'/>`
  // 三层板（等距盒）
  const slab = (cy: number, w: number, h: number, top: string, left: string, right: string, seed: number) => {
    const hw = w / 2, hh = w / 4, r = seeded(seed)
    let g = `<polygon points='280,${cy - hh} ${280 + hw},${cy} 280,${cy + hh} ${280 - hw},${cy}' fill='${top}'/>`
    g += `<polygon points='${280 - hw},${cy} 280,${cy + hh} 280,${cy + hh + h} ${280 - hw},${cy + h}' fill='${left}'/>`
    g += `<polygon points='${280 + hw},${cy} 280,${cy + hh} 280,${cy + hh + h} ${280 + hw},${cy + h}' fill='${right}'/>`
    g += `<polygon points='280,${cy - hh} ${280 + hw},${cy} 280,${cy + hh} ${280 - hw},${cy}' fill='none' stroke='${accent}' stroke-width='3.4'/>`
    // 顶面芯片与走线
    g += `<polygon points='280,${cy - hh * 0.52} ${280 + hw * 0.4},${cy - hh * 0.12} 280,${cy + hh * 0.28} ${280 - hw * 0.4},${cy - hh * 0.12}' fill='#0B1A24' stroke='${accent}' stroke-width='3'/>`
    for (let i = 0; i < 10; i++) { const t = -0.8 + i * 0.18
      g += `<line x1='${r1(280 + t * hw * 0.62)}' y1='${r1(cy - hh * 0.12 + Math.abs(t) * hh * 0.3)}' x2='${r1(280 + t * hw * 0.92)}' y2='${r1(cy + Math.abs(t) * hh * 0.42)}' stroke='${accent}' stroke-width='2.4' opacity='0.65'/>` }
    // 侧面散热孔与 LED
    for (let i = 0; i < 9; i++) { const t = i / 8
      g += `<line x1='${r1(280 - hw + 26 + t * (hw - 52))}' y1='${r1(cy + 14 + t * (hh - 20))}' x2='${r1(280 - hw + 26 + t * (hw - 52))}' y2='${r1(cy + h - 12 + t * (hh - 20))}' stroke='#000000' stroke-width='4.4' opacity='0.4'/>`
      g += `<circle cx='${r1(292 + t * (hw - 44))}' cy='${r1(cy + hh + h * 0.42 - t * (hh - 16))}' r='4.6' fill='${r() > 0.3 ? accent : '#334155'}'/>` }
    return g
  }
  s += slab(596, 452, 86, '#16303F', '#0E2230', '#122A3A', 419)
  s += slab(436, 404, 80, '#1A3A4C', '#122A3A', '#16303F', 421)
  s += slab(282, 352, 74, '#20465C', '#16303F', '#1A3A4C', 431)
  // 层间立柱与线缆
  for (const px of [120, 440]) {
    s += `<rect x='${px}' y='330' width='15' height='150' fill='#0E2230' stroke='${accent}' stroke-width='2.4'/>`
    s += `<rect x='${px - 14}' y='486' width='15' height='150' fill='#0E2230' stroke='${accent}' stroke-width='2.4'/>`
  }
  for (let i = 0; i < 4; i++) {
    s += `<path d='M${452 + i * 14} ${360 + i * 8} C ${520 + i * 10} ${440 + i * 16}, ${500 + i * 8} ${560 + i * 20}, ${452 + i * 12} ${660 + i * 12}' stroke='${i % 2 ? accent : primary}' stroke-width='4.4' fill='none' opacity='0.75'/>`
  }
  // 顶部节点网（数据点星座）
  const nodes: Array<[number, number]> = []
  for (let i = 0; i < 11; i++) nodes.push([90 + rnd() * 380, 26 + rnd() * 120])
  for (let i = 0; i < nodes.length - 1; i++)
    s += `<line x1='${r1(nodes[i][0])}' y1='${r1(nodes[i][1])}' x2='${r1(nodes[i + 1][0])}' y2='${r1(nodes[i + 1][1])}' stroke='${accent}' stroke-width='2.4' opacity='0.55'/>`
  for (const [nx, ny] of nodes) s += `<circle cx='${r1(nx)}' cy='${r1(ny)}' r='${r1(4.5 + rnd() * 4)}' fill='${accent}'/><circle cx='${r1(nx)}' cy='${r1(ny)}' r='${r1(10 + rnd() * 7)}' fill='none' stroke='${accent}' stroke-width='2' opacity='0.45'/>`
  s += `<path d='M280 150 V196' stroke='${accent}' stroke-width='3.4' stroke-dasharray='8 8'/>`
  s += speck(110, 0, 0, 560, 820, accent, 0.35, 1.9, 433)
  return uri(560, 820, s)
}

/** 蓝图实验室：烧瓶、冷凝管、酒精灯、铁架台、量筒（700x480） */
export function blueprintLabArt(accent: string, primary: string): string {
  let s = ''
  s += speck(80, 0, 0, 700, 480, accent, 0.3, 1.8, 439)
  const wire = (d: string, w = 4.4, c = primary, op = 0.92) =>
    `<path d='${d}' fill='none' stroke='${c}' stroke-width='${w}' stroke-linecap='round' stroke-linejoin='round' opacity='${op}'/>`
  // 实验台
  s += wire('M40 440 H660', 5) + wire('M70 440 V472 M630 440 V472', 4)
  for (let x = 56; x < 660; x += 40) s += wire(`M${x} 440 l-14 18`, 2.6, accent, 0.55)
  // 铁架台：底座、立杆、横杆、铁圈
  s += wire('M150 440 H330 M196 440 V84 M196 128 H404', 6)
  s += `<circle cx='196' cy='128' r='13' fill='none' stroke='${accent}' stroke-width='4.5'/>`
  s += wire('M404 128 v34', 5, accent)
  s += `<ellipse cx='404' cy='172' rx='72' ry='15' fill='none' stroke='${accent}' stroke-width='4.5'/>`
  // 圆底烧瓶（架上加热）
  s += wire('M376 96 V150 M432 96 V150 M362 96 H446', 5)
  s += `<circle cx='404' cy='252' r='92' fill='${accent}' opacity='0.1'/>`
  s += `<circle cx='404' cy='252' r='92' fill='none' stroke='${primary}' stroke-width='5'/>`
  s += wire('M376 150 Q380 196 348 224 M432 150 Q428 196 460 224', 4.4)
  // 瓶内液体 + 气泡
  s += `<path d='M322 276 Q404 252 486 276 A92 92 0 0 1 322 276 Z' fill='${accent}' opacity='0.5'/>`
  const rnd = seeded(443)
  for (let i = 0; i < 26; i++) { const bx = 348 + rnd() * 112, by = 268 + rnd() * 62
    s += `<circle cx='${r1(bx)}' cy='${r1(by)}' r='${r1(3 + rnd() * 7)}' fill='none' stroke='#FFFFFF' stroke-width='2.6' opacity='${r1(0.45 + rnd() * 0.5)}'/>` }
  s += wire('M340 210 Q362 182 396 174', 6, '#FFFFFF', 0.55)
  // 冷凝管：斜管 + 进出水口 + 接收瓶
  s += wire('M432 110 L588 196 M412 142 L568 228', 5)
  s += wire('M470 128 L500 166 M530 162 L560 200', 3.6, accent, 0.8)
  for (let i = 0; i < 5; i++) { const t = i / 4
    s += `<line x1='${r1(448 + t * 108)}' y1='${r1(126 + t * 60)}' x2='${r1(432 + t * 108)}' y2='${r1(152 + t * 60)}' stroke='${accent}' stroke-width='3' opacity='0.65'/>` }
  s += wire('M588 196 L600 252 M568 228 L584 252', 4.4)
  s += wire('M556 252 H628 L644 440 H540 Z', 5)
  s += `<path d='M552 356 H632 L640 440 H544 Z' fill='${accent}' opacity='0.42'/>`
  for (let i = 0; i < 6; i++) s += wire(`M560 ${282 + i * 26} H${i % 2 ? 596 : 584}`, 3, accent, 0.8)
  // 酒精灯 + 火焰
  s += wire('M356 440 L368 386 H440 L452 440 Z', 5)
  s += wire('M388 386 V366 H420 V386', 4.4, accent)
  s += `<path d='M404 300 C 428 332, 434 348, 404 366 C 374 348, 380 332, 404 300 Z' fill='#F2A03D' opacity='0.9'/>`
  s += `<path d='M404 330 C 416 346, 418 356, 404 366 C 390 356, 392 346, 404 330 Z' fill='#F6D743'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${372 + i * 13} 300 q-6 -18 3 -32' stroke='${accent}' stroke-width='3.4' fill='none' opacity='0.6' stroke-linecap='round'/>`
  // 左侧量筒与试管架
  s += wire('M84 440 V300 M140 440 V300 M76 300 H148 M72 440 H152', 4.6)
  s += `<path d='M84 372 H140 V440 H84 Z' fill='${accent}' opacity='0.42'/>`
  for (let i = 0; i < 6; i++) s += wire(`M92 ${318 + i * 20} H${i % 2 ? 122 : 112}`, 3, accent, 0.85)
  s += wire('M180 440 H300 M192 440 V392 M288 440 V392 M180 392 H300', 4.4)
  for (let i = 0; i < 3; i++) { const tx = 212 + i * 34
    s += wire(`M${tx} 356 V420 A13 13 0 0 0 ${tx + 26} 420 V356 M${tx - 3} 356 H${tx + 29}`, 4)
    s += `<path d='M${tx + 2} ${396 + i * 8} H${tx + 24} V420 A11 11 0 0 1 ${tx + 2} 420 Z' fill='${['#D9536B', '#3D9B8A', '#F2C14E'][i]}' opacity='0.75'/>` }
  // 标注引线与编号圈
  const anno = (x: number, y: number, tx: number, ty: number, n: string) =>
    `<line x1='${x}' y1='${y}' x2='${tx}' y2='${ty}' stroke='${accent}' stroke-width='2.8' stroke-dasharray='7 6'/><circle cx='${tx}' cy='${ty}' r='17' fill='none' stroke='${accent}' stroke-width='3.4'/><text x='${tx}' y='${ty + 7}' font-size='19' text-anchor='middle' fill='${accent}' font-family='monospace' font-weight='700'>${n}</text>`
  s += anno(404, 252, 300, 210, '1') + anno(510, 170, 540, 96, '2') + anno(404, 340, 300, 330, '3') + anno(112, 370, 52, 250, '4')
  return uri(700, 480, s)
}
