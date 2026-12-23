// src/core/templates/_fx/artA.ts
// A 组 C 级模板重做的 SVG 插画主体（tech / event / finance 共 12 张）。
// 每张一幅手写路径场景，走 image 元素 data URI 通道；颜色参数取各模板默认
// preset 色板，其余 preset 收敛到同一色族。# 在 data URI 中统一编码为 %23。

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
  const tiers = 6
  for (let i = 0; i < tiers; i++) {
    const ty = groundY - h + (h * 0.84 * (i + 1)) / tiers
    const tw = (w / 2) * (0.22 + (0.78 * (i + 1)) / tiers)
    d += ` L${r1(x + tw)} ${r1(ty)} L${r1(x + tw * 0.4)} ${r1(ty - h * 0.05)}`
  }
  d += ` L${r1(x + h * 0.04)} ${r1(groundY)} L${r1(x - h * 0.04)} ${r1(groundY)}`
  for (let i = tiers - 1; i >= 0; i--) {
    const ty = groundY - h + (h * 0.84 * (i + 1)) / tiers
    const tw = (w / 2) * (0.22 + (0.78 * (i + 1)) / tiers)
    d += ` L${r1(x - tw * 0.4)} ${r1(ty - h * 0.05)} L${r1(x - tw)} ${r1(ty)}`
  }
  return `<path d='${d} Z' fill='${color}' opacity='${op}'/>`
}

/** 星点：大小/透明度随机，只撒在给定矩形内 */
function stars(x0: number, y0: number, x1: number, y1: number, n: number, seed: number, color = '#FFFFFF'): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0)
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1 + rnd() * 2.4)}' fill='${color}' opacity='${r1(0.25 + rnd() * 0.75)}'/>`
  }
  return s
}

// ── 1. cm-xray：安检机里的行李箱 X 光 ─────────────────────────────
// 传送带 + 扫描拱门 + 行李箱轮廓，箱内笔记本/相机/水杯/鞋/线缆/钥匙逐件显形。
export function xraySuitcaseArt(accent: string, pale: string): string {
  const W = 1920, H = 1080
  const dim = '#7FB6C9'
  let s = ''
  // 背景测量网格（右半，淡）
  for (let x = 1020; x <= 1860; x += 84) s += `<line x1='${x}' y1='90' x2='${x}' y2='990' stroke='${accent}' stroke-width='1' opacity='0.08'/>`
  for (let y = 90; y <= 990; y += 84) s += `<line x1='1020' y1='${y}' x2='1860' y2='${y}' stroke='${accent}' stroke-width='1' opacity='0.08'/>`
  // 扫描拱门：双立柱 + 横梁 + 指示灯列 + 螺栓
  s += `<rect x='1076' y='150' width='72' height='760' rx='14' fill='#0A2531' stroke='${accent}' stroke-width='3'/>`
  s += `<rect x='1768' y='150' width='72' height='760' rx='14' fill='#0A2531' stroke='${accent}' stroke-width='3'/>`
  s += `<rect x='1076' y='150' width='764' height='76' rx='14' fill='#0A2531' stroke='${accent}' stroke-width='3'/>`
  for (let i = 0; i < 5; i++) {
    s += `<circle cx='1112' cy='${300 + i * 118}' r='11' fill='${i === 2 ? '#F2C230' : accent}' opacity='${i === 2 ? 1 : 0.75}'/>`
    s += `<circle cx='1804' cy='${300 + i * 118}' r='11' fill='${accent}' opacity='0.5'/>`
  }
  for (const bx of [1096, 1128, 1788, 1820]) for (const by of [176, 880]) {
    s += `<circle cx='${bx}' cy='${by}' r='6' fill='none' stroke='${dim}' stroke-width='2.5'/>`
  }
  s += `<text x='1458' y='200' font-family='monospace' font-size='34' letter-spacing='8' fill='${pale}' text-anchor='middle' opacity='0.85'>X-RAY SCAN</text>`
  // 扫描光幕（竖直亮带压过箱体中部）
  s += `<rect x='1408' y='226' width='96' height='684' fill='${accent}' opacity='0.13'/>`
  s += `<line x1='1456' y1='226' x2='1456' y2='910' stroke='${accent}' stroke-width='4' opacity='0.85'/>`
  // 传送带：带面 + 滚筒 + 支腿
  s += `<rect x='980' y='884' width='880' height='34' rx='8' fill='#0D2E3C' stroke='${accent}' stroke-width='2.5'/>`
  for (let x = 1012; x <= 1830; x += 58) {
    s += `<circle cx='${x}' cy='901' r='11' fill='none' stroke='${dim}' stroke-width='3' opacity='0.8'/>`
  }
  s += `<path d='M1040 918 L1016 1010 M1800 918 L1824 1010' stroke='${dim}' stroke-width='10' stroke-linecap='round'/>`
  // 行李箱轮廓（拉杆、箱体、拉链、包角、轮子）
  s += `<path d='M1330 372 L1330 282 M1582 372 L1582 282' stroke='${pale}' stroke-width='13' stroke-linecap='round'/>`
  s += `<rect x='1312' y='252' width='288' height='34' rx='17' fill='none' stroke='${pale}' stroke-width='11'/>`
  s += `<rect x='1196' y='368' width='520' height='486' rx='44' fill='${accent}' fill-opacity='0.07' stroke='${pale}' stroke-width='6'/>`
  s += `<line x1='1196' y1='612' x2='1716' y2='612' stroke='${dim}' stroke-width='4' stroke-dasharray='16 12'/>`
  s += `<rect x='1428' y='596' width='56' height='34' rx='8' fill='none' stroke='${pale}' stroke-width='5'/>`
  for (const [cx, cy] of [[1246, 418], [1666, 418], [1246, 804], [1666, 804]] as const) {
    s += `<path d='M${cx - 34} ${cy} h68 M${cx} ${cy - 34} v68' stroke='${dim}' stroke-width='4' opacity='0.55'/>`
  }
  s += `<circle cx='1276' cy='880' r='26' fill='none' stroke='${pale}' stroke-width='8'/><circle cx='1636' cy='880' r='26' fill='none' stroke='${pale}' stroke-width='8'/>`
  s += `<circle cx='1276' cy='880' r='7' fill='${pale}'/><circle cx='1636' cy='880' r='7' fill='${pale}'/>`
  // 箱内物件（X 光显形：亮描边 + 半透明填充）
  const item = (d: string, op = 0.16) => `<path d='${d}' fill='${pale}' fill-opacity='${op}' stroke='${pale}' stroke-width='5' stroke-linejoin='round'/>`
  // 笔记本电脑（左上，屏幕+键盘+触控板）
  s += item('M1252 452 h196 v132 h-196 Z', 0.2)
  s += `<rect x='1272' y='472' width='156' height='92' fill='none' stroke='${dim}' stroke-width='3.5'/>`
  s += `<path d='M1240 584 h220 l18 26 h-256 Z' fill='${pale}' fill-opacity='0.28' stroke='${pale}' stroke-width='5' stroke-linejoin='round'/>`
  for (let c = 0; c < 7; c++) s += `<rect x='${1268 + c * 26}' y='592' width='17' height='7' fill='${dim}' opacity='0.65'/>`
  // 相机（右上：机身、镜头同心圆、取景器、快门）
  s += item('M1506 470 h168 v104 h-168 Z', 0.2)
  s += `<circle cx='1590' cy='522' r='42' fill='none' stroke='${pale}' stroke-width='6'/><circle cx='1590' cy='522' r='24' fill='${accent}' fill-opacity='0.35' stroke='${pale}' stroke-width='4'/><circle cx='1590' cy='522' r='9' fill='${pale}'/>`
  s += `<path d='M1548 470 l16 -26 h52 l16 26' fill='none' stroke='${pale}' stroke-width='5'/>`
  s += `<rect x='1518' y='446' width='34' height='18' rx='4' fill='${pale}' opacity='0.85'/>`
  // 保温杯（右中：杯身、杯盖、液面线）
  s += item('M1608 648 h72 l-8 168 h-56 Z', 0.22)
  s += `<rect x='1602' y='622' width='84' height='30' rx='8' fill='${pale}' fill-opacity='0.3' stroke='${pale}' stroke-width='5'/>`
  s += `<path d='M1618 706 q26 -12 52 0' stroke='${accent}' stroke-width='5' fill='none'/>`
  // 运动鞋（左下：鞋身、鞋底锯齿、鞋带孔）
  s += item('M1252 800 c-6 -44 22 -66 62 -74 l66 -34 c22 -10 40 2 52 24 l16 30 c44 6 66 22 66 54 Z', 0.2)
  s += `<path d='M1246 800 h274' stroke='${pale}' stroke-width='9' stroke-linecap='round'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${1270 + i * 42} 812 l10 16 l10 -16' stroke='${dim}' stroke-width='4' fill='none'/>`
  for (let i = 0; i < 4; i++) {
    s += `<circle cx='${1378 + i * 24}' cy='${706 + i * 12}' r='6' fill='${pale}'/>`
    s += `<path d='M${1378 + i * 24} ${706 + i * 12} l34 20' stroke='${dim}' stroke-width='4'/>`
  }
  // 线缆卷 + 充电头（中下）
  for (const r of [52, 38, 24]) s += `<circle cx='1478' cy='742' r='${r}' fill='none' stroke='${pale}' stroke-width='5' opacity='${r === 52 ? 0.95 : 0.6}'/>`
  s += `<path d='M1526 776 q44 26 30 58' stroke='${pale}' stroke-width='5' fill='none'/>`
  s += `<rect x='1536' y='828' width='44' height='40' rx='9' fill='${pale}' fill-opacity='0.3' stroke='${pale}' stroke-width='5'/>`
  s += `<path d='M1548 828 v-18 M1568 828 v-18' stroke='${pale}' stroke-width='6' stroke-linecap='round'/>`
  // 钥匙串（左中：钥匙圈 + 两把钥匙）
  s += `<circle cx='1306' cy='664' r='26' fill='none' stroke='${pale}' stroke-width='5'/>`
  s += `<path d='M1324 682 l52 62 M1362 726 l20 -4 M1372 738 l20 -4' stroke='${pale}' stroke-width='7' stroke-linecap='round' fill='none'/>`
  s += `<path d='M1292 688 l-16 76 M1278 736 h22 M1276 754 h22' stroke='${dim}' stroke-width='6' stroke-linecap='round' fill='none'/>`
  // 标注引线（等宽小字）
  const tag = (x: number, y: number, tx: number, ty: number, text: string, anchor = 'start') =>
    `<path d='M${x} ${y} L${tx} ${ty}' stroke='${accent}' stroke-width='2.5' stroke-dasharray='6 6' opacity='0.8'/><circle cx='${x}' cy='${y}' r='5' fill='${accent}'/><text x='${tx + (anchor === 'start' ? 10 : -10)}' y='${ty + 7}' font-family='monospace' font-size='25' fill='${accent}' text-anchor='${anchor}'>${text}</text>`
  s += tag(1350, 452, 1206, 330, 'LAPTOP', 'end')
  s += tag(1632, 492, 1740, 330, 'CAMERA')
  s += tag(1380, 760, 1206, 952, 'SHOES', 'end')
  return uri(W, H, s)
}

// ── 2. hy-01-aurora-glass：真极光雪原 ─────────────────────────────
// 极光帘幕（带竖直射线）+ 雪山 + 针叶林 + 冰湖倒影 + 亮窗小屋 + 雪地脚印。
export function auroraSnowArt(accent: string, warm: string): string {
  const W = 1080, H = 1920
  let s = ''
  s += `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#050D1C'/><stop offset='0.55' stop-color='#0A2233'/><stop offset='1' stop-color='#10333B'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  s += stars(0, 0, W, 900, 105, 41)
  // 月亮（右上，带环形山）
  s += `<circle cx='918' cy='196' r='56' fill='#F2EEDC'/><circle cx='896' cy='178' r='11' fill='#DDD6BC'/><circle cx='938' cy='218' r='8' fill='#DDD6BC'/><circle cx='928' cy='168' r='6' fill='#DDD6BC'/>`
  // 极光帘幕：三条色带 + 沿带垂下的射线
  const curtain = (baseY: number, amp: number, color: string, op: number, seed: number, rayN: number) => {
    const rnd = seeded(seed)
    let top = `M-40 ${baseY}`
    const pts: Array<[number, number]> = []
    for (let x = -40; x <= W + 40; x += 80) {
      const y = baseY + Math.sin((x / W) * Math.PI * 1.6 + seed) * amp
      pts.push([x, y])
      top += ` L${x} ${r1(y)}`
    }
    let d = top
    for (let i = pts.length - 1; i >= 0; i--) d += ` L${pts[i][0]} ${r1(pts[i][1] + 190 + Math.sin(i * 1.3) * 46)}`
    let g = `<path d='${d} Z' fill='${color}' opacity='${op}'/>`
    for (let i = 0; i < rayN; i++) {
      const x = rnd() * W
      const y = baseY + Math.sin((x / W) * Math.PI * 1.6 + seed) * amp
      const len = 150 + rnd() * 190
      g += `<line x1='${r1(x)}' y1='${r1(y + 6)}' x2='${r1(x - 14)}' y2='${r1(y + len)}' stroke='${color}' stroke-width='${r1(3 + rnd() * 7)}' opacity='${r1(op * (0.5 + rnd() * 0.9))}' stroke-linecap='round'/>`
    }
    return g
  }
  s += curtain(150, 90, accent, 0.30, 2, 52)
  s += curtain(300, 110, '#3ECF9E', 0.22, 5, 44)
  s += curtain(470, 80, '#7FD8C8', 0.13, 9, 32)
  // 远雪山（雪帽 + 山脊阴影）
  s += `<path d='M0 1020 L190 800 L330 930 L520 740 L700 920 L860 790 L1080 960 L1080 1920 L0 1920 Z' fill='#16303E'/>`
  for (const [x, y, w] of [[190, 800, 92], [520, 740, 110], [860, 790, 96]] as const) {
    s += `<path d='M${x - w} ${y + w * 0.82} L${x} ${y} L${x + w} ${y + w * 0.82} L${x + w * 0.42} ${y + w * 0.6} L${x + w * 0.1} ${y + w * 0.86} L${x - w * 0.3} ${y + w * 0.58} Z' fill='#E8F1F2' opacity='0.92'/>`
  }
  s += `<path d='M520 740 L700 920 L600 1020 L470 900 Z' fill='#0E2634' opacity='0.7'/>`
  // 近山坡 + 针叶林带
  s += `<path d='M0 1160 Q300 1060 600 1120 Q880 1176 1080 1108 L1080 1920 L0 1920 Z' fill='#0C2430'/>`
  const rndF = seeded(73)
  for (let x = -30; x < W + 40; x += 74) s += pine(x + rndF() * 26, 1210 + rndF() * 40, 170 + rndF() * 130, '#081A24')
  for (let x = -10; x < W + 40; x += 108) s += pine(x + rndF() * 34, 1290 + rndF() * 36, 220 + rndF() * 150, '#0A2029')
  // 冰湖（深色冰面 + 极光倒影条纹 + 裂纹）
  s += `<path d='M0 1300 Q360 1252 720 1292 Q940 1316 1080 1296 L1080 1600 Q700 1652 320 1618 Q120 1600 0 1612 Z' fill='#0E2E3A'/>`
  const rndI = seeded(97)
  for (let i = 0; i < 32; i++) {
    const x = 60 + rndI() * 940, y = 1330 + rndI() * 240, len = 40 + rndI() * 150
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + len)}' y2='${r1(y)}' stroke='${rndI() > 0.4 ? accent : '#BFE3DE'}' stroke-width='${r1(3 + rndI() * 5)}' opacity='${r1(0.14 + rndI() * 0.4)}' stroke-linecap='round'/>`
  }
  s += `<path d='M180 1470 L330 1420 L430 1496 L610 1448 M330 1420 L380 1540 M610 1448 L700 1552' stroke='#CFE8E4' stroke-width='3' fill='none' opacity='0.4'/>`
  // 湖边小屋（右：木墙、雪顶、暖窗、烟囱烟、门口灯、柴堆）
  const cx = 742, cy = 1168
  s += `<rect x='${cx}' y='${cy}' width='238' height='158' fill='#2A1E16'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='${cx}' y1='${cy + 26 + i * 30}' x2='${cx + 238}' y2='${cy + 26 + i * 30}' stroke='#1C130C' stroke-width='5'/>`
  s += `<path d='M${cx - 34} ${cy + 6} L${cx + 119} ${cy - 104} L${cx + 272} ${cy + 6} Z' fill='#3A2A1C'/>`
  s += `<path d='M${cx - 34} ${cy + 6} L${cx + 119} ${cy - 104} L${cx + 272} ${cy + 6} L${cx + 232} ${cy + 6} L${cx + 119} ${cy - 76} L${cx + 6} ${cy + 6} Z' fill='#EDF4F4'/>`
  s += `<rect x='${cx + 176}' y='${cy - 92}' width='34' height='66' fill='#241811'/>`
  s += `<path d='M${cx + 192} ${cy - 104} q-26 -34 4 -58 q34 -26 16 -62' stroke='#D8E6E6' stroke-width='13' fill='none' stroke-linecap='round' opacity='0.55'/>`
  s += `<rect x='${cx + 34}' y='${cy + 44}' width='62' height='62' fill='${warm}'/><path d='M${cx + 65} ${cy + 44} v62 M${cx + 34} ${cy + 75} h62' stroke='#2A1E16' stroke-width='6'/>`
  s += `<rect x='${cx + 140}' y='${cy + 40}' width='58' height='118' fill='#1E140D'/><circle cx='${cx + 186}' cy='${cy + 102}' r='6' fill='${warm}'/>`
  s += `<circle cx='${cx + 128}' cy='${cy + 30}' r='10' fill='${warm}'/><circle cx='${cx + 128}' cy='${cy + 30}' r='30' fill='${warm}' opacity='0.22'/>`
  for (let i = 0; i < 6; i++) {
    s += `<circle cx='${cx - 58 + (i % 3) * 34}' cy='${cy + 128 - Math.floor(i / 3) * 30}' r='15' fill='#4A3520' stroke='#2A1E16' stroke-width='4'/>`
  }
  // 前景雪原 + 脚印 + 雪光点
  s += `<path d='M0 1612 Q320 1560 640 1606 Q900 1642 1080 1600 L1080 1920 L0 1920 Z' fill='#E9F1F1'/>`
  s += `<path d='M0 1706 Q360 1656 720 1700 Q940 1726 1080 1700 L1080 1920 L0 1920 Z' fill='#DCE9EA'/>`
  const rndS = seeded(113)
  for (let i = 0; i < 36; i++) {
    s += `<circle cx='${r1(rndS() * W)}' cy='${r1(1640 + rndS() * 250)}' r='${r1(1.6 + rndS() * 2.6)}' fill='#FFFFFF' opacity='${r1(0.4 + rndS() * 0.6)}'/>`
  }
  for (let i = 0; i < 7; i++) {
    const x = 806 - i * 52, y = 1360 + i * 62
    s += `<ellipse cx='${x + (i % 2 ? 26 : -8)}' cy='${y}' rx='17' ry='9' fill='#B9D2D4' transform='rotate(-24 ${x} ${y})'/>`
  }
  // 两侧前景大松框景
  s += pine(38, 1560, 640, '#06161F')
  s += pine(1052, 1500, 560, '#06161F')
  s += pine(112, 1600, 430, '#081D28')
  return uri(W, H, s)
}

// ── 3. hy-chrome-liquid：液态铬滴落入金属池 ───────────────────────
// 拉丝金属背板 + 铬滴（银色渐变分带/高光/暗反射）+ 皇冠水花 + 涟漪池面。
export function chromeDropArt(beam: string): string {
  const W = 1080, H = 1080
  let s = ''
  s += `<defs><linearGradient id='chrome' x1='0' y1='0' x2='1' y2='0'>`
  s += `<stop offset='0' stop-color='#5B6672'/><stop offset='0.22' stop-color='#E9EEF3'/><stop offset='0.42' stop-color='#8B96A3'/>`
  s += `<stop offset='0.58' stop-color='#F7FAFC'/><stop offset='0.76' stop-color='#6E7A87'/><stop offset='1' stop-color='#C7D0DA'/></linearGradient>`
  s += `<linearGradient id='pool' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#39434E'/><stop offset='0.4' stop-color='#141A20'/><stop offset='1' stop-color='#05080B'/></linearGradient></defs>`
  // 拉丝背板：竖向细线 + 两道横缝 + 铆钉
  const rndB = seeded(17)
  for (let x = 0; x < W; x += 7) {
    s += `<line x1='${x}' y1='0' x2='${x}' y2='1080' stroke='#FFFFFF' stroke-width='1' opacity='${r1(0.015 + rndB() * 0.05)}'/>`
  }
  s += `<line x1='0' y1='742' x2='1080' y2='742' stroke='${beam}' stroke-width='2' opacity='0.35'/>`
  for (const [x, y] of [[52, 52], [1028, 52], [52, 700], [1028, 700]] as const) {
    s += `<circle cx='${x}' cy='${y}' r='13' fill='#232B33' stroke='${beam}' stroke-width='2.5'/><path d='M${x - 8} ${y} h16' stroke='${beam}' stroke-width='3'/>`
  }
  // 金属池：椭圆池面 + 池沿高光 + 倒影波纹
  s += `<ellipse cx='640' cy='892' rx='470' ry='132' fill='url(#pool)'/>`
  s += `<ellipse cx='640' cy='892' rx='470' ry='132' fill='none' stroke='${beam}' stroke-width='3' opacity='0.55'/>`
  s += `<path d='M196 856 Q640 768 1084 856' stroke='#E9EEF3' stroke-width='5' fill='none' opacity='0.5'/>`
  const rndP = seeded(29)
  for (let i = 0; i < 42; i++) {
    const y = 820 + rndP() * 150
    const half = 430 * Math.sqrt(Math.max(0, 1 - ((y - 892) / 132) ** 2))
    const x = 640 - half + rndP() * half * 1.4
    const len = 30 + rndP() * 130
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + len)}' y2='${r1(y)}' stroke='${rndP() > 0.5 ? '#D7DEE6' : beam}' stroke-width='${r1(2 + rndP() * 3.5)}' opacity='${r1(0.12 + rndP() * 0.4)}' stroke-linecap='round'/>`
  }
  // 涟漪同心椭圆（落点 640,862）
  for (const [rx, ry, op] of [[120, 30, 0.85], [196, 50, 0.6], [286, 74, 0.42], [386, 100, 0.26]] as const) {
    s += `<ellipse cx='640' cy='862' rx='${rx}' ry='${ry}' fill='none' stroke='#E9EEF3' stroke-width='4' opacity='${op}'/>`
  }
  // 皇冠水花：尖刺 + 刺尖小滴
  let crown = 'M520 862'
  const spikes: Array<[number, number]> = []
  for (let i = 0; i <= 10; i++) {
    const x = 520 + i * 24
    const peak = 862 - (86 - Math.abs(i - 5) * 11)
    spikes.push([x + 12, peak])
    crown += ` L${x + 12} ${peak} L${x + 24} 862`
  }
  s += `<path d='${crown} Z' fill='url(#chrome)' opacity='0.96'/>`
  for (const [x, y] of spikes) s += `<circle cx='${x}' cy='${y - 20}' r='${r1(7 + (x % 5))}' fill='url(#chrome)'/>`
  s += `<path d='M540 850 Q640 796 740 850' stroke='#FFFFFF' stroke-width='6' fill='none' opacity='0.75'/>`
  // 主铬滴（右上大滴，带拉长颈与卫星小滴）
  const drop = (cx: number, topY: number, w: number, h: number) => {
    const d = `M${cx} ${topY} C${cx + w * 0.16} ${topY + h * 0.34} ${cx + w / 2} ${topY + h * 0.58} ${cx + w / 2} ${topY + h * 0.74} A${w / 2} ${h * 0.26} 0 1 1 ${cx - w / 2} ${topY + h * 0.74} C${cx - w / 2} ${topY + h * 0.58} ${cx - w * 0.16} ${topY + h * 0.34} ${cx} ${topY} Z`
    let g = `<path d='${d}' fill='url(#chrome)'/>`
    g += `<path d='M${r1(cx - w * 0.3)} ${r1(topY + h * 0.42)} C${r1(cx - w * 0.42)} ${r1(topY + h * 0.62)} ${r1(cx - w * 0.36)} ${r1(topY + h * 0.82)} ${r1(cx - w * 0.18)} ${r1(topY + h * 0.92)}' stroke='#FFFFFF' stroke-width='${r1(w * 0.055)}' fill='none' stroke-linecap='round' opacity='0.9'/>`
    g += `<ellipse cx='${r1(cx - w * 0.22)}' cy='${r1(topY + h * 0.6)}' rx='${r1(w * 0.09)}' ry='${r1(h * 0.13)}' fill='#FFFFFF' opacity='0.85' transform='rotate(-18 ${r1(cx - w * 0.22)} ${r1(topY + h * 0.6)})'/>`
    g += `<path d='M${r1(cx + w * 0.14)} ${r1(topY + h * 0.9)} Q${cx} ${r1(topY + h * 0.99)} ${r1(cx - w * 0.3)} ${r1(topY + h * 0.9)}' stroke='#2B333C' stroke-width='${r1(w * 0.04)}' fill='none' opacity='0.55'/>`
    return g
  }
  s += `<path d='M640 128 C636 210 644 268 640 340' stroke='url(#chrome)' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += drop(640, 300, 330, 430)
  s += drop(872, 470, 96, 128)
  s += drop(428, 560, 64, 88)
  s += drop(918, 660, 44, 60)
  s += drop(356, 700, 36, 50)
  // 滴下方的池面倒影（拉长亮斑）
  s += `<ellipse cx='640' cy='918' rx='86' ry='20' fill='#E9EEF3' opacity='0.34'/>`
  s += `<ellipse cx='640' cy='946' rx='54' ry='13' fill='#E9EEF3' opacity='0.2'/>`
  return uri(W, H, s)
}

// ── 4. hy-glass-aurora：棱镜折射静物 ──────────────────────────────
// 暗房桌面：一束白光从左射入三棱镜，右侧扇出光谱打在白卡上；玻璃球/烧杯陪衬。
export function prismArt(warm: string, teal: string): string {
  const W = 1080, H = 1920
  let s = ''
  // 背景墙板竖缝 + 桌面（透视线）
  for (let x = 90; x < W; x += 180) s += `<line x1='${x}' y1='0' x2='${x}' y2='1310' stroke='#FFFFFF' stroke-width='2' opacity='0.05'/>`
  s += `<path d='M0 1310 L1080 1310 L1080 1920 L0 1920 Z' fill='#0D1620'/>`
  s += `<line x1='0' y1='1310' x2='1080' y2='1310' stroke='${teal}' stroke-width='3' opacity='0.4'/>`
  for (const [x1, x2] of [[120, -160], [420, 240], [720, 660], [980, 1080]] as const) {
    s += `<line x1='${x1}' y1='1310' x2='${x2}' y2='1920' stroke='#FFFFFF' stroke-width='2' opacity='0.06'/>`
  }
  for (const y of [1420, 1560, 1730]) s += `<line x1='0' y1='${y}' x2='1080' y2='${y}' stroke='#FFFFFF' stroke-width='2' opacity='0.05'/>`
  // 左侧光源：窗缝 + 灯座
  s += `<rect x='0' y='800' width='26' height='190' fill='#FFF6DE'/>`
  s += `<rect x='26' y='786' width='16' height='218' fill='#1B2836'/>`
  // 入射白光束（梯形，带尘埃）
  s += `<path d='M42 838 L404 928 L404 1006 L42 956 Z' fill='#FFF3D0' opacity='0.30'/>`
  s += `<path d='M42 866 L404 950 L404 982 L42 928 Z' fill='#FFF9E8' opacity='0.42'/>`
  const rndD = seeded(53)
  for (let i = 0; i < 70; i++) {
    const t = rndD()
    const x = 60 + t * 330
    const y = 852 + t * 92 + (rndD() - 0.5) * (86 - t * 30)
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rndD() * 2.6)}' fill='#FFF3D0' opacity='${r1(0.3 + rndD() * 0.7)}'/>`
  }
  // 三棱镜（立在木座上）：三个面不同明度 + 棱边高光 + 内部折射线
  s += `<path d='M300 1310 L640 1310 L606 1246 L334 1246 Z' fill='#2A1E14'/>`
  s += `<path d='M334 1246 L606 1246 L592 1272 L348 1272 Z' fill='#3A2A1C'/>`
  s += `<path d='M470 760 L640 1246 L470 1246 Z' fill='#BFE3DE' opacity='0.30'/>`
  s += `<path d='M470 760 L300 1246 L470 1246 Z' fill='#8FC8C2' opacity='0.22'/>`
  s += `<path d='M470 760 L640 1246 L300 1246 Z' fill='none' stroke='#EAF6F4' stroke-width='6' stroke-linejoin='round'/>`
  s += `<line x1='470' y1='760' x2='470' y2='1246' stroke='#EAF6F4' stroke-width='3' opacity='0.55'/>`
  s += `<path d='M404 966 L536 966 L500 1120' stroke='#FFF3D0' stroke-width='7' fill='none' opacity='0.8'/>`
  s += `<path d='M436 850 L470 760 L512 872' stroke='#FFFFFF' stroke-width='5' fill='none' opacity='0.65'/>`
  // 出射光谱扇（离散色带，物理折射）打到右侧白卡
  const bands: Array<[string, number, number]> = [
    ['#D9534A', 884, 936], ['#E08A3C', 936, 984], [warm, 984, 1030],
    ['#7FB069', 1030, 1076], [teal, 1076, 1122], ['#4A7FA5', 1122, 1170]
  ]
  for (const [color, y1, y2] of bands) {
    s += `<path d='M528 1002 L918 ${y1} L918 ${y2} L528 1026 Z' fill='${color}' opacity='0.52'/>`
  }
  // 白卡（承光屏，木夹 + 支架）与卡上光谱条
  s += `<rect x='918' y='806' width='128' height='500' rx='8' fill='#F4EFE2'/>`
  s += `<rect x='918' y='806' width='128' height='500' rx='8' fill='none' stroke='#C9BFA4' stroke-width='4'/>`
  bands.forEach(([color, y1, y2], i) => {
    s += `<rect x='918' y='${y1}' width='128' height='${y2 - y1}' fill='${color}' opacity='${0.78 - i * 0.04}'/>`
  })
  s += `<rect x='962' y='770' width='40' height='44' rx='6' fill='#3A2A1C'/>`
  s += `<path d='M982 1306 L982 1420 M982 1420 L920 1506 M982 1420 L1044 1506' stroke='#241811' stroke-width='13' stroke-linecap='round' fill='none'/>`
  // 桌面陪衬：玻璃球（左）+ 烧杯（右下）+ 焦散光纹
  s += `<circle cx='196' cy='1216' r='86' fill='#BFE3DE' opacity='0.20'/>`
  s += `<circle cx='196' cy='1216' r='86' fill='none' stroke='#EAF6F4' stroke-width='4' opacity='0.8'/>`
  s += `<ellipse cx='162' cy='1172' rx='26' ry='15' fill='#FFFFFF' opacity='0.85' transform='rotate(-32 162 1172)'/>`
  s += `<path d='M128 1268 Q196 1306 264 1268' stroke='${teal}' stroke-width='5' fill='none' opacity='0.7'/>`
  s += `<ellipse cx='196' cy='1322' rx='96' ry='16' fill='#000000' opacity='0.45'/>`
  s += `<path d='M742 1130 h108 l-12 176 h-84 Z' fill='#BFE3DE' opacity='0.16' stroke='#EAF6F4' stroke-width='4' stroke-linejoin='round'/>`
  s += `<path d='M750 1206 h92 l-6 100 h-80 Z' fill='${teal}' opacity='0.4'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='826' y1='${1160 + i * 34}' x2='846' y2='${1160 + i * 34}' stroke='#EAF6F4' stroke-width='3.5' opacity='0.75'/>`
  const rndC = seeded(67)
  for (let i = 0; i < 26; i++) {
    const x = 300 + rndC() * 560, y = 1340 + rndC() * 130
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(24 + rndC() * 40)} ${r1(-8 + rndC() * 16)} ${r1(58 + rndC() * 70)} 0' stroke='${rndC() > 0.5 ? warm : teal}' stroke-width='3.5' fill='none' opacity='${r1(0.16 + rndC() * 0.4)}'/>`
  }
  s += `<ellipse cx='470' cy='1336' rx='210' ry='24' fill='#000000' opacity='0.5'/>`
  return uri(W, H, s)
}

// ── 5. hy-liquid-glass：雾面玻璃窗 ────────────────────────────────
// 木框窗 + 雾面凝露/水痕，手指擦开的清晰区露出屋顶、路灯与月亮；窗台马克杯与盆栽。
export function frostWindowArt(teal: string, warm: string): string {
  const W = 1080, H = 1350
  let s = ''
  // 墙面（深色，带细纹）
  const rndW = seeded(19)
  for (let i = 0; i < 90; i++) {
    const x = rndW() * W, y = rndW() * H
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 26 + rndW() * 60)}' y2='${r1(y)}' stroke='#FFFFFF' stroke-width='1.5' opacity='${r1(0.02 + rndW() * 0.04)}'/>`
  }
  // 窗外夜景（先画全景，再被雾面覆盖，只在擦开区透出）
  s += `<defs><linearGradient id='night' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0B2036'/><stop offset='1' stop-color='#17404A'/></linearGradient>`
  s += `<clipPath id='win'><rect x='150' y='150' width='780' height='860'/></clipPath>`
  s += `<clipPath id='wipe'><path d='M470 330 C620 250 830 330 856 520 C880 700 730 860 560 866 C420 870 330 740 344 580 C354 462 396 372 470 330 Z'/></clipPath></defs>`
  s += `<g clip-path='url(#win)'>`
  s += `<rect x='150' y='150' width='780' height='860' fill='url(#night)'/>`
  s += stars(150, 150, 930, 620, 90, 23)
  s += `<circle cx='800' cy='262' r='44' fill='#F2EEDC'/><circle cx='782' cy='246' r='9' fill='#DDD6BC'/>`
  // 远楼与屋顶剪影 + 亮窗
  s += `<path d='M150 1010 L150 760 L300 700 L300 1010 Z M300 1010 L300 820 L470 748 L640 820 L640 1010 Z M640 1010 L640 726 L790 660 L930 726 L930 1010 Z' fill='#081826'/>`
  const rndL = seeded(31)
  for (let i = 0; i < 34; i++) {
    const x = 180 + rndL() * 700, y = 730 + rndL() * 240
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='17' height='23' fill='${rndL() > 0.35 ? warm : '#9FC6C2'}' opacity='${r1(0.45 + rndL() * 0.55)}'/>`
  }
  // 路灯（擦开区内）
  s += `<path d='M612 1010 L612 700 M612 700 q52 -6 66 34' stroke='#050F18' stroke-width='15' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='684' cy='752' r='24' fill='${warm}'/><circle cx='684' cy='752' r='62' fill='${warm}' opacity='0.20'/>`
  s += `<path d='M656 728 h56 l-10 -22 h-36 Z' fill='#050F18'/>`
  // 雨丝（只在清晰区明显）
  const rndR = seeded(37)
  for (let i = 0; i < 60; i++) {
    const x = 170 + rndR() * 740, y = 170 + rndR() * 800
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x - 9)}' y2='${r1(y + 42)}' stroke='#CFE8E4' stroke-width='2.5' opacity='${r1(0.14 + rndR() * 0.3)}'/>`
  }
  s += '</g>'
  // 雾面层：整窗半透明白雾，擦开区用 evenodd 挖洞
  s += `<path d='M150 150 h780 v860 h-780 Z M470 330 C620 250 830 330 856 520 C880 700 730 860 560 866 C420 870 330 740 344 580 C354 462 396 372 470 330 Z' fill='#DCE9E8' fill-opacity='0.66' fill-rule='evenodd'/>`
  // 擦痕边缘：手指弧线
  s += `<path d='M470 330 C620 250 830 330 856 520 C880 700 730 860 560 866 C420 870 330 740 344 580 C354 462 396 372 470 330 Z' fill='none' stroke='#F4FAF8' stroke-width='7' opacity='0.55'/>`
  s += `<path d='M420 420 C540 330 760 380 800 540' stroke='#F4FAF8' stroke-width='16' fill='none' stroke-linecap='round' opacity='0.28'/>`
  s += `<path d='M400 640 C480 780 680 820 790 700' stroke='#F4FAF8' stroke-width='14' fill='none' stroke-linecap='round' opacity='0.22'/>`
  // 凝露水珠 + 滑落水痕（避开擦开区中心，密度随位置变化）
  const rndN = seeded(43)
  for (let i = 0; i < 340; i++) {
    const x = 162 + rndN() * 756, y = 162 + rndN() * 836
    const dx = (x - 600) / 270, dy = (y - 600) / 300
    if (dx * dx + dy * dy < 0.92) continue
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.6 + rndN() * 4.6)}' fill='#FFFFFF' opacity='${r1(0.3 + rndN() * 0.6)}'/>`
  }
  for (let i = 0; i < 26; i++) {
    const x = 190 + rndN() * 700
    const y = 200 + rndN() * 520
    const dx = (x - 600) / 270, dy = (y - 600) / 300
    if (dx * dx + dy * dy < 1.05) continue
    const len = 60 + rndN() * 170
    s += `<path d='M${r1(x)} ${r1(y)} q${r1((rndN() - 0.5) * 16)} ${r1(len / 2)} 0 ${r1(len)}' stroke='#FFFFFF' stroke-width='${r1(3 + rndN() * 3)}' fill='none' opacity='${r1(0.3 + rndN() * 0.4)}' stroke-linecap='round'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(y + len)}' r='${r1(4.5 + rndN() * 3.5)}' fill='#FFFFFF' opacity='0.8'/>`
  }
  // 窗框：外框、十字中梃、把手、合页
  s += `<rect x='118' y='118' width='844' height='924' fill='none' stroke='#3A2A1C' stroke-width='34'/>`
  s += `<rect x='118' y='118' width='844' height='924' fill='none' stroke='#5A4230' stroke-width='6' opacity='0.8'/>`
  s += `<line x1='540' y1='135' x2='540' y2='1025' stroke='#3A2A1C' stroke-width='26'/>`
  s += `<line x1='135' y1='580' x2='945' y2='580' stroke='#3A2A1C' stroke-width='26'/>`
  s += `<rect x='562' y='636' width='20' height='92' rx='10' fill='#C9A15E'/>`
  s += `<circle cx='572' cy='636' r='17' fill='#8A6D3A'/>`
  for (const y of [240, 880]) s += `<rect x='126' y='${y}' width='30' height='64' rx='6' fill='#8A6D3A'/>`
  // 窗台 + 马克杯（热气）+ 盆栽
  s += `<rect x='84' y='1042' width='912' height='40' rx='8' fill='#4A3520'/>`
  s += `<rect x='84' y='1042' width='912' height='12' fill='#6B5138'/>`
  s += `<rect x='196' y='966' width='86' height='76' rx='12' fill='${teal}'/>`
  s += `<path d='M282 984 q44 6 38 30 q-6 22 -38 18' fill='none' stroke='${teal}' stroke-width='13'/>`
  s += `<path d='M220 940 q-12 -28 2 -52 M252 940 q-12 -28 2 -52' stroke='#FFFFFF' stroke-width='7' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += `<path d='M796 1042 l14 -72 h96 l14 72 Z' fill='#B4622F'/>`
  s += `<rect x='802' y='954' width='112' height='22' rx='6' fill='#96501F'/>`
  const leaf = (x: number, y: number, rot: number, len: number) =>
    `<path d='M0 0 Q${len * 0.32} ${-len * 0.4} 0 ${-len} Q${-len * 0.32} ${-len * 0.4} 0 0 Z' fill='#3E6B45' transform='translate(${x} ${y}) rotate(${rot})'/>`
  s += leaf(858, 958, 0, 118) + leaf(858, 958, -38, 96) + leaf(858, 958, 38, 96) + leaf(858, 958, -68, 72) + leaf(858, 958, 68, 72)
  return uri(W, H, s)
}

// ── 6. st-glossy-3d：无线耳机产品渲染 ─────────────────────────────
// 摄影棚拱门背景 + 展台 + 打开的充电仓 + 两只耳机（耳塞/网面/柄/触点）+ 接触阴影。
export function earbudsArt(body: string, accent: string): string {
  const W = 1080, H = 1350
  let s = ''
  // 棚景：大拱门 + 地面 + 淡点阵
  s += `<path d='M190 1010 L190 430 A350 350 0 0 1 890 430 L890 1010 Z' fill='#E7E0F2'/>`
  s += `<path d='M190 1010 L190 430 A350 350 0 0 1 890 430 L890 1010' fill='none' stroke='#CFC2E4' stroke-width='5'/>`
  s += `<line x1='60' y1='1010' x2='1020' y2='1010' stroke='#C9BCDD' stroke-width='4'/>`
  for (let x = 110; x <= 970; x += 72) for (let y = 150; y <= 950; y += 72) {
    s += `<circle cx='${x}' cy='${y}' r='3' fill='#8B7BB5' opacity='0.16'/>`
  }
  // 展台（圆柱：台面椭圆 + 侧面）
  s += `<path d='M300 880 L780 880 L780 1010 A240 44 0 0 1 300 1010 Z' fill='#D8CCEC'/>`
  s += `<ellipse cx='540' cy='880' rx='240' ry='44' fill='#F1EAF9'/>`
  s += `<ellipse cx='540' cy='880' rx='240' ry='44' fill='none' stroke='#C4B4DE' stroke-width='4'/>`
  // 仓体接触阴影
  s += `<ellipse cx='540' cy='884' rx='216' ry='34' fill='#4A3E66' opacity='0.28'/>`
  // 打开的仓盖（后仰，内衬 + 凹槽）
  s += `<g transform='rotate(-14 540 560)'><rect x='356' y='356' width='368' height='236' rx='86' fill='${body}'/>`
  s += `<rect x='386' y='384' width='308' height='180' rx='64' fill='#FFFFFF' opacity='0.55'/>`
  s += `<ellipse cx='466' cy='474' rx='56' ry='72' fill='#B9A8D8' opacity='0.65'/>`
  s += `<ellipse cx='614' cy='474' rx='56' ry='72' fill='#B9A8D8' opacity='0.65'/>`
  s += `<path d='M392 420 Q540 372 688 420' stroke='#FFFFFF' stroke-width='13' fill='none' stroke-linecap='round' opacity='0.8'/></g>`
  // 铰链
  s += `<rect x='452' y='566' width='176' height='30' rx='15' fill='#9A86C4'/>`
  // 仓体（圆角方盒：正面高光带、底部收暗、指示灯、仓内耳机井）
  s += `<rect x='330' y='584' width='420' height='300' rx='96' fill='${body}'/>`
  s += `<path d='M330 680 a96 96 0 0 1 96 -96 h228 a96 96 0 0 1 96 96 v20 h-420 Z' fill='#FFFFFF' opacity='0.38'/>`
  s += `<path d='M330 796 h420 v-8 a96 96 0 0 1 -96 96 h-228 a96 96 0 0 1 -96 -96 Z' fill='#6E5B99' opacity='0.30'/>`
  s += `<ellipse cx='452' cy='624' rx='62' ry='30' fill='#8F7AB8' opacity='0.75'/>`
  s += `<ellipse cx='628' cy='624' rx='62' ry='30' fill='#8F7AB8' opacity='0.75'/>`
  s += `<path d='M382 640 Q420 606 500 618' stroke='#FFFFFF' stroke-width='15' fill='none' stroke-linecap='round' opacity='0.85'/>`
  s += `<circle cx='540' cy='756' r='13' fill='${accent}'/><circle cx='540' cy='756' r='30' fill='${accent}' opacity='0.25'/>`
  s += `<rect x='492' y='852' width='96' height='17' rx='8' fill='#6E5B99' opacity='0.55'/>`
  // 耳机（左耳悬浮左上，右耳悬浮右上，镜像）
  const bud = (cx: number, cy: number, flip: number, rot: number) => {
    let g = `<g transform='translate(${cx} ${cy}) rotate(${rot}) scale(${flip} 1)'>`
    g += `<ellipse cx='6' cy='196' rx='72' ry='17' fill='#4A3E66' opacity='0.20'/>`
    // 柄
    g += `<path d='M18 30 L44 30 L52 168 a21 21 0 0 1 -42 0 Z' fill='#FBFAFD'/>`
    g += `<path d='M44 30 L52 168 a21 21 0 0 1 -20 21 L30 30 Z' fill='#DCD2EE'/>`
    // 腔体
    g += `<path d='M-58 -6 a72 68 0 1 1 128 22 a60 56 0 0 1 -52 44 l-34 0 a64 60 0 0 1 -42 -66 Z' fill='#FBFAFD'/>`
    g += `<path d='M30 -66 a72 68 0 0 1 40 82 a60 56 0 0 1 -52 44 l-6 0 a86 84 0 0 0 18 -126 Z' fill='#E4DBF2'/>`
    // 耳塞（硅胶头 + 网面）
    g += `<path d='M-58 -18 a34 30 0 1 1 6 58 a30 26 0 0 1 -26 -18 a30 28 0 0 1 20 -40 Z' fill='${accent}'/>`
    g += `<ellipse cx='-66' cy='10' rx='17' ry='21' fill='#8F3B4D' opacity='0.85'/>`
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      g += `<circle cx='${-74 + c * 8}' cy='${2 + r * 9}' r='2.2' fill='#FFFFFF' opacity='0.75'/>`
    }
    // 高光 + 触点 + 麦克风孔
    g += `<path d='M-34 -52 Q6 -76 40 -58' stroke='#FFFFFF' stroke-width='13' fill='none' stroke-linecap='round'/>`
    g += `<circle cx='24' cy='168' r='6' fill='#C9A15E'/><circle cx='42' cy='168' r='6' fill='#C9A15E'/>`
    g += `<circle cx='34' cy='86' r='5' fill='#8B7BB5'/>`
    g += '</g>'
    return g
  }
  s += bud(238, 452, 1, -14)
  s += bud(848, 400, -1, 12)
  // 声波弧（从耳机向外，三道渐淡）
  for (const [cx, cy, dir] of [[238, 452, -1], [848, 400, 1]] as const) {
    for (let i = 0; i < 3; i++) {
      const r = 108 + i * 44
      s += `<path d='M${cx + dir * r * 0.72} ${cy - r * 0.7} A${r} ${r} 0 0 1 ${cx + dir * r * 0.72} ${cy + r * 0.7}' stroke='${accent}' stroke-width='9' fill='none' stroke-linecap='round' opacity='${0.55 - i * 0.16}' transform='rotate(${dir > 0 ? 0 : 180} ${cx} ${cy})'/>`
    }
  }
  return uri(W, H, s)
}

// ── 7. tech-glass-aurora：玻璃温室 ────────────────────────────────
// 拱形玻璃穹顶（窗格/门/屋脊）+ 室内植物 + 石板路 + 喷壶 + 花圃与篱笆。
export function greenhouseArt(accent: string, leaf: string): string {
  const W = 1000, H = 1000
  let s = ''
  s += `<defs><linearGradient id='gsky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#DCEEF7'/><stop offset='1' stop-color='#F2F6EC'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#gsky)'/>`
  // 太阳 + 云
  s += `<circle cx='872' cy='128' r='54' fill='#F2C230'/><circle cx='872' cy='128' r='78' fill='#F2C230' opacity='0.22'/>`
  const cloud = (x: number, y: number, k: number) =>
    `<g fill='#FFFFFF' opacity='0.92'><ellipse cx='${x}' cy='${y}' rx='${74 * k}' ry='${30 * k}'/><ellipse cx='${x + 52 * k}' cy='${y + 8 * k}' rx='${56 * k}' ry='${24 * k}'/><ellipse cx='${x - 56 * k}' cy='${y + 10 * k}' rx='${48 * k}' ry='${20 * k}'/></g>`
  s += cloud(210, 128, 1) + cloud(612, 88, 0.72)
  // 远树线 + 草地
  const rndT = seeded(59)
  for (let x = -20; x < W + 30; x += 64) s += pine(x + rndT() * 24, 742, 150 + rndT() * 110, '#9DBE9B', 0.75)
  s += `<path d='M0 730 Q300 688 600 722 Q830 748 1000 716 L1000 1000 L0 1000 Z' fill='#B9D6A4'/>`
  s += `<path d='M0 830 Q340 792 680 826 Q880 846 1000 824 L1000 1000 L0 1000 Z' fill='#9CC488'/>`
  // 温室主体（右：拱顶 + 直墙，玻璃面淡蓝，白色框格）
  const gx = 430, gw = 500, gy = 300, gh = 452
  s += `<path d='M${gx} ${gy + gh} L${gx} ${gy + 190} A${gw / 2} 190 0 0 1 ${gx + gw} ${gy + 190} L${gx + gw} ${gy + gh} Z' fill='#CFE9F2' opacity='0.72'/>`
  // 室内植物（先于框格画，透过玻璃可见）：大叶、藤蔓、盆栽排
  const bigLeaf = (x: number, y: number, rot: number, len: number, color: string) =>
    `<path d='M0 0 Q${len * 0.36} ${-len * 0.42} 0 ${-len} Q${-len * 0.36} ${-len * 0.42} 0 0 Z' fill='${color}' transform='translate(${x} ${y}) rotate(${rot})'/>`
  s += bigLeaf(540, 752, -24, 210, leaf) + bigLeaf(560, 752, 6, 248, '#4A7A4C') + bigLeaf(584, 752, 34, 196, leaf)
  s += bigLeaf(842, 752, -30, 186, '#4A7A4C') + bigLeaf(862, 752, 2, 224, leaf) + bigLeaf(884, 752, 30, 172, '#5C8A52')
  // 番茄藤：弯茎 + 叶 + 红果
  s += `<path d='M700 752 C676 640 726 560 698 452' stroke='#4A7A4C' stroke-width='9' fill='none'/>`
  for (const [x, y, rot] of [[688, 640, -52], [716, 572, 48], [692, 500, -44]] as const) s += bigLeaf(x, y, rot, 92, '#5C8A52')
  for (const [x, y] of [[668, 606], [730, 540], [676, 474], [718, 648]] as const) {
    s += `<circle cx='${x}' cy='${y}' r='17' fill='#D9534A'/><path d='M${x - 8} ${y - 16} q8 -9 16 0' stroke='#4A7A4C' stroke-width='5' fill='none'/>`
  }
  // 育苗盆排
  for (let i = 0; i < 4; i++) {
    const x = 486 + i * 66
    s += `<path d='M${x} 752 l7 -44 h44 l7 44 Z' fill='#B4622F'/>`
    s += bigLeaf(x + 29, 712, -22, 52, leaf) + bigLeaf(x + 29, 712, 20, 58, '#5C8A52')
  }
  // 玻璃反光斜带
  s += `<path d='M${gx + 66} ${gy + gh} L${gx + 252} ${gy + 60} L${gx + 330} ${gy + 60} L${gx + 168} ${gy + gh} Z' fill='#FFFFFF' opacity='0.30'/>`
  s += `<path d='M${gx + 356} ${gy + gh} L${gx + 452} ${gy + 190} L${gx + 492} ${gy + 210} L${gx + 420} ${gy + gh} Z' fill='#FFFFFF' opacity='0.22'/>`
  // 框格：拱肋、竖梃、横档、屋脊 finial
  for (let i = 0; i <= 5; i++) {
    const x = gx + (gw / 5) * i
    const topY = gy + 190 - Math.sqrt(Math.max(0, 190 ** 2 - (x - (gx + gw / 2)) ** 2 * (190 / (gw / 2)) ** 2)) * 0.98
    s += `<line x1='${r1(x)}' y1='${r1(Math.min(topY, gy + 196))}' x2='${r1(x)}' y2='${gy + gh}' stroke='#F7FAF7' stroke-width='9'/>`
  }
  for (const y of [gy + 190, gy + 320, gy + gh]) {
    s += `<line x1='${gx}' y1='${y}' x2='${gx + gw}' y2='${y}' stroke='#F7FAF7' stroke-width='9'/>`
  }
  s += `<path d='M${gx} ${gy + 190} A${gw / 2} 190 0 0 1 ${gx + gw} ${gy + 190}' fill='none' stroke='#F7FAF7' stroke-width='11'/>`
  s += `<path d='M${gx + 62} ${gy + 190} A${gw / 2 - 62} 152 0 0 1 ${gx + gw - 62} ${gy + 190}' fill='none' stroke='#F7FAF7' stroke-width='6' opacity='0.8'/>`
  s += `<circle cx='${gx + gw / 2}' cy='${gy - 6}' r='15' fill='${accent}'/><line x1='${gx + gw / 2}' y1='${gy + 8}' x2='${gx + gw / 2}' y2='${gy + 34}' stroke='#F7FAF7' stroke-width='8'/>`
  // 门（中：门框、把手、门内小径）
  s += `<rect x='646' y='540' width='108' height='212' fill='#EAF4EF' opacity='0.85' stroke='#F7FAF7' stroke-width='9'/>`
  s += `<line x1='700' y1='540' x2='700' y2='752' stroke='#F7FAF7' stroke-width='6'/>`
  s += `<circle cx='686' cy='652' r='8' fill='${accent}'/><circle cx='714' cy='652' r='8' fill='${accent}'/>`
  // 石板路（从门口向左下）+ 花圃 + 篱笆
  const stones: Array<[number, number, number]> = [[700, 792, 62], [636, 840, 74], [548, 886, 86], [440, 926, 98]]
  for (const [x, y, w] of stones) {
    s += `<ellipse cx='${x}' cy='${y}' rx='${w}' ry='${r1(w * 0.3)}' fill='#E3DCC8' stroke='#C9BFA4' stroke-width='4'/>`
  }
  for (let x = 36; x < 400; x += 46) {
    s += `<path d='M${x} 884 v-76 l13 -18 l13 18 v76 Z' fill='#EFE7D2' stroke='#C9BFA4' stroke-width='3'/>`
  }
  s += `<line x1='30' y1='830' x2='410' y2='830' stroke='#C9BFA4' stroke-width='7'/>`
  const rndFl = seeded(71)
  for (let i = 0; i < 40; i++) {
    const x = 40 + rndFl() * 900, y = 856 + rndFl() * 120
    const color = ['#E08A9B', '#F2C230', '#FFFFFF', accent][i % 4]
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(5 + rndFl() * 5)}' fill='${color}'/><line x1='${r1(x)}' y1='${r1(y + 6)}' x2='${r1(x)}' y2='${r1(y + 24)}' stroke='#5C8A52' stroke-width='3.5'/>`
  }
  // 喷壶（右下）
  s += `<path d='M846 906 h104 l-10 74 h-84 Z' fill='${accent}'/>`
  s += `<path d='M846 922 L776 878 l-14 24 L842 952 Z' fill='${accent}'/>`
  s += `<ellipse cx='764' cy='890' rx='17' ry='26' fill='#2E6E8E' transform='rotate(38 764 890)'/>`
  s += `<path d='M862 906 q36 -44 72 0' stroke='${accent}' stroke-width='13' fill='none'/>`
  for (let i = 0; i < 8; i++) {
    s += `<circle cx='${724 - i * 13}' cy='${916 + (i % 3) * 15}' r='4.5' fill='#7FB8D8' opacity='0.85'/>`
  }
  // 飞鸟
  const bird = (x: number, y: number, k: number) =>
    `<path d='M${x - 24 * k} ${y} Q${x - 7 * k} ${y - 14 * k} ${x} ${y} Q${x + 7 * k} ${y - 14 * k} ${x + 24 * k} ${y}' stroke='#3E5A4A' stroke-width='${3.2 * k}' fill='none' stroke-linecap='round'/>`
  s += bird(330, 236, 1) + bird(414, 278, 0.72)
  return uri(W, H, s)
}

// ── 8. tech-quantum-grid：量子计算机吊灯 ──────────────────────────
// 稀释制冷机层叠金盘 + 同轴线缆束 + 连接器 + 底部量子芯片，实验室机柜作背景。
export function quantumChandelierArt(accent: string): string {
  const W = 1000, H = 1000
  const gold = '#D9A441', goldD = '#9A6E22', steel = '#8FA3B5'
  let s = ''
  // 背景机柜（左后，淡）+ 地面反光
  for (let i = 0; i < 3; i++) {
    const x = 56 + i * 128
    s += `<rect x='${x}' y='470' width='112' height='430' rx='10' fill='#0A1420' stroke='${accent}' stroke-opacity='0.28' stroke-width='2.5'/>`
    for (let r = 0; r < 7; r++) {
      s += `<rect x='${x + 14}' y='${494 + r * 56}' width='84' height='38' rx='6' fill='#0E1E2E'/>`
      s += `<circle cx='${x + 30}' cy='${513 + r * 56}' r='5' fill='${r % 3 === 0 ? '#F2C230' : accent}' opacity='0.85'/>`
      s += `<line x1='${x + 46}' y1='${513 + r * 56}' x2='${x + 88}' y2='${513 + r * 56}' stroke='${steel}' stroke-width='4' opacity='0.5'/>`
    }
  }
  s += `<line x1='0' y1='900' x2='1000' y2='900' stroke='${accent}' stroke-width='2.5' opacity='0.35'/>`
  const rndG = seeded(83)
  for (let i = 0; i < 30; i++) {
    const x = 480 + rndG() * 480, y = 916 + rndG() * 64
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 30 + rndG() * 90)}' y2='${r1(y)}' stroke='${gold}' stroke-width='3' opacity='${r1(0.1 + rndG() * 0.3)}' stroke-linecap='round'/>`
  }
  // 顶部制冷机筒体 + 法兰 + 管线
  const cx = 722
  s += `<rect x='${cx - 196}' y='66' width='392' height='96' rx='20' fill='#16222E' stroke='${steel}' stroke-width='3'/>`
  s += `<rect x='${cx - 196}' y='138' width='392' height='24' fill='${goldD}'/>`
  for (let i = 0; i < 9; i++) s += `<circle cx='${cx - 160 + i * 40}' cy='150' r='7' fill='#5E430F'/>`
  s += `<path d='M${cx - 120} 66 C${cx - 120} 18 ${cx - 40} 14 ${cx - 30} 66 M${cx + 90} 66 C${cx + 90} 22 ${cx + 160} 20 ${cx + 168} 66' stroke='${steel}' stroke-width='13' fill='none'/>`
  s += `<circle cx='${cx - 30}' cy='52' r='17' fill='#16222E' stroke='${accent}' stroke-width='3.5'/><path d='M${cx - 30} 52 L${cx - 18} 40' stroke='${accent}' stroke-width='4'/>`
  // 层叠金盘（五层，逐层收窄）+ 支撑杆 + 盘面螺栓/接口
  const plates: Array<[number, number]> = [[218, 196], [206, 330], [192, 462], [172, 588], [148, 706]]
  for (const [hw, y] of plates) {
    s += `<path d='M${cx - hw} ${y} h${hw * 2} v20 a${hw} 26 0 0 1 ${-hw * 2} 0 Z' fill='${gold}'/>`
    s += `<ellipse cx='${cx}' cy='${y}' rx='${hw}' ry='25' fill='#EDBE62'/>`
    s += `<ellipse cx='${cx}' cy='${y}' rx='${hw * 0.72}' ry='17' fill='none' stroke='${goldD}' stroke-width='3' opacity='0.7'/>`
    for (let i = 0; i < 7; i++) {
      const bx = cx - hw + 30 + (i * (hw * 2 - 60)) / 6
      s += `<circle cx='${r1(bx)}' cy='${r1(y + 8)}' r='5.5' fill='${goldD}'/>`
    }
  }
  for (const dx of [-196, -70, 70, 196]) {
    s += `<line x1='${cx + dx}' y1='196' x2='${cx + dx * 0.72}' y2='726' stroke='${steel}' stroke-width='8' opacity='0.85'/>`
  }
  // 同轴线缆束：从顶盘垂到各层，带连接器小筒
  const rndCbl = seeded(89)
  for (let i = 0; i < 26; i++) {
    const x0 = cx - 180 + rndCbl() * 360
    const layer = plates[1 + Math.floor(rndCbl() * 4)]
    const x1 = cx + (x0 - cx) * (layer[0] / 218) + (rndCbl() - 0.5) * 40
    const bend = (rndCbl() - 0.5) * 90
    s += `<path d='M${r1(x0)} 210 C${r1(x0 + bend)} ${r1((210 + layer[1]) / 2)} ${r1(x1 - bend)} ${r1((210 + layer[1]) / 2)} ${r1(x1)} ${layer[1] - 6}' stroke='${i % 4 === 0 ? accent : steel}' stroke-width='${r1(3 + rndCbl() * 3.5)}' fill='none' opacity='${r1(0.45 + rndCbl() * 0.5)}'/>`
    s += `<rect x='${r1(x1 - 8)}' y='${layer[1] - 30}' width='16' height='26' rx='4' fill='${goldD}'/>`
  }
  // 底部量子芯片：金盒 + 引线键合 + 悬挂架
  s += `<path d='M${cx - 60} 726 L${cx - 44} 792 M${cx + 60} 726 L${cx + 44} 792' stroke='${steel}' stroke-width='9'/>`
  s += `<rect x='${cx - 86}' y='792' width='172' height='86' rx='12' fill='${gold}'/>`
  s += `<rect x='${cx - 86}' y='792' width='172' height='86' rx='12' fill='none' stroke='${goldD}' stroke-width='4'/>`
  s += `<rect x='${cx - 40}' y='814' width='80' height='42' rx='6' fill='#2A1E08'/>`
  for (let i = 0; i < 6; i++) {
    s += `<path d='M${cx - 40 + i * 16} 814 q-14 -16 -30 -18 M${cx - 40 + i * 16} 856 q-14 14 -30 16' stroke='#EDBE62' stroke-width='2.6' fill='none'/>`
  }
  s += `<circle cx='${cx}' cy='835' r='11' fill='${accent}'/>`
  // 层级标注引线
  const tag = (x: number, y: number, tx: number, text: string) =>
    `<path d='M${x} ${y} L${tx} ${y}' stroke='${accent}' stroke-width='2.5' stroke-dasharray='6 6' opacity='0.8'/><circle cx='${x}' cy='${y}' r='5' fill='${accent}'/><text x='${tx - 10}' y='${y + 7}' font-family='monospace' font-size='23' fill='${accent}' text-anchor='end'>${text}</text>`
  s += tag(cx - 218, 206, 452, 'STAGE 1')
  s += tag(cx - 192, 472, 452, 'STAGE 3')
  s += tag(cx - 86, 835, 452, 'QPU')
  return uri(W, H, s)
}

// ── 9. tech-circuit-ai：主板上的真芯片 ────────────────────────────
// 斜置 PCB：金色走线/过孔、大芯片（散热盖+引脚）、电容阵列、电阻排、丝印与安装孔。
export function chipBoardArt(accent: string): string {
  const W = 1000, H = 1000
  const gold = '#D9A441', silkscreen = '#DCE9F2'
  let s = ''
  s += `<g transform='rotate(-4 690 560)'>`
  // 板体 + 板边 + 安装孔
  s += `<rect x='420' y='170' width='540' height='740' rx='26' fill='#0B3542'/>`
  s += `<rect x='420' y='170' width='540' height='740' rx='26' fill='none' stroke='${accent}' stroke-width='3.5' opacity='0.75'/>`
  s += `<rect x='442' y='192' width='496' height='696' rx='18' fill='none' stroke='${silkscreen}' stroke-width='2' opacity='0.28'/>`
  for (const [x, y] of [[468, 218], [912, 218], [468, 862], [912, 862]] as const) {
    s += `<circle cx='${x}' cy='${y}' r='17' fill='#06222B' stroke='${gold}' stroke-width='5'/><circle cx='${x}' cy='${y}' r='6' fill='${gold}'/>`
  }
  // 金色走线：正交折线 + 过孔（程序化，避开芯片区粗略）
  const rndT = seeded(101)
  for (let i = 0; i < 44; i++) {
    let x = 462 + rndT() * 456, y = 212 + rndT() * 656
    if (x > 540 && x < 850 && y > 330 && y < 660) { x = 462 + rndT() * 70 }
    let d = `M${r1(x)} ${r1(y)}`
    const segs = 2 + Math.floor(rndT() * 3)
    for (let k = 0; k < segs; k++) {
      if (k % 2 === 0) x += (rndT() - 0.5) * 260
      else y += (rndT() - 0.5) * 220
      x = Math.max(456, Math.min(924, x)); y = Math.max(206, Math.min(874, y))
      d += ` L${r1(x)} ${r1(y)}`
    }
    s += `<path d='${d}' stroke='${gold}' stroke-width='${r1(3 + rndT() * 3)}' fill='none' opacity='${r1(0.4 + rndT() * 0.55)}' stroke-linejoin='round'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='7' fill='none' stroke='${gold}' stroke-width='3.5'/>`
  }
  // 大芯片：基板、引脚四边、散热盖、盖面蚀刻
  const chipX = 566, chipY = 356, chipS = 258
  for (let i = 0; i < 13; i++) {
    const p = chipX + 14 + i * ((chipS - 28) / 12)
    s += `<rect x='${r1(p - 6)}' y='${chipY - 30}' width='12' height='32' fill='${gold}'/>`
    s += `<rect x='${r1(p - 6)}' y='${chipY + chipS - 2}' width='12' height='32' fill='${gold}'/>`
    const q = chipY + 14 + i * ((chipS - 28) / 12)
    s += `<rect x='${chipX - 30}' y='${r1(q - 6)}' width='32' height='12' fill='${gold}'/>`
    s += `<rect x='${chipX + chipS - 2}' y='${r1(q - 6)}' width='32' height='12' fill='${gold}'/>`
  }
  s += `<rect x='${chipX}' y='${chipY}' width='${chipS}' height='${chipS}' rx='16' fill='#123C2E'/>`
  s += `<rect x='${chipX}' y='${chipY}' width='${chipS}' height='${chipS}' rx='16' fill='none' stroke='${gold}' stroke-width='3' opacity='0.8'/>`
  s += `<rect x='${chipX + 34}' y='${chipY + 34}' width='${chipS - 68}' height='${chipS - 68}' rx='12' fill='#9AA7B4'/>`
  s += `<path d='M${chipX + 34} ${chipY + 92} h${chipS - 68} M${chipX + 34} ${chipY + chipS - 92} h${chipS - 68}' stroke='#77828E' stroke-width='4'/>`
  s += `<text x='${chipX + chipS / 2}' y='${chipY + chipS / 2 + 30}' font-family='monospace' font-size='86' font-weight='700' fill='#3E4A56' text-anchor='middle'>AI</text>`
  s += `<circle cx='${chipX + 58}' cy='${chipY + 58}' r='10' fill='none' stroke='#3E4A56' stroke-width='4'/>`
  s += `<path d='M${chipX + 44} ${chipY + chipS - 44} l34 -34 M${chipX + chipS - 44} ${chipY + 44} l-34 34' stroke='#C3CCD6' stroke-width='9' stroke-linecap='round'/>`
  // 电容阵列（圆柱：顶面椭圆+十字压痕+侧面）
  const cap = (x: number, y: number, r: number, h: number, color: string) =>
    `<path d='M${x - r} ${y} v${h} a${r} ${r * 0.34} 0 0 0 ${r * 2} 0 v${-h} Z' fill='${color}'/><ellipse cx='${x}' cy='${y}' rx='${r}' ry='${r * 0.34}' fill='#C3CCD6'/><path d='M${x - r * 0.55} ${y} h${r * 1.1} M${x} ${y - r * 0.2} v${r * 0.4}' stroke='#77828E' stroke-width='3.5'/>`
  s += cap(500, 286, 30, 62, '#1D4E6B') + cap(872, 282, 34, 72, '#1D4E6B') + cap(884, 700, 30, 62, '#5B3A6E')
  s += cap(498, 706, 26, 54, '#5B3A6E') + cap(880, 806, 24, 48, '#1D4E6B')
  // 电阻排 + 小芯片 + 晶振
  for (let i = 0; i < 6; i++) {
    const x = 478 + i * 8, y = 420 + i * 44
    s += `<rect x='${x}' y='${y}' width='46' height='20' rx='6' fill='#2A2A2E' stroke='${silkscreen}' stroke-opacity='0.4' stroke-width='2'/>`
    s += `<rect x='${x + 8}' y='${y}' width='7' height='20' fill='#D9534A'/><rect x='${x + 20}' y='${y}' width='7' height='20' fill='${gold}'/>`
  }
  s += `<rect x='836' y='420' width='88' height='128' rx='8' fill='#1A1E24' stroke='${silkscreen}' stroke-opacity='0.45' stroke-width='2.5'/>`
  for (let i = 0; i < 6; i++) {
    s += `<rect x='820' y='${434 + i * 20}' width='17' height='8' fill='${gold}'/><rect x='923' y='${434 + i * 20}' width='17' height='8' fill='${gold}'/>`
  }
  s += `<ellipse cx='686' cy='716' rx='58' ry='34' fill='#C3CCD6'/><ellipse cx='686' cy='716' rx='58' ry='34' fill='none' stroke='#77828E' stroke-width='4'/>`
  s += `<text x='686' y='726' font-family='monospace' font-size='24' fill='#3E4A56' text-anchor='middle'>XTAL</text>`
  // 内存插槽（底部两条）
  for (const y of [806, 848]) {
    s += `<rect x='540' y='${y}' width='300' height='24' rx='6' fill='#0E2A33' stroke='${silkscreen}' stroke-opacity='0.5' stroke-width='2.5'/>`
    for (let i = 0; i < 18; i++) s += `<rect x='${552 + i * 16}' y='${y + 5}' width='8' height='14' fill='${gold}' opacity='0.85'/>`
  }
  // 丝印标注
  const silk = (x: number, y: number, t: string) =>
    `<text x='${x}' y='${y}' font-family='monospace' font-size='25' fill='${silkscreen}' opacity='0.85'>${t}</text>`
  s += silk(566, 330, 'U1') + silk(836, 406, 'U7') + silk(470, 404, 'R12') + silk(838, 250, 'C7') + silk(540, 792, 'DIMM A')
  s += `<rect x='556' y='340' width='278' height='278' fill='none' stroke='${silkscreen}' stroke-width='2' stroke-dasharray='10 8' opacity='0.4'/>`
  s += '</g>'
  return uri(W, H, s)
}

// ── 10. trend-liquid-blob：熔岩灯 ─────────────────────────────────
// 玻璃锥瓶里蜡团升降 + 金属底座/开关/电源线 + 书堆、绿植与墙上海报。
export function lavaLampArt(blob: string, blob2: string, ink: string): string {
  const W = 1080, H = 1920
  let s = ''
  // 墙面：海报框 + 挂钟
  s += `<rect x='726' y='300' width='252' height='340' fill='#FFFFFF' stroke='${ink}' stroke-width='7'/>`
  s += `<circle cx='852' cy='428' r='72' fill='${blob2}'/><path d='M774 600 Q852 512 930 600 Z' fill='${blob}'/>`
  s += `<rect x='766' y='566' width='172' height='15' fill='${ink}'/><rect x='766' y='594' width='112' height='12' fill='${ink}' opacity='0.5'/>`
  s += `<circle cx='196' cy='356' r='86' fill='#FFFFFF' stroke='${ink}' stroke-width='7'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    s += `<line x1='${r1(196 + Math.cos(a) * 66)}' y1='${r1(356 + Math.sin(a) * 66)}' x2='${r1(196 + Math.cos(a) * 76)}' y2='${r1(356 + Math.sin(a) * 76)}' stroke='${ink}' stroke-width='5'/>`
  }
  s += `<path d='M196 356 L196 300 M196 356 L238 382' stroke='${ink}' stroke-width='9' stroke-linecap='round'/>`
  s += `<circle cx='196' cy='356' r='10' fill='${ink}'/>`
  // 桌面 + 桌脚 + 地毯
  s += `<rect x='70' y='1420' width='940' height='34' rx='8' fill='#8A6D4A'/>`
  s += `<path d='M130 1454 L106 1600 M950 1454 L974 1600' stroke='#6B5138' stroke-width='22' stroke-linecap='round'/>`
  s += `<ellipse cx='540' cy='1646' rx='440' ry='66' fill='${blob2}' opacity='0.35'/>`
  s += `<ellipse cx='540' cy='1646' rx='330' ry='46' fill='${blob}' opacity='0.3'/>`
  // 灯座光晕（桌面上的一圈暖光）
  s += `<ellipse cx='440' cy='1426' rx='300' ry='42' fill='${blob}' opacity='0.35'/>`
  // 熔岩灯：底座锥体、开关、玻璃瓶（蜡团裁剪在瓶内）、顶盖
  const lx = 440
  s += `<defs><clipPath id='vessel'><path d='M${lx - 74} 470 L${lx + 74} 470 L${lx + 168} 1180 Q${lx} 1226 ${lx - 168} 1180 Z'/></clipPath></defs>`
  s += `<path d='M${lx - 168} 1180 L${lx + 168} 1180 L${lx + 216} 1420 L${lx - 216} 1420 Z' fill='#3E4A56'/>`
  s += `<path d='M${lx - 168} 1180 L${lx + 168} 1180 L${lx + 184} 1264 L${lx - 184} 1264 Z' fill='#55636F'/>`
  s += `<path d='M${lx - 120} 1206 L${lx - 168} 1406' stroke='#E9EEF3' stroke-width='16' stroke-linecap='round' opacity='0.5'/>`
  s += `<circle cx='${lx + 96}' cy='1346' r='21' fill='${ink}'/><circle cx='${lx + 96}' cy='1346' r='8' fill='${blob}'/>`
  s += `<path d='M${lx + 210} 1408 C${lx + 330} 1460 ${lx + 360} 1390 ${lx + 470} 1436' stroke='${ink}' stroke-width='11' fill='none' stroke-linecap='round'/>`
  s += `<rect x='${lx + 462}' y='1418' width='40' height='52' rx='9' fill='${ink}'/>`
  // 瓶内液体 + 蜡团（大小不一，带高光与小气泡）
  s += `<g clip-path='url(#vessel)'>`
  s += `<rect x='${lx - 190}' y='440' width='380' height='800' fill='${blob2}' opacity='0.30'/>`
  const wax: Array<[number, number, number, number, string]> = [
    [lx - 60, 1130, 118, 92, blob], [lx + 84, 1096, 92, 76, blob], [lx - 6, 952, 74, 96, blob],
    [lx - 88, 806, 56, 72, blob], [lx + 66, 726, 48, 62, blob], [lx - 18, 612, 38, 52, blob],
    [lx + 30, 520, 26, 36, blob]
  ]
  for (const [x, y, rx, ry, color] of wax) {
    s += `<path d='M${x - rx} ${y} C${x - rx} ${y - ry} ${x - rx * 0.3} ${y - ry * 1.24} ${x} ${y - ry * 1.24} C${x + rx * 0.4} ${y - ry * 1.24} ${x + rx} ${y - ry * 0.7} ${x + rx} ${y} C${x + rx} ${y + ry * 0.72} ${x + rx * 0.4} ${y + ry} ${x} ${y + ry} C${x - rx * 0.5} ${y + ry} ${x - rx} ${y + ry * 0.66} ${x - rx} ${y} Z' fill='${color}'/>`
    s += `<ellipse cx='${r1(x - rx * 0.36)}' cy='${r1(y - ry * 0.52)}' rx='${r1(rx * 0.24)}' ry='${r1(ry * 0.16)}' fill='#FFFFFF' opacity='0.55' transform='rotate(-24 ${r1(x - rx * 0.36)} ${r1(y - ry * 0.52)})'/>`
  }
  const rndBb = seeded(103)
  for (let i = 0; i < 84; i++) {
    s += `<circle cx='${r1(lx - 130 + rndBb() * 260)}' cy='${r1(500 + rndBb() * 660)}' r='${r1(2.4 + rndBb() * 5.4)}' fill='#FFFFFF' opacity='${r1(0.3 + rndBb() * 0.55)}'/>`
  }
  s += '</g>'
  s += `<path d='M${lx - 74} 470 L${lx + 74} 470 L${lx + 168} 1180 Q${lx} 1226 ${lx - 168} 1180 Z' fill='none' stroke='#B9CBD2' stroke-width='7' stroke-linejoin='round'/>`
  s += `<path d='M${lx - 52} 520 L${lx - 118} 1120' stroke='#FFFFFF' stroke-width='17' stroke-linecap='round' opacity='0.5'/>`
  s += `<path d='M${lx - 88} 470 h176 l-20 -92 h-136 Z' fill='#3E4A56'/>`
  s += `<path d='M${lx - 62} 392 h124' stroke='#E9EEF3' stroke-width='10' stroke-linecap='round' opacity='0.55'/>`
  // 地毯纹样 + 踢脚线
  for (const [rx, ry] of [[440, 66], [386, 56], [330, 46], [262, 36]] as const) {
    s += `<ellipse cx='540' cy='1646' rx='${rx}' ry='${ry}' fill='none' stroke='#FFFFFF' stroke-width='4' opacity='0.35'/>`
  }
  s += `<rect x='0' y='1568' width='1080' height='16' fill='${ink}' opacity='0.14'/>`
  // 桌面陪衬：书堆（左）+ 绿植（右）
  const book = (x: number, y: number, w: number, color: string) =>
    `<rect x='${x}' y='${y}' width='${w}' height='44' rx='7' fill='${color}'/><rect x='${x + 14}' y='${y + 9}' width='${w - 28}' height='26' fill='#FFFDF4'/><rect x='${x}' y='${y}' width='17' height='44' fill='${ink}' opacity='0.35'/>`
  s += book(96, 1376, 252, blob2) + book(116, 1332, 216, '#E08A9B') + book(140, 1288, 172, blob)
  s += `<path d='M856 1420 l16 -96 h112 l16 96 Z' fill='#B4622F'/><rect x='862' y='1306' width='124' height='26' rx='7' fill='#96501F'/>`
  const leaf2 = (x: number, y: number, rot: number, len: number) =>
    `<path d='M0 0 Q${len * 0.34} ${-len * 0.42} 0 ${-len} Q${-len * 0.34} ${-len * 0.42} 0 0 Z' fill='#3E6B45' transform='translate(${x} ${y}) rotate(${rot})'/>`
  s += leaf2(924, 1312, 0, 176) + leaf2(924, 1312, -40, 142) + leaf2(924, 1312, 40, 142) + leaf2(924, 1312, -72, 104) + leaf2(924, 1312, 72, 104)
  return uri(W, H, s)
}

// ── 11. hy-data-pane：交易所复盘大屏 ──────────────────────────────
// 大屏 K 线（红涨绿跌）+ 量柱 + 示例行情走马灯 + 前景交易员剪影与桌面显示器。
export function tradingScreenArt(up: string, accent: string): string {
  const W = 1080, H = 1080
  const down = '#2FA36B'
  let s = ''
  // 大厅背景：吊顶灯带
  for (const y of [64, 116]) {
    s += `<rect x='90' y='${y}' width='900' height='10' rx='5' fill='${accent}' opacity='${y === 64 ? 0.5 : 0.28}'/>`
  }
  // 大屏框 + 屏面网格
  s += `<rect x='72' y='300' width='936' height='520' rx='22' fill='#0A1626' stroke='${accent}' stroke-width='4' stroke-opacity='0.65'/>`
  s += `<rect x='96' y='324' width='888' height='472' fill='#0D1E33'/>`
  for (let x = 96; x <= 984; x += 74) s += `<line x1='${x}' y1='324' x2='${x}' y2='796' stroke='${accent}' stroke-width='1.5' opacity='0.14'/>`
  for (let y = 324; y <= 796; y += 59) s += `<line x1='96' y1='${y}' x2='984' y2='${y}' stroke='${accent}' stroke-width='1.5' opacity='0.14'/>`
  // K 线（随机游走，红涨绿跌）+ 均线
  const rndK = seeded(107)
  let price = 560
  const closes: Array<[number, number]> = []
  const candles: string[] = []
  for (let i = 0; i < 34; i++) {
    const x = 126 + i * 25
    const open = price
    const drift = -7 + Math.sin(i * 0.55) * 16
    price = Math.max(386, Math.min(668, price + drift + (rndK() - 0.5) * 44))
    const close = price
    const hi = Math.min(open, close) - 8 - rndK() * 26
    const lo = Math.max(open, close) + 8 + rndK() * 26
    const color = close <= open ? up : down
    candles.push(`<line x1='${x + 8}' y1='${r1(hi)}' x2='${x + 8}' y2='${r1(lo)}' stroke='${color}' stroke-width='3.5'/><rect x='${x}' y='${r1(Math.min(open, close))}' width='16' height='${r1(Math.max(9, Math.abs(close - open)))}' fill='${color}'/>`)
    closes.push([x + 8, close])
    // 量柱
    const vol = 18 + rndK() * 58
    candles.push(`<rect x='${x}' y='${r1(788 - vol)}' width='16' height='${r1(vol)}' fill='${color}' opacity='0.55'/>`)
  }
  s += candles.join('')
  const ma = closes.filter((_, i) => i >= 4).map(([x], i, arr) => {
    const avg = closes.slice(i, i + 5).reduce((a, c) => a + c[1], 0) / 5
    return `${i === 0 ? 'M' : 'L'}${x} ${r1(avg)}`
  }).join(' ')
  s += `<path d='${ma}' stroke='#F2C230' stroke-width='4' fill='none' opacity='0.9'/>`
  s += `<line x1='96' y1='700' x2='984' y2='700' stroke='${accent}' stroke-width='2.5' opacity='0.5'/>`
  s += `<text x='112' y='362' font-family='monospace' font-size='26' fill='${accent}'>K-LINE · SAMPLE</text>`
  s += `<circle cx='946' cy='352' r='9' fill='${up}'/>`
  // 走马灯条（示例行情字样，防编造）
  s += `<rect x='72' y='836' width='936' height='52' fill='#0A1626' stroke='${accent}' stroke-opacity='0.5' stroke-width='2.5'/>`
  s += `<text x='96' y='872' font-family='monospace' font-size='28' letter-spacing='4' fill='${accent}'>SAMPLE DATA · REVIEW ONLY · SAMPLE DATA · REVIEW ONLY</text>`
  // 前景：桌面 + 显示器 + 交易员剪影
  s += `<rect x='0' y='972' width='1080' height='108' fill='#050B14'/>`
  const desk = (x: number, flip: number) => {
    let g = `<g transform='translate(${x} 0) scale(${flip} 1)'>`
    g += `<rect x='-118' y='930' width='150' height='66' rx='8' fill='#0A1626' stroke='${accent}' stroke-opacity='0.7' stroke-width='3'/>`
    const rndM = seeded(x)
    let px = -102, py = 978
    let d = `M${px} ${py}`
    for (let i = 0; i < 6; i++) { px += 20; py += (rndM() - 0.62) * 26; d += ` L${px} ${r1(py)}` }
    g += `<path d='${d}' stroke='${up}' stroke-width='4' fill='none'/>`
    g += `<path d='M-52 996 v22 M-86 1018 h68' stroke='#0A1626' stroke-width='11'/>`
    // 人：头 + 肩背 + 手臂
    g += `<circle cx='86' cy='902' r='37' fill='#050B14'/>`
    g += `<path d='M28 1080 C34 992 58 946 96 942 C140 946 162 996 168 1080 Z' fill='#050B14'/>`
    g += `<path d='M52 982 C10 990 -26 1002 -58 1014' stroke='#050B14' stroke-width='27' fill='none' stroke-linecap='round'/>`
    g += '</g>'
    return g
  }
  s += desk(238, 1) + desk(852, -1)
  return uri(W, H, s)
}

// ── 12. hy-ticket-glass：纸质现场票根 ─────────────────────────────
// 斜置副票 + 主票（齿孔/存根/条码/二维码块/印章）+ 舞台光束 + 人群手 + 纸屑。
export function ticketStubArt(coral: string, teal: string, amber: string): string {
  const W = 1080, H = 1920
  let s = ''
  // 舞台光束（自上两角斜射，实体色带低透明）
  s += `<path d='M60 0 L300 0 L760 1500 L420 1500 Z' fill='${amber}' opacity='0.10'/>`
  s += `<path d='M1020 0 L820 0 L360 1500 L660 1500 Z' fill='${teal}' opacity='0.10'/>`
  s += `<circle cx='180' cy='46' r='30' fill='${amber}' opacity='0.85'/><circle cx='900' cy='46' r='30' fill='${teal}' opacity='0.85'/>`
  // 纸屑（小矩形，随机旋转）
  const rndCf = seeded(109)
  const cfColors = [coral, teal, amber, '#F4EFE2']
  for (let i = 0; i < 70; i++) {
    const x = rndCf() * W, y = rndCf() * 1560
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(12 + rndCf() * 16)}' height='${r1(6 + rndCf() * 8)}' fill='${cfColors[i % 4]}' opacity='${r1(0.45 + rndCf() * 0.55)}' transform='rotate(${r1(rndCf() * 180)} ${r1(x)} ${r1(y)})'/>`
  }
  // 副票（后，斜置青色）
  s += `<g transform='rotate(9 540 920)'>`
  s += `<rect x='196' y='392' width='760' height='1060' rx='26' fill='${teal}'/>`
  s += `<rect x='196' y='392' width='760' height='1060' rx='26' fill='none' stroke='#0E3A3A' stroke-width='5' opacity='0.5'/>`
  for (let i = 0; i < 9; i++) s += `<rect x='252' y='${500 + i * 92}' width='${520 - (i % 3) * 130}' height='26' rx='13' fill='#FFFFFF' opacity='${0.34 - (i % 3) * 0.08}'/>`
  s += `<circle cx='830' cy='1320' r='74' fill='none' stroke='#FFFFFF' stroke-width='6' opacity='0.5'/>`
  s += '</g>'
  // 主票（奶油纸面）：投影、纸面、边框线、顶部色带
  s += `<rect x='128' y='330' width='844' height='1180' rx='28' fill='#000000' opacity='0.42'/>`
  s += `<rect x='110' y='306' width='844' height='1180' rx='28' fill='#F6EFDD'/>`
  s += `<rect x='110' y='306' width='844' height='1180' rx='28' fill='none' stroke='#D8C9A4' stroke-width='5'/>`
  s += `<path d='M110 334 a28 28 0 0 1 28 -28 h788 a28 28 0 0 1 28 28 v64 h-844 Z' fill='${coral}'/>`
  s += `<text x='532' y='366' font-family='monospace' font-size='34' letter-spacing='10' fill='#FFF6E8' text-anchor='middle'>LIVE MUSIC</text>`
  // 票面印刷细节：细线、座位格、印章
  for (const y of [700, 1036]) s += `<line x1='168' y1='${y}' x2='896' y2='${y}' stroke='#C9B98F' stroke-width='3' stroke-dasharray='12 10'/>`
  s += `<g transform='rotate(-13 812 560)'><circle cx='812' cy='560' r='86' fill='none' stroke='${coral}' stroke-width='7' opacity='0.85'/>`
  s += `<circle cx='812' cy='560' r='66' fill='none' stroke='${coral}' stroke-width='3.5' opacity='0.85'/>`
  s += `<text x='812' y='552' font-family='monospace' font-size='33' font-weight='700' fill='${coral}' text-anchor='middle'>ADMIT</text>`
  s += `<text x='812' y='594' font-family='monospace' font-size='33' font-weight='700' fill='${coral}' text-anchor='middle'>ONE</text></g>`
  // 齿孔线 + 两侧半圆缺口（缺口色随底色由模板 bg 近似，深藏青）
  s += `<line x1='110' y1='1116' x2='954' y2='1116' stroke='#B8A67C' stroke-width='6' stroke-dasharray='4 20' stroke-linecap='round'/>`
  s += `<circle cx='110' cy='1116' r='42' fill='#10182B'/><circle cx='954' cy='1116' r='42' fill='#10182B'/>`
  // 存根：条码 + 二维码块
  const rndBc = seeded(127)
  let bx = 176
  while (bx < 520) {
    const bw = 4 + rndBc() * 13
    if (rndBc() > 0.32) s += `<rect x='${r1(bx)}' y='1186' width='${r1(bw)}' height='158' fill='#23202A'/>`
    bx += bw + 4 + rndBc() * 7
  }
  s += `<text x='176' y='1386' font-family='monospace' font-size='27' letter-spacing='5' fill='#6B5F43'>HY-26041</text>`
  const qrX = 756, qrY = 1186, cell = 19
  s += `<rect x='${qrX - 14}' y='${qrY - 14}' width='${cell * 7 + 28}' height='${cell * 7 + 28}' fill='#FFFFFF' stroke='#C9B98F' stroke-width='3'/>`
  const rndQ = seeded(131)
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    const corner = (r < 3 && c < 3) || (r < 3 && c > 3) || (r > 3 && c < 3)
    if (corner ? (r % 2 === 0 || c % 2 === 0) : rndQ() > 0.52) {
      s += `<rect x='${qrX + c * cell}' y='${qrY + r * cell}' width='${cell - 2}' height='${cell - 2}' fill='#23202A'/>`
    }
  }
  // 挂绳与夹子（票顶）
  s += `<path d='M532 306 C500 190 380 140 300 60 M532 306 C566 190 690 140 772 60' stroke='${amber}' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<rect x='496' y='272' width='72' height='58' rx='12' fill='#3E4A56'/><circle cx='532' cy='301' r='14' fill='#C3CCD6'/>`
  // 人群剪影 + 举起的手（底部）
  s += `<path d='M0 1920 L0 1720 Q140 1660 280 1712 Q430 1652 580 1706 Q730 1650 880 1708 Q990 1668 1080 1716 L1080 1920 Z' fill='#050A16'/>`
  const hand = (x: number, topY: number, flip: number) => {
    let g = `<g transform='translate(${x} 0) scale(${flip} 1)'>`
    g += `<path d='M-17 1920 L-13 ${topY + 120} L17 ${topY + 120} L21 1920 Z' fill='#050A16'/>`
    g += `<ellipse cx='2' cy='${topY + 88}' rx='34' ry='46' fill='#050A16'/>`
    for (let i = 0; i < 4; i++) {
      g += `<rect x='${-30 + i * 19}' y='${topY + (i % 2) * 14}' width='15' height='66' rx='7' fill='#050A16'/>`
    }
    g += `<rect x='30' y='${topY + 62}' width='15' height='52' rx='7' fill='#050A16' transform='rotate(38 37 ${topY + 88})'/>`
    g += '</g>'
    return g
  }
  s += hand(150, 1560, 1) + hand(918, 1528, -1) + hand(540, 1608, 1)
  for (const [x, y, r] of [[300, 1746, 52], [716, 1758, 58], [90, 1780, 46], [1006, 1776, 50]] as const) {
    s += `<circle cx='${x}' cy='${y}' r='${r}' fill='#050A16'/>`
  }
  return uri(W, H, s)
}
