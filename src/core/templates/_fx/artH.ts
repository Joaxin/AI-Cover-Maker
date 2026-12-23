// src/core/templates/_fx/artH.ts
// H 组模板重做（simple / minimal 共 12 张）的 SVG 插画主体。
// 极简体裁：每张一个克制的实物主体（窗、椅、瀑布、小楼剖面、茶壶、书、
// 路牌、月下小船、打字机、书架、雪山缆车、半开的门），三层细节但低密度，
// 大面积留白是构图。颜色写死为各模板默认 preset 色板，其余 preset 同色族。
// # 在 data URI 中统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 一组平行细线合成一条 path（墙面/木纹/地层等低密度纹理） */
function vLines(x: number, y: number, w: number, h: number, gap: number, color: string, op: number, sw = 2): string {
  let d = ''
  for (let px = x; px <= x + w; px += gap) d += `M${r1(px)} ${y}V${y + h}`
  return `<path d='${d}' stroke='${color}' stroke-width='${sw}' fill='none' opacity='${op}'/>`
}
function hLines(x: number, y: number, w: number, h: number, gap: number, color: string, op: number, sw = 2): string {
  let d = ''
  for (let py = y; py <= y + h; py += gap) d += `M${x} ${r1(py)}H${x + w}`
  return `<path d='${d}' stroke='${color}' stroke-width='${sw}' fill='none' opacity='${op}'/>`
}
/** 斜排线（剖面/阴影面），在矩形内逐段裁剪 */
function hatch(x: number, y: number, w: number, h: number, gap: number, color: string, op: number, sw = 2.5): string {
  let d = ''
  for (let k = -h; k < w; k += gap) {
    const x1 = Math.max(x, x + k), y1 = y + Math.max(0, -k)
    const x2 = Math.min(x + w, x + k + h), y2 = y + Math.min(h, w - k)
    if (x2 > x1 && y2 > y1) d += `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`
  }
  return `<path d='${d}' stroke='${color}' stroke-width='${sw}' fill='none' opacity='${op}'/>`
}
/** 木纹：几道微弯的长线 */
function grain(x: number, y: number, w: number, n: number, gap: number, color: string, op: number, seed: number): string {
  const rnd = seeded(seed)
  let d = ''
  for (let i = 0; i < n; i++) {
    const py = y + i * gap
    d += `M${x} ${r1(py)}Q${r1(x + w * 0.5)} ${r1(py + (rnd() - 0.5) * 10)} ${x + w} ${r1(py + (rnd() - 0.5) * 6)}`
  }
  return `<path d='${d}' stroke='${color}' stroke-width='2' fill='none' opacity='${op}'/>`
}
/** 草叶束 */
function grass(x: number, y: number, h: number, color: string, seed: number, n = 9): string {
  const rnd = seeded(seed)
  let d = ''
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * h * 0.18 + (rnd() - 0.5) * 8
    const hh = h * (0.65 + rnd() * 0.55)
    d += `M${r1(x)} ${y}Q${r1(x + dx * 0.3)} ${r1(y - hh * 0.6)} ${r1(x + dx)} ${r1(y - hh)}`
  }
  return `<path d='${d}' stroke='${color}' stroke-width='3.5' fill='none' stroke-linecap='round'/>`
}
/** 飞鸟两只 */
function birds(x: number, y: number, color: string, k = 1): string {
  const b = (cx: number, cy: number, s: number) =>
    `<path d='M${r1(cx - 26 * s)} ${cy}Q${r1(cx - 8 * s)} ${r1(cy - 15 * s)} ${cx} ${cy}Q${r1(cx + 8 * s)} ${r1(cy - 15 * s)} ${r1(cx + 26 * s)} ${cy}' stroke='${color}' stroke-width='${r1(3.4 * s)}' fill='none' stroke-linecap='round'/>`
  return b(x, y, k) + b(x + 92 * k, y + 44 * k, k * 0.72) + b(x - 78 * k, y + 58 * k, k * 0.55)
}

// ── 1. hy-05-mesh-gradient：一扇半开的窗 ─────────────────────────
// 右半幅木窗半开，窗外远山与一枝花探进来，窗台一杯水，阳光在地板上
// 落成斜四边形。左半留白给标题。
export function windowArt(ink: string, accent: string): string {
  const W = 1080, H = 1080
  const wood = '#8A5A3B', woodD = '#6E4529', sky = '#FBEEDC', hill = '#D9A08A', hill2 = '#B97E63'
  let s = ''
  // 墙面：极淡竖向板缝 + 踢脚线 + 地板横线（远景层）
  s += vLines(56, 56, 968, 780, 54, ink, 0.05)
  s += `<rect x='0' y='836' width='1080' height='244' fill='#EFDCC8'/>`
  s += hLines(0, 872, 1080, 208, 42, wood, 0.16)
  s += `<rect x='0' y='826' width='1080' height='12' fill='${wood}' opacity='0.55'/>`
  // 阳光斜落地板
  s += `<path d='M600 838 L960 838 L1080 1080 L700 1080 Z' fill='#F7D9A8' opacity='0.55'/>`
  s += `<path d='M700 838 L770 838 L900 1080 L820 1080 Z' fill='#FBEEDC' opacity='0.5'/>`
  // 窗洞与窗外景（中景层）
  const wx = 566, wy = 150, ww = 420, wh = 640
  s += `<rect x='${wx}' y='${wy}' width='${ww}' height='${wh}' fill='${sky}'/>`
  s += `<circle cx='892' cy='292' r='54' fill='#E8A15C'/>`
  s += `<circle cx='892' cy='292' r='54' fill='none' stroke='${accent}' stroke-width='3' opacity='0.5'/>`
  s += `<path d='M${wx} 560 L700 430 L812 540 L920 452 L${wx + ww} 530 L${wx + ww} ${wy + wh} L${wx} ${wy + wh} Z' fill='${hill}' opacity='0.75'/>`
  s += `<path d='M${wx} 660 L716 552 L848 648 L${wx + ww} 580 L${wx + ww} ${wy + wh} L${wx} ${wy + wh} Z' fill='${hill2}' opacity='0.85'/>`
  s += hatch(wx + 10, 668, ww - 20, 108, 26, '#8A5A44', 0.35, 2)
  s += birds(700, 268, ink, 0.8)
  // 花枝从窗外探入：弯枝 + 五瓣花 + 花苞
  s += `<path d='M${wx + ww + 6} 240 C900 300 838 330 764 408 C724 450 700 500 706 552' stroke='#5C4033' stroke-width='11' fill='none' stroke-linecap='round'/>`
  s += `<path d='M852 326 C820 380 826 430 862 478 M770 404 C736 420 712 452 706 492' stroke='#5C4033' stroke-width='7' fill='none' stroke-linecap='round'/>`
  const rnd = seeded(17)
  const flower = (cx: number, cy: number, r: number, col: string) => {
    let g = ''
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 + rnd() * 0.4
      g += `<circle cx='${r1(cx + Math.cos(a) * r * 0.62)}' cy='${r1(cy + Math.sin(a) * r * 0.62)}' r='${r1(r * 0.58)}' fill='${col}'/>`
    }
    g += `<circle cx='${cx}' cy='${cy}' r='${r1(r * 0.34)}' fill='#E8A15C'/>`
    return g
  }
  const blooms: Array<[number, number, number]> = [
    [928, 272, 30], [862, 330, 36], [796, 386, 30], [738, 452, 34], [712, 530, 27],
    [862, 478, 29], [900, 392, 24], [770, 330, 22], [706, 492, 21], [946, 348, 22],
  ]
  blooms.forEach(([x, y, r], i) => { s += flower(x, y, r, i % 3 === 0 ? accent : '#EFA9B8') })
  for (let i = 0; i < 14; i++) {
    const x = 700 + rnd() * 280, y = 250 + rnd() * 320
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(6 + rnd() * 6)}' fill='${accent}' opacity='0.8'/>`
    s += `<path d='M${r1(x)} ${r1(y - 8)} q4 -14 14 -18' stroke='#5C4033' stroke-width='3' fill='none'/>`
  }
  // 窗框与窗格（前景层）：外框、横竖棂、半开的左扇（透视斜面）
  s += `<rect x='${wx - 26}' y='${wy - 26}' width='${ww + 52}' height='${wh + 52}' fill='none' stroke='${woodD}' stroke-width='26'/>`
  s += grain(wx - 38, wy - 34, ww + 76, 3, 9, wood, 0.5, 23)
  s += `<line x1='${wx + ww / 2}' y1='${wy}' x2='${wx + ww / 2}' y2='${wy + wh}' stroke='${woodD}' stroke-width='16'/>`
  s += `<line x1='${wx}' y1='${wy + wh * 0.36}' x2='${wx + ww}' y2='${wy + wh * 0.36}' stroke='${woodD}' stroke-width='13'/>`
  s += `<line x1='${wx}' y1='${wy + wh * 0.7}' x2='${wx + ww}' y2='${wy + wh * 0.7}' stroke='${woodD}' stroke-width='13'/>`
  // 半开扇：向内斜开，玻璃面淡蓝灰 + 边框 + 把手
  s += `<path d='M${wx} ${wy} L${wx - 168} ${wy + 74} L${wx - 168} ${wy + wh - 58} L${wx} ${wy + wh} Z' fill='#DCE8E4' opacity='0.72'/>`
  s += `<path d='M${wx} ${wy} L${wx - 168} ${wy + 74} L${wx - 168} ${wy + wh - 58} L${wx} ${wy + wh} Z' fill='none' stroke='${woodD}' stroke-width='17' stroke-linejoin='round'/>`
  s += `<path d='M${wx - 84} ${wy + 40} L${wx - 84} ${wy + wh - 30} M${wx} ${wy + wh * 0.36} L${wx - 168} ${wy + wh * 0.36 + 48} M${wx} ${wy + wh * 0.7} L${wx - 168} ${wy + wh * 0.7 + 22}' stroke='${woodD}' stroke-width='10'/>`
  s += `<path d='M${wx - 138} ${wy + 120} L${wx - 60} ${wy + 330} M${wx - 150} ${wy + 300} L${wx - 84} ${wy + 500}' stroke='#FFFFFF' stroke-width='13' opacity='0.65' stroke-linecap='round'/>`
  s += `<circle cx='${wx - 140}' cy='${wy + wh * 0.52}' r='13' fill='${woodD}'/><rect x='${wx - 140}' y='${wy + wh * 0.52 - 6}' width='52' height='12' rx='6' fill='${woodD}'/>`
  // 合页
  for (const hy of [wy + 90, wy + wh - 110]) s += `<rect x='${wx - 14}' y='${hy}' width='28' height='44' fill='#4A3826'/><circle cx='${wx}' cy='${hy + 22}' r='6' fill='#C9A15E'/>`
  // 窗帘：右上角垂下一幅，褶皱线
  s += `<path d='M${wx + ww - 118} ${wy - 8} L${wx + ww + 16} ${wy - 8} L${wx + ww + 2} 560 C${wx + ww - 60} 520 ${wx + ww - 96} 470 ${wx + ww - 108} 400 C${wx + ww - 118} 300 ${wx + ww - 120} 160 ${wx + ww - 118} ${wy - 8} Z' fill='#F3E3D3'/>`
  let folds = ''
  for (let i = 0; i < 7; i++) {
    const fx = wx + ww - 104 + i * 18
    folds += `M${fx} ${wy + 6} C${fx - 8} 260 ${fx + 6} 420 ${fx - 14} 548`
  }
  s += `<path d='${folds}' stroke='#D9BFA4' stroke-width='4' fill='none'/>`
  s += `<line x1='${wx - 60}' y1='${wy - 44}' x2='${wx + ww + 60}' y2='${wy - 44}' stroke='${woodD}' stroke-width='9' stroke-linecap='round'/>`
  s += `<circle cx='${wx - 72}' cy='${wy - 44}' r='15' fill='${woodD}'/><circle cx='${wx + ww + 72}' cy='${wy - 44}' r='15' fill='${woodD}'/>`
  // 窗台 + 一杯水 + 小盆栽
  s += `<rect x='${wx - 56}' y='${wy + wh + 22}' width='${ww + 112}' height='26' fill='${wood}'/>`
  s += grain(wx - 48, wy + wh + 30, ww + 96, 2, 9, woodD, 0.55, 31)
  s += `<path d='M${wx + 58} ${wy + wh - 64} h76 l-10 86 h-56 Z' fill='#FFFFFF' opacity='0.85' stroke='${ink}' stroke-width='4'/>`
  s += `<path d='M${wx + 64} ${wy + wh - 34} h64 l-6 52 h-52 Z' fill='#BFD8D2'/>`
  s += `<path d='M${wx + 84} ${wy + wh - 92} q-12 -26 2 -44 M${wx + 112} ${wy + wh - 92} q-12 -26 2 -44' stroke='${ink}' stroke-width='4' fill='none' opacity='0.4' stroke-linecap='round'/>`
  const potX = wx + ww - 150
  s += `<path d='M${potX} ${wy + wh - 58} h88 l-12 80 h-64 Z' fill='${accent}'/>`
  s += `<rect x='${potX - 6}' y='${wy + wh - 72}' width='100' height='18' fill='${woodD}'/>`
  s += grass(potX + 44, wy + wh - 70, 92, '#5C7350', 41, 11)
  // 地板光影棂条 + 左墙小相框
  let slats = ''
  for (let i = 0; i < 7; i++) slats += `M${612 + i * 52} 838 L${726 + i * 52} 1080`
  s += `<path d='${slats}' stroke='#D9A86B' stroke-width='9' opacity='0.4'/>`
  s += `<rect x='96' y='618' width='150' height='190' fill='#FBF8F1' stroke='${woodD}' stroke-width='8'/>`
  s += `<path d='M112 762 L162 684 L202 736 L228 706 L232 762 Z' fill='${hill}'/>`
  s += `<circle cx='206' cy='660' r='17' fill='#E8A15C'/>`
  s += hLines(112, 776, 118, 20, 10, ink, 0.25, 2.5)
  return uri(W, H, s)
}

// ── 2. hy-glass-dock：一把木椅与一盏落地灯 ─────────────────────
// 椅背搭着一件外套，座面放一本书；灯罩、拉绳、圆地毯、墙上小画。
// 上半留白给标题，静物沉在下半。
export function chairLampArt(ink: string, accent: string): string {
  const W = 1080, H = 1350
  const wood = '#7A5230', woodD = '#5C3D22', cloth = '#A8B39A', clothD = '#87957A'
  let s = ''
  // 墙面与地板（远景）
  s += vLines(64, 64, 952, 700, 68, ink, 0.045)
  s += `<rect x='0' y='1010' width='1080' height='340' fill='#E7DCC8'/>`
  s += hLines(0, 1052, 1080, 290, 44, wood, 0.18)
  let boards = ''
  for (let i = 0; i < 9; i++) boards += `M${120 + i * 112} 1010 L${40 + i * 128} 1350`
  s += `<path d='${boards}' stroke='${wood}' stroke-width='2.5' fill='none' opacity='0.16'/>`
  s += `<rect x='0' y='996' width='1080' height='16' fill='${wood}' opacity='0.5'/>`
  // 墙上小画：细框 + 一道山线 + 小太阳
  s += `<rect x='128' y='430' width='238' height='300' fill='#FBF8F1' stroke='${woodD}' stroke-width='10'/>`
  s += `<path d='M152 660 L232 548 L292 622 L330 578 L344 660 Z' fill='${cloth}'/>`
  s += `<circle cx='308' cy='502' r='24' fill='${accent}'/>`
  s += hLines(152, 676, 192, 36, 12, ink, 0.18)
  // 圆地毯：同心环 + 流苏
  s += `<ellipse cx='560' cy='1178' rx='430' ry='112' fill='#D8CBB2'/>`
  s += `<ellipse cx='560' cy='1178' rx='356' ry='88' fill='none' stroke='${accent}' stroke-width='5' opacity='0.65'/>`
  s += `<ellipse cx='560' cy='1178' rx='272' ry='64' fill='none' stroke='${wood}' stroke-width='4' opacity='0.45'/>`
  let fringe = ''
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    const x1 = 560 + Math.cos(a) * 430, y1 = 1178 + Math.sin(a) * 112
    fringe += `M${r1(x1)} ${r1(y1)}L${r1(560 + Math.cos(a) * 458)} ${r1(1178 + Math.sin(a) * 122)}`
  }
  s += `<path d='${fringe}' stroke='#B8A888' stroke-width='4' fill='none'/>`
  // 落地灯（右）：底座、杆、灯罩、拉绳珠
  const lx = 876
  s += `<ellipse cx='${lx}' cy='1196' rx='104' ry='24' fill='${ink}'/>`
  s += `<rect x='${lx - 9}' y='648' width='18' height='540' fill='${ink}'/>`
  s += `<path d='M${lx - 128} 648 L${lx - 84} 452 L${lx + 84} 452 L${lx + 128} 648 Z' fill='#F2E3C2' stroke='${woodD}' stroke-width='6' stroke-linejoin='round'/>`
  s += `<path d='M${lx - 128} 648 L${lx + 128} 648 L${lx + 108} 596 L${lx - 108} 596 Z' fill='#E4C88F'/>`
  let shadeLines = ''
  for (let i = -4; i <= 4; i++) shadeLines += `M${lx + i * 19} 458 L${lx + i * 28} 642`
  s += `<path d='${shadeLines}' stroke='#D9B87A' stroke-width='3.5' fill='none'/>`
  s += `<circle cx='${lx}' cy='640' r='26' fill='#F7CE6B'/>`
  let beads = ''
  for (let i = 0; i < 9; i++) beads += `<circle cx='${lx + 118}' cy='${660 + i * 22}' r='6' fill='${woodD}'/>`
  s += beads + `<circle cx='${lx + 118}' cy='866' r='13' fill='${accent}'/>`
  // 木椅（中左）：后腿延至椅背、横档、座面、坐垫、前腿、横撑
  const cx0 = 330
  s += `<path d='M${cx0} 1180 L${cx0 + 26} 560 L${cx0 + 62} 560 L${cx0 + 52} 1180 Z' fill='${woodD}'/>`
  s += `<path d='M${cx0 + 330} 1180 L${cx0 + 312} 880 L${cx0 + 348} 880 L${cx0 + 372} 1180 Z' fill='${woodD}'/>`
  // 椅背横档三道（微弯）
  for (const [by, bh] of [[566, 54], [664, 44], [752, 44]] as const) {
    s += `<path d='M${cx0 + 20} ${by} Q${cx0 + 190} ${by + 26} ${cx0 + 356} ${by - 6} L${cx0 + 356} ${by + bh - 6} Q${cx0 + 190} ${by + bh + 26} ${cx0 + 20} ${by + bh} Z' fill='${wood}'/>`
    s += grain(cx0 + 34, by + 12, 300, 2, 14, woodD, 0.5, by)
  }
  s += `<rect x='${cx0 + 330}' y='556' width='34' height='340' fill='${woodD}' transform='rotate(2 ${cx0 + 347} 556)'/>`
  // 搭在椅背上的外套：垂面 + 袖子 + 口袋 + 纽扣
  s += `<path d='M${cx0 + 96} 548 C${cx0 + 150} 524 ${cx0 + 240} 524 ${cx0 + 292} 552 L${cx0 + 306} 856 C${cx0 + 252} 884 ${cx0 + 140} 884 ${cx0 + 88} 852 Z' fill='${cloth}'/>`
  s += `<path d='M${cx0 + 96} 548 C${cx0 + 150} 524 ${cx0 + 240} 524 ${cx0 + 292} 552 L${cx0 + 296} 612 C${cx0 + 238} 584 ${cx0 + 150} 584 ${cx0 + 100} 610 Z' fill='${clothD}'/>`
  let clothFolds = ''
  for (let i = 0; i < 6; i++) clothFolds += `M${cx0 + 122 + i * 32} 612 C${cx0 + 114 + i * 32} 700 ${cx0 + 128 + i * 32} 780 ${cx0 + 120 + i * 32} 852`
  s += `<path d='${clothFolds}' stroke='${clothD}' stroke-width='4.5' fill='none' opacity='0.8'/>`
  s += `<path d='M${cx0 + 292} 580 L${cx0 + 356} 700 L${cx0 + 322} 726 L${cx0 + 282} 636 Z' fill='${clothD}'/>`
  s += `<rect x='${cx0 + 132}' y='756' width='74' height='62' fill='none' stroke='${clothD}' stroke-width='5'/>`
  for (let i = 0; i < 3; i++) s += `<circle cx='${cx0 + 196}' cy='${652 + i * 58}' r='8' fill='${woodD}'/>`
  // 座面 + 坐垫（条纹）+ 座面上的书
  s += `<path d='M${cx0 + 6} 880 L${cx0 + 386} 880 L${cx0 + 362} 932 L${cx0 + 30} 932 Z' fill='${wood}'/>`
  s += grain(cx0 + 24, 894, 330, 3, 12, woodD, 0.5, 77)
  s += `<path d='M${cx0 + 44} 838 L${cx0 + 348} 838 L${cx0 + 366} 884 L${cx0 + 28} 884 Z' fill='${accent}'/>`
  let cushion = ''
  for (let i = 0; i < 8; i++) cushion += `M${cx0 + 70 + i * 38} 840 L${cx0 + 62 + i * 38} 882`
  s += `<path d='${cushion}' stroke='#FFFFFF' stroke-width='5' opacity='0.35' fill='none'/>`
  s += `<g transform='rotate(-7 ${cx0 + 150} 812)'><rect x='${cx0 + 62}' y='778' width='176' height='58' fill='#FBF8F1' stroke='${ink}' stroke-width='4'/><rect x='${cx0 + 62}' y='778' width='30' height='58' fill='${accent}'/>`
  s += hLines(cx0 + 104, 792, 116, 32, 11, ink, 0.3, 3)
  s += '</g>'
  // 横撑与椅脚阴影
  s += `<rect x='${cx0 + 40}' y='1064' width='316' height='20' fill='${wood}'/>`
  s += `<ellipse cx='${cx0 + 196}' cy='1192' rx='252' ry='30' fill='${ink}' opacity='0.14'/>`
  // 墙面线框饰条 + 左侧窗帘垂幅
  s += `<rect x='92' y='392' width='310' height='420' fill='none' stroke='${ink}' stroke-width='3' opacity='0.14'/>`
  s += `<rect x='660' y='392' width='330' height='420' fill='none' stroke='${ink}' stroke-width='3' opacity='0.12'/>`
  s += `<path d='M0 360 h118 l-16 640 h-102 Z' fill='${cloth}' opacity='0.75'/>`
  let curtainFolds = ''
  for (let i = 0; i < 7; i++) curtainFolds += `M${14 + i * 15} 368 C${8 + i * 15} 580 ${18 + i * 14} 800 ${10 + i * 14} 992`
  s += `<path d='${curtainFolds}' stroke='${clothD}' stroke-width='4' fill='none' opacity='0.8'/>`
  s += `<rect x='0' y='348' width='140' height='16' fill='${woodD}'/>`
  // 边桌：圆面、单腿、桌上杯与小盆栽、桌下杂志
  s += `<ellipse cx='782' cy='934' rx='104' ry='22' fill='${wood}'/>`
  s += grain(692, 928, 180, 2, 9, woodD, 0.5, 211)
  s += `<rect x='772' y='950' width='20' height='220' fill='${woodD}'/>`
  s += `<ellipse cx='782' cy='1178' rx='72' ry='16' fill='${woodD}'/>`
  s += `<path d='M724 884 h58 l-7 48 h-44 Z' fill='#FBF8F1' stroke='${ink}' stroke-width='4'/>`
  s += `<path d='M782 894 q30 2 26 20 q-4 16 -28 14' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M738 866 q-9 -20 2 -36 M760 866 q-9 -20 2 -36' stroke='${ink}' stroke-width='4' fill='none' opacity='0.35' stroke-linecap='round'/>`
  s += `<path d='M812 888 h52 l-8 44 h-36 Z' fill='${accent}'/>`
  s += grass(838, 886, 66, '#5C7350', 223, 10)
  s += `<g transform='rotate(-6 782 1040)'><rect x='716' y='1014' width='132' height='52' fill='#FBF8F1' stroke='${ink}' stroke-width='3.5'/><rect x='716' y='1014' width='132' height='16' fill='${accent}'/>`
  s += hLines(730, 1042, 104, 16, 9, ink, 0.35, 2.5)
  s += '</g>'
  // 地毯菱格纹
  let diamonds = ''
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
    const x = 300 + c * 66 + (r % 2) * 33, y = 1128 + r * 46
    diamonds += `M${x} ${y - 17} L${x + 24} ${y} L${x} ${y + 17} L${x - 24} ${y} Z`
  }
  s += `<path d='${diamonds}' stroke='${wood}' stroke-width='3' fill='none' opacity='0.4'/>`
  // 坐垫纽扣
  for (let i = 0; i < 5; i++) s += `<circle cx='${cx0 + 96 + i * 52}' cy='860' r='6' fill='${ink}' opacity='0.45'/>`
  // 椅下拖鞋一双 + 地板反光条
  for (const [sx, rot] of [[452, -8], [548, 6]] as const) {
    s += `<g transform='rotate(${rot} ${sx} 1246)'><path d='M${sx - 30} 1272 L${sx - 26} 1218 Q${sx} 1196 ${sx + 28} 1218 L${sx + 32} 1272 Z' fill='${cloth}'/>`
    s += `<path d='M${sx - 27} 1240 Q${sx} 1222 ${sx + 29} 1240' stroke='${clothD}' stroke-width='6' fill='none'/>`
    s += `<rect x='${sx - 32}' y='1270' width='66' height='13' fill='${woodD}'/></g>`
  }
  s += hatch(120, 1060, 300, 220, 44, '#FFFFFF', 0.14, 4)
  return uri(W, H, s)
}

// ── 3. hy4-flow-type：一道细瀑布 ─────────────────────────────────
// 竖版：上半深色留白给大字，下半瀑布穿过三层岩石落入水潭，
// 松枝从右上探入。流光字换成真实的水流。
export function waterfallArt(ink: string, accent: string): string {
  const W = 1080, H = 1920
  const rock = '#2E3B34', rockD = '#1E2922', rockL = '#43544A', water = '#DCE9E2'
  let s = ''
  // 远山剪影（标题区下方起）
  s += `<path d='M0 760 L220 600 L430 720 L660 560 L880 700 L1080 610 L1080 1920 L0 1920 Z' fill='${rock}' opacity='0.55'/>`
  s += `<path d='M0 900 L260 740 L520 860 L780 720 L1080 850 L1080 1920 L0 1920 Z' fill='${rock}' opacity='0.8'/>`
  // 两侧岩壁：大块面 + 地层排线
  s += `<path d='M0 980 L360 900 L470 1180 L420 1520 L300 1920 L0 1920 Z' fill='${rockD}'/>`
  s += `<path d='M1080 940 L760 880 L640 1160 L700 1500 L820 1920 L1080 1920 Z' fill='${rockD}'/>`
  s += hatch(24, 1040, 330, 760, 34, rockL, 0.5, 3)
  s += hatch(730, 1000, 330, 760, 34, rockL, 0.5, 3)
  // 岩层横纹
  let strata = ''
  const rnd = seeded(53)
  for (let i = 0; i < 22; i++) {
    const y = 1000 + i * 42
    strata += `M0 ${y}Q${180 + rnd() * 120} ${y + 22} ${400 - i * 4} ${y - 8}`
    strata += `M1080 ${y - 30}Q${900 - rnd() * 110} ${y} ${680 + i * 5} ${y - 44}`
  }
  s += `<path d='${strata}' stroke='${rockL}' stroke-width='3.5' fill='none' opacity='0.65'/>`
  // 瀑布主体：三段跌水，宽度收放
  const fall = (x: number, y: number, w: number, h: number) => {
    let g = `<path d='M${x} ${y} C${x + w * 0.2} ${y + h * 0.4} ${x + w * 0.1} ${y + h * 0.7} ${x - 8} ${y + h} L${x + w + 8} ${y + h} C${x + w * 0.9} ${y + h * 0.7} ${x + w * 0.8} ${y + h * 0.4} ${x + w} ${y} Z' fill='${water}'/>`
    let streaks = ''
    const r2 = seeded(x + y)
    for (let i = 0; i < 26; i++) {
      const sx = x + 8 + r2() * (w - 16)
      const sy = y + r2() * h * 0.3
      const len = h * (0.4 + r2() * 0.55)
      streaks += `M${r1(sx)} ${r1(sy)}q${r1((r2() - 0.5) * 14)} ${r1(len * 0.5)} ${r1((r2() - 0.5) * 10)} ${r1(len)}`
    }
    g += `<path d='${streaks}' stroke='#9DB8AC' stroke-width='4' fill='none' opacity='0.75' stroke-linecap='round'/>`
    let bright = ''
    for (let i = 0; i < 12; i++) {
      const sx = x + 12 + r2() * (w - 24)
      bright += `M${r1(sx)} ${r1(y + 16 + r2() * 60)}v${r1(h * (0.5 + r2() * 0.4))}`
    }
    g += `<path d='${bright}' stroke='#FFFFFF' stroke-width='5' fill='none' opacity='0.9' stroke-linecap='round'/>`
    return g
  }
  s += fall(478, 880, 128, 330)
  // 中间岩台
  s += `<path d='M400 1210 L700 1210 L660 1300 L440 1300 Z' fill='${rock}'/>`
  s += hatch(430, 1222, 240, 64, 22, rockL, 0.7, 3)
  s += fall(492, 1296, 104, 300)
  s += `<path d='M420 1596 L690 1596 L646 1680 L462 1680 Z' fill='${rock}'/>`
  s += hatch(452, 1608, 210, 58, 22, rockL, 0.7, 3)
  s += fall(504, 1676, 84, 150)
  // 跌水处泡沫：横向白弧
  for (const [fx, fy, fw] of [[542, 1214, 150], [544, 1600, 128], [546, 1832, 210]] as const) {
    for (let i = 0; i < 4; i++) {
      s += `<path d='M${fx - fw / 2 + i * 16} ${fy + i * 17} q${fw / 2 - i * 16} ${20 - i * 3} ${fw - i * 32} 0' stroke='#FFFFFF' stroke-width='6' fill='none' opacity='${r1(0.9 - i * 0.18)}' stroke-linecap='round'/>`
    }
  }
  // 水潭：涟漪椭圆 + 倒影竖纹
  s += `<ellipse cx='546' cy='1872' rx='330' ry='52' fill='#24352C'/>`
  for (let i = 0; i < 4; i++) {
    s += `<ellipse cx='546' cy='${1852 + i * 16}' rx='${150 + i * 62}' ry='${15 + i * 7}' fill='none' stroke='${water}' stroke-width='3.5' opacity='${r1(0.65 - i * 0.13)}'/>`
  }
  let refl = ''
  for (let i = 0; i < 30; i++) {
    const rx = 380 + rnd() * 340
    refl += `M${r1(rx)} ${r1(1836 + rnd() * 60)}h${r1(18 + rnd() * 42)}`
  }
  s += `<path d='${refl}' stroke='${water}' stroke-width='3.5' fill='none' opacity='0.5' stroke-linecap='round'/>`
  // 潭边石块
  const stone = (x: number, y: number, w: number, h: number) =>
    `<path d='M${x} ${y} L${r1(x + w * 0.3)} ${r1(y - h)} L${r1(x + w * 0.72)} ${r1(y - h * 0.82)} L${x + w} ${y} Z' fill='${rock}'/><path d='M${r1(x + w * 0.3)} ${r1(y - h)} L${r1(x + w * 0.44)} ${y}' stroke='${rockL}' stroke-width='3.5'/>`
  s += stone(150, 1864, 220, 96) + stone(760, 1880, 250, 110) + stone(300, 1910, 160, 64)
  // 松枝从右上探入：枝干 + 针簇
  s += `<path d='M1080 700 C950 660 880 690 806 770' stroke='#141D17' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M1080 820 C980 800 920 826 866 884' stroke='#141D17' stroke-width='13' fill='none' stroke-linecap='round'/>`
  const needles = (cx: number, cy: number, r: number, seed: number) => {
    const r3 = seeded(seed)
    let d = ''
    for (let i = 0; i < 40; i++) {
      const a = -Math.PI * 0.95 + (i / 39) * Math.PI * 1.15 + (r3() - 0.5) * 0.12
      const len = r * (0.7 + r3() * 0.45)
      d += `M${cx} ${cy}Q${r1(cx + Math.cos(a) * len * 0.55)} ${r1(cy + Math.sin(a) * len * 0.55)} ${r1(cx + Math.cos(a) * len)} ${r1(cy + Math.sin(a) * len + len * 0.18)}`
    }
    return `<path d='${d}' stroke='#3E5A46' stroke-width='4' fill='none' stroke-linecap='round'/>`
  }
  s += needles(800, 776, 150, 61) + needles(920, 700, 128, 67) + needles(862, 890, 118, 71) + needles(1020, 792, 108, 73)
  // 左侧一株小松剪影 + 飞鸟 + 雾带（平涂低透）
  s += `<path d='M120 1320 L196 1080 L150 1080 L226 900 L182 900 L248 760 L314 900 L270 900 L346 1080 L300 1080 L376 1320 Z' fill='#16211A'/>`
  s += `<rect x='236' y='1320' width='24' height='90' fill='#141D17'/>`
  s += `<path d='M0 1450 Q360 1406 720 1442 T1080 1436 L1080 1506 Q720 1470 360 1500 T0 1514 Z' fill='${water}' opacity='0.13'/>`
  s += birds(250, 520, ink, 0.9)
  // 一点朱红：潭边小石上的印记式圆点（唯一暖色）
  s += `<circle cx='856' cy='1796' r='17' fill='${accent}'/>`
  return uri(W, H, s)
}

// ── 4. simple-grid-column：一栋小楼的剖面 ───────────────────────
// 右下建筑剖面：屋顶瓦、烟囱、两层房间、楼梯、门窗、树与小路。
// 左侧窄栏与上半留白给标题。
export function houseSectionArt(ink: string, accent: string): string {
  const W = 1080, H = 1350
  const wall = '#FBF9F4', roof = '#3E4A4A', wood = '#8A5A3B'
  let s = ''
  // 淡网格（版心，远景）
  s += vLines(150, 80, 850, 1190, 106, ink, 0.05)
  s += hLines(150, 80, 850, 1190, 106, ink, 0.05)
  // 地面线 + 草地排线 + 小路石板
  s += `<line x1='150' y1='1216' x2='1030' y2='1216' stroke='${ink}' stroke-width='5'/>`
  s += hatch(150, 1224, 880, 70, 30, ink, 0.16, 2.5)
  const rnd = seeded(83)
  for (let i = 0; i < 5; i++) {
    s += `<ellipse cx='${r1(560 + i * 8 + (rnd() - 0.5) * 30)}' cy='${1246 + i * 22}' rx='${44 - i * 4}' ry='11' fill='none' stroke='${ink}' stroke-width='3' opacity='0.4'/>`
  }
  // 楼体剖面：外墙、楼板（剖切粗线）、地基砖
  const bx = 520, bw = 440, by = 640, bh = 576
  s += `<rect x='${bx}' y='${by}' width='${bw}' height='${bh}' fill='${wall}' stroke='${ink}' stroke-width='7'/>`
  s += hatch(bx + 8, by + 8, 26, bh - 16, 20, ink, 0.35, 3)
  s += hatch(bx + bw - 34, by + 8, 26, bh - 16, 20, ink, 0.35, 3)
  s += `<rect x='${bx}' y='${by + 288}' width='${bw}' height='22' fill='${ink}'/>`
  s += `<rect x='${bx - 18}' y='${by + bh}' width='${bw + 36}' height='52' fill='#C9BBA6' stroke='${ink}' stroke-width='5'/>`
  let bricks = ''
  for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) {
    bricks += `M${bx - 18 + c * 53 + (r ? 26 : 0)} ${by + bh + r * 26}v26`
  }
  bricks += `M${bx - 18} ${by + bh + 26}H${bx + bw + 18}`
  s += `<path d='${bricks}' stroke='${ink}' stroke-width='2.5' opacity='0.45'/>`
  // 屋顶：双坡 + 瓦垄线 + 烟囱与烟
  s += `<path d='M${bx - 56} ${by + 8} L${bx + bw / 2} ${by - 196} L${bx + bw + 56} ${by + 8} Z' fill='${roof}'/>`
  let tiles = ''
  for (let i = 1; i < 7; i++) {
    const t = i / 7
    tiles += `M${r1(bx - 56 + (bw / 2 + 56) * t)} ${r1(by + 8 - 204 * t)} L${r1(bx + bw + 56 - (bw / 2 + 56) * t)} ${r1(by + 8 - 204 * t)}`
  }
  for (let i = 0; i < 12; i++) {
    const tx = bx - 30 + i * 42
    tiles += `M${tx} ${by + 2} L${r1(bx + bw / 2 + (tx - bx - bw / 2) * 0.16)} ${by - 178}`
  }
  s += `<path d='${tiles}' stroke='#5C6B6B' stroke-width='3.5' fill='none' opacity='0.8'/>`
  s += `<rect x='${bx + 318}' y='${by - 238}' width='62' height='128' fill='#A85B44' stroke='${ink}' stroke-width='5'/>`
  s += hLines(bx + 318, by - 214, 62, 96, 24, ink, 0.35, 2.5)
  s += `<path d='M${bx + 350} ${by - 262} q-26 -34 4 -58 q30 -24 12 -56 M${bx + 384} ${by - 252} q-20 -30 6 -52' stroke='${ink}' stroke-width='5' fill='none' opacity='0.35' stroke-linecap='round'/>`
  // 阁楼小圆窗
  s += `<circle cx='${bx + bw / 2}' cy='${by - 66}' r='40' fill='#F2D492' stroke='${ink}' stroke-width='6'/>`
  s += `<path d='M${bx + bw / 2 - 40} ${by - 66}h80 M${bx + bw / 2} ${by - 106}v80' stroke='${ink}' stroke-width='5'/>`
  // 二层：窗 + 窗帘 + 书桌台灯 + 床
  const win = (x: number, y: number, w: number, h: number) => {
    let g = `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#DCE8E4' stroke='${ink}' stroke-width='6'/>`
    g += `<path d='M${x + w / 2} ${y}v${h} M${x} ${y + h / 2}h${w}' stroke='${ink}' stroke-width='4'/>`
    g += `<path d='M${x} ${y} h34 v${h} c-20 -40 -20 -${h - 80} -34 -${h} Z M${x + w} ${y} h-34 v${h} c20 -40 20 -${h - 80} 34 -${h} Z' fill='${accent}' opacity='0.55'/>`
    return g
  }
  s += win(bx + 52, by + 56, 150, 180)
  s += win(bx + 268, by + 56, 128, 180)
  // 书桌 + 台灯 + 椅子（二层左）
  s += `<rect x='${bx + 48}' y='${by + 248}' width='150' height='14' fill='${wood}'/>`
  s += `<rect x='${bx + 58}' y='${by + 262}' width='12' height='26' fill='${wood}'/><rect x='${bx + 176}' y='${by + 262}' width='12' height='26' fill='${wood}'/>`
  s += `<path d='M${bx + 84} ${by + 248} v-52 M${bx + 62} ${by + 196} h44 l-10 -30 h-24 Z' stroke='${ink}' stroke-width='5' fill='#F2D492'/>`
  s += `<rect x='${bx + 118}' y='${by + 232}' width='56' height='16' fill='${accent}'/>`
  // 床（二层右）：床头、被子褶、枕头
  s += `<rect x='${bx + 252}' y='${by + 196}' width='18' height='92' fill='${wood}'/>`
  s += `<rect x='${bx + 252}' y='${by + 248}' width='164' height='40' fill='#E8DFD2' stroke='${ink}' stroke-width='4'/>`
  s += `<path d='M${bx + 318} ${by + 248} h98 v40 h-98 Z' fill='${accent}' opacity='0.7'/>`
  s += `<rect x='${bx + 272}' y='${by + 228}' width='58' height='26' rx='10' fill='#FFFFFF' stroke='${ink}' stroke-width='3.5'/>`
  // 楼梯（剖面主体）：踏步 + 扶手斜线 + 立柱
  let steps = ''
  const stairX = bx + 236, stairY = by + bh
  for (let i = 0; i < 9; i++) {
    steps += `M${stairX + i * 22} ${stairY - i * 30} h22 v-30`
  }
  s += `<path d='M${stairX} ${stairY} ${steps.slice(steps.indexOf('h'))}' stroke='${ink}' stroke-width='6' fill='none'/>`
  s += `<path d='M${stairX - 6} ${stairY - 96} L${stairX + 204} ${stairY - 366}' stroke='${wood}' stroke-width='9' stroke-linecap='round'/>`
  let balusters = ''
  for (let i = 0; i < 8; i++) {
    const px = stairX + 14 + i * 26
    balusters += `M${px} ${r1(stairY - 30 - i * 30)}V${r1(stairY - 118 - i * 34)}`
  }
  s += `<path d='${balusters}' stroke='${wood}' stroke-width='5'/>`
  s += hatch(stairX + 6, stairY - 250, 180, 240, 26, ink, 0.12, 2.5)
  // 一层：门（半开）+ 门廊灯 + 餐桌吊灯
  s += `<rect x='${bx + 52}' y='${by + 392}' width='104' height='184' fill='#2E3B3B'/>`
  s += `<path d='M${bx + 52} ${by + 392} L${bx + 118} ${by + 420} L${bx + 118} ${by + 576} L${bx + 52} ${by + 576} Z' fill='${accent}'/>`
  s += `<circle cx='${bx + 104}' cy='${by + 492}' r='8' fill='#F2D492'/>`
  s += `<path d='M${bx + 156} ${by + 392} h44 M${bx + 178} ${by + 392} v26' stroke='${ink}' stroke-width='5'/>`
  s += `<circle cx='${bx + 178}' cy='${by + 434}' r='15' fill='#F2D492' stroke='${ink}' stroke-width='4'/>`
  s += win(bx + 52, by + 336, 104, 44)
  // 树（左 of 楼）：干、枝、叶团、秋千
  s += `<path d='M392 1216 C386 1080 398 980 384 884 L420 884 C412 990 420 1090 428 1216 Z' fill='#5C4033'/>`
  s += `<path d='M402 920 C340 860 300 852 248 872 M408 900 C462 842 506 836 552 856' stroke='#5C4033' stroke-width='13' fill='none' stroke-linecap='round'/>`
  const leafRnd = seeded(97)
  for (const [lx2, ly2, lr] of [[402, 790, 118], [300, 842, 82], [508, 830, 86], [402, 880, 92]] as const) {
    for (let i = 0; i < 11; i++) {
      const a = leafRnd() * Math.PI * 2, d = leafRnd() * lr * 0.6
      s += `<circle cx='${r1(lx2 + Math.cos(a) * d)}' cy='${r1(ly2 + Math.sin(a) * d * 0.8)}' r='${r1(lr * (0.3 + leafRnd() * 0.26))}' fill='${leafRnd() > 0.4 ? '#5C7350' : '#7A9B6D'}' opacity='0.92'/>`
    }
  }
  s += `<path d='M300 872 L286 1030 M344 866 L356 1030' stroke='${ink}' stroke-width='4'/>`
  s += `<rect x='272' y='1030' width='100' height='14' fill='${wood}'/>`
  s += grass(238, 1218, 64, '#5C7350', 101) + grass(470, 1218, 54, '#7A9B6D', 103) + grass(986, 1218, 70, '#5C7350', 107)
  s += birds(268, 632, ink, 0.7)
  return uri(W, H, s)
}

// ── 5. simple-num-serif：一只茶壶与两只杯 ───────────────────────
// 右下静物：陶壶、茶杯、蒸汽、茶席；身后一幅竖幅挂画。数字退到角落。
export function teapotArt(ink: string, accent: string): string {
  const W = 1080, H = 1080
  const clay = '#4A3A34', clayL = '#6B554B', wood = '#8A5A3B'
  let s = ''
  // 墙面细线 + 竖幅挂画（远景）
  s += vLines(64, 64, 952, 700, 64, ink, 0.04)
  s += `<rect x='700' y='96' width='252' height='470' fill='#FBF8F1' stroke='${ink}' stroke-width='5'/>`
  s += `<rect x='700' y='96' width='252' height='54' fill='${accent}' opacity='0.85'/>`
  s += `<rect x='700' y='512' width='252' height='54' fill='${accent}' opacity='0.85'/>`
  s += `<path d='M826 470 C800 400 846 356 820 292 C806 256 822 224 852 196' stroke='#5C4033' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M832 340 C790 318 762 322 736 348 M826 272 C862 250 892 254 916 282' stroke='#5C4033' stroke-width='6' fill='none' stroke-linecap='round'/>`
  const rnd = seeded(109)
  for (let i = 0; i < 26; i++) {
    const x = 730 + rnd() * 200, y = 180 + rnd() * 280
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(7 + rnd() * 9)}' fill='${rnd() > 0.45 ? '#D98A9E' : accent}' opacity='0.85'/>`
  }
  s += `<rect x='880' y='452' width='38' height='38' fill='${accent}'/>`
  s += `<path d='M888 472 h22 M899 460 v24' stroke='#FBF8F1' stroke-width='4'/>`
  // 桌面 + 木纹 + 茶席（中景）
  s += `<rect x='0' y='812' width='1080' height='268' fill='#E4D5BE'/>`
  s += grain(0, 842, 1080, 6, 38, wood, 0.35, 113)
  s += `<rect x='0' y='800' width='1080' height='14' fill='${wood}'/>`
  s += `<path d='M330 836 L980 836 L1020 1006 L290 1006 Z' fill='#D8C8A8'/>`
  let matLines = ''
  for (let i = 0; i < 13; i++) matLines += `M${330 + i * 54} 836 L${300 + i * 60} 1006`
  for (let i = 0; i < 5; i++) matLines += `M${318 - i * 7} ${870 + i * 34} L${992 + i * 7} ${870 + i * 34}`
  s += `<path d='${matLines}' stroke='#B8A078' stroke-width='3' fill='none' opacity='0.7'/>`
  s += `<ellipse cx='660' cy='952' rx='330' ry='42' fill='${ink}' opacity='0.13'/>`
  // 茶壶（前景主体）：壶身、壶嘴、提梁、壶盖、纹带、高光
  const px = 640, py = 800
  s += `<path d='M${px - 196} ${py - 60} C${px - 210} ${py - 210} ${px - 120} ${py - 300} ${px} ${py - 306} C${px + 120} ${py - 300} ${px + 210} ${py - 210} ${px + 196} ${py - 60} C${px + 150} ${py - 8} ${px - 150} ${py - 8} ${px - 196} ${py - 60} Z' fill='${clay}'/>`
  s += `<path d='M${px - 196} ${py - 60} C${px - 210} ${py - 210} ${px - 120} ${py - 300} ${px - 40} ${py - 306} C${px - 120} ${py - 220} ${px - 130} ${py - 110} ${px - 96} ${py - 22} C${px - 140} ${py - 26} ${px - 182} ${py - 40} ${px - 196} ${py - 60} Z' fill='${clayL}'/>`
  // 壶嘴（左上斜出）与提梁（右）
  s += `<path d='M${px - 168} ${py - 236} C${px - 262} ${py - 272} ${px - 318} ${py - 330} ${px - 330} ${py - 402} L${px - 282} ${py - 414} C${px - 262} ${py - 348} ${px - 214} ${py - 306} ${px - 140} ${py - 282} Z' fill='${clay}'/>`
  s += `<ellipse cx='${px - 306}' cy='${py - 408}' rx='27' ry='11' fill='#2E2420' transform='rotate(-18 ${px - 306} ${py - 408})'/>`
  s += `<path d='M${px + 168} ${py - 252} C${px + 292} ${py - 300} ${px + 330} ${py - 168} ${px + 238} ${py - 96}' stroke='${clay}' stroke-width='34' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${px + 168} ${py - 252} C${px + 292} ${py - 300} ${px + 330} ${py - 168} ${px + 238} ${py - 96}' stroke='${clayL}' stroke-width='12' fill='none' stroke-linecap='round' opacity='0.8'/>`
  // 藤编提梁缠线
  let wrap = ''
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    const x = px + 196 + Math.sin(t * Math.PI) * 96
    const y = py - 268 + t * 150
    wrap += `M${r1(x - 20)} ${r1(y)}L${r1(x + 20)} ${r1(y + 16)}`
  }
  s += `<path d='${wrap}' stroke='#C9A15E' stroke-width='6' fill='none'/>`
  // 壶盖 + 钮 + 纹带两道 + 刻花小枝
  s += `<path d='M${px - 104} ${py - 298} Q${px} ${py - 356} ${px + 104} ${py - 298} Q${px} ${py - 276} ${px - 104} ${py - 298} Z' fill='${clayL}'/>`
  s += `<circle cx='${px}' cy='${py - 342}' r='24' fill='${accent}'/>`
  s += `<path d='M${px - 188} ${py - 148} Q${px} ${py - 116} ${px + 188} ${py - 148}' stroke='#C9A15E' stroke-width='7' fill='none'/>`
  s += `<path d='M${px - 178} ${py - 118} Q${px} ${py - 88} ${px + 178} ${py - 118}' stroke='#C9A15E' stroke-width='4' fill='none' opacity='0.8'/>`
  let bandDots = ''
  for (let i = 0; i < 15; i++) bandDots += `<circle cx='${px - 154 + i * 22}' cy='${py - 132 + Math.sin((i / 14) * Math.PI) * 14}' r='4.5' fill='#C9A15E'/>`
  s += bandDots
  s += `<path d='M${px - 60} ${py - 210} q34 -30 74 -26 M${px - 24} ${py - 226} q6 -26 30 -36' stroke='#D8C8A8' stroke-width='5' fill='none' stroke-linecap='round'/>`
  for (const [fx, fy] of [[px + 22, py - 240], [px + 8, py - 262], [px - 44, py - 220]] as const) {
    s += `<circle cx='${fx}' cy='${fy}' r='11' fill='#D98A9E'/>`
  }
  s += `<path d='M${px - 150} ${py - 250} C${px - 176} ${py - 190} ${px - 172} ${py - 120} ${px - 138} ${py - 66}' stroke='#FFFFFF' stroke-width='13' fill='none' opacity='0.28' stroke-linecap='round'/>`
  // 蒸汽
  s += `<path d='M${px - 306} ${py - 448} q-18 -44 4 -78 q22 -34 4 -72 M${px} ${py - 392} q-16 -40 4 -70' stroke='${ink}' stroke-width='6' fill='none' opacity='0.3' stroke-linecap='round'/>`
  // 两只茶杯：杯身、茶汤、杯纹、杯托
  const cup = (x: number, y: number, k: number) => {
    let g = `<ellipse cx='${x}' cy='${y + 66 * k}' rx='${86 * k}' ry='${15 * k}' fill='${wood}'/>`
    g += `<path d='M${x - 72 * k} ${y} h${144 * k} c0 ${44 * k} -${30 * k} ${64 * k} -${72 * k} ${64 * k} c-${42 * k} 0 -${72 * k} -${20 * k} -${72 * k} -${64 * k} Z' fill='#FBF8F1' stroke='${ink}' stroke-width='4.5'/>`
    g += `<ellipse cx='${x}' cy='${y + 2 * k}' rx='${72 * k}' ry='${13 * k}' fill='#C98A3D'/>`
    g += `<path d='M${x - 60 * k} ${y + 30 * k} q${60 * k} ${16 * k} ${120 * k} 0' stroke='${accent}' stroke-width='5' fill='none'/>`
    let dots = ''
    for (let i = 0; i < 7; i++) dots += `<circle cx='${r1(x - 48 * k + i * 16 * k)}' cy='${r1(y + 46 * k)}' r='${r1(3.4 * k)}' fill='${accent}'/>`
    g += dots
    g += `<path d='M${x - 18 * k} ${y - 30 * k} q-${10 * k} -${26 * k} ${2 * k} -${44 * k} M${x + 20 * k} ${y - 30 * k} q-${10 * k} -${26 * k} ${2 * k} -${44 * k}' stroke='${ink}' stroke-width='4.5' fill='none' opacity='0.3' stroke-linecap='round'/>`
    return g
  }
  s += cup(372, 884, 1) + cup(922, 906, 0.82)
  // 散落茶叶与茶则
  for (let i = 0; i < 16; i++) {
    const x = 420 + rnd() * 480, y = 936 + rnd() * 56
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(12 + rnd() * 14)} ${r1(-6 - rnd() * 8)} ${r1(26 + rnd() * 16)} ${r1((rnd() - 0.5) * 10)}' stroke='#5C7350' stroke-width='5' fill='none' stroke-linecap='round'/>`
  }
  s += `<path d='M196 952 L330 918 L342 944 L208 980 Z' fill='${wood}'/>`
  s += grain(206, 952, 118, 2, 10, '#6E4529', 0.6, 127)
  // 茶巾折角 + 小碟茶点
  s += `<path d='M120 856 L286 836 L306 922 L140 946 Z' fill='#FBF8F1' stroke='${ink}' stroke-width='3.5'/>`
  s += hLines(140, 868, 140, 56, 14, accent, 0.4, 3)
  s += `<ellipse cx='212' cy='982' rx='88' ry='20' fill='#FBF8F1' stroke='${ink}' stroke-width='3.5'/>`
  for (const [ox, oy] of [[172, 966], [214, 958], [252, 968]] as const) {
    s += `<circle cx='${ox}' cy='${oy}' r='21' fill='#D9A86B'/><circle cx='${ox - 6}' cy='${oy - 5}' r='4' fill='#8A5A3B'/><circle cx='${ox + 7}' cy='${oy + 4}' r='4' fill='#8A5A3B'/>`
  }
  return uri(W, H, s)
}

// ── 6. simple-soft-card：一摞书与一副眼镜 ───────────────────────
// 右下三本书叠放，眼镜搁在最上面，铅笔与书签垂下，纸页在旁。
// 标题在左上，桌面静物不漂浮、不发光。
export function booksGlassesArt(ink: string, accent: string): string {
  const W = 1000, H = 1000
  const paper = '#FBF8F1'
  let s = ''
  // 墙面竖板缝 + 桌面
  s += vLines(56, 56, 888, 640, 74, ink, 0.05)
  s += `<rect x='0' y='736' width='1000' height='264' fill='#D9DEE4'/>`
  s += `<rect x='0' y='724' width='1000' height='13' fill='${ink}' opacity='0.55'/>`
  s += grain(0, 770, 1000, 5, 44, ink, 0.14, 131)
  // 旁置纸页 + 回形针 + 手写行
  s += `<g transform='rotate(4 210 820)'><rect x='84' y='700' width='252' height='238' fill='${paper}' stroke='${ink}' stroke-width='3.5' opacity='0.96'/>`
  s += hLines(112, 748, 196, 150, 27, ink, 0.32, 3.5)
  s += `<path d='M112 726 h110' stroke='${accent}' stroke-width='7'/>`
  s += `<path d='M292 690 v64 a17 17 0 0 1 -34 0 v-48 a10 10 0 0 1 20 0 v40' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += '</g>'
  // 三本书（自下而上微旋）：书脊、页口线、封面字行
  const book = (x: number, y: number, w: number, h: number, cover: string, rot: number, label: string) => {
    let g = `<g transform='rotate(${rot} ${x + w / 2} ${y + h / 2})'>`
    g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${cover}'/>`
    g += `<rect x='${x}' y='${y}' width='34' height='${h}' fill='${ink}' opacity='0.22'/>`
    g += `<rect x='${x + w - 46}' y='${y + 8}' width='38' height='${h - 16}' fill='${paper}'/>`
    g += hLines(x + w - 44, y + 14, 34, h - 28, 7, ink, 0.28, 2)
    g += `<rect x='${x + 58}' y='${y + 22}' width='${w * 0.42}' height='13' fill='#FFFFFF' opacity='0.9'/>`
    g += `<rect x='${x + 58}' y='${y + 46}' width='${w * 0.3}' height='9' fill='#FFFFFF' opacity='0.6'/>`
    g += `<text x='${x + 58}' y='${y + h - 18}' font-family='monospace' font-size='21' fill='#FFFFFF' opacity='0.85'>${label}</text>`
    g += `<path d='M${x + 34} ${y}v${h} M${x + 42} ${y}v${h}' stroke='${ink}' stroke-width='3' opacity='0.3'/>`
    g += '</g>'
    return g
  }
  s += `<ellipse cx='648' cy='918' rx='320' ry='40' fill='${ink}' opacity='0.15'/>`
  s += book(392, 806, 520, 104, '#334155', -1.5, 'ESSAYS 07')
  s += book(424, 706, 470, 102, '#B4552D', 1.2, 'FIELD NOTES')
  s += book(452, 610, 428, 98, accent, -2, 'SLOW READ')
  // 书签带从中层书垂下
  s += `<path d='M806 712 L830 712 L838 884 L822 862 L806 884 Z' fill='#C8402A'/>`
  s += `<path d='M814 720 L820 856' stroke='#A62B1F' stroke-width='4'/>`
  // 眼镜搁在顶书上：两镜圈、鼻梁、镜腿、镜片反光
  const gy = 566
  s += `<circle cx='580' cy='${gy}' r='66' fill='#FFFFFF' opacity='0.35'/>`
  s += `<circle cx='756' cy='${gy}' r='66' fill='#FFFFFF' opacity='0.35'/>`
  s += `<circle cx='580' cy='${gy}' r='66' fill='none' stroke='${ink}' stroke-width='11'/>`
  s += `<circle cx='756' cy='${gy}' r='66' fill='none' stroke='${ink}' stroke-width='11'/>`
  s += `<path d='M646 ${gy - 14} Q668 ${gy - 38} 690 ${gy - 14}' stroke='${ink}' stroke-width='10' fill='none'/>`
  s += `<path d='M514 ${gy - 10} L420 ${gy - 52} M822 ${gy - 10} L906 ${gy + 44}' stroke='${ink}' stroke-width='10' stroke-linecap='round'/>`
  s += `<path d='M540 ${gy + 34} L606 ${gy - 40} M716 ${gy + 34} L782 ${gy - 40}' stroke='#FFFFFF' stroke-width='12' opacity='0.75' stroke-linecap='round'/>`
  s += `<circle cx='514' cy='${gy - 10}' r='9' fill='${accent}'/><circle cx='822' cy='${gy - 10}' r='9' fill='${accent}'/>`
  // 铅笔斜搁桌面：笔杆、木尖、铅芯、橡皮、金属箍
  s += `<g transform='rotate(-24 700 950)'><rect x='520' y='936' width='300' height='26' fill='#E8A33D'/>`
  s += grain(528, 944, 284, 2, 9, '#B97E26', 0.6, 137)
  s += `<path d='M820 936 L884 949 L820 962 Z' fill='#F0DDB8'/><path d='M862 945 L884 949 L862 954 Z' fill='${ink}'/>`
  s += `<rect x='492' y='936' width='28' height='26' fill='#D98A9E'/><rect x='520' y='936' width='16' height='26' fill='#9AA5B1'/>`
  s += hLines(520, 941, 16, 16, 6, ink, 0.4, 2)
  s += '</g>'
  // 小台历式日期牌（左中，克制）
  s += `<rect x='96' y='452' width='150' height='168' fill='${paper}' stroke='${ink}' stroke-width='4'/>`
  s += `<rect x='96' y='452' width='150' height='40' fill='${accent}'/>`
  s += `<circle cx='126' cy='452' r='9' fill='${ink}'/><circle cx='216' cy='452' r='9' fill='${ink}'/>`
  s += `<text x='171' y='580' font-family='Georgia,serif' font-size='76' font-weight='700' fill='${ink}' text-anchor='middle'>07</text>`
  s += hLines(116, 596, 110, 12, 12, ink, 0.3, 3)
  // 墙上便签三张 + 桌面直尺刻度 + 笔筒
  const note = (x: number, y: number, rot: number, col: string) => {
    let g = `<g transform='rotate(${rot} ${x + 52} ${y + 52})'><rect x='${x}' y='${y}' width='104' height='104' fill='${col}'/>`
    g += hLines(x + 14, y + 28, 76, 52, 17, ink, 0.4, 3)
    g += `<circle cx='${x + 52}' cy='${y + 12}' r='7' fill='#C8402A'/></g>`
    return g
  }
  s += note(600, 272, -4, '#F2D492') + note(724, 252, 3, '#DCE8E4') + note(848, 282, -2, '#F3D9D2')
  s += `<g transform='rotate(3 640 968)'><rect x='420' y='954' width='440' height='30' fill='#E8DFD2' stroke='${ink}' stroke-width='3'/>`
  let ticks = ''
  for (let i = 0; i <= 40; i++) ticks += `M${432 + i * 10.4} 954v${i % 5 === 0 ? 17 : 10}`
  s += `<path d='${ticks}' stroke='${ink}' stroke-width='2.2' opacity='0.65'/></g>`
  // 笔筒与三支笔（右上桌面后）
  s += `<path d='M884 640 h84 l-10 96 h-64 Z' fill='${ink}'/>`
  s += `<rect x='884' y='640' width='84' height='16' fill='${accent}'/>`
  s += `<path d='M902 640 L884 548 M926 640 L926 536 M950 640 L972 556' stroke='${ink}' stroke-width='9' stroke-linecap='round'/>`
  s += `<path d='M884 548 l-4 -26 l16 18 Z M926 536 l0 -28 l13 22 Z M972 556 l10 -24 l9 24 Z' fill='${accent}'/>`
  // 顶书封面斜纹 + 中层书脊烫金线
  s += hatch(500, 622, 300, 74, 24, '#FFFFFF', 0.16, 3)
  let spineLines = ''
  for (let i = 0; i < 9; i++) spineLines += `M${452 + i * 46} 714v86`
  s += `<path d='${spineLines}' stroke='#C9A15E' stroke-width='3' opacity='0.55'/>`
  // 眼镜盒半开（左下桌面）
  s += `<path d='M120 956 h220 l-16 40 h-188 Z' fill='${accent}'/>`
  s += `<path d='M120 956 L150 906 h200 l-10 50 Z' fill='${ink}' opacity='0.85'/>`
  s += `<rect x='196' y='928' width='68' height='12' fill='#C9A15E'/>`
  // 摊开的书（左中桌面）：两页、字行、页码
  s += `<path d='M96 700 C150 676 214 676 262 700 C310 676 374 676 428 700 L428 806 C374 782 310 782 262 806 C214 782 150 782 96 806 Z' fill='${paper}' stroke='${ink}' stroke-width='4'/>`
  s += `<path d='M262 700 v106' stroke='${ink}' stroke-width='3.5' opacity='0.5'/>`
  let pageLines = ''
  for (let i = 0; i < 6; i++) {
    pageLines += `M118 ${716 + i * 14} Q186 ${700 + i * 14} 244 ${716 + i * 14}`
    pageLines += `M282 ${716 + i * 14} Q340 ${700 + i * 14} 406 ${716 + i * 14}`
  }
  s += `<path d='${pageLines}' stroke='${ink}' stroke-width='3' fill='none' opacity='0.4'/>`
  s += `<text x='150' y='800' font-family='monospace' font-size='19' fill='${ink}' opacity='0.55'>06</text>`
  s += `<text x='362' y='800' font-family='monospace' font-size='19' fill='${ink}' opacity='0.55'>07</text>`
  // 马克杯（右下角，克制一处）
  s += `<rect x='896' y='884' width='72' height='62' rx='9' fill='${accent}'/>`
  s += `<path d='M968 896 q34 4 30 24 q-4 18 -30 16' fill='none' stroke='${accent}' stroke-width='10'/>`
  s += `<path d='M916 862 q-10 -22 2 -40 M944 862 q-10 -22 2 -40' stroke='${ink}' stroke-width='5' fill='none' opacity='0.3' stroke-linecap='round'/>`
  // 桌面便签本 + 夹子 + 书堆侧面页纹加密
  s += `<g transform='rotate(-5 330 920)'><rect x='252' y='862' width='156' height='112' fill='${paper}' stroke='${ink}' stroke-width='3.5'/>`
  s += hLines(272, 892, 116, 60, 19, ink, 0.38, 3)
  s += `<rect x='306' y='848' width='48' height='24' fill='${ink}'/><circle cx='330' cy='860' r='7' fill='#C9A15E'/></g>`
  s += hatch(430, 816, 430, 84, 20, '#FFFFFF', 0.1, 3)
  s += hatch(462, 716, 380, 84, 20, '#FFFFFF', 0.12, 3)
  return uri(W, H, s)
}

// ── 7. simple-bold-gradient-accent：山路口的路牌柱 ──────────────
// 三块箭头牌指向不同方向，柱下石块与草，远山一道线。强调条换成实物。
export function signpostArt(ink: string, accent: string): string {
  const W = 1000, H = 1000
  const wood = '#6E4A2C', woodD = '#52351E'
  let s = ''
  // 远山 + 太阳 + 鸟（远景，低密度）
  s += `<circle cx='856' cy='168' r='58' fill='#F2C230'/>`
  s += `<circle cx='856' cy='168' r='58' fill='none' stroke='${accent}' stroke-width='3' opacity='0.45'/>`
  s += `<path d='M0 700 L190 566 L360 664 L540 540 L720 656 L880 574 L1000 644 L1000 1000 L0 1000 Z' fill='${accent}' opacity='0.14'/>`
  s += `<path d='M0 782 L240 672 L470 762 L700 664 L1000 764 L1000 1000 L0 1000 Z' fill='${accent}' opacity='0.2'/>`
  s += hatch(20, 800, 960, 150, 40, accent, 0.16, 2.5)
  s += birds(636, 168, ink, 0.8)
  // 地面与小路
  s += `<path d='M0 872 Q500 830 1000 868 L1000 1000 L0 1000 Z' fill='#E3D9C4'/>`
  s += `<path d='M596 1000 L664 878 L724 878 L842 1000 Z' fill='#CDBFA2'/>`
  let pathStones = ''
  const rnd = seeded(139)
  for (let i = 0; i < 14; i++) {
    const y = 892 + rnd() * 96
    const x = 640 + (y - 878) * 0.9 + rnd() * 90
    pathStones += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(16 + rnd() * 20)}' ry='7' fill='none' stroke='${wood}' stroke-width='3' opacity='0.45'/>`
  }
  s += pathStones
  // 路牌柱
  const px = 664
  s += `<rect x='${px - 17}' y='300' width='34' height='596' fill='${wood}'/>`
  s += grain(px - 12, 320, 24, 0, 0, woodD, 0, 1)
  let postGrain = ''
  for (let i = 0; i < 5; i++) postGrain += `M${px - 11 + i * 6} 312 C${px - 14 + i * 6} 520 ${px - 8 + i * 6} 700 ${px - 11 + i * 6} 884`
  s += `<path d='${postGrain}' stroke='${woodD}' stroke-width='2.5' fill='none' opacity='0.55'/>`
  s += `<path d='M${px - 26} 300 h52 l-8 -34 h-36 Z' fill='${woodD}'/>`
  s += `<circle cx='${px}' cy='252' r='15' fill='${accent}'/>`
  // 三块箭头牌：右指蓝、左指奶白、右指小牌；牌面地名与里程、螺钉、木纹
  const sign = (y: number, dir: 1 | -1, len: number, fill: string, textCol: string, name: string, dist: string) => {
    const x1 = dir === 1 ? px - 30 : px + 30
    const x2 = px + dir * len
    const tip = px + dir * (len + 54)
    let g = `<path d='M${x1} ${y} L${x2} ${y} L${tip} ${y + 39} L${x2} ${y + 78} L${x1} ${y + 78} Z' fill='${fill}' stroke='${woodD}' stroke-width='5' stroke-linejoin='round'/>`
    g += grain(Math.min(x1, x2) + 14, y + 16, len - 40, 3, 22, woodD, 0.28, y)
    const tx = dir === 1 ? px + 44 : px - 44
    const anchor = dir === 1 ? 'start' : 'end'
    g += `<text x='${tx}' y='${y + 38}' font-family='monospace' font-size='30' font-weight='700' fill='${textCol}' text-anchor='${anchor}'>${name}</text>`
    g += `<text x='${tx}' y='${y + 68}' font-family='monospace' font-size='23' fill='${textCol}' opacity='0.75' text-anchor='${anchor}'>${dist}</text>`
    g += `<circle cx='${px}' cy='${y + 24}' r='7' fill='${woodD}'/><circle cx='${px}' cy='${y + 56}' r='7' fill='${woodD}'/>`
    g += `<path d='M${px - 4} ${y + 24}h8 M${px - 4} ${y + 56}h8' stroke='#C9A15E' stroke-width='2.5'/>`
    return g
  }
  s += sign(330, 1, 252, accent, '#FFFFFF', 'RIDGE', '2.4 km')
  s += sign(452, -1, 286, '#FBF8F1', ink, 'OLD TOWN', '5.1 km')
  s += sign(574, 1, 212, '#2E5A4C', '#FFFFFF', 'LAKE', '800 m')
  // 柱下石块、草、野花、背包靠柱
  const stone = (x: number, y: number, w: number, h: number) =>
    `<path d='M${x} ${y} L${r1(x + w * 0.3)} ${r1(y - h)} L${r1(x + w * 0.74)} ${r1(y - h * 0.8)} L${x + w} ${y} Z' fill='#9AA0A0'/><path d='M${r1(x + w * 0.3)} ${r1(y - h)} L${r1(x + w * 0.46)} ${y}' stroke='#6E7474' stroke-width='3.5'/>`
  s += stone(px - 130, 906, 150, 62) + stone(px + 36, 914, 128, 52) + stone(px - 60, 926, 110, 40)
  s += grass(px - 190, 918, 86, '#5C7350', 149, 12) + grass(px + 196, 924, 76, '#7A9B6D', 151, 11) + grass(180, 936, 66, '#5C7350', 157, 10)
  for (let i = 0; i < 12; i++) {
    const x = px - 230 + rnd() * 470, y = 884 + rnd() * 54
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='7' fill='${i % 3 ? '#E8A33D' : '#C8402A'}'/><path d='M${r1(x)} ${r1(y + 7)}v16' stroke='#5C7350' stroke-width='3.5'/>`
  }
  // 背包
  s += `<path d='M${px + 108} 914 L${px + 112} 800 Q${px + 164} 764 ${px + 214} 800 L${px + 220} 914 Z' fill='#B4552D'/>`
  s += `<path d='M${px + 112} 836 Q${px + 164} 806 ${px + 216} 836 L${px + 218} 880 Q${px + 164} 852 ${px + 114} 880 Z' fill='#96431F'/>`
  s += `<rect x='${px + 138}' y='852' width='52' height='44' fill='#8A3B1A'/><rect x='${px + 156}' y='842' width='16' height='20' fill='#C9A15E'/>`
  s += `<path d='M${px + 128} 800 q36 -34 72 0' stroke='${woodD}' stroke-width='9' fill='none'/>`
  // 远处松林排 + 路边木栅栏 + 更多草花
  const pine2 = (x: number, y: number, h: number) =>
    `<path d='M${x} ${y} L${r1(x + h * 0.24)} ${r1(y - h * 0.46)} L${r1(x + h * 0.1)} ${r1(y - h * 0.46)} L${x} ${y - h} L${r1(x - h * 0.1)} ${r1(y - h * 0.46)} L${r1(x - h * 0.24)} ${r1(y - h * 0.46)} Z' fill='#2E5A4C' opacity='0.75'/>`
  s += pine2(120, 806, 130) + pine2(196, 818, 96) + pine2(906, 800, 118) + pine2(966, 816, 88) + pine2(316, 824, 78)
  let fence = ''
  for (let i = 0; i < 6; i++) fence += `M${84 + i * 58} 884v-84 M${84 + i * 58} 884l10 -96`
  fence += 'M70 822 L392 800 M70 856 L392 838'
  s += `<path d='${fence}' stroke='${wood}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += grass(420, 940, 72, '#5C7350', 227, 12) + grass(920, 948, 80, '#7A9B6D', 229, 12) + grass(120, 962, 62, '#5C7350', 233, 11)
  for (let i = 0; i < 16; i++) {
    const x = 60 + rnd() * 880, y = 896 + rnd() * 76
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='6' fill='${i % 3 ? '#FBF8F1' : '#E8A33D'}'/><path d='M${r1(x)} ${r1(y + 6)}v14' stroke='#5C7350' stroke-width='3'/>`
  }
  return uri(W, H, s)
}

// ── 8. trend-aura-gradient：月下的一条小船 ─────────────────────
// 实心月盘（非光晕）、山脊、海面波纹线、帆船与月影。标题左上。
export function moonBoatArt(ink: string, accent: string): string {
  const W = 1080, H = 1350
  const cream = '#F2E8D2', sea = '#16202A'
  let s = ''
  // 星点：小十字，稀疏
  const rnd = seeded(163)
  let stars = ''
  for (let i = 0; i < 42; i++) {
    const x = 40 + rnd() * 1000, y = 50 + rnd() * 560, r = 4 + rnd() * 6
    stars += `M${r1(x - r)} ${r1(y)}h${r1(r * 2)}M${r1(x)} ${r1(y - r)}v${r1(r * 2)}`
  }
  s += `<path d='${stars}' stroke='${cream}' stroke-width='2.5' fill='none' opacity='0.55' stroke-linecap='round'/>`
  // 月亮：实心盘 + 环形山 + 边缘线
  s += `<circle cx='812' cy='300' r='132' fill='${cream}'/>`
  s += `<circle cx='812' cy='300' r='132' fill='none' stroke='${accent}' stroke-width='3' opacity='0.6'/>`
  for (const [x, y, r] of [[766, 258, 26], [848, 336, 34], [796, 362, 18], [872, 248, 15], [738, 330, 13]] as const) {
    s += `<circle cx='${x}' cy='${y}' r='${r}' fill='none' stroke='#D8C8A8' stroke-width='4'/>`
    s += `<circle cx='${x - r * 0.3}' cy='${y - r * 0.3}' r='${r1(r * 0.42)}' fill='#E4D6B8'/>`
  }
  s += `<path d='M712 380 A132 132 0 0 0 900 196' stroke='#D8C8A8' stroke-width='5' fill='none' opacity='0.7'/>`
  // 薄云两道（平涂长条，遮月一角）
  s += `<path d='M560 386 h430 a30 30 0 0 1 0 60 h-430 a30 30 0 0 1 0 -60 Z' fill='${ink}' opacity='0.82'/>`
  s += `<path d='M120 520 h340 a24 24 0 0 1 0 48 h-340 a24 24 0 0 1 0 -48 Z' fill='${ink}' opacity='0.7'/>`
  // 山脊剪影 + 脊线高光 + 山上小松
  s += `<path d='M0 842 L210 700 L400 800 L590 682 L790 796 L1080 706 L1080 1350 L0 1350 Z' fill='#0C1218'/>`
  s += `<path d='M0 842 L210 700 L400 800 L590 682 L790 796 L1080 706' stroke='${cream}' stroke-width='3.5' fill='none' opacity='0.35'/>`
  const pine = (x: number, y: number, h: number) =>
    `<path d='M${x} ${y} L${r1(x + h * 0.2)} ${r1(y - h * 0.42)} L${r1(x + h * 0.08)} ${r1(y - h * 0.42)} L${r1(x + h * 0.24)} ${r1(y - h * 0.72)} L${r1(x + h * 0.1)} ${r1(y - h * 0.72)} L${x} ${y - h} L${r1(x - h * 0.1)} ${r1(y - h * 0.72)} L${r1(x - h * 0.24)} ${r1(y - h * 0.72)} L${r1(x - h * 0.08)} ${r1(y - h * 0.42)} L${r1(x - h * 0.2)} ${r1(y - h * 0.42)} Z' fill='#060A0E'/>`
  s += pine(210, 712, 120) + pine(590, 694, 104) + pine(880, 758, 92) + pine(120, 780, 84)
  // 海面：波纹横线逐行（中景层）
  s += `<rect x='0' y='916' width='1080' height='434' fill='${sea}'/>`
  let waves = ''
  for (let r = 0; r < 13; r++) {
    const y = 948 + r * 32
    for (let c = 0; c < 7; c++) {
      const x = 30 + c * 156 + (r % 2) * 70 + rnd() * 30
      const w = 54 + rnd() * 56
      waves += `M${r1(x)} ${y} q${r1(w / 2)} ${r1(-9 - rnd() * 6)} ${r1(w)} 0`
    }
  }
  s += `<path d='${waves}' stroke='${cream}' stroke-width='3.5' fill='none' opacity='0.34' stroke-linecap='round'/>`
  // 月影：月下竖排短横
  let moonPath = ''
  for (let i = 0; i < 15; i++) {
    const y = 936 + i * 28
    const w = 46 + Math.sin(i * 1.7) * 26 + i * 5
    moonPath += `M${r1(812 - w / 2 + (rnd() - 0.5) * 36)} ${y}h${r1(w)}`
  }
  s += `<path d='${moonPath}' stroke='${accent}' stroke-width='6' fill='none' opacity='0.85' stroke-linecap='round'/>`
  // 小船（前景）：船身、桅杆、帆、船灯、渔网垂线
  const bx = 420, by = 1086
  s += `<path d='M${bx - 196} ${by} L${bx + 216} ${by} L${bx + 150} ${by + 78} L${bx - 118} ${by + 78} Z' fill='#0A0E12'/>`
  s += `<path d='M${bx - 196} ${by} L${bx + 216} ${by} L${bx + 204} ${by + 22} L${bx - 180} ${by + 22} Z' fill='${accent}'/>`
  let hullLines = ''
  for (let i = 0; i < 4; i++) hullLines += `M${bx - 168 + i * 16} ${by + 36 + i * 12} L${bx + 188 - i * 18} ${by + 36 + i * 12}`
  s += `<path d='${hullLines}' stroke='${cream}' stroke-width='3' opacity='0.3'/>`
  s += `<rect x='${bx - 8}' y='${by - 330}' width='15' height='336' fill='#0A0E12'/>`
  // 主帆（奶白）+ 前帆（赭）
  s += `<path d='M${bx + 12} ${by - 322} L${bx + 12} ${by - 26} L${bx + 196} ${by - 26} C${bx + 130} ${by - 130} ${bx + 70} ${by - 230} ${bx + 12} ${by - 322} Z' fill='${cream}'/>`
  let sailLines = ''
  for (let i = 1; i < 6; i++) sailLines += `M${bx + 12} ${by - 322 + i * 50} Q${bx + 90} ${by - 300 + i * 48} ${bx + 40 + i * 27} ${by - 26 - (5 - i) * 8}`
  s += `<path d='${sailLines}' stroke='#D8C8A8' stroke-width='3.5' fill='none'/>`
  s += `<path d='M${bx - 26} ${by - 300} L${bx - 26} ${by - 26} L${bx - 178} ${by - 26} C${bx - 120} ${by - 130} ${bx - 66} ${by - 220} ${bx - 26} ${by - 300} Z' fill='${accent}'/>`
  s += `<path d='M${bx} ${by - 330} L${bx - 190} ${by - 6} M${bx} ${by - 330} L${bx + 210} ${by - 6}' stroke='${cream}' stroke-width='3' opacity='0.5'/>`
  // 旗 + 船灯 + 人影剪影
  s += `<path d='M${bx + 7} ${by - 330} l64 16 l-64 18 Z' fill='#C8402A'/>`
  s += `<line x1='${bx + 196}' y1='${by - 26}' x2='${bx + 196}' y2='${by - 74}' stroke='#0A0E12' stroke-width='7'/>`
  s += `<circle cx='${bx + 196}' cy='${by - 92}' r='19' fill='#F7CE6B'/><circle cx='${bx + 196}' cy='${by - 92}' r='19' fill='none' stroke='#0A0E12' stroke-width='5'/>`
  s += `<circle cx='${bx - 96}' cy='${by - 58}' r='21' fill='#0A0E12'/>`
  s += `<path d='M${bx - 122} ${by} C${bx - 120} ${by - 44} ${bx - 72} ${by - 44} ${bx - 70} ${by} Z' fill='#0A0E12'/>`
  s += `<path d='M${bx - 124} ${by - 74} h56 l-8 -14 h-40 Z' fill='#0A0E12'/>`
  // 船下涟漪
  for (let i = 0; i < 3; i++) {
    s += `<ellipse cx='${bx + 10}' cy='${by + 96 + i * 26}' rx='${220 + i * 66}' ry='${17 + i * 6}' fill='none' stroke='${cream}' stroke-width='3.5' opacity='${r1(0.5 - i * 0.14)}'/>`
  }
  // 近岸礁石 + 浮标 + 更多波纹
  const reef = (x: number, y: number, w: number, h: number) =>
    `<path d='M${x} ${y} L${r1(x + w * 0.3)} ${r1(y - h)} L${r1(x + w * 0.72)} ${r1(y - h * 0.8)} L${x + w} ${y} Z' fill='#0A0E12'/><path d='M${r1(x + w * 0.3)} ${r1(y - h)} L${r1(x + w * 0.46)} ${y}' stroke='${cream}' stroke-width='3' opacity='0.3'/>`
  s += reef(40, 1296, 240, 86) + reef(820, 1318, 220, 70)
  s += `<path d='M906 1130 h64 l-12 44 h-40 Z' fill='#C8402A'/><rect x='930' y='1086' width='16' height='46' fill='#0A0E12'/><circle cx='938' cy='1072' r='14' fill='#F7CE6B'/>`
  s += `<ellipse cx='938' cy='1188' rx='62' ry='12' fill='none' stroke='${cream}' stroke-width='3' opacity='0.4'/>`
  let waves2 = ''
  for (let r = 0; r < 8; r++) {
    const y = 962 + r * 46
    for (let c = 0; c < 5; c++) {
      const x = 60 + c * 210 + (r % 2) * 90 + rnd() * 36
      waves2 += `M${r1(x)} ${y} q30 -10 60 0 q30 10 60 0`
    }
  }
  s += `<path d='${waves2}' stroke='${cream}' stroke-width='3' fill='none' opacity='0.22' stroke-linecap='round'/>`
  // 渔网垂入水：网格线
  let net = ''
  for (let i = 0; i < 7; i++) net += `M${bx + 196} ${by - 10} L${bx + 150 + i * 22} ${by + 128}`
  for (let i = 0; i < 5; i++) net += `M${bx + 168 + i * 6} ${by + 22 + i * 26} L${bx + 268 - i * 4} ${by + 22 + i * 26}`
  s += `<path d='${net}' stroke='${cream}' stroke-width='2.5' fill='none' opacity='0.45'/>`
  return uri(W, H, s)
}

// ── 9. cm-mono-grid：一台打字机 ─────────────────────────────────
// 横版右半：纸页、滑架、色带轮、四排圆键。等宽字阵落到实物上。
export function typewriterArt(ink: string, accent: string): string {
  const W = 1920, H = 1080
  const body = '#2B2B2B', bodyL = '#454545', paper = '#FBF8F1'
  let s = ''
  // 左侧淡网格（版心，远景）+ 桌面线
  s += vLines(90, 80, 760, 900, 95, ink, 0.06)
  s += hLines(90, 80, 760, 900, 95, ink, 0.06)
  s += `<rect x='0' y='916' width='1920' height='164' fill='#E8E2D4'/>`
  s += `<rect x='0' y='904' width='1920' height='13' fill='${ink}' opacity='0.6'/>`
  s += grain(0, 948, 1920, 3, 42, ink, 0.13, 167)
  s += `<ellipse cx='1370' cy='930' rx='470' ry='36' fill='${ink}' opacity='0.14'/>`
  // 纸页：微倾、打字行、红边线、页眉
  s += `<g transform='rotate(-2 1370 420)'><rect x='1096' y='104' width='548' height='560' fill='${paper}' stroke='${ink}' stroke-width='4'/>`
  s += `<rect x='1148' y='104' width='4' height='560' fill='${accent}' opacity='0.7'/>`
  s += `<text x='1184' y='176' font-family='monospace' font-size='34' font-weight='700' fill='${ink}'>CHAPTER 07</text>`
  s += `<rect x='1184' y='196' width='180' height='6' fill='${accent}'/>`
  const typed = ['The quick brown fox', 'jumps over the lazy', 'dog. Again. And again', 'until the ribbon fades', 'and the page is full.', '', 'Margin notes:', 'keep it short.']
  typed.forEach((line, i) => {
    if (line) s += `<text x='1184' y='${262 + i * 52}' font-family='monospace' font-size='33' fill='${ink}' opacity='0.82'>${line}</text>`
  })
  s += `<rect x='1184' y='612' width='22' height='36' fill='${accent}'/>`
  s += '</g>'
  // 滑架：横杆、旋钮、纸辊、回车杆
  s += `<rect x='1006' y='620' width='760' height='30' rx='15' fill='${body}'/>`
  s += `<circle cx='986' cy='635' r='44' fill='${body}'/><circle cx='986' cy='635' r='44' fill='none' stroke='${ink}' stroke-width='4'/>`
  s += `<circle cx='986' cy='635' r='16' fill='${accent}'/>`
  s += `<circle cx='1786' cy='635' r='44' fill='${body}'/><circle cx='1786' cy='635' r='16' fill='${accent}'/>`
  let knurl = ''
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    knurl += `M${r1(986 + Math.cos(a) * 34)} ${r1(635 + Math.sin(a) * 34)}L${r1(986 + Math.cos(a) * 44)} ${r1(635 + Math.sin(a) * 44)}`
    knurl += `M${r1(1786 + Math.cos(a) * 34)} ${r1(635 + Math.sin(a) * 34)}L${r1(1786 + Math.cos(a) * 44)} ${r1(635 + Math.sin(a) * 44)}`
  }
  s += `<path d='${knurl}' stroke='${paper}' stroke-width='3.5' opacity='0.6'/>`
  s += `<rect x='1050' y='586' width='672' height='42' rx='21' fill='${bodyL}'/>`
  s += `<path d='M1006 620 L906 540' stroke='${body}' stroke-width='17' stroke-linecap='round'/>`
  s += `<circle cx='898' cy='534' r='24' fill='${accent}'/>`
  // 机身：梯形、侧板、色带轮、字锤扇
  s += `<path d='M1030 916 L1078 668 L1694 668 L1750 916 Z' fill='${body}'/>`
  s += `<path d='M1030 916 L1078 668 L1180 668 L1150 916 Z' fill='${bodyL}'/>`
  s += `<path d='M1078 668 L1694 668 L1712 740 L1062 740 Z' fill='${bodyL}'/>`
  // 字锤：扇形细杆汇向打字点
  let hammers = ''
  for (let i = 0; i < 17; i++) {
    const x = 1140 + i * 31
    hammers += `M${x} 742 L1386 664`
  }
  s += `<path d='${hammers}' stroke='#8A8A8A' stroke-width='4' fill='none' opacity='0.85'/>`
  s += `<rect x='1362' y='646' width='48' height='30' fill='${accent}'/>`
  // 色带轮两只
  for (const rx of [1164, 1608]) {
    s += `<circle cx='${rx}' cy='712' r='46' fill='#171717' stroke='#8A8A8A' stroke-width='4'/>`
    let spokes = ''
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      spokes += `M${rx} 712L${r1(rx + Math.cos(a) * 40)} ${r1(712 + Math.sin(a) * 40)}`
    }
    s += `<path d='${spokes}' stroke='#8A8A8A' stroke-width='5'/>`
    s += `<circle cx='${rx}' cy='712' r='11' fill='${accent}'/>`
  }
  s += `<path d='M1164 688 L1362 662 M1608 688 L1410 662' stroke='#171717' stroke-width='13'/>`
  // 四排圆键：键帽、字母、键杆影
  const rows = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
  rows.forEach((row, r) => {
    const y = 776 + r * 38
    const x0 = 1386 - (row.length * 62) / 2 + (r % 2) * 18
    ;[...row].forEach((ch, c) => {
      const x = x0 + c * 62
      s += `<circle cx='${x}' cy='${y + 5}' r='25' fill='#171717'/>`
      s += `<circle cx='${x}' cy='${y}' r='25' fill='${paper}' stroke='${ink}' stroke-width='3.5'/>`
      s += `<circle cx='${x}' cy='${y}' r='18' fill='none' stroke='${ink}' stroke-width='2' opacity='0.35'/>`
      s += `<text x='${x}' y='${y + 8}' font-family='monospace' font-size='23' font-weight='700' fill='${ink}' text-anchor='middle'>${ch}</text>`
    })
  })
  // 空格键 + 底座脚 + 品牌牌
  s += `<rect x='1226' y='922' width='320' height='34' rx='17' fill='${paper}' stroke='${ink}' stroke-width='4'/>`
  s += `<rect x='1052' y='916' width='668' height='26' fill='#171717'/>`
  s += `<rect x='1296' y='688' width='180' height='34' fill='${accent}'/>`
  s += `<text x='1386' y='713' font-family='monospace' font-size='24' font-weight='700' fill='#FFFFFF' text-anchor='middle'>MONO-07</text>`
  // 桌面小物：改错液瓶 + 铅笔
  s += `<rect x='872' y='836' width='52' height='70' rx='8' fill='${paper}' stroke='${ink}' stroke-width='4'/>`
  s += `<rect x='886' y='806' width='24' height='34' fill='${accent}'/>`
  s += hLines(882, 856, 32, 30, 12, ink, 0.4, 3)
  return uri(W, H, s)
}

// ── 10. minimal-type-stack：书架上一排书 ────────────────────────
// 下半一层书架：书脊高低错落、一本斜靠、书挡与小钟。字堆叠退到上半。
export function bookshelfArt(ink: string, accent: string): string {
  const W = 1000, H = 1000
  const wood = '#6E4A2C', woodD = '#52351E'
  let s = ''
  // 墙面 + 地面线
  s += vLines(56, 56, 888, 760, 74, ink, 0.04)
  s += `<rect x='0' y='856' width='1000' height='144' fill='#E7E0D2'/>`
  s += `<rect x='0' y='844' width='1000' height='13' fill='${wood}' opacity='0.6'/>`
  s += grain(0, 884, 1000, 3, 40, wood, 0.25, 173)
  // 书架：两块层板 + 侧板 + 支架三角
  const shelfY = 812
  s += `<rect x='96' y='${shelfY}' width='808' height='26' fill='${wood}'/>`
  s += grain(104, shelfY + 7, 792, 2, 9, woodD, 0.55, 179)
  s += `<rect x='96' y='520' width='808' height='22' fill='${wood}'/>`
  s += grain(104, 527, 792, 2, 9, woodD, 0.55, 181)
  for (const bx of [150, 826]) {
    s += `<path d='M${bx} ${shelfY + 26} h54 l-54 62 Z' fill='${woodD}'/>`
    s += `<path d='M${bx} 542 h48 l-48 54 Z' fill='${woodD}'/>`
  }
  // 上层：横放两本书 + 小钟 + 盆栽垂叶
  s += `<rect x='140' y='472' width='230' height='48' fill='${ink}'/>`
  s += `<rect x='140' y='472' width='230' height='12' fill='#FFFFFF' opacity='0.18'/>`
  s += `<rect x='158' y='428' width='196' height='44' fill='#8A8A8A'/>`
  s += hLines(330, 434, 18, 32, 7, ink, 0.35, 2)
  s += `<circle cx='540' cy='448' r='72' fill='#FBF8F1' stroke='${ink}' stroke-width='9'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<line x1='${r1(540 + Math.cos(a) * 54)}' y1='${r1(448 + Math.sin(a) * 54)}' x2='${r1(540 + Math.cos(a) * 64)}' y2='${r1(448 + Math.sin(a) * 64)}' stroke='${ink}' stroke-width='${i % 3 ? 3 : 5}'/>`
  }
  s += `<path d='M540 448 L540 402 M540 448 L576 466' stroke='${ink}' stroke-width='8' stroke-linecap='round'/>`
  s += `<circle cx='540' cy='448' r='9' fill='#C8402A'/>`
  s += `<path d='M492 520 l-14 22 M588 520 l14 22' stroke='${ink}' stroke-width='8' stroke-linecap='round'/>`
  // 盆栽：盆 + 垂蔓叶
  s += `<path d='M726 452 h118 l-16 68 h-86 Z' fill='#B4552D'/>`
  s += `<rect x='718' y='436' width='134' height='20' fill='${woodD}'/>`
  const rnd = seeded(191)
  for (let v = 0; v < 6; v++) {
    const vx = 740 + v * 19
    const len = 90 + rnd() * 130
    s += `<path d='M${vx} 440 q${r1((rnd() - 0.5) * 44)} ${r1(len * 0.55)} ${r1((rnd() - 0.5) * 30)} ${r1(len)}' stroke='#5C7350' stroke-width='4' fill='none'/>`
    for (let lf = 0; lf < 6; lf++) {
      const ly = 456 + (len / 6) * lf
      s += `<ellipse cx='${r1(vx + (lf % 2 ? 13 : -13))}' cy='${r1(ly)}' rx='14' ry='8' fill='${lf % 2 ? '#5C7350' : '#7A9B6D'}' transform='rotate(${lf % 2 ? 32 : -32} ${r1(vx)} ${r1(ly)})'/>`
    }
  }
  s += grass(786, 438, 74, '#5C7350', 193, 11)
  // 下层一排书：书脊、横带、标签线；一本斜靠、一本抽出半截
  const spines: Array<[number, number, string]> = [
    [52, 252, '#2B2B2B'], [44, 228, '#8A8A8A'], [60, 268, '#C8402A'], [40, 216, '#E7E0D2'],
    [54, 246, '#454545'], [46, 232, '#6B7A6B'], [58, 260, '#2B2B2B'], [42, 220, '#B8A888'],
    [50, 240, '#8A8A8A'], [56, 254, '#3E4A4A'],
  ]
  let bx = 132
  spines.forEach(([w, h, col], i) => {
    const y = shelfY - h
    const lift = i === 4 ? -34 : 0
    s += `<rect x='${bx}' y='${y + lift}' width='${w}' height='${h - lift}' fill='${col}' stroke='${ink}' stroke-width='3'/>`
    s += `<rect x='${bx + 7}' y='${y + lift + 22}' width='${w - 14}' height='7' fill='#FFFFFF' opacity='0.75'/>`
    s += `<rect x='${bx + 7}' y='${y + lift + 40}' width='${w - 14}' height='4' fill='#FFFFFF' opacity='0.5'/>`
    s += `<rect x='${bx + 9}' y='${shelfY - 58}' width='${w - 18}' height='30' fill='#FBF8F1' opacity='0.92'/>`
    s += hLines(bx + 13, shelfY - 50, w - 26, 16, 8, ink, 0.45, 2.5)
    s += `<rect x='${bx + 7}' y='${shelfY - 20}' width='${w - 14}' height='5' fill='#FFFFFF' opacity='0.6'/>`
    bx += w + 7
  })
  // 斜靠的书 + 书挡
  s += `<g transform='rotate(17 ${bx + 26} ${shelfY})'><rect x='${bx}' y='${shelfY - 238}' width='52' height='238' fill='#E7E0D2' stroke='${ink}' stroke-width='3'/>`
  s += `<rect x='${bx + 8}' y='${shelfY - 214}' width='36' height='7' fill='${ink}' opacity='0.7'/>`
  s += `<rect x='${bx + 8}' y='${shelfY - 196}' width='36' height='4' fill='${ink}' opacity='0.45'/>`
  s += `<rect x='${bx + 10}' y='${shelfY - 58}' width='32' height='30' fill='#C8402A'/>`
  s += '</g>'
  s += `<path d='M${bx + 108} ${shelfY} v-150 h20 v130 h64 v20 Z' fill='${ink}'/>`
  s += `<circle cx='${bx + 118}' cy='${shelfY - 118}' r='11' fill='${accent}'/>`
  // 层板下阴影
  s += `<rect x='96' y='${shelfY + 26}' width='808' height='18' fill='${ink}' opacity='0.1'/>`
  return uri(W, H, s)
}

// ── 11. minimal-swiss-grid：雪山与缆车 ──────────────────────────
// 瑞士海报式：下半雪山切面、缆绳斜贯、一节红色缆车、右上红日。
// 上半网格虚空留给标题。
export function swissMountainArt(ink: string, accent: string): string {
  const W = 1000, H = 1000
  let s = ''
  // 瑞士网格：淡线 + 边框 + 角标
  s += vLines(80, 80, 840, 840, 105, ink, 0.07)
  s += hLines(80, 80, 840, 840, 105, ink, 0.07)
  s += `<rect x='80' y='80' width='840' height='840' fill='none' stroke='${ink}' stroke-width='2.5' opacity='0.5'/>`
  for (const [cx, cy] of [[80, 80], [920, 80], [80, 920], [920, 920]] as const) {
    s += `<path d='M${cx - 16} ${cy}h32 M${cx} ${cy - 16}v32' stroke='${accent}' stroke-width='4'/>`
  }
  // 红日
  s += `<circle cx='762' cy='252' r='84' fill='${accent}'/>`
  s += `<circle cx='762' cy='252' r='112' fill='none' stroke='${accent}' stroke-width='2.5' opacity='0.45'/>`
  s += birds(168, 428, ink, 0.7)
  // 远山淡影
  s += `<path d='M80 760 L300 560 L470 700 L640 540 L920 740 L920 920 L80 920 Z' fill='${ink}' opacity='0.12'/>`
  // 主峰：左右切面、雪帽、等高线、岩纹排线
  s += `<path d='M80 920 L470 470 L920 920 Z' fill='#3A3A3A'/>`
  s += `<path d='M470 470 L920 920 L560 920 Z' fill='#1C1C1C'/>`
  s += `<path d='M470 470 L560 920 L380 920 Z' fill='#555555'/>`
  // 雪帽锯齿
  s += `<path d='M470 470 L548 560 L512 574 L540 612 L492 600 L470 640 L446 598 L402 614 L428 572 L394 558 Z' fill='#FFFFFF'/>`
  s += `<path d='M470 470 L548 560 L512 574 L540 612 L492 600 L470 640 Z' fill='#E4E4E0'/>`
  // 等高线（沿山体收分）
  let contours = ''
  for (let i = 1; i < 8; i++) {
    const t = i / 8
    const y = 470 + 450 * t
    const xl = 470 - 390 * t, xr = 470 + 450 * t
    contours += `M${r1(xl + 26)} ${r1(y)} Q470 ${r1(y - 34)} ${r1(xr - 26)} ${r1(y)}`
  }
  s += `<path d='${contours}' stroke='#FFFFFF' stroke-width='3' fill='none' opacity='0.32'/>`
  s += hatch(600, 700, 260, 200, 30, '#FFFFFF', 0.14, 2.5)
  s += hatch(150, 740, 220, 160, 30, '#FFFFFF', 0.12, 2.5)
  // 副峰（右）雪帽
  s += `<path d='M620 920 L800 640 L920 920 Z' fill='#2B2B2B' opacity='0.92'/>`
  s += `<path d='M800 640 L846 712 L820 722 L838 750 L806 740 L792 766 L776 738 L748 750 L766 720 L742 710 Z' fill='#FFFFFF'/>`
  // 缆绳双线斜贯 + 支架塔
  s += `<path d='M80 420 L920 700' stroke='${ink}' stroke-width='4.5'/>`
  s += `<path d='M80 438 L920 718' stroke='${ink}' stroke-width='3' opacity='0.55'/>`
  const tower = (x: number, topY: number, baseY: number) => {
    let g = `<path d='M${x - 34} ${baseY} L${x} ${topY} L${x + 34} ${baseY}' stroke='${ink}' stroke-width='8' fill='none'/>`
    g += `<path d='M${x - 24} ${r1(baseY - (baseY - topY) * 0.36)} h48 M${x - 15} ${r1(baseY - (baseY - topY) * 0.66)} h30' stroke='${ink}' stroke-width='5'/>`
    g += `<path d='M${x - 24} ${r1(baseY - (baseY - topY) * 0.36)} L${x + 15} ${r1(baseY - (baseY - topY) * 0.66)} M${x + 24} ${r1(baseY - (baseY - topY) * 0.36)} L${x - 15} ${r1(baseY - (baseY - topY) * 0.66)}' stroke='${ink}' stroke-width='3.5'/>`
    g += `<rect x='${x - 40}' y='${topY - 14}' width='80' height='14' fill='${ink}'/>`
    return g
  }
  s += tower(196, 446, 800)
  s += tower(824, 656, 920)
  // 缆车厢（红）：吊臂、车厢、窗格、人影、滑轮
  const carX = 540, carY = 574
  s += `<circle cx='${carX}' cy='${carY - 66}' r='17' fill='${ink}'/><circle cx='${carX}' cy='${carY - 66}' r='7' fill='#FFFFFF'/>`
  s += `<path d='M${carX} ${carY - 52} L${carX} ${carY}' stroke='${ink}' stroke-width='11'/>`
  s += `<rect x='${carX - 86}' y='${carY}' width='172' height='132' rx='14' fill='${accent}'/>`
  s += `<rect x='${carX - 86}' y='${carX ? carY : carY}' width='172' height='16' fill='${ink}' opacity='0.25'/>`
  s += `<rect x='${carX - 68}' y='${carY + 28}' width='136' height='58' fill='#EAF2F4'/>`
  s += `<path d='M${carX - 23} ${carY + 28}v58 M${carX + 23} ${carY + 28}v58' stroke='${accent}' stroke-width='7'/>`
  s += `<circle cx='${carX - 44}' cy='${carY + 62}' r='14' fill='${ink}'/><path d='M${carX - 62} ${carY + 86} q18 -20 36 0 Z' fill='${ink}'/>`
  s += `<circle cx='${carX + 46}' cy='${carY + 62}' r='14' fill='${ink}'/><path d='M${carX + 28} ${carY + 86} q18 -20 36 0 Z' fill='${ink}'/>`
  s += `<rect x='${carX - 68}' y='${carY + 98}' width='136' height='10' fill='#FFFFFF' opacity='0.75'/>`
  s += `<text x='${carX}' y='${carY + 126}' font-family='monospace' font-size='20' font-weight='700' fill='#FFFFFF' text-anchor='middle'>07</text>`
  // 山脚松树排 + 地面线
  const pine = (x: number, y: number, h: number) =>
    `<path d='M${x} ${y} L${r1(x + h * 0.22)} ${r1(y - h * 0.44)} L${r1(x + h * 0.09)} ${r1(y - h * 0.44)} L${r1(x + h * 0.26)} ${r1(y - h * 0.74)} L${r1(x + h * 0.11)} ${r1(y - h * 0.74)} L${x} ${y - h} L${r1(x - h * 0.11)} ${r1(y - h * 0.74)} L${r1(x - h * 0.26)} ${r1(y - h * 0.74)} L${r1(x - h * 0.09)} ${r1(y - h * 0.44)} L${r1(x - h * 0.22)} ${r1(y - h * 0.44)} Z' fill='${ink}'/>`
  s += pine(150, 920, 118) + pine(216, 920, 88) + pine(858, 920, 104) + pine(796, 920, 76)
  s += `<line x1='80' y1='920' x2='920' y2='920' stroke='${ink}' stroke-width='6'/>`
  // 山脚小村：三间屋 + 窗光 + 雪地脚印
  const hut = (x: number, y: number, w: number) => {
    let g = `<rect x='${x}' y='${y}' width='${w}' height='${w * 0.62}' fill='#FBF8F1' stroke='${ink}' stroke-width='4'/>`
    g += `<path d='M${x - 10} ${y} L${x + w / 2} ${y - w * 0.44} L${x + w + 10} ${y} Z' fill='${accent}'/>`
    g += `<rect x='${x + w * 0.14}' y='${y + w * 0.2}' width='${w * 0.24}' height='${w * 0.24}' fill='#F2C230'/>`
    g += `<rect x='${x + w * 0.58}' y='${y + w * 0.18}' width='${w * 0.26}' height='${w * 0.44}' fill='${ink}'/>`
    return g
  }
  s += hut(268, 856, 92) + hut(392, 874, 72) + hut(636, 862, 82)
  let footprints = ''
  for (let i = 0; i < 12; i++) footprints += `<ellipse cx='${300 + i * 34}' cy='${946 + (i % 2) * 14}' rx='11' ry='6' fill='${ink}' opacity='0.3' transform='rotate(-18 ${300 + i * 34} ${946 + (i % 2) * 14})'/>`
  s += footprints
  // 岩壁竖纹 + 雪坡滑痕
  let rockLines = ''
  for (let i = 0; i < 16; i++) {
    const x = 240 + i * 36
    const top = 920 - Math.max(0, 450 - Math.abs(x - 470) * 1.05)
    rockLines += `M${x} ${r1(top + 90)} L${x - 26} 916`
  }
  s += `<path d='${rockLines}' stroke='#FFFFFF' stroke-width='3' fill='none' opacity='0.18'/>`
  s += `<path d='M560 700 C620 780 660 840 720 906 M596 684 C652 762 694 826 752 900' stroke='#FFFFFF' stroke-width='5' fill='none' opacity='0.5'/>`
  // 远处第二节缆车（小）
  s += `<path d='M268 478 v34' stroke='${ink}' stroke-width='7'/>`
  s += `<rect x='224' y='512' width='88' height='68' rx='9' fill='${ink}'/>`
  s += `<rect x='236' y='526' width='64' height='30' fill='#EAF2F4'/>`
  s += `<path d='M257 526v30 M279 526v30' stroke='${ink}' stroke-width='5'/>`
  // 雪面等高虚线 + 山体阴影排线加密 + 缆绳垂度线
  let snowLines = ''
  for (let i = 0; i < 9; i++) {
    const y = 660 + i * 30
    snowLines += `M${140 + i * 18} ${y} Q470 ${y - 52} ${880 - i * 22} ${y}`
  }
  s += `<path d='${snowLines}' stroke='#FFFFFF' stroke-width='2.5' fill='none' opacity='0.16' stroke-dasharray='10 12'/>`
  s += hatch(520, 620, 340, 280, 26, '#000000', 0.18, 3)
  s += `<path d='M80 420 Q500 640 920 700' stroke='${ink}' stroke-width='2.5' fill='none' opacity='0.3' stroke-dasharray='8 10'/>`
  // 旗帜在主峰顶
  s += `<line x1='470' y1='470' x2='470' y2='404' stroke='${ink}' stroke-width='6'/>`
  s += `<path d='M470 404 l58 15 l-58 17 Z' fill='${accent}'/>`
  // 山脚雪地松影 + 路标小牌
  s += pine(120, 920, 92) + pine(892, 920, 86)
  s += `<rect x='540' y='842' width='12' height='78' fill='${ink}'/>`
  s += `<path d='M552 846 h104 l18 17 l-18 17 h-104 Z' fill='${accent}'/>`
  s += `<text x='566' y='870' font-family='monospace' font-size='21' font-weight='700' fill='#FFFFFF'>2 847 m</text>`
  s += hatch(120, 560, 240, 340, 30, '#000000', 0.12, 3)
  return uri(W, H, s)
}

// ── 12. minimal-split-geometry：半开的门与一只猫 ────────────────
// 左黑右白的墙面正中一扇门半开，光从门里斜落地板，猫坐在门槛上。
export function doorCatArt(ink: string, accent: string): string {
  const W = 1000, H = 1000
  let s = ''
  // 半黑半白墙面 + 地板
  s += `<rect x='0' y='0' width='500' height='1000' fill='${ink}'/>`
  s += `<rect x='500' y='0' width='500' height='1000' fill='#F5F3EE'/>`
  s += vLines(44, 44, 412, 720, 68, '#FFFFFF', 0.06)
  s += vLines(544, 44, 412, 720, 68, ink, 0.05)
  s += `<rect x='0' y='792' width='500' height='208' fill='#262626'/>`
  s += `<rect x='500' y='792' width='500' height='208' fill='#E2DCCB'/>`
  let floor = ''
  for (let i = 0; i < 11; i++) floor += `M${60 + i * 92} 792 L${-40 + i * 112} 1000`
  s += `<path d='${floor}' stroke='${ink}' stroke-width='3' opacity='0.22'/>`
  s += hLines(0, 836, 1000, 150, 48, ink, 0.14, 2.5)
  s += `<rect x='0' y='778' width='500' height='15' fill='#3A3A3A'/>`
  s += `<rect x='500' y='778' width='500' height='15' fill='#C9BFA6'/>`
  // 白墙小画 + 黑墙壁灯
  s += `<rect x='742' y='724' width='168' height='54' fill='none' stroke='${ink}' stroke-width='4' opacity='0.35'/>`
  s += hLines(758, 738, 136, 28, 14, ink, 0.3, 3)
  s += `<path d='M150 250 h64 M182 250 v34' stroke='#F2E8D2' stroke-width='6'/>`
  s += `<path d='M138 284 h88 l-14 52 h-60 Z' fill='#F2E8D2'/>`
  s += `<circle cx='182' cy='344' r='13' fill='#F7CE6B'/>`
  // 门洞：门框、门内暖光、半开门扇（透视斜面）、门板格、合页、把手
  const dx = 392, dy = 190, dw = 216, dh = 602
  s += `<rect x='${dx - 22}' y='${dy - 22}' width='${dw + 44}' height='${dh + 22}' fill='#8A5A3B'/>`
  s += `<rect x='${dx}' y='${dy}' width='${dw}' height='${dh}' fill='#F7DFA8'/>`
  s += `<path d='M${dx} ${dy + dh} L${dx + dw} ${dy + dh} L${dx + dw + 210} 1000 L${dx - 90} 1000 Z' fill='#F7DFA8' opacity='0.5'/>`
  s += `<path d='M${dx + 60} ${dy + dh} L${dx + 150} ${dy + dh} L${dx + 300} 1000 L${dx + 60} 1000 Z' fill='#FBEEDC' opacity='0.55'/>`
  // 门内远景：一道窗光与挂画影
  s += `<rect x='${dx + 128}' y='${dy + 70}' width='62' height='120' fill='#FFFFFF' opacity='0.75'/>`
  s += `<path d='M${dx + 159} ${dy + 70}v120 M${dx + 128} ${dy + 130}h62' stroke='#D9B87A' stroke-width='5'/>`
  // 半开门扇向左斜开
  s += `<path d='M${dx} ${dy} L${dx - 150} ${dy + 56} L${dx - 150} ${dy + dh - 34} L${dx} ${dy + dh} Z' fill='#3E4A4A'/>`
  s += `<path d='M${dx - 22} ${dy + 40} L${dx - 128} ${dy + 84} L${dx - 128} ${dy + 300} L${dx - 22} ${dy + 282} Z' fill='none' stroke='#5C6B6B' stroke-width='7'/>`
  s += `<path d='M${dx - 22} ${dy + 330} L${dx - 128} ${dy + 346} L${dx - 128} ${dy + dh - 70} L${dx - 22} ${dy + dh - 44} Z' fill='none' stroke='#5C6B6B' stroke-width='7'/>`
  s += grain(dx - 140, dy + 120, 110, 0, 0, '#5C6B6B', 0, 1)
  let doorGrain = ''
  for (let i = 0; i < 6; i++) doorGrain += `M${dx - 132 + i * 22} ${dy + 70 + i * 4} L${dx - 132 + i * 22} ${dy + dh - 52 - i * 3}`
  s += `<path d='${doorGrain}' stroke='#5C6B6B' stroke-width='2.5' opacity='0.5'/>`
  s += `<circle cx='${dx - 122}' cy='${dy + 318}' r='14' fill='#C9A15E'/>`
  s += `<rect x='${dx - 122}' y='${dy + 312}' width='46' height='12' rx='6' fill='#C9A15E' transform='rotate(-8 ${dx - 122} ${dy + 318})'/>`
  for (const hy of [dy + 80, dy + 300, dy + dh - 110]) {
    s += `<rect x='${dx - 12}' y='${hy}' width='24' height='40' fill='#C9A15E'/><circle cx='${dx}' cy='${hy + 20}' r='5.5' fill='${ink}'/>`
  }
  // 猫坐在门槛：身、头、耳、尾、红项圈、胡须、爪
  const catX = 512, catY = 792
  s += `<ellipse cx='${catX + 8}' cy='${catY + 8}' rx='104' ry='18' fill='${ink}' opacity='0.2'/>`
  s += `<path d='M${catX - 62} ${catY} C${catX - 74} ${catY - 108} ${catX - 40} ${catY - 168} ${catX} ${catY - 172} C${catX + 44} ${catY - 168} ${catX + 76} ${catY - 104} ${catX + 66} ${catY} Z' fill='${ink}'/>`
  s += `<circle cx='${catX + 2}' cy='${catY - 206}' r='52' fill='${ink}'/>`
  s += `<path d='M${catX - 44} ${catY - 238} L${catX - 52} ${catY - 300} L${catX - 4} ${catY - 254} Z' fill='${ink}'/>`
  s += `<path d='M${catX + 48} ${catY - 238} L${catX + 56} ${catY - 300} L${catX + 8} ${catY - 254} Z' fill='${ink}'/>`
  s += `<path d='M${catX - 40} ${catY - 252} L${catX - 44} ${catY - 284} L${catX - 16} ${catY - 256} Z' fill='#D98A9E'/>`
  s += `<path d='M${catX + 44} ${catY - 252} L${catX + 48} ${catY - 284} L${catX + 20} ${catY - 256} Z' fill='#D98A9E'/>`
  // 眼睛（琥珀）+ 鼻 + 胡须
  s += `<ellipse cx='${catX - 20}' cy='${catY - 212}' rx='9' ry='13' fill='#F2C230'/>`
  s += `<ellipse cx='${catX + 26}' cy='${catY - 212}' rx='9' ry='13' fill='#F2C230'/>`
  s += `<path d='M${catX - 20} ${catY - 224}v24 M${catX + 26} ${catY - 224}v24' stroke='${ink}' stroke-width='4'/>`
  s += `<path d='M${catX - 4} ${catY - 188} h14 l-7 9 Z' fill='#D98A9E'/>`
  let whiskers = ''
  for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
    whiskers += `M${catX + 3 + dir * 16} ${catY - 186 + i * 7} L${catX + 3 + dir * 78} ${catY - 198 + i * 13}`
  }
  s += `<path d='${whiskers}' stroke='#F5F3EE' stroke-width='3' opacity='0.85'/>`
  // 项圈 + 铃 + 前爪线 + 尾巴绕到身前
  s += `<path d='M${catX - 42} ${catY - 162} Q${catX + 2} ${catY - 140} ${catX + 46} ${catY - 162} L${catX + 46} ${catY - 144} Q${catX + 2} ${catY - 122} ${catX - 42} ${catY - 144} Z' fill='#C8402A'/>`
  s += `<circle cx='${catX + 2}' cy='${catY - 128}' r='13' fill='#F2C230'/><path d='M${catX - 8} ${catY - 124}h20' stroke='${ink}' stroke-width='3.5'/>`
  s += `<path d='M${catX - 26} ${catY - 96} v92 M${catX + 30} ${catY - 96} v92' stroke='#3A3A3A' stroke-width='6'/>`
  s += `<path d='M${catX + 62} ${catY - 30} C${catX + 150} ${catY - 44} ${catX + 168} ${catY + 4} ${catX + 96} ${catY + 6} C${catX + 40} ${catY + 8} ${catX - 30} ${catY + 4} ${catX - 74} ${catY - 8}' stroke='${ink}' stroke-width='25' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${catX + 128} ${catY - 34} l14 22 M${catX + 152} ${catY - 16} l10 24' stroke='#3A3A3A' stroke-width='7'/>`
  // 门槛与地垫
  s += `<rect x='${dx - 30}' y='${dy + dh}' width='${dw + 60}' height='16' fill='#8A5A3B'/>`
  s += `<path d='M${dx - 70} 852 L${dx + dw + 90} 852 L${dx + dw + 140} 936 L${dx - 120} 936 Z' fill='${accent}' opacity='0.85'/>`
  s += hatch(dx - 100, 862, dw + 220, 62, 26, '#FFFFFF', 0.22, 3)
  // 墙纸菱格（两色墙各一份）+ 地垫流苏
  let wpL = '', wpR = ''
  for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) {
    const x = 62 + c * 92 + (r % 2) * 46, y = 84 + r * 92
    if (x < 470) wpL += `M${x} ${y - 15} L${x + 15} ${y} L${x} ${y + 15} L${x - 15} ${y} Z`
    const x2 = 562 + c * 92 + (r % 2) * 46
    if (x2 < 970) wpR += `M${x2} ${y - 15} L${x2 + 15} ${y} L${x2} ${y + 15} L${x2 - 15} ${y} Z`
  }
  s += `<path d='${wpL}' stroke='#FFFFFF' stroke-width='2.5' fill='none' opacity='0.09'/>`
  s += `<path d='${wpR}' stroke='${ink}' stroke-width='2.5' fill='none' opacity='0.08'/>`
  let rugFringe = ''
  for (let i = 0; i < 18; i++) rugFringe += `M${dx - 112 + i * 27} 936 l-8 30`
  s += `<path d='${rugFringe}' stroke='${accent}' stroke-width='4' opacity='0.7'/>`
  // 白墙衣帽钩：帽子与围巾；黑墙伞筒与伞
  s += `<rect x='688' y='470' width='220' height='18' fill='#8A5A3B'/>`
  for (const hx of [722, 798, 874]) s += `<circle cx='${hx}' cy='506' r='11' fill='#8A5A3B'/>`
  s += `<ellipse cx='722' cy='540' rx='58' ry='15' fill='${ink}'/><path d='M682 540 a40 34 0 0 1 80 0 Z' fill='${ink}'/><rect x='682' y='526' width='80' height='12' fill='#C8402A'/>`
  s += `<path d='M798 512 C786 580 810 640 796 716 L842 716 C830 640 852 580 842 512 Z' fill='#C8402A'/>`
  let scarfLines = ''
  for (let i = 0; i < 6; i++) scarfLines += `M${800 + i * 2} ${548 + i * 28} L${844 - i} ${548 + i * 28}`
  s += `<path d='${scarfLines}' stroke='#A62B1F' stroke-width='4'/>`
  s += `<path d='M800 716 v34 M816 716 v34 M832 716 v34' stroke='#C8402A' stroke-width='6'/>`
  s += `<path d='M874 512 q34 60 8 128' stroke='#3E4A4A' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M96 792 L104 648 h84 l8 144 Z' fill='#3A3A3A'/>`
  s += `<path d='M128 648 L104 500 M164 648 L186 516' stroke='#F2E8D2' stroke-width='8' stroke-linecap='round'/>`
  s += `<path d='M104 500 q-16 -30 12 -44 M186 516 q22 -22 38 -6' stroke='#F2E8D2' stroke-width='7' fill='none'/>`
  s += hLines(104, 676, 84, 96, 24, '#FFFFFF', 0.18, 3)
  // 猫毛短纹
  let fur = ''
  const furRnd = seeded(239)
  for (let i = 0; i < 26; i++) {
    const x = catX - 52 + furRnd() * 110, y = catY - 150 + furRnd() * 130
    fur += `M${r1(x)} ${r1(y)} q6 10 2 22`
  }
  s += `<path d='${fur}' stroke='#3A3A3A' stroke-width='3.5' fill='none' opacity='0.8'/>`
  // 门内地板线 + 猫食碗与小鱼干
  s += hLines(dx + 8, dy + 420, dw - 16, 160, 32, '#D9B87A', 0.55, 3)
  s += `<path d='M700 848 h104 l-14 40 h-76 Z' fill='#3E4A4A'/>`
  s += `<ellipse cx='752' cy='848' rx='52' ry='11' fill='#5C6B6B'/>`
  for (let i = 0; i < 7; i++) s += `<circle cx='${722 + i * 11}' cy='${844 - (i % 2) * 5}' r='7' fill='#B4552D'/>`
  s += `<path d='M838 884 q30 -18 56 0 q-26 18 -56 0 Z M894 884 l24 -16 v32 Z' fill='#9AA5B1'/>`
  s += `<circle cx='852' cy='880' r='4' fill='${ink}'/>`
  return uri(W, H, s)
}
