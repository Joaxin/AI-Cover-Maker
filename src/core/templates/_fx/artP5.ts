// src/core/templates/_fx/artP5.ts
// 第5组打磨（cyberpunk/travel/business/academic/music/film/nature）新增主体层。
// 弱3全幅重构 + B级空槽/弱图标补主体；颜色取各模板默认 preset，preset 已收敛同色族。
// # 统一编码为 %23；重复细节（人群/窗格/叶脉/沟槽）程序化生成，构图逐张不同。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff } }
const r1 = (n: number) => Math.round(n * 10) / 10
const pick = <T,>(rnd: () => number, arr: T[]) => arr[Math.floor(rnd() * arr.length) % arr.length]

/** 人群剪影带：头+肩+举手，疏密/高低随机 */
function crowd(yBase: number, w: number, color: string, seed: number, n = 46, hMin = 54, hMax = 118): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const x = (w / n) * i + rnd() * 22, hh = hMin + rnd() * (hMax - hMin), r = 13 + rnd() * 9
    s += `<circle cx='${r1(x)}' cy='${r1(yBase - hh)}' r='${r1(r)}' fill='${color}'/>`
    s += `<path d='M${r1(x - r * 1.7)} ${yBase} Q${r1(x)} ${r1(yBase - hh + r * 0.4)} ${r1(x + r * 1.7)} ${yBase} Z' fill='${color}'/>`
    if (rnd() > 0.45) { const dir = rnd() > 0.5 ? 1 : -1; s += `<path d='M${r1(x + dir * r)} ${r1(yBase - hh + 18)} Q${r1(x + dir * (r + 26))} ${r1(yBase - hh - 34)} ${r1(x + dir * (r + 12))} ${r1(yBase - hh - 66 - rnd() * 30)}' stroke='${color}' stroke-width='${r1(9 + rnd() * 5)}' fill='none' stroke-linecap='round'/>` }
    if (rnd() > 0.72) s += `<rect x='${r1(x + 16)}' y='${r1(yBase - hh - 96)}' width='13' height='22' rx='3' fill='#FFE9B8' opacity='${r1(0.55 + rnd() * 0.45)}' transform='rotate(${r1(rnd() * 24 - 12)} ${r1(x + 22)} ${r1(yBase - hh - 85)})'/>`
  }
  return s
}
/** 窗格阵列：亮/暗/半亮三态 */
function windows(x0: number, y0: number, cols: number, rows: number, cw: number, ch: number, gap: number, colors: string[], seed: number): string {
  const rnd = seeded(seed); let s = ''
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = rnd(); if (v < 0.34) continue
    s += `<rect x='${r1(x0 + c * (cw + gap))}' y='${r1(y0 + r * (ch + gap))}' width='${cw}' height='${ch}' fill='${pick(rnd, colors)}' opacity='${r1(0.35 + rnd() * 0.65)}'/>`
  }
  return s
}
/** 星点/尘点 */
function stars(w: number, h: number, color: string, seed: number, n = 90, yMax = 1): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(rnd() * w)}' cy='${r1(rnd() * h * yMax)}' r='${r1(1 + rnd() * 2.4)}' fill='${color}' opacity='${r1(0.25 + rnd() * 0.75)}'/>`
  return s
}

/** 纸纹/尘点纹理层 */
function fiber(w: number, h: number, color: string, seed: number, n = 160): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h; s += `<path d='M${r1(x)} ${r1(y)} q${r1(rnd() * 26 - 13)} ${r1(rnd() * 10 - 5)} ${r1(rnd() * 44 - 22)} ${r1(rnd() * 14 - 7)}' stroke='${color}' stroke-width='${r1(1 + rnd() * 1.8)}' fill='none' opacity='${r1(0.14 + rnd() * 0.4)}'/>` }
  return s
}
/** 彩屑/落花点 */
function confetti(w: number, h: number, colors: string[], seed: number, n = 90): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h; s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(7 + rnd() * 13)}' height='${r1(3 + rnd() * 6)}' rx='2' fill='${pick(rnd, colors)}' opacity='${r1(0.4 + rnd() * 0.6)}' transform='rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(y)})'/>` }
  return s
}
/** 松树剪影（分层锯齿） */
function pine(x: number, ground: number, h: number, color: string): string {
  const w = h * 0.4; let d = `M${r1(x)} ${r1(ground - h)}`
  for (let i = 0; i < 6; i++) { const ty = ground - h + (h * 0.84 * (i + 1)) / 6, tw = (w / 2) * (0.22 + (0.78 * (i + 1)) / 6); d += ` L${r1(x + tw)} ${r1(ty)} L${r1(x + tw * 0.4)} ${r1(ty - h * 0.04)}` }
  d += ` L${r1(x + h * 0.03)} ${ground} L${r1(x - h * 0.03)} ${ground}`
  for (let i = 5; i >= 0; i--) { const ty = ground - h + (h * 0.84 * (i + 1)) / 6, tw = (w / 2) * (0.22 + (0.78 * (i + 1)) / 6); d += ` L${r1(x - tw * 0.4)} ${r1(ty - h * 0.04)} L${r1(x - tw)} ${r1(ty)}` }
  return `<path d='${d} Z' fill='${color}'/>`
}
/** 黑胶盘：沟槽环+反光扇+标贴 */
function vinyl(cx: number, cy: number, r: number, label: string, seed = 7): string {
  const rnd = seeded(seed); let s = `<circle cx='${cx}' cy='${cy}' r='${r}' fill='#101014'/><circle cx='${cx}' cy='${cy}' r='${r}' fill='none' stroke='rgba(255,255,255,0.18)' stroke-width='3'/>`
  for (let i = 0; i < 64; i++) { const rr = r * (0.38 + (0.58 * i) / 64); s += `<circle cx='${cx}' cy='${cy}' r='${r1(rr)}' fill='none' stroke='rgba(255,255,255,${r1(0.05 + rnd() * 0.1)})' stroke-width='${r1(1 + rnd() * 2.2)}'/>` }
  s += `<path d='M${cx} ${cy} L${r1(cx + r * 0.92)} ${r1(cy - r * 0.39)} A${r} ${r} 0 0 1 ${r1(cx + r * 0.99)} ${r1(cy + r * 0.12)} Z' fill='rgba(255,255,255,0.07)'/>`
  s += `<path d='M${cx} ${cy} L${r1(cx - r * 0.95)} ${r1(cy + r * 0.31)} A${r} ${r} 0 0 1 ${r1(cx - r * 0.99)} ${r1(cy - r * 0.1)} Z' fill='rgba(255,255,255,0.05)'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='${r1(r * 0.34)}' fill='${label}'/><circle cx='${cx}' cy='${cy}' r='${r1(r * 0.34)}' fill='none' stroke='rgba(0,0,0,0.35)' stroke-width='2'/>`
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += `<line x1='${r1(cx + Math.cos(a) * r * 0.27)}' y1='${r1(cy + Math.sin(a) * r * 0.27)}' x2='${r1(cx + Math.cos(a) * r * 0.31)}' y2='${r1(cy + Math.sin(a) * r * 0.31)}' stroke='rgba(0,0,0,0.4)' stroke-width='2.4'/>` }
  s += `<circle cx='${cx}' cy='${cy}' r='${r1(r * 0.045)}' fill='#E8E2D4'/><circle cx='${cx}' cy='${cy}' r='${r1(r * 0.02)}' fill='#101014'/>`
  return s
}
/** 勾选列：手绘感对勾（SVG 路径，非符号字形） */
export function checkColumnArt(rows: number, rowH: number, color: string, done: boolean[]): string {
  let s = ''
  for (let i = 0; i < rows; i++) {
    const y = i * rowH
    s += `<rect x='4' y='${y + 6}' width='34' height='34' rx='8' fill='none' stroke='${color}' stroke-width='3' opacity='0.65'/>`
    if (done[i]) s += `<path d='M12 ${y + 24} L20 ${y + 32} L34 ${y + 12}' stroke='${color}' stroke-width='5' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  }
  return uri(44, rows * rowH, s)
}

// ── 弱3-1 音乐节：标题区收窄，舞台占画面中段，阵容落底部暗场 ──
export function festivalStageArt(): string {
  const W = 1080, H = 1350; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#1C1226'/>`
  s += `<rect width='${W}' height='430' fill='#241436'/>` + stars(W, 430, '#F6EFF7', 31, 70)
  // 远山与海平线（滨海公园）
  s += `<path d='M0 430 L180 372 L360 414 L560 356 L760 410 L920 368 L1080 416 L1080 470 L0 470 Z' fill='#2E1B47'/>`
  s += `<rect y='452' width='${W}' height='26' fill='#3B2560' opacity='0.8'/>`
  // 主舞台：桁架塔 + LED 落日屏 + 顶棚
  const sx = 150, sy = 478, sw = 780, sh = 430
  s += `<rect x='${sx - 66}' y='${sy - 30}' width='44' height='${sh + 90}' fill='#120A1E'/><rect x='${sx + sw + 22}' y='${sy - 30}' width='44' height='${sh + 90}' fill='#120A1E'/>`
  for (let i = 0; i < 9; i++) { const y = sy - 20 + i * 62; s += `<path d='M${sx - 66} ${y} L${sx - 22} ${y + 44} M${sx - 22} ${y} L${sx - 66} ${y + 44} M${sx + sw + 22} ${y} L${sx + sw + 66} ${y + 44} M${sx + sw + 66} ${y} L${sx + sw + 22} ${y + 44}' stroke='#4A3570' stroke-width='5'/>` }
  s += `<path d='M${sx - 96} ${sy - 34} L${sx + sw / 2} ${sy - 108} L${sx + sw + 96} ${sy - 34} L${sx + sw + 60} ${sy - 6} L${sx - 60} ${sy - 6} Z' fill='#170D28'/>`
  s += `<rect x='${sx}' y='${sy}' width='${sw}' height='${sh}' fill='#FF8A3D'/>`
  s += `<rect x='${sx}' y='${sy}' width='${sw}' height='${sh * 0.42}' fill='#FF6B9A'/>`
  s += `<circle cx='${sx + sw / 2}' cy='${sy + sh * 0.58}' r='150' fill='#FDE68A'/>`
  for (let i = 0; i < 5; i++) s += `<rect x='${sx}' y='${sy + sh * 0.58 + 26 + i * 34}' width='${sw}' height='${7 + i * 3}' fill='#FF8A3D' opacity='0.85'/>`
  s += `<path d='M${sx} ${sy + sh} L${sx + 190} ${sy + sh * 0.66} L${sx + 380} ${sy + sh * 0.86} L${sx + 560} ${sy + sh * 0.62} L${sx + sw} ${sy + sh * 0.9} L${sx + sw} ${sy + sh} Z' fill='#2A1745'/>`
  // LED 像素点阵（屏面质感，稀疏）
  const rnd = seeded(97)
  for (let i = 0; i < 220; i++) s += `<circle cx='${r1(sx + rnd() * sw)}' cy='${r1(sy + rnd() * sh)}' r='2.6' fill='rgba(20,8,32,0.20)'/>`
  // 灯光束（实色低透，非辉光）
  const beams: [number, string][] = [[sx + 60, '#FFD166'], [sx + 260, '#F6EFF7'], [sx + sw - 260, '#F6EFF7'], [sx + sw - 60, '#FFD166']]
  for (const [bx, c] of beams) s += `<path d='M${bx} ${sy - 18} L${bx - 190} ${sy + sh + 130} L${bx + 190} ${sy + sh + 130} Z' fill='${c}' opacity='0.13'/>`
  for (const [bx] of beams) s += `<rect x='${bx - 17}' y='${sy - 42}' width='34' height='30' rx='6' fill='#0B0614'/><circle cx='${bx}' cy='${sy - 14}' r='9' fill='#FFE9B8'/>`
  // 台上乐队剪影：主唱/吉他/鼓/贝斯
  const gy = sy + sh - 8, ink = '#14091F'
  s += `<rect x='${sx - 40}' y='${gy}' width='${sw + 80}' height='34' fill='#0B0614'/>`
  const person = (x: number, h: number, pose: string) => {
    let p = `<circle cx='${x}' cy='${gy - h}' r='${h * 0.11}' fill='${ink}'/><path d='M${x - h * 0.13} ${gy} L${x - h * 0.09} ${gy - h * 0.78} Q${x} ${gy - h * 0.9} ${x + h * 0.09} ${gy - h * 0.78} L${x + h * 0.15} ${gy} L${x + h * 0.04} ${gy} L${x} ${gy - h * 0.42} L${x - h * 0.05} ${gy} Z' fill='${ink}'/>`
    if (pose === 'sing') p += `<path d='M${x + 8} ${gy - h * 0.72} L${x + h * 0.34} ${gy - h * 0.96}' stroke='${ink}' stroke-width='${h * 0.07}' stroke-linecap='round'/><line x1='${x + h * 0.3}' y1='${gy}' x2='${x + h * 0.3}' y2='${gy - h * 0.92}' stroke='${ink}' stroke-width='5'/><circle cx='${x + h * 0.3}' cy='${gy - h * 0.96}' r='10' fill='${ink}'/>`
    if (pose === 'guitar') p += `<ellipse cx='${x + h * 0.22}' cy='${gy - h * 0.44}' rx='${h * 0.24}' ry='${h * 0.17}' fill='${ink}' transform='rotate(-24 ${x + h * 0.22} ${gy - h * 0.44})'/><path d='M${x + h * 0.36} ${gy - h * 0.56} L${x + h * 0.72} ${gy - h * 0.86}' stroke='${ink}' stroke-width='${h * 0.06}' stroke-linecap='round'/>`
    if (pose === 'bass') p += `<ellipse cx='${x - h * 0.2}' cy='${gy - h * 0.4}' rx='${h * 0.2}' ry='${h * 0.15}' fill='${ink}' transform='rotate(20 ${x - h * 0.2} ${gy - h * 0.4})'/><path d='M${x - h * 0.3} ${gy - h * 0.52} L${x - h * 0.66} ${gy - h * 0.9}' stroke='${ink}' stroke-width='${h * 0.055}' stroke-linecap='round'/>`
    return p
  }
  s += person(sx + 190, 196, 'guitar') + person(sx + sw / 2, 224, 'sing') + person(sx + sw - 190, 196, 'bass')
  // 鼓组（主唱后侧）
  s += `<circle cx='${sx + sw / 2 + 128}' cy='${gy - 74}' r='52' fill='${ink}'/><circle cx='${sx + sw / 2 + 128}' cy='${gy - 74}' r='38' fill='#3B2560'/><ellipse cx='${sx + sw / 2 + 52}' cy='${gy - 138}' rx='46' ry='11' fill='${ink}'/><ellipse cx='${sx + sw / 2 + 206}' cy='${gy - 128}' rx='40' ry='10' fill='${ink}'/>`
  // 音箱墙
  for (const ax of [sx - 58, sx + sw + 14]) for (let i = 0; i < 4; i++) s += `<rect x='${ax}' y='${gy - 44 - i * 58}' width='46' height='52' rx='5' fill='#0B0614'/><circle cx='${ax + 23}' cy='${gy - 18 - i * 58}' r='15' fill='none' stroke='#4A3570' stroke-width='4'/>`
  // 人群 + 底部暗场（阵容字落此，不再盖舞台）
  s += `<rect y='${gy + 26}' width='${W}' height='${H - gy - 26}' fill='#120A1E'/>`
  s += crowd(1128, W, '#08040F', 53, 52, 60, 128)
  s += `<rect y='1128' width='${W}' height='${H - 1128}' fill='#0D0716'/>`
  return uri(W, H, s)
}

// ── 弱3-2 播客：录音桌全景，麦克风为右主体，标题左上 ──
export function podStudioArt(): string {
  const W = 1080, H = 1080; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#1A1420'/>`
  // 墙面吸音板（错缝木条）
  const rnd = seeded(41)
  for (let x = 0; x < W; x += 54) s += `<rect x='${x}' y='0' width='46' height='760' fill='${pick(rnd, ['#241A2E', '#201726', '#2A1E33'])}'/>`
  for (let i = 0; i < 130; i++) s += `<line x1='${r1(rnd() * W)}' y1='${r1(rnd() * 740)}' x2='${r1(rnd() * W)}' y2='${r1(rnd() * 740)}' stroke='rgba(246,239,227,0.05)' stroke-width='2'/>`
  // 夜窗（右上）+ 城市灯
  s += `<rect x='742' y='64' width='276' height='330' rx='10' fill='#101826'/><rect x='742' y='64' width='276' height='330' rx='10' fill='none' stroke='#3A2C44' stroke-width='10'/>`
  s += `<line x1='880' y1='64' x2='880' y2='394' stroke='#3A2C44' stroke-width='8'/><circle cx='950' cy='128' r='26' fill='#F6EFE3'/><circle cx='938' cy='120' r='22' fill='#101826'/>`
  s += windows(758, 238, 9, 5, 15, 19, 12, ['#E8B04B', '#F6EFE3', '#D96C4F'], 61)
  s += `<path d='M742 394 L820 300 L900 356 L966 292 L1018 340 L1018 394 Z' fill='#0B1220'/>`
  // 桌面
  s += `<path d='M0 760 L1080 716 L1080 1080 L0 1080 Z' fill='#2E2138'/><path d='M0 760 L1080 716 L1080 748 L0 794 Z' fill='#3A2C44'/>`
  for (let i = 0; i < 26; i++) s += `<path d='M${r1(rnd() * W)} ${r1(800 + rnd() * 260)} q${r1(60 + rnd() * 140)} ${r1(rnd() * 14 - 7)} ${r1(160 + rnd() * 220)} 0' stroke='rgba(0,0,0,0.22)' stroke-width='3' fill='none'/>`
  // 显示器：波形剪辑界面（左下，标题下方）
  s += `<rect x='84' y='486' width='430' height='272' rx='14' fill='#0E0B14'/><rect x='84' y='486' width='430' height='272' rx='14' fill='none' stroke='#4A3A56' stroke-width='6'/>`
  s += `<rect x='104' y='508' width='390' height='150' fill='#171126'/>`
  for (let i = 0; i < 44; i++) { const bh = 18 + Math.abs(Math.sin(i * 0.7)) * 104 * (0.4 + rnd() * 0.6); s += `<rect x='${112 + i * 8.6}' y='${r1(583 - bh / 2)}' width='5' height='${r1(bh)}' rx='2.5' fill='${i % 9 === 4 ? '#D96C4F' : '#E8B04B'}' opacity='0.92'/>` }
  s += `<line x1='286' y1='508' x2='286' y2='658' stroke='#F6EFE3' stroke-width='3'/><path d='M286 508 l-9 -14 h18 Z' fill='#F6EFE3'/>`
  for (let r = 0; r < 3; r++) { s += `<rect x='104' y='${676 + r * 26}' width='${390 - r * 70}' height='15' rx='7' fill='${['#3A2C44', '#33263F', '#2A1E33'][r]}'/>`; for (let i = 0; i < 16 - r * 3; i++) s += `<rect x='${112 + i * 23}' y='${680 + r * 26}' width='13' height='7' rx='3' fill='rgba(246,239,227,0.35)'/>` }
  s += `<path d='M268 758 L330 758 L352 806 L246 806 Z' fill='#241A2E'/><rect x='206' y='806' width='186' height='14' rx='7' fill='#171126'/>`
  // 键盘 + 笔记本 + 马克杯
  s += `<g transform='rotate(-3 300 880)'><rect x='120' y='848' width='360' height='104' rx='12' fill='#171126'/>`
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) s += `<rect x='${136 + c * 26}' y='${862 + r * 22}' width='20' height='15' rx='3' fill='${rnd() > 0.86 ? '#E8B04B' : '#33263F'}'/>`
  s += `</g><g transform='rotate(6 620 900)'><rect x='540' y='838' width='170' height='128' rx='6' fill='#F6EFE3'/>`
  for (let i = 0; i < 6; i++) s += `<line x1='560' y1='${866 + i * 17}' x2='${560 + 92 + rnd() * 40}' y2='${866 + i * 17}' stroke='#8A7A72' stroke-width='3'/>`
  s += `<path d='M560 852 q60 -12 128 2' stroke='#D96C4F' stroke-width='4' fill='none'/></g>`
  s += `<path d='M768 856 h86 l-10 96 h-66 Z' fill='#D96C4F'/><path d='M854 878 q44 8 34 42 q-8 28 -42 24' fill='none' stroke='#D96C4F' stroke-width='11'/><ellipse cx='811' cy='856' rx='43' ry='9' fill='#3A2118'/>`
  s += `<path d='M792 826 q-12 -26 4 -44 M824 826 q-12 -26 4 -44' stroke='rgba(246,239,227,0.55)' stroke-width='5' fill='none' stroke-linecap='round'/>`
  // 主麦克风：悬臂 + 防喷罩 + 电容麦（右主体）
  s += `<path d='M1024 760 L1024 470 L856 356' stroke='#0E0B14' stroke-width='22' fill='none' stroke-linecap='round'/><circle cx='1024' cy='470' r='24' fill='#241A2E'/><circle cx='1024' cy='470' r='10' fill='#E8B04B'/>`
  s += `<path d='M856 356 L782 430' stroke='#0E0B14' stroke-width='16' stroke-linecap='round'/>`
  s += `<g transform='rotate(18 740 560)'><rect x='688' y='446' width='104' height='252' rx='52' fill='#2E2438'/><rect x='688' y='446' width='104' height='252' rx='52' fill='none' stroke='#57456B' stroke-width='5'/>`
  for (let i = 0; i < 11; i++) s += `<line x1='696' y1='${478 + i * 19}' x2='784' y2='${478 + i * 19}' stroke='rgba(246,239,227,0.28)' stroke-width='3'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='${708 + i * 17}' y1='452' x2='${708 + i * 17}' y2='692' stroke='rgba(0,0,0,0.3)' stroke-width='3'/>`
  s += `<rect x='688' y='636' width='104' height='26' fill='#E8B04B'/><circle cx='740' cy='649' r='7' fill='#1A1420'/></g>`
  s += `<circle cx='612' cy='522' r='104' fill='rgba(14,11,20,0.42)'/><circle cx='612' cy='522' r='104' fill='none' stroke='#0E0B14' stroke-width='10'/>`
  for (let i = 0; i < 15; i++) { const yy = 438 + i * 12, dx = Math.sqrt(Math.max(0, 104 * 104 - (yy - 522) * (yy - 522))); s += `<line x1='${r1(612 - dx)}' y1='${yy}' x2='${r1(612 + dx)}' y2='${yy}' stroke='rgba(246,239,227,0.16)' stroke-width='2'/>` }
  s += `<path d='M690 580 L742 612' stroke='#0E0B14' stroke-width='12' stroke-linecap='round'/>`
  // 耳机挂架（左中）
  s += `<path d='M96 452 q10 -96 84 -96 q74 0 84 96' fill='none' stroke='#0E0B14' stroke-width='20'/><rect x='72' y='438' width='52' height='96' rx='24' fill='#241A2E'/><rect x='236' y='438' width='52' height='96' rx='24' fill='#241A2E'/><rect x='84' y='456' width='28' height='60' rx='14' fill='#D96C4F'/><rect x='248' y='456' width='28' height='60' rx='14' fill='#D96C4F'/>`
  // 台灯光锥（实色低透）
  s += `<path d='M120 120 L330 120 L560 760 L40 760 Z' fill='#E8B04B' opacity='0.06'/>`
  return uri(W, H, s)
}

// ── 弱3-3 烫金星盘：器物特写 + 金箔纸面 + 工具，标题落下段 ──
export function foilAstrolabeArt(): string {
  const W = 1080, H = 1350; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#0E1116'/>`
  const rnd = seeded(23)
  for (let i = 0; i < 240; i++) s += `<circle cx='${r1(rnd() * W)}' cy='${r1(rnd() * H)}' r='${r1(0.8 + rnd() * 1.8)}' fill='#C9A24B' opacity='${r1(0.05 + rnd() * 0.2)}'/>`
  // 桌面斜光
  s += `<path d='M0 980 L1080 860 L1080 1350 L0 1350 Z' fill='#12161C'/><path d='M0 980 L1080 860 L1080 892 L0 1014 Z' fill='#1A2029'/>`
  // 金箔纸片（左下/右下，带折痕）
  const foilSheet = (x: number, y: number, w: number, h: number, rot: number) => {
    let g = `<g transform='rotate(${rot} ${x + w / 2} ${y + h / 2})'><rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#8A6A24'/><rect x='${x + 8}' y='${y + 8}' width='${w - 16}' height='${h - 16}' fill='#C9A24B'/>`
    for (let i = 0; i < 14; i++) g += `<path d='M${r1(x + rnd() * w)} ${y + 8} L${r1(x + rnd() * w)} ${y + h - 8}' stroke='rgba(255,240,200,${r1(0.12 + rnd() * 0.3)})' stroke-width='${r1(2 + rnd() * 7)}'/>`
    for (let i = 0; i < 26; i++) g += `<circle cx='${r1(x + 12 + rnd() * (w - 24))}' cy='${r1(y + 12 + rnd() * (h - 24))}' r='${r1(1 + rnd() * 3)}' fill='rgba(60,44,10,0.35)'/>`
    return g + '</g>'
  }
  s += foilSheet(64, 1010, 300, 210, -7) + foilSheet(736, 990, 280, 196, 6)
  // 星盘主体：悬环 + 双圈刻度 + 星座 + 指针 + 立柱底座
  const cx = 540, cy = 470, R = 300
  s += `<ellipse cx='${cx}' cy='986' rx='330' ry='42' fill='rgba(0,0,0,0.5)'/>`
  s += `<path d='M${cx - 150} 962 L${cx - 62} 806 L${cx + 62} 806 L${cx + 150} 962 Z' fill='#171D26'/><rect x='${cx - 196}' y='952' width='392' height='34' rx='8' fill='#1E2632'/><rect x='${cx - 196}' y='952' width='392' height='8' fill='#C9A24B' opacity='0.75'/>`
  for (let i = 0; i < 9; i++) s += `<line x1='${cx - 150 + i * 37}' y1='986' x2='${cx - 150 + i * 37}' y2='962' stroke='rgba(201,162,75,0.4)' stroke-width='3'/>`
  s += `<path d='M${cx - 26} 812 L${cx} ${cy + R - 30} L${cx + 26} 812 Z' fill='#232D3B'/>`
  s += `<circle cx='${cx}' cy='${cy - R - 58}' r='52' fill='none' stroke='#C9A24B' stroke-width='13'/><circle cx='${cx}' cy='${cy - R - 58}' r='52' fill='none' stroke='#E8CE8A' stroke-width='4' opacity='0.7'/>`
  s += `<rect x='${cx - 16}' y='${cy - R - 22}' width='32' height='44' fill='#C9A24B'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='${R}' fill='#11161F'/><circle cx='${cx}' cy='${cy}' r='${R}' fill='none' stroke='#C9A24B' stroke-width='16'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='${R - 34}' fill='none' stroke='#8A6A24' stroke-width='3'/>`
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, long = i % 6 === 0, r1v = R - 40, r2v = R - (long ? 84 : 62); s += `<line x1='${r1(cx + Math.cos(a) * r1v)}' y1='${r1(cy + Math.sin(a) * r1v)}' x2='${r1(cx + Math.cos(a) * r2v)}' y2='${r1(cy + Math.sin(a) * r2v)}' stroke='${long ? '#E8CE8A' : '#8A6A24'}' stroke-width='${long ? 5 : 2.6}'/>` }
  for (const rr of [196, 148, 96]) s += `<circle cx='${cx}' cy='${cy}' r='${rr}' fill='none' stroke='rgba(201,162,75,0.5)' stroke-width='2.4' stroke-dasharray='${rr === 148 ? '7 9' : 'none'}'/>`
  // 星座点线（两组）
  const constel = (pts: [number, number][], seed: number) => {
    let g = `<polyline points='${pts.map(p => p.join(',')).join(' ')}' fill='none' stroke='rgba(232,206,138,0.65)' stroke-width='2.6'/>`
    const r2 = seeded(seed)
    for (const [x, y] of pts) { const rr = 5 + r2() * 6; g += `<circle cx='${x}' cy='${y}' r='${r1(rr)}' fill='#F3ECDD'/><path d='M${x - rr * 2.2} ${y} H${x + rr * 2.2} M${x} ${y - rr * 2.2} V${y + rr * 2.2}' stroke='rgba(232,206,138,0.7)' stroke-width='2'/>` }
    return g
  }
  s += constel([[cx - 188, cy - 96], [cx - 118, cy - 152], [cx - 40, cy - 118], [cx + 22, cy - 176], [cx + 96, cy - 138]], 5)
  s += constel([[cx - 150, cy + 128], [cx - 66, cy + 82], [cx + 30, cy + 142], [cx + 122, cy + 96], [cx + 176, cy + 158]], 9)
  for (let i = 0; i < 90; i++) { const a = rnd() * Math.PI * 2, rr = 60 + rnd() * 150; s += `<circle cx='${r1(cx + Math.cos(a) * rr)}' cy='${r1(cy + Math.sin(a) * rr)}' r='${r1(1.4 + rnd() * 2.6)}' fill='#E8CE8A' opacity='${r1(0.35 + rnd() * 0.65)}'/>` }
  // 指针与中心轴
  s += `<path d='M${cx} ${cy} L${cx + 168} ${cy - 196} L${cx + 138} ${cy - 150} L${cx + 34} ${cy + 22} Z' fill='#E8CE8A'/><path d='M${cx} ${cy} L${cx - 142} ${cy + 168} L${cx - 112} ${cy + 122} L${cx - 28} ${cy - 18} Z' fill='#C9A24B'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='30' fill='#C9A24B'/><circle cx='${cx}' cy='${cy}' r='17' fill='#0E1116'/><circle cx='${cx}' cy='${cy}' r='7' fill='#E8CE8A'/>`
  // 刻刀与毛刷（桌面工具）
  s += `<g transform='rotate(-24 210 950)'><rect x='96' y='938' width='190' height='24' rx='12' fill='#3A2A1A'/><path d='M286 938 L356 950 L286 962 Z' fill='#C8CDD4'/></g>`
  s += `<g transform='rotate(18 880 940)'><rect x='800' y='928' width='150' height='20' rx='10' fill='#5A4030'/><path d='M950 922 L1010 938 L950 954 Z' fill='#E8CE8A'/></g>`
  return uri(W, H, s)
}

// ── cyberpunk B级补主体 ──
/** 义体臂线框：上臂/肘关节/前臂甲片/手指/刃，替代圆+矩形 */
export function cyborgArmArt(): string {
  const W = 520, H = 520; let s = ''
  const ink = '#E2E8F0', acc = '#22D3EE', warn = '#FB923C'
  s += `<circle cx='260' cy='260' r='238' fill='none' stroke='${acc}' stroke-width='2' opacity='0.35' stroke-dasharray='10 12'/>`
  for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, l = i % 9 === 0 ? 26 : 13; s += `<line x1='${r1(260 + Math.cos(a) * 222)}' y1='${r1(260 + Math.sin(a) * 222)}' x2='${r1(260 + Math.cos(a) * (222 - l))}' y2='${r1(260 + Math.sin(a) * (222 - l))}' stroke='${acc}' stroke-width='2.4' opacity='0.6'/>` }
  // 肩/上臂
  s += `<path d='M118 96 Q196 62 238 128 L268 246 L196 272 L142 196 Q112 140 118 96 Z' fill='rgba(34,211,238,0.10)' stroke='${ink}' stroke-width='4'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${132 + i * 8} ${128 + i * 30} Q196 ${104 + i * 30} ${238 - i * 2} ${152 + i * 28}' fill='none' stroke='${acc}' stroke-width='2.4' opacity='0.55'/>`
  s += `<circle cx='196' cy='132' r='34' fill='none' stroke='${ink}' stroke-width='4'/><circle cx='196' cy='132' r='15' fill='${acc}'/>`
  // 肘关节
  s += `<circle cx='238' cy='268' r='46' fill='#0C1116' stroke='${ink}' stroke-width='5'/><circle cx='238' cy='268' r='27' fill='none' stroke='${acc}' stroke-width='3'/>`
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += `<circle cx='${r1(238 + Math.cos(a) * 36)}' cy='${r1(268 + Math.sin(a) * 36)}' r='5' fill='${warn}'/>` }
  // 前臂甲片
  s += `<path d='M262 240 L420 330 L392 392 L226 308 Z' fill='rgba(34,211,238,0.13)' stroke='${ink}' stroke-width='4'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${262 + i * 27} ${252 + i * 15} L${240 + i * 27} ${308 + i * 15}' stroke='${acc}' stroke-width='2.6' opacity='0.6'/>`
  s += `<path d='M282 286 L398 352' stroke='${warn}' stroke-width='5'/><circle cx='340' cy='319' r='9' fill='${warn}'/>`
  // 手掌与手指
  s += `<path d='M420 330 L470 362 L446 414 L392 392 Z' fill='rgba(226,232,240,0.14)' stroke='${ink}' stroke-width='4'/>`
  const fingers: [number, number, number][] = [[462, 372, 52], [452, 392, 60], [438, 408, 52], [420, 418, 40]]
  for (const [x, y, l] of fingers) { s += `<path d='M${x} ${y} q26 10 ${l * 0.62} 34' fill='none' stroke='${ink}' stroke-width='13' stroke-linecap='round'/><circle cx='${x + 16}' cy='${y + 12}' r='6' fill='${acc}'/>` }
  // 单分子刃（自腕部弹出）
  s += `<path d='M398 318 L506 238 L488 322 L420 362 Z' fill='rgba(251,146,60,0.85)'/><path d='M398 318 L506 238' stroke='#FFF3E0' stroke-width='4'/>`
  // 引线点
  for (const [x, y] of [[196, 132], [238, 268], [340, 319], [470, 300]] as [number, number][]) s += `<circle cx='${x}' cy='${y}' r='7' fill='#0C1116' stroke='${warn}' stroke-width='3.4'/>`
  const rnd = seeded(13)
  for (let i = 0; i < 60; i++) s += `<circle cx='${r1(rnd() * W)}' cy='${r1(rnd() * H)}' r='1.8' fill='${acc}' opacity='${r1(0.15 + rnd() * 0.4)}'/>`
  return uri(W, H, s)
}
/** 夜城窗格+招牌+湿街反光（透明叠加，补 hy-night-neon 楼体细节） */
export function nightWindowsArt(): string {
  const W = 1080, H = 1920; let s = ''
  const blocks: [number, number, number, number][] = [[90, 980, 150, 520], [270, 820, 130, 680], [430, 1080, 180, 320], [640, 900, 140, 500], [800, 760, 160, 640], [930, 1040, 110, 360]]
  blocks.forEach(([x, y, w, h], bi) => {
    s += windows(x + 14, y + 22, Math.max(2, Math.floor((w - 28) / 30)), Math.floor((h - 60) / 44), 16, 24, 14, ['#FFE9B8', '#38E8FF', '#FF4D9D', '#F2F0FF'], 100 + bi * 17)
    s += `<rect x='${x}' y='${y}' width='${w}' height='8' fill='#38E8FF' opacity='0.5'/>`
    // 屋顶天线/水箱
    s += `<line x1='${x + w / 2}' y1='${y}' x2='${x + w / 2}' y2='${y - 54}' stroke='#2A3560' stroke-width='5'/><circle cx='${x + w / 2}' cy='${y - 60}' r='6' fill='#FF4D9D'/>`
  })
  // 竖招牌灯管（实色描边，非辉光）
  const sign = (x: number, y: number, w: number, h: number, c: string, n: number) => {
    let g = `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='8' fill='#0A0E1F' stroke='${c}' stroke-width='4'/>`
    for (let i = 0; i < n; i++) g += `<rect x='${x + 10}' y='${y + 16 + i * ((h - 32) / n)}' width='${w - 20}' height='${(h - 32) / n - 12}' rx='4' fill='${c}' opacity='${0.55 + (i % 3) * 0.18}'/>`
    return g
  }
  s += sign(292, 884, 52, 220, '#FF4D9D', 4) + sign(838, 800, 48, 264, '#38E8FF', 5) + sign(128, 1060, 44, 176, '#FFD24D', 3)
  // 电线与路灯
  for (let i = 0; i < 5; i++) s += `<path d='M-20 ${700 + i * 46} Q540 ${800 + i * 40} 1100 ${680 + i * 52}' fill='none' stroke='rgba(10,14,31,0.85)' stroke-width='4'/>`
  for (const x of [180, 540, 900]) s += `<line x1='${x}' y1='1500' x2='${x}' y2='1310' stroke='#0A0E1F' stroke-width='9'/><circle cx='${x}' cy='1298' r='15' fill='#FFE9B8'/><path d='M${x - 70} 1500 L${x} 1314 L${x + 70} 1500 Z' fill='#FFE9B8' opacity='0.07'/>`
  // 湿街反光条
  const rnd = seeded(71)
  for (let i = 0; i < 120; i++) { const x = rnd() * W; s += `<rect x='${r1(x)}' y='${r1(1510 + rnd() * 360)}' width='${r1(24 + rnd() * 90)}' height='${r1(3 + rnd() * 5)}' fill='${pick(rnd, ['#FF4D9D', '#38E8FF', '#FFE9B8'])}' opacity='${r1(0.1 + rnd() * 0.35)}'/>` }
  return uri(W, H, s)
}
/** 合成波棕榈剪影（前景层） */
export function vaporPalmArt(): string {
  const W = 1000, H = 1000; let s = ''
  const palm = (x: number, y: number, h: number, flip: number, c: string) => {
    let g = `<path d='M${x} ${y} Q${x + flip * h * 0.16} ${y - h * 0.55} ${x + flip * h * 0.3} ${y - h}' stroke='${c}' stroke-width='${h * 0.055}' fill='none' stroke-linecap='round'/>`
    const tx = x + flip * h * 0.3, ty = y - h
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.11); g += `<path d='M${r1(tx)} ${r1(ty)} Q${r1(tx + Math.cos(a) * h * 0.34)} ${r1(ty - Math.sin(a) * h * 0.3)} ${r1(tx + Math.cos(a) * h * 0.52)} ${r1(ty - Math.sin(a) * h * 0.16 + h * 0.1)}' stroke='${c}' stroke-width='${h * 0.032}' fill='none' stroke-linecap='round'/>` }
    for (let i = 0; i < 22; i++) { const a = Math.PI * (0.05 + (i % 9) * 0.11), d = h * (0.2 + (i % 5) * 0.07); g += `<line x1='${r1(tx + Math.cos(a) * d)}' y1='${r1(ty - Math.sin(a) * d * 0.72)}' x2='${r1(tx + Math.cos(a) * d + 14)}' y2='${r1(ty - Math.sin(a) * d * 0.72 + 30)}' stroke='${c}' stroke-width='3.4' opacity='0.8'/>` }
    return g
  }
  s += palm(66, 700, 330, 1, '#12001F') + palm(940, 706, 372, -1, '#12001F') + palm(168, 692, 210, 1, '#1E0533')
  s += stars(W, 520, '#FFFFFF', 17, 80)
  return uri(W, H, s)
}
/** 故障撕裂条 + 扫描线（透明） */
export function glitchTearArt(): string {
  const W = 1000, H = 1000; let s = ''; const rnd = seeded(29)
  for (let i = 0; i < 34; i++) { const y = rnd() * H, w = 90 + rnd() * 560; s += `<rect x='${r1(rnd() * (W - w))}' y='${r1(y)}' width='${r1(w)}' height='${r1(3 + rnd() * 16)}' fill='${pick(rnd, ['#FF004D', '#00FFF7', '#FFFFFF'])}' opacity='${r1(0.14 + rnd() * 0.5)}'/>` }
  for (let y = 0; y < H; y += 7) s += `<rect y='${y}' width='${W}' height='2' fill='rgba(255,255,255,0.045)'/>`
  for (let i = 0; i < 90; i++) s += `<rect x='${r1(rnd() * W)}' y='${r1(rnd() * H)}' width='${r1(4 + rnd() * 26)}' height='${r1(3 + rnd() * 9)}' fill='${pick(rnd, ['#FF004D', '#00FFF7'])}' opacity='${r1(0.2 + rnd() * 0.55)}'/>`
  s += `<rect x='96' y='668' width='808' height='16' fill='rgba(255,255,255,0.14)'/><rect x='96' y='668' width='550' height='16' fill='#00FFF7' opacity='0.8'/>`
  for (let i = 0; i < 17; i++) s += `<line x1='${96 + i * 50}' y1='660' x2='${96 + i * 50}' y2='692' stroke='rgba(255,255,255,0.4)' stroke-width='2.4'/>`
  return uri(W, H, s)
}
/** 街头巷景：楼体/电线/空调外机/雨棚（透明前景） */
export function streetAlleyArt(): string {
  const W = 1000, H = 1000; let s = ''
  s += `<path d='M0 1000 L0 300 L150 360 L150 1000 Z' fill='#0A0A0A'/><path d='M1000 1000 L1000 260 L846 340 L846 1000 Z' fill='#0D0D0D'/>`
  s += windows(18, 392, 3, 9, 26, 34, 16, ['#FFD60A', '#F5F5F5', '#FF0055'], 37)
  s += windows(874, 392, 3, 9, 26, 34, 16, ['#F5F5F5', '#FFD60A', '#22D3EE'], 43)
  for (let i = 0; i < 7; i++) s += `<path d='M-10 ${120 + i * 52} Q500 ${230 + i * 44} 1010 ${96 + i * 58}' fill='none' stroke='#000000' stroke-width='${3 + (i % 3)}' opacity='0.9'/>`
  for (const [x, y] of [[96, 560], [884, 610], [70, 760]] as [number, number][]) { s += `<rect x='${x}' y='${y}' width='74' height='58' fill='#1C1C1C' stroke='#3A3A3A' stroke-width='3'/><circle cx='${x + 37}' cy='${y + 29}' r='19' fill='none' stroke='#555555' stroke-width='3'/>`; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s += `<line x1='${x + 37}' y1='${y + 29}' x2='${r1(x + 37 + Math.cos(a) * 18)}' y2='${r1(y + 29 + Math.sin(a) * 18)}' stroke='#555555' stroke-width='2.6'/>` } }
  s += `<path d='M846 700 L1000 660 L1000 706 L846 742 Z' fill='#FF0055' opacity='0.85'/><path d='M0 820 L150 790 L150 830 L0 858 Z' fill='#FFD60A' opacity='0.8'/>`
  const rnd = seeded(47)
  for (let i = 0; i < 110; i++) s += `<line x1='${r1(rnd() * W)}' y1='${r1(rnd() * H)}' x2='${r1(rnd() * W - 14)}' y2='${r1(rnd() * H + 44)}' stroke='rgba(245,245,245,0.16)' stroke-width='2'/>`
  return uri(W, H, s)
}
/** 霓虹夜煞楼群底景（透明，标题下方） */
export function neonBuildingsArt(): string {
  const W = 1000, H = 1000; let s = ''
  const blocks: [number, number, number][] = [[0, 700, 150], [140, 640, 130], [262, 730, 170], [424, 612, 120], [536, 706, 160], [688, 648, 140], [820, 726, 180]]
  blocks.forEach(([x, y, w], bi) => {
    s += `<rect x='${x}' y='${y}' width='${w}' height='${1000 - y}' fill='#07001A'/>`
    s += windows(x + 14, y + 20, Math.max(2, Math.floor((w - 28) / 30)), Math.floor((980 - y) / 42), 15, 22, 15, ['#00FFCC', '#FF007F', '#EAF6FF', '#FFE600'], 200 + bi * 13)
  })
  s += `<rect x='820' y='700' width='86' height='210' rx='8' fill='#0B001A' stroke='#FF007F' stroke-width='4'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='836' y='${722 + i * 46}' width='54' height='28' rx='4' fill='${i % 2 ? '#00FFCC' : '#FF007F'}' opacity='0.8'/>`
  const rnd = seeded(59)
  for (let i = 0; i < 80; i++) s += `<rect x='${r1(rnd() * W)}' y='${r1(930 + rnd() * 62)}' width='${r1(30 + rnd() * 110)}' height='4' fill='${pick(rnd, ['#FF007F', '#00FFCC'])}' opacity='${r1(0.12 + rnd() * 0.3)}'/>`
  return uri(W, H, s)
}
/** 机甲 HUD 雷达环细节（透明） */
export function hudRadarArt(): string {
  const W = 1000, H = 1000; let s = ''
  const cx = 500, cy = 500
  for (const r of [150, 226, 308, 392]) s += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='none' stroke='#22C55E' stroke-width='${r === 308 ? 3.4 : 2}' opacity='${r === 308 ? 0.55 : 0.3}' stroke-dasharray='${r === 226 ? '14 10' : 'none'}'/>`
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, l = i % 6 === 0 ? 30 : 15; s += `<line x1='${r1(cx + Math.cos(a) * 392)}' y1='${r1(cy + Math.sin(a) * 392)}' x2='${r1(cx + Math.cos(a) * (392 - l))}' y2='${r1(cy + Math.sin(a) * (392 - l))}' stroke='#86EFAC' stroke-width='2.6' opacity='0.65'/>` }
  s += `<path d='M${cx} ${cy} L${cx + 268} ${cy - 268} A392 392 0 0 1 ${cx + 392} ${cy} Z' fill='#22C55E' opacity='0.10'/>`
  s += `<line x1='${cx}' y1='${cy}' x2='${cx + 392}' y2='${cy}' stroke='#86EFAC' stroke-width='3' opacity='0.8'/>`
  const rnd = seeded(67)
  for (let i = 0; i < 42; i++) { const a = rnd() * Math.PI * 2, rr = 70 + rnd() * 310, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(3 + rnd() * 5)}' fill='#86EFAC' opacity='${r1(0.35 + rnd() * 0.65)}'/>`; if (rnd() > 0.72) s += `<rect x='${r1(x - 15)}' y='${r1(y - 15)}' width='30' height='30' fill='none' stroke='#F59E0B' stroke-width='2.6'/>` }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += `<line x1='${r1(cx + Math.cos(a) * 150)}' y1='${r1(cy + Math.sin(a) * 150)}' x2='${r1(cx + Math.cos(a) * 392)}' y2='${r1(cy + Math.sin(a) * 392)}' stroke='#22C55E' stroke-width='1.6' opacity='0.22'/>` }
  return uri(W, H, s)
}
/** 故障唱片沟槽特写（透明，叠唱片区） */
export function recordGroovesArt(): string {
  return uri(640, 640, vinyl(320, 320, 306, '#A855F7', 19) + fiber(640, 640, '#A855F7', 433, 40) + `<path d='M470 60 L560 190' stroke='#22D3EE' stroke-width='10' opacity='0.5'/><path d='M96 520 L210 596' stroke='#F472B6' stroke-width='8' opacity='0.45'/>`)
}

// ── travel B级补主体 ──
/** 徒步山脊+之字路+松林（透明，替代点阵） */
export function hikingTrailArt(): string {
  const W = 1920, H = 1080; let s = ''
  s += `<circle cx='1620' cy='210' r='86' fill='#E8A03D' opacity='0.9'/><circle cx='1620' cy='210' r='118' fill='none' stroke='#E8A03D' stroke-width='3' opacity='0.4'/>`
  s += `<path d='M0 760 L300 520 L560 680 L860 440 L1160 660 L1460 480 L1760 680 L1920 580 L1920 1080 L0 1080 Z' fill='#1E3328'/>`
  s += `<path d='M0 880 L360 680 L720 820 L1080 620 L1440 830 L1920 700 L1920 1080 L0 1080 Z' fill='#16241C'/>`
  for (const [x, y] of [[860, 440], [1460, 480], [300, 520]] as [number, number][]) s += `<path d='M${x - 52} ${y + 58} L${x} ${y} L${x + 52} ${y + 58} L${x + 20} ${y + 44} L${x} ${y + 66} L${x - 22} ${y + 42} Z' fill='#F0F4EC' opacity='0.92'/>`
  // 之字徒步路
  let d = 'M120 1010'; const pts: [number, number][] = [[420, 930], [300, 860], [640, 790], [520, 716], [860, 660], [760, 590], [1040, 540]]
  for (const [x, y] of pts) d += ` L${x} ${y}`
  s += `<path d='${d}' fill='none' stroke='#E8A03D' stroke-width='7' stroke-dasharray='20 14' stroke-linecap='round'/>`
  for (const [x, y] of pts) s += `<circle cx='${x}' cy='${y}' r='11' fill='#16241C' stroke='#E8A03D' stroke-width='5'/>`
  const rnd = seeded(83)
  for (let i = 0; i < 64; i++) { const x = rnd() * W, y = 700 + rnd() * 360; s += pine(x, y, 54 + rnd() * 96, pick(rnd, ['#0F1D15', '#24402F', '#2E5240'])) }
  s += stars(W, 420, '#F0F4EC', 89, 60)
  return uri(W, H, s)
}
/** 装备小景：背包+相机+充电头+帐篷（透明角标） */
export function gearVignetteArt(): string {
  const W = 460, H = 460; let s = ''
  s += `<path d='M150 420 L150 190 Q150 84 256 84 Q362 84 362 190 L362 420 Z' fill='#2E5240'/><path d='M150 420 L150 190 Q150 84 256 84 Q362 84 362 190 L362 420' fill='none' stroke='#E8A03D' stroke-width='6'/>`
  s += `<rect x='196' y='252' width='120' height='118' rx='20' fill='#24402F'/><rect x='196' y='252' width='120' height='30' rx='15' fill='#E8A03D'/>`
  s += `<path d='M196 150 Q256 116 316 150' fill='none' stroke='#E8A03D' stroke-width='12'/><rect x='232' y='176' width='48' height='34' rx='8' fill='#16241C'/>`
  for (let i = 0; i < 7; i++) s += `<line x1='${168 + i * 30}' y1='420' x2='${168 + i * 30}' y2='392' stroke='rgba(234,242,236,0.35)' stroke-width='3'/>`
  // 相机
  s += `<g transform='rotate(-9 108 356)'><rect x='28' y='306' width='162' height='104' rx='16' fill='#101613'/><rect x='76' y='284' width='58' height='30' rx='8' fill='#101613'/><circle cx='109' cy='358' r='36' fill='#1E3328'/><circle cx='109' cy='358' r='22' fill='#3FA8C4'/><circle cx='100' cy='349' r='8' fill='#EAF2EC'/><rect x='40' y='320' width='26' height='14' rx='4' fill='#E8A03D'/></g>`
  // 帐篷小景
  s += `<path d='M330 420 L416 316 L452 420 Z' fill='#E8845C'/><path d='M392 420 L416 362 L438 420 Z' fill='#7A3B22'/><line x1='416' y1='316' x2='416' y2='420' stroke='rgba(0,0,0,0.3)' stroke-width='4'/>`
  // 充电线
  s += `<path d='M60 150 q70 -54 128 6 q52 54 -8 92' fill='none' stroke='#EAF2EC' stroke-width='7' stroke-linecap='round'/><rect x='38' y='132' width='44' height='34' rx='9' fill='#EAF2EC'/><path d='M50 132 v-18 M70 132 v-18' stroke='#EAF2EC' stroke-width='7' stroke-linecap='round'/>`
  s += fiber(W, H, '#EAF2EC', 401, 92)
  return uri(W, H, s)
}
/** 账单票据小景：车票+收据（透明角标） */
export function budgetTicketArt(): string {
  const W = 520, H = 360; let s = ''
  s += `<g transform='rotate(-5 260 150)'><rect x='30' y='52' width='460' height='196' rx='18' fill='#FFFFFF'/><rect x='30' y='52' width='460' height='196' rx='18' fill='none' stroke='#3F8A63' stroke-width='5'/>`
  s += `<line x1='368' y1='52' x2='368' y2='248' stroke='#3F8A63' stroke-width='3' stroke-dasharray='8 8'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='62' y='${88 + i * 38}' width='${180 - i * 26}' height='15' rx='7' fill='rgba(30,42,34,0.28)'/>`
  s += `<circle cx='428' cy='122' r='34' fill='none' stroke='#C8552F' stroke-width='5'/><path d='M408 122 l14 14 l28 -30' stroke='#C8552F' stroke-width='7' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 22; i++) s += `<rect x='${62 + i * 13}' y='212' width='${i % 3 === 0 ? 6 : 3}' height='24' fill='#1E2A22'/>`
  s += `</g><g transform='rotate(7 380 292)'><rect x='268' y='238' width='224' height='104' rx='12' fill='#F2EDE4'/><rect x='268' y='238' width='224' height='104' rx='12' fill='none' stroke='#C8552F' stroke-width='4'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='292' y='${264 + i * 26}' width='${140 - i * 30}' height='12' rx='6' fill='rgba(42,38,32,0.3)'/>`
  s += `</g>`
    s += fiber(W, H, '#3F8A63', 403, 84)
  return uri(W, H, s)
}
/** 垭口经幡（替代飞机图标，徒步语义） */
export function passFlagsArt(): string {
  const W = 420, H = 300; let s = ''
  s += `<path d='M0 300 L120 150 L220 232 L320 118 L420 230 L420 300 Z' fill='#33473B'/>`
  s += `<path d='M286 152 L320 118 L354 152 L336 140 L320 156 L302 140 Z' fill='#F2EFE4'/>`
  s += `<line x1='210' y1='300' x2='210' y2='86' stroke='#5A4030' stroke-width='9'/>`
  const cols = ['#2A6FA8', '#F2EFE4', '#B23A2E', '#3F8A63', '#E8B04B']
  for (let side = -1; side <= 1; side += 2) {
    s += `<path d='M210 92 Q${210 + side * 110} ${118} ${210 + side * 198} 176' fill='none' stroke='#5A4030' stroke-width='3.4'/>`
    for (let i = 0; i < 7; i++) { const t = (i + 0.6) / 7.6, x = 210 + side * 198 * t, y = 92 + 84 * t * t + 10 * t; s += `<rect x='${r1(x - 13)}' y='${r1(y)}' width='26' height='34' rx='3' fill='${cols[i % 5]}' transform='rotate(${side * (6 + i * 2)} ${r1(x)} ${r1(y)})'/>` }
  }
  for (let i = 0; i < 26; i++) s += pine(16 + i * 16, 300, 34 + (i % 4) * 12, '#22362B')
  return uri(W, H, s)
}
/** 怒江峡谷路书底景：双层脊+江+盘山路（透明） */
export function itineraryRidgeArt(): string {
  const W = 1080, H = 1920; let s = ''
  s += `<path d='M0 620 L220 420 L430 580 L650 380 L880 560 L1080 440 L1080 1920 L0 1920 Z' fill='#2A3D31' opacity='0.72'/>`
  s += `<path d='M0 860 L280 640 L540 820 L800 610 L1080 800 L1080 1920 L0 1920 Z' fill='#22362B' opacity='0.85'/>`
  for (const [x, y] of [[650, 380], [220, 420], [800, 610]] as [number, number][]) s += `<path d='M${x - 58} ${y + 62} L${x} ${y} L${x + 58} ${y + 62} L${x + 22} ${y + 46} L${x} ${y + 70} L${x - 24} ${y + 44} Z' fill='#F8FAFC' opacity='0.85'/>`
  // 江面
  s += `<path d='M-40 1780 Q300 1660 520 1740 Q780 1830 1120 1700 L1120 1920 L-40 1920 Z' fill='#1E4A56'/>`
  const rnd = seeded(101)
  for (let i = 0; i < 70; i++) s += `<path d='M${r1(rnd() * W)} ${r1(1740 + rnd() * 150)} q${r1(30 + rnd() * 60)} ${r1(rnd() * 12 - 6)} ${r1(80 + rnd() * 90)} 0' stroke='rgba(248,250,252,0.35)' stroke-width='3.4' fill='none'/>`
  // 盘山路
  let d = 'M80 1640'; const pts: [number, number][] = [[420, 1560], [180, 1460], [560, 1370], [300, 1270], [700, 1180], [460, 1080], [840, 990]]
  for (const [x, y] of pts) d += ` L${x} ${y}`
  s += `<path d='${d}' fill='none' stroke='#E8B04B' stroke-width='8' stroke-dasharray='24 16' stroke-linecap='round' opacity='0.9'/>`
  for (let i = 0; i < 56; i++) { const x = rnd() * W, y = 760 + rnd() * 900; s += pine(x, y, 46 + rnd() * 84, pick(rnd, ['#182A20', '#2E5240', '#3E5C47'])) }
  s += stars(W, 500, '#F8FAFC', 103, 56)
  return uri(W, H, s)
}
/** 明信片湖面小船（叠照片，补文案船） */
export function postcardBoatArt(): string {
  const W = 520, H = 300; let s = ''
  s += `<path d='M70 226 L450 226 L404 272 L126 272 Z' fill='#5A4030'/><path d='M70 226 L450 226 L438 242 L88 242 Z' fill='#7A5638'/>`
  s += `<line x1='262' y1='226' x2='262' y2='66' stroke='#3A2A1A' stroke-width='8'/>`
  s += `<path d='M274 74 L274 214 L392 214 Z' fill='#F6F3EA'/><path d='M250 92 L250 214 L158 214 Z' fill='#E8DFC8'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='274' y1='${96 + i * 26}' x2='${274 + 96 - i * 18}' y2='${96 + i * 26}' stroke='rgba(90,64,48,0.35)' stroke-width='3'/>`
  s += `<circle cx='196' cy='196' r='17' fill='#1F2A24'/><path d='M178 226 q4 -22 18 -22 q14 0 18 22 Z' fill='#B23A2E'/>`
  const rnd = seeded(107)
  for (let i = 0; i < 36; i++) s += `<path d='M${r1(rnd() * W)} ${r1(278 + rnd() * 18)} q30 -6 72 0' stroke='rgba(255,255,255,0.65)' stroke-width='3.4' fill='none'/>`
  s += fiber(W, H, '#FFFFFF', 405, 64)
  return uri(W, H, s)
}
/** 营地小景：帐篷+篝火+松林+星空（替代小图标） */
export function campSiteArt(): string {
  const W = 460, H = 340; let s = ''
  s += `<rect width='${W}' height='${H}' rx='18' fill='#1E3328'/>` + stars(W, 200, '#FBF9F0', 109, 52)
  s += `<circle cx='392' cy='58' r='24' fill='#FBF9F0'/><circle cx='380' cy='50' r='20' fill='#1E3328'/>`
  for (let i = 0; i < 16; i++) s += pine(14 + i * 29, 252, 74 + (i % 4) * 26, i % 2 ? '#14231B' : '#24402F')
  s += `<path d='M0 340 L0 262 Q230 226 460 262 L460 340 Z' fill='#2E5240'/>`
  s += `<path d='M96 300 L206 168 L316 300 Z' fill='#D97706'/><path d='M96 300 L206 168 L316 300' fill='none' stroke='#8A4A08' stroke-width='5'/>`
  s += `<path d='M168 300 L206 224 L244 300 Z' fill='#3A2110'/><path d='M206 168 L206 300' stroke='rgba(0,0,0,0.28)' stroke-width='4'/>`
  for (let i = 0; i < 6; i++) s += `<line x1='${206 - i * 17}' y1='${300 - i * 21}' x2='${206 + i * 17}' y2='${300 - i * 21}' stroke='rgba(255,255,255,0.22)' stroke-width='3'/>`
  // 篝火
  s += `<path d='M356 306 q-26 -38 0 -74 q30 34 6 74 Z' fill='#F59E0B'/><path d='M358 306 q-15 -24 0 -46 q17 22 4 46 Z' fill='#FDE68A'/>`
  s += `<path d='M322 314 L392 300 M326 300 L390 316' stroke='#5A4030' stroke-width='10' stroke-linecap='round'/>`
  const rnd = seeded(113)
  for (let i = 0; i < 30; i++) s += `<circle cx='${r1(330 + rnd() * 70)}' cy='${r1(196 + rnd() * 90)}' r='${r1(1.6 + rnd() * 2.6)}' fill='#FBBF24' opacity='${r1(0.4 + rnd() * 0.6)}'/>`
  return uri(W, H, s)
}

// ── business / academic B级补主体 ──
/** 峰会会场：滨海湾天际线+会展穹顶+舞台屏（透明左栏） */
export function summitVenueArt(): string {
  const W = 440, H = 520; let s = ''
  const towers: [number, number, number][] = [[8, 150, 52], [66, 96, 44], [116, 178, 58], [300, 120, 48], [354, 168, 56], [238, 196, 40]]
  towers.forEach(([x, y, w], i) => { s += `<rect x='${x}' y='${y}' width='${w}' height='${392 - y}' fill='#0F2B5C' opacity='${0.82 + (i % 3) * 0.06}'/>`; s += windows(x + 8, y + 14, Math.max(2, Math.floor((w - 16) / 16)), Math.floor((380 - y) / 26), 8, 12, 8, ['#BFDBFE', '#FFFFFF', '#93C5FD'], 300 + i * 11) })
  // 穹顶会展中心
  s += `<path d='M52 392 Q220 268 388 392 Z' fill='#2563EB'/><path d='M52 392 Q220 268 388 392' fill='none' stroke='#0F2B5C' stroke-width='6'/>`
  for (let i = 0; i < 9; i++) { const x = 76 + i * 36; s += `<path d='M${x} 392 Q220 ${286 + Math.abs(i - 4) * 12} ${440 - x} 392' fill='none' stroke='rgba(255,255,255,0.4)' stroke-width='3'/>` }
  s += `<rect x='36' y='392' width='368' height='54' fill='#0F2B5C'/>`
  for (let i = 0; i < 10; i++) s += `<rect x='${56 + i * 36}' y='404' width='20' height='30' fill='#BFDBFE' opacity='${0.5 + (i % 3) * 0.2}'/>`
  // 水面倒影
  const rnd = seeded(127)
  for (let i = 0; i < 60; i++) s += `<rect x='${r1(rnd() * W)}' y='${r1(456 + rnd() * 56)}' width='${r1(22 + rnd() * 70)}' height='4' fill='${pick(rnd, ['#2563EB', '#93C5FD', '#0F2B5C'])}' opacity='${r1(0.2 + rnd() * 0.45)}'/>`
  s += `<circle cx='392' cy='64' r='30' fill='#F59E0B'/><circle cx='392' cy='64' r='44' fill='none' stroke='#F59E0B' stroke-width='3' opacity='0.45'/>`
  return uri(W, H, s)
}
/** 团队三人肖像剪影（替代首字母圆，透明） */
export function teamPortraitsArt(): string {
  const W = 920, H = 240; let s = ''
  const person = (cx: number, skin: string, hair: string, shirt: string, style: number) => {
    let g = `<circle cx='${cx}' cy='196' r='104' fill='rgba(255,255,255,0.10)'/>`
    g += `<path d='M${cx - 74} 240 Q${cx - 66} 158 ${cx} 150 Q${cx + 66} 158 ${cx + 74} 240 Z' fill='${shirt}'/>`
    g += `<circle cx='${cx}' cy='102' r='52' fill='${skin}'/>`
    if (style === 0) g += `<path d='M${cx - 54} 100 Q${cx - 50} 38 ${cx} 40 Q${cx + 52} 40 ${cx + 54} 102 Q${cx + 26} 66 ${cx} 68 Q${cx - 28} 66 ${cx - 54} 100 Z' fill='${hair}'/>`
    if (style === 1) g += `<path d='M${cx - 56} 168 Q${cx - 66} 36 ${cx} 34 Q${cx + 66} 36 ${cx + 56} 168 L${cx + 34} 168 Q${cx + 40} 84 ${cx} 76 Q${cx - 40} 84 ${cx - 34} 168 Z' fill='${hair}'/>`
    if (style === 2) g += `<path d='M${cx - 52} 92 Q${cx - 44} 44 ${cx + 4} 42 Q${cx + 50} 46 ${cx + 52} 94 Q${cx + 18} 62 ${cx - 14} 66 Q${cx - 40} 70 ${cx - 52} 92 Z' fill='${hair}'/><circle cx='${cx - 20}' cy='104' r='17' fill='none' stroke='#1E293B' stroke-width='4.6'/><circle cx='${cx + 22}' cy='104' r='17' fill='none' stroke='#1E293B' stroke-width='4.6'/><line x1='${cx - 3}' y1='104' x2='${cx + 5}' y2='104' stroke='#1E293B' stroke-width='4.6'/>`
    g += `<circle cx='${cx - 19}' cy='104' r='4.6' fill='#26303B'/><circle cx='${cx + 19}' cy='104' r='4.6' fill='#26303B'/><path d='M${cx - 15} 128 Q${cx} 140 ${cx + 15} 128' fill='none' stroke='#8A5A44' stroke-width='4.4' stroke-linecap='round'/>`
    g += `<path d='M${cx - 30} 162 L${cx} 196 L${cx + 30} 162 L${cx + 18} 152 L${cx} 176 L${cx - 18} 152 Z' fill='rgba(255,255,255,0.85)'/>`
    return g
  }
  s += person(160, '#E8B48C', '#26303B', '#2563EB', 0) + person(460, '#F0C49C', '#4A2C1A', '#B45309', 1) + person(760, '#DFA87C', '#141414', '#0F766E', 2)
  s += confetti(W, H, ['#38BDF8', '#F59E0B', '#10B981'], 407, 64)
  return uri(W, H, s)
}
/** 答辩校徽：盾形+打开的书+火炬+桂枝（替代房屋图标） */
export function thesisCrestArt(): string {
  const W = 320, H = 360; let s = ''
  s += `<path d='M160 18 L288 62 L288 176 Q288 282 160 342 Q32 282 32 176 L32 62 Z' fill='#10233F' stroke='#C9A227' stroke-width='9'/>`
  s += `<path d='M160 40 L266 76 L266 174 Q266 264 160 316 Q54 264 54 174 L54 76 Z' fill='none' stroke='rgba(201,162,39,0.55)' stroke-width='3'/>`
  // 火炬
  s += `<path d='M160 66 q26 34 8 62 q-8 12 -8 22 q0 -10 -8 -22 q-18 -28 8 -62 Z' fill='#E7B10A'/><path d='M160 96 q13 18 4 34 q-4 6 -4 12 q0 -6 -4 -12 q-9 -16 4 -34 Z' fill='#F8FAFC'/>`
  s += `<path d='M138 156 h44 l-8 26 h-28 Z' fill='#C9A227'/><rect x='152' y='182' width='16' height='44' fill='#C9A227'/>`
  // 打开的书
  s += `<path d='M62 262 Q112 238 160 258 Q208 238 258 262 L258 300 Q208 278 160 296 Q112 278 62 300 Z' fill='#F8FAFC'/>`
  for (let i = 0; i < 3; i++) { s += `<path d='M78 ${266 + i * 11} Q116 ${250 + i * 11} 146 ${262 + i * 11}' fill='none' stroke='#8A94A6' stroke-width='3.4'/><path d='M242 ${266 + i * 11} Q204 ${250 + i * 11} 174 ${262 + i * 11}' fill='none' stroke='#8A94A6' stroke-width='3.4'/>` }
  // 桂枝
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) { const x = 160 + side * (62 + i * 7), y = 300 - i * 26; s += `<ellipse cx='${x}' cy='${y}' rx='20' ry='8' fill='#3E7A4E' transform='rotate(${side * -38} ${x} ${y})'/>` }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; s += `<circle cx='${r1(160 + Math.cos(a) * 128)}' cy='${r1(178 + Math.sin(a) * 148)}' r='3' fill='#C9A227' opacity='0.7'/>` }
  s += fiber(W, H, '#C9A227', 409, 64)
  return uri(W, H, s)
}
/** 学位帽+流苏+证书卷（替代简笔帽图标） */
export function graduationCapArt(): string {
  const W = 560, H = 400; let s = ''
  s += `<ellipse cx='280' cy='352' rx='216' ry='26' fill='rgba(30,58,95,0.14)'/>`
  // 证书卷（右下）
  s += `<g transform='rotate(14 420 300)'><rect x='330' y='262' width='196' height='72' rx='36' fill='#FBF7EC'/><rect x='330' y='262' width='196' height='72' rx='36' fill='none' stroke='#B08D3E' stroke-width='4'/><ellipse cx='330' cy='298' rx='16' ry='36' fill='#EDE2C8'/><rect x='404' y='262' width='34' height='72' fill='#991B1B'/><circle cx='421' cy='298' r='17' fill='#B08D3E'/></g>`
  // 帽体
  s += `<path d='M150 236 Q150 336 280 336 Q410 336 410 236 L410 196 Q280 248 150 196 Z' fill='#16283F'/>`
  for (let i = 0; i < 9; i++) s += `<path d='M${176 + i * 26} 228 Q${182 + i * 26} 300 ${196 + i * 22} 330' fill='none' stroke='rgba(255,255,255,0.13)' stroke-width='3.4'/>`
  s += `<path d='M280 62 L536 168 L280 274 L24 168 Z' fill='#1E3A5F'/><path d='M280 62 L536 168 L280 274 L24 168 Z' fill='none' stroke='#0F2238' stroke-width='6'/>`
  s += `<path d='M280 88 L472 168 L280 248 L88 168 Z' fill='none' stroke='rgba(176,141,62,0.65)' stroke-width='3.4'/>`
  for (let i = 0; i < 12; i++) s += `<line x1='${88 + i * 35}' y1='${168 - Math.abs(i - 5.5) * 13}' x2='${88 + i * 35}' y2='${168 + Math.abs(i - 5.5) * 13}' stroke='rgba(255,255,255,0.07)' stroke-width='5'/>`
  s += `<circle cx='280' cy='168' r='17' fill='#B08D3E'/><circle cx='280' cy='168' r='8' fill='#7A5E24'/>`
  // 流苏
  s += `<path d='M280 168 Q420 196 486 186 L486 292' fill='none' stroke='#B08D3E' stroke-width='9'/>`
  for (let i = 0; i < 13; i++) s += `<line x1='${462 + i * 4}' y1='292' x2='${458 + i * 4.6}' y2='348' stroke='#C9A227' stroke-width='4'/>`
  s += `<rect x='456' y='278' width='60' height='24' rx='10' fill='#8A6A24'/>`
  s += confetti(W, H, ['#B08D3E', '#991B1B', '#1E3A5F'], 411, 64)
  return uri(W, H, s)
}
/** 标本玫瑰枝：花/果/叶脉/根须（替代单线植株） */
export function specimenRoseArt(): string {
  const W = 540, H = 640; let s = ''
  const ink = '#4A3A2E', leaf = '#5C6B4A', petal = '#B5482F'
  s += `<path d='M270 620 C258 500 292 420 272 320 C258 248 286 170 268 84' fill='none' stroke='${ink}' stroke-width='7'/>`
  for (let i = 0; i < 26; i++) { const y = 120 + i * 19; s += `<path d='M${272 + Math.sin(i) * 10} ${y} l${i % 2 ? 17 : -17} -9' stroke='${ink}' stroke-width='3.4'/>` }
  const leafShape = (x: number, y: number, len: number, ang: number) => {
    let g = `<g transform='rotate(${ang} ${x} ${y})'><path d='M${x} ${y} Q${x + len * 0.5} ${y - len * 0.34} ${x + len} ${y} Q${x + len * 0.5} ${y + len * 0.3} ${x} ${y} Z' fill='rgba(92,107,74,0.30)' stroke='${leaf}' stroke-width='4'/>`
    g += `<path d='M${x + 6} ${y} L${x + len - 8} ${y}' stroke='${leaf}' stroke-width='3'/>`
    for (let i = 1; i < 8; i++) { const lx = x + (len * i) / 8; g += `<path d='M${lx} ${y} l${len * 0.09} ${-len * 0.13} M${lx} ${y} l${len * 0.09} ${len * 0.12}' stroke='${leaf}' stroke-width='2.2' opacity='0.75'/>` }
    for (let i = 0; i < 16; i++) { const lx = x + 10 + (len - 20) * (i / 16); g += `<circle cx='${r1(lx)}' cy='${r1(y - len * 0.2 * Math.sin((i / 16) * Math.PI))}' r='2.6' fill='${leaf}' opacity='0.7'/>` }
    return g + '</g>'
  }
  s += leafShape(272, 470, 196, -24) + leafShape(268, 470, 186, 196) + leafShape(276, 356, 168, -38) + leafShape(264, 356, 158, 208) + leafShape(270, 252, 138, -18) + leafShape(266, 252, 128, 192)
  // 花（层叠花瓣）
  const flower = (cx: number, cy: number, r: number) => {
    let g = ''
    for (let ring = 3; ring >= 1; ring--) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + ring * 0.5, px = cx + Math.cos(a) * r * ring * 0.34, py = cy + Math.sin(a) * r * ring * 0.34; g += `<ellipse cx='${r1(px)}' cy='${r1(py)}' rx='${r1(r * ring * 0.3)}' ry='${r1(r * ring * 0.2)}' fill='${ring === 3 ? petal : ring === 2 ? '#C96A4E' : '#E0A184'}' opacity='0.92' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(px)} ${r1(py)})'/>` }
    g += `<circle cx='${cx}' cy='${cy}' r='${r1(r * 0.22)}' fill='#A98A4B'/>`
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; g += `<line x1='${cx}' y1='${cy}' x2='${r1(cx + Math.cos(a) * r * 0.3)}' y2='${r1(cy + Math.sin(a) * r * 0.3)}' stroke='#7A5E24' stroke-width='2.4'/><circle cx='${r1(cx + Math.cos(a) * r * 0.32)}' cy='${r1(cy + Math.sin(a) * r * 0.32)}' r='3.4' fill='#5A4326'/>` }
    return g
  }
  s += flower(268, 108, 86) + flower(402, 238, 52) + flower(138, 224, 46)
  // 花苞与果
  s += `<path d='M356 330 q30 -44 58 -34 q6 36 -30 52 q-30 8 -28 -18 Z' fill='${petal}'/><path d='M384 298 q4 -24 24 -34' stroke='${leaf}' stroke-width='5' fill='none'/>`
  s += `<ellipse cx='176' cy='548' rx='30' ry='40' fill='#9A3B26'/><path d='M176 508 q-6 -22 10 -34 M176 508 q8 -20 26 -26' stroke='${leaf}' stroke-width='4.4' fill='none'/>`
  // 根须
  const rnd = seeded(131)
  for (let i = 0; i < 30; i++) s += `<path d='M270 616 q${r1(rnd() * 120 - 60)} ${r1(8 + rnd() * 16)} ${r1(rnd() * 190 - 95)} 24' fill='none' stroke='${ink}' stroke-width='2.2' opacity='0.6'/>`
  // 胶带固定点
  for (const [x, y, r] of [[268, 470, -14], [272, 320, 10], [268, 150, -8]] as [number, number, number][]) s += `<rect x='${x - 44}' y='${y - 15}' width='88' height='30' fill='rgba(201,191,168,0.55)' transform='rotate(${r} ${x} ${y})'/>`
  return uri(W, H, s)
}
/** 数据图：折线+误差棒+柱形一体（替代粗糙 SVG） */
export function dataFigureArt(): string {
  const W = 1420, H = 620; let s = ''
  const ink = '#111827', acc = '#DC2626', base = '#64748B'
  s += `<rect x='70' y='30' width='880' height='500' fill='#FFFFFF'/><rect x='70' y='30' width='880' height='500' fill='none' stroke='#D5D9DF' stroke-width='3'/>`
  for (let i = 0; i <= 4; i++) { const y = 80 + i * 105; s += `<line x1='70' y1='${y}' x2='950' y2='${y}' stroke='#E5E7EB' stroke-width='2'/><line x1='58' y1='${y}' x2='70' y2='${y}' stroke='${ink}' stroke-width='3'/>` }
  for (let i = 0; i < 5; i++) { const x = 170 + i * 195; s += `<line x1='${x}' y1='530' x2='${x}' y2='544' stroke='${ink}' stroke-width='3'/>` }
  const ours = [196, 168, 138, 104, 72], bl = [372, 348, 330, 308, 292]
  const line = (ys: number[], c: string, dash: string) => `<polyline points='${ys.map((y, i) => `${170 + i * 195},${y}`).join(' ')}' fill='none' stroke='${c}' stroke-width='6' stroke-linejoin='round' stroke-dasharray='${dash}'/>`
  s += line(bl, base, '12 10') + line(ours, acc, 'none')
  ours.forEach((y, i) => { const x = 170 + i * 195, e = 20 - i * 2; s += `<line x1='${x}' y1='${y - e}' x2='${x}' y2='${y + e}' stroke='${acc}' stroke-width='3.4'/><line x1='${x - 13}' y1='${y - e}' x2='${x + 13}' y2='${y - e}' stroke='${acc}' stroke-width='3.4'/><line x1='${x - 13}' y1='${y + e}' x2='${x + 13}' y2='${y + e}' stroke='${acc}' stroke-width='3.4'/><circle cx='${x}' cy='${y}' r='11' fill='#FFFFFF' stroke='${acc}' stroke-width='6'/>` })
  bl.forEach((y, i) => { const x = 170 + i * 195; s += `<rect x='${x - 10}' y='${y - 10}' width='20' height='20' fill='#FFFFFF' stroke='${base}' stroke-width='5'/>` })
  s += `<path d='M950 72 L950 530' stroke='${ink}' stroke-width='3'/><path d='M70 530 L950 530' stroke='${ink}' stroke-width='3.4'/>`
  // 右侧柱形：训练步数
  s += `<rect x='1010' y='30' width='380' height='500' fill='#FFFFFF'/><rect x='1010' y='30' width='380' height='500' fill='none' stroke='#D5D9DF' stroke-width='3'/>`
  const bars = [150, 230, 320, 420]
  bars.forEach((h, i) => { const x = 1052 + i * 86; s += `<rect x='${x}' y='${530 - h}' width='56' height='${h}' fill='${i === 3 ? acc : '#334155'}' opacity='${0.55 + i * 0.15}'/>`; for (let j = 0; j < h / 34; j++) s += `<line x1='${x}' y1='${530 - j * 34}' x2='${x + 56}' y2='${530 - j * 34}' stroke='rgba(255,255,255,0.35)' stroke-width='2.4'/>` })
  s += `<line x1='1010' y1='530' x2='1390' y2='530' stroke='${ink}' stroke-width='3.4'/>`
  s += fiber(W, H, '#64748B', 413, 64)
  return uri(W, H, s)
}
/** 书脊排（引书卡左侧静物，透明） */
export function bookSpinesArt(): string {
  const W = 300, H = 900; let s = ''; const rnd = seeded(137)
  const cols = ['#7F1D1D', '#14532D', '#1E3A5F', '#7C4A1E', '#3B2F4A', '#8A6A24', '#274156', '#6B2737']
  let x = 6
  while (x < W - 30) {
    const w = 30 + rnd() * 26, h = 760 + rnd() * 120, y = H - h, c = pick(rnd, cols)
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(w)}' height='${r1(h)}' fill='${c}'/>`
    s += `<rect x='${r1(x + 5)}' y='${r1(y + 26)}' width='${r1(w - 10)}' height='5' fill='rgba(232,206,138,0.85)'/><rect x='${r1(x + 5)}' y='${r1(y + 42)}' width='${r1(w - 10)}' height='3' fill='rgba(232,206,138,0.6)'/>`
    s += `<rect x='${r1(x + 5)}' y='${r1(H - 66)}' width='${r1(w - 10)}' height='5' fill='rgba(232,206,138,0.8)'/>`
    for (let i = 0; i < 6; i++) s += `<rect x='${r1(x + w / 2 - 7)}' y='${r1(y + 84 + i * 34)}' width='14' height='${r1(14 + rnd() * 10)}' fill='rgba(251,247,236,0.75)'/>`
    x += w + 4
  }
  s += `<rect y='${H - 14}' width='${W}' height='14' fill='#3A2A1A'/>`
  s += fiber(W, H, '#E8CE8A', 415, 64)
  return uri(W, H, s)
}

// ── music / film B级补主体 ──
/** 翻唱对比：左右双盘+声波（透明，替代点阵） */
export function battleVinylArt(): string {
  const W = 1920, H = 1080; let s = ''
  s += vinyl(430, 470, 300, '#E0526B', 23) + vinyl(1490, 470, 300, '#4FA3E8', 29)
  const rnd = seeded(139)
  for (let i = 0; i < 56; i++) { const bh = 26 + Math.abs(Math.sin(i * 0.55)) * 120; s += `<rect x='${700 + i * 9.4}' y='${r1(470 - bh / 2)}' width='5.6' height='${r1(bh)}' rx='2.8' fill='${i < 28 ? '#E0526B' : '#4FA3E8'}' opacity='0.75'/>` }
  for (let i = 0; i < 70; i++) s += `<circle cx='${r1(rnd() * W)}' cy='${r1(rnd() * H)}' r='${r1(1.4 + rnd() * 2.4)}' fill='#F2F0EA' opacity='${r1(0.08 + rnd() * 0.3)}'/>`
  return uri(W, H, s)
}
/** 年度歌单三盘（透明，标题右侧） */
export function yearlistRecordsArt(): string {
  const W = 1080, H = 1350; let s = ''
  s += vinyl(852, 330, 196, '#E0607E', 31) + vinyl(700, 470, 148, '#E8B04B', 37) + vinyl(930, 540, 118, '#6B9BE0', 41)
  const rnd = seeded(149)
  for (let i = 0; i < 60; i++) s += `<circle cx='${r1(560 + rnd() * 500)}' cy='${r1(90 + rnd() * 620)}' r='${r1(1.4 + rnd() * 2.6)}' fill='#F6ECEF' opacity='${r1(0.1 + rnd() * 0.4)}'/>`
  return uri(W, H, s)
}
/** 歌词卡：窗外月+屋顶+电线（填下部空置，透明） */
export function lyricMoonArt(): string {
  const W = 1080, H = 1920; let s = ''
  s += stars(W, 900, '#F6EFE3', 151, 90)
  s += `<circle cx='856' cy='1560' r='128' fill='#F6EFE3'/><circle cx='806' cy='1522' r='112' fill='#1A1420'/>`
  for (let i = 0; i < 16; i++) s += `<circle cx='${r1(790 + (i % 5) * 34)}' cy='${r1(1480 + Math.floor(i / 5) * 44)}' r='${r1(5 + (i % 3) * 4)}' fill='rgba(138,122,114,0.35)'/>`
  s += `<path d='M0 1920 L0 1740 L180 1680 L340 1752 L520 1666 L720 1756 L900 1690 L1080 1760 L1080 1920 Z' fill='#120D18'/>`
  s += windows(40, 1780, 22, 3, 22, 28, 24, ['#E8B04B', '#F6EFE3', '#D96C4F'], 157)
  for (let i = 0; i < 4; i++) s += `<path d='M-20 ${1580 + i * 44} Q540 ${1680 + i * 38} 1100 ${1560 + i * 50}' fill='none' stroke='#0B0810' stroke-width='4'/>`
  for (const x of [220, 620, 940]) s += `<line x1='${x}' y1='1760' x2='${x}' y2='1600' stroke='#0B0810' stroke-width='8'/><line x1='${x - 44}' y1='1630' x2='${x + 44}' y2='1630' stroke='#0B0810' stroke-width='6'/>`
  // 播放键（SVG 圆+三角，非符号字形）
  s += `<circle cx='150' cy='1490' r='58' fill='none' stroke='#E8B04B' stroke-width='7'/><path d='M132 1456 L132 1524 L192 1490 Z' fill='#E8B04B'/>`
  return uri(W, H, s)
}
/** 爵士黑胶+萨克斯剪影 */
export function genreRecordArt(): string {
  const W = 760, H = 760; let s = vinyl(360, 380, 336, '#E8B44A', 43)
  s += `<g transform='rotate(24 560 380)'><path d='M540 120 q64 10 58 84 l-16 250 q-4 74 -72 74 q-62 0 -62 -54 q0 -48 44 -52 l54 -6 l14 -196 q4 -58 -20 -100 Z' fill='#C9973F'/><path d='M540 120 q64 10 58 84 l-16 250' fill='none' stroke='#8A6A24' stroke-width='6'/>`
  for (let i = 0; i < 7; i++) s += `<circle cx='${560 - i * 3}' cy='${210 + i * 34}' r='13' fill='#8A6A24'/><circle cx='${560 - i * 3}' cy='${210 + i * 34}' r='7' fill='#F6E3B4'/>`
  s += `<ellipse cx='512' cy='474' rx='58' ry='44' fill='#E8B44A'/><ellipse cx='512' cy='474' rx='40' ry='29' fill='#7A5E24'/></g>`
  s += fiber(W, H, '#E8B44A', 417, 64)
  return uri(W, H, s)
}
/** 现场麦克风+支架（替代小图标与音符字形） */
export function liveMicArt(): string {
  const W = 460, H = 620; let s = ''
  s += `<line x1='230' y1='330' x2='230' y2='560' stroke='#0B0810' stroke-width='14'/><path d='M230 560 L140 612 M230 560 L320 612 M230 560 L230 616' stroke='#0B0810' stroke-width='11' stroke-linecap='round'/>`
  s += `<g transform='rotate(16 230 210)'><rect x='172' y='52' width='116' height='284' rx='58' fill='#1C1428'/><rect x='172' y='52' width='116' height='284' rx='58' fill='none' stroke='#FFD95C' stroke-width='5'/>`
  for (let i = 0; i < 12; i++) s += `<line x1='182' y1='${88 + i * 19}' x2='278' y2='${88 + i * 19}' stroke='rgba(255,243,214,0.32)' stroke-width='3.4'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='${196 + i * 18}' y1='60' x2='${196 + i * 18}' y2='328' stroke='rgba(0,0,0,0.35)' stroke-width='3.4'/>`
  s += `<rect x='172' y='262' width='116' height='28' fill='#FF5C8A'/></g>`
  s += `<path d='M286 330 q90 60 40 150 q-36 66 -96 84' fill='none' stroke='#0B0810' stroke-width='8'/>`
  const rnd = seeded(163)
  for (let i = 0; i < 44; i++) s += `<circle cx='${r1(rnd() * W)}' cy='${r1(rnd() * 420)}' r='${r1(2 + rnd() * 4)}' fill='#FFD95C' opacity='${r1(0.25 + rnd() * 0.65)}'/>`
  s += fiber(W, H, '#FFD95C', 419, 64)
  return uri(W, H, s)
}
/** 钢琴键+和弦指法点（替代简笔键） */
export function chordsKeysArt(): string {
  const W = 1920, H = 340; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#2A2118'/>`
  const kw = W / 28
  for (let i = 0; i < 28; i++) { s += `<rect x='${r1(i * kw + 2)}' y='26' width='${r1(kw - 4)}' height='288' rx='7' fill='${i % 7 === 0 ? '#FFF6E0' : '#FAF6EF'}'/>`; s += `<rect x='${r1(i * kw + 2)}' y='286' width='${r1(kw - 4)}' height='28' fill='rgba(42,33,24,0.12)'/>` }
  const blackAt = [0, 1, 3, 4, 5]
  for (let oct = 0; oct < 4; oct++) for (const b of blackAt) { const x = (oct * 7 + b + 1) * kw - kw * 0.31; s += `<rect x='${r1(x)}' y='26' width='${r1(kw * 0.62)}' height='178' rx='6' fill='#17130E'/><rect x='${r1(x + 5)}' y='34' width='${r1(kw * 0.2)}' height='150' fill='rgba(255,255,255,0.14)'/>` }
  // 四和弦指法点（C G Am F 各三音）
  const chords: [number, string][] = [[2, '#4338CA'], [9, '#B45309'], [16, '#0F766E'], [23, '#DB2777']]
  for (const [base, c] of chords) for (const off of [0, 2, 4]) { const x = (base + off) * kw + kw / 2; s += `<circle cx='${r1(x)}' cy='262' r='21' fill='${c}'/><circle cx='${r1(x)}' cy='262' r='21' fill='none' stroke='#FFFFFF' stroke-width='4'/>` }
  s += `<rect width='${W}' height='26' fill='#17130E'/>`
  s += fiber(W, H, '#4338CA', 421, 64)
  return uri(W, H, s)
}
/** 追剧沙发+电视+爆米花（透明角景） */
export function bingeTvArt(): string {
  const W = 560, H = 460; let s = ''
  s += `<rect x='66' y='36' width='428' height='252' rx='16' fill='#1E2A3A'/><rect x='66' y='36' width='428' height='252' rx='16' fill='none' stroke='#2A1B12' stroke-width='8'/>`
  s += `<rect x='86' y='56' width='388' height='212' fill='#7FB3C8'/><circle cx='392' cy='116' r='34' fill='#FDE68A'/>`
  s += `<path d='M86 268 L210 168 L310 240 L392 180 L474 244 L474 268 Z' fill='#2E5240'/>`
  for (let i = 0; i < 12; i++) s += pine(104 + i * 32, 268, 44 + (i % 3) * 18, '#1E3328')
  s += `<path d='M86 56 L240 56 L150 268 L86 268 Z' fill='rgba(255,255,255,0.16)'/>`
  s += `<rect x='246' y='288' width='68' height='26' fill='#2A1B12'/><rect x='196' y='314' width='168' height='12' rx='6' fill='#2A1B12'/>`
  // 沙发背影
  s += `<path d='M96 460 L96 392 Q96 356 140 356 L420 356 Q464 356 464 392 L464 460 Z' fill='#B4472F'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='${150 + i * 66}' y1='366' x2='${150 + i * 66}' y2='452' stroke='rgba(0,0,0,0.2)' stroke-width='5'/>`
  s += `<circle cx='206' cy='348' r='30' fill='#2A1B12'/><circle cx='348' cy='348' r='30' fill='#3A2A1A'/>`
  // 爆米花桶
  s += `<path d='M452 372 h76 l-12 88 h-52 Z' fill='#F2542D'/><path d='M472 372 l6 88 M496 372 l-2 88' stroke='#FFF3E2' stroke-width='9'/>`
  const rnd = seeded(167)
  for (let i = 0; i < 18; i++) s += `<circle cx='${r1(452 + rnd() * 76)}' cy='${r1(352 + rnd() * 26)}' r='${r1(9 + rnd() * 7)}' fill='#FFF3D6'/>`
  s += fiber(W, H, '#B4472F', 423, 64)
  return uri(W, H, s)
}
/** 片单胶片边条（透明竖条） */
export function watchlistStripArt(): string {
  const W = 150, H = 1920; let s = `<rect width='${W}' height='${H}' fill='rgba(0,0,0,0.34)'/>`
  const cols = ['#7FB3C8', '#E8B04B', '#B4472F', '#5C8A6B', '#7A6BA8', '#C87A5C']
  for (let i = 0; i < 10; i++) {
    const y = 30 + i * 190
    s += `<rect x='18' y='${y}' width='14' height='26' rx='4' fill='#F7F2E7' opacity='0.85'/><rect x='118' y='${y}' width='14' height='26' rx='4' fill='#F7F2E7' opacity='0.85'/>`
    s += `<rect x='42' y='${y}' width='66' height='150' fill='${cols[i % cols.length]}'/>`
    s += `<circle cx='${62 + (i % 3) * 14}' cy='${y + 44}' r='15' fill='rgba(255,255,255,0.75)'/><path d='M42 ${y + 150} L74 ${y + 92} L96 ${y + 122} L108 ${y + 104} L108 ${y + 150} Z' fill='rgba(0,0,0,0.4)'/>`
  }
  s += fiber(W, H, '#F7F2E7', 425, 64)
  return uri(W, H, s)
}
/** 台词海报影院座椅+放映光束（透明底部） */
export function quoteCinemaArt(): string {
  const W = 1080, H = 520; let s = ''
  s += `<path d='M540 30 L120 420 L960 420 Z' fill='#D9A441' opacity='0.13'/>`
  const rnd = seeded(173)
  for (let i = 0; i < 70; i++) s += `<circle cx='${r1(180 + rnd() * 720)}' cy='${r1(60 + rnd() * 340)}' r='${r1(1.6 + rnd() * 2.6)}' fill='#B4472F' opacity='${r1(0.15 + rnd() * 0.4)}'/>`
  for (let row = 0; row < 3; row++) {
    const y = 372 + row * 52, n = 7 + row
    for (let i = 0; i < n; i++) { const x = 90 + i * ((W - 180) / (n - 1)); s += `<path d='M${r1(x - 42)} ${y + 44} L${r1(x - 42)} ${y} Q${r1(x)} ${y - 26} ${r1(x + 42)} ${y} L${r1(x + 42)} ${y + 44} Z' fill='${row === 2 ? '#2A2118' : '#4A3524'}'/>` }
  }
  s += `<circle cx='540' cy='352' r='27' fill='#2A2118'/><circle cx='386' cy='404' r='25' fill='#2A2118'/><circle cx='700' cy='404' r='25' fill='#2A2118'/>`
  s += fiber(W, H, '#B4472F', 427, 64)
  return uri(W, H, s)
}
/** 分集速看电视静帧（透明角景） */
export function episodeTvArt(): string {
  const W = 520, H = 380; let s = ''
  s += `<rect x='26' y='26' width='468' height='288' rx='18' fill='#101820'/><rect x='26' y='26' width='468' height='288' rx='18' fill='none' stroke='#15171C' stroke-width='9'/>`
  s += `<rect x='46' y='46' width='428' height='248' fill='#233246'/>`
  s += `<circle cx='404' cy='104' r='30' fill='#F5C518'/><path d='M46 294 L170 186 L280 262 L368 198 L474 272 L474 294 Z' fill='#0F1B28'/>`
  s += windows(70, 120, 12, 5, 16, 20, 14, ['#FDE68A', '#E8F1F7'], 179)
  // 卧底人影+电话亭
  s += `<circle cx='196' cy='196' r='21' fill='#0B0F14'/><path d='M172 294 q2 -66 24 -66 q22 0 24 66 Z' fill='#0B0F14'/><rect x='300' y='176' width='54' height='118' fill='#B23A2E'/><rect x='310' y='190' width='34' height='58' fill='#FDE68A' opacity='0.85'/>`
  s += `<path d='M46 46 L196 46 L116 294 L46 294 Z' fill='rgba(255,255,255,0.13)'/>`
  s += `<circle cx='260' cy='170' r='44' fill='rgba(16,24,32,0.72)'/><path d='M246 142 L246 198 L296 170 Z' fill='#FFFFFF'/>`
  s += `<rect x='216' y='314' width='88' height='28' fill='#15171C'/><rect x='166' y='342' width='188' height='13' rx='6' fill='#15171C'/>`
  s += fiber(W, H, '#2F6BFF', 429, 64)
  return uri(W, H, s)
}
/** 避雷：撕票+洒落爆米花（透明） */
export function flopTicketArt(): string {
  const W = 760, H = 340; let s = ''
  s += `<g transform='rotate(-6 380 140)'><path d='M40 60 h680 v160 h-680 Z' fill='#F3EFE6'/><path d='M380 60 l-26 40 l34 34 l-30 40 l22 46' fill='none' stroke='#14121A' stroke-width='7'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='76' y='${92 + i * 32}' width='${210 - i * 34}' height='14' rx='7' fill='rgba(20,18,26,0.32)'/>`
  for (let i = 0; i < 18; i++) s += `<rect x='${470 + i * 12}' y='92' width='${i % 3 === 0 ? 6 : 3}' height='72' fill='#14121A'/>`
  s += `<circle cx='150' cy='140' r='52' fill='none' stroke='#E23B4E' stroke-width='7' opacity='0.85'/><line x1='112' y1='178' x2='188' y2='102' stroke='#E23B4E' stroke-width='9'/></g>`
  const rnd = seeded(181)
  for (let i = 0; i < 42; i++) s += `<circle cx='${r1(60 + rnd() * 640)}' cy='${r1(252 + rnd() * 76)}' r='${r1(8 + rnd() * 9)}' fill='#FFF3D6' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
  s += `<path d='M596 236 h92 l-14 92 h-64 Z' fill='#E23B4E' transform='rotate(24 642 282)'/>`
  s += fiber(W, H, '#E23B4E', 431, 64)
  return uri(W, H, s)
}

// ── nature B级补主体 ──
/** 沙丘细节：风纹/脚印/骆驼队/草丛（透明叠加） */
export function duneDetailArt(): string {
  const W = 1080, H = 1350; let s = ''; const rnd = seeded(191)
  for (let i = 0; i < 46; i++) { const y = 700 + rnd() * 560; s += `<path d='M${r1(rnd() * 500)} ${r1(y)} q${r1(140 + rnd() * 220)} ${r1(rnd() * 36 - 18)} ${r1(320 + rnd() * 340)} ${r1(rnd() * 24 - 12)}' fill='none' stroke='rgba(90,64,32,0.28)' stroke-width='${r1(2.4 + rnd() * 3)}'/>` }
  for (let i = 0; i < 22; i++) { const x = 180 + i * 34, y = 1180 - i * 17 + Math.sin(i) * 10; s += `<ellipse cx='${x}' cy='${r1(y)}' rx='15' ry='7' fill='rgba(90,64,32,0.4)' transform='rotate(-24 ${x} ${r1(y)})'/>` }
  const camel = (x: number, y: number, sc: number) => `<g transform='translate(${x} ${y}) scale(${sc})' fill='#4A3520'><ellipse cx='0' cy='0' rx='52' ry='26'/><path d='M-24 -18 q12 -26 30 -8 q16 -20 28 -2 l-6 16 h-46 Z'/><path d='M46 -14 q30 -34 44 -30 l8 14 q-22 4 -34 30 Z'/><path d='M-38 18 l-8 54 M-16 22 l4 50 M30 22 l-4 50 M46 16 l12 54' stroke='#4A3520' stroke-width='11' stroke-linecap='round'/><path d='M-52 -8 q-20 22 -12 48' fill='none' stroke='#4A3520' stroke-width='7'/></g>`
  s += camel(716, 838, 0.92) + camel(852, 872, 0.74) + camel(606, 876, 0.62)
  s += `<path d='M660 846 q60 26 128 30 M770 884 q44 18 76 16' fill='none' stroke='rgba(74,53,32,0.7)' stroke-width='3.4'/>`
  for (let i = 0; i < 30; i++) { const x = rnd() * W, y = 1020 + rnd() * 300; for (let j = 0; j < 6; j++) s += `<path d='M${r1(x)} ${r1(y)} q${r1((j - 2.5) * 9)} ${r1(-26 - rnd() * 22)} ${r1((j - 2.5) * 17)} ${r1(-42 - rnd() * 26)}' fill='none' stroke='#8A7A44' stroke-width='3.2'/>` }
  return uri(W, H, s)
}
/** 山野晨雾全景：三层脊+雾带+松+鸟（替代简笔山形） */
export function mountainMistArt(): string {
  const W = 1000, H = 1000; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#EEF7F2'/><circle cx='806' cy='168' r='62' fill='#F59E0B'/><circle cx='806' cy='168' r='92' fill='none' stroke='#F59E0B' stroke-width='3' opacity='0.4'/>`
  s += `<path d='M0 520 L190 330 L360 470 L540 300 L720 480 L880 360 L1000 460 L1000 1000 L0 1000 Z' fill='#7FA894'/>`
  for (const [x, y] of [[540, 300], [190, 330], [880, 360]] as [number, number][]) s += `<path d='M${x - 48} ${y + 54} L${x} ${y} L${x + 48} ${y + 54} L${x + 18} ${y + 40} L${x} ${y + 62} L${x - 20} ${y + 38} Z' fill='#FFFFFF' opacity='0.92'/>`
  s += `<path d='M0 660 L240 480 L470 640 L700 470 L1000 650 L1000 1000 L0 1000 Z' fill='#40786A'/>`
  s += `<path d='M0 820 L300 640 L560 800 L820 650 L1000 770 L1000 1000 L0 1000 Z' fill='#2F5D50'/>`
  const rnd = seeded(193)
  for (const [y0, op] of [[560, 0.5], [700, 0.42], [838, 0.36]] as [number, number][]) for (let i = 0; i < 7; i++) s += `<ellipse cx='${r1(80 + i * 145 + rnd() * 60)}' cy='${r1(y0 + rnd() * 36)}' rx='${r1(130 + rnd() * 110)}' ry='${r1(22 + rnd() * 18)}' fill='#FFFFFF' opacity='${op}'/>`
  for (let i = 0; i < 58; i++) { const x = rnd() * W, y = 700 + rnd() * 290; s += pine(x, y, 48 + rnd() * 92, pick(rnd, ['#1E3D33', '#2F5D50', '#40786A'])) }
  for (let i = 0; i < 9; i++) { const x = 120 + i * 62 + rnd() * 30, y = 120 + rnd() * 130, w = 20 + rnd() * 16; s += `<path d='M${r1(x - w)} ${r1(y)} Q${r1(x - w / 2)} ${r1(y - w * 0.62)} ${r1(x)} ${r1(y)} Q${r1(x + w / 2)} ${r1(y - w * 0.62)} ${r1(x + w)} ${r1(y)}' fill='none' stroke='#2F5D50' stroke-width='4' stroke-linecap='round'/>` }
  return uri(W, H, s)
}
/** 压制叶标本：叶脉/虫孔/胶带/缝线（替代轮廓叶） */
export function pressedLeafArt(): string {
  const W = 520, H = 680; let s = ''
  s += `<path d='M260 36 Q470 220 260 596 Q50 220 260 36 Z' fill='rgba(101,163,13,0.30)' stroke='#3F6212' stroke-width='7'/>`
  s += `<path d='M260 60 L260 640' stroke='#3F6212' stroke-width='6'/>`
  const rnd = seeded(197)
  for (let i = 0; i < 15; i++) { const y = 110 + i * 32, len = 150 * Math.sin(((y - 36) / 560) * Math.PI) + 24; s += `<path d='M260 ${y} Q${r1(260 - len * 0.55)} ${y + 26} ${r1(260 - len)} ${y + 58}' fill='none' stroke='#4D7C0F' stroke-width='3.6'/><path d='M260 ${y} Q${r1(260 + len * 0.55)} ${y + 26} ${r1(260 + len)} ${y + 58}' fill='none' stroke='#4D7C0F' stroke-width='3.6'/>`
    for (let j = 0; j < 5; j++) { const t = (j + 1) / 6; s += `<line x1='${r1(260 - len * t)}' y1='${r1(y + 44 * t)}' x2='${r1(260 - len * t - 20)}' y2='${r1(y + 44 * t + 22)}' stroke='rgba(77,124,15,0.6)' stroke-width='2.2'/><line x1='${r1(260 + len * t)}' y1='${r1(y + 44 * t)}' x2='${r1(260 + len * t + 20)}' y2='${r1(y + 44 * t + 22)}' stroke='rgba(77,124,15,0.6)' stroke-width='2.2'/>` } }
  for (let i = 0; i < 44; i++) { const a = rnd() * Math.PI * 2, rr = rnd() * 150; s += `<circle cx='${r1(260 + Math.cos(a) * rr)}' cy='${r1(320 + Math.sin(a) * rr * 1.7)}' r='${r1(1.8 + rnd() * 3.4)}' fill='rgba(63,98,18,0.4)'/>` }
  for (const [x, y, r] of [[188, 238, 13], [338, 392, 10], [232, 486, 8]] as [number, number, number][]) s += `<circle cx='${x}' cy='${y}' r='${r}' fill='#F4EFE2' stroke='#7A5E24' stroke-width='3'/>`
  for (const [x, y, rot] of [[150, 130, -28], [376, 520, 24]] as [number, number, number][]) s += `<rect x='${x - 58}' y='${y - 17}' width='116' height='34' fill='rgba(201,191,168,0.62)' transform='rotate(${rot} ${x} ${y})'/>`
  return uri(W, H, s)
}
/** 森林光：树干层+冠层+光束+蕨（替代简笔干） */
export function forestLightArt(): string {
  const W = 1000, H = 1000; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#0D241A'/>`
  const rnd = seeded(199)
  for (let i = 0; i < 90; i++) s += `<ellipse cx='${r1(rnd() * W)}' cy='${r1(rnd() * 330)}' rx='${r1(46 + rnd() * 90)}' ry='${r1(26 + rnd() * 44)}' fill='${pick(rnd, ['#173D2A', '#1E4A32', '#265C3E'])}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  for (const [x, w, c] of [[70, 64, '#08170F'], [238, 44, '#0F2A1C'], [452, 78, '#08170F'], [690, 48, '#0F2A1C'], [872, 68, '#08170F']] as [number, number, string][]) {
    s += `<path d='M${x} 1000 L${x + w * 0.24} 120 L${x + w * 0.76} 120 L${x + w} 1000 Z' fill='${c}'/>`
    for (let i = 0; i < 16; i++) s += `<path d='M${r1(x + 8 + rnd() * (w - 16))} ${r1(160 + rnd() * 800)} q${r1(rnd() * 16 - 8)} 60 ${r1(rnd() * 12 - 6)} 130' fill='none' stroke='rgba(190,242,100,0.16)' stroke-width='3'/>`
    s += `<path d='M${x + w / 2} 300 L${x - 90} 150 M${x + w / 2} 260 L${x + w + 96} 130' stroke='${c}' stroke-width='17' stroke-linecap='round'/>`
  }
  for (const [x, op] of [[300, 0.15], [560, 0.19], [790, 0.13]] as [number, number][]) s += `<path d='M${x} 0 L${x + 120} 0 L${x + 330} 1000 L${x + 60} 1000 Z' fill='#FEF9C3' opacity='${op}'/>`
  for (let i = 0; i < 80; i++) s += `<circle cx='${r1(240 + rnd() * 700)}' cy='${r1(rnd() * 900)}' r='${r1(1.8 + rnd() * 3.6)}' fill='#FEF9C3' opacity='${r1(0.2 + rnd() * 0.6)}'/>`
  const fern = (x: number, y: number, h: number) => { let g = ''; for (let i = 0; i < 11; i++) { const dx = (i - 5) * h * 0.17; g += `<path d='M${x} ${y} Q${r1(x + dx * 0.4)} ${r1(y - h * 0.66)} ${r1(x + dx)} ${r1(y - h)}' fill='none' stroke='#4ADE80' stroke-width='4.4'/>`; for (let j = 1; j < 6; j++) { const t = j / 6; g += `<line x1='${r1(x + dx * t)}' y1='${r1(y - h * t)}' x2='${r1(x + dx * t - 17)}' y2='${r1(y - h * t + 13)}' stroke='#4ADE80' stroke-width='2.6' opacity='0.8'/><line x1='${r1(x + dx * t)}' y1='${r1(y - h * t)}' x2='${r1(x + dx * t + 17)}' y2='${r1(y - h * t + 13)}' stroke='#4ADE80' stroke-width='2.6' opacity='0.8'/>` } } return g }
  s += fern(150, 990, 210) + fern(860, 990, 250) + fern(540, 1000, 160)
  s += `<path d='M0 1000 L0 936 Q500 892 1000 940 L1000 1000 Z' fill='#08170F'/>`
  return uri(W, H, s)
}
/** 海洋：三层浪+泡沫+鸥+帆船（替代同构波形） */
export function oceanWavesArt(): string {
  const W = 1000, H = 1000; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#E6F6F7'/><circle cx='822' cy='150' r='58' fill='#FBBF24'/><circle cx='822' cy='150' r='86' fill='none' stroke='#FBBF24' stroke-width='3' opacity='0.45'/>`
  const rnd = seeded(211)
  for (let i = 0; i < 8; i++) { const x = 110 + i * 74 + rnd() * 34, y = 104 + rnd() * 150, w = 22 + rnd() * 18; s += `<path d='M${r1(x - w)} ${r1(y)} Q${r1(x - w / 2)} ${r1(y - w * 0.66)} ${r1(x)} ${r1(y)} Q${r1(x + w / 2)} ${r1(y - w * 0.66)} ${r1(x + w)} ${r1(y)}' fill='none' stroke='#0E7490' stroke-width='4.6' stroke-linecap='round'/>` }
  const wave = (y: number, amp: number, c: string, op: number, seed: number) => {
    const r2 = seeded(seed); let d = `M0 ${y}`
    for (let x = 0; x <= W; x += 100) d += ` Q${x + 50} ${r1(y - amp - r2() * amp)} ${x + 100} ${r1(y + (r2() * 16 - 8))}`
    let g = `<path d='${d} L1000 1000 L0 1000 Z' fill='${c}' opacity='${op}'/>`
    for (let i = 0; i < 46; i++) g += `<circle cx='${r1(r2() * W)}' cy='${r1(y + r2() * 90)}' r='${r1(2.4 + r2() * 6)}' fill='#FFFFFF' opacity='${r1(0.3 + r2() * 0.6)}'/>`
    for (let i = 0; i < 26; i++) g += `<path d='M${r1(r2() * W)} ${r1(y + 30 + r2() * 150)} q34 -9 78 0' fill='none' stroke='rgba(255,255,255,0.55)' stroke-width='3.6'/>`
    return g
  }
  s += wave(560, 54, '#7DD3FC', 0.75, 213) + wave(680, 66, '#38A8C4', 0.88, 217) + wave(812, 78, '#0E7490', 1, 223)
  // 帆船
  s += `<path d='M676 646 L852 646 L818 686 L710 686 Z' fill='#5A4030'/><line x1='764' y1='646' x2='764' y2='470' stroke='#3A2A1A' stroke-width='8'/>`
  s += `<path d='M778 482 L778 632 L862 632 Z' fill='#FFFFFF'/><path d='M750 500 L750 632 L676 632 Z' fill='#FDE68A'/>`
  return uri(W, H, s)
}
/** 植物线描加粗版：右半枝条+花+叶脉（透明） */
export function bloomBranchArt(): string {
  const W = 1080, H = 1350; let s = ''
  const ink = '#3B372F', leaf = '#5C6B4A', petal = '#B4634A'
  s += `<path d='M760 1300 C730 1040 800 860 762 640 C736 486 792 330 748 150' fill='none' stroke='${ink}' stroke-width='9'/>`
  const leafShape = (x: number, y: number, len: number, ang: number) => {
    let g = `<g transform='rotate(${ang} ${x} ${y})'><path d='M${x} ${y} Q${x + len * 0.5} ${y - len * 0.36} ${x + len} ${y} Q${x + len * 0.5} ${y + len * 0.32} ${x} ${y} Z' fill='rgba(92,107,74,0.26)' stroke='${leaf}' stroke-width='6'/>`
    g += `<path d='M${x + 8} ${y} L${x + len - 10} ${y}' stroke='${leaf}' stroke-width='4.4'/>`
    for (let i = 1; i < 8; i++) { const lx = x + (len * i) / 8; g += `<path d='M${lx} ${y} l${len * 0.1} ${-len * 0.15} M${lx} ${y} l${len * 0.1} ${len * 0.14}' stroke='${leaf}' stroke-width='3.2' opacity='0.8'/>` }
    return g + '</g>'
  }
  s += leafShape(764, 1010, 268, -26) + leafShape(758, 1010, 248, 202) + leafShape(772, 790, 238, -40) + leafShape(752, 790, 222, 214) + leafShape(766, 572, 206, -20) + leafShape(754, 572, 192, 196) + leafShape(758, 382, 172, -34)
  const flower = (cx: number, cy: number, r: number) => {
    let g = ''
    for (let ring = 3; ring >= 1; ring--) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + ring * 0.42, px = cx + Math.cos(a) * r * ring * 0.32, py = cy + Math.sin(a) * r * ring * 0.32; g += `<ellipse cx='${r1(px)}' cy='${r1(py)}' rx='${r1(r * ring * 0.3)}' ry='${r1(r * ring * 0.19)}' fill='${ring === 3 ? petal : ring === 2 ? '#C98A6E' : '#E3B49C'}' stroke='${ink}' stroke-width='2.6' transform='rotate(${r1((a * 180) / Math.PI)} ${r1(px)} ${r1(py)})'/>` }
    g += `<circle cx='${cx}' cy='${cy}' r='${r1(r * 0.2)}' fill='#A98A4B' stroke='${ink}' stroke-width='2.6'/>`
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g += `<circle cx='${r1(cx + Math.cos(a) * r * 0.3)}' cy='${r1(cy + Math.sin(a) * r * 0.3)}' r='4.4' fill='#5A4326'/>` }
    return g
  }
  s += flower(748, 196, 104) + flower(928, 470, 66) + flower(566, 452, 58) + flower(902, 902, 52)
  const rnd = seeded(227)
  for (let i = 0; i < 36; i++) s += `<ellipse cx='${r1(420 + rnd() * 620)}' cy='${r1(120 + rnd() * 1120)}' rx='${r1(9 + rnd() * 12)}' ry='${r1(5 + rnd() * 7)}' fill='${petal}' opacity='${r1(0.3 + rnd() * 0.5)}' transform='rotate(${r1(rnd() * 180)} ${r1(420 + rnd() * 620)} ${r1(120 + rnd() * 1120)})'/>`
  return uri(W, H, s)
}
