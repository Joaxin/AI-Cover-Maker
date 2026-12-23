// src/core/templates/_fx/artE.ts
// E 组 12 张模板的 SVG 主体（knowledge/course/sale）：封面只吸引点击，
// 每张一幅可辨认的场景/物件插画走 image data URI 通道；颜色按各模板
// 默认 preset 写死，preset 变体保持同一色族。# 统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 星点层：大小/透明度随机，少数带十字芒 */
function starfield(w: number, h: number, n: number, seed: number, color = '#FFFFFF', yMax?: number): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * (yMax ?? h), r = 1 + rnd() * 2.6
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='${color}' opacity='${r1(0.35 + rnd() * 0.65)}'/>`
    if (rnd() > 0.93) s += `<path d='M${r1(x - r * 5)} ${r1(y)} H${r1(x + r * 5)} M${r1(x)} ${r1(y - r * 5)} V${r1(y + r * 5)}' stroke='${color}' stroke-width='1.4' opacity='0.55'/>`
  }
  return s
}

// ── 1. cm-contour-map：真等高线地形（1920×1080，标题在左）──────────
// 双峰 + 鞍部：等高线由极坐标噪声生成，环环不规则、向峰顶漂移收拢，
// 分层设色（低地绿→高地赭），河谷、之字山路、峰标与高程注记齐全。
export function contourArt(ink: string, accent: string): string {
  const W = 1920, H = 1080
  let s = ''
  // 经纬网格 + 图廓刻度
  for (let x = 960; x <= 1880; x += 115) s += `<line x1='${x}' y1='40' x2='${x}' y2='1040' stroke='${ink}' stroke-width='1' opacity='0.08'/>`
  for (let y = 60; y <= 1040; y += 122) s += `<line x1='900' y1='${y}' x2='1900' y2='${y}' stroke='${ink}' stroke-width='1' opacity='0.08'/>`
  s += `<rect x='920' y='44' width='956' height='992' fill='none' stroke='${ink}' stroke-width='2.5' opacity='0.35'/>`
  for (let x = 920; x <= 1876; x += 119.5) s += `<line x1='${r1(x)}' y1='44' x2='${r1(x)}' y2='66' stroke='${ink}' stroke-width='2.5' opacity='0.4'/><line x1='${r1(x)}' y1='1014' x2='${r1(x)}' y2='1036' stroke='${ink}' stroke-width='2.5' opacity='0.4'/>`
  // 等高线环生成器：半径随角度起伏（山脊/山谷），层间相位漂移
  const ring = (cx: number, cy: number, base: number, squash: number, phase: number, amp: number): string => {
    let d = ''
    const N = 84
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2
      const wob = 1 + amp * Math.sin(a * 3 + phase) + amp * 0.62 * Math.sin(a * 5 - phase * 1.7) + amp * 0.34 * Math.sin(a * 8 + phase * 2.3)
      const x = cx + Math.cos(a) * base * wob
      const y = cy + Math.sin(a) * base * squash * wob
      d += `${i === 0 ? 'M' : 'L'}${r1(x)} ${r1(y)}`
    }
    return d + 'Z'
  }
  const bands = ['#DCE5C8', '#CBD9AE', '#B7C98F', '#A3B873', '#C2B078', '#C49A63', '#B9824F', '#A96A3E', '#8F5530', '#77452A']
  // 主峰（右上）：10 层分层设色，峰心向西北漂移
  for (let k = 0; k < 10; k++) {
    const base = 470 - k * 46
    const cx = 1440 - k * 9, cy = 470 - k * 7
    s += `<path d='${ring(cx, cy, base, 0.82, k * 0.55, 0.13 - k * 0.006)}' fill='${bands[k]}' stroke='${k % 4 === 3 ? '#6E4A26' : '#7A6A42'}' stroke-width='${k % 4 === 3 ? 3.4 : 1.7}' opacity='0.96'/>`
  }
  // 次峰（左下，与主峰以鞍部相连的视觉关系）
  for (let k = 0; k < 7; k++) {
    const base = 300 - k * 40
    s += `<path d='${ring(1085 + k * 6, 845 - k * 5, base, 0.8, 2.1 + k * 0.6, 0.15 - k * 0.008)}' fill='${bands[k + 1]}' stroke='${k % 4 === 3 ? '#6E4A26' : '#7A6A42'}' stroke-width='${k % 4 === 3 ? 3.2 : 1.7}' opacity='0.96'/>`
  }
  // 山脊线（分水岭虚线）+ 河谷（蓝线自鞍部蜿蜒出图）
  s += `<path d='M1352 402 C1280 520 1210 610 1132 806' stroke='#6E4A26' stroke-width='3' stroke-dasharray='4 12' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += `<path d='M1268 588 C1330 680 1246 748 1318 838 C1376 910 1330 972 1396 1040' stroke='#4A7FA5' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<path d='M1268 588 C1330 680 1246 748 1318 838 C1376 910 1330 972 1396 1040' stroke='#8FB8D4' stroke-width='2.6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M1560 700 C1608 786 1544 856 1612 946' stroke='#4A7FA5' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.85'/>`
  // 之字山路：从图廓右下 switchback 爬上主峰
  s += `<path d='M1846 1006 L1620 946 L1790 884 L1576 820 L1736 756 L1540 696 L1678 632 L1496 574 L1596 508 L1408 448' stroke='${accent}' stroke-width='5.5' stroke-dasharray='17 13' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  // 峰标三角 + 高程注记（示意高程，随图走）
  const peak = (x: number, y: number, label: string) =>
    `<path d='M${x} ${y - 26} L${x + 24} ${y + 16} H${x - 24} Z' fill='${accent}' stroke='#FFFFFF' stroke-width='3.5' stroke-linejoin='round'/><circle cx='${x}' cy='${y + 2}' r='4.5' fill='#FFFFFF'/><text x='${x + 36}' y='${y + 8}' font-family='monospace' font-size='34' font-weight='700' fill='${ink}'>${label}</text>`
  s += peak(1352, 402, '2847')
  s += peak(1121, 810, '1932')
  // 等高线高程小注记（压在线上，白底垫）
  for (const [x, y, t] of [[1128, 300, '1600'], [1218, 372, '2000'], [1618, 330, '2000'], [1010, 700, '1200']] as const) {
    s += `<rect x='${x - 6}' y='${y - 24}' width='86' height='32' fill='#FBF7F0' opacity='0.85'/><text x='${x}' y='${y}' font-family='monospace' font-size='26' fill='#6E4A26'>${t}</text>`
  }
  // 指北针 + 比例尺
  s += `<g transform='translate(1796 138)'><circle r='46' fill='none' stroke='${ink}' stroke-width='2.5' opacity='0.6'/><path d='M0 -40 L13 12 L0 2 L-13 12 Z' fill='${accent}'/><text y='-58' font-family='monospace' font-size='30' font-weight='700' fill='${ink}' text-anchor='middle'>N</text></g>`
  let scale = ''
  for (let i = 0; i < 4; i++) scale += `<rect x='${1560 + i * 62}' y='982' width='62' height='13' fill='${i % 2 ? '#FBF7F0' : ink}' stroke='${ink}' stroke-width='2'/>`
  s += scale + `<text x='1560' y='1030' font-family='monospace' font-size='24' fill='${ink}' opacity='0.75'>0</text><text x='1746' y='1030' font-family='monospace' font-size='24' fill='${ink}' opacity='0.75'>2 km</text>`
  return uri(W, H, s)
}

// ── 2. hy-09-bento-grid：真便当盒（1080×1080，标题在上）────────────
// 俯视漆木便当盒：分格里装的不是菜，是书、闹钟、放大镜、灯泡、
// 纸飞机与钥匙——「复杂的事，一格一格装」。筷子斜搭，桌布纹打底。
export function bentoArt(ink: string, accent: string): string {
  const W = 1080, H = 1080
  let s = ''
  // 桌布格纹（下半幅）
  for (let x = 0; x <= W; x += 54) s += `<line x1='${x}' y1='400' x2='${x}' y2='${H}' stroke='${accent}' stroke-width='1.4' opacity='0.10'/>`
  for (let y = 400; y <= H; y += 54) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='${accent}' stroke-width='1.4' opacity='0.10'/>`
  // 盒体投影 + 外框（深漆木）+ 内衬
  s += `<rect x='128' y='486' width='840' height='520' rx='36' fill='${ink}' opacity='0.16'/>`
  s += `<rect x='108' y='452' width='840' height='520' rx='36' fill='#5A3A26'/>`
  s += `<rect x='108' y='452' width='840' height='520' rx='36' fill='none' stroke='#3E2716' stroke-width='6'/>`
  s += `<rect x='140' y='484' width='776' height='456' rx='22' fill='#F3E3C2'/>`
  // 木纹
  const rnd = seeded(7)
  for (let i = 0; i < 22; i++) {
    const y = 470 + rnd() * 490
    s += `<path d='M120 ${r1(y)} Q540 ${r1(y + (rnd() - 0.5) * 26)} 936 ${r1(y)}' stroke='#6E4A2E' stroke-width='2.4' fill='none' opacity='0.5'/>`
  }
  // 分格隔板
  s += `<rect x='548' y='484' width='20' height='456' fill='#5A3A26'/>`
  s += `<rect x='140' y='700' width='408' height='20' fill='#5A3A26'/>`
  s += `<rect x='568' y='700' width='348' height='20' fill='#5A3A26'/>`
  s += `<rect x='738' y='484' width='18' height='216' fill='#5A3A26'/>`
  // 格底色（四格不同食物色垫）
  s += `<rect x='152' y='496' width='384' height='192' rx='14' fill='#FDF6E3'/>`
  s += `<rect x='580' y='496' width='146' height='192' rx='14' fill='#F6D9A8'/>`
  s += `<rect x='768' y='496' width='136' height='192' rx='14' fill='#DCE8C8'/>`
  s += `<rect x='152' y='732' width='384' height='196' rx='14' fill='#F3D9C8'/>`
  s += `<rect x='580' y='732' width='324' height='196' rx='14' fill='#D8E4F0'/>`
  // 格1：摊开的书
  s += `<g transform='rotate(-4 344 592)'><path d='M344 532 C300 512 240 510 196 526 L196 652 C240 636 300 638 344 658 C388 638 448 636 492 652 L492 526 C448 510 388 512 344 532 Z' fill='#FFFFFF' stroke='#8A6D4A' stroke-width='5'/><path d='M344 532 V658' stroke='#C9B48A' stroke-width='4'/>`
  for (let i = 0; i < 4; i++) {
    s += `<path d='M222 ${552 + i * 24} Q282 ${540 + i * 24} 322 ${554 + i * 24}' stroke='#9A8A6A' stroke-width='5' fill='none' opacity='0.75'/>`
    s += `<path d='M366 ${554 + i * 24} Q406 ${540 + i * 24} 466 ${552 + i * 24}' stroke='#9A8A6A' stroke-width='5' fill='none' opacity='0.75'/>`
  }
  s += `<path d='M448 526 l0 64 l-20 -16 l-20 16 l0 -64 Z' fill='${accent}'/></g>`
  // 格2：闹钟
  s += `<circle cx='653' cy='600' r='66' fill='#FFFFFF' stroke='${ink}' stroke-width='8'/>`
  s += `<path d='M606 552 q-26 -34 -52 -22 M700 552 q26 -34 52 -22' stroke='${ink}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='548' cy='528' r='17' fill='${accent}'/><circle cx='758' cy='528' r='17' fill='${accent}'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    s += `<line x1='${r1(653 + Math.cos(a) * 50)}' y1='${r1(600 + Math.sin(a) * 50)}' x2='${r1(653 + Math.cos(a) * 58)}' y2='${r1(600 + Math.sin(a) * 58)}' stroke='${ink}' stroke-width='4'/>`
  }
  s += `<path d='M653 600 L653 556 M653 600 L688 618' stroke='${ink}' stroke-width='8' stroke-linecap='round'/><circle cx='653' cy='600' r='8' fill='${accent}'/>`
  s += `<path d='M612 656 l-14 26 M694 656 l14 26' stroke='${ink}' stroke-width='9' stroke-linecap='round'/>`
  // 格3：灯泡
  s += `<circle cx='836' cy='580' r='54' fill='#F6CE54' stroke='#B97E26' stroke-width='6'/>`
  s += `<path d='M812 566 q10 -26 24 -8 q14 -18 24 8' stroke='#B97E26' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<path d='M816 626 h40 l-5 26 h-30 Z' fill='#8A8177'/><rect x='814' y='654' width='44' height='11' rx='5' fill='#6B6257'/><rect x='818' y='668' width='36' height='11' rx='5' fill='#6B6257'/>`
  for (const [x1, y1, x2, y2] of [[762, 520, 742, 500], [910, 520, 930, 500], [836, 496, 836, 468]] as const)
    s += `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' stroke='#E8A33D' stroke-width='8' stroke-linecap='round'/>`
  // 格4：放大镜压着清单纸（只露勾，不写教学字）
  s += `<g transform='rotate(3 300 830)'><rect x='196' y='756' width='208' height='152' rx='10' fill='#FFFFFF' stroke='#C9B48A' stroke-width='4'/>`
  for (let i = 0; i < 4; i++) {
    s += `<rect x='220' y='${782 + i * 32}' width='20' height='20' rx='5' fill='none' stroke='${accent}' stroke-width='4'/>`
    if (i < 3) s += `<path d='M224 ${792 + i * 32} l6 7 l11 -13' stroke='${accent}' stroke-width='5' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
    s += `<rect x='254' y='${788 + i * 32}' width='${118 - i * 18}' height='9' rx='4' fill='${ink}' opacity='0.35'/>`
  }
  s += '</g>'
  s += `<circle cx='446' cy='812' r='62' fill='#BFE0F2' fill-opacity='0.45' stroke='${ink}' stroke-width='11'/>`
  s += `<path d='M492 858 L548 914' stroke='${ink}' stroke-width='24' stroke-linecap='round'/>`
  s += `<path d='M408 776 q14 -22 40 -26' stroke='#FFFFFF' stroke-width='9' fill='none' stroke-linecap='round' opacity='0.85'/>`
  // 格5：纸飞机 + 钥匙
  s += `<g transform='rotate(-8 700 830)'><path d='M596 884 L828 766 L716 904 L682 838 Z' fill='#FFFFFF' stroke='${ink}' stroke-width='5' stroke-linejoin='round'/><path d='M682 838 L828 766 M716 904 L700 848' stroke='${ink}' stroke-width='4' fill='none' opacity='0.55'/></g>`
  s += `<path d='M612 796 q60 -34 118 -18' stroke='${accent}' stroke-width='5' stroke-dasharray='3 14' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='820' cy='872' r='26' fill='none' stroke='#B97E26' stroke-width='10'/><path d='M800 890 L742 918 M764 906 l4 22 M786 896 l4 22' stroke='#B97E26' stroke-width='10' stroke-linecap='round'/>`
  // 筷子斜搭盒沿 + 散落芝麻/葱花点缀
  s += `<path d='M180 452 L880 372' stroke='#3E2716' stroke-width='15' stroke-linecap='round'/>`
  s += `<path d='M196 486 L896 406' stroke='#54341E' stroke-width='15' stroke-linecap='round'/>`
  const rnd2 = seeded(23)
  for (let i = 0; i < 40; i++) {
    s += `<ellipse cx='${r1(160 + rnd2() * 740)}' cy='${r1(500 + rnd2() * 420)}' rx='5' ry='2.6' fill='${rnd2() > 0.5 ? '#7A9B4A' : '#E8D9B0'}' opacity='0.8' transform='rotate(${r1(rnd2() * 180)} 540 712)'/>`
  }
  return uri(W, H, s)
}

// ── 3. knowledge-infographic-header：星图（1000×1000，标题在上左）───
// 银河带、星座连线、带环行星、山丘上的望远镜剪影；不编来源不列要点。
export function starChartArt(accent: string): string {
  const W = 1000, H = 1000
  let s = `<rect width='${W}' height='${H}' fill='#0B2440'/>`
  s += `<rect width='${W}' height='${H}' fill='#12325A' opacity='0.45'/>`
  // 银河带：斜贯的星尘团簇
  const rnd = seeded(41)
  for (let i = 0; i < 260; i++) {
    const t = rnd()
    const cx = 120 + t * 880, cy = 880 - t * 720 + (rnd() - 0.5) * 210
    s += `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(1 + rnd() * 3.4)}' fill='${rnd() > 0.82 ? '#F6D9A8' : '#DCE9F7'}' opacity='${r1(0.18 + rnd() * 0.6)}'/>`
  }
  for (let i = 0; i < 26; i++) {
    const t = rnd()
    s += `<circle cx='${r1(140 + t * 840)}' cy='${r1(860 - t * 700 + (rnd() - 0.5) * 150)}' r='${r1(26 + rnd() * 52)}' fill='#9FC2E8' opacity='0.055'/>`
  }
  s += starfield(W, H, 190, 97, '#FFFFFF', 900)
  // 星座一：北斗状勺形（右上）
  const dipper: Array<[number, number]> = [[612, 300], [676, 330], [736, 322], [786, 366], [838, 348], [884, 396], [928, 372]]
  s += `<path d='${dipper.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')}' stroke='${accent}' stroke-width='2.6' fill='none' opacity='0.85'/>`
  for (const [x, y] of dipper) s += `<circle cx='${x}' cy='${y}' r='7' fill='#FFFFFF'/><circle cx='${x}' cy='${y}' r='14' fill='none' stroke='${accent}' stroke-width='1.8' opacity='0.7'/>`
  // 星座二：猎户腰带三连星（中左下）
  const orion: Array<[number, number]> = [[238, 560], [306, 596], [374, 632], [262, 478], [398, 540], [300, 700], [430, 668]]
  s += `<path d='M262 478 L238 560 L306 596 L374 632 L398 540 M306 596 L300 700 M374 632 L430 668' stroke='${accent}' stroke-width='2.4' fill='none' opacity='0.8'/>`
  for (const [x, y] of orion) s += `<circle cx='${x}' cy='${y}' r='6.5' fill='#FFF3D0'/><circle cx='${x}' cy='${y}' r='13' fill='none' stroke='${accent}' stroke-width='1.6' opacity='0.65'/>`
  // 带环行星（右中）+ 小卫星 + 轨道虚线
  s += `<ellipse cx='748' cy='600' rx='196' ry='62' fill='none' stroke='${accent}' stroke-width='2.4' stroke-dasharray='8 10' opacity='0.6' transform='rotate(-14 748 600)'/>`
  s += `<circle cx='748' cy='600' r='86' fill='#D9A05B'/>`
  s += `<path d='M668 566 q80 -30 160 0 M662 606 q86 -26 172 0 M676 644 q72 -22 144 0' stroke='#B97E3A' stroke-width='13' fill='none' opacity='0.75'/>`
  s += `<circle cx='716' cy='560' r='17' fill='#C98A44'/><circle cx='792' cy='636' r='12' fill='#C98A44'/>`
  s += `<ellipse cx='748' cy='612' rx='168' ry='40' fill='none' stroke='#F0D9AE' stroke-width='17' opacity='0.92' transform='rotate(-14 748 612)'/>`
  s += `<ellipse cx='748' cy='612' rx='196' ry='48' fill='none' stroke='#C9A86A' stroke-width='7' opacity='0.8' transform='rotate(-14 748 612)'/>`
  s += `<circle cx='922' cy='512' r='19' fill='#E8EEF5'/><circle cx='915' cy='505' r='5' fill='#B9C6D4'/><circle cx='930' cy='520' r='4' fill='#B9C6D4'/>`
  // 彗星
  s += `<path d='M150 300 L330 210' stroke='#FFFFFF' stroke-width='5' stroke-linecap='round' opacity='0.9'/>`
  s += `<path d='M150 300 L300 224 M150 300 L286 252' stroke='${accent}' stroke-width='2.6' stroke-linecap='round' opacity='0.65'/>`
  s += `<circle cx='146' cy='302' r='10' fill='#FFFFFF'/>`
  // 山丘 + 松树剪影 + 望远镜与观星人
  s += `<path d='M0 884 Q240 812 480 862 Q740 916 1000 852 L1000 1000 L0 1000 Z' fill='#071A30'/>`
  const pine = (x: number, y: number, h: number) =>
    `<path d='M${x} ${y - h} L${x + h * 0.2} ${y - h * 0.62} L${x + h * 0.1} ${y - h * 0.62} L${x + h * 0.26} ${y - h * 0.3} L${x + h * 0.05} ${y - h * 0.3} L${x + h * 0.05} ${y} L${x - h * 0.05} ${y} L${x - h * 0.05} ${y - h * 0.3} L${x - h * 0.26} ${y - h * 0.3} L${x - h * 0.1} ${y - h * 0.62} L${x - h * 0.2} ${y - h * 0.62} Z' fill='#04101F'/>`
  s += pine(70, 916, 150) + pine(140, 928, 104) + pine(908, 902, 132) + pine(962, 918, 92)
  // 望远镜：镜筒斜指星座 + 三脚架；旁坐小人
  s += `<g transform='rotate(-32 430 806)'><rect x='330' y='782' width='212' height='46' rx='20' fill='#E8EEF5'/><rect x='330' y='782' width='52' height='46' fill='${accent}'/><rect x='508' y='790' width='44' height='30' rx='12' fill='#B9C6D4'/><circle cx='552' cy='805' r='13' fill='#7FB2E8'/></g>`
  s += `<path d='M436 838 L396 940 M436 838 L446 942 M436 838 L486 936' stroke='#E8EEF5' stroke-width='11' stroke-linecap='round'/>`
  s += `<circle cx='436' cy='838' r='15' fill='${accent}'/>`
  s += `<circle cx='566' cy='852' r='24' fill='#F0C8A0'/><path d='M566 876 q-34 8 -38 58 l76 0 q-4 -50 -38 -58 Z' fill='#C8402A'/><path d='M540 934 l-36 22 M592 934 l40 18' stroke='#1E2A3A' stroke-width='17' stroke-linecap='round'/>`
  s += `<path d='M542 830 q24 -20 48 0 l-4 -22 q-20 -12 -40 0 Z' fill='#1E2A3A'/>`
  // 帐篷小灯
  s += `<path d='M700 948 L772 862 L844 948 Z' fill='#E8873A'/><path d='M772 862 L744 948 L800 948 Z' fill='#B95F1E'/><circle cx='772' cy='922' r='13' fill='#FFE9A8'/>`
  return uri(W, H, s)
}

// ── 4. knowledge-qa-card：注意力连线（1000×1000，标题在上）─────────
// 一句话的词牌排开，弧线粗细即「看谁更多」；只抛问题，不给答案。
export function attentionArt(accent: string): string {
  const W = 1000, H = 1000
  let s = `<rect width='${W}' height='${H}' fill='#1B1845'/>`
  s += starfield(W, 460, 70, 55, '#C7C2F2')
  const words = ['the', 'cat', 'sat', 'on', 'the', 'warm', 'mat']
  const xs = words.map((_, i) => 108 + i * 132)
  const chipY = 760
  // 注意力弧线：粗细/透明度各异，汇向被高亮的 cat
  const arcs: Array<[number, number, number, number]> = [
    // fromIdx, toIdx, height, weight
    [1, 2, 300, 13], [1, 5, 420, 9], [1, 6, 500, 6], [2, 5, 240, 7],
    [2, 6, 330, 11], [5, 6, 210, 8], [0, 1, 150, 5], [3, 6, 280, 4.5], [4, 6, 190, 5.5],
  ]
  for (const [a, b, hgt, wdt] of arcs) {
    const x1 = xs[a], x2 = xs[b], mx = (x1 + x2) / 2
    s += `<path d='M${x1} ${chipY - 14} Q${mx} ${chipY - 14 - hgt} ${x2} ${chipY - 14}' stroke='${accent}' stroke-width='${wdt}' fill='none' stroke-linecap='round' opacity='${r1(0.34 + wdt * 0.045)}'/>`
    s += `<circle cx='${x2}' cy='${chipY - 14}' r='${r1(4 + wdt * 0.55)}' fill='${accent}'/>`
  }
  // 眼睛：悬在弧线上方，视线虚线落到 cat
  s += `<path d='M382 300 Q500 196 618 300 Q500 404 382 300 Z' fill='#FFFFFF'/>`
  s += `<circle cx='500' cy='300' r='56' fill='#3E3480'/><circle cx='500' cy='300' r='27' fill='#14102E'/><circle cx='518' cy='282' r='11' fill='#FFFFFF'/>`
  s += `<path d='M382 300 Q500 196 618 300' stroke='${accent}' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<path d='M470 368 L268 726 M530 368 L392 726' stroke='${accent}' stroke-width='3.4' stroke-dasharray='9 11' opacity='0.75'/>`
  // 词牌
  words.forEach((w, i) => {
    const hot = i === 1
    s += `<rect x='${xs[i] - 56}' y='${chipY}' width='112' height='76' rx='16' fill='${hot ? accent : '#2A2560'}' stroke='${hot ? '#FFFFFF' : '#554E9E'}' stroke-width='${hot ? 4 : 2.6}'/>`
    s += `<text x='${xs[i]}' y='${chipY + 50}' font-family='monospace' font-size='34' font-weight='700' fill='${hot ? '#1B1845' : '#E4E1FA'}' text-anchor='middle'>${w}</text>`
    s += `<circle cx='${xs[i]}' cy='${chipY - 14}' r='7' fill='${hot ? '#FFFFFF' : accent}'/>`
  })
  // 权重小条（词牌下方，无数字）
  const weights = [0.24, 1, 0.72, 0.18, 0.3, 0.55, 0.86]
  weights.forEach((v, i) => {
    s += `<rect x='${xs[i] - 44}' y='872' width='88' height='13' rx='6' fill='#2A2560'/>`
    s += `<rect x='${xs[i] - 44}' y='872' width='${r1(88 * v)}' height='13' rx='6' fill='${accent}' opacity='${r1(0.45 + v * 0.55)}'/>`
  })
  s += `<path d='M84 928 H916' stroke='#554E9E' stroke-width='2.6' stroke-dasharray='3 12' stroke-linecap='round'/>`
  return uri(W, H, s)
}

// ── 5. knowledge-stat-cards：数据天际线（1080×1080，标题在上左）────
// 柱状图长成楼群，折线是穿楼而过的路，放大镜压住一栋楼——
// 讲「数字会挑着说」，封面不放任何编造数字。
export function dataSkylineArt(accent: string): string {
  const W = 1080, H = 1080
  let s = `<rect width='${W}' height='${H}' fill='#0B1220'/>`
  s += starfield(W, 520, 80, 63, '#9FC2E8')
  // 月亮 + 远楼剪影
  s += `<circle cx='918' cy='168' r='54' fill='#F2E3B8'/><circle cx='896' cy='150' r='48' fill='#0B1220'/>`
  const rnd = seeded(19)
  for (let x = -20; x < W; x += 92) {
    const hgt = 300 + rnd() * 260
    s += `<rect x='${x}' y='${r1(980 - hgt)}' width='78' height='${r1(hgt)}' fill='#14233C'/>`
  }
  // 主楼群 = 柱状图（高低错落，窗格点亮）
  const bars: Array<[number, number, string]> = [
    [64, 330, '#1E4E79'], [196, 470, '#2563A8'], [328, 392, '#1E4E79'], [460, 612, '#2E7FC4'],
    [592, 520, '#2563A8'], [724, 716, '#38BDF8'], [856, 448, '#2563A8'],
  ]
  for (const [x, hgt, fill] of bars) {
    s += `<rect x='${x}' y='${980 - hgt}' width='108' height='${hgt}' fill='${fill}'/>`
    s += `<rect x='${x}' y='${980 - hgt}' width='108' height='14' fill='#FFFFFF' opacity='0.35'/>`
    for (let wy = 980 - hgt + 36; wy < 946; wy += 44) {
      for (let wx = x + 16; wx < x + 88; wx += 30) {
        if (rnd() > 0.42) s += `<rect x='${wx}' y='${wy}' width='17' height='24' fill='${rnd() > 0.78 ? '#F6CE54' : '#CFE8FA'}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
      }
    }
  }
  // 折线马路穿楼而过 + 节点
  const pts: Array<[number, number]> = [[118, 612], [250, 492], [382, 568], [514, 352], [646, 438], [778, 246], [910, 512]]
  s += `<path d='${pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')}' stroke='#F6CE54' stroke-width='9' fill='none' stroke-linejoin='round' stroke-linecap='round'/>`
  for (const [x, y] of pts) s += `<circle cx='${x}' cy='${y}' r='13' fill='#0B1220' stroke='#F6CE54' stroke-width='6'/>`
  // 放大镜压住最高楼，镜内窗格放大
  s += `<circle cx='778' cy='330' r='150' fill='#BFE0F2' fill-opacity='0.16' stroke='#E8EEF5' stroke-width='17'/>`
  for (let wy = 238; wy < 420; wy += 58) for (let wx = 700; wx < 856; wx += 52)
    s += `<rect x='${wx}' y='${wy}' width='34' height='42' fill='#F6CE54' opacity='0.9'/>`
  s += `<path d='M884 436 L1006 572' stroke='#E8EEF5' stroke-width='40' stroke-linecap='round'/>`
  s += `<path d='M884 436 L1006 572' stroke='${accent}' stroke-width='15' stroke-linecap='round'/>`
  s += `<path d='M688 248 q26 -40 74 -50' stroke='#FFFFFF' stroke-width='12' fill='none' stroke-linecap='round' opacity='0.8'/>`
  // 地面轴线 + 刻度（无数字）+ 小车
  s += `<rect y='980' width='${W}' height='100' fill='#08101E'/>`
  s += `<line x1='40' y1='980' x2='1040' y2='980' stroke='${accent}' stroke-width='5'/>`
  for (let x = 118; x <= 910; x += 132) s += `<line x1='${x}' y1='980' x2='${x}' y2='1004' stroke='${accent}' stroke-width='4' opacity='0.7'/>`
  s += `<g><rect x='300' y='1018' width='118' height='34' rx='12' fill='#C8402A'/><path d='M322 1018 l18 -24 h44 l18 24 Z' fill='#C8402A'/><rect x='348' y='1000' width='32' height='18' fill='#CFE8FA'/><circle cx='330' cy='1054' r='14' fill='#0B1220' stroke='#E8EEF5' stroke-width='4'/><circle cx='390' cy='1054' r='14' fill='#0B1220' stroke='#E8EEF5' stroke-width='4'/></g>`
  s += `<path d='M60 1036 h200 M470 1036 h240 M770 1036 h250' stroke='#F6CE54' stroke-width='6' stroke-dasharray='34 26' opacity='0.65'/>`
  return uri(W, H, s)
}

// ── 6. knowledge-flow-steps：下一词牌局（1920×1080，标题在左）──────
// 长卷上句子写到一半停住，三个候选词牌扇开、一个被选中高亮，
// 骰子与概率小条在旁——只问「下一句说什么」，步骤留正文。
export function nextWordArt(accent: string): string {
  const W = 1920, H = 1080
  let s = `<rect width='${W}' height='${H}' fill='#0C4A44'/>`
  // 桌面纹理点阵
  for (let x = 70; x < W; x += 76) for (let y = 64; y < H; y += 76)
    s += `<circle cx='${x}' cy='${y}' r='2.6' fill='#FFFFFF' opacity='0.09'/>`
  // 长卷纸（右半，微斜）+ 卷轴两端
  s += `<g transform='rotate(-2 1330 560)'>`
  s += `<rect x='880' y='300' width='900' height='520' rx='18' fill='#FDF6E3'/>`
  s += `<rect x='880' y='300' width='900' height='520' rx='18' fill='none' stroke='#D8C69A' stroke-width='4'/>`
  for (let y = 392; y < 790; y += 64) s += `<line x1='936' y1='${y}' x2='1724' y2='${y}' stroke='#E4D5AE' stroke-width='3'/>`
  s += `<rect x='852' y='272' width='42' height='576' rx='21' fill='#8A5A34'/><rect x='1766' y='272' width='42' height='576' rx='21' fill='#8A5A34'/>`
  s += `<circle cx='873' cy='272' r='27' fill='#6E4525'/><circle cx='1787' cy='272' r='27' fill='#6E4525'/>`
  s += `<circle cx='873' cy='848' r='27' fill='#6E4525'/><circle cx='1787' cy='848' r='27' fill='#6E4525'/>`
  // 已写句子：词块逐个落纸，末尾光标闪烁位
  const done = ['the', 'river', 'keeps', 'flowing', 'toward']
  let cx = 948
  done.forEach((w, i) => {
    const wdt = 44 + w.length * 27
    s += `<rect x='${cx}' y='428' width='${wdt}' height='72' rx='14' fill='${i === 4 ? '#0F766E' : '#E9DFC4'}'/>`
    s += `<text x='${cx + wdt / 2}' y='476' font-family='monospace' font-size='36' font-weight='700' fill='${i === 4 ? '#FFFFFF' : '#4A3F28'}' text-anchor='middle'>${w}</text>`
    cx += wdt + 22
  })
  s += `<rect x='${cx + 4}' y='428' width='14' height='72' fill='#C8402A'/>`
  s += `<text x='948' y='392' font-family='monospace' font-size='27' fill='#9A8A6A' letter-spacing='4'>SO FAR, IT WROTE:</text>`
  s += '</g>'
  // 三张候选词牌扇开，中间被选中抬高
  const cards: Array<[number, number, number, string, number, boolean]> = [
    [1080, 700, -11, 'the sea', 0.52, false], [1330, 652, 0, 'tomorrow', 0.81, true], [1580, 700, 11, 'a dream', 0.34, false],
  ]
  for (const [x, y, rot, w, p, hot] of cards) {
    s += `<g transform='rotate(${rot} ${x} ${y})'>`
    s += `<rect x='${x - 128}' y='${y - 92}' width='256' height='196' rx='20' fill='${hot ? '#C8402A' : '#FFFFFF'}' stroke='${hot ? '#8F2A1A' : '#D8C69A'}' stroke-width='5'/>`
    s += `<text x='${x}' y='${y - 6}' font-family='monospace' font-size='40' font-weight='700' fill='${hot ? '#FFFFFF' : '#4A3F28'}' text-anchor='middle'>${w}</text>`
    s += `<rect x='${x - 84}' y='${y + 26}' width='168' height='15' rx='7' fill='${hot ? '#8F2A1A' : '#E9DFC4'}'/>`
    s += `<rect x='${x - 84}' y='${y + 26}' width='${r1(168 * p)}' height='15' rx='7' fill='${hot ? '#F6CE54' : accent}'/>`
    s += `<circle cx='${x}' cy='${y - 62}' r='9' fill='${hot ? '#F6CE54' : '#D8C69A'}'/>`
    s += '</g>'
  }
  // 选中箭头 + 骰子
  s += `<path d='M1330 520 v34 M1312 536 l18 20 l18 -20' stroke='#F6CE54' stroke-width='9' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<g transform='rotate(14 1690 920)'><rect x='1624' y='854' width='132' height='132' rx='24' fill='#FFFFFF'/><circle cx='1662' cy='892' r='15' fill='#C8402A'/><circle cx='1718' cy='892' r='15' fill='#1C1917'/><circle cx='1690' cy='920' r='15' fill='#1C1917'/><circle cx='1662' cy='948' r='15' fill='#1C1917'/><circle cx='1718' cy='948' r='15' fill='#C8402A'/></g>`
  // 铅笔斜搭卷边
  s += `<g transform='rotate(24 960 920)'><rect x='820' y='900' width='280' height='36' fill='#F6CE54'/><path d='M1100 900 l62 18 l-62 18 Z' fill='#F0D9AE'/><path d='M1136 912 l26 6 l-26 6 Z' fill='#1C1917'/><rect x='820' y='900' width='34' height='36' fill='#C96F8A'/></g>`
  // 左下散落词块（标题区下方点缀）
  const loose: Array<[number, number, number, string]> = [[180, 880, -7, 'maybe'], [380, 940, 5, 'always'], [600, 872, -3, 'never']]
  for (const [x, y, rot, w] of loose) {
    const wdt = 44 + w.length * 25
    s += `<g transform='rotate(${rot} ${x} ${y})'><rect x='${x - wdt / 2}' y='${y - 34}' width='${wdt}' height='68' rx='13' fill='#FFFFFF' opacity='0.92'/><text x='${x}' y='${y + 13}' font-family='monospace' font-size='33' font-weight='700' fill='#0C4A44' text-anchor='middle'>${w}</text></g>`
  }
  return uri(W, H, s)
}

// ── 7. knowledge-comparison：天平实物对比（1080×1080，标题在上）────
// 左盘：齿轮 + 规则手册（写死的规则）；右盘：从数据点里长出的苗
// （喂例子）。横梁微倾，VS 徽章压在支点。
export function balanceArt(accent: string): string {
  const W = 1080, H = 1080
  let s = `<rect width='${W}' height='${H}' fill='#1E293B'/>`
  // 背景竖分双色 + 中缝
  s += `<rect width='540' height='${H}' fill='#24344D'/><rect x='540' width='540' height='${H}' fill='#17352E'/>`
  for (let x = 60; x < W; x += 72) for (let y = 420; y < H; y += 72)
    s += `<circle cx='${x}' cy='${y}' r='2.4' fill='#FFFFFF' opacity='0.07'/>`
  s += `<line x1='540' y1='330' x2='540' y2='1000' stroke='#FFFFFF' stroke-width='2.6' stroke-dasharray='4 14' opacity='0.3'/>`
  // 支柱 + 底座
  s += `<path d='M540 400 L596 940 H484 Z' fill='#C9A86A'/>`
  s += `<path d='M540 400 L596 940 H540 Z' fill='#A9884E'/>`
  s += `<rect x='392' y='940' width='296' height='40' rx='12' fill='#8A6D3E'/>`
  s += `<rect x='432' y='980' width='216' height='30' rx='10' fill='#6E562E'/>`
  s += `<circle cx='540' cy='700' r='30' fill='#1E293B' stroke='#C9A86A' stroke-width='7'/>`
  // 横梁（微倾：右低左高）+ 吊绳 + 秤盘
  const beamY = 400, tilt = 34
  s += `<path d='M196 ${beamY - tilt} L884 ${beamY + tilt}' stroke='#C9A86A' stroke-width='24' stroke-linecap='round'/>`
  s += `<circle cx='196' cy='${beamY - tilt}' r='19' fill='#E8C98F'/><circle cx='884' cy='${beamY + tilt}' r='19' fill='#E8C98F'/>`
  const pan = (cx: number, topY: number, panY: number): string => {
    let g = `<path d='M${cx} ${topY} L${cx - 118} ${panY} M${cx} ${topY} L${cx + 118} ${panY} M${cx} ${topY} L${cx} ${panY - 6}' stroke='#E8C98F' stroke-width='5.5'/>`
    g += `<path d='M${cx - 142} ${panY} Q${cx} ${panY + 84} ${cx + 142} ${panY} L${cx + 122} ${panY - 14} Q${cx} ${panY + 52} ${cx - 122} ${panY - 14} Z' fill='#C9A86A'/>`
    g += `<ellipse cx='${cx}' cy='${panY - 8}' rx='128' ry='17' fill='#E8C98F'/>`
    return g
  }
  s += pan(196, beamY - tilt + 8, 648)
  s += pan(884, beamY + tilt + 8, 716)
  // 左盘实物：规则手册 + 齿轮组
  s += `<g transform='rotate(-5 196 600)'><rect x='104' y='528' width='184' height='116' rx='10' fill='#F3EAD2'/><rect x='104' y='528' width='30' height='116' fill='#8A3324'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='150' y='${552 + i * 24}' width='${112 - i * 16}' height='9' rx='4' fill='#4A3F28' opacity='0.55'/>`
  s += '</g>'
  const gear = (cx: number, cy: number, r: number, fill: string): string => {
    let g = ''
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      g += `<rect x='${r1(cx + Math.cos(a) * r * 0.92 - r * 0.17)}' y='${r1(cy + Math.sin(a) * r * 0.92 - r * 0.17)}' width='${r1(r * 0.34)}' height='${r1(r * 0.34)}' rx='5' fill='${fill}' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(cx + Math.cos(a) * r * 0.92)} ${r1(cy + Math.sin(a) * r * 0.92)})'/>`
    }
    g += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${fill}'/><circle cx='${cx}' cy='${cy}' r='${r1(r * 0.42)}' fill='#24344D'/><circle cx='${cx}' cy='${cy}' r='${r1(r * 0.2)}' fill='${fill}'/>`
    return g
  }
  s += gear(150, 492, 52, '#8FA3BC') + gear(248, 516, 38, '#6E84A3') + gear(196, 448, 30, accent)
  // 右盘实物：土盆 + 苗 + 数据点果实
  s += `<path d='M800 716 h168 l-18 74 h-132 Z' fill='#B95F1E'/><rect x='790' y='700' width='188' height='28' rx='9' fill='#8F4513'/>`
  s += `<path d='M884 700 C880 620 888 560 884 500' stroke='#3E7D4F' stroke-width='13' fill='none' stroke-linecap='round'/>`
  const leaf = (x: number, y: number, rot: number, k: number) =>
    `<path d='M0 0 Q${46 * k} ${-34 * k} ${96 * k} ${-8 * k} Q${48 * k} ${26 * k} 0 0 Z' fill='#4A9B5E' transform='translate(${x} ${y}) rotate(${rot})'/>`
  s += leaf(884, 600, -38, 1) + leaf(884, 556, 196, 0.92) + leaf(884, 512, -24, 0.8) + leaf(884, 500, 172, 0.72)
  const rnd = seeded(31)
  for (let i = 0; i < 22; i++) {
    const a = rnd() * Math.PI * 2, d = 40 + rnd() * 120
    s += `<circle cx='${r1(884 + Math.cos(a) * d)}' cy='${r1(560 + Math.sin(a) * d * 0.78)}' r='${r1(4 + rnd() * 6)}' fill='${rnd() > 0.5 ? '#F6CE54' : '#7FD9B6'}' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
  }
  // 支点 VS 徽章
  s += `<circle cx='540' cy='400' r='62' fill='#C8402A' stroke='#FFFFFF' stroke-width='6'/>`
  s += `<text x='540' y='424' font-family='Arial' font-size='54' font-weight='900' fill='#FFFFFF' text-anchor='middle'>VS</text>`
  // 地面影
  s += `<ellipse cx='540' cy='1032' rx='330' ry='26' fill='#000000' opacity='0.35'/>`
  return uri(W, H, s)
}

// ── 8. course-live-class：直播课堂实景（1080×1920，标题在上）───────
// 黑板粉笔结构图、讲师指点、学生后脑勺与课桌、窗光、挂钟、
// 墙上便签——像站在教室后排拍的一张。
export function classroomArt(primary: string, accent: string): string {
  const W = 1080, H = 1920
  let s = ''
  // 教室墙面（下 2/3）+ 地板
  s += `<rect y='600' width='${W}' height='900' fill='#EFE6D2'/>`
  s += `<rect y='1500' width='${W}' height='420' fill='#C8A87E'/>`
  for (let x = 0; x <= W; x += 120) s += `<line x1='${x}' y1='1500' x2='${x - 90}' y2='1920' stroke='#A9885E' stroke-width='4' opacity='0.6'/>`
  s += `<rect y='1488' width='${W}' height='14' fill='#8A6D4A'/>`
  // 窗（左）+ 光束
  s += `<rect x='44' y='660' width='216' height='520' fill='#CFE4F2' stroke='#8A6D4A' stroke-width='12'/>`
  s += `<line x1='152' y1='660' x2='152' y2='1180' stroke='#8A6D4A' stroke-width='9'/><line x1='44' y1='920' x2='260' y2='920' stroke='#8A6D4A' stroke-width='9'/>`
  s += `<circle cx='110' cy='760' r='34' fill='#F6CE54'/><path d='M44 1060 q60 -44 108 0 q54 -40 108 0 v120 H44 Z' fill='#9DBE8E'/>`
  s += `<path d='M260 700 L760 1080 L700 1500 L260 1180 Z' fill='#FFF3D0' opacity='0.28'/>`
  // 黑板 + 木框 + 粉笔槽
  s += `<rect x='300' y='648' width='724' height='560' rx='14' fill='#274435'/>`
  s += `<rect x='300' y='648' width='724' height='560' rx='14' fill='none' stroke='#8A5A34' stroke-width='18'/>`
  s += `<rect x='330' y='1216' width='664' height='20' fill='#8A5A34'/>`
  s += `<rect x='420' y='1202' width='52' height='13' rx='6' fill='#FFFFFF'/><rect x='500' y='1202' width='40' height='13' rx='6' fill='#F6CE54'/><rect x='880' y='1196' width='74' height='19' rx='5' fill='#5A3A26'/>`
  // 粉笔结构图：金字塔骨架 + 圈注 + 箭头（不写教学字）
  const chalk = '#F4F1E4'
  s += `<path d='M662 730 L492 1080 H832 Z' fill='none' stroke='${chalk}' stroke-width='7' stroke-linejoin='round'/>`
  s += `<path d='M590 906 H734 M546 992 H778' stroke='${chalk}' stroke-width='5' opacity='0.85'/>`
  s += `<rect x='606' y='776' width='112' height='44' rx='8' fill='none' stroke='#F6CE54' stroke-width='6'/>`
  s += `<rect x='556' y='928' width='96' height='38' rx='8' fill='none' stroke='${chalk}' stroke-width='5'/>`
  s += `<rect x='672' y='928' width='96' height='38' rx='8' fill='none' stroke='${chalk}' stroke-width='5'/>`
  s += `<path d='M662 820 V922 M604 966 v-30 M720 966 v-30' stroke='${chalk}' stroke-width='4.5' stroke-dasharray='8 9'/>`
  s += `<ellipse cx='662' cy='798' rx='104' ry='52' fill='none' stroke='#F08A7A' stroke-width='6' transform='rotate(-4 662 798)'/>`
  s += `<path d='M852 770 q70 26 44 96 M884 842 l12 30 l-32 -8' stroke='#F6CE54' stroke-width='6' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='${356 + i * 8}' y='${724 + i * 56}' width='${150 - i * 26}' height='11' rx='5' fill='${chalk}' opacity='0.5'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='872' y='${1000 + i * 52}' width='${104 - i * 22}' height='11' rx='5' fill='${chalk}' opacity='0.45'/>`
  // 粉笔灰
  const rnd = seeded(13)
  for (let i = 0; i < 90; i++) s += `<circle cx='${r1(330 + rnd() * 660)}' cy='${r1(680 + rnd() * 500)}' r='${r1(1 + rnd() * 2.4)}' fill='#FFFFFF' opacity='${r1(0.1 + rnd() * 0.3)}'/>`
  // 挂钟 + 便签墙（右上小）
  s += `<circle cx='972' cy='716' r='46' fill='#FFFFFF' stroke='#8A5A34' stroke-width='9'/>`
  s += `<path d='M972 716 L972 684 M972 716 L994 728' stroke='#1C1917' stroke-width='7' stroke-linecap='round'/>`
  // 讲师（板前右侧，侧身指图）
  s += `<ellipse cx='902' cy='1506' rx='104' ry='20' fill='#000000' opacity='0.18'/>`
  s += `<path d='M872 1230 h62 l10 252 h-34 l-12 -190 l-14 190 h-34 Z' fill='#2E3A4A'/>`
  s += `<path d='M844 1482 h48 v20 h-56 Z M908 1482 h48 v20 h-56 Z' fill='#1C1917'/>`
  s += `<path d='M852 1036 q50 -26 100 0 l14 206 q-64 22 -128 0 Z' fill='${primary}'/>`
  s += `<path d='M878 1018 l24 44 l24 -44 l-24 -14 Z' fill='#FFFFFF'/>`
  s += `<circle cx='902' cy='962' r='52' fill='#F0C8A0'/>`
  s += `<path d='M850 958 q-4 -62 52 -64 q56 2 52 64 q-8 -34 -52 -36 q-44 2 -52 36 Z' fill='#2A2118'/>`
  s += `<circle cx='884' cy='966' r='5.5' fill='#1C1917'/><circle cx='922' cy='966' r='5.5' fill='#1C1917'/>`
  s += `<path d='M888 992 q14 10 28 0' stroke='#B97E5A' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<rect x='862' y='946' width='36' height='28' rx='9' fill='none' stroke='#1C1917' stroke-width='5'/><rect x='908' y='946' width='36' height='28' rx='9' fill='none' stroke='#1C1917' stroke-width='5'/>`
  // 指向金字塔的手臂 + 粉笔
  s += `<path d='M858 1072 Q786 1010 736 922' stroke='${primary}' stroke-width='40' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='730' cy='914' r='21' fill='#F0C8A0'/><rect x='706' y='884' width='36' height='12' rx='6' fill='#FFFFFF' transform='rotate(-38 724 890)'/>`
  s += `<path d='M950 1076 Q990 1160 978 1246' stroke='${primary}' stroke-width='40' fill='none' stroke-linecap='round'/><circle cx='977' cy='1256' r='20' fill='#F0C8A0'/>`
  // 讲台 + 水杯 + 书
  s += `<path d='M330 1330 h300 l-24 176 h-252 Z' fill='#8A5A34'/><rect x='314' y='1306' width='332' height='32' rx='9' fill='#6E4525'/>`
  s += `<rect x='386' y='1268' width='104' height='38' rx='6' fill='#C8402A'/><rect x='396' y='1238' width='92' height='32' rx='6' fill='${accent}'/>`
  s += `<rect x='548' y='1252' width='44' height='54' rx='8' fill='#FFFFFF' stroke='#8A8177' stroke-width='4'/><path d='M560 1232 q-8 -18 2 -32 M580 1232 q-8 -18 2 -32' stroke='#B9C6D4' stroke-width='5' fill='none' stroke-linecap='round'/>`
  // 学生后排：课桌 + 后脑勺（前景剪影层）
  const student = (x: number, y: number, k: number, hair: string, shirt: string): string => {
    let g = `<rect x='${x - 150 * k}' y='${y + 96 * k}' width='${300 * k}' height='${30 * k}' rx='${8 * k}' fill='#A97C50'/>`
    g += `<rect x='${x - 132 * k}' y='${y + 126 * k}' width='${22 * k}' height='${120 * k}' fill='#8A6238'/><rect x='${x + 110 * k}' y='${y + 126 * k}' width='${22 * k}' height='${120 * k}' fill='#8A6238'/>`
    g += `<path d='M${x - 86 * k} ${y + 104 * k} q6 ${-84 * k} ${86 * k} ${-84 * k} q${80 * k} 0 ${86 * k} ${84 * k} Z' fill='${shirt}'/>`
    g += `<circle cx='${x}' cy='${y - 34 * k}' r='${56 * k}' fill='#F0C8A0'/>`
    g += `<path d='M${x - 56 * k} ${y - 30 * k} q${-6 * k} ${-62 * k} ${56 * k} ${-62 * k} q${62 * k} 0 ${56 * k} ${62 * k} q${-28 * k} ${-30 * k} ${-56 * k} ${-30 * k} q${-28 * k} 0 ${-56 * k} ${30 * k} Z' fill='${hair}'/>`
    return g
  }
  s += student(210, 1620, 0.92, '#2A2118', '#7A9B6D')
  s += student(880, 1612, 0.92, '#4A2E1E', '#C96F4A')
  s += `<circle cx='880' cy='1506' r='26' fill='#4A2E1E'/>`
  s += student(545, 1740, 1.18, '#1C1917', primary)
  // 桌上笔记本 + 铅笔
  s += `<g transform='rotate(-6 330 1736)'><rect x='262' y='1700' width='136' height='74' rx='8' fill='#FFFFFF'/><path d='M330 1700 v74' stroke='#D8C69A' stroke-width='4'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='276' y='${1716 + i * 19}' width='42' height='7' rx='3' fill='#9A8A6A' opacity='0.7'/><rect x='344' y='${1716 + i * 19}' width='42' height='7' rx='3' fill='#9A8A6A' opacity='0.7'/>`
  s += '</g>'
  return uri(W, H, s)
}

// ── 9. course-enroll-offer：工作坊桌面（1080×1440，标题在上）───────
// 课程主体是「做作品的桌子」：笔记本电脑上的线框稿、速写本、
// 便签墙、书堆与台灯；价格信息退到小票式价签，不逼单。
export function workshopArt(accent: string): string {
  const W = 1080, H = 1440
  let s = ''
  // 奶油纸面场景板
  s += `<rect x='56' y='520' width='968' height='864' rx='28' fill='#FBF6E7'/>`
  s += `<rect x='56' y='520' width='968' height='864' rx='28' fill='none' stroke='#E4D5AE' stroke-width='4'/>`
  // 便签墙（板面上部）
  const notes: Array<[number, number, number, string]> = [
    [150, 596, -5, '#F6CE54'], [286, 580, 4, '#F2A7B8'], [422, 600, -3, '#A8D8B9'],
    [700, 584, 5, '#F6CE54'], [836, 600, -4, '#A8C8E8'],
  ]
  for (const [x, y, rot, fill] of notes) {
    s += `<g transform='rotate(${rot} ${x + 56} ${y + 56})'><rect x='${x}' y='${y}' width='112' height='112' rx='8' fill='${fill}'/><circle cx='${x + 56}' cy='${y + 16}' r='8' fill='#C8402A'/>`
    for (let i = 0; i < 3; i++) s += `<rect x='${x + 18}' y='${y + 42 + i * 22}' width='${76 - i * 18}' height='8' rx='4' fill='#4A3F28' opacity='0.45'/>`
    s += '</g>'
  }
  // 桌面
  s += `<rect x='56' y='1120' width='968' height='264' fill='#D9B98A'/>`
  for (let x = 120; x < 1024; x += 128) s += `<line x1='${x}' y1='1120' x2='${x - 44}' y2='1384' stroke='#BE9C68' stroke-width='4' opacity='0.65'/>`
  s += `<rect x='56' y='1120' width='968' height='16' fill='#BE9C68'/>`
  // 笔记本电脑：屏幕线框稿（页面骨架）+ 键盘底座
  s += `<rect x='330' y='726' width='420' height='300' rx='18' fill='#1C2430'/>`
  s += `<rect x='350' y='746' width='380' height='260' rx='10' fill='#FFFFFF'/>`
  s += `<rect x='350' y='746' width='380' height='44' rx='10' fill='#EEF2F7'/>`
  s += `<circle cx='378' cy='768' r='9' fill='#E4572E'/><circle cx='408' cy='768' r='9' fill='#F6CE54'/><circle cx='438' cy='768' r='9' fill='#4A9B5E'/>`
  s += `<rect x='480' y='758' width='220' height='20' rx='10' fill='#D8E0EA'/>`
  s += `<rect x='376' y='818' width='200' height='26' rx='6' fill='#1C2430'/>`
  s += `<rect x='376' y='858' width='150' height='16' rx='6' fill='#9AA7B8'/>`
  s += `<rect x='376' y='892' width='118' height='44' rx='22' fill='${accent}'/>`
  s += `<rect x='612' y='812' width='92' height='124' rx='12' fill='#F6D9A8'/>`
  s += `<circle cx='658' cy='852' r='24' fill='#E8A33D'/><path d='M612 936 l34 -40 l26 26 l18 -18 l14 32 Z' fill='#7A9B6D'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='${376 + i * 112}' y='958' width='96' height='34' rx='9' fill='#EEF2F7'/>`
  s += `<path d='M306 1026 h468 l34 52 q4 16 -16 16 h-504 q-20 0 -16 -16 Z' fill='#39434F'/>`
  for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++)
    s += `<rect x='${386 + c * 32}' y='${1038 + r * 24}' width='24' height='15' rx='4' fill='#5A6572'/>`
  // 速写本（左，线框草图）+ 铅笔
  s += `<g transform='rotate(-7 222 1050)'><rect x='116' y='940' width='212' height='240' rx='12' fill='#FFFFFF' stroke='#D8C69A' stroke-width='4'/>`
  for (let i = 0; i < 8; i++) s += `<circle cx='132' cy='${966 + i * 28}' r='7' fill='none' stroke='#9A8A6A' stroke-width='3.4'/>`
  s += `<rect x='156' y='968' width='140' height='64' rx='8' fill='none' stroke='#4A3F28' stroke-width='4.5'/>`
  s += `<path d='M156 1032 l44 -40 l32 28 l24 -20 l40 32' stroke='#4A9B5E' stroke-width='4.5' fill='none'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='156' y='${1056 + i * 28}' width='${140 - i * 26}' height='10' rx='5' fill='#9A8A6A' opacity='0.55'/>`
  s += `<path d='M156 968 h140 M226 968 v64' stroke='#C8402A' stroke-width='3' stroke-dasharray='7 7'/>`
  s += '</g>'
  s += `<g transform='rotate(32 360 1180)'><rect x='268' y='1166' width='184' height='26' fill='#F6CE54'/><path d='M452 1166 l44 13 l-44 13 Z' fill='#F0D9AE'/><path d='M478 1174 l18 5 l-18 5 Z' fill='#1C1917'/></g>`
  // 书堆（右）+ 马克杯
  s += `<rect x='806' y='1058' width='188' height='44' rx='8' fill='#274435'/><rect x='820' y='1016' width='164' height='44' rx='8' fill='#C8402A'/><rect x='836' y='976' width='140' height='42' rx='8' fill='#E8A33D'/>`
  s += `<rect x='806' y='1074' width='188' height='10' fill='#FFFFFF' opacity='0.35'/><rect x='820' y='1032' width='164' height='10' fill='#FFFFFF' opacity='0.35'/>`
  s += `<rect x='850' y='880' width='76' height='96' rx='10' fill='${accent}'/><path d='M926 902 q42 6 36 36 q-6 28 -36 24' fill='none' stroke='${accent}' stroke-width='13'/>`
  s += `<path d='M872 856 q-10 -24 2 -44 M900 856 q-10 -24 2 -44' stroke='#B9C6D4' stroke-width='7' fill='none' stroke-linecap='round'/>`
  // 台灯（左上，照向桌面）
  s += `<path d='M150 1120 L196 880' stroke='#39434F' stroke-width='17' stroke-linecap='round'/>`
  s += `<path d='M196 880 L300 790' stroke='#39434F' stroke-width='17' stroke-linecap='round'/>`
  s += `<circle cx='196' cy='880' r='19' fill='#1C2430'/>`
  s += `<path d='M262 724 L368 800 L300 872 L222 800 Z' fill='#E8A33D'/>`
  s += `<ellipse cx='300' cy='872' rx='52' ry='20' fill='#FFE9A8' transform='rotate(38 300 872)'/>`
  s += `<path d='M300 880 L520 1120 L240 1120 Z' fill='#FFE9A8' opacity='0.3'/>`
  s += `<ellipse cx='150' cy='1128' rx='66' ry='16' fill='#1C2430'/>`
  // 盆栽（右上）
  s += `<path d='M920 1120 h84 l-10 66 h-64 Z' fill='#B95F1E'/>`
  s += `<path d='M962 1120 C958 1060 966 1010 962 966' stroke='#3E7D4F' stroke-width='10' fill='none' stroke-linecap='round'/>`
  const leaf = (x: number, y: number, rot: number, k: number) =>
    `<path d='M0 0 Q${40 * k} ${-30 * k} ${84 * k} ${-6 * k} Q${42 * k} ${24 * k} 0 0 Z' fill='#4A9B5E' transform='translate(${x} ${y}) rotate(${rot})'/>`
  s += leaf(962, 1040, -42, 0.9) + leaf(962, 1000, 198, 0.85) + leaf(962, 966, -20, 0.75)
  // 墙面层板 + 挂钟 + 地毯纹（前景层）
  s += `<rect x='120' y='736' width='190' height='16' rx='6' fill='#8A5A34'/>`
  s += `<rect x='138' y='676' width='30' height='60' fill='#274435'/><rect x='172' y='664' width='28' height='72' fill='#C8402A'/><rect x='204' y='684' width='26' height='52' fill='#E8A33D'/><rect x='252' y='690' width='44' height='46' rx='7' fill='#7FB2D9'/>`
  s += `<circle cx='930' cy='664' r='42' fill='#FFFFFF' stroke='#8A5A34' stroke-width='8'/><path d='M930 664 L930 636 M930 664 L950 676' stroke='#1C1917' stroke-width='6' stroke-linecap='round'/>`
  for (let i = 0; i < 5; i++) s += `<ellipse cx='540' cy='1330' rx='${330 - i * 52}' ry='${44 - i * 7}' fill='none' stroke='#B95F1E' stroke-width='4' opacity='${r1(0.34 - i * 0.04)}'/>`
  const rndW = seeded(47)
  for (let i = 0; i < 60; i++) s += `<circle cx='${r1(90 + rndW() * 900)}' cy='${r1(556 + rndW() * 800)}' r='2.2' fill='#8A6D4A' opacity='0.16'/>`
  // 椅背一角（前景）
  s += `<path d='M420 1384 q6 -96 120 -96 q114 0 120 96 Z' fill='#39434F'/>`
  s += `<path d='M452 1384 q6 -68 88 -68 q82 0 88 68 Z' fill='#4A5563'/>`
  return uri(W, H, s)
}

// ── 10. course-result-wall：作品墙画廊（1920×1080，标题在上左）─────
// 整面墙挂满学员作品（海报/线框/图表/照片框），射灯、长凳、
// 观展人影；不放就业率与涨薪数字。
export function galleryWallArt(ink: string, accent: string): string {
  const W = 1920, H = 1080
  let s = ''
  // 墙面 + 踢脚线 + 木地板
  s += `<rect width='${W}' height='880' fill='#F3EAD2'/>`
  s += `<rect y='880' width='${W}' height='200' fill='#C8A87E'/>`
  for (let x = 0; x <= W; x += 160) s += `<line x1='${x}' y1='880' x2='${x - 110}' y2='1080' stroke='#A9885E' stroke-width='4' opacity='0.6'/>`
  s += `<rect y='864' width='${W}' height='16' fill='#8A6D4A'/>`
  // 射灯轨道 + 光锥
  s += `<rect x='120' y='52' width='1680' height='14' rx='7' fill='#39434F'/>`
  for (const x of [360, 800, 1240, 1640]) {
    s += `<rect x='${x - 17}' y='66' width='34' height='46' rx='9' fill='#1C2430'/>`
    s += `<path d='M${x - 130} 430 L${x} 112 L${x + 130} 430 Z' fill='#FFE9A8' opacity='0.16'/>`
  }
  // 画框生成器：框 + 卡纸 + 内画（kind 决定画的内容）
  const frame = (x: number, y: number, w: number, h: number, kind: number): string => {
    let g = `<rect x='${x + 10}' y='${y + 14}' width='${w}' height='${h}' fill='${ink}' opacity='0.14'/>`
    g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#5A3A26'/>`
    g += `<rect x='${x + 14}' y='${y + 14}' width='${w - 28}' height='${h - 28}' fill='#FFFDF4'/>`
    const ix = x + 34, iy = y + 34, iw = w - 68, ih = h - 68
    if (kind === 0) { // 海报：大圆 + 山形 + 标题条
      g += `<rect x='${ix}' y='${iy}' width='${iw}' height='${ih}' fill='#F6D9A8'/>`
      g += `<circle cx='${ix + iw * 0.68}' cy='${iy + ih * 0.34}' r='${iw * 0.2}' fill='#C8402A'/>`
      g += `<path d='M${ix} ${iy + ih} L${ix + iw * 0.36} ${iy + ih * 0.48} L${ix + iw * 0.58} ${iy + ih * 0.7} L${ix + iw * 0.8} ${iy + ih * 0.52} L${ix + iw} ${iy + ih} Z' fill='#274435'/>`
      g += `<rect x='${ix + 18}' y='${iy + 18}' width='${iw * 0.44}' height='17' fill='#1C1917'/>`
    } else if (kind === 1) { // 线框稿
      g += `<rect x='${ix}' y='${iy}' width='${iw}' height='${ih}' fill='#EEF2F7'/>`
      g += `<rect x='${ix + 16}' y='${iy + 16}' width='${iw - 32}' height='30' rx='8' fill='#C9D6E4'/>`
      g += `<rect x='${ix + 16}' y='${iy + 60}' width='${iw * 0.52}' height='20' rx='6' fill='#39434F'/>`
      g += `<rect x='${ix + 16}' y='${iy + 94}' width='${iw * 0.4}' height='13' rx='6' fill='#9AA7B8'/>`
      g += `<rect x='${ix + 16}' y='${iy + 124}' width='86' height='34' rx='17' fill='${accent}'/>`
      g += `<rect x='${ix + iw - 96}' y='${iy + 60}' width='80' height='98' rx='10' fill='#F6D9A8'/>`
      for (let i = 0; i < 3; i++) g += `<rect x='${ix + 16 + i * (iw / 3)}' y='${iy + ih - 52}' width='${iw / 3 - 24}' height='36' rx='8' fill='#FFFFFF' stroke='#C9D6E4' stroke-width='3'/>`
    } else if (kind === 2) { // 图表：柱 + 折线
      g += `<rect x='${ix}' y='${iy}' width='${iw}' height='${ih}' fill='#FFFFFF'/>`
      const hs = [0.34, 0.52, 0.44, 0.68, 0.86]
      hs.forEach((v, i) => {
        const bw = iw / 7
        g += `<rect x='${r1(ix + 18 + i * (bw + 14))}' y='${r1(iy + ih - 30 - ih * v)}' width='${r1(bw)}' height='${r1(ih * v)}' fill='${i === 4 ? accent : '#7FB2D9'}'/>`
      })
      g += `<path d='M${ix + 30} ${iy + ih * 0.62} L${ix + iw * 0.32} ${iy + ih * 0.46} L${ix + iw * 0.56} ${iy + ih * 0.54} L${ix + iw * 0.86} ${iy + ih * 0.2}' stroke='#C8402A' stroke-width='6' fill='none' stroke-linejoin='round'/>`
      g += `<line x1='${ix + 12}' y1='${iy + ih - 28}' x2='${ix + iw - 12}' y2='${iy + ih - 28}' stroke='#39434F' stroke-width='4'/>`
    } else if (kind === 3) { // 插画：树与太阳
      g += `<rect x='${ix}' y='${iy}' width='${iw}' height='${ih}' fill='#DCE8C8'/>`
      g += `<circle cx='${ix + iw * 0.78}' cy='${iy + ih * 0.26}' r='${iw * 0.13}' fill='#F6CE54'/>`
      g += `<rect x='${ix + iw * 0.42}' y='${iy + ih * 0.52}' width='${iw * 0.09}' height='${ih * 0.42}' fill='#5A3A26'/>`
      for (const [dx, dy, r] of [[0.46, 0.34, 0.3], [0.3, 0.46, 0.2], [0.62, 0.46, 0.21]] as const)
        g += `<circle cx='${r1(ix + iw * dx)}' cy='${r1(iy + ih * dy)}' r='${r1(iw * r)}' fill='#4A7D4F' opacity='0.92'/>`
      g += `<path d='M${ix} ${iy + ih} Q${ix + iw / 2} ${iy + ih * 0.8} ${ix + iw} ${iy + ih} Z' fill='#7A9B6D'/>`
    } else { // 摄影感：城市天际线
      g += `<rect x='${ix}' y='${iy}' width='${iw}' height='${ih}' fill='#2E4A6B'/>`
      const rnd = seeded(x + y)
      for (let bx = ix + 8; bx < ix + iw - 30; bx += 42) {
        const bh = ih * (0.34 + rnd() * 0.5)
        g += `<rect x='${bx}' y='${r1(iy + ih - bh)}' width='34' height='${r1(bh)}' fill='#16283E'/>`
        for (let wy = iy + ih - bh + 12; wy < iy + ih - 14; wy += 20)
          if (rnd() > 0.5) g += `<rect x='${bx + 8}' y='${r1(wy)}' width='8' height='11' fill='#F6CE54'/>`
      }
      g += `<circle cx='${ix + iw * 0.2}' cy='${iy + ih * 0.2}' r='17' fill='#F2E3B8'/>`
    }
    // 展签
    g += `<rect x='${x + w / 2 - 44}' y='${y + h + 12}' width='88' height='26' rx='4' fill='#FFFFFF' stroke='#D8C69A' stroke-width='2.5'/>`
    g += `<rect x='${x + w / 2 - 30}' y='${y + h + 22}' width='60' height='7' rx='3' fill='${ink}' opacity='0.45'/>`
    return g
  }
  // 墙面线脚框格（远景层）+ 地面反光
  for (const px of [80, 520, 880, 1360, 1600]) s += `<rect x='${px}' y='150' width='300' height='660' fill='none' stroke='#D8C69A' stroke-width='4' opacity='0.55'/>`
  for (const [fx, fw] of [[140, 340], [580, 260], [940, 380], [1410, 260], [1650, 200]] as const)
    s += `<path d='M${fx} 884 h${fw} l36 120 h-${fw + 72} Z' fill='#FFFFFF' opacity='0.13'/>`
  const rndG = seeded(59)
  for (let i = 0; i < 70; i++) s += `<circle cx='${r1(rndG() * W)}' cy='${r1(130 + rndG() * 720)}' r='2.2' fill='#8A6D4A' opacity='0.14'/>`
  s += frame(120, 300, 380, 470, 0)
  s += frame(556, 340, 300, 380, 1)
  s += frame(912, 290, 420, 500, 2)
  s += frame(1388, 340, 300, 380, 3)
  s += frame(1628, 300, 240, 470, 4)
  // 长凳 + 观展人影（前景）
  s += `<rect x='660' y='952' width='600' height='34' rx='10' fill='#8A5A34'/>`
  s += `<rect x='712' y='986' width='30' height='66' fill='#6E4525'/><rect x='1178' y='986' width='30' height='66' fill='#6E4525'/>`
  const viewer = (x: number, hgt: number, fill: string, hair: string): string => {
    const top = 1052 - hgt
    return `<ellipse cx='${x}' cy='1058' rx='62' ry='13' fill='#000000' opacity='0.2'/><path d='M${x - 44} 1052 l10 ${-hgt * 0.42} h68 l10 ${hgt * 0.42} Z' fill='#2E3A4A'/><path d='M${x - 52} ${top + hgt * 0.58} q4 ${-hgt * 0.34} 52 ${-hgt * 0.34} q48 0 52 ${hgt * 0.34} Z' fill='${fill}'/><circle cx='${x}' cy='${top + hgt * 0.16}' r='${hgt * 0.11}' fill='#F0C8A0'/><path d='M${x - hgt * 0.11} ${top + hgt * 0.17} q${-4} ${-hgt * 0.13} ${hgt * 0.11} ${-hgt * 0.13} q${hgt * 0.11 + 4} 0 ${hgt * 0.11} ${hgt * 0.13} q${-hgt * 0.055} ${-hgt * 0.06} ${-hgt * 0.11} ${-hgt * 0.06} q${-hgt * 0.055} 0 ${-hgt * 0.11} ${hgt * 0.06} Z' fill='${hair}'/>`
  }
  s += viewer(430, 330, '#C96F4A', '#2A2118')
  s += viewer(1500, 356, accent, '#1C1917')
  // 盆栽
  s += `<path d='M96 1080 h96 l-12 -84 h-72 Z' fill='#B95F1E'/>`
  for (const [dx, dy, rot] of [[0, -150, -30], [0, -196, 8], [0, -128, 196]] as const)
    s += `<path d='M0 0 Q52 -40 112 -8 Q54 32 0 0 Z' fill='#4A7D4F' transform='translate(144 ${996 + dy + 150}) rotate(${rot})'/>`
  return uri(W, H, s)
}

// ── 11. sale-selling-points：人体工学椅（1080×1920，标题在上）──────
// 整椅侧面插画：三段靠背、头枕、网布纹、扶手、气压杆、五星脚；
// 标注线引向画外文字（模板 text 槽位），只讲结构不讲功效。
export function chairArt(accent: string): string {
  const W = 1080, H = 1920
  let s = ''
  // 房间：墙面、窗、地板、 rug
  s += `<rect y='470' width='${W}' height='1010' fill='#EFE7D8'/>`
  s += `<rect y='1480' width='${W}' height='440' fill='#D9BE96'/>`
  for (let x = 0; x <= W; x += 135) s += `<line x1='${x}' y1='1480' x2='${x - 100}' y2='1920' stroke='#BE9C68' stroke-width='4' opacity='0.6'/>`
  s += `<rect y='1466' width='${W}' height='14' fill='#B99B6E'/>`
  s += `<rect x='764' y='560' width='252' height='560' fill='#CFE4F2' stroke='#8A6D4A' stroke-width='12'/>`
  s += `<line x1='890' y1='560' x2='890' y2='1120' stroke='#8A6D4A' stroke-width='8'/><line x1='764' y1='840' x2='1016' y2='840' stroke='#8A6D4A' stroke-width='8'/>`
  s += `<circle cx='838' cy='664' r='36' fill='#F6CE54'/><path d='M764 980 q64 -48 126 0 q62 -44 126 0 v140 H764 Z' fill='#9DBE8E'/>`
  s += `<path d='M764 600 L240 1180 L340 1480 L764 1120 Z' fill='#FFF3D0' opacity='0.3'/>`
  s += `<ellipse cx='520' cy='1620' rx='430' ry='104' fill='#C96F4A' opacity='0.32'/>`
  s += `<ellipse cx='520' cy='1620' rx='340' ry='78' fill='none' stroke='#C96F4A' stroke-width='5' opacity='0.4'/>`
  // 书桌一角（左）+ 盆栽
  s += `<rect x='0' y='1080' width='252' height='34' fill='#8A5A34'/><rect x='30' y='1114' width='30' height='366' fill='#6E4525'/>`
  s += `<rect x='52' y='1006' width='128' height='74' rx='8' fill='#1C2430'/><rect x='62' y='1016' width='108' height='54' fill='#7FB2D9'/>`
  s += `<path d='M84 1480 h88 l-11 -78 h-66 Z' fill='#B95F1E'/>`
  for (const rot of [-36, -6, 196]) s += `<path d='M0 0 Q46 -36 100 -8 Q48 28 0 0 Z' fill='#4A7D4F' transform='translate(128 1402) rotate(${rot})'/>`
  // 椅影
  s += `<ellipse cx='540' cy='1606' rx='330' ry='44' fill='#000000' opacity='0.2'/>`
  // 五星脚 + 脚轮
  const hubX = 540, hubY = 1468
  for (const [dx, dy] of [[-292, 92], [-150, 122], [0, 132], [162, 120], [300, 86]] as const) {
    s += `<path d='M${hubX} ${hubY} L${hubX + dx} ${hubY + dy}' stroke='#39434F' stroke-width='34' stroke-linecap='round'/>`
    s += `<circle cx='${hubX + dx}' cy='${hubY + dy + 26}' r='30' fill='#1C2430'/><circle cx='${hubX + dx}' cy='${hubY + dy + 26}' r='12' fill='#5A6572'/>`
  }
  s += `<circle cx='${hubX}' cy='${hubY}' r='42' fill='#2A333E'/>`
  // 气压杆 + 底盘机构
  s += `<rect x='512' y='1280' width='56' height='196' rx='16' fill='#8A97A5'/>`
  s += `<rect x='524' y='1280' width='14' height='196' fill='#C9D6E4'/>`
  s += `<path d='M420 1244 h240 l26 52 h-292 Z' fill='#39434F'/>`
  s += `<path d='M640 1272 h96' stroke='#39434F' stroke-width='17' stroke-linecap='round'/><circle cx='748' cy='1272' r='19' fill='${accent}'/>`
  // 坐垫（网布面 + 前缘瀑布边）
  s += `<path d='M252 1188 Q252 1128 340 1120 L716 1104 Q792 1104 788 1164 Q784 1224 700 1232 L348 1248 Q252 1248 252 1188 Z' fill='#2E3A4A'/>`
  s += `<path d='M252 1188 Q252 1128 340 1120 L716 1104 Q792 1104 788 1164' fill='none' stroke='#4A5A6E' stroke-width='10'/>`
  const rnd = seeded(29)
  for (let i = 0; i < 130; i++) {
    const x = 286 + rnd() * 470, y = 1128 + rnd() * 96
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='3' fill='#7E93AB' opacity='${r1(0.35 + rnd() * 0.45)}'/>`
  }
  s += `<path d='M286 1218 Q520 1246 754 1206' stroke='${accent}' stroke-width='7' fill='none' stroke-dasharray='14 11' stroke-linecap='round'/>`
  // 靠背框架（后倾曲线）+ 三段网布
  s += `<path d='M724 1130 C792 940 806 760 772 580' stroke='#1C2430' stroke-width='40' fill='none' stroke-linecap='round'/>`
  s += `<path d='M724 1130 C792 940 806 760 772 580' stroke='#39434F' stroke-width='16' fill='none' stroke-linecap='round'/>`
  const seg = (d: string, fill: string) => `<path d='${d}' fill='${fill}'/>`
  // 上段（肩背）
  s += seg('M742 596 C772 700 776 796 758 884 L560 900 C540 796 548 692 584 604 Q664 566 742 596 Z', '#3A4A5E')
  // 中段（腰靠，突出弧）
  s += seg('M758 900 L560 916 C548 972 552 1022 572 1064 Q672 1096 744 1052 C756 1002 760 950 758 900 Z', '#46586E')
  s += `<path d='M572 1064 Q672 1096 744 1052' stroke='${accent}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  // 网布孔眼（三段）
  for (let i = 0; i < 240; i++) {
    const t = rnd()
    const y = 620 + t * 420
    const x = 586 + rnd() * 150 + Math.sin(t * 3.1) * 16
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='2.8' fill='#93A9C2' opacity='${r1(0.3 + rnd() * 0.5)}'/>`
  }
  s += `<path d='M560 908 L758 892 M572 1064 L744 1052' stroke='#1C2430' stroke-width='8'/>`
  // 头枕 + 支杆
  s += `<path d='M756 596 L726 540' stroke='#39434F' stroke-width='22' stroke-linecap='round'/>`
  s += `<g transform='rotate(-9 664 512)'><rect x='556' y='470' width='216' height='88' rx='42' fill='#2E3A4A'/><rect x='576' y='488' width='176' height='20' rx='10' fill='#4A5A6E'/></g>`
  // 扶手：立柱 + 扶手面
  s += `<path d='M636 1120 L616 972' stroke='#39434F' stroke-width='30' stroke-linecap='round'/>`
  s += `<rect x='596' y='946' width='40' height='44' rx='10' fill='#1C2430'/>`
  s += `<g transform='rotate(-3 520 934)'><rect x='356' y='906' width='330' height='52' rx='26' fill='#2E3A4A'/><rect x='380' y='918' width='282' height='16' rx='8' fill='#4A5A6E'/></g>`
  // 标注线（引向画外文字槽位）：头枕/靠背/扶手/坐垫/五星脚
  const label = (x1: number, y1: number, x2: number, y2: number) =>
    `<circle cx='${x1}' cy='${y1}' r='11' fill='${accent}' stroke='#FFFFFF' stroke-width='4'/><path d='M${x1} ${y1} L${x2} ${y2}' stroke='${accent}' stroke-width='4.5' stroke-dasharray='3 11' stroke-linecap='round'/>`
  s += label(620, 512, 300, 512)
  s += label(660, 740, 300, 740)
  s += label(420, 930, 300, 930)
  s += label(700, 1180, 880, 1180)
  s += label(700, 1560, 880, 1560)
  return uri(W, H, s)
}

// ── 12. sale-drop-teaser：台灯夜话（1080×1080，标题在上左）─────────
// 弧形落地台灯全貌 + 暖光锥、边桌书与杯、窗外弯月、半掩的帘——
// 产品不再藏，悬念留给文案。
export function lampArt(gold: string): string {
  const W = 1080, H = 1080
  let s = `<rect width='${W}' height='${H}' fill='#14100C'/>`
  // 墙面微光 + 地板
  s += `<rect y='820' width='${W}' height='260' fill='#241A12'/>`
  for (let x = 0; x <= W; x += 150) s += `<line x1='${x}' y1='820' x2='${x - 90}' y2='1080' stroke='#171008' stroke-width='5' opacity='0.7'/>`
  s += `<rect y='806' width='${W}' height='14' fill='#0E0A06'/>`
  // 窗（左）+ 弯月 + 星
  s += `<rect x='64' y='300' width='300' height='440' fill='#101C2E' stroke='#3A2C1C' stroke-width='14'/>`
  s += `<line x1='214' y1='300' x2='214' y2='740' stroke='#3A2C1C' stroke-width='9'/><line x1='64' y1='520' x2='364' y2='520' stroke='#3A2C1C' stroke-width='9'/>`
  s += `<path d='M286 380 a52 52 0 1 0 34 88 a64 64 0 1 1 -34 -88 Z' fill='#F2E3B8'/>`
  s += starfield(340, 430, 46, 71, '#DCE9F7')
  s += `<path d='M64 660 q76 -52 150 0 q76 -48 150 0 v80 H64 Z' fill='#0A1420'/>`
  // 半掩窗帘（右幅垂落，带褶）
  s += `<path d='M364 286 q-58 220 -34 454 l64 0 q-16 -234 6 -454 Z' fill='#5A2E2E'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${352 + i * 13} 300 q-34 210 -18 430' stroke='#3E1E1E' stroke-width='6' fill='none' opacity='0.8'/>`
  // 光锥（先于灯体）
  s += `<path d='M668 402 L920 880 L430 880 Z' fill='#F6CE54' opacity='0.13'/>`
  s += `<path d='M668 402 L840 880 L510 880 Z' fill='#F6CE54' opacity='0.13'/>`
  s += `<ellipse cx='678' cy='892' rx='252' ry='42' fill='#F6CE54' opacity='0.2'/>`
  // 弧形灯杆 + 底座
  s += `<ellipse cx='880' cy='972' rx='128' ry='30' fill='#000000' opacity='0.45'/>`
  s += `<path d='M880 962 C880 640 830 452 676 398' stroke='${gold}' stroke-width='21' fill='none' stroke-linecap='round'/>`
  s += `<path d='M880 962 C880 640 830 452 676 398' stroke='#E8D9AE' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.7'/>`
  s += `<ellipse cx='880' cy='966' rx='104' ry='27' fill='#2A2118'/><ellipse cx='880' cy='956' rx='104' ry='27' fill='#3A2C1C'/>`
  // 灯罩（穹顶）+ 灯泡辉光
  s += `<path d='M556 420 a118 118 0 0 1 236 0 Z' fill='${gold}'/>`
  s += `<path d='M556 420 a118 118 0 0 1 236 0 Z' fill='none' stroke='#8A6D2A' stroke-width='5'/>`
  s += `<path d='M600 356 a92 92 0 0 1 74 -52' stroke='#F2E3B8' stroke-width='11' fill='none' stroke-linecap='round' opacity='0.85'/>`
  s += `<rect x='548' y='414' width='252' height='17' rx='8' fill='#8A6D2A'/>`
  s += `<circle cx='674' cy='452' r='34' fill='#FFE9A8'/>`
  s += `<circle cx='674' cy='452' r='58' fill='#FFE9A8' opacity='0.35'/>`
  s += `<circle cx='674' cy='452' r='92' fill='#FFE9A8' opacity='0.16'/>`
  // 拉绳开关
  s += `<path d='M772 428 q6 74 -8 128' stroke='#C9B48A' stroke-width='4.5' stroke-dasharray='2 10' stroke-linecap='round'/>`
  s += `<circle cx='763' cy='568' r='13' fill='${gold}'/>`
  // 边桌 + 书 + 杯 + 眼镜
  s += `<ellipse cx='600' cy='986' rx='190' ry='26' fill='#000000' opacity='0.4'/>`
  s += `<rect x='448' y='856' width='304' height='26' rx='10' fill='#5A3A26'/>`
  s += `<path d='M492 882 l-22 104 M708 882 l22 104' stroke='#3E2716' stroke-width='17' stroke-linecap='round'/>`
  s += `<rect x='492' y='812' width='150' height='44' rx='7' fill='#274435'/><rect x='506' y='772' width='128' height='42' rx='7' fill='#C8402A'/>`
  s += `<rect x='492' y='828' width='150' height='10' fill='#FFFFFF' opacity='0.35'/>`
  s += `<rect x='668' y='796' width='56' height='60' rx='9' fill='#F3EEE3'/><path d='M724 810 q34 4 30 24 q-4 18 -30 16' fill='none' stroke='#F3EEE3' stroke-width='10'/>`
  s += `<path d='M684 774 q-9 -20 2 -38 M706 774 q-9 -20 2 -38' stroke='#C9B48A' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.85'/>`
  // 地毯 + 猫（蜷睡剪影，呼应「不好好睡觉」）
  s += `<ellipse cx='470' cy='1006' rx='330' ry='52' fill='#5A2E2E' opacity='0.55'/>`
  s += `<ellipse cx='470' cy='1006' rx='258' ry='38' fill='none' stroke='${gold}' stroke-width='4' opacity='0.5'/>`
  s += `<path d='M330 992 q10 -52 84 -54 q76 -2 92 40 q6 26 -22 34 q-76 16 -132 2 q-28 -6 -22 -22 Z' fill='#0E0A06'/>`
  s += `<circle cx='486' cy='962' r='34' fill='#0E0A06'/>`
  s += `<path d='M462 940 l-8 -30 l28 16 M500 934 l10 -28 l20 24' fill='#0E0A06'/>`
  s += `<path d='M332 986 q-52 4 -64 -30' stroke='#0E0A06' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M470 964 q10 7 20 0' stroke='${gold}' stroke-width='4.5' fill='none' stroke-linecap='round'/>`
  // 浮尘光点（光锥内）
  const rnd = seeded(83)
  for (let i = 0; i < 42; i++) {
    const t = rnd()
    s += `<circle cx='${r1(674 + (rnd() - 0.5) * 380 * t)}' cy='${r1(470 + t * 390)}' r='${r1(1.6 + rnd() * 2.6)}' fill='#FFE9A8' opacity='${r1(0.25 + rnd() * 0.55)}'/>`
  }
  return uri(W, H, s)
}
