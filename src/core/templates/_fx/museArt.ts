// src/core/templates/_fx/museArt.ts
// Muse showcase 七张模板的 SVG 插画主体：每张一幅手写路径的场景图，
// 走 image 元素的 data URI 通道（Design JSON 可移植、导出/缩略图同源渲染）。
// 颜色以参数传入，取各模板默认 preset 的色板；preset 变体均在同一色族内，
// 保证换 preset 时插画不与底色/标题打架。# 在 data URI 中统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}

function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 松针簇：从枝端向外放射的短针线，带轻微下垂 */
function needleFan(cx: number, cy: number, r: number, color: string, seed: number, n = 26, spread = Math.PI * 1.15, base = -Math.PI / 2): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const a = base - spread / 2 + (spread * i) / (n - 1) + (rnd() - 0.5) * 0.14
    const len = r * (0.72 + rnd() * 0.42)
    const x2 = cx + Math.cos(a) * len
    const y2 = cy + Math.sin(a) * len + len * 0.16
    const mx = cx + Math.cos(a) * len * 0.55
    const my = cy + Math.sin(a) * len * 0.55
    s += `<path d='M${r1(cx)} ${r1(cy)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}' stroke='${color}' stroke-width='${r1(2.4 + rnd() * 1.8)}' fill='none' stroke-linecap='round' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
  }
  return s
}

/** 针叶树剪影：分层锯齿冠 + 树干，depth 越大越深 */
function pineTree(x: number, groundY: number, h: number, color: string, seed: number): string {
  const rnd = seeded(seed)
  const w = h * 0.42
  let d = `M${r1(x)} ${r1(groundY - h)}`
  const tiers = 6
  for (let i = 0; i < tiers; i++) {
    const ty = groundY - h + (h * 0.82 * (i + 1)) / tiers
    const tw = (w / 2) * (0.24 + (0.76 * (i + 1)) / tiers)
    d += ` L${r1(x + tw)} ${r1(ty)} L${r1(x + tw * 0.42)} ${r1(ty - h * 0.045)}`
  }
  d += ` L${r1(x + h * 0.035)} ${r1(groundY)} L${r1(x - h * 0.035)} ${r1(groundY)}`
  for (let i = tiers - 1; i >= 0; i--) {
    const ty = groundY - h + (h * 0.82 * (i + 1)) / tiers
    const tw = (w / 2) * (0.24 + (0.76 * (i + 1)) / tiers)
    d += ` L${r1(x - tw * 0.42)} ${r1(ty - h * 0.045)} L${r1(x - tw)} ${r1(ty)}`
  }
  d += ' Z'
  void rnd
  return `<path d='${d}' fill='${color}'/>`
}

/** 草叶/蕨叶：一束上弯的细线 */
function grassTuft(x: number, y: number, h: number, color: string, seed: number, n = 7): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * h * 0.16 + (rnd() - 0.5) * 6
    const hh = h * (0.7 + rnd() * 0.5)
    s += `<path d='M${r1(x)} ${r1(y)} Q${r1(x + dx * 0.3)} ${r1(y - hh * 0.6)} ${r1(x + dx)} ${r1(y - hh)}' stroke='${color}' stroke-width='3' fill='none' stroke-linecap='round'/>`
  }
  return s
}

// ── 1. 留白编辑部：版心本身成为画面 ─────────────────────────────
// 网格、裁切标记、栏线、叠放的稿纸、铅字盘与校对符号构成的编辑部静物。
export function editorialArt(ink: string, accent: string): string {
  const W = 1080, H = 1350
  let s = ''
  // 淡网格（版心格）
  for (let x = 110; x <= 970; x += 86) s += `<line x1='${x}' y1='96' x2='${x}' y2='1254' stroke='${ink}' stroke-width='1' opacity='0.07'/>`
  for (let y = 96; y <= 1254; y += 86) s += `<line x1='110' y1='${y}' x2='970' y2='${y}' stroke='${ink}' stroke-width='1' opacity='0.07'/>`
  // 四角裁切标记
  const crop = (x: number, y: number, dx: number, dy: number) =>
    `<path d='M${x + dx * 44} ${y} L${x} ${y} L${x} ${y + dy * 44}' stroke='${ink}' stroke-width='2.5' fill='none' opacity='0.55'/>`
  s += crop(58, 58, 1, 1) + crop(1022, 58, -1, 1) + crop(58, 1292, 1, -1) + crop(1022, 1292, -1, -1)
  // 右上：大圆环 + 半圆 + 对角线（包豪斯构成，压在标题后方偏右）
  s += `<circle cx='838' cy='392' r='238' fill='none' stroke='${ink}' stroke-width='3' opacity='0.8'/>`
  s += `<path d='M600 392 A238 238 0 0 1 1076 392 Z' fill='${accent}' opacity='0.92'/>`
  s += `<circle cx='838' cy='392' r='238' fill='none' stroke='${ink}' stroke-width='3'/>`
  s += `<line x1='600' y1='630' x2='1076' y2='154' stroke='${ink}' stroke-width='2' opacity='0.35'/>`
  s += `<circle cx='838' cy='392' r='14' fill='${ink}'/>`
  // 中左：叠放三张稿纸（微旋），纸面有标题栏与正文行、校对红圈
  const sheet = (x: number, y: number, rot: number, fill: string, op: number) => {
    let g = `<g transform='rotate(${rot} ${x + 230} ${y + 160})' opacity='${op}'>`
    g += `<rect x='${x}' y='${y}' width='460' height='320' fill='${fill}' stroke='${ink}' stroke-width='2.5'/>`
    g += `<rect x='${x + 36}' y='${y + 34}' width='210' height='26' fill='${ink}'/>`
    g += `<rect x='${x + 36}' y='${y + 76}' width='120' height='12' fill='${accent}'/>`
    for (let i = 0; i < 6; i++) {
      const wdt = [388, 372, 388, 340, 388, 268][i]
      g += `<rect x='${x + 36}' y='${y + 116 + i * 30}' width='${wdt}' height='9' fill='${ink}' opacity='0.32'/>`
    }
    g += '</g>'
    return g
  }
  s += sheet(150, 742, -5, '#FFFFFF', 0.55)
  s += sheet(196, 716, 2.5, '#FFFFFF', 0.8)
  s += sheet(238, 692, -1.5, '#FFFFFF', 1)
  // 校对符号：红圈 + 删除线 + 插入符，落在最上层稿纸
  s += `<ellipse cx='560' cy='862' rx='86' ry='30' fill='none' stroke='${accent}' stroke-width='4' transform='rotate(-4 560 862)'/>`
  s += `<path d='M452 936 L668 922' stroke='${accent}' stroke-width='4' stroke-linecap='round'/>`
  s += `<path d='M560 978 l-16 30 M560 978 l16 30 M544 1008 h32' stroke='${accent}' stroke-width='4' fill='none' stroke-linecap='round'/>`
  // 右下：铅字盘（格子 + 零星凸字块）
  const trayX = 742, trayY = 1010, cell = 42
  s += `<rect x='${trayX - 14}' y='${trayY - 14}' width='${cell * 5 + 28}' height='${cell * 4 + 28}' fill='none' stroke='${ink}' stroke-width='3'/>`
  const filled = new Set([0, 3, 6, 7, 11, 13, 16, 18])
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const x = trayX + c * cell, y = trayY + r * cell
    s += `<rect x='${x}' y='${y}' width='${cell}' height='${cell}' fill='none' stroke='${ink}' stroke-width='1.5' opacity='0.5'/>`
    if (filled.has(r * 5 + c)) s += `<rect x='${x + 7}' y='${y + 7}' width='${cell - 14}' height='${cell - 14}' fill='${r === 1 && c === 1 ? accent : ink}' opacity='${r === 1 && c === 1 ? 1 : 0.82}'/>`
  }
  // 底部标尺刻度
  let ticks = ''
  for (let x = 110; x <= 970; x += 21.5) {
    const long = Math.round((x - 110) / 21.5) % 5 === 0
    ticks += `<line x1='${r1(x)}' y1='1254' x2='${r1(x)}' y2='${1254 - (long ? 26 : 13)}' stroke='${ink}' stroke-width='2' opacity='0.5'/>`
  }
  s += ticks
  return uri(W, H, s)
}

// ── 2. 松下听泉：水墨松、山石、溪流 ─────────────────────────────
// 左下整幅水墨场景：远山、雾带、老松（弯干+松针簇）、岩石、S 形溪流与涟漪、飞鸟。
export function pineSpringArt(ink: string, seal: string): string {
  const W = 1080, H = 1350
  const deep = '#2E4034', mid = '#4A5D43', pale = '#8FA08A', mist = '#E9E4D4'
  let s = ''
  // 远山两层
  s += `<path d='M0 640 L150 470 L300 580 L470 420 L640 560 L820 450 L1080 600 L1080 1350 L0 1350 Z' fill='${pale}' opacity='0.4'/>`
  s += `<path d='M0 760 L190 600 L360 700 L560 560 L760 690 L930 590 L1080 700 L1080 1350 L0 1350 Z' fill='${mid}' opacity='0.45'/>`
  // 雾带
  s += `<path d='M0 700 Q270 664 540 696 T1080 688 L1080 748 Q810 716 540 744 T0 756 Z' fill='${mist}' opacity='0.75'/>`
  s += `<path d='M0 880 Q320 848 640 876 T1080 868 L1080 922 Q760 896 420 920 T0 928 Z' fill='${mist}' opacity='0.6'/>`
  // 近山坡地
  s += `<path d='M0 980 Q240 900 520 952 Q820 1006 1080 940 L1080 1350 L0 1350 Z' fill='${deep}' opacity='0.88'/>`
  s += `<path d='M0 1080 Q300 1010 620 1064 Q880 1106 1080 1052 L1080 1350 L0 1350 Z' fill='${ink}' opacity='0.92'/>`
  // 溪流：S 形亮带从山腰淌到左下，带高光与涟漪
  s += `<path d='M668 884 C612 962 706 1018 626 1096 C552 1168 428 1164 348 1240 C292 1294 220 1324 140 1350 L300 1350 C392 1288 534 1280 626 1206 C728 1124 624 1052 700 962 C738 918 732 882 700 864 C686 856 676 866 668 884 Z' fill='#C4D4CC' opacity='0.95'/>`
  s += `<path d='M668 884 C612 962 706 1018 626 1096 C552 1168 428 1164 348 1240' stroke='#8FA89B' stroke-width='5' fill='none' opacity='0.8'/>`
  s += `<path d='M700 962 C624 1052 728 1124 626 1206 C534 1280 392 1288 300 1350' stroke='#8FA89B' stroke-width='5' fill='none' opacity='0.8'/>`
  // 瀑布小跌水：三道横白线
  s += `<path d='M646 946 q26 14 52 4 M612 1036 q30 16 60 6 M520 1152 q34 18 68 8' stroke='#FFFFFF' stroke-width='8' fill='none' stroke-linecap='round' opacity='0.9'/>`
  s += `<path d='M648 916 C580 994 692 1042 604 1112 C522 1178 402 1172 322 1248' stroke='#FFFFFF' stroke-width='7' fill='none' stroke-linecap='round' opacity='0.85'/>`
  s += `<path d='M596 1150 C540 1206 440 1210 372 1268' stroke='#FFFFFF' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.7'/>`
  for (const [cx, cy, rx] of [[560, 1216, 66], [560, 1216, 40], [430, 1288, 52], [660, 1086, 44]] as const) {
    s += `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='${r1(rx * 0.24)}' fill='none' stroke='#FFFFFF' stroke-width='3.5' opacity='0.65'/>`
  }
  // 岩石组（溪边，带皴线）
  const rock = (x: number, y: number, w: number, h: number, fill: string) => {
    let g = `<path d='M${x} ${y} L${r1(x + w * 0.24)} ${r1(y - h * 0.72)} L${r1(x + w * 0.52)} ${r1(y - h)} L${r1(x + w * 0.84)} ${r1(y - h * 0.6)} L${x + w} ${y} Z' fill='${fill}'/>`
    g += `<path d='M${r1(x + w * 0.3)} ${r1(y - h * 0.18)} L${r1(x + w * 0.5)} ${r1(y - h * 0.78)} M${r1(x + w * 0.56)} ${r1(y - h * 0.14)} L${r1(x + w * 0.72)} ${r1(y - h * 0.52)}' stroke='${mist}' stroke-width='3' fill='none' opacity='0.4'/>`
    return g
  }
  s += rock(120, 1180, 300, 190, '#3A4438')
  s += rock(700, 1240, 340, 220, '#333D31')
  s += rock(880, 1130, 220, 140, '#46523F')
  // 老松：弯曲主干 + 横枝 + 松针簇（左中，占画面左半）
  s += `<path d='M268 1120 C250 980 300 900 262 790 C236 714 268 640 330 578 L366 606 C316 660 300 716 322 786 C352 882 316 972 344 1120 Z' fill='#3B3128'/>`
  s += `<path d='M292 1080 C282 970 316 896 292 800' stroke='#5A4A38' stroke-width='7' fill='none' opacity='0.7'/>`
  const branches: Array<[number, number, number, number, number]> = [
    // x1 y1 x2 y2(枝端) 针簇半径
    [322, 640, 150, 560, 150], [338, 612, 520, 520, 165], [306, 716, 120, 700, 140],
    [330, 700, 560, 660, 150], [300, 800, 170, 830, 120], [352, 596, 420, 452, 140],
  ]
  for (const [x1, y1, x2, y2] of branches) {
    s += `<path d='M${x1} ${y1} Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 26)} ${x2} ${y2}' stroke='#3B3128' stroke-width='13' fill='none' stroke-linecap='round'/>`
  }
  branches.forEach(([, , x2, y2, r], i) => {
    s += needleFan(x2, y2, r, deep, 100 + i * 17, 30)
    s += needleFan(x2, y2 + 8, r * 0.78, mid, 300 + i * 23, 24)
  })
  // 小松两棵作陪衬
  s += pineTree(920, 1080, 300, deep, 7)
  s += pineTree(1010, 1120, 210, mid, 11)
  // 飞鸟
  const bird = (x: number, y: number, k: number) =>
    `<path d='M${x - 26 * k} ${y} Q${x - 8 * k} ${y - 15 * k} ${x} ${y} Q${x + 8 * k} ${y - 15 * k} ${x + 26 * k} ${y}' stroke='${ink}' stroke-width='${3.4 * k}' fill='none' stroke-linecap='round'/>`
  s += bird(560, 300, 1) + bird(648, 352, 0.75) + bird(478, 368, 0.6)
  // 淡日
  s += `<circle cx='170' cy='240' r='62' fill='${seal}' opacity='0.16'/>`
  s += `<circle cx='170' cy='240' r='44' fill='${seal}' opacity='0.22'/>`
  return uri(W, H, s)
}

// ── 3. 十年靴子：靴子插画主体 ───────────────────────────────────
// 右半幅大靴子：皮面分片、缝线、鞋带孔眼与交叉鞋带、磨损补丁、锯齿鞋底、
// 地面投影、虚线路线与等高线背景。
export function bootArt(accent: string): string {
  const W = 1920, H = 1080
  let s = ''
  // 等高线背景（右半）
  for (let i = 0; i < 7; i++) {
    const cx = 1560, cy = 470, rx = 210 + i * 105, ry = 150 + i * 76
    s += `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='${ry}' fill='none' stroke='#F5EFE4' stroke-width='2' opacity='${r1(0.16 - i * 0.016)}'/>`
  }
  // 虚线路线：从左下绕到靴后，带定位点
  s += `<path d='M1020 980 C1160 900 1060 760 1180 660 C1280 576 1240 430 1360 340 C1460 266 1600 300 1712 222' stroke='${accent}' stroke-width='5' stroke-dasharray='16 14' fill='none' stroke-linecap='round' opacity='0.9'/>`
  s += `<circle cx='1020' cy='980' r='13' fill='none' stroke='${accent}' stroke-width='5'/>`
  s += `<path d='M1712 108 c-30 0 -48 22 -48 44 c0 34 48 76 48 76 c0 0 48 -42 48 -76 c0 -22 -18 -44 -48 -44 Z' fill='${accent}'/><circle cx='1712' cy='152' r='17' fill='#171310'/>`
  // 地面阴影
  s += `<ellipse cx='1500' cy='952' rx='400' ry='46' fill='#000000' opacity='0.5'/>`
  s += `<ellipse cx='1500' cy='946' rx='330' ry='34' fill='#000000' opacity='0.45'/>`
  // 靴身主体（侧面朝左：鞋头在左，靴筒在右）
  // 轮廓：靴筒顶 → 前帮 → 鞋头 → 鞋底 → 后跟 → 靴筒背
  const body = 'M1560 210 L1690 196 C1722 300 1712 430 1736 560 L1768 800 L1180 828 C1096 824 1048 780 1058 716 C1066 664 1124 640 1206 622 C1330 596 1420 540 1472 452 C1514 380 1540 300 1560 210 Z'
  s += `<path d='${body}' fill='#7A4E2C'/>`
  // 皮面明暗分片
  s += `<path d='M1560 210 L1690 196 C1722 300 1712 430 1736 560 L1746 680 C1620 640 1560 520 1548 380 C1542 310 1548 254 1560 210 Z' fill='#8A5A34'/>`
  s += `<path d='M1058 716 C1066 664 1124 640 1206 622 C1300 602 1376 562 1428 496 L1460 640 C1400 730 1280 780 1180 828 L1180 828 C1096 824 1048 780 1058 716 Z' fill='#6B4225'/>`
  // 鞋头包头（toe cap）+ 缝线
  s += `<path d='M1058 716 C1066 664 1124 640 1206 622 C1244 614 1280 602 1312 586 C1306 680 1268 764 1186 826 C1102 820 1048 778 1058 716 Z' fill='#5D3A20'/>`
  s += `<path d='M1318 600 C1310 690 1272 770 1196 820' stroke='#E8C98F' stroke-width='5' stroke-dasharray='13 10' fill='none'/>`
  // 靴口与拉环
  s += `<path d='M1546 214 L1704 198 L1712 252 L1552 268 Z' fill='#4E3018'/>`
  s += `<path d='M1618 200 C1612 140 1668 116 1692 152 C1710 180 1696 206 1684 216' stroke='#4E3018' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M1546 214 L1704 198' stroke='${accent}' stroke-width='7' stroke-linecap='round'/>`
  // 鞋舌
  s += `<path d='M1472 452 C1514 380 1540 300 1560 210 L1626 204 C1606 320 1570 430 1510 516 Z' fill='#96683C'/>`
  // 鞋带：孔眼两列 + 交叉带
  const eyeL: Array<[number, number]> = []
  const eyeR: Array<[number, number]> = []
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    eyeL.push([1506 - t * 108, 300 + t * 268])
    eyeR.push([1606 - t * 96, 292 + t * 268])
  }
  for (let i = 0; i < 5; i++) {
    s += `<path d='M${r1(eyeL[i][0])} ${r1(eyeL[i][1])} L${r1(eyeR[i + 1][0])} ${r1(eyeR[i + 1][1])}' stroke='#E8C98F' stroke-width='15' stroke-linecap='round'/>`
    s += `<path d='M${r1(eyeR[i][0])} ${r1(eyeR[i][1])} L${r1(eyeL[i + 1][0])} ${r1(eyeL[i + 1][1])}' stroke='#D9B678' stroke-width='15' stroke-linecap='round'/>`
  }
  s += `<path d='M${r1(eyeL[0][0])} ${r1(eyeL[0][1])} L${r1(eyeR[0][0])} ${r1(eyeR[0][1])}' stroke='#E8C98F' stroke-width='15' stroke-linecap='round'/>`
  for (const [x, y] of [...eyeL, ...eyeR]) {
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='13' fill='#2E1C0E'/><circle cx='${r1(x)}' cy='${r1(y)}' r='13' fill='none' stroke='#C9A15E' stroke-width='4'/>`
  }
  // 散开的鞋带尾巴
  s += `<path d='M1506 300 C1420 260 1360 300 1346 372' stroke='#E8C98F' stroke-width='14' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='1346' cy='380' r='11' fill='${accent}'/>`
  // 磨损与补丁：后跟补丁 + 划痕 + 泥点
  s += `<path d='M1660 620 L1740 636 L1752 764 L1672 752 Z' fill='#5D3A20'/>`
  s += `<path d='M1672 634 L1730 646 L1740 750 L1682 740 Z' fill='none' stroke='#E8C98F' stroke-width='4' stroke-dasharray='11 9'/>`
  s += `<path d='M1200 700 l64 -18 M1212 726 l52 -14 M1560 760 l70 -10' stroke='#3E2712' stroke-width='5' stroke-linecap='round' opacity='0.65'/>`
  const rnd = seeded(42)
  for (let i = 0; i < 26; i++) {
    const x = 1080 + rnd() * 660, y = 640 + rnd() * 180
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(3 + rnd() * 7)}' fill='#3E2712' opacity='${r1(0.25 + rnd() * 0.4)}'/>`
  }
  // 中底缝线
  s += `<path d='M1064 792 C1300 816 1560 812 1764 784' stroke='#E8C98F' stroke-width='5' stroke-dasharray='14 10' fill='none'/>`
  // 鞋底：厚底 + 锯齿凸耳 + 后跟
  s += `<path d='M1046 800 L1780 772 L1786 852 L1640 866 L1632 922 L1480 928 L1472 872 L1080 884 C1040 862 1034 828 1046 800 Z' fill='#2E1C0E'/>`
  let lugs = ''
  for (let x = 1076; x < 1760; x += 56) {
    lugs += `<path d='M${x} 858 l26 0 l6 30 l-38 0 Z' fill='#1D1108'/>`
  }
  s += lugs
  s += `<path d='M1046 800 L1780 772 L1782 800 L1052 830 Z' fill='#4A2E16'/>`
  return uri(W, H, s)
}

// ── 4. 林子里读书：森林场景 ─────────────────────────────────────
// 暖光林间：三层针叶林、光束、吊床+摊开的书+马克杯、蕨草蘑菇、萤火光点。
export function forestArt(accent: string): string {
  const W = 1080, H = 1440
  let s = ''
  s += `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#F7E8C3'/><stop offset='0.55' stop-color='#EFD9A8'/><stop offset='1' stop-color='#DCE3C2'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  // 太阳 + 光束
  s += `<circle cx='820' cy='300' r='120' fill='#F2C230' opacity='0.5'/>`
  s += `<circle cx='820' cy='300' r='82' fill='#F6CE54'/>`
  for (const [x1, x2, op] of [[640, 240, 0.16], [760, 470, 0.2], [900, 720, 0.14]] as const) {
    s += `<path d='M${x1} 240 L${x1 + 130} 200 L${x2 + 260} 1440 L${x2} 1440 Z' fill='#FFF3D0' opacity='${op}'/>`
  }
  // 远林 / 中林
  const rnd = seeded(9)
  for (let x = -40; x < W + 60; x += 74) s += pineTree(x + rnd() * 30, 900, 430 + rnd() * 190, '#7A9B6D', 50 + x)
  s += `<rect y='860' width='${W}' height='90' fill='#F3E9C8' opacity='0.45'/>`
  for (let x = -60; x < W + 80; x += 118) s += pineTree(x + rnd() * 44, 1120, 560 + rnd() * 240, '#4A5D43', 90 + x)
  // 地面
  s += `<path d='M0 1120 Q270 1064 540 1108 Q810 1152 1080 1096 L1080 1440 L0 1440 Z' fill='#5C7350'/>`
  s += `<path d='M0 1240 Q320 1188 640 1232 Q900 1266 1080 1226 L1080 1440 L0 1440 Z' fill='#43563C'/>`
  // 前景大树干（左右框景）+ 枝叶
  s += `<path d='M64 1440 C76 1100 60 760 92 430 L150 430 C132 760 140 1100 156 1440 Z' fill='#4A3826'/>`
  s += `<path d='M104 1400 C110 1080 100 780 122 470' stroke='#6B5138' stroke-width='8' fill='none' opacity='0.8'/>`
  s += `<path d='M940 1440 C932 1120 950 800 924 500 L982 500 C1000 820 996 1140 1010 1440 Z' fill='#42301F'/>`
  s += `<path d='M120 470 C240 400 330 408 430 348' stroke='#4A3826' stroke-width='20' fill='none' stroke-linecap='round'/>`
  s += `<path d='M950 540 C850 470 770 486 690 420' stroke='#42301F' stroke-width='18' fill='none' stroke-linecap='round'/>`
  s += needleFan(440, 340, 170, '#3E5638', 501, 34)
  s += needleFan(300, 400, 140, '#4A5D43', 517, 28)
  s += needleFan(680, 412, 155, '#3E5638', 533, 32)
  s += needleFan(830, 478, 125, '#4A5D43', 547, 26)
  // 前景树冠团（压住画面上角，框景）
  const rndC = seeded(123)
  for (const [cx, cy, r] of [[120, 300, 190], [300, 240, 150], [950, 330, 180], [790, 260, 140]] as const) {
    for (let i = 0; i < 10; i++) {
      const a = rndC() * Math.PI * 2, d = rndC() * r * 0.6
      s += `<circle cx='${r1(cx + Math.cos(a) * d)}' cy='${r1(cy + Math.sin(a) * d * 0.8)}' r='${r1(r * (0.32 + rndC() * 0.3))}' fill='${rndC() > 0.45 ? '#3E5638' : '#4A5D43'}' opacity='${r1(0.85 + rndC() * 0.15)}'/>`
    }
  }
  // 吊床（两树之间）+ 绳索
  s += `<path d='M150 1010 L252 1052 M930 990 L838 1040' stroke='#8A6D4A' stroke-width='7' stroke-linecap='round'/>`
  s += `<path d='M252 1052 Q545 1236 838 1040 L838 1086 Q545 1284 252 1100 Z' fill='${accent}'/>`
  s += `<path d='M252 1052 Q545 1236 838 1040' stroke='#B97E26' stroke-width='6' fill='none'/>`
  for (let i = 1; i < 7; i++) {
    const t = i / 7
    const x = 252 + (838 - 252) * t
    const yTop = 1052 + (1040 - 1052) * t + Math.sin(t * Math.PI) * 118
    s += `<path d='M${r1(x)} ${r1(yTop)} q6 26 0 48' stroke='#B97E26' stroke-width='4' fill='none' opacity='0.65'/>`
  }
  // 吊床上的摊开书 + 探出的脚丫（袜子）
  s += `<g transform='rotate(-6 545 1096)'><path d='M545 1046 C500 1024 448 1022 408 1038 L408 1128 C448 1112 500 1114 545 1136 C590 1114 642 1112 682 1128 L682 1038 C642 1022 590 1024 545 1046 Z' fill='#FFFDF4' stroke='#8A6D4A' stroke-width='4'/><path d='M545 1046 L545 1136' stroke='#C9B48A' stroke-width='4'/>`
  for (let i = 0; i < 4; i++) {
    s += `<path d='M432 ${1062 + i * 17} Q486 ${1050 + i * 17} 526 ${1064 + i * 17}' stroke='#9A8A6A' stroke-width='4' fill='none' opacity='0.7'/>`
    s += `<path d='M564 ${1064 + i * 17} Q604 ${1050 + i * 17} 658 ${1062 + i * 17}' stroke='#9A8A6A' stroke-width='4' fill='none' opacity='0.7'/>`
  }
  s += '</g>'
  s += `<path d='M726 1016 q44 -34 66 -6 q16 22 -8 40 l-52 22 Z' fill='#C96F4A'/><path d='M726 1016 q44 -34 66 -6' stroke='#FFF3E0' stroke-width='10' fill='none'/>`
  // 地上马克杯 + 热气
  s += `<rect x='330' y='1306' width='64' height='52' rx='8' fill='#C96F4A'/><path d='M394 1318 q34 4 30 22 q-4 16 -30 14' fill='none' stroke='#C96F4A' stroke-width='9'/>`
  s += `<path d='M348 1286 q-10 -22 2 -40 M374 1286 q-10 -22 2 -40' stroke='#FFFFFF' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.85'/>`
  // 蘑菇 + 蕨草 + 光点
  const mushroom = (x: number, y: number, k: number) =>
    `<path d='M${x - 34 * k} ${y} A${34 * k} ${26 * k} 0 0 1 ${x + 34 * k} ${y} Z' fill='#C0532F'/><circle cx='${x - 14 * k}' cy='${y - 14 * k}' r='${5 * k}' fill='#F6E3CE'/><circle cx='${x + 12 * k}' cy='${y - 20 * k}' r='${4 * k}' fill='#F6E3CE'/><path d='M${x - 9 * k} ${y} h${18 * k} l${3 * k} ${30 * k} h${-24 * k} Z' fill='#F1E4CC'/>`
  s += mushroom(196, 1346, 1) + mushroom(884, 1372, 0.8) + mushroom(936, 1340, 0.55)
  s += grassTuft(250, 1420, 92, '#6E8A5E', 601) + grassTuft(700, 1430, 104, '#5C7350', 617) + grassTuft(520, 1412, 76, '#7A9B6D', 631)
  const rnd2 = seeded(77)
  for (let i = 0; i < 34; i++) {
    s += `<circle cx='${r1(rnd2() * W)}' cy='${r1(560 + rnd2() * 760)}' r='${r1(3 + rnd2() * 6)}' fill='#FFE9A8' opacity='${r1(0.35 + rnd2() * 0.55)}'/>`
  }
  return uri(W, H, s)
}

// ── 5. 把日志读成故事：日志汇成河流 ─────────────────────────────
// 终端窗格吐出的日志行，化作三条色带河流（INFO 绿 / WARN 琥珀 / ERROR 红）
// 蜿蜒汇入右侧的波形山峦，节点与时间刻度标注其间。
export function logRiverArt(accent: string): string {
  const W = 1920, H = 1080
  const amber = '#E8B33D', red = '#E4572E', pale = '#E8F0E9'
  let s = ''
  // 背景网格点阵
  for (let x = 80; x < W; x += 80) for (let y = 70; y < H; y += 80) {
    s += `<circle cx='${x}' cy='${y}' r='2.4' fill='${pale}' opacity='0.13'/>`
  }
  // 三条河流色带（自左向右汇流）
  const band = (d: string, color: string, wdt: number, op: number) =>
    `<path d='${d}' stroke='${color}' stroke-width='${wdt}' fill='none' stroke-linecap='round' opacity='${op}'/>`
  s += band('M-40 300 C360 260 520 420 860 430 C1200 440 1420 340 1960 380', accent, 54, 0.32)
  s += band('M-40 300 C360 260 520 420 860 430 C1200 440 1420 340 1960 380', accent, 26, 0.55)
  s += band('M-40 470 C300 520 560 380 900 470 C1240 560 1500 470 1960 520', amber, 40, 0.3)
  s += band('M-40 470 C300 520 560 380 900 470 C1240 560 1500 470 1960 520', amber, 18, 0.55)
  s += band('M-40 620 C340 560 620 700 960 620 C1300 540 1560 640 1960 590', red, 30, 0.3)
  s += band('M-40 620 C340 560 620 700 960 620 C1300 540 1560 640 1960 590', red, 13, 0.6)
  // 河流上的日志碎片（等宽小字随流排布）
  const frag = (x: number, y: number, rot: number, text: string, color: string, size = 30) =>
    `<text x='${x}' y='${y}' font-family='monospace' font-size='${size}' fill='${color}' opacity='0.92' transform='rotate(${rot} ${x} ${y})'>${text}</text>`
  s += frag(150, 282, -4, 'INFO 200 ok 12ms', accent)
  s += frag(560, 398, 7, 'cache hit 98.2%', accent, 27)
  s += frag(1080, 428, -3, 'deploy v2.4.1', accent, 27)
  s += frag(240, 512, 5, 'WARN retry x3', amber)
  s += frag(760, 452, -6, 'queue depth=812', amber, 27)
  s += frag(420, 612, -5, 'ERROR timeout 30s', red)
  s += frag(1180, 590, 4, 'circuit open', red, 27)
  // 节点：圆环 + 十字
  const node = (x: number, y: number, color: string) =>
    `<circle cx='${x}' cy='${y}' r='17' fill='#0B0F0C' stroke='${color}' stroke-width='5'/><circle cx='${x}' cy='${y}' r='5' fill='${color}'/>`
  s += node(860, 430, accent) + node(900, 470, amber) + node(960, 620, red) + node(1420, 368, accent)
  // 右侧波形山峦（p99 曲线化作山形，带填充与峰值标注）
  s += `<path d='M1180 1080 L1180 880 L1300 800 L1390 858 L1500 690 L1590 790 L1690 640 L1790 760 L1920 700 L1920 1080 Z' fill='${accent}' opacity='0.16'/>`
  s += `<path d='M1180 880 L1300 800 L1390 858 L1500 690 L1590 790 L1690 640 L1790 760 L1920 700' stroke='${accent}' stroke-width='6' fill='none' stroke-linejoin='round'/>`
  s += `<circle cx='1690' cy='640' r='11' fill='${red}'/>`
  s += `<path d='M1690 640 L1690 540 L1810 540' stroke='${red}' stroke-width='3' stroke-dasharray='8 8' fill='none'/>`
  s += `<text x='1560' y='522' font-family='monospace' font-size='30' fill='${red}'>p99 spike</text>`
  s += `<text x='1240' y='952' font-family='monospace' font-size='28' fill='${pale}' opacity='0.55'>03:00</text>`
  s += `<text x='1620' y='952' font-family='monospace' font-size='28' fill='${pale}' opacity='0.55'>04:00</text>`
  s += frag(1520, 356, -2, '200 ok', accent, 27)
  s += frag(1330, 500, 3, 'slow query 1.2s', amber, 27)
  s += frag(700, 668, -4, 'panic: nil map', red, 27)
  s += frag(1640, 612, 2, 'recovered', accent, 27)
  for (let x = 240; x < 1180; x += 188) {
    s += `<line x1='${x}' y1='720' x2='${x}' y2='1010' stroke='${pale}' stroke-width='2' stroke-dasharray='4 12' opacity='0.18'/>`
  }
  // 左上终端窗格
  s += `<rect x='96' y='84' width='560' height='196' rx='16' fill='#0E1510' stroke='${pale}' stroke-opacity='0.35' stroke-width='2.5'/>`
  s += `<circle cx='140' cy='122' r='10' fill='${red}'/><circle cx='176' cy='122' r='10' fill='${amber}'/><circle cx='212' cy='122' r='10' fill='${accent}'/>`
  s += `<text x='252' y='133' font-family='monospace' font-size='27' fill='${pale}' opacity='0.6'>~/prod — tail -f</text>`
  s += `<text x='132' y='196' font-family='monospace' font-size='31' fill='${accent}'>$ tail -f prod.log</text>`
  s += `<rect x='132' y='222' width='20' height='34' fill='${accent}'/>`
  s += `<text x='168' y='250' font-family='monospace' font-size='28' fill='${pale}' opacity='0.75'>streaming…</text>`
  return uri(W, H, s)
}

// ── 6. 结构之美：桁架桥工程线稿 ─────────────────────────────────
// Pratt 桁架立面：上下弦、竖杆、斜杆、节点板与螺栓、桥面、桥墩、
// 水面波纹、尺寸标注线与剖面填充——工程制图成为画面主体。
export function trussArt(ink: string, accent: string): string {
  const W = 1080, H = 1350
  let s = ''
  const x0 = 60, x1 = 1020, topY = 300, botY = 700, panels = 8
  const pw = (x1 - x0) / panels
  // 远山淡影
  s += `<path d='M0 700 L220 520 L420 640 L640 500 L860 630 L1080 540 L1080 700 Z' fill='${ink}' opacity='0.07'/>`
  // 斜杆（Pratt：斜杆向跨中倾斜）+ 竖杆
  for (let i = 0; i < panels; i++) {
    const xa = x0 + i * pw, xb = xa + pw
    const diag = i < panels / 2 ? `M${r1(xa)} ${topY} L${r1(xb)} ${botY}` : `M${r1(xb)} ${topY} L${r1(xa)} ${botY}`
    s += `<path d='${diag}' stroke='${ink}' stroke-width='13'/>`
    s += `<path d='${diag}' stroke='${accent}' stroke-width='4' opacity='0.55'/>`
  }
  for (let i = 0; i <= panels; i++) {
    const x = x0 + i * pw
    s += `<line x1='${r1(x)}' y1='${topY}' x2='${r1(x)}' y2='${botY}' stroke='${ink}' stroke-width='${i === 0 || i === panels ? 20 : 13}'/>`
  }
  // 上下弦（双线工字钢感）
  s += `<rect x='${x0 - 26}' y='${topY - 22}' width='${x1 - x0 + 52}' height='44' fill='${ink}'/>`
  s += `<rect x='${x0 - 26}' y='${botY - 22}' width='${x1 - x0 + 52}' height='44' fill='${ink}'/>`
  s += `<rect x='${x0 - 26}' y='${topY - 6}' width='${x1 - x0 + 52}' height='5' fill='${accent}' opacity='0.8'/>`
  // 节点板 + 螺栓
  for (let i = 0; i <= panels; i++) {
    const x = x0 + i * pw
    for (const y of [topY, botY]) {
      s += `<circle cx='${r1(x)}' cy='${y}' r='30' fill='${accent}'/>`
      s += `<circle cx='${r1(x)}' cy='${y}' r='30' fill='none' stroke='${ink}' stroke-width='4'/>`
      for (let b = 0; b < 6; b++) {
        const a = (b * Math.PI) / 3
        s += `<circle cx='${r1(x + Math.cos(a) * 18)}' cy='${r1(y + Math.sin(a) * 18)}' r='4.5' fill='#F4EFE6'/>`
      }
      s += `<circle cx='${r1(x)}' cy='${y}' r='6' fill='#F4EFE6'/>`
    }
  }
  // 桥面 + 栏杆 + 一辆小火车剪影
  s += `<rect x='${x0 - 40}' y='${botY + 22}' width='${x1 - x0 + 80}' height='20' fill='${ink}'/>`
  for (let x = x0 - 20; x <= x1 + 20; x += 44) {
    s += `<line x1='${x}' y1='${botY + 22}' x2='${x}' y2='${botY - 34}' stroke='${ink}' stroke-width='5' opacity='0.75'/>`
  }
  s += `<line x1='${x0 - 40}' y1='${botY - 34}' x2='${x1 + 40}' y2='${botY - 34}' stroke='${ink}' stroke-width='6' opacity='0.75'/>`
  const trainY = botY - 96
  s += `<g fill='${ink}'><rect x='430' y='${trainY}' width='210' height='62' rx='10'/><rect x='652' y='${trainY + 10}' width='150' height='52' rx='10'/><rect x='600' y='${trainY - 34}' width='16' height='40'/></g>`
  for (let i = 0; i < 5; i++) s += `<rect x='${452 + i * 38}' y='${trainY + 14}' width='24' height='22' fill='#F2C230'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='${672 + i * 42}' y='${trainY + 22}' width='26' height='20' fill='#F2C230'/>`
  s += `<circle cx='470' cy='${botY - 26}' r='15' fill='${ink}'/><circle cx='590' cy='${botY - 26}' r='15' fill='${ink}'/><circle cx='700' cy='${botY - 26}' r='15' fill='${ink}'/>`
  s += `<path d='M608 ${trainY - 40} q-16 -30 8 -44 q26 -14 34 10 q22 -6 28 14 q4 16 -16 20 Z' fill='${ink}' opacity='0.28'/>`
  // 桥墩（石砌，带分层线）+ 剖面斜纹
  for (const px of [210, 790]) {
    s += `<path d='M${px} ${botY + 42} L${px + 130} ${botY + 42} L${px + 112} 1020 L${px + 18} 1020 Z' fill='#8A7A63'/>`
    for (let y = botY + 96; y < 1010; y += 52) {
      s += `<line x1='${px + 8}' y1='${y}' x2='${px + 122}' y2='${y}' stroke='#6E5F4B' stroke-width='4'/>`
    }
    s += `<rect x='${px - 14}' y='${botY + 42}' width='158' height='26' fill='${ink}'/>`
  }
  // 水面
  for (let r = 0; r < 4; r++) {
    const y = 1064 + r * 44
    let d = `M0 ${y}`
    for (let x = 0; x < W; x += 90) d += ` q45 ${r % 2 ? 16 : -16} 90 0`
    s += `<path d='${d}' stroke='${ink}' stroke-width='4' fill='none' opacity='${r1(0.42 - r * 0.08)}'/>`
  }
  // 尺寸标注：跨度线 + 箭头 + 文字
  const dimY = 190
  s += `<line x1='${x0}' y1='${dimY}' x2='${x1}' y2='${dimY}' stroke='${accent}' stroke-width='3'/>`
  s += `<path d='M${x0} ${dimY} l26 -9 v18 Z' fill='${accent}'/><path d='M${x1} ${dimY} l-26 -9 v18 Z' fill='${accent}'/>`
  s += `<line x1='${x0}' y1='${dimY - 26}' x2='${x0}' y2='${topY - 40}' stroke='${accent}' stroke-width='2' stroke-dasharray='7 7'/>`
  s += `<line x1='${x1}' y1='${dimY - 26}' x2='${x1}' y2='${topY - 40}' stroke='${accent}' stroke-width='2' stroke-dasharray='7 7'/>`
  s += `<rect x='452' y='${dimY - 26}' width='176' height='52' fill='#F4EFE6'/>`
  s += `<text x='540' y='${dimY + 11}' font-family='monospace' font-size='34' fill='${accent}' text-anchor='middle'>SPAN 120m</text>`
  // 左侧高度标注
  s += `<line x1='26' y1='${topY}' x2='26' y2='${botY}' stroke='${accent}' stroke-width='3'/>`
  s += `<text x='20' y='512' font-family='monospace' font-size='28' fill='${accent}' transform='rotate(-90 20 512)' text-anchor='middle'>H 18m</text>`
  return uri(W, H, s)
}

// ── 7. 词根词缀：词根树 ─────────────────────────────────────────
// 一棵大树：地下根系、地上枝干挂满词缀小牌、字母落叶；
// 标题仍是最大主体，树是氛围与记忆点，不做教学拆解。
export function rootTreeArt(ink: string, accent: string): string {
  const W = 1080, H = 1350
  const leaf = '#4A6B45', leaf2 = '#6E8A5E', bark = '#4A3826'
  let s = ''
  // 远景淡圈（年轮感）
  for (let i = 0; i < 4; i++) {
    s += `<circle cx='540' cy='880' r='${300 + i * 92}' fill='none' stroke='${ink}' stroke-width='2' opacity='${r1(0.14 - i * 0.028)}'/>`
  }
  // 地面线 + 土层斜纹
  s += `<path d='M40 1128 Q540 1096 1040 1128' stroke='${ink}' stroke-width='5' fill='none'/>`
  for (let x = 90; x < 1020; x += 64) {
    s += `<path d='M${x} 1164 l-26 30' stroke='${ink}' stroke-width='3' opacity='0.3'/>`
  }
  // 地下根系（分叉曲线）
  const roots: Array<[number, number, number, number, number]> = [
    [540, 1130, 380, 1268, 15], [540, 1130, 700, 1268, 15], [540, 1130, 540, 1300, 13],
    [452, 1206, 330, 1306, 9], [628, 1206, 756, 1306, 9], [540, 1224, 452, 1324, 8], [540, 1224, 636, 1324, 8],
  ]
  for (const [x1, y1, x2, y2, w] of roots) {
    s += `<path d='M${x1} ${y1} Q${r1((x1 + x2) / 2)} ${r1(y1 + (y2 - y1) * 0.35)} ${x2} ${y2}' stroke='${bark}' stroke-width='${w}' fill='none' stroke-linecap='round'/>`
  }
  // 主干（微弯，带树皮纹）
  s += `<path d='M492 1136 C500 980 516 880 500 760 C492 700 506 648 540 612 C574 648 588 700 580 760 C564 880 580 980 588 1136 Z' fill='${bark}'/>`
  s += `<path d='M528 1100 C532 970 540 880 530 770 M556 1080 C552 960 546 870 554 780' stroke='#6B5138' stroke-width='6' fill='none' opacity='0.85'/>`
  // 枝干（向四周伸展）
  const branches: Array<[number, number, number, number, number]> = [
    [524, 700, 300, 560, 17], [556, 700, 786, 552, 17], [516, 780, 252, 742, 14],
    [564, 780, 834, 730, 14], [540, 640, 540, 470, 15], [530, 660, 392, 500, 12], [552, 660, 700, 492, 12],
  ]
  for (const [x1, y1, x2, y2, w] of branches) {
    s += `<path d='M${x1} ${y1} Q${r1((x1 + x2) / 2)} ${r1(Math.min(y1, y2) - 30)} ${x2} ${y2}' stroke='${bark}' stroke-width='${w}' fill='none' stroke-linecap='round'/>`
  }
  // 树冠：层叠叶团（大小圆簇，两种绿）
  const rnd = seeded(31)
  const canopy: Array<[number, number, number]> = [
    [540, 470, 168], [392, 520, 138], [700, 512, 142], [292, 596, 118], [800, 588, 122],
    [452, 612, 126], [640, 606, 128], [540, 580, 150], [350, 680, 96], [742, 676, 100],
  ]
  for (const [cx, cy, r] of canopy) {
    for (let i = 0; i < 9; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * r * 0.62
      s += `<circle cx='${r1(cx + Math.cos(a) * d)}' cy='${r1(cy + Math.sin(a) * d * 0.82)}' r='${r1(r * (0.34 + rnd() * 0.3))}' fill='${rnd() > 0.45 ? leaf : leaf2}' opacity='${r1(0.82 + rnd() * 0.18)}'/>`
    }
  }
  // 挂牌：词缀小木牌（绳 + 圆角牌 + 等宽字）
  const tags: Array<[number, number, string, number]> = [
    [300, 668, 'spect', -5], [786, 660, '-tion', 4], [252, 842, 'dict', 3], [834, 828, 'port', -4],
    [540, 560, 'ROOT', 0], [392, 612, 'pre-', -6], [700, 604, '-er', 5],
  ]
  for (const [x, y, text, rot] of tags) {
    const wdt = 34 + text.length * 27
    s += `<g transform='rotate(${rot} ${x} ${y})'>`
    s += `<line x1='${x}' y1='${y - 54}' x2='${x}' y2='${y - 26}' stroke='${bark}' stroke-width='4'/>`
    s += `<rect x='${r1(x - wdt / 2)}' y='${y - 28}' width='${wdt}' height='56' rx='12' fill='#FFFDF4' stroke='${bark}' stroke-width='4'/>`
    s += `<circle cx='${x}' cy='${y - 16}' r='5' fill='${accent}'/>`
    s += `<text x='${x}' y='${y + 14}' font-family='monospace' font-size='34' font-weight='700' fill='${ink}' text-anchor='middle'>${text}</text>`
    s += '</g>'
  }
  // 字母落叶
  const letters: Array<[number, number, string, number, string]> = [
    [180, 920, 'a', 44, accent], [900, 940, 'e', 40, leaf], [300, 1010, 's', 36, leaf2],
    [790, 1030, 't', 42, accent], [140, 760, 'r', 34, leaf2], [948, 780, 'n', 36, leaf],
  ]
  for (const [x, y, ch, size, color] of letters) {
    s += `<text x='${x}' y='${y}' font-family='Georgia,serif' font-size='${size}' font-style='italic' fill='${color}' opacity='0.85' transform='rotate(${(x % 40) - 20} ${x} ${y})'>${ch}</text>`
  }
  // 树下小草
  s += grassTuft(360, 1132, 64, leaf2, 701) + grassTuft(720, 1132, 72, leaf, 719) + grassTuft(540, 1140, 54, leaf2, 733)
  return uri(W, H, s)
}
