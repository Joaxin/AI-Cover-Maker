// src/core/templates/_fx/artP6.ts
// 第6组 B 级打磨（game/pet/parenting/health/festival/course）+ 护颈弱卡重画。
// 每张一个可辨认主体、三层细节（远景/主体/前景点缀），颜色取自然色与
// 各模板默认 preset 同族（深底配深景、浅底配暖纸色物件），其余 preset
// 只换明暗冷暖不与插画打架。# 在 data URI 中统一编码为 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 纸面/夜空碎点纹理 */
function speck(w: number, h: number, n: number, color: string, op: number, seed: number, rMax = 2.6): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(rnd() * w)}' cy='${r1(rnd() * h)}' r='${r1(0.7 + rnd() * rMax)}' fill='${color}' opacity='${r1(op * (0.35 + rnd() * 0.65))}'/>`
  return s
}

/** 纸纹细点层（小幅插画补足细节密度） */
function tex(w: number, h: number, n: number, color: string, seed: number): string {
  const rnd = seeded(seed); let s = `<g fill='${color}' opacity='0.16'>`
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(rnd() * w)}' cy='${r1(rnd() * h)}' r='${r1(0.8 + rnd() * 1.7)}'/>`
  return s + '</g>'
}
/** 草叶丛 */
function grass(x: number, y: number, w: number, n: number, color: string, seed: number, hMax = 46): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const gx = x + rnd() * w, gh = hMax * (0.4 + rnd() * 0.6), lean = (rnd() - 0.5) * 26
    s += `<path d='M${r1(gx)} ${r1(y)} Q${r1(gx + lean * 0.3)} ${r1(y - gh * 0.6)} ${r1(gx + lean)} ${r1(y - gh)}' stroke='${color}' stroke-width='${r1(2 + rnd() * 2.4)}' fill='none' stroke-linecap='round' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  return s
}
/** 蒸汽卷 */
function steam(x: number, y: number, h: number, color: string, op: number, seed: number): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * h * 0.22 + (rnd() - 0.5) * 8, hh = h * (0.75 + rnd() * 0.4)
    s += `<path d='M${r1(x + dx)} ${r1(y)} C${r1(x + dx - h * 0.16)} ${r1(y - hh * 0.35)} ${r1(x + dx + h * 0.18)} ${r1(y - hh * 0.62)} ${r1(x + dx - h * 0.05)} ${r1(y - hh)}' stroke='${color}' stroke-width='${r1(4 + rnd() * 3)}' fill='none' stroke-linecap='round' opacity='${r1(op * (0.6 + rnd() * 0.4))}'/>`
  }
  return s
}
/** 五角星路径（评分用 SVG，不用符号字形） */
function star(cx: number, cy: number, r: number, fill: string, op = 1): string {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.46 : r
    d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)} `
  }
  return `<path d='${d}Z' fill='${fill}' opacity='${op}'/>`
}
/** 对勾（描边） */
function tick(cx: number, cy: number, s: number, color: string, w = 7): string {
  return `<path d='M${r1(cx - s * 0.5)} ${r1(cy)} L${r1(cx - s * 0.14)} ${r1(cy + s * 0.38)} L${r1(cx + s * 0.55)} ${r1(cy - s * 0.42)}' stroke='${color}' stroke-width='${w}' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
}
function cross(cx: number, cy: number, s: number, color: string, w = 7): string {
  return `<path d='M${r1(cx - s * 0.4)} ${r1(cy - s * 0.4)} L${r1(cx + s * 0.4)} ${r1(cy + s * 0.4)} M${r1(cx + s * 0.4)} ${r1(cy - s * 0.4)} L${r1(cx - s * 0.4)} ${r1(cy + s * 0.4)}' stroke='${color}' stroke-width='${w}' fill='none' stroke-linecap='round'/>`
}
/** 猫头：耳/条纹/眼/鼻/须/口套，r 为头半径 */
function catHead(cx: number, cy: number, r: number, fur: string, stripe: string, mood: 'open' | 'sleep' | 'smug' = 'open'): string {
  let s = ''
  s += `<path d='M${r1(cx - r * 0.82)} ${r1(cy - r * 0.55)} L${r1(cx - r * 0.95)} ${r1(cy - r * 1.28)} L${r1(cx - r * 0.28)} ${r1(cy - r * 0.92)} Z' fill='${fur}'/>`
  s += `<path d='M${r1(cx + r * 0.82)} ${r1(cy - r * 0.55)} L${r1(cx + r * 0.95)} ${r1(cy - r * 1.28)} L${r1(cx + r * 0.28)} ${r1(cy - r * 0.92)} Z' fill='${fur}'/>`
  s += `<path d='M${r1(cx - r * 0.78)} ${r1(cy - r * 0.66)} L${r1(cx - r * 0.84)} ${r1(cy - r * 1.08)} L${r1(cx - r * 0.42)} ${r1(cy - r * 0.86)} Z' fill='#F2A7A0' opacity='0.85'/>`
  s += `<path d='M${r1(cx + r * 0.78)} ${r1(cy - r * 0.66)} L${r1(cx + r * 0.84)} ${r1(cy - r * 1.08)} L${r1(cx + r * 0.42)} ${r1(cy - r * 0.86)} Z' fill='#F2A7A0' opacity='0.85'/>`
  s += `<ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(r)}' ry='${r1(r * 0.88)}' fill='${fur}'/>`
  s += `<ellipse cx='${r1(cx)}' cy='${r1(cy + r * 0.42)}' rx='${r1(r * 0.52)}' ry='${r1(r * 0.4)}' fill='#FFF6EA' opacity='0.9'/>`
  for (let i = -2; i <= 2; i++) s += `<path d='M${r1(cx + i * r * 0.24)} ${r1(cy - r * 0.86)} q${r1(i * r * 0.05)} ${r1(r * 0.2)} ${r1(i * r * 0.02)} ${r1(r * 0.34)}' stroke='${stripe}' stroke-width='${r1(r * 0.09)}' fill='none' stroke-linecap='round' opacity='0.75'/>`
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++)
    s += `<path d='M${r1(cx + sd * r * 0.92)} ${r1(cy + r * (0.02 + i * 0.2))} q${r1(-sd * r * 0.22)} ${r1(r * 0.05)} ${r1(-sd * r * 0.34)} ${r1(r * 0.02)}' stroke='${stripe}' stroke-width='${r1(r * 0.07)}' fill='none' stroke-linecap='round' opacity='0.6'/>`
  if (mood === 'sleep') {
    for (const sd of [-1, 1]) s += `<path d='M${r1(cx + sd * r * 0.52)} ${r1(cy - r * 0.08)} q${r1(sd * r * 0.16)} ${r1(r * 0.14)} ${r1(sd * r * 0.34)} 0' stroke='#33241C' stroke-width='${r1(r * 0.07)}' fill='none' stroke-linecap='round'/>`
  } else {
    for (const sd of [-1, 1]) {
      s += `<ellipse cx='${r1(cx + sd * r * 0.38)}' cy='${r1(cy - r * 0.12)}' rx='${r1(r * 0.13)}' ry='${r1(r * (mood === 'smug' ? 0.09 : 0.17))}' fill='#2E2018'/>`
      s += `<circle cx='${r1(cx + sd * r * 0.34)}' cy='${r1(cy - r * 0.18)}' r='${r1(r * 0.045)}' fill='#FFFFFF'/>`
    }
    if (mood === 'smug') for (const sd of [-1, 1]) s += `<path d='M${r1(cx + sd * r * 0.2)} ${r1(cy - r * 0.34)} q${r1(sd * r * 0.18)} ${r1(-r * 0.06)} ${r1(sd * r * 0.36)} ${r1(r * 0.04)}' stroke='#33241C' stroke-width='${r1(r * 0.06)}' fill='none' stroke-linecap='round'/>`
  }
  s += `<path d='M${r1(cx - r * 0.11)} ${r1(cy + r * 0.3)} L${r1(cx + r * 0.11)} ${r1(cy + r * 0.3)} L${r1(cx)} ${r1(cy + r * 0.44)} Z' fill='#D96A6A'/>`
  s += `<path d='M${r1(cx)} ${r1(cy + r * 0.44)} q0 ${r1(r * 0.12)} ${r1(-r * 0.16)} ${r1(r * 0.14)} M${r1(cx)} ${r1(cy + r * 0.44)} q0 ${r1(r * 0.12)} ${r1(r * 0.16)} ${r1(r * 0.14)}' stroke='#8A5A44' stroke-width='${r1(r * 0.05)}' fill='none' stroke-linecap='round'/>`
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++)
    s += `<path d='M${r1(cx + sd * r * 0.42)} ${r1(cy + r * (0.28 + i * 0.13))} L${r1(cx + sd * r * 1.18)} ${r1(cy + r * (0.14 + i * 0.2))}' stroke='#E8DCC8' stroke-width='${r1(Math.max(1.6, r * 0.03))}' stroke-linecap='round' opacity='0.9'/>`
  return s
}
/** 坐姿猫身（正面），groundY 为地面，h 为身高（不含头） */
function catSit(cx: number, groundY: number, h: number, fur: string, stripe: string): string {
  let s = `<ellipse cx='${r1(cx)}' cy='${r1(groundY + h * 0.03)}' rx='${r1(h * 0.52)}' ry='${r1(h * 0.09)}' fill='#000000' opacity='0.14'/>`
  // 尾巴绕到身前
  s += `<path d='M${r1(cx + h * 0.4)} ${r1(groundY - h * 0.1)} Q${r1(cx + h * 0.72)} ${r1(groundY - h * 0.34)} ${r1(cx + h * 0.58)} ${r1(groundY - h * 0.72)}' stroke='${fur}' stroke-width='${r1(h * 0.15)}' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${r1(cx + h * (0.52 + i * 0.05))} ${r1(groundY - h * (0.3 + i * 0.16))} l${r1(h * 0.13)} ${r1(h * 0.05)}' stroke='${stripe}' stroke-width='${r1(h * 0.05)}' stroke-linecap='round' opacity='0.7'/>`
  s += `<path d='M${r1(cx - h * 0.46)} ${r1(groundY)} Q${r1(cx - h * 0.5)} ${r1(groundY - h * 0.72)} ${r1(cx - h * 0.24)} ${r1(groundY - h * 0.98)} L${r1(cx + h * 0.24)} ${r1(groundY - h * 0.98)} Q${r1(cx + h * 0.5)} ${r1(groundY - h * 0.72)} ${r1(cx + h * 0.46)} ${r1(groundY)} Q${r1(cx)} ${r1(groundY + h * 0.05)} ${r1(cx - h * 0.46)} ${r1(groundY)} Z' fill='${fur}'/>`
  s += `<ellipse cx='${r1(cx)}' cy='${r1(groundY - h * 0.42)}' rx='${r1(h * 0.27)}' ry='${r1(h * 0.4)}' fill='#FFF6EA' opacity='0.85'/>`
  for (const sd of [-1, 1]) {
    s += `<path d='M${r1(cx + sd * h * 0.2)} ${r1(groundY - h * 0.62)} L${r1(cx + sd * h * 0.2)} ${r1(groundY - h * 0.06)}' stroke='${fur}' stroke-width='${r1(h * 0.17)}' stroke-linecap='round'/>`
    s += `<ellipse cx='${r1(cx + sd * h * 0.2)}' cy='${r1(groundY - h * 0.03)}' rx='${r1(h * 0.14)}' ry='${r1(h * 0.07)}' fill='#FFF6EA'/>`
    for (let i = -1; i <= 1; i++) s += `<path d='M${r1(cx + sd * h * 0.2 + i * h * 0.06)} ${r1(groundY - h * 0.075)} v${r1(h * 0.05)}' stroke='${stripe}' stroke-width='${r1(h * 0.025)}' stroke-linecap='round' opacity='0.7'/>`
    for (let i = 0; i < 3; i++) s += `<path d='M${r1(cx + sd * h * 0.44)} ${r1(groundY - h * (0.3 + i * 0.22))} q${r1(-sd * h * 0.14)} ${r1(h * 0.04)} ${r1(-sd * h * 0.2)} 0' stroke='${stripe}' stroke-width='${r1(h * 0.05)}' fill='none' stroke-linecap='round' opacity='0.55'/>`
  }
  return s
}
/** 树：干 + 分枝 + 叶团 */
function tree(x: number, groundY: number, h: number, leaf: string, leaf2: string, seed: number, trunk = '#5A4030'): string {
  const rnd = seeded(seed); let s = ''
  s += `<path d='M${r1(x - h * 0.045)} ${r1(groundY)} Q${r1(x - h * 0.02)} ${r1(groundY - h * 0.5)} ${r1(x - h * 0.015)} ${r1(groundY - h * 0.72)} L${r1(x + h * 0.03)} ${r1(groundY - h * 0.72)} Q${r1(x + h * 0.035)} ${r1(groundY - h * 0.45)} ${r1(x + h * 0.055)} ${r1(groundY)} Z' fill='${trunk}'/>`
  for (let i = 0; i < 5; i++) {
    const sd = i % 2 ? 1 : -1, by = groundY - h * (0.52 + i * 0.09)
    s += `<path d='M${r1(x)} ${r1(by)} Q${r1(x + sd * h * 0.14)} ${r1(by - h * 0.1)} ${r1(x + sd * h * (0.2 + rnd() * 0.12))} ${r1(by - h * (0.16 + rnd() * 0.1))}' stroke='${trunk}' stroke-width='${r1(h * 0.028)}' fill='none' stroke-linecap='round'/>`
  }
  for (let i = 0; i < 18; i++) {
    const a = rnd() * Math.PI * 2, rr = rnd() * h * 0.3
    const lx = x + Math.cos(a) * rr * 1.25, ly = groundY - h * 0.86 + Math.sin(a) * rr * 0.72
    s += `<ellipse cx='${r1(lx)}' cy='${r1(ly)}' rx='${r1(h * (0.07 + rnd() * 0.09))}' ry='${r1(h * (0.05 + rnd() * 0.06))}' fill='${i % 3 ? leaf : leaf2}' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
  }
  for (let i = 0; i < 9; i++) {
    const lx = x + (rnd() - 0.5) * h * 0.62, ly = groundY - h * 0.86 + (rnd() - 0.5) * h * 0.36
    s += `<path d='M${r1(lx)} ${r1(ly)} q${r1(h * 0.03)} ${r1(-h * 0.035)} ${r1(h * 0.06)} 0 q${r1(-h * 0.03)} ${r1(h * 0.03)} ${r1(-h * 0.06)} 0' fill='${leaf2}' opacity='0.8'/>`
  }
  return s
}
/** 灯笼：灯骨竖纹 + 上下盖 + 穗 */
function lantern(x: number, y: number, w: number, h: number, body: string, rib: string): string {
  const cx = x + w / 2; let s = ''
  s += `<ellipse cx='${r1(cx)}' cy='${r1(y + h / 2)}' rx='${r1(w * 0.72)}' ry='${r1(h * 0.62)}' fill='${body}' opacity='0.16'/>`
  s += `<path d='M${r1(cx)} ${r1(y - h * 0.16)} v${r1(h * 0.1)}' stroke='#3A2A1C' stroke-width='${r1(w * 0.045)}' stroke-linecap='round'/>`
  s += `<rect x='${r1(cx - w * 0.2)}' y='${r1(y - h * 0.07)}' width='${r1(w * 0.4)}' height='${r1(h * 0.09)}' rx='${r1(w * 0.03)}' fill='#8C5A2B'/>`
  s += `<path d='M${r1(x)} ${r1(y + h * 0.16)} Q${r1(x)} ${r1(y)} ${r1(cx)} ${r1(y)} Q${r1(x + w)} ${r1(y)} ${r1(x + w)} ${r1(y + h * 0.16)} L${r1(x + w)} ${r1(y + h * 0.84)} Q${r1(x + w)} ${r1(y + h)} ${r1(cx)} ${r1(y + h)} Q${r1(x)} ${r1(y + h)} ${r1(x)} ${r1(y + h * 0.84)} Z' fill='${body}'/>`
  for (let i = -2; i <= 2; i++) {
    const rx = cx + i * w * 0.19, bulge = w * 0.1 * (1 - Math.abs(i) / 4)
    s += `<path d='M${r1(rx)} ${r1(y + h * 0.03)} Q${r1(rx + Math.sign(i) * bulge)} ${r1(y + h * 0.5)} ${r1(rx)} ${r1(y + h * 0.97)}' stroke='${rib}' stroke-width='${r1(w * 0.028)}' fill='none' opacity='0.55'/>`
  }
  for (const t of [0.3, 0.68]) s += `<path d='M${r1(x + w * 0.04)} ${r1(y + h * t)} Q${r1(cx)} ${r1(y + h * (t + 0.045))} ${r1(x + w * 0.96)} ${r1(y + h * t)}' stroke='${rib}' stroke-width='${r1(w * 0.02)}' fill='none' opacity='0.4'/>`
  s += `<ellipse cx='${r1(cx - w * 0.2)}' cy='${r1(y + h * 0.34)}' rx='${r1(w * 0.16)}' ry='${r1(h * 0.22)}' fill='#FFF3D6' opacity='0.5'/>`
  s += `<rect x='${r1(cx - w * 0.2)}' y='${r1(y + h * 0.98)}' width='${r1(w * 0.4)}' height='${r1(h * 0.09)}' rx='${r1(w * 0.03)}' fill='#8C5A2B'/>`
  for (let i = -2; i <= 2; i++) s += `<path d='M${r1(cx + i * w * 0.07)} ${r1(y + h * 1.07)} q${r1(i * w * 0.02)} ${r1(h * 0.14)} ${r1(i * w * 0.045)} ${r1(h * 0.26)}' stroke='#C8462B' stroke-width='${r1(w * 0.032)}' fill='none' stroke-linecap='round'/>`
  return s
}
/** 人物（正面站/坐通用上半身+腿），h 为总高，groundY 地面 */
function person(cx: number, groundY: number, h: number, skin: string, hair: string, top: string, bottom: string, bun = true): string {
  const headR = h * 0.105, headY = groundY - h + headR
  let s = `<ellipse cx='${r1(cx)}' cy='${r1(groundY + h * 0.015)}' rx='${r1(h * 0.24)}' ry='${r1(h * 0.035)}' fill='#000000' opacity='0.14'/>`
  for (const sd of [-1, 1]) {
    s += `<path d='M${r1(cx + sd * h * 0.07)} ${r1(groundY - h * 0.44)} L${r1(cx + sd * h * 0.1)} ${r1(groundY - h * 0.03)}' stroke='${bottom}' stroke-width='${r1(h * 0.105)}' stroke-linecap='round'/>`
    s += `<ellipse cx='${r1(cx + sd * h * 0.115)}' cy='${r1(groundY - h * 0.012)}' rx='${r1(h * 0.075)}' ry='${r1(h * 0.028)}' fill='#3A3230'/>`
  }
  s += `<path d='M${r1(cx - h * 0.17)} ${r1(groundY - h * 0.42)} Q${r1(cx - h * 0.19)} ${r1(groundY - h * 0.74)} ${r1(cx - h * 0.1)} ${r1(groundY - h * 0.8)} L${r1(cx + h * 0.1)} ${r1(groundY - h * 0.8)} Q${r1(cx + h * 0.19)} ${r1(groundY - h * 0.74)} ${r1(cx + h * 0.17)} ${r1(groundY - h * 0.42)} Q${r1(cx)} ${r1(groundY - h * 0.38)} ${r1(cx - h * 0.17)} ${r1(groundY - h * 0.42)} Z' fill='${top}'/>`
  s += `<path d='M${r1(cx - h * 0.055)} ${r1(groundY - h * 0.8)} Q${r1(cx)} ${r1(groundY - h * 0.745)} ${r1(cx + h * 0.055)} ${r1(groundY - h * 0.8)} L${r1(cx + h * 0.04)} ${r1(groundY - h * 0.83)} L${r1(cx - h * 0.04)} ${r1(groundY - h * 0.83)} Z' fill='${skin}'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${r1(cx - h * 0.13)} ${r1(groundY - h * (0.52 + i * 0.09))} Q${r1(cx)} ${r1(groundY - h * (0.5 + i * 0.09))} ${r1(cx + h * 0.13)} ${r1(groundY - h * (0.52 + i * 0.09))}' stroke='#000000' stroke-width='${r1(h * 0.012)}' fill='none' opacity='0.14'/>`
  s += `<circle cx='${r1(cx)}' cy='${r1(headY)}' r='${r1(headR)}' fill='${skin}'/>`
  s += `<path d='M${r1(cx - headR)} ${r1(headY + headR * 0.1)} Q${r1(cx - headR * 1.02)} ${r1(headY - headR * 1.05)} ${r1(cx)} ${r1(headY - headR * 1.08)} Q${r1(cx + headR * 1.02)} ${r1(headY - headR * 1.05)} ${r1(cx + headR)} ${r1(headY + headR * 0.1)} Q${r1(cx + headR * 0.55)} ${r1(headY - headR * 0.42)} ${r1(cx)} ${r1(headY - headR * 0.38)} Q${r1(cx - headR * 0.55)} ${r1(headY - headR * 0.42)} ${r1(cx - headR)} ${r1(headY + headR * 0.1)} Z' fill='${hair}'/>`
  if (bun) s += `<circle cx='${r1(cx + headR * 0.55)}' cy='${r1(headY - headR * 1.02)}' r='${r1(headR * 0.42)}' fill='${hair}'/>`
  for (const sd of [-1, 1]) {
    s += `<circle cx='${r1(cx + sd * headR * 0.36)}' cy='${r1(headY + headR * 0.08)}' r='${r1(headR * 0.09)}' fill='#33241C'/>`
    s += `<ellipse cx='${r1(cx + sd * headR * 0.62)}' cy='${r1(headY + headR * 0.42)}' rx='${r1(headR * 0.2)}' ry='${r1(headR * 0.13)}' fill='#F2A7A0' opacity='0.55'/>`
  }
  s += `<path d='M${r1(cx - headR * 0.24)} ${r1(headY + headR * 0.48)} Q${r1(cx)} ${r1(headY + headR * 0.66)} ${r1(cx + headR * 0.24)} ${r1(headY + headR * 0.48)}' stroke='#8A5A44' stroke-width='${r1(headR * 0.09)}' fill='none' stroke-linecap='round'/>`
  return s
}
/** 手臂：肩→肘→手，袖色+肤色手 */
function arm(x1: number, y1: number, mx: number, my: number, x2: number, y2: number, w: number, sleeve: string, skin: string): string {
  return `<path d='M${r1(x1)} ${r1(y1)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}' stroke='${sleeve}' stroke-width='${r1(w)}' fill='none' stroke-linecap='round'/><circle cx='${r1(x2)}' cy='${r1(y2)}' r='${r1(w * 0.52)}' fill='${skin}'/>`
}
/** 木纹横线 */
function wood(x: number, y: number, w: number, h: number, color: string, seed: number, rows = 5): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < rows; i++) {
    const yy = y + (h * (i + 0.5)) / rows
    s += `<path d='M${r1(x)} ${r1(yy)} Q${r1(x + w * 0.3)} ${r1(yy + (rnd() - 0.5) * 7)} ${r1(x + w * 0.62)} ${r1(yy)} T${r1(x + w)} ${r1(yy + (rnd() - 0.5) * 5)}' stroke='${color}' stroke-width='2.2' fill='none' opacity='${r1(0.3 + rnd() * 0.4)}'/>`
  }
  return s
}
/** 蛋糕：两层 + 奶油滴 + 蜡烛 */
function cake(cx: number, baseY: number, w: number, c1: string, c2: string, candles = 3): string {
  const h1 = w * 0.34, h2 = w * 0.3, w2 = w * 0.72; let s = ''
  s += `<ellipse cx='${r1(cx)}' cy='${r1(baseY + w * 0.045)}' rx='${r1(w * 0.58)}' ry='${r1(w * 0.07)}' fill='#E8DCC8'/>`
  s += `<ellipse cx='${r1(cx)}' cy='${r1(baseY + w * 0.03)}' rx='${r1(w * 0.5)}' ry='${r1(w * 0.055)}' fill='#FFFDF6'/>`
  s += `<rect x='${r1(cx - w / 2)}' y='${r1(baseY - h1)}' width='${r1(w)}' height='${r1(h1)}' rx='${r1(w * 0.05)}' fill='${c1}'/>`
  s += `<rect x='${r1(cx - w2 / 2)}' y='${r1(baseY - h1 - h2)}' width='${r1(w2)}' height='${r1(h2)}' rx='${r1(w * 0.045)}' fill='${c2}'/>`
  for (const [yy, ww, cc] of [[baseY - h1, w, '#FFF6EA'], [baseY - h1 - h2, w2, '#FFF6EA']] as const) {
    let d = `M${r1(cx - ww / 2)} ${r1(yy)} L${r1(cx + ww / 2)} ${r1(yy)} L${r1(cx + ww / 2)} ${r1(yy + w * 0.055)}`
    for (let i = 6; i >= 0; i--) { const px = cx - ww / 2 + (ww * i) / 6; d += ` Q${r1(px + ww / 24)} ${r1(yy + w * (0.1 + (i % 2) * 0.045))} ${r1(px)} ${r1(yy + w * 0.055)}` }
    s += `<path d='${d} Z' fill='${cc}'/>`
  }
  const rnd = seeded(7)
  for (let i = 0; i < 26; i++) {
    const px = cx + (rnd() - 0.5) * w * 0.88, py = baseY - h1 * (0.15 + rnd() * 0.6)
    s += `<rect x='${r1(px)}' y='${r1(py)}' width='${r1(w * 0.045)}' height='${r1(w * 0.016)}' rx='${r1(w * 0.008)}' fill='${['#E4572E', '#2A9D8F', '#E9B949', '#C2557E'][i % 4]}' transform='rotate(${r1(rnd() * 120 - 60)} ${r1(px)} ${r1(py)})'/>`
  }
  for (let i = 0; i < candles; i++) {
    const px = cx + (i - (candles - 1) / 2) * w * 0.24, top = baseY - h1 - h2
    s += `<rect x='${r1(px - w * 0.022)}' y='${r1(top - w * 0.2)}' width='${r1(w * 0.044)}' height='${r1(w * 0.2)}' rx='${r1(w * 0.012)}' fill='${['#E4572E', '#2A9D8F', '#E9B949'][i % 3]}'/>`
    for (let j = 0; j < 3; j++) s += `<path d='M${r1(px - w * 0.022)} ${r1(top - w * (0.16 - j * 0.055))} l${r1(w * 0.044)} ${r1(-w * 0.03)}' stroke='#FFF6EA' stroke-width='${r1(w * 0.014)}'/>`
    s += `<path d='M${r1(px)} ${r1(top - w * 0.34)} Q${r1(px + w * 0.045)} ${r1(top - w * 0.26)} ${r1(px)} ${r1(top - w * 0.21)} Q${r1(px - w * 0.045)} ${r1(top - w * 0.26)} ${r1(px)} ${r1(top - w * 0.34)} Z' fill='#F6A93B'/>`
    s += `<path d='M${r1(px)} ${r1(top - w * 0.3)} Q${r1(px + w * 0.022)} ${r1(top - w * 0.255)} ${r1(px)} ${r1(top - w * 0.225)} Q${r1(px - w * 0.022)} ${r1(top - w * 0.255)} ${r1(px)} ${r1(top - w * 0.3)} Z' fill='#FDE68A'/>`
  }
  for (let i = 0; i < 5; i++) {
    const px = cx + (i - 2) * w * 0.17, py = baseY - h1 - h2 + w * 0.015
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(w * 0.038)}' fill='#C23B4E'/><circle cx='${r1(px - w * 0.013)}' cy='${r1(py - w * 0.013)}' r='${r1(w * 0.012)}' fill='#F2A7A0'/>`
  }
  return s
}

// ── game ──────────────────────────────────────────────────────────────
/** 实况：沼泽回廊实机画面——石柱回廊、毒沼、主角持盾、雾与萤火 */
export function gameLiveArt(): string {
  const W = 608, H = 408; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#101C1A'/>`
  s += speck(W, 200, 70, '#BFE3D0', 0.5, 11, 1.8)
  // 远景拱门回廊
  for (let i = 0; i < 4; i++) {
    const x = 30 + i * 150, sc = 1 - i * 0.1
    s += `<path d='M${x} 300 L${x} ${r1(300 - 190 * sc)} Q${x + 55} ${r1(300 - 250 * sc)} ${x + 110} ${r1(300 - 190 * sc)} L${x + 110} 300 L${x + 84} 300 L${x + 84} ${r1(300 - 170 * sc)} Q${x + 55} ${r1(300 - 212 * sc)} ${x + 26} ${r1(300 - 170 * sc)} L${x + 26} 300 Z' fill='${i % 2 ? '#1C2E2A' : '#223832'}'/>`
  }
  // 石柱（近景左右）+ 苔与裂纹
  for (const px of [8, 540]) {
    s += `<rect x='${px}' y='30' width='60' height='290' fill='#2C3A36'/><rect x='${px - 6}' y='18' width='72' height='26' fill='#36463F'/><rect x='${px - 6}' y='300' width='72' height='24' fill='#36463F'/>`
    for (let i = 0; i < 5; i++) s += `<path d='M${px + 8 + i * 12} 44 v268' stroke='#1C2824' stroke-width='3' opacity='0.7'/>`
    const rnd = seeded(px)
    for (let i = 0; i < 16; i++) s += `<ellipse cx='${r1(px + rnd() * 60)}' cy='${r1(60 + rnd() * 240)}' rx='${r1(4 + rnd() * 10)}' ry='${r1(2.5 + rnd() * 5)}' fill='#3E6B4A' opacity='${r1(0.4 + rnd() * 0.5)}'/>`
    s += `<path d='M${px + 14} 90 l16 34 l-10 30 l18 40' stroke='#141E1A' stroke-width='3' fill='none'/>`
  }
  // 沼泽水面 + 倒影波纹 + 睡莲
  s += `<path d='M0 300 Q180 282 340 298 T608 292 L608 408 L0 408 Z' fill='#17352C'/>`
  const rnd = seeded(23)
  for (let i = 0; i < 42; i++) {
    const x = rnd() * W, y = 306 + rnd() * 92
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(14 + rnd() * 30)} ${r1(-3 - rnd() * 4)} ${r1(34 + rnd() * 52)} 0' stroke='${i % 3 ? '#3E7A63' : '#7FC8A9'}' stroke-width='${r1(2 + rnd() * 2)}' fill='none' opacity='${r1(0.3 + rnd() * 0.5)}' stroke-linecap='round'/>`
  }
  for (const [lx, ly, lr] of [[120, 356, 34], [470, 372, 42], [392, 332, 24], [196, 386, 28]] as const) {
    s += `<path d='M${lx} ${ly} L${lx + lr} ${ly - lr * 0.32} A${lr} ${r1(lr * 0.42)} 0 1 0 ${lx + lr * 0.7} ${ly + lr * 0.34} Z' fill='#2E6B4F'/>`
    s += `<circle cx='${lx - lr * 0.2}' cy='${ly - lr * 0.18}' r='${r1(lr * 0.16)}' fill='#F2A7C3'/>`
  }
  s += grass(60, 316, 480, 46, '#3E7A55', 31, 52)
  // 石板路
  for (let i = 0; i < 5; i++) {
    const x = 218 + i * 8, y = 398 - i * 22, w = 190 - i * 26
    s += `<path d='M${x} ${y} L${x + w} ${y - 4} L${x + w - 14} ${y - 18} L${x + 12} ${y - 15} Z' fill='${i % 2 ? '#3A4A44' : '#44554E'}'/>`
    s += `<path d='M${x + 14} ${y - 6} h${w - 40}' stroke='#26332E' stroke-width='2.5' opacity='0.8'/>`
  }
  // 主角：斗篷 + 盾 + 剑，站在石板上
  const hx = 304, hy = 318
  s += `<ellipse cx='${hx}' cy='${hy + 4}' rx='52' ry='10' fill='#000000' opacity='0.35'/>`
  s += `<path d='M${hx - 34} ${hy} Q${hx - 44} ${hy - 96} ${hx - 16} ${hy - 128} L${hx + 20} ${hy - 128} Q${hx + 46} ${hy - 92} ${hx + 36} ${hy} Q${hx} ${hy - 14} ${hx - 34} ${hy} Z' fill='#274156'/>`
  s += `<path d='M${hx - 34} ${hy} Q${hx - 44} ${hy - 96} ${hx - 16} ${hy - 128} L${hx - 2} ${hy - 128} Q${hx - 16} ${hy - 70} ${hx - 12} ${hy - 6} Z' fill='#1C3042'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${hx - 26 + i * 16} ${hy - 8} q4 -52 ${-2 + i * 3} -104' stroke='#16283A' stroke-width='3' fill='none' opacity='0.8'/>`
  s += `<circle cx='${hx + 2}' cy='${hy - 142}' r='21' fill='#E8B48C'/>`
  s += `<path d='M${hx - 20} ${hy - 140} Q${hx - 22} ${hy - 166} ${hx + 2} ${hy - 167} Q${hx + 26} ${hy - 166} ${hx + 24} ${hy - 138} Q${hx + 12} ${hy - 152} ${hx + 2} ${hy - 151} Q${hx - 10} ${hy - 152} ${hx - 20} ${hy - 140} Z' fill='#3A2A20'/>`
  s += `<path d='M${hx - 22} ${hy - 118} h52 l-4 16 h-44 Z' fill='#8C5A2B'/>`
  // 盾（左手）
  s += `<path d='M${hx - 78} ${hy - 118} Q${hx - 46} ${hy - 130} ${hx - 14} ${hy - 118} L${hx - 16} ${hy - 62} Q${hx - 30} ${hy - 34} ${hx - 46} ${hy - 26} Q${hx - 62} ${hy - 34} ${hx - 76} ${hy - 62} Z' fill='#7A4A2E'/>`
  s += `<path d='M${hx - 70} ${hy - 112} Q${hx - 46} ${hy - 121} ${hx - 22} ${hy - 112} L${hx - 24} ${hy - 64} Q${hx - 34} ${hy - 42} ${hx - 46} ${hy - 36} Q${hx - 58} ${hy - 42} ${hx - 68} ${hy - 64} Z' fill='none' stroke='#C9A86A' stroke-width='4'/>`
  s += `<circle cx='${hx - 46}' cy='${hy - 82}' r='11' fill='#C9A86A'/><circle cx='${hx - 46}' cy='${hy - 82}' r='5' fill='#8C5A2B'/>`
  for (let i = 0; i < 6; i++) s += `<circle cx='${hx - 70 + i * 10}' cy='${hy - 114 + Math.abs(i - 2.5) * 2}' r='2.6' fill='#E8D9B0'/>`
  // 剑（右手下垂）
  s += `<path d='M${hx + 40} ${hy - 96} L${hx + 76} ${hy - 30}' stroke='#D8E2EA' stroke-width='9' stroke-linecap='round'/>`
  s += `<path d='M${hx + 40} ${hy - 96} L${hx + 76} ${hy - 30}' stroke='#8FA6B5' stroke-width='3' stroke-linecap='round'/>`
  s += `<path d='M${hx + 30} ${hy - 104} l20 12' stroke='#C9A86A' stroke-width='7' stroke-linecap='round'/><circle cx='${hx + 38}' cy='${hy - 98}' r='8' fill='#E8B48C'/>`
  // 雾带 + 萤火
  for (let i = 0; i < 5; i++) s += `<ellipse cx='${90 + i * 115}' cy='${286 + (i % 2) * 26}' rx='95' ry='17' fill='#CFE8DC' opacity='${0.1 + (i % 3) * 0.04}'/>`
  const fr = seeded(41)
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(50 + fr() * 510)}' cy='${r1(90 + fr() * 220)}' r='${r1(2 + fr() * 2.6)}' fill='#F6D98A' opacity='${r1(0.45 + fr() * 0.55)}'/>`
  return uri(W, H, s)
}
/** 攻略：三号 Boss 本体——沼泽巨蛙兽，头顶王冠苔、背刺、蹼爪 */
export function gameGuideArt(): string {
  const W = 640, H = 640; let s = ''
  s += speck(W, H, 90, '#8C7B62', 0.35, 13, 2.2)
  // 沼泽地面
  s += `<ellipse cx='320' cy='520' rx='272' ry='74' fill='#33523F' opacity='0.9'/>`
  s += `<ellipse cx='320' cy='512' rx='232' ry='58' fill='#3E6B4F'/>`
  const rnd = seeded(17)
  for (let i = 0; i < 34; i++) {
    const x = 90 + rnd() * 460, y = 478 + rnd() * 84
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(16 + rnd() * 26)} ${r1(-4 - rnd() * 4)} ${r1(40 + rnd() * 44)} 0' stroke='#7FC8A9' stroke-width='2.6' fill='none' opacity='${r1(0.3 + rnd() * 0.45)}' stroke-linecap='round'/>`
  }
  s += grass(70, 540, 500, 60, '#4A7A55', 19, 66)
  // 背刺（身后）
  for (let i = 0; i < 7; i++) {
    const x = 168 + i * 50, hgt = 96 + Math.sin((i / 6) * Math.PI) * 92
    s += `<path d='M${x} 330 Q${x + 12} ${330 - hgt} ${x + 30} ${322 - hgt} Q${x + 34} ${330 - hgt * 0.4} ${x + 44} 336 Z' fill='${i % 2 ? '#5A4632' : '#6B543C'}'/>`
    s += `<path d='M${x + 18} 330 Q${x + 24} ${330 - hgt * 0.6} ${x + 29} ${326 - hgt * 0.92}' stroke='#3E2F20' stroke-width='3.5' fill='none' opacity='0.7'/>`
  }
  // 身体
  s += `<path d='M132 486 Q118 330 226 268 Q320 218 418 268 Q524 330 508 486 Q320 536 132 486 Z' fill='#4A7A4E'/>`
  s += `<path d='M132 486 Q118 330 226 268 Q268 244 320 238 Q252 300 238 486 Q180 494 132 486 Z' fill='#3E6B42' opacity='0.8'/>`
  s += `<ellipse cx='320' cy='428' rx='128' ry='86' fill='#D8CFA8'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${232 + i * 8} ${392 + i * 30} Q320 ${412 + i * 30} ${408 - i * 8} ${392 + i * 30}' stroke='#B4A67E' stroke-width='4' fill='none' opacity='0.8'/>`
  // 疣点与苔斑
  for (let i = 0; i < 46; i++) {
    const x = 150 + rnd() * 340, y = 262 + rnd() * 210
    if (Math.abs(x - 320) < 120 && y > 360) continue
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(3 + rnd() * 8)}' fill='${i % 3 ? '#5E8F5A' : '#6B9A52'}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  // 前肢 + 蹼爪
  for (const sd of [-1, 1]) {
    const sx = 320 + sd * 168
    s += `<path d='M${sx} 400 Q${sx + sd * 66} 452 ${sx + sd * 58} 512' stroke='#4A7A4E' stroke-width='54' fill='none' stroke-linecap='round'/>`
    for (let i = -1; i <= 1; i++) {
      s += `<path d='M${sx + sd * 58} 512 Q${sx + sd * 58 + i * 34} 540 ${sx + sd * 58 + i * 46} 556' stroke='#4A7A4E' stroke-width='21' fill='none' stroke-linecap='round'/>`
      s += `<circle cx='${sx + sd * 58 + i * 46}' cy='558' r='12' fill='#5E8F5A'/>`
    }
    s += `<path d='M${sx + sd * 30} 430 q${sd * 22} 30 ${sd * 18} 66' stroke='#35603A' stroke-width='5' fill='none' opacity='0.7'/>`
  }
  // 头：宽嘴、獠牙、眼梗
  s += `<ellipse cx='320' cy='262' rx='158' ry='96' fill='#558552'/>`
  s += `<path d='M188 300 Q320 372 452 300 Q440 356 320 364 Q200 356 188 300 Z' fill='#7A3B3B'/>`
  for (let i = 0; i < 7; i++) {
    const x = 216 + i * 35
    s += `<path d='M${x} 322 l13 30 l13 -30 Q${x + 13} 330 ${x} 322 Z' fill='#F2EAD2'/>`
  }
  for (const sd of [-1, 1]) s += `<path d='M${320 + sd * 118} 318 l${sd * 8} -52 l${sd * 26} 44 Q${320 + sd * 132} 326 ${320 + sd * 118} 318 Z' fill='#F2EAD2'/>`
  s += `<path d='M196 292 Q320 344 444 292' stroke='#2E4A30' stroke-width='7' fill='none' stroke-linecap='round'/>`
  for (const sd of [-1, 1]) {
    const ex = 320 + sd * 92
    s += `<path d='M${ex} 226 Q${ex + sd * 8} 178 ${ex + sd * 4} 148' stroke='#4A7A4E' stroke-width='30' fill='none' stroke-linecap='round'/>`
    s += `<circle cx='${ex + sd * 4}' cy='140' r='37' fill='#E9B949'/>`
    s += `<ellipse cx='${ex + sd * 4}' cy='140' rx='13' ry='27' fill='#241A10'/>`
    s += `<circle cx='${ex - 8}' cy='126' r='8' fill='#FFF6DE'/>`
    s += `<path d='M${ex - 40} 118 Q${ex} 92 ${ex + 42} 116' stroke='#35603A' stroke-width='11' fill='none' stroke-linecap='round'/>`
  }
  for (const sd of [-1, 1]) s += `<ellipse cx='${320 + sd * 40}' cy='252' rx='11' ry='7' fill='#2E4A30'/>`
  // 头顶苔冠 + 小花
  for (let i = 0; i < 18; i++) {
    const x = 238 + rnd() * 164, y = 186 + rnd() * 26
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(12 + rnd() * 20)}' ry='${r1(6 + rnd() * 9)}' fill='${i % 3 ? '#6B9A52' : '#87B364'}' opacity='${r1(0.6 + rnd() * 0.4)}'/>`
  }
  for (const [fx, fy] of [[268, 178], [356, 170], [402, 196]] as const) {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; s += `<circle cx='${r1(fx + Math.cos(a) * 9)}' cy='${r1(fy + Math.sin(a) * 9)}' r='7' fill='#F2A7C3'/>` }
    s += `<circle cx='${fx}' cy='${fy}' r='5.5' fill='#E9B949'/>`
  }
  // 飞溅泥点与气泡
  for (let i = 0; i < 30; i++) s += `<circle cx='${r1(70 + rnd() * 500)}' cy='${r1(440 + rnd() * 130)}' r='${r1(2 + rnd() * 5)}' fill='${i % 2 ? '#8A6B48' : '#BFE3D0'}' opacity='${r1(0.4 + rnd() * 0.5)}'/>`
  return uri(W, H, s)
}
/** 战绩：奖杯 + 月桂 + 领奖台 */
export function gameRankArt(): string {
  const W = 360, H = 360; let s = ''
  s += speck(W, H, 60, '#E9B949', 0.4, 29, 1.9)
  // 月桂枝（左右）
  for (const sd of [-1, 1]) {
    s += `<path d='M${180 + sd * 96} 316 Q${180 + sd * 150} 210 ${180 + sd * 118} 96' stroke='#8A6B2E' stroke-width='6' fill='none' stroke-linecap='round'/>`
    for (let i = 0; i < 9; i++) {
      const t = i / 8, x = 180 + sd * (96 + Math.sin(t * 2.4) * 44), y = 316 - t * 222
      s += `<path d='M${r1(x)} ${r1(y)} q${sd * 34} ${-8 - t * 10} ${sd * 46} ${-30 - t * 16} q${-sd * 36} 2 ${-sd * 46} ${30 + t * 16} Z' fill='${i % 2 ? '#C9A24C' : '#E9B949'}' opacity='0.92'/>`
      s += `<path d='M${r1(x)} ${r1(y)} q${sd * 24} -12 ${sd * 42} ${-28 - t * 14}' stroke='#8A6B2E' stroke-width='2.4' fill='none' opacity='0.7'/>`
    }
  }
  // 奖杯
  s += `<path d='M112 78 h136 v44 q0 74 -68 74 q-68 0 -68 -74 Z' fill='#E9B949'/>`
  s += `<path d='M112 78 h44 v118 q-44 -14 -44 -74 Z' fill='#F6D98A'/>`
  s += `<path d='M224 78 h24 v44 q0 60 -46 72 q30 -44 22 -116 Z' fill='#C9922E' opacity='0.85'/>`
  for (const sd of [-1, 1]) {
    s += `<path d='M${180 + sd * 66} 92 q${sd * 52} 4 ${sd * 46} 44 q${-sd * 4} 36 ${-sd * 44} 40' stroke='#E9B949' stroke-width='15' fill='none'/>`
    s += `<path d='M${180 + sd * 66} 92 q${sd * 52} 4 ${sd * 46} 44 q${-sd * 4} 36 ${-sd * 44} 40' stroke='#C9922E' stroke-width='4' fill='none' opacity='0.6'/>`
  }
  s += `<rect x='104' y='64' width='152' height='20' rx='9' fill='#C9922E'/><rect x='104' y='64' width='152' height='8' rx='4' fill='#F6D98A'/>`
  s += star(180, 134, 34, '#FFF3D6')
  s += star(180, 134, 34, 'none')
  s += `<path d='M164 196 h32 l6 44 h-44 Z' fill='#C9922E'/>`
  s += `<rect x='138' y='240' width='84' height='18' rx='7' fill='#E9B949'/>`
  s += `<path d='M122 258 h116 l10 34 h-136 Z' fill='#8A6B2E'/>`
  s += `<rect x='146' y='268' width='68' height='14' rx='6' fill='#F6D98A' opacity='0.85'/>`
  // 领奖台与彩带
  s += `<path d='M52 292 h256 l14 40 h-284 Z' fill='#22304A'/>`
  s += `<path d='M52 292 h256 l4 12 h-264 Z' fill='#31435F'/>`
  const rnd = seeded(37)
  for (let i = 0; i < 34; i++) {
    const x = 30 + rnd() * 300, y = 26 + rnd() * 200
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(7 + rnd() * 8)}' height='${r1(3 + rnd() * 3)}' fill='${['#E9B949', '#F2F6FF', '#F0714A'][i % 3]}' opacity='${r1(0.5 + rnd() * 0.5)}' transform='rotate(${r1(rnd() * 140 - 70)} ${r1(x)} ${r1(y)})'/>`
  }
  return uri(W, H, s)
}
/** 电竞：龙坑团战——巨龙、河道、两队小人对峙、看台灯牌 */
export function gameEsportsArt(): string {
  const W = 600, H = 380; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#0D1626'/>`
  // 看台
  s += `<rect x='0' y='0' width='${W}' height='86' fill='#16233C'/>`
  const rnd = seeded(43)
  for (let i = 0; i < 130; i++) {
    const x = rnd() * W, y = 8 + rnd() * 70
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(3.4 + rnd() * 2.6)}' fill='${['#31435F', '#3E5578', '#5A6E8F'][i % 3]}'/>`
  }
  for (let i = 0; i < 16; i++) {
    const x = 18 + rnd() * 560, y = 12 + rnd() * 52
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(20 + rnd() * 18)}' height='11' rx='3' fill='${i % 2 ? '#22D3EE' : '#F43F5E'}' opacity='${r1(0.55 + rnd() * 0.45)}'/>`
  }
  // 河道与龙坑
  s += `<path d='M0 300 Q200 262 400 292 T600 282 L600 380 L0 380 Z' fill='#173A4A'/>`
  for (let i = 0; i < 30; i++) {
    const x = rnd() * W, y = 300 + rnd() * 66
    s += `<path d='M${r1(x)} ${r1(y)} q18 -5 42 0' stroke='#4CC9F0' stroke-width='2.6' fill='none' opacity='${r1(0.25 + rnd() * 0.45)}' stroke-linecap='round'/>`
  }
  s += `<path d='M120 306 Q110 168 232 128 Q360 92 452 150 Q520 196 492 306 Q300 338 120 306 Z' fill='#1E2E42'/>`
  s += `<path d='M146 300 Q142 190 240 156 Q352 120 432 168 Q486 208 466 300 Q300 326 146 300 Z' fill='#14243A'/>`
  for (let i = 0; i < 22; i++) {
    const x = 130 + rnd() * 350, y = 140 + rnd() * 150
    s += `<path d='M${r1(x)} ${r1(y)} l${r1(10 + rnd() * 22)} ${r1((rnd() - 0.5) * 12)}' stroke='#31435F' stroke-width='3' opacity='0.8'/>`
  }
  s += grass(90, 322, 430, 44, '#2E6B5E', 47, 44)
  // 巨龙：盘身、翼、角、爪
  s += `<path d='M196 286 Q186 206 268 182 Q356 158 404 214 Q436 252 414 292 Q300 316 196 286 Z' fill='#3E7A6B'/>`
  s += `<path d='M226 282 Q232 224 292 206 Q348 192 384 226 Q396 256 382 284 Q300 300 226 282 Z' fill='#D8CFA8' opacity='0.9'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${248 + i * 6} ${238 + i * 14} Q306 ${252 + i * 14} ${364 - i * 6} ${238 + i * 14}' stroke='#B4A67E' stroke-width='3.6' fill='none'/>`
  for (const sd of [-1, 1]) {
    const wx = 306 + sd * 62
    s += `<path d='M${wx} 196 Q${wx + sd * 92} 108 ${wx + sd * 148} 118 Q${wx + sd * 104} 150 ${wx + sd * 118} 188 Q${wx + sd * 74} 172 ${wx + sd * 62} 216 Q${wx + sd * 30} 196 ${wx} 220 Z' fill='${sd < 0 ? '#2E5E54' : '#356B5E'}'/>`
    for (let i = 0; i < 4; i++) s += `<path d='M${wx} 204 Q${wx + sd * (52 + i * 26)} ${168 - i * 12} ${wx + sd * (104 + i * 12)} ${130 + i * 16}' stroke='#1E423A' stroke-width='3.4' fill='none' opacity='0.8'/>`
  }
  for (let i = 0; i < 6; i++) {
    const x = 238 + i * 26
    s += `<path d='M${x} 196 q8 -30 20 -38 q2 24 -4 42 Z' fill='#C9A86A'/>`
  }
  // 龙头
  s += `<path d='M272 196 Q262 128 318 108 Q376 92 404 132 Q424 164 398 196 Q336 222 272 196 Z' fill='#47826F'/>`
  s += `<path d='M318 196 Q330 226 376 220 Q404 214 398 196 Q356 210 318 196 Z' fill='#7A3B3B'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${330 + i * 15} 206 l7 17 l7 -17 Z' fill='#F2EAD2'/>`
  for (const sd of [-1, 1]) {
    s += `<path d='M${338 + sd * 40} 112 Q${338 + sd * 66} 66 ${338 + sd * 92} 52 Q${338 + sd * 72} 92 ${338 + sd * 58} 122 Z' fill='#E8D9B0'/>`
    s += `<circle cx='${338 + sd * 34}' cy='146' r='13' fill='#E9B949'/><ellipse cx='${338 + sd * 34}' cy='146' rx='5' ry='10' fill='#1C1410'/>`
    s += `<path d='M${338 + sd * 16} 128 q${sd * 18} -10 ${sd * 36} -2' stroke='#2E5E54' stroke-width='8' fill='none' stroke-linecap='round'/>`
    s += `<ellipse cx='${338 + sd * 18}' cy='182' rx='7' ry='5' fill='#2E4A42'/>`
  }
  s += steam(392, 196, 52, '#BFE3D0', 0.5, 53)
  // 两队小人对峙（蓝左红右）+ 技能光效
  const hero = (x: number, y: number, c: string, sd: number) => {
    let g = `<ellipse cx='${x}' cy='${y + 3}' rx='24' ry='6' fill='#000000' opacity='0.35'/>`
    g += `<path d='M${x - 13} ${y} Q${x - 16} ${y - 44} ${x - 6} ${y - 58} L${x + 8} ${y - 58} Q${x + 16} ${y - 42} ${x + 13} ${y} Q${x} ${y - 7} ${x - 13} ${y} Z' fill='${c}'/>`
    g += `<circle cx='${x + 1}' cy='${y - 68}' r='11' fill='#E8B48C'/><path d='M${x - 10} ${y - 66} Q${x - 11} ${y - 80} ${x + 1} ${y - 81} Q${x + 13} ${y - 80} ${x + 12} ${y - 65} Q${x + 1} ${y - 73} ${x - 10} ${y - 66} Z' fill='#2A2018'/>`
    g += `<path d='M${x + sd * 12} ${y - 48} L${x + sd * 38} ${y - 66}' stroke='#D8E2EA' stroke-width='5' stroke-linecap='round'/>`
    g += `<circle cx='${x + sd * 42}' cy='${y - 69}' r='6' fill='${c}'/>`
    return g
  }
  s += hero(96, 330, '#1D6FA8', 1) + hero(150, 348, '#22A8C9', 1) + hero(506, 330, '#B83A4E', -1) + hero(452, 350, '#D95A6B', -1)
  for (let i = 0; i < 20; i++) s += `<circle cx='${r1(60 + rnd() * 480)}' cy='${r1(120 + rnd() * 200)}' r='${r1(1.8 + rnd() * 2.6)}' fill='${i % 2 ? '#F6D98A' : '#BFE3F0'}' opacity='${r1(0.4 + rnd() * 0.6)}'/>`
  return uri(W, H, s)
}

// ── pet ───────────────────────────────────────────────────────────────
/** 日常判词：橘猫偷罐头现场——开盖罐头、爪子、鱼骨、厨房地砖 */
export function petDailyArt(): string {
  const W = 410, H = 410; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#F7E8D2'/>`
  for (let i = 0; i <= 4; i++) { s += `<path d='M${i * 102} 0 V410' stroke='#E4CFA8' stroke-width='3'/>`; s += `<path d='M0 ${i * 102} H410' stroke='#E4CFA8' stroke-width='3'/>` }
  s += speck(W, H, 70, '#D9B98A', 0.4, 59, 2)
  s += `<ellipse cx='205' cy='352' rx='168' ry='30' fill='#EFD9B8'/>`
  // 罐头（前景右下）
  s += `<ellipse cx='298' cy='344' rx='72' ry='16' fill='#000000' opacity='0.14'/>`
  s += `<path d='M238 292 v44 q0 18 60 18 q60 0 60 -18 v-44 Z' fill='#B8C4CC'/>`
  s += `<ellipse cx='298' cy='292' rx='60' ry='17' fill='#8FA6B5'/>`
  s += `<ellipse cx='298' cy='290' rx='50' ry='13' fill='#C97B5A'/>`
  for (let i = 0; i < 12; i++) s += `<ellipse cx='${262 + (i % 4) * 24}' cy='${284 + Math.floor(i / 4) * 7}' rx='9' ry='4' fill='${i % 2 ? '#D98A64' : '#B86444'}'/>`
  s += `<path d='M240 312 h116 M240 330 h116' stroke='#8FA6B5' stroke-width='4'/>`
  s += `<path d='M238 292 q-34 -30 -18 -62 q40 6 52 44 Z' fill='#D8E2EA'/><path d='M238 292 q-34 -30 -18 -62' stroke='#8FA6B5' stroke-width='4' fill='none'/>`
  s += steam(298, 272, 54, '#C9A86A', 0.55, 61)
  // 鱼骨（左下）
  s += `<path d='M52 356 h74' stroke='#E8DCC8' stroke-width='6' stroke-linecap='round'/>`
  for (let i = 0; i < 4; i++) { const x = 66 + i * 16; s += `<path d='M${x} 356 l-8 -16 M${x} 356 l-8 16' stroke='#E8DCC8' stroke-width='5' stroke-linecap='round'/>` }
  s += `<path d='M126 356 l26 -18 v36 Z' fill='#E8DCC8'/><circle cx='58' cy='350' r='4' fill='#8A7A63'/>`
  // 猫身 + 头（得意脸）+ 爪子搭罐头
  s += catSit(188, 348, 196, '#F0A04E', '#C97A34')
  s += `<path d='M252 268 Q292 282 300 300' stroke='#F0A04E' stroke-width='30' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='302' cy='302' rx='19' ry='13' fill='#FFF6EA'/>`
  for (let i = -1; i <= 1; i++) s += `<path d='M${302 + i * 9} 294 v9' stroke='#C97A34' stroke-width='3' stroke-linecap='round'/>`
  s += catHead(188, 118, 84, '#F0A04E', '#C97A34', 'smug')
  // 项圈铃铛
  s += `<path d='M126 196 Q188 226 250 196 L244 214 Q188 240 132 214 Z' fill='#C2557E'/>`
  s += `<circle cx='188' cy='230' r='13' fill='#E9B949'/><path d='M177 234 h22' stroke='#B8860B' stroke-width='3'/><circle cx='188' cy='240' r='3.4' fill='#8A6B2E'/>`
  // 爪印散落
  for (const [px, py, rot] of [[66, 250, -18], [96, 300, 12], [340, 150, 20]] as const) {
    s += `<g transform='rotate(${rot} ${px} ${py})' fill='#D9A86A' opacity='0.75'><ellipse cx='${px}' cy='${py + 8}' rx='13' ry='10'/>`
    for (let i = -1; i <= 1; i++) s += `<ellipse cx='${px + i * 13}' cy='${py - 8 - (i === 0 ? 4 : 0)}' rx='6' ry='8'/>`
    s += `</g>`
  }
  return uri(W, H, s)
}
/** 新手攻略：幼猫探出航空箱，旁边食盆水碗猫砂盆 */
export function petGuideArt(): string {
  const W = 340, H = 320; let s = ''
  s += speck(W, H, 60, '#D9C4A8', 0.4, 67, 2)
  s += `<ellipse cx='170' cy='286' rx='152' ry='24' fill='#EFE0C8'/>`
  // 航空箱
  s += `<path d='M52 286 L66 128 Q68 104 96 100 L226 100 Q254 104 256 128 L270 286 Z' fill='#7FA8A0'/>`
  s += `<path d='M52 286 L66 128 Q68 104 96 100 L140 100 L128 286 Z' fill='#6B948C'/>`
  s += `<rect x='128' y='76' width='66' height='28' rx='13' fill='none' stroke='#4E6E68' stroke-width='10'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${84 + i * 8} 150 v104 M${238 - i * 8} 150 v104' stroke='#4E6E68' stroke-width='5' stroke-linecap='round' opacity='0.75'/>`
  s += `<rect x='46' y='272' width='230' height='18' rx='8' fill='#4E6E68'/>`
  // 箱门开口 + 幼猫探头
  s += `<path d='M112 286 L118 168 Q120 140 161 138 Q202 140 204 168 L210 286 Z' fill='#2E3A36'/>`
  s += catSit(161, 288, 104, '#E8E0D2', '#B8A88E')
  s += catHead(161, 152, 52, '#E8E0D2', '#B8A88E', 'open')
  s += `<path d='M196 238 Q228 250 234 272' stroke='#E8E0D2' stroke-width='20' fill='none' stroke-linecap='round'/><ellipse cx='236' cy='276' rx='14' ry='9' fill='#FFF6EA'/>`
  // 食盆与水碗
  s += `<path d='M252 268 h64 l-9 26 h-46 Z' fill='#E76F51'/><ellipse cx='284' cy='268' rx='32' ry='8' fill='#C2553A'/>`
  for (let i = 0; i < 9; i++) s += `<circle cx='${262 + (i % 3) * 20}' cy='${264 + Math.floor(i / 3) * 5}' r='6' fill='#8A5A34'/>`
  s += `<path d='M14 282 h56 l-8 20 h-40 Z' fill='#5FA8D3'/><ellipse cx='42' cy='282' rx='28' ry='7' fill='#BFE0F2'/>`
  s += `<path d='M24 280 q10 -5 20 0 q10 5 20 0' stroke='#7FB8DC' stroke-width='3' fill='none'/>`
  // 小鱼干与毛线球
  s += `<circle cx='306' cy='222' r='24' fill='#C2557E'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${286 + i * 4} ${206 + i * 8} Q306 ${196 + i * 12} ${326 - i * 4} ${210 + i * 8}' stroke='#9E3F63' stroke-width='3.4' fill='none'/>`
  s += `<path d='M306 246 q-26 22 -52 14 q-20 -6 -34 8' stroke='#C2557E' stroke-width='4' fill='none' stroke-linecap='round'/>`
  return uri(W, H, s)
}
/** 领养档案：布丁正脸坐姿 + 救助站笼舍/绿植背景 */
export function petAdoptArt(): string {
  const W = 320, H = 400; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#DCEBDC'/>`
  s += speck(W, H, 70, '#A8C4A8', 0.45, 71, 2.2)
  s += `<circle cx='262' cy='66' r='34' fill='#F6D98A'/><circle cx='262' cy='66' r='46' fill='#F6D98A' opacity='0.3'/>`
  s += tree(44, 330, 250, '#5E8F5A', '#87B364', 73)
  s += tree(292, 340, 200, '#6B9A52', '#9ABF7A', 79)
  s += `<path d='M0 330 Q110 306 210 328 T320 322 L320 400 L0 400 Z' fill='#8FBC7E'/>`
  s += grass(8, 386, 304, 70, '#5E8F5A', 83, 40)
  const rnd = seeded(89)
  for (let i = 0; i < 18; i++) {
    const x = 14 + rnd() * 292, y = 338 + rnd() * 50
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(3.4 + rnd() * 3)}' fill='${['#F2A7C3', '#FFF6EA', '#F6D98A'][i % 3]}'/>`
  }
  // 垫子 + 猫
  s += `<ellipse cx='160' cy='362' rx='112' ry='26' fill='#E76F51'/><ellipse cx='160' cy='356' rx='100' ry='21' fill='#F08A68'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${76 + i * 8} ${348 + i * 6} Q160 ${334 + i * 8} ${244 - i * 8} ${348 + i * 6}' stroke='#C2553A' stroke-width='3' fill='none' opacity='0.6'/>`
  s += catSit(160, 356, 168, '#F0A04E', '#C97A34')
  s += catHead(160, 158, 76, '#F0A04E', '#C97A34', 'open')
  s += `<path d='M104 228 Q160 254 216 228 L210 246 Q160 268 110 246 Z' fill='#4D9B6A'/>`
  s += `<path d='M160 252 l7 14 l15 2 l-11 11 l3 15 l-14 -8 l-14 8 l3 -15 l-11 -11 l15 -2 Z' fill='#E9B949'/>`
  // 蝴蝶
  s += `<g transform='rotate(-16 252 150)'><ellipse cx='238' cy='142' rx='17' ry='11' fill='#A78BFA'/><ellipse cx='266' cy='142' rx='17' ry='11' fill='#C4B0F5'/><ellipse cx='240' cy='160' rx='13' ry='9' fill='#C4B0F5'/><ellipse cx='264' cy='160' rx='13' ry='9' fill='#A78BFA'/><rect x='248' y='132' width='8' height='38' rx='4' fill='#3A2A4A'/></g>`
  s += `<path d='M206 196 q26 -34 40 -40' stroke='#8A7A63' stroke-width='2.6' fill='none' stroke-dasharray='1 8' stroke-linecap='round'/>`
  return uri(W, H, s)
}
/** 行为榜单：六行星级（SVG 星）+ 行间猫爪/水杯/纸箱小景 */
export function petStarsArt(): string {
  const W = 260, H = 1300; let s = ''
  const scores = [5, 5, 4, 4, 3, 2]
  const rnd = seeded(97)
  scores.forEach((n, row) => {
    const y = 34 + row * 236
    s += `<rect x='4' y='${y - 26}' width='252' height='76' rx='16' fill='#FFFFFF' opacity='0.07'/>`
    for (let i = 0; i < 5; i++) {
      s += star(36 + i * 48, y + 12, 21, i < n ? '#FFD166' : '#5A4A63')
      if (i < n) s += star(36 + i * 48, y + 12, 21, 'none')
    }
    // 行间小景：爪印轨迹
    for (let i = 0; i < 3; i++) {
      const px = 44 + i * 78 + (row % 2) * 22, py = y + 104 + (i % 2) * 30
      s += `<g transform='rotate(${i % 2 ? 16 : -14} ${px} ${py})' fill='#FFD166' opacity='${0.16 + i * 0.07}'><ellipse cx='${px}' cy='${py + 7}' rx='12' ry='9'/>`
      for (let j = -1; j <= 1; j++) s += `<ellipse cx='${px + j * 12}' cy='${py - 8 - (j === 0 ? 4 : 0)}' rx='5.5' ry='7.5'/>`
      s += `</g>`
    }
    for (let i = 0; i < 14; i++) s += `<circle cx='${r1(rnd() * W)}' cy='${r1(y + 60 + rnd() * 130)}' r='${r1(1.2 + rnd() * 2)}' fill='#FFD166' opacity='${r1(0.15 + rnd() * 0.3)}'/>`
  })
  return uri(W, H, s)
}
/** 宠物生日：猫戴派对帽守蛋糕，气球彩旗 */
export function petBirthdayArt(): string {
  const W = 480, H = 420; let s = ''
  s += speck(W, H, 80, '#F2C4CE', 0.5, 101, 2.4)
  // 彩旗串
  for (const [y0, sag] of [[26, 44], [70, 36]] as const) {
    s += `<path d='M6 ${y0} Q240 ${y0 + sag * 2} 474 ${y0}' stroke='#B89A8A' stroke-width='3.4' fill='none'/>`
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9, x = 6 + t * 468, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0
      s += `<path d='M${r1(x - 17)} ${r1(y)} L${r1(x + 17)} ${r1(y)} L${r1(x)} ${r1(y + 36)} Z' fill='${['#FF8FA3', '#FFC24B', '#57C69B', '#5FA8D3'][i % 4]}'/>`
    }
  }
  // 气球
  for (const [bx, by, bc] of [[58, 150, '#FF8FA3'], [424, 140, '#5FA8D3'], [392, 196, '#FFC24B']] as const) {
    s += `<path d='M${bx} ${by + 52} q${bx < 240 ? 14 : -14} 44 2 88' stroke='#B89A8A' stroke-width='2.8' fill='none'/>`
    s += `<ellipse cx='${bx}' cy='${by}' rx='40' ry='50' fill='${bc}'/>`
    s += `<ellipse cx='${bx - 14}' cy='${by - 18}' rx='12' ry='20' fill='#FFFFFF' opacity='0.45'/>`
    s += `<path d='M${bx - 7} ${by + 50} h14 l-7 11 Z' fill='${bc}'/>`
  }
  s += `<ellipse cx='240' cy='392' rx='196' ry='24' fill='#F7DFD2'/>`
  // 猫（左）戴帽
  s += catSit(150, 388, 150, '#8A8FA3', '#5E6378')
  s += catHead(150, 208, 64, '#8A8FA3', '#5E6378', 'open')
  s += `<path d='M150 92 L118 162 Q150 176 182 162 Z' fill='#FF7A9C'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${132 + i * 4} ${138 - i * 16} Q150 ${146 - i * 16} ${168 - i * 4} ${138 - i * 16}' stroke='#FFF6EA' stroke-width='6' fill='none'/>`
  s += `<circle cx='150' cy='88' r='13' fill='#FFC24B'/>`
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += `<path d='M150 88 l${r1(Math.cos(a) * 17)} ${r1(Math.sin(a) * 17)}' stroke='#E9A93B' stroke-width='3.4' stroke-linecap='round'/>` }
  // 蛋糕（右）+ 罐头
  s += cake(330, 388, 196, '#F7C8D4', '#FFF1E0', 3)
  s += `<path d='M404 352 v26 q0 12 34 12 q34 0 34 -12 v-26 Z' fill='#B8C4CC'/><ellipse cx='438' cy='352' rx='34' ry='10' fill='#C97B5A'/>`
  const rnd = seeded(103)
  for (let i = 0; i < 36; i++) {
    const x = 20 + rnd() * 440, y = 110 + rnd() * 250
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(8 + rnd() * 8)}' height='4' fill='${['#FF8FA3', '#FFC24B', '#57C69B'][i % 3]}' opacity='${r1(0.5 + rnd() * 0.5)}' transform='rotate(${r1(rnd() * 140 - 70)} ${r1(x)} ${r1(y)})'/>`
  }
  return uri(W, H, s)
}
/** 训练口令：狗坐姿抬爪与人手击掌，肉干奖励 */
export function petCommandArt(): string {
  const W = 230, H = 230; let s = ''
  s += speck(W, H, 46, '#F2C4CE', 0.5, 107, 2)
  s += `<ellipse cx='112' cy='204' rx='96' ry='17' fill='#F7DFD2'/>`
  // 狗身坐姿
  s += `<path d='M52 202 Q44 128 84 104 L128 104 Q166 128 158 202 Q105 214 52 202 Z' fill='#C98A54'/>`
  s += `<ellipse cx='105' cy='166' rx='34' ry='42' fill='#FFF3E0'/>`
  s += `<path d='M158 196 Q196 188 198 152' stroke='#C98A54' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='198' cy='148' r='11' fill='#FFF3E0'/>`
  for (const sd of [-1, 1]) {
    s += `<path d='M${105 + sd * 24} 160 L${105 + sd * 24} 198' stroke='#C98A54' stroke-width='21' stroke-linecap='round'/>`
    s += `<ellipse cx='${105 + sd * 24}' cy='202' rx='16' ry='8' fill='#FFF3E0'/>`
  }
  // 抬起的爪
  s += `<path d='M140 140 Q176 122 188 92' stroke='#C98A54' stroke-width='21' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='190' cy='86' rx='15' ry='17' fill='#FFF3E0'/>`
  for (let i = -1; i <= 1; i++) s += `<ellipse cx='${190 + i * 10}' cy='70' rx='5.5' ry='7.5' fill='#FFF3E0'/>`
  s += `<ellipse cx='190' cy='90' rx='8' ry='7' fill='#E8A0A8'/>`
  // 狗头：垂耳
  s += `<ellipse cx='105' cy='72' rx='47' ry='42' fill='#C98A54'/>`
  for (const sd of [-1, 1]) s += `<path d='M${105 + sd * 38} 44 Q${105 + sd * 62} 78 ${105 + sd * 44} 112 Q${105 + sd * 26} 92 ${105 + sd * 28} 52 Z' fill='#9E683C'/>`
  s += `<ellipse cx='105' cy='92' rx='27' ry='21' fill='#FFF3E0'/>`
  s += `<ellipse cx='105' cy='82' rx='11' ry='8' fill='#33241C'/>`
  s += `<path d='M105 90 v8 M105 98 q-8 8 -16 4 M105 98 q8 8 16 4' stroke='#8A5A44' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  s += `<path d='M96 104 q9 16 18 0 q-2 20 -9 20 q-7 0 -9 -20' fill='#F28BA8'/>`
  for (const sd of [-1, 1]) {
    s += `<circle cx='${105 + sd * 20}' cy='64' r='6.5' fill='#2E2018'/><circle cx='${105 + sd * 18}' cy='62' r='2.2' fill='#FFFFFF'/>`
    s += `<path d='M${105 + sd * 10} 48 q${sd * 10} -6 ${sd * 20} -2' stroke='#9E683C' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  }
  s += `<path d='M68 108 Q105 126 142 108 L138 122 Q105 136 72 122 Z' fill='#FF7A9C'/><circle cx='105' cy='130' r='8' fill='#E9B949'/>`
  // 人手 + 肉干
  s += `<path d='M230 44 Q206 52 196 70' stroke='#F2C49B' stroke-width='19' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='194' cy='72' rx='13' ry='15' fill='#F2C49B'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${186 + i * 6} 60 v-12' stroke='#F2C49B' stroke-width='6' stroke-linecap='round'/>`
  s += `<path d='M28 176 q14 -12 26 0 q-4 14 -13 14 q-9 0 -13 -14' fill='#A8643C'/><path d='M34 178 q7 -6 14 0' stroke='#7E4A28' stroke-width='3' fill='none'/>`
  s += tex(230, 230, 130, '#C2557E', 419)
  return uri(W, H, s)
}

// ── parenting ─────────────────────────────────────────────────────────
/** 睡眠篇：婴儿床里熟睡的宝宝、月亮窗、奶瓶与小夜灯 */
export function parentTipArt(): string {
  const W = 330, H = 360; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#2E3A52'/>`
  s += speck(W, 220, 80, '#F6E8C8', 0.75, 109, 2)
  // 窗与月亮
  s += `<rect x='196' y='26' width='108' height='132' rx='10' fill='#1E2A42'/><rect x='196' y='26' width='108' height='132' rx='10' fill='none' stroke='#8A6B48' stroke-width='9'/>`
  s += `<path d='M250 26 v132 M196 92 h108' stroke='#8A6B48' stroke-width='7'/>`
  s += `<path d='M282 52 a30 30 0 1 0 18 44 a24 24 0 1 1 -18 -44' fill='#F6D98A'/>`
  s += star(224, 58, 9, '#F6E8C8') + star(282, 128, 7, '#F6E8C8') + star(222, 132, 6, '#F6E8C8')
  s += `<path d='M186 18 q14 74 4 148 l26 0 q-8 -74 -2 -148 Z' fill='#C9A0A8'/><path d='M314 18 q-14 74 -4 148 l-26 0 q8 -74 2 -148 Z' fill='#C9A0A8'/>`
  // 吊饰
  s += `<path d='M66 0 v54 M66 54 l-40 30 M66 54 l40 30 M66 54 v38' stroke='#C9B8A8' stroke-width='3'/>`
  s += star(26, 96, 15, '#F6D98A') + star(106, 96, 15, '#F2A7C3')
  s += `<path d='M78 92 a17 17 0 1 0 10 25 a13 13 0 1 1 -10 -25' fill='#BFE0F2'/>`
  // 婴儿床
  s += `<rect x='24' y='196' width='282' height='20' rx='9' fill='#A87E58'/>`
  s += `<rect x='24' y='318' width='282' height='18' rx='8' fill='#A87E58'/>`
  for (let i = 0; i < 11; i++) s += `<rect x='${40 + i * 25}' y='214' width='11' height='108' rx='5' fill='#C49A6E'/>`
  s += `<rect x='16' y='182' width='24' height='168' rx='10' fill='#8A6B48'/><rect x='290' y='182' width='24' height='168' rx='10' fill='#8A6B48'/>`
  s += `<circle cx='28' cy='176' r='15' fill='#8A6B48'/><circle cx='302' cy='176' r='15' fill='#8A6B48'/>`
  // 床垫被子宝宝（栏杆后先画，栏杆已画会遮——改为宝宝画在栏杆上层靠枕头区）
  s += `<rect x='44' y='262' width='242' height='52' rx='20' fill='#F7EFE0'/>`
  s += `<path d='M96 314 Q100 268 168 262 L286 262 L286 314 Z' fill='#9AB8C9'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${120 + i * 44} 314 q6 -26 0 -48' stroke='#7E9DB2' stroke-width='4' fill='none' opacity='0.8'/>`
  s += star(150, 288, 11, '#F6E8C8') + star(214, 282, 9, '#F6E8C8') + star(256, 296, 8, '#F2A7C3')
  s += `<ellipse cx='92' cy='268' rx='46' ry='24' fill='#FFFDF6'/>`
  s += `<circle cx='96' cy='252' r='34' fill='#F7C9A3'/>`
  s += `<path d='M64 244 Q66 214 96 212 Q126 214 128 242 Q112 226 96 227 Q78 226 64 244 Z' fill='#4A3428'/>`
  s += `<path d='M96 212 q4 -14 18 -14' stroke='#4A3428' stroke-width='6' fill='none' stroke-linecap='round'/>`
  for (const sd of [-1, 1]) {
    s += `<path d='M${96 + sd * 20} 254 q${sd * 7} 6 ${sd * 14} 0' stroke='#6B4A34' stroke-width='4' fill='none' stroke-linecap='round'/>`
    s += `<ellipse cx='${96 + sd * 24}' cy='266' rx='9' ry='6' fill='#F2A7A0' opacity='0.7'/>`
  }
  s += `<ellipse cx='96' cy='268' rx='6' ry='4.4' fill='#C97B6B'/>`
  s += `<path d='M128 282 Q152 276 164 262' stroke='#F7C9A3' stroke-width='17' fill='none' stroke-linecap='round'/>`
  // 小夜灯与奶瓶（床边地毯）
  s += `<ellipse cx='165' cy='348' rx='150' ry='13' fill='#24304A'/>`
  s += tex(330, 360, 30, '#8A7A63', 401)
  return uri(W, H, s)
}
/** 育儿三件事对勾列（SVG） */
export function parentCheckArt(): string {
  const W = 58, H = 290; let s = ''
  for (let i = 0; i < 3; i++) {
    const cy = 30 + i * 92
    s += `<circle cx='29' cy='${cy}' r='24' fill='#3F7D6B'/><circle cx='29' cy='${cy}' r='24' fill='none' stroke='#2E5E50' stroke-width='3'/>`
    s += tick(29, cy, 30, '#FFF6EA', 7)
  }
  s += tex(58, 290, 260, '#3F7D6B', 403)
  return uri(W, H, s)
}
/** 成长记录：宝宝扶沙发站立，量高贴纸墙 */
export function parentGrowthArt(): string {
  const W = 452, H = 288; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#F3E6D2'/>`
  s += speck(W, H, 60, '#D9BE96', 0.4, 113, 2)
  // 量高尺
  s += `<rect x='386' y='18' width='42' height='238' rx='8' fill='#FFFDF6'/><rect x='386' y='18' width='42' height='238' rx='8' fill='none' stroke='#C9A86A' stroke-width='3'/>`
  for (let i = 0; i < 12; i++) s += `<path d='M386 ${38 + i * 18} h${i % 3 === 0 ? 24 : 14}' stroke='#8A6B48' stroke-width='3'/>`
  s += `<path d='M380 84 h54' stroke='#C2452E' stroke-width='6' stroke-linecap='round'/>`
  s += star(407, 60, 12, '#E9B949')
  // 窗帘与挂画
  s += `<rect x='26' y='24' width='104' height='86' rx='8' fill='#FFFDF6'/><rect x='26' y='24' width='104' height='86' rx='8' fill='none' stroke='#A87E58' stroke-width='6'/>`
  s += tree(78, 104, 78, '#7FAE6B', '#A8C98E', 127)
  s += `<circle cx='108' cy='44' r='11' fill='#F6D98A'/>`
  // 地毯与积木
  s += `<ellipse cx='206' cy='258' rx='190' ry='26' fill='#E8CDB2'/><ellipse cx='206' cy='254' rx='158' ry='20' fill='#F0DCC2'/>`
  for (const [bx, by, bc] of [[52, 238, '#E76F51'], [88, 246, '#2A9D8F'], [70, 214, '#E9B949'], [330, 244, '#5FA8D3']] as const) {
    s += `<rect x='${bx}' y='${by}' width='34' height='34' rx='6' fill='${bc}'/><rect x='${bx + 6}' y='${by + 6}' width='22' height='22' rx='4' fill='none' stroke='#FFF6EA' stroke-width='3' opacity='0.8'/>`
  }
  // 沙发
  s += `<rect x='150' y='140' width='196' height='96' rx='22' fill='#7E9DB2'/>`
  s += `<rect x='150' y='116' width='196' height='58' rx='22' fill='#8FB0C4'/>`
  s += `<rect x='132' y='150' width='42' height='86' rx='18' fill='#6E8FA6'/><rect x='322' y='150' width='42' height='86' rx='18' fill='#6E8FA6'/>`
  s += `<path d='M248 120 v52 M158 196 h180' stroke='#5E7E96' stroke-width='4' opacity='0.7'/>`
  s += `<rect x='176' y='132' width='52' height='44' rx='12' fill='#F2C49B'/><rect x='272' y='132' width='52' height='44' rx='12' fill='#E8A0A8'/>`
  // 宝宝扶沙发站
  const bx = 248
  s += `<path d='M${bx - 20} 236 L${bx - 24} 268 M${bx + 20} 236 L${bx + 26} 268' stroke='#F7C9A3' stroke-width='19' stroke-linecap='round'/>`
  s += `<ellipse cx='${bx - 27}' cy='272' rx='15' ry='7' fill='#F7C9A3'/><ellipse cx='${bx + 29}' cy='272' rx='15' ry='7' fill='#F7C9A3'/>`
  s += `<path d='M${bx - 36} 238 Q${bx - 40} 184 ${bx - 22} 168 L${bx + 22} 168 Q${bx + 40} 184 ${bx + 36} 238 Q${bx} 248 ${bx - 36} 238 Z' fill='#F6D98A'/>`
  s += `<path d='M${bx - 36} 214 h72 v24 q-36 10 -72 0 Z' fill='#5FA8D3'/>`
  for (let i = 0; i < 3; i++) s += `<circle cx='${bx - 18 + i * 18}' cy='196' r='4.4' fill='#FFF6EA'/>`
  s += `<path d='M${bx - 30} 178 Q${bx - 66} 168 ${bx - 84} 186' stroke='#F7C9A3' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${bx + 30} 178 Q${bx + 62} 160 ${bx + 78} 138' stroke='#F7C9A3' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='${bx - 86}' cy='188' r='11' fill='#F7C9A3'/><circle cx='${bx + 80}' cy='134' r='11' fill='#F7C9A3'/>`
  s += `<circle cx='${bx}' cy='126' r='40' fill='#F7C9A3'/>`
  s += `<path d='M${bx - 40} 118 Q${bx - 38} 82 ${bx} 80 Q${bx + 38} 82 ${bx + 40} 116 Q${bx + 20} 98 ${bx} 99 Q${bx - 20} 98 ${bx - 40} 118 Z' fill='#4A3428'/>`
  s += `<path d='M${bx} 80 q2 -18 20 -20' stroke='#4A3428' stroke-width='7' fill='none' stroke-linecap='round'/>`
  for (const sd of [-1, 1]) {
    s += `<circle cx='${bx + sd * 15}' cy='128' r='4.6' fill='#33241C'/><circle cx='${bx + sd * 13.6}' cy='126.4' r='1.6' fill='#FFFFFF'/>`
    s += `<ellipse cx='${bx + sd * 26}' cy='142' rx='10' ry='6.4' fill='#F2A7A0' opacity='0.75'/>`
  }
  s += `<path d='M${bx - 10} 144 Q${bx} 156 ${bx + 10} 144' stroke='#8A5A44' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  return uri(W, H, s)
}
/** 辅食计划：宝宝餐椅前一碗南瓜糊与蔬菜 */
export function parentMealArt(): string {
  const W = 180, H = 160; let s = ''
  s += speck(W, H, 36, '#C9B896', 0.45, 131, 1.8)
  // 餐盘桌
  s += `<ellipse cx='90' cy='140' rx='80' ry='15' fill='#E4D2B2'/>`
  s += `<path d='M18 118 h144 l-10 20 h-124 Z' fill='#C9A86A'/>`
  // 大碗南瓜糊
  s += `<path d='M34 74 h112 q-4 44 -56 44 q-52 0 -56 -44' fill='#FFFDF6'/>`
  s += `<path d='M34 74 h112 q-2 16 -12 28 h-88 q-10 -12 -12 -28' fill='#EFE6D2'/>`
  s += `<ellipse cx='90' cy='74' rx='56' ry='14' fill='#F0A04E'/>`
  s += `<path d='M52 72 q20 -8 38 0 q20 8 38 0' stroke='#F7C48A' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='72' cy='70' r='7' fill='#E4572E'/><circle cx='104' cy='76' r='6' fill='#7FAE6B'/>`
  s += steam(90, 56, 42, '#B89A6B', 0.6, 137)
  // 勺子
  s += `<path d='M128 62 L158 22' stroke='#B8C4CC' stroke-width='8' stroke-linecap='round'/><ellipse cx='162' cy='18' rx='11' ry='14' fill='#D8E2EA' transform='rotate(38 162 18)'/>`
  // 西兰花与胡萝卜
  s += `<path d='M22 118 q4 -22 12 -30 l8 30 Z' fill='#7FAE6B'/>`
  for (const [cx, cy, r] of [[24, 82, 15], [44, 76, 17], [34, 64, 14]] as const) s += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='#4E7E4A'/>`
  for (let i = 0; i < 16; i++) s += `<circle cx='${16 + (i % 5) * 9}' cy='${58 + Math.floor(i / 5) * 12}' r='3.4' fill='#6B9A52'/>`
  s += `<path d='M146 122 l26 -34 q10 4 6 14 l-18 30 Z' fill='#E4572E'/>`
  s += `<path d='M172 88 q4 -16 16 -20 M172 88 q14 -10 24 -6 M172 88 q0 -18 8 -26' stroke='#4E7E4A' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<path d='M152 112 l14 -4 M158 102 l12 -4' stroke='#C2452E' stroke-width='3.4'/>`
  s += tex(180, 160, 150, '#8A6B48', 405)
  return uri(W, H, s)
}
/** 纸巾盒抽抽乐：盒子、抽出的袜子、宝宝手与散落袜子 */
export function parentPlayArt(): string {
  const W = 320, H = 430; let s = ''
  s += speck(W, H, 70, '#D9C4A8', 0.4, 139, 2.2)
  s += `<ellipse cx='160' cy='392' rx='146' ry='26' fill='#EFE0C8'/>`
  s += `<path d='M20 380 Q160 356 300 380 L300 404 Q160 426 20 404 Z' fill='#E8A0A8' opacity='0.55'/>`
  // 抽出的袜子串（从盒口飞出）
  const sock = (x: number, y: number, rot: number, c: string, stripe: string) =>
    `<g transform='rotate(${rot} ${x} ${y})'><path d='M${x - 17} ${y - 44} h34 v40 q0 10 12 16 q14 8 10 20 q-4 14 -24 12 l-20 -2 q-12 -2 -12 -16 Z' fill='${c}'/><path d='M${x - 17} ${y - 44} h34 v13 h-34 Z' fill='${stripe}'/><path d='M${x - 17} ${y - 26} h34' stroke='${stripe}' stroke-width='5'/><path d='M${x + 16} ${y + 30} q14 2 20 12 q-12 8 -24 2 Z' fill='${stripe}' opacity='0.8'/></g>`
  s += sock(96, 108, -26, '#F2A7C3', '#FFF6EA')
  s += sock(168, 66, 8, '#7FB8DC', '#FFF6EA')
  s += sock(238, 104, 30, '#F6D98A', '#E4572E')
  s += `<path d='M70 160 q40 -34 84 -30 q48 4 84 -22' stroke='#B89A8A' stroke-width='3.4' fill='none' stroke-dasharray='1 10' stroke-linecap='round'/>`
  // 纸巾盒
  s += `<path d='M52 392 L64 238 L256 238 L268 392 Z' fill='#37776E'/>`
  s += `<path d='M52 392 L64 238 L128 238 L122 392 Z' fill='#2E655E'/>`
  s += `<path d='M64 238 L92 196 L228 196 L256 238 Z' fill='#4A8A80'/>`
  s += `<ellipse cx='160' cy='220' rx='58' ry='15' fill='#1E3A36'/>`
  s += `<ellipse cx='160' cy='218' rx='48' ry='11' fill='#142825'/>`
  // 盒面图案：小熊与圆点
  s += `<circle cx='160' cy='316' r='40' fill='#F7E8D2'/>`
  s += `<circle cx='132' cy='288' r='15' fill='#C98A54'/><circle cx='188' cy='288' r='15' fill='#C98A54'/>`
  s += `<circle cx='132' cy='288' r='7' fill='#F2C49B'/><circle cx='188' cy='288' r='7' fill='#F2C49B'/>`
  s += `<ellipse cx='160' cy='314' rx='34' ry='30' fill='#C98A54'/>`
  s += `<ellipse cx='160' cy='326' rx='17' ry='13' fill='#F7E8D2'/><ellipse cx='160' cy='320' rx='7' ry='5' fill='#4A3428'/>`
  s += `<circle cx='146' cy='306' r='4.4' fill='#33241C'/><circle cx='174' cy='306' r='4.4' fill='#33241C'/>`
  const rnd = seeded(149)
  for (let i = 0; i < 22; i++) s += `<circle cx='${r1(76 + rnd() * 168)}' cy='${r1(256 + rnd() * 122)}' r='${r1(3 + rnd() * 4)}' fill='#F6D98A' opacity='${r1(0.35 + rnd() * 0.45)}'/>`
  // 宝宝手从右侧伸向盒口
  s += `<path d='M320 176 Q262 188 224 206' stroke='#F7C9A3' stroke-width='30' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='216' cy='210' rx='19' ry='16' fill='#F7C9A3'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${204 + i * 9} 198 q-4 -14 2 -22' stroke='#F7C9A3' stroke-width='8' fill='none' stroke-linecap='round'/>`
  s += `<path d='M292 158 l28 -8 v44 l-28 6 Z' fill='#F6D98A'/>`
  // 地上袜子
  s += sock(66, 384, 74, '#9ABF7A', '#FFF6EA')
  s += sock(258, 390, -68, '#C4B0F5', '#FFF6EA')
  s += tex(320, 430, 30, '#8A6B48', 407)
  return uri(W, H, s)
}
/** 遛娃公园：湖面摇船、林荫道、推车、小吃摊 */
export function parentOutingArt(): string {
  const W = 984, H = 396; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#DCEEDC'/>`
  s += `<circle cx='880' cy='62' r='40' fill='#F6D98A'/><circle cx='880' cy='62' r='58' fill='#F6D98A' opacity='0.3'/>`
  const rnd = seeded(151)
  for (let i = 0; i < 7; i++) {
    const x = 70 + rnd() * 820, y = 34 + rnd() * 54
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(44 + rnd() * 40)}' ry='${r1(13 + rnd() * 9)}' fill='#FFFFFF' opacity='${r1(0.55 + rnd() * 0.4)}'/>`
  }
  // 远林
  for (let i = 0; i < 12; i++) s += tree(40 + i * 84 + (i % 3) * 12, 216, 150 + (i % 4) * 26, i % 2 ? '#6B9A52' : '#5E8F5A', '#9ABF7A', 157 + i)
  // 湖面
  s += `<path d='M0 216 Q300 196 560 212 T984 206 L984 396 L0 396 Z' fill='#9CC8DC'/>`
  s += `<path d='M0 216 Q300 196 560 212 T984 206 L984 240 Q560 226 0 244 Z' fill='#BFE0EE'/>`
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = 232 + rnd() * 140
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(16 + rnd() * 26)} ${r1(-4 - rnd() * 4)} ${r1(40 + rnd() * 50)} 0' stroke='#FFFFFF' stroke-width='${r1(2.4 + rnd() * 2)}' fill='none' opacity='${r1(0.3 + rnd() * 0.5)}' stroke-linecap='round'/>`
  }
  // 摇船（天鹅船）
  s += `<ellipse cx='330' cy='318' rx='128' ry='17' fill='#5E8FA6' opacity='0.55'/>`
  s += `<path d='M226 300 Q240 338 330 340 Q420 338 436 300 L404 288 L258 288 Z' fill='#F2F6F8'/>`
  s += `<path d='M226 300 Q240 338 330 340 Q420 338 436 300 L424 296 Q410 326 330 328 Q252 326 238 296 Z' fill='#D95A6B'/>`
  s += `<path d='M258 288 Q266 244 306 240 L360 240 Q396 244 404 288 Z' fill='#FFF6EA'/>`
  s += `<path d='M404 288 Q440 268 442 226 Q443 200 424 192' stroke='#F2F6F8' stroke-width='30' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='422' cy='188' r='19' fill='#F2F6F8'/><path d='M438 184 l30 8 l-28 10 Z' fill='#F0A04E'/><circle cx='426' cy='184' r='4' fill='#33241C'/>`
  s += `<path d='M282 288 v-34 M330 288 v-40 M378 288 v-34' stroke='#C9B8A8' stroke-width='6'/>`
  s += `<path d='M262 248 Q330 224 398 248 L390 264 Q330 244 270 264 Z' fill='#E4572E'/>`
  // 船上亲子
  s += `<circle cx='308' cy='262' r='15' fill='#F2C49B'/><path d='M294 258 Q295 242 308 241 Q321 242 322 257 Q308 249 294 258' fill='#3A2A20'/>`
  s += `<circle cx='346' cy='268' r='11' fill='#F7C9A3'/><path d='M336 264 Q337 252 346 251 Q355 252 356 263 Q346 257 336 264' fill='#4A3428'/>`
  // 右侧草坪小路 + 推车 + 小吃摊
  s += `<path d='M640 396 Q700 286 830 252 L984 240 L984 396 Z' fill='#A8C98E'/>`
  s += `<path d='M700 396 Q756 300 856 262 L920 252 Q826 306 782 396 Z' fill='#E8DCC2'/>`
  s += grass(660, 386, 310, 56, '#6B9A52', 163, 36)
  // 推车
  s += `<path d='M742 322 Q746 282 788 278 L824 278 Q846 282 844 306 L840 322 Z' fill='#E76F51'/>`
  s += `<path d='M742 322 Q730 282 762 262 Q792 246 824 262 L788 278 Q758 282 742 322' fill='#F08A68'/>`
  s += `<circle cx='792' cy='272' r='16' fill='#F7C9A3'/><path d='M777 268 Q778 254 792 253 Q806 254 807 267 Q792 260 777 268' fill='#4A3428'/>`
  s += `<path d='M756 322 L742 356 M828 322 L842 356 M742 356 h100' stroke='#5A4A3A' stroke-width='7' stroke-linecap='round'/>`
  s += `<circle cx='746' cy='364' r='14' fill='#3A3230'/><circle cx='746' cy='364' r='6' fill='#B8C4CC'/>`
  s += `<circle cx='840' cy='364' r='14' fill='#3A3230'/><circle cx='840' cy='364' r='6' fill='#B8C4CC'/>`
  s += `<path d='M844 300 Q874 292 884 268' stroke='#5A4A3A' stroke-width='7' fill='none' stroke-linecap='round'/>`
  // 小吃摊（冰淇淋车）
  s += `<rect x='884' y='300' width='84' height='62' rx='8' fill='#FFF6EA'/><rect x='884' y='300' width='84' height='62' rx='8' fill='none' stroke='#C9A86A' stroke-width='3'/>`
  s += `<path d='M876 300 L926 262 L976 300 Z' fill='#D95A6B'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${890 + i * 20} ${292 - Math.abs(i - 1.5) * 4} l10 -16 l10 16 Z' fill='#FFF6EA' opacity='0.85'/>`
  s += `<path d='M926 318 l-13 -24 h26 Z' fill='#F2C49B'/><circle cx='926' cy='290' r='14' fill='#F2A7C3'/><circle cx='921' cy='285' r='4' fill='#FFF6EA'/>`
  s += `<circle cx='902' cy='368' r='11' fill='#3A3230'/><circle cx='950' cy='368' r='11' fill='#3A3230'/>`
  // 鸭子
  for (const [dx, dy] of [[120, 322], [168, 344], [560, 330]] as const) {
    s += `<ellipse cx='${dx}' cy='${dy}' rx='26' ry='15' fill='#FFF6EA'/><circle cx='${dx + 22}' cy='${dy - 14}' r='11' fill='#FFF6EA'/><path d='M${dx + 31} ${dy - 15} l16 4 l-15 6 Z' fill='#F0A04E'/><circle cx='${dx + 25}' cy='${dy - 17}' r='2.6' fill='#33241C'/>`
    s += `<path d='M${dx - 24} ${dy - 4} q-14 -12 -8 -22 q12 6 16 16 Z' fill='#EFE0C8'/>`
  }
  return uri(W, H, s)
}
/** 绘本封面三款：小熊刷牙 / 彩点互动 / 大小兔子 */
export function parentBookArt(kind: 0 | 1 | 2): string {
  const W = 240, H = 300; let s = ''
  if (kind === 0) {
    s += `<rect width='${W}' height='${H}' fill='#BFE0EE'/>`
    s += speck(W, H, 44, '#FFFFFF', 0.6, 167, 2.4)
    s += `<rect x='0' y='238' width='${W}' height='62' fill='#8FB0C4'/>`
    for (let i = 0; i < 4; i++) s += `<path d='M0 ${252 + i * 13} h240' stroke='#7E9DB2' stroke-width='3'/>`
    // 镜子与洗手台
    s += `<rect x='138' y='30' width='78' height='96' rx='38' fill='#EAF6FC'/><rect x='138' y='30' width='78' height='96' rx='38' fill='none' stroke='#C9A86A' stroke-width='7'/>`
    s += `<path d='M152 108 L196 44 M168 116 L210 54' stroke='#FFFFFF' stroke-width='8' opacity='0.7' stroke-linecap='round'/>`
    s += `<path d='M118 238 h104 l-12 30 h-80 Z' fill='#FFFDF6'/><rect x='158' y='268' width='24' height='32' fill='#D8E2EA'/>`
    s += `<path d='M170 238 v-26 q0 -12 16 -12' stroke='#8FA6B5' stroke-width='9' fill='none' stroke-linecap='round'/>`
    // 小熊刷牙
    s += `<circle cx='66' cy='96' r='21' fill='#B87E4E'/><circle cx='126' cy='96' r='21' fill='#B87E4E'/>`
    s += `<circle cx='66' cy='96' r='10' fill='#F2C49B'/><circle cx='126' cy='96' r='10' fill='#F2C49B'/>`
    s += `<ellipse cx='96' cy='140' rx='52' ry='48' fill='#C98A54'/>`
    s += `<ellipse cx='96' cy='158' rx='27' ry='21' fill='#F7E8D2'/><ellipse cx='96' cy='150' rx='10' ry='7' fill='#4A3428'/>`
    s += `<circle cx='78' cy='132' r='5.4' fill='#33241C'/><circle cx='114' cy='132' r='5.4' fill='#33241C'/>`
    s += `<path d='M84 168 q12 9 24 0' stroke='#8A5A44' stroke-width='4' fill='none' stroke-linecap='round'/>`
    s += `<path d='M52 300 Q54 214 96 204 Q138 214 140 300 Z' fill='#F2A7C3'/>`
    s += `<path d='M126 232 Q158 224 172 200' stroke='#C98A54' stroke-width='21' fill='none' stroke-linecap='round'/>`
    s += `<path d='M172 200 L146 172' stroke='#2A9D8F' stroke-width='9' stroke-linecap='round'/>`
    s += `<rect x='132' y='156' width='24' height='15' rx='5' fill='#FFFDF6' transform='rotate(-42 144 164)'/>`
    for (let i = 0; i < 7; i++) s += `<circle cx='${126 + (i % 3) * 13}' cy='${150 + Math.floor(i / 3) * 12}' r='${5 + (i % 3) * 2}' fill='#FFFFFF' opacity='0.92'/>`
    s += `<rect x='28' y='252' width='34' height='48' rx='7' fill='#5FA8D3'/><path d='M38 252 v-16 M52 252 v-22' stroke='#E4572E' stroke-width='8' stroke-linecap='round'/>`
  } else if (kind === 1) {
    s += `<rect width='${W}' height='${H}' fill='#FFF6EA'/>`
    const cols = ['#E4572E', '#2A9D8F', '#E9B949', '#5FA8D3', '#C2557E']
    const rnd = seeded(173)
    for (let i = 0; i < 30; i++) {
      const x = 24 + rnd() * 192, y = 24 + rnd() * 252, r = 7 + rnd() * 17
      s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='${cols[i % 5]}' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
    }
    s += `<circle cx='120' cy='140' r='62' fill='#E4572E'/><circle cx='98' cy='118' r='18' fill='#F08A68'/>`
    s += `<circle cx='120' cy='140' r='62' fill='none' stroke='#C2452E' stroke-width='5' stroke-dasharray='4 12' stroke-linecap='round'/>`
    // 小手按点
    s += `<path d='M240 226 Q196 218 168 192' stroke='#F7C9A3' stroke-width='34' fill='none' stroke-linecap='round'/>`
    s += `<ellipse cx='160' cy='186' rx='24' ry='20' fill='#F7C9A3'/>`
    for (let i = 0; i < 4; i++) s += `<path d='M${146 + i * 11} 172 q-3 -18 4 -28' stroke='#F7C9A3' stroke-width='10' fill='none' stroke-linecap='round'/>`
    s += `<path d='M206 208 l34 18 v44 l-34 -12 Z' fill='#2A9D8F'/>`
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += `<path d='M${r1(120 + Math.cos(a) * 78)} ${r1(140 + Math.sin(a) * 78)} l${r1(Math.cos(a) * 16)} ${r1(Math.sin(a) * 16)}' stroke='#E9B949' stroke-width='6' stroke-linecap='round'/>` }
  } else {
    s += `<rect width='${W}' height='${H}' fill='#2E3A52'/>`
    s += speck(W, 200, 80, '#F6E8C8', 0.8, 179, 2)
    s += `<path d='M196 36 a34 34 0 1 0 20 50 a27 27 0 1 1 -20 -50' fill='#F6D98A'/>`
    s += star(46, 52, 10, '#F6E8C8') + star(110, 34, 7, '#F6E8C8') + star(66, 112, 6, '#F2A7C3')
    s += `<path d='M0 252 Q80 228 150 246 T240 240 L240 300 L0 300 Z' fill='#3E5E4A'/>`
    s += grass(6, 292, 228, 52, '#5E8F5A', 181, 34)
    const rabbit = (x: number, y: number, sc: number, fur: string) => {
      let g = `<ellipse cx='${x}' cy='${y}' rx='${r1(40 * sc)}' ry='${r1(30 * sc)}' fill='${fur}'/>`
      g += `<circle cx='${r1(x + 30 * sc)}' cy='${r1(y - 30 * sc)}' r='${r1(24 * sc)}' fill='${fur}'/>`
      for (const sd of [-1, 1]) {
        g += `<ellipse cx='${r1(x + 30 * sc + sd * 11 * sc)}' cy='${r1(y - 78 * sc)}' rx='${r1(9 * sc)}' ry='${r1(30 * sc)}' fill='${fur}' transform='rotate(${sd * 9} ${r1(x + 30 * sc + sd * 11 * sc)} ${r1(y - 78 * sc)})'/>`
        g += `<ellipse cx='${r1(x + 30 * sc + sd * 11 * sc)}' cy='${r1(y - 78 * sc)}' rx='${r1(4.4 * sc)}' ry='${r1(21 * sc)}' fill='#F2A7C3' transform='rotate(${sd * 9} ${r1(x + 30 * sc + sd * 11 * sc)} ${r1(y - 78 * sc)})'/>`
      }
      g += `<circle cx='${r1(x + 38 * sc)}' cy='${r1(y - 34 * sc)}' r='${r1(3.6 * sc)}' fill='#33241C'/>`
      g += `<ellipse cx='${r1(x + 52 * sc)}' cy='${r1(y - 24 * sc)}' rx='${r1(5 * sc)}' ry='${r1(3.6 * sc)}' fill='#E88AA0'/>`
      g += `<ellipse cx='${r1(x - 38 * sc)}' cy='${r1(y - 8 * sc)}' rx='${r1(13 * sc)}' ry='${r1(12 * sc)}' fill='#FFF6EA'/>`
      g += `<ellipse cx='${r1(x + 16 * sc)}' cy='${r1(y + 26 * sc)}' rx='${r1(20 * sc)}' ry='${r1(8 * sc)}' fill='${fur}'/>`
      return g
    }
    s += rabbit(88, 238, 1.15, '#8A8FA3')
    s += rabbit(168, 254, 0.72, '#E8E0D2')
    // 爱心
    s += `<path d='M120 102 q-21 -24 -38 -6 q-16 16 6 35 l32 26 l32 -26 q22 -19 6 -35 q-17 -18 -38 6' fill='#E4576B'/>`
    s += `<path d='M98 100 q-10 2 -11 11' stroke='#F2A7B8' stroke-width='7' fill='none' stroke-linecap='round'/>`
  }
  s += tex(W, H, 170, '#8A6B48', 431)
  s += `<rect x='0' y='0' width='16' height='${H}' fill='#000000' opacity='0.16'/><rect x='16' y='0' width='4' height='${H}' fill='#FFFFFF' opacity='0.35'/>`
  return uri(W, H, s)
}

// ── health ────────────────────────────────────────────────────────────
/** 护胃贴士：茶桌一角——茶壶茶杯、汤碗、泡脚盆与毛巾 */
export function healthWellnessArt(): string {
  const W = 320, H = 280; let s = ''
  s += speck(W, H, 56, '#C9A87E', 0.45, 191, 2.2)
  s += `<ellipse cx='160' cy='248' rx='146' ry='22' fill='#DDBE96'/>`
  s += `<path d='M22 226 h276 l-16 26 h-244 Z' fill='#A87E58'/>`
  s += wood(30, 230, 260, 18, '#7E5A3A', 193, 2)
  // 茶壶
  s += `<ellipse cx='104' cy='226' rx='58' ry='10' fill='#000000' opacity='0.14'/>`
  s += `<path d='M52 222 Q44 162 104 156 Q164 162 156 222 Q104 236 52 222 Z' fill='#8C5A3A'/>`
  s += `<path d='M52 222 Q44 162 104 156 Q84 186 84 230 Q62 230 52 222 Z' fill='#A87048'/>`
  s += `<ellipse cx='104' cy='158' rx='34' ry='11' fill='#6E452A'/><circle cx='104' cy='148' r='10' fill='#6E452A'/>`
  s += `<path d='M154 182 Q192 172 200 142 Q176 146 158 164 Z' fill='#8C5A3A'/>`
  s += `<path d='M54 176 Q18 186 26 214 Q34 234 58 226' stroke='#6E452A' stroke-width='13' fill='none'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${66 + i * 6} ${196 + i * 12} Q104 ${206 + i * 12} ${142 - i * 6} ${196 + i * 12}' stroke='#6E452A' stroke-width='3.4' fill='none' opacity='0.65'/>`
  s += steam(104, 140, 52, '#B89A6B', 0.6, 197)
  // 茶杯与汤碗
  s += `<path d='M196 206 h62 q-3 24 -31 24 q-28 0 -31 -24' fill='#FFF7EC'/><ellipse cx='227' cy='206' rx='31' ry='8' fill='#D9A84E'/>`
  s += `<path d='M204 204 q12 -5 23 0 q12 5 23 0' stroke='#B8860B' stroke-width='3.4' fill='none'/>`
  s += steam(227, 196, 40, '#B89A6B', 0.55, 199)
  s += `<path d='M238 238 h68 q-4 20 -34 20 q-30 0 -34 -20' fill='#B4472C'/><ellipse cx='272' cy='238' rx='34' ry='9' fill='#F0C48A'/>`
  for (let i = 0; i < 8; i++) s += `<circle cx='${250 + (i % 4) * 15}' cy='${235 + Math.floor(i / 4) * 6}' r='4.4' fill='${i % 2 ? '#7FAE6B' : '#E4572E'}'/>`
  // 枸杞枝与姜片
  s += `<path d='M36 252 Q70 232 104 244' stroke='#6B8E4A' stroke-width='5' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 7; i++) {
    const x = 44 + i * 10, y = 246 - Math.sin(i) * 7
    s += `<ellipse cx='${x}' cy='${r1(y)}' rx='7' ry='10' fill='#C23B2E' transform='rotate(${i * 24 - 60} ${x} ${r1(y)})'/>`
    s += `<ellipse cx='${x + 8}' cy='${r1(y - 10)}' rx='11' ry='5' fill='#7FAE6B' transform='rotate(-30 ${x + 8} ${r1(y - 10)})'/>`
  }
  s += tex(320, 280, 70, '#8C5A3A', 409)
  return uri(W, H, s)
}
/** 睡眠打卡：床上熟睡的人、台灯、闹钟、窗外月亮 */
export function healthSleepArt(): string {
  const W = 380, H = 260; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#2A2748'/>`
  s += speck(W, 150, 70, '#F6E8C8', 0.7, 211, 1.9)
  s += `<path d='M330 30 a26 26 0 1 0 16 38 a20 20 0 1 1 -16 -38' fill='#F6D98A'/>`
  s += star(52, 44, 9, '#F6E8C8') + star(120, 30, 6, '#F2A7C3') + star(262, 52, 7, '#F6E8C8')
  // 床头板与床
  s += `<rect x='22' y='92' width='34' height='140' rx='14' fill='#6E4A34'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${30 + i * 7} 104 v116' stroke='#553826' stroke-width='3.4' opacity='0.8'/>`
  s += `<rect x='22' y='206' width='336' height='26' rx='10' fill='#7E5A3E'/>`
  s += `<rect x='44' y='182' width='314' height='34' rx='15' fill='#EFE6F2'/>`
  // 被子（起伏）与睡人
  s += `<path d='M118 216 Q130 158 196 154 Q252 150 282 176 Q330 176 352 196 L352 216 Z' fill='#8E7CC3'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${150 + i * 42} 216 q8 -30 0 -54' stroke='#6E5CA8' stroke-width='4.4' fill='none' opacity='0.75'/>`
  s += star(196, 186, 11, '#F6E8C8') + star(262, 196, 9, '#F6E8C8') + star(316, 200, 8, '#F2A7C3')
  s += `<ellipse cx='96' cy='176' rx='52' ry='26' fill='#FFFDF6'/>`
  s += `<circle cx='102' cy='158' r='34' fill='#F2C49B'/>`
  s += `<path d='M70 150 Q68 116 104 114 Q140 118 136 152 Q120 132 102 133 Q84 132 70 150 Z' fill='#3A2A3E'/>`
  s += `<path d='M134 140 Q156 168 146 196 Q128 172 128 146 Z' fill='#3A2A3E'/>`
  for (const sd of [-1, 1]) s += `<path d='M${102 + sd * 17} 160 q${sd * 6} 5 ${sd * 12} 0' stroke='#6B4A34' stroke-width='3.8' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='84' cy='172' rx='9' ry='6' fill='#F2A7A0' opacity='0.65'/><ellipse cx='102' cy='174' rx='6' ry='4.4' fill='#C97B6B'/>`
  s += `<path d='M132 190 Q158 184 172 168' stroke='#F2C49B' stroke-width='17' fill='none' stroke-linecap='round'/>`
  // 床头柜台灯闹钟
  s += `<rect x='306' y='196' width='62' height='52' rx='7' fill='#553826'/>`
  s += `<path d='M337 196 v-34' stroke='#3A2A1C' stroke-width='7'/><path d='M316 162 h42 l-8 -30 h-26 Z' fill='#F0B860'/>`
  s += `<ellipse cx='337' cy='150' rx='40' ry='30' fill='#F0B860' opacity='0.22'/>`
  s += `<circle cx='322' cy='222' r='15' fill='#FFF6EA'/><circle cx='322' cy='222' r='15' fill='none' stroke='#B4472C' stroke-width='4'/>`
  s += `<path d='M322 222 v-9 M322 222 l7 4' stroke='#3A2A1C' stroke-width='3.4' stroke-linecap='round'/>`
  s += `<path d='M310 210 l-7 -9 M334 210 l7 -9' stroke='#B4472C' stroke-width='4.4' stroke-linecap='round'/>`
  s += tex(380, 260, 60, '#F6E8C8', 411)
  return uri(W, H, s)
}
/** 睡眠打卡勾叉列（SVG） */
export function healthSleepMarksArt(): string {
  const W = 112, H = 700; let s = ''
  const ok = [1, 1, 0, 1, 1, 1, 1]
  ok.forEach((v, i) => {
    const cy = 40 + i * 96
    s += `<circle cx='56' cy='${cy}' r='27' fill='${v ? '#F0B860' : '#5A4A63'}' opacity='${v ? 0.22 : 0.5}'/>`
    s += v ? tick(56, cy, 38, '#F0B860', 9) : cross(56, cy, 34, '#E88AA0', 9)
  })
  s += tex(112, 700, 240, '#F0B860', 413)
  return uri(W, H, s)
}
/** 霜降：柿子树枝、霜叶、竹篮柿子 */
export function healthSolarArt(): string {
  const W = 360, H = 320; let s = ''
  s += speck(W, H, 60, '#D9BE96', 0.45, 223, 2.2)
  // 主枝
  s += `<path d='M-10 66 Q140 30 250 74 Q320 100 370 84' stroke='#5A4030' stroke-width='17' fill='none' stroke-linecap='round'/>`
  s += `<path d='M96 48 Q140 96 138 150 M214 62 Q252 104 246 158 M300 84 Q330 122 324 168' stroke='#5A4030' stroke-width='10' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 8; i++) s += `<path d='M${20 + i * 44} ${58 - Math.sin(i) * 10} q14 6 28 2' stroke='#3E2C20' stroke-width='3.4' fill='none' opacity='0.7'/>`
  // 霜叶
  const rnd = seeded(227)
  for (let i = 0; i < 34; i++) {
    const x = 16 + rnd() * 328, y = 30 + rnd() * 150, rot = rnd() * 160 - 80
    const c = ['#C97A34', '#B4553A', '#D9A84E', '#8A9A5B'][i % 4]
    s += `<path d='M${r1(x)} ${r1(y)} q16 -20 34 -14 q-6 20 -26 24 q-12 2 -8 -10' fill='${c}' opacity='${r1(0.65 + rnd() * 0.35)}' transform='rotate(${r1(rot)} ${r1(x)} ${r1(y)})'/>`
    s += `<path d='M${r1(x)} ${r1(y)} q14 -8 30 -13' stroke='#FFF6EA' stroke-width='2' fill='none' opacity='0.55' transform='rotate(${r1(rot)} ${r1(x)} ${r1(y)})'/>`
  }
  // 柿子
  const persimmon = (x: number, y: number, r: number) => {
    let g = `<path d='M${x} ${y - r - 16} v14' stroke='#5A4030' stroke-width='6' stroke-linecap='round'/>`
    g += `<ellipse cx='${x}' cy='${y}' rx='${r}' ry='${r1(r * 0.86)}' fill='#E4572E'/>`
    g += `<ellipse cx='${r1(x - r * 0.34)}' cy='${r1(y - r * 0.3)}' rx='${r1(r * 0.36)}' ry='${r1(r * 0.5)}' fill='#F08A4E'/>`
    g += `<path d='M${x - r * 0.5} ${y - r * 0.78} Q${x} ${y - r * 0.58} ${x + r * 0.5} ${y - r * 0.78} Q${x + r * 0.34} ${y - r * 0.44} ${x} ${y - r * 0.5} Q${x - r * 0.34} ${y - r * 0.44} ${x - r * 0.5} ${y - r * 0.78} Z' fill='#5E7E3E'/>`
    g += `<path d='M${x} ${y + r * 0.4} q4 8 0 14' stroke='#B4472C' stroke-width='3.4' fill='none' opacity='0.7'/>`
    for (let i = 0; i < 6; i++) g += `<circle cx='${r1(x + (rnd() - 0.5) * r * 1.3)}' cy='${r1(y - r * 0.5 + rnd() * r * 0.5)}' r='${r1(1.8 + rnd() * 2.4)}' fill='#FFFFFF' opacity='0.75'/>`
    return g
  }
  s += persimmon(88, 128, 40) + persimmon(196, 104, 46) + persimmon(292, 140, 38) + persimmon(140, 186, 32)
  // 竹篮
  s += `<path d='M96 252 h168 l-18 58 h-132 Z' fill='#C9A86A'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${112 + i * 27} 252 l${-8 + i * 3} 58' stroke='#A87E48' stroke-width='5'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${100 + i * 6} ${268 + i * 16} h${160 - i * 12}' stroke='#A87E48' stroke-width='4.4' fill='none'/>`
  s += `<path d='M110 252 Q180 196 250 252' stroke='#A87E48' stroke-width='9' fill='none'/>`
  s += persimmon(138, 244, 30) + persimmon(196, 238, 34) + persimmon(244, 248, 27)
  s += `<ellipse cx='180' cy='314' rx='130' ry='10' fill='#000000' opacity='0.1'/>`
  return uri(W, H, s)
}
/** 体检报告：医生桌一角——报告夹、听诊器、血压计 */
export function healthCheckupArt(): string {
  const W = 260, H = 300; let s = ''
  s += speck(W, H, 48, '#B8C4CC', 0.45, 229, 2)
  s += `<ellipse cx='130' cy='278' rx='112' ry='17' fill='#DCE4E8'/>`
  // 报告夹
  s += `<rect x='36' y='52' width='150' height='208' rx='12' fill='#4E7E96'/>`
  s += `<rect x='48' y='66' width='126' height='182' rx='8' fill='#FFFDF6'/>`
  s += `<rect x='86' y='38' width='50' height='30' rx='9' fill='#8FA6B5'/><circle cx='111' cy='53' r='8' fill='#5E7E96'/>`
  s += `<rect x='64' y='86' width='72' height='13' rx='6' fill='#22384A'/>`
  for (let i = 0; i < 6; i++) {
    const y = 120 + i * 20
    s += `<rect x='64' y='${y}' width='${44 + (i % 3) * 10}' height='9' rx='4' fill='#B8C4CC'/>`
    s += `<rect x='132' y='${y}' width='26' height='9' rx='4' fill='${i === 1 || i === 4 ? '#C9593D' : '#4E8C6A'}'/>`
  }
  s += `<circle cx='146' cy='226' r='17' fill='none' stroke='#C9593D' stroke-width='4'/>`
  s += tick(146, 226, 20, '#C9593D', 4.4)
  // 听诊器
  s += `<path d='M196 96 Q236 130 224 186 Q216 228 178 232' stroke='#22384A' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M196 96 Q176 66 148 60 M196 96 Q214 64 240 62' stroke='#8FA6B5' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='146' cy='58' r='9' fill='#22384A'/><circle cx='242' cy='60' r='9' fill='#22384A'/>`
  s += `<circle cx='172' cy='234' r='21' fill='#B8C4CC'/><circle cx='172' cy='234' r='14' fill='#DCE4E8'/><circle cx='172' cy='234' r='6' fill='#8FA6B5'/>`
  // 血压计袖带与表盘
  s += `<path d='M196 252 q34 -16 52 4 q-6 22 -34 20 q-24 -2 -18 -24' fill='#7E9DB2'/>`
  s += `<circle cx='222' cy='240' r='17' fill='#FFFDF6'/><circle cx='222' cy='240' r='17' fill='none' stroke='#22384A' stroke-width='4'/>`
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.75 + i * 0.25); s += `<path d='M${r1(222 + Math.cos(a) * 11)} ${r1(240 + Math.sin(a) * 11)} l${r1(Math.cos(a) * 4)} ${r1(Math.sin(a) * 4)}' stroke='#8A9AA6' stroke-width='2.4'/>` }
  s += `<path d='M222 240 l8 -8' stroke='#C9593D' stroke-width='3.6' stroke-linecap='round'/>`
  s += tex(260, 300, 120, '#5E7E96', 415)
  return uri(W, H, s)
}
/** 一周早餐：托盘——煎蛋吐司、牛奶、玉米、坚果 */
export function healthBreakfastArt(): string {
  const W = 320, H = 260; let s = ''
  s += speck(W, H, 52, '#D9BE96', 0.45, 233, 2.2)
  s += `<ellipse cx='160' cy='228' rx='148' ry='24' fill='#E4CFA8'/>`
  s += `<path d='M24 208 h272 l-18 26 h-236 Z' fill='#A87E58'/>`
  s += wood(36, 212, 248, 18, '#7E5A3A', 239, 2)
  // 盘子吐司煎蛋
  s += `<ellipse cx='118' cy='196' rx='86' ry='24' fill='#FFFDF6'/><ellipse cx='118' cy='192' rx='72' ry='19' fill='#F0E6D2'/>`
  s += `<path d='M62 188 L62 128 Q62 102 92 100 L128 100 Q158 102 158 128 L158 188 Q110 200 62 188 Z' fill='#E8B46E'/>`
  s += `<path d='M72 184 L72 130 Q72 112 94 110 L126 110 Q148 112 148 130 L148 184 Q110 194 72 184 Z' fill='#F7DCAC'/>`
  s += `<path d='M78 152 Q74 128 102 124 Q134 120 142 142 Q150 164 128 172 Q96 182 82 166 Q76 160 78 152 Z' fill='#FFFDF6'/>`
  s += `<circle cx='110' cy='148' r='17' fill='#F0A04E'/><circle cx='104' cy='142' r='6' fill='#F7C48A'/>`
  for (let i = 0; i < 10; i++) s += `<circle cx='${80 + (i % 5) * 15}' cy='${118 + Math.floor(i / 5) * 58}' r='2.6' fill='#C98A3E' opacity='0.7'/>`
  s += steam(110, 104, 44, '#B89A6B', 0.55, 241)
  // 牛奶杯
  s += `<path d='M214 116 h58 l-7 84 h-44 Z' fill='#DCEEF6' opacity='0.85'/>`
  s += `<path d='M218 140 h50 l-5 60 h-40 Z' fill='#FFFDF6'/>`
  s += `<ellipse cx='243' cy='140' rx='25' ry='7' fill='#F0E6D2'/>`
  s += `<path d='M226 124 v66' stroke='#FFFFFF' stroke-width='7' opacity='0.8' stroke-linecap='round'/>`
  s += `<path d='M252 116 L276 62' stroke='#E4572E' stroke-width='10' stroke-linecap='round'/>`
  s += `<path d='M258 100 l12 -4 M264 84 l12 -4' stroke='#FFF6EA' stroke-width='5'/>`
  // 玉米与坚果小碟
  s += `<g transform='rotate(-24 286 196)'><rect x='268' y='158' width='36' height='76' rx='17' fill='#F6C93E'/>`
  for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) s += `<circle cx='${278 + c * 10}' cy='${170 + r * 11}' r='4.4' fill='${(r + c) % 2 ? '#E9B949' : '#FBE08A'}'/>`
  s += `<path d='M268 220 Q246 244 232 236 Q252 214 268 206 Z' fill='#7FAE6B'/><path d='M304 220 Q326 244 340 236 Q320 214 304 206 Z' fill='#6B9A52'/></g>`
  s += `<ellipse cx='52' cy='216' rx='34' ry='13' fill='#FFFDF6'/>`
  for (let i = 0; i < 9; i++) s += `<ellipse cx='${34 + (i % 3) * 17}' cy='${208 + Math.floor(i / 3) * 7}' rx='8' ry='6' fill='${i % 2 ? '#A8643C' : '#C98A54'}' transform='rotate(${i * 30} ${34 + (i % 3) * 17} ${208 + Math.floor(i / 3) * 7})'/>`
  s += tex(320, 260, 70, '#B87E4E', 417)
  return uri(W, H, s)
}
/** 饮水打卡：八只玻璃杯（五满三空）+ 水位气泡柠檬片 */
export function healthWaterArt(): string {
  const W = 900, H = 440; let s = ''
  const rnd = seeded(251)
  const glass = (cx: number, cy: number, filled: boolean, idx: number) => {
    let g = `<ellipse cx='${cx}' cy='${cy + 82}' rx='62' ry='11' fill='#000000' opacity='0.1'/>`
    g += `<path d='M${cx - 52} ${cy - 72} L${cx - 42} ${cy + 72} Q${cx} ${cy + 84} ${cx + 42} ${cy + 72} L${cx + 52} ${cy - 72} Z' fill='#DCEEF6' opacity='0.55'/>`
    if (filled) {
      const top = cy - 38 - (idx % 3) * 8
      g += `<path d='M${cx - 47} ${top} L${cx - 40} ${cy + 68} Q${cx} ${cy + 79} ${cx + 40} ${cy + 68} L${cx + 47} ${top} Q${cx} ${top + 13} ${cx - 47} ${top} Z' fill='#7FB8DC'/>`
      g += `<path d='M${cx - 47} ${top} Q${cx - 20} ${top - 9} ${cx} ${top} Q${cx + 22} ${top + 9} ${cx + 47} ${top} Q${cx} ${top + 13} ${cx - 47} ${top} Z' fill='#BFE0F2'/>`
      for (let i = 0; i < 14; i++) g += `<circle cx='${r1(cx - 34 + rnd() * 68)}' cy='${r1(top + 16 + rnd() * 84)}' r='${r1(2 + rnd() * 4.4)}' fill='#EAF6FC' opacity='${r1(0.45 + rnd() * 0.5)}'/>`
      g += tick(cx, cy + 22, 52, '#FFFDF6', 11)
    } else {
      g += `<path d='M${cx - 44} ${cy + 46} L${cx - 41} ${cy + 68} Q${cx} ${cy + 79} ${cx + 41} ${cy + 68} L${cx + 44} ${cy + 46} Q${cx} ${cy + 56} ${cx - 44} ${cy + 46} Z' fill='#BFE0F2' opacity='0.8'/>`
    }
    g += `<path d='M${cx - 52} ${cy - 72} L${cx - 42} ${cy + 72} Q${cx} ${cy + 84} ${cx + 42} ${cy + 72} L${cx + 52} ${cy - 72}' fill='none' stroke='#8FA6B5' stroke-width='5'/>`
    g += `<ellipse cx='${cx}' cy='${cy - 72}' rx='52' ry='11' fill='none' stroke='#8FA6B5' stroke-width='5'/>`
    g += `<path d='M${cx - 36} ${cy - 54} L${cx - 30} ${cy + 52}' stroke='#FFFFFF' stroke-width='8' opacity='0.65' stroke-linecap='round'/>`
    for (let i = 0; i < 3; i++) g += `<path d='M${cx + 30} ${cy - 30 + i * 34} h13' stroke='#8FA6B5' stroke-width='4' stroke-linecap='round' opacity='0.8'/>`
    return g
  }
  const cols = [105, 345, 585, 825]
  cols.forEach((cx, i) => { s += glass(cx, 96, true, i) })
  cols.forEach((cx, i) => { s += glass(cx, 356, i === 0, i + 4) })
  // 柠檬片与水壶点缀
  s += `<circle cx='452' cy='216' r='27' fill='#F6D93E'/><circle cx='452' cy='216' r='21' fill='#FBEA8A'/>`
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s += `<path d='M452 216 L${r1(452 + Math.cos(a) * 20)} ${r1(216 + Math.sin(a) * 20)}' stroke='#E9C93E' stroke-width='3.4'/>` }
  return uri(W, H, s)
}
/** 护颈拉伸（弱卡重画）：四格办公室场景，四种姿态人物+桌椅窗绿植 */
export function neckArtP6(): string {
  const W = 1080, H = 1360; let s = ''
  const cell = (x: number, y: number, bg: string) => {
    let g = `<rect x='${x + 18}' y='${y + 14}' width='480' height='612' rx='34' fill='${bg}'/>`
    g += `<rect x='${x + 18}' y='${y + 14}' width='480' height='612' rx='34' fill='none' stroke='#3A2418' stroke-width='4' opacity='0.16'/>`
    // 窗
    g += `<rect x='${x + 322}' y='${y + 52}' width='132' height='168' rx='12' fill='#EAF2F0'/><rect x='${x + 322}' y='${y + 52}' width='132' height='168' rx='12' fill='none' stroke='#A87E58' stroke-width='8'/>`
    g += `<path d='M${x + 388} ${y + 52} v168 M${x + 322} ${y + 136} h132' stroke='#A87E58' stroke-width='6'/>`
    g += `<circle cx='${x + 420}' cy='${y + 92}' r='19' fill='#F6D98A'/>`
    g += `<ellipse cx='${x + 356}' cy='${y + 104}' rx='27' ry='10' fill='#FFFFFF' opacity='0.85'/>`
    // 挂画与绿植
    g += `<rect x='${x + 52}' y='${y + 58}' width='92' height='72' rx='8' fill='#FFF7EC'/><rect x='${x + 52}' y='${y + 58}' width='92' height='72' rx='8' fill='none' stroke='#A87E58' stroke-width='6'/>`
    g += tree(x + 98, y + 124, 62, '#7FAE6B', '#A8C98E', x + y)
    g += `<path d='M${x + 414} ${y + 470} h52 l-8 58 h-36 Z' fill='#B4472C'/>`
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.34
      g += `<path d='M${x + 440} ${y + 472} Q${r1(x + 440 + Math.cos(a) * 40)} ${r1(y + 472 + Math.sin(a) * 52)} ${r1(x + 440 + Math.cos(a) * 62)} ${r1(y + 472 + Math.sin(a) * 86)}' stroke='#5E8F5A' stroke-width='9' fill='none' stroke-linecap='round'/>`
    }
    // 地板
    g += `<path d='M${x + 18} ${y + 528} h480 v64 q0 34 -34 34 h-412 q-34 0 -34 -34 Z' fill='#DDBE96' opacity='0.75'/>`
    for (let i = 0; i < 4; i++) g += `<path d='M${x + 30} ${y + 548 + i * 20} h456' stroke='#C9A87E' stroke-width='3' opacity='0.7'/>`
    // 办公桌 + 显示器 + 键盘水杯（左侧）
    g += `<rect x='${x + 40}' y='${y + 428}' width='212' height='20' rx='8' fill='#8A6B48'/>`
    g += `<rect x='${x + 56}' y='${y + 448}' width='16' height='92' fill='#6E5538'/><rect x='${x + 220}' y='${y + 448}' width='16' height='92' fill='#6E5538'/>`
    g += `<rect x='${x + 62}' y='${y + 318}' width='128' height='88' rx='10' fill='#2E3438'/><rect x='${x + 70}' y='${y + 326}' width='112' height='72' rx='6' fill='#DCEEF6'/>`
    for (let i = 0; i < 4; i++) g += `<rect x='${x + 80}' y='${y + 336 + i * 15}' width='${64 - (i % 2) * 22}' height='8' rx='4' fill='#8FA6B5'/>`
    g += `<path d='M${x + 126} ${y + 406} v22 M${x + 96} ${y + 428} h60' stroke='#2E3438' stroke-width='9' stroke-linecap='round'/>`
    g += `<rect x='${x + 84}' y='${y + 414}' width='104' height='14' rx='6' fill='#E8E0D2'/>`
    for (let i = 0; i < 8; i++) g += `<rect x='${x + 90 + i * 12}' y='${y + 418}' width='8' height='6' rx='2' fill='#B8A88E'/>`
    g += `<path d='M${x + 206} ${y + 398} h34 l-4 30 h-26 Z' fill='#E07A3F'/><path d='M${x + 240} ${y + 406} q16 4 8 16' stroke='#E07A3F' stroke-width='6' fill='none'/>`
    g += steam(x + 223, y + 392, 34, '#B89A6B', 0.55, x + y + 3)
    // 编号牌底（文字由模板元素叠加）
    g += `<circle cx='${x + 66}' cy='${y + 78}' r='40' fill='#B4472C'/><circle cx='${x + 66}' cy='${y + 78}' r='40' fill='none' stroke='#8C3520' stroke-width='4'/>`
    return g
  }
  const figure = (cx: number, groundY: number, pose: number) => {
    const skin = '#F2C49B', hair = '#3A2A20', top = ['#3F7D6B', '#B4472C', '#4E7E96', '#C98A3E'][pose], bottom = '#4A4238'
    let g = person(cx, groundY, 360, skin, hair, top, bottom, pose % 2 === 0)
    const shY = groundY - 360 * 0.76, headY = groundY - 360 + 360 * 0.105
    if (pose === 0) {
      // 抬头望天：双臂上举，头后仰（以发髻与面部高光示意，另画视线虚线到窗）
      g += arm(cx - 52, shY, cx - 96, shY - 70, cx - 82, shY - 148, 30, top, skin)
      g += arm(cx + 52, shY, cx + 96, shY - 70, cx + 82, shY - 148, 30, top, skin)
      g += `<path d='M${cx + 30} ${headY - 18} Q${cx + 110} ${headY - 76} ${cx + 168} ${headY - 84}' stroke='#E07A3F' stroke-width='5' fill='none' stroke-dasharray='2 13' stroke-linecap='round'/>`
      g += `<path d='M${cx - 44} ${headY - 44} Q${cx} ${headY - 70} ${cx + 44} ${headY - 44}' stroke='#E07A3F' stroke-width='5' fill='none' stroke-dasharray='2 12' stroke-linecap='round'/>`
    } else if (pose === 1) {
      // 侧颈拉伸：一手扶头侧倾，一手垂放
      g += arm(cx + 52, shY, cx + 104, shY - 58, cx + 46, headY - 30, 30, top, skin)
      g += arm(cx - 52, shY, cx - 84, shY + 66, cx - 76, shY + 132, 30, top, skin)
      g += `<path d='M${cx - 58} ${headY - 30} Q${cx - 96} ${headY + 22} ${cx - 70} ${headY + 66}' stroke='#E07A3F' stroke-width='5' fill='none' stroke-dasharray='2 12' stroke-linecap='round'/>`
      g += `<path d='M${cx - 30} ${shY - 6} q-26 26 -22 58' stroke='#E07A3F' stroke-width='5' fill='none' stroke-dasharray='2 11' stroke-linecap='round'/>`
    } else if (pose === 2) {
      // 转肩绕环：双臂侧平举 + 环绕箭头弧
      g += arm(cx - 52, shY, cx - 118, shY - 16, cx - 168, shY - 52, 30, top, skin)
      g += arm(cx + 52, shY, cx + 118, shY - 16, cx + 168, shY - 52, 30, top, skin)
      for (const sd of [-1, 1]) {
        g += `<path d='M${cx + sd * 74} ${shY - 58} A58 58 0 1 1 ${cx + sd * 128} ${shY + 30}' stroke='#E07A3F' stroke-width='6' fill='none' stroke-dasharray='3 13' stroke-linecap='round'/>`
        g += `<path d='M${cx + sd * 128} ${shY + 30} l${-sd * 4} -24 l${sd * 24} 12 Z' fill='#E07A3F'/>`
      }
    } else {
      // 收下巴：一手指下巴，一手扶腰，颈部对齐虚线
      g += arm(cx + 52, shY, cx + 92, shY + 54, cx + 34, headY + 44, 30, top, skin)
      g += arm(cx - 52, shY, cx - 92, shY + 62, cx - 48, shY + 118, 30, top, skin)
      g += `<path d='M${cx} ${headY - 62} V${shY + 66}' stroke='#E07A3F' stroke-width='5' stroke-dasharray='3 12' stroke-linecap='round'/>`
      g += `<path d='M${cx + 66} ${headY + 30} h-34 M${cx + 40} ${headY + 18} l-12 12 l12 12' stroke='#E07A3F' stroke-width='6' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
    }
    return g
  }
  const bgs = ['#FFF3E0', '#FDF0E2', '#FFF6EA', '#FDF3E3']
  const pos: Array<[number, number]> = [[24, 6], [540, 6], [24, 674], [540, 674]]
  pos.forEach(([x, y], i) => {
    s += cell(x, y, bgs[i])
    s += figure(x + 292, y + 552, i)
  })
  s += speck(W, H, 90, '#C9A87E', 0.3, 257, 2)
  return uri(W, H, s)
}

// ── festival ──────────────────────────────────────────────────────────
/** 春节开门红：老宅店面——门楣、春联、灯笼、福袋与鞭炮 */
export function festSpringArt(): string {
  const W = 840, H = 220; let s = ''
  // 屋檐瓦
  s += `<path d='M30 58 L420 8 L810 58 L786 84 L420 40 L54 84 Z' fill='#5A2E22'/>`
  for (let i = 0; i < 26; i++) {
    const x = 66 + i * 28, y = 74 - Math.abs(i - 12.5) * 2.1
    s += `<path d='M${r1(x)} ${r1(y)} q13 10 26 0' stroke='#7E4432' stroke-width='5' fill='none'/>`
  }
  s += `<circle cx='420' cy='30' r='17' fill='#E7B10A'/><circle cx='420' cy='30' r='10' fill='#B91C1C'/>`
  // 门框与双开门
  s += `<rect x='300' y='76' width='240' height='144' fill='#7E2A1E'/>`
  s += `<rect x='316' y='90' width='96' height='130' fill='#9E1B1B'/><rect x='428' y='90' width='96' height='130' fill='#9E1B1B'/>`
  for (const dx of [316, 428]) for (let i = 0; i < 3; i++) s += `<rect x='${dx + 12}' y='${102 + i * 40}' width='72' height='30' rx='5' fill='none' stroke='#E7B10A' stroke-width='3.4' opacity='0.75'/>`
  s += `<circle cx='404' cy='158' r='13' fill='none' stroke='#E7B10A' stroke-width='6'/><circle cx='436' cy='158' r='13' fill='none' stroke='#E7B10A' stroke-width='6'/>`
  s += `<rect x='352' y='58' width='136' height='30' rx='6' fill='#2B1A10'/><rect x='352' y='58' width='136' height='30' rx='6' fill='none' stroke='#E7B10A' stroke-width='3.4'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='${368 + i * 30}' y='67' width='18' height='12' rx='3' fill='#F3C969'/>`
  // 春联（无字，描金纹）
  for (const cx of [262, 566]) {
    s += `<rect x='${cx}' y='76' width='34' height='144' fill='#C1272D'/><rect x='${cx}' y='76' width='34' height='144' fill='none' stroke='#E7B10A' stroke-width='3'/>`
    for (let i = 0; i < 5; i++) s += `<path d='M${cx + 8} ${96 + i * 26} h18 M${cx + 17} ${88 + i * 26} v18' stroke='#F3C969' stroke-width='4' stroke-linecap='round' opacity='0.9'/>`
  }
  // 窗格与梅枝
  for (const wx of [96, 648]) {
    s += `<rect x='${wx}' y='92' width='118' height='104' fill='#F7E3C2'/><rect x='${wx}' y='92' width='118' height='104' fill='none' stroke='#5A2E22' stroke-width='8'/>`
    for (let i = 1; i < 3; i++) { s += `<path d='M${wx + i * 39} 92 v104 M${wx} ${92 + i * 35} h118' stroke='#5A2E22' stroke-width='5'/>` }
    s += `<path d='M${wx + 14} 184 Q${wx + 52} 140 ${wx + 96} 108' stroke='#5A3428' stroke-width='6' fill='none' stroke-linecap='round'/>`
    const rnd = seeded(wx)
    for (let i = 0; i < 12; i++) {
      const x = wx + 22 + rnd() * 76, y = 108 + rnd() * 66
      for (let j = 0; j < 5; j++) { const a = (j / 5) * Math.PI * 2; s += `<circle cx='${r1(x + Math.cos(a) * 6)}' cy='${r1(y + Math.sin(a) * 6)}' r='5' fill='#E88AA0'/>` }
      s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='3' fill='#E7B10A'/>`
    }
  }
  s += lantern(150, 66, 64, 76, '#D93A2E', '#8C1F16')
  s += lantern(626, 66, 64, 76, '#D93A2E', '#8C1F16')
  // 福袋与鞭炮（门前）
  s += `<path d='M556 220 Q548 176 578 166 L606 166 Q636 176 628 220 Z' fill='#C1272D'/>`
  s += `<path d='M574 166 q18 -20 36 0 q-18 12 -36 0' fill='#E7B10A'/>`
  s += `<circle cx='592' cy='196' r='15' fill='#F3C969'/><path d='M584 196 h16 M592 188 v16' stroke='#B91C1C' stroke-width='3.6'/>`
  for (const bx of [196, 226]) {
    for (let i = 0; i < 4; i++) s += `<rect x='${bx}' y='${168 + i * 14}' width='24' height='12' rx='5' fill='${i % 2 ? '#C1272D' : '#D93A2E'}'/>`
    s += `<path d='M${bx + 12} 168 v-14' stroke='#8A6B48' stroke-width='4'/>`
  }
  s += speck(W, H, 70, '#F3C969', 0.5, 263, 2.2)
  return uri(W, H, s)
}
/** 中秋：玉兔捣药 + 月饼礼盒（开盖露四枚月饼）+ 桂枝 */
export function festMoonArt(): string {
  const W = 420, H = 480; let s = ''
  s += speck(W, 300, 70, '#F6E8C8', 0.65, 269, 1.9)
  // 桂枝
  s += `<path d='M420 30 Q330 66 268 128' stroke='#4A3428' stroke-width='11' fill='none' stroke-linecap='round'/>`
  const rnd = seeded(271)
  for (let i = 0; i < 30; i++) {
    const t = rnd(), x = 420 - t * 150 + (rnd() - 0.5) * 54, y = 30 + t * 98 + (rnd() - 0.5) * 44
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(13 + rnd() * 12)}' ry='${r1(6 + rnd() * 6)}' fill='${i % 3 ? '#3E6B4A' : '#5E8F5A'}' opacity='${r1(0.6 + rnd() * 0.4)}' transform='rotate(${r1(rnd() * 120 - 60)} ${r1(x)} ${r1(y)})'/>`
    if (i % 3 === 0) for (let j = 0; j < 4; j++) s += `<circle cx='${r1(x + (rnd() - 0.5) * 18)}' cy='${r1(y + (rnd() - 0.5) * 14)}' r='3.6' fill='#F6C93E'/>`
  }
  s += `<ellipse cx='210' cy='446' rx='186' ry='24' fill='#1E2A44'/>`
  // 玉兔（侧身捣药）
  s += `<ellipse cx='150' cy='352' rx='86' ry='66' fill='#F2EEE6'/>`
  s += `<ellipse cx='196' cy='372' rx='52' ry='40' fill='#E4DCCe'/>`
  s += `<circle cx='222' cy='286' r='46' fill='#F7F3EA'/>`
  for (const sd of [-1, 1]) {
    s += `<ellipse cx='${222 + sd * 20}' cy='196' rx='15' ry='58' fill='#F7F3EA' transform='rotate(${sd * 12} ${222 + sd * 20} 196)'/>`
    s += `<ellipse cx='${222 + sd * 20}' cy='200' rx='7.4' ry='44' fill='#F2B8C6' transform='rotate(${sd * 12} ${222 + sd * 20} 200)'/>`
  }
  s += `<circle cx='240' cy='280' r='6' fill='#33241C'/><circle cx='242' cy='278' r='2' fill='#FFFFFF'/>`
  s += `<ellipse cx='264' cy='296' rx='8' ry='6' fill='#E88AA0'/>`
  s += `<path d='M264 302 q-4 10 -16 10' stroke='#B89A8A' stroke-width='3.6' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='238' cy='300' rx='13' ry='8' fill='#F2B8C6' opacity='0.6'/>`
  s += `<circle cx='72' cy='330' r='24' fill='#FFFDF6'/>`
  s += `<ellipse cx='150' cy='412' rx='52' ry='17' fill='#EDE6D8'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M${176 + i * 16} 404 v13' stroke='#C9B8A8' stroke-width='3.6' stroke-linecap='round'/>`
  // 前爪握杵 + 药臼
  s += `<path d='M216 336 Q262 352 282 384' stroke='#F2EEE6' stroke-width='30' fill='none' stroke-linecap='round'/>`
  s += `<path d='M268 330 L306 404' stroke='#A87E58' stroke-width='17' stroke-linecap='round'/>`
  s += `<ellipse cx='310' cy='410' rx='17' ry='13' fill='#8A6B48'/>`
  s += `<path d='M262 414 h104 q-6 34 -52 34 q-46 0 -52 -34' fill='#5E7E96'/>`
  s += `<ellipse cx='314' cy='414' rx='52' ry='13' fill='#47657C'/>`
  s += `<ellipse cx='314' cy='412' rx='40' ry='9' fill='#F6E8C8'/>`
  for (let i = 0; i < 10; i++) s += `<circle cx='${286 + (i % 5) * 14}' cy='${408 + Math.floor(i / 5) * 7}' r='4' fill='#E7B10A'/>`
  // 礼盒（左下开盖）
  s += `<path d='M28 446 L40 372 L168 372 L180 446 Z' fill='#8C2E2E'/>`
  s += `<path d='M40 372 L14 318 L142 318 L168 372 Z' fill='#A83A3A'/>`
  s += `<path d='M40 372 L14 318 L54 318 L72 372 Z' fill='#8C2E2E'/>`
  s += `<circle cx='78' cy='346' r='19' fill='none' stroke='#E7B10A' stroke-width='4'/>`
  s += `<path d='M66 346 h24 M78 334 v24' stroke='#E7B10A' stroke-width='3.6'/>`
  const mooncake = (x: number, y: number, r: number) => {
    let g = `<circle cx='${x}' cy='${y}' r='${r}' fill='#D98A3E'/>`
    g += `<circle cx='${x}' cy='${y}' r='${r1(r * 0.8)}' fill='none' stroke='#B8642A' stroke-width='3.4'/>`
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g += `<circle cx='${r1(x + Math.cos(a) * r * 0.58)}' cy='${r1(y + Math.sin(a) * r * 0.58)}' r='${r1(r * 0.17)}' fill='#C97A34'/>` }
    g += `<circle cx='${x}' cy='${y}' r='${r1(r * 0.3)}' fill='#E8A04E'/>`
    g += `<path d='M${x - r * 0.16} ${y} h${r * 0.32} M${x} ${y - r * 0.16} v${r * 0.32}' stroke='#B8642A' stroke-width='3'/>`
    return g
  }
  s += mooncake(76, 398, 30) + mooncake(138, 398, 30) + mooncake(107, 430, 27)
  s += `<path d='M28 446 h152' stroke='#E7B10A' stroke-width='5'/>`
  return uri(W, H, s)
}
/** 圣诞市集：摊位棚、热红酒杯、圣诞树与灯串 */
export function festXmasArt(): string {
  const W = 560, H = 340; let s = ''
  s += speck(W, 190, 90, '#FFFFFF', 0.75, 277, 2.2)
  s += `<ellipse cx='280' cy='322' rx='268' ry='22' fill='#EAF2F0'/>`
  // 圣诞树（左后）
  const treeX = 92
  s += `<rect x='${treeX - 13}' y='286' width='26' height='38' fill='#6E4A34'/>`
  for (let i = 0; i < 4; i++) {
    const y = 286 - i * 58, w = 168 - i * 34
    s += `<path d='M${treeX - w / 2} ${y} Q${treeX} ${y - 76} ${treeX + w / 2} ${y} Q${treeX + w / 4} ${y - 16} ${treeX} ${y - 6} Q${treeX - w / 4} ${y - 16} ${treeX - w / 2} ${y} Z' fill='${i % 2 ? '#1E5E42' : '#27694C'}'/>`
  }
  s += star(treeX, 44, 19, '#E7B10A')
  const rnd = seeded(281)
  for (let i = 0; i < 34; i++) {
    const y = 84 + rnd() * 196, spread = 26 + (y - 70) * 0.3
    const x = treeX + (rnd() - 0.5) * spread * 1.7
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(4.4 + rnd() * 3.4)}' fill='${['#D93A2E', '#E7B10A', '#F2F6FF'][i % 3]}'/>`
  }
  for (let i = 0; i < 3; i++) s += `<path d='M${treeX - 66 + i * 14} ${150 + i * 58} Q${treeX} ${176 + i * 58} ${treeX + 66 - i * 14} ${150 + i * 58}' stroke='#E7B10A' stroke-width='3.4' fill='none' stroke-dasharray='2 9' stroke-linecap='round'/>`
  // 摊位
  s += `<rect x='216' y='196' width='300' height='118' fill='#7E4A2E'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M${216 + i * 43} 196 v118' stroke='#653A22' stroke-width='5'/>`
  s += `<rect x='202' y='184' width='328' height='20' rx='8' fill='#A87E58'/>`
  s += wood(210, 188, 312, 14, '#7E5A3A', 283, 1)
  // 条纹棚顶
  s += `<path d='M196 184 L246 108 L486 108 L536 184 Z' fill='#B91C1C'/>`
  for (let i = 0; i < 6; i++) {
    const x0 = 246 + i * 40
    s += `<path d='M${x0} 108 L${x0 + 20} 108 L${x0 + 34} 184 L${x0 - 2} 184 Z' fill='#FFF6EA' opacity='0.92'/>`
  }
  for (let i = 0; i < 9; i++) s += `<path d='M${208 + i * 40} 184 a20 15 0 0 0 40 0 Z' fill='${i % 2 ? '#FFF6EA' : '#B91C1C'}'/>`
  s += `<rect x='240' y='96' width='252' height='16' rx='8' fill='#5A3428'/>`
  // 灯串
  s += `<path d='M206 206 Q366 248 526 206' stroke='#3A2A1C' stroke-width='3.4' fill='none'/>`
  for (let i = 1; i < 9; i++) {
    const t = i / 9, x = 206 + t * 320, y = 206 + Math.sin(t * Math.PI) * 34
    s += `<circle cx='${r1(x)}' cy='${r1(y + 13)}' r='14' fill='#F6C93E' opacity='0.25'/><circle cx='${r1(x)}' cy='${r1(y + 13)}' r='7' fill='#F6C93E'/>`
  }
  // 柜台货品：热红酒杯、姜饼、礼盒、松果花环
  for (let i = 0; i < 3; i++) {
    const x = 252 + i * 52
    s += `<path d='M${x} 150 h36 l-5 34 h-26 Z' fill='#FFF6EA'/><ellipse cx='${x + 18}' cy='150' rx='18' ry='6' fill='#8C2E3E'/>`
    s += `<path d='M${x + 6} 148 q12 -5 24 0' stroke='#C2557E' stroke-width='3.4' fill='none'/>`
    s += steam(x + 18, 142, 30, '#E8DCC8', 0.65, 293 + i)
  }
  s += `<circle cx='442' cy='152' r='27' fill='none' stroke='#2E6B4A' stroke-width='13'/>`
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; s += `<circle cx='${r1(442 + Math.cos(a) * 27)}' cy='${r1(152 + Math.sin(a) * 27)}' r='5.4' fill='${i % 2 ? '#D93A2E' : '#E7B10A'}'/>` }
  s += `<path d='M442 122 q-16 -16 -28 -6 q10 14 28 6 q18 8 28 -6 q-12 -10 -28 6' fill='#D93A2E'/>`
  for (const [gx, gy, gc] of [[238, 286, '#B91C1C'], [292, 292, '#27694C'], [470, 288, '#E7B10A']] as const) {
    s += `<rect x='${gx}' y='${gy}' width='44' height='36' rx='5' fill='${gc}'/><path d='M${gx + 22} ${gy} v36 M${gx} ${gy + 14} h44' stroke='#FFF6EA' stroke-width='6'/>`
    s += `<path d='M${gx + 22} ${gy} q-16 -16 -24 -6 q8 12 24 6 q16 6 24 -6 q-8 -10 -24 6' fill='#FFF6EA'/>`
  }
  // 姜饼人
  s += `<circle cx='392' cy='262' r='15' fill='#B87E4E'/><path d='M392 277 v30 M372 288 h40 M392 307 l-14 20 M392 307 l14 20' stroke='#B87E4E' stroke-width='15' stroke-linecap='round'/>`
  s += `<circle cx='387' cy='259' r='2.6' fill='#FFF6EA'/><circle cx='397' cy='259' r='2.6' fill='#FFF6EA'/>`
  s += `<path d='M386 267 q6 5 12 0' stroke='#FFF6EA' stroke-width='3' fill='none'/>`
  s += `<circle cx='392' cy='290' r='4' fill='#D93A2E'/><circle cx='392' cy='302' r='4' fill='#27694C'/>`
  return uri(W, H, s)
}
/** 生日日签：三层蛋糕、孩子小手、气球与纸屑 */
export function festBirthdayArt(): string {
  const W = 440, H = 360; let s = ''
  const rnd = seeded(307)
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W, y = rnd() * 300
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(8 + rnd() * 9)}' height='4.4' fill='${['#DB2777', '#F6C93E', '#57C69B', '#5FA8D3'][i % 4]}' opacity='${r1(0.45 + rnd() * 0.55)}' transform='rotate(${r1(rnd() * 150 - 75)} ${r1(x)} ${r1(y)})'/>`
  }
  for (const [bx, by, bc] of [[56, 96, '#F2A7C3'], [386, 86, '#9AD0EC'], [404, 158, '#F6D98A'], [36, 172, '#A8D8B8']] as const) {
    s += `<path d='M${bx} ${by + 46} q${bx < 220 ? 12 : -12} 40 0 80' stroke='#B89A8A' stroke-width='2.8' fill='none'/>`
    s += `<ellipse cx='${bx}' cy='${by}' rx='37' ry='46' fill='${bc}'/>`
    s += `<ellipse cx='${bx - 13}' cy='${by - 16}' rx='11' ry='18' fill='#FFFFFF' opacity='0.5'/>`
    s += `<path d='M${bx - 7} ${by + 46} h14 l-7 10 Z' fill='${bc}'/>`
  }
  s += `<ellipse cx='220' cy='338' rx='176' ry='20' fill='#F7DFD2'/>`
  s += cake(220, 336, 252, '#F2A7C3', '#FFF1E0', 3)
  // 孩子双手扶桌边探头（蛋糕后露脸）
  s += `<circle cx='220' cy='96' r='44' fill='#F7C9A3'/>`
  s += `<path d='M177 90 Q176 48 220 46 Q264 48 263 90 Q246 66 220 67 Q194 66 177 90 Z' fill='#4A3428'/>`
  s += `<circle cx='262' cy='58' r='15' fill='#4A3428'/><circle cx='262' cy='58' r='7' fill='#F2A7C3'/>`
  for (const sd of [-1, 1]) {
    s += `<circle cx='${220 + sd * 16}' cy='100' r='5' fill='#33241C'/><circle cx='${220 + sd * 14.4}' cy='98.4' r='1.8' fill='#FFFFFF'/>`
    s += `<ellipse cx='${220 + sd * 28}' cy='114' rx='11' ry='7' fill='#F2A7A0' opacity='0.75'/>`
  }
  s += `<ellipse cx='220' cy='118' rx='10' ry='8' fill='#C97B6B'/>`
  s += `<path d='M150 252 Q118 286 104 322 M290 252 Q322 286 336 322' stroke='#F7C9A3' stroke-width='26' fill='none' stroke-linecap='round'/>`
  s += `<ellipse cx='102' cy='328' rx='17' ry='12' fill='#F7C9A3'/><ellipse cx='338' cy='328' rx='17' ry='12' fill='#F7C9A3'/>`
  return uri(W, H, s)
}
/** 跨年倒计时：天台城市天际线、举杯人群剪影、烟花余烬 */
export function festCountdownArt(): string {
  const W = 1800, H = 206; let s = ''
  const rnd = seeded(311)
  // 远楼群
  let x = -20
  while (x < W) {
    const bw = 70 + rnd() * 110, bh = 66 + rnd() * 96
    s += `<rect x='${r1(x)}' y='${r1(206 - bh)}' width='${r1(bw)}' height='${r1(bh)}' fill='#141C30'/>`
    if (rnd() > 0.55) s += `<path d='M${r1(x + bw / 2)} ${r1(206 - bh)} v${r1(-18 - rnd() * 26)}' stroke='#141C30' stroke-width='6'/>`
    for (let wy = 206 - bh + 14; wy < 192; wy += 19) for (let wx = x + 11; wx < x + bw - 12; wx += 19)
      if (rnd() > 0.45) s += `<rect x='${r1(wx)}' y='${r1(wy)}' width='9' height='12' fill='${rnd() > 0.3 ? '#F6C93E' : '#BFE0F2'}' opacity='${r1(0.35 + rnd() * 0.65)}'/>`
    x += bw + 8 + rnd() * 26
  }
  // 近楼与天台
  s += `<rect x='0' y='168' width='1800' height='38' fill='#0C1220'/>`
  s += `<rect x='0' y='162' width='1800' height='9' fill='#1E2A44'/>`
  for (let i = 0; i < 46; i++) s += `<rect x='${i * 40 + 8}' y='140' width='5' height='24' fill='#1E2A44'/>`
  s += `<rect x='0' y='136' width='1800' height='6' fill='#1E2A44'/>`
  // 人群剪影举杯/举手机（避开中央标题区，两侧密）
  const personSil = (px: number, ph: number, raise: number) => {
    let g = `<circle cx='${px}' cy='${r1(168 - ph)}' r='${r1(ph * 0.16)}' fill='#060A14'/>`
    g += `<path d='M${px - ph * 0.2} 172 Q${px - ph * 0.22} ${r1(168 - ph * 0.72)} ${px} ${r1(168 - ph * 0.8)} Q${px + ph * 0.22} ${r1(168 - ph * 0.72)} ${px + ph * 0.2} 172 Z' fill='#060A14'/>`
    if (raise === 1) {
      g += `<path d='M${px + ph * 0.16} ${r1(168 - ph * 0.66)} L${px + ph * 0.44} ${r1(168 - ph * 1.06)}' stroke='#060A14' stroke-width='${r1(ph * 0.13)}' stroke-linecap='round'/>`
      g += `<rect x='${r1(px + ph * 0.4)}' y='${r1(168 - ph * 1.24)}' width='${r1(ph * 0.17)}' height='${r1(ph * 0.26)}' rx='3' fill='#BFE0F2'/>`
    } else if (raise === 2) {
      g += `<path d='M${px - ph * 0.16} ${r1(168 - ph * 0.66)} L${px - ph * 0.42} ${r1(168 - ph * 1.02)} M${px + ph * 0.16} ${r1(168 - ph * 0.66)} L${px + ph * 0.42} ${r1(168 - ph * 1.02)}' stroke='#060A14' stroke-width='${r1(ph * 0.13)}' stroke-linecap='round'/>`
      g += `<path d='M${px + ph * 0.42} ${r1(168 - ph * 1.02)} l4 -16 h14 l-3 16 Z' fill='#F6C93E'/>`
    }
    return g
  }
  const spots = [70, 150, 238, 330, 428, 520, 612, 1188, 1280, 1372, 1464, 1556, 1648, 1736]
  spots.forEach((px, i) => { s += personSil(px, 62 + (i % 4) * 9, i % 3) })
  // 香槟喷泉与余烬
  for (let i = 0; i < 60; i++) {
    const px = 60 + rnd() * 1680, py = 16 + rnd() * 120
    s += `<circle cx='${r1(px)}' cy='${r1(py)}' r='${r1(1.6 + rnd() * 2.8)}' fill='${i % 3 ? '#F6D98A' : '#F2A7C3'}' opacity='${r1(0.35 + rnd() * 0.6)}'/>`
  }
  return uri(W, H, s)
}
/** 灯会夜色（整幅）：河面、石桥、放灯人群、远近灯笼与倒影 */
export function festLanternArt(): string {
  const W = 1080, H = 1350; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#1B0F0A'/>`
  s += speck(W, 620, 60, '#FFE0B0', 0.7, 313, 2)
  s += `<path d='M936 96 a52 52 0 1 0 32 76 a41 41 0 1 1 -32 -76' fill='#F6D98A'/>`
  // 远山与塔
  s += `<path d='M0 560 Q180 430 360 520 Q520 596 700 500 Q900 396 1080 512 L1080 760 L0 760 Z' fill='#241612'/>`
  s += `<path d='M0 640 Q260 540 520 620 Q800 700 1080 600 L1080 820 L0 820 Z' fill='#2E1B12'/>`
  const tower = (x: number, y: number, sc: number) => {
    let g = ''
    for (let i = 0; i < 4; i++) {
      const w = (118 - i * 20) * sc, yy = y - i * 52 * sc
      g += `<rect x='${r1(x - w / 2 + 12 * sc)}' y='${r1(yy - 40 * sc)}' width='${r1(w - 24 * sc)}' height='${r1(42 * sc)}' fill='#1A0F0A'/>`
      g += `<path d='M${r1(x - w / 2 - 14 * sc)} ${r1(yy - 38 * sc)} Q${x} ${r1(yy - 66 * sc)} ${r1(x + w / 2 + 14 * sc)} ${r1(yy - 38 * sc)} L${r1(x + w / 2 - 6 * sc)} ${r1(yy - 26 * sc)} Q${x} ${r1(yy - 44 * sc)} ${r1(x - w / 2 + 6 * sc)} ${r1(yy - 26 * sc)} Z' fill='#120906'/>`
      for (let j = -1; j <= 1; j++) g += `<rect x='${r1(x + j * 26 * sc - 7 * sc)}' y='${r1(yy - 32 * sc)}' width='${r1(14 * sc)}' height='${r1(20 * sc)}' fill='#FFC53D' opacity='0.9'/>`
    }
    g += `<path d='M${x} ${r1(y - 4 * 52 * sc - 58 * sc)} v${r1(-34 * sc)}' stroke='#120906' stroke-width='${r1(7 * sc)}'/>`
    g += `<circle cx='${x}' cy='${r1(y - 4 * 52 * sc - 96 * sc)}' r='${r1(9 * sc)}' fill='#FFC53D'/>`
    return g
  }
  s += tower(884, 640, 1.06)
  s += tower(150, 690, 0.72)
  // 河面
  s += `<path d='M0 820 Q360 788 720 816 T1080 806 L1080 1350 L0 1350 Z' fill='#241209'/>`
  const rnd = seeded(317)
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W, y = 840 + rnd() * 470
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(20 + rnd() * 40)} ${r1(-4 - rnd() * 5)} ${r1(52 + rnd() * 80)} 0' stroke='${i % 3 ? '#FF9D5C' : '#FFC53D'}' stroke-width='${r1(2.4 + rnd() * 3)}' fill='none' opacity='${r1(0.14 + rnd() * 0.4)}' stroke-linecap='round'/>`
  }
  // 石桥（中景）
  s += `<path d='M120 900 Q540 776 960 900 L960 946 Q540 838 120 946 Z' fill='#3A2418'/>`
  s += `<path d='M120 900 Q540 776 960 900' stroke='#5A3A26' stroke-width='14' fill='none'/>`
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, x = 140 + t * 800, y = 896 - Math.sin(t * Math.PI) * 66
    s += `<rect x='${r1(x)}' y='${r1(y - 44)}' width='13' height='46' rx='5' fill='#4A2E1E'/>`
    if (i % 3 === 0) s += lantern(x - 17, y - 104, 47, 58, '#FF9A4E', '#B85A28')
  }
  s += `<path d='M132 856 Q540 738 948 856' stroke='#5A3A26' stroke-width='10' fill='none'/>`
  // 桥上行人剪影
  const walker = (px: number, py: number, sc: number) => {
    let g = `<circle cx='${px}' cy='${r1(py - 74 * sc)}' r='${r1(15 * sc)}' fill='#140B06'/>`
    g += `<path d='M${px - 17 * sc} ${py} Q${px - 19 * sc} ${r1(py - 52 * sc)} ${px} ${r1(py - 58 * sc)} Q${px + 19 * sc} ${r1(py - 52 * sc)} ${px + 17 * sc} ${py} Z' fill='#140B06'/>`
    g += `<path d='M${px + 14 * sc} ${r1(py - 44 * sc)} L${px + 38 * sc} ${r1(py - 20 * sc)}' stroke='#140B06' stroke-width='${r1(11 * sc)}' stroke-linecap='round'/>`
    return g
  }
  s += walker(330, 852, 1) + walker(392, 842, 0.78) + walker(700, 844, 0.94)
  s += lantern(724, 790, 40, 50, '#FFC53D', '#B8860B')
  // 天灯群（远小近大，带灯骨穗）
  const lamps: Array<[number, number, number, string]> = [
    [700, 120, 54, '#FF9D6E'], [540, 84, 44, '#FFC53D'], [880, 230, 62, '#FF7A3D'],
    [620, 330, 70, '#FFC53D'], [820, 440, 84, '#FFAE35'], [950, 620, 96, '#FFC53D'],
    [640, 540, 66, '#FF8A4E']
  ]
  for (const [lx, ly, lw, lc] of lamps) s += lantern(lx, ly, lw, lw * 1.24, lc, '#A84E22')
  // 河灯（前景水面）+ 倒影
  const riverLamp = (x: number, y: number, sc: number, c: string) => {
    let g = `<ellipse cx='${x}' cy='${r1(y + 34 * sc)}' rx='${r1(58 * sc)}' ry='${r1(13 * sc)}' fill='${c}' opacity='0.3'/>`
    for (let i = 0; i < 4; i++) g += `<path d='M${r1(x - 36 * sc + i * 8)} ${r1(y + (46 + i * 15) * sc)} q${r1(36 * sc)} ${r1(-6 * sc)} ${r1(72 * sc - i * 14)} 0' stroke='${c}' stroke-width='${r1(4 * sc)}' fill='none' opacity='${0.5 - i * 0.11}' stroke-linecap='round'/>`
    g += `<path d='M${r1(x - 52 * sc)} ${y} Q${x} ${r1(y + 30 * sc)} ${r1(x + 52 * sc)} ${y} Q${x} ${r1(y + 12 * sc)} ${r1(x - 52 * sc)} ${y} Z' fill='#8C5A2B'/>`
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.12 + i * 0.19)
      g += `<path d='M${x} ${y} Q${r1(x + Math.cos(a) * 56 * sc)} ${r1(y - Math.sin(a) * 40 * sc)} ${r1(x + Math.cos(a) * 66 * sc)} ${r1(y - Math.sin(a) * 62 * sc)}' stroke='#F2A7C3' stroke-width='${r1(13 * sc)}' fill='none' stroke-linecap='round' opacity='0.92'/>`
    }
    g += `<circle cx='${x}' cy='${r1(y - 12 * sc)}' r='${r1(17 * sc)}' fill='#FFE0B0'/>`
    g += `<path d='M${x} ${r1(y - 34 * sc)} Q${r1(x + 9 * sc)} ${r1(y - 20 * sc)} ${x} ${r1(y - 12 * sc)} Q${r1(x - 9 * sc)} ${r1(y - 20 * sc)} ${x} ${r1(y - 34 * sc)} Z' fill='#FF9A3D'/>`
    return g
  }
  s += riverLamp(220, 1060, 1.15, '#FF9A4E') + riverLamp(560, 1140, 1.35, '#FFC53D') + riverLamp(880, 1046, 1, '#FF8A6E') + riverLamp(400, 1246, 0.9, '#FFAE35') + riverLamp(760, 1264, 0.82, '#FF9D6E')
  // 岸边放灯人（前景剪影）
  s += `<path d='M0 1350 L0 1210 Q220 1160 420 1226 L460 1350 Z' fill='#140B06'/>`
  s += walker(210, 1236, 1.7) + walker(300, 1252, 1.25)
  s += lantern(268, 1128, 62, 78, '#FFC53D', '#B8860B')
  return uri(W, H, s)
}

// ── course ────────────────────────────────────────────────────────────
/** 课程大纲：产品经理桌面——PRD 文档、流程图便签、原型线框 */
export function courseSyllabusArt(): string {
  const W = 260, H = 190; let s = ''
  s += speck(W, H, 40, '#C9B896', 0.4, 331, 1.9)
  s += `<ellipse cx='130' cy='172' rx='116' ry='15' fill='#E4D2B2'/>`
  // 原型手机线框
  s += `<rect x='168' y='18' width='72' height='142' rx='13' fill='#22384A'/>`
  s += `<rect x='176' y='30' width='56' height='118' rx='8' fill='#FFFDF6'/>`
  s += `<rect x='184' y='40' width='40' height='10' rx='5' fill='#0F766E'/>`
  s += `<rect x='184' y='58' width='40' height='30' rx='6' fill='#DCEEF6'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='184' y='${96 + i * 15}' width='${40 - i * 8}' height='8' rx='4' fill='#B8C4CC'/>`
  s += `<rect x='184' y='140' width='40' height='14' rx='7' fill='#E4572E'/>`
  s += `<circle cx='204' cy='24' r='3.4' fill='#8FA6B5'/>`
  // PRD 文档
  s += `<path d='M28 172 L36 34 L128 26 L136 164 Z' fill='#FFFDF6'/>`
  s += `<path d='M28 172 L36 34 L58 32 L52 170 Z' fill='#EFE6D2'/>`
  s += `<rect x='64' y='44' width='52' height='12' rx='6' fill='#22384A'/>`
  for (let i = 0; i < 5; i++) s += `<rect x='64' y='${68 + i * 15}' width='${56 - (i % 3) * 13}' height='8' rx='4' fill='#B8C4CC'/>`
  // 流程图
  s += `<rect x='62' y='146' width='30' height='17' rx='5' fill='none' stroke='#0F766E' stroke-width='3.4'/>`
  s += `<path d='M92 154 h16 M102 148 l8 6 l-8 6' stroke='#0F766E' stroke-width='3.4' fill='none'/>`
  s += `<path d='M126 146 l13 8 l-13 9 l-13 -9 Z' fill='none' stroke='#E4572E' stroke-width='3.4'/>`
  // 便签与铅笔
  s += `<rect x='118' y='96' width='52' height='52' rx='5' fill='#F6D93E' transform='rotate(7 144 122)'/>`
  for (let i = 0; i < 3; i++) s += `<path d='M128 ${112 + i * 13} h32' stroke='#B8860B' stroke-width='4' stroke-linecap='round' transform='rotate(7 144 122)'/>`
  s += `<path d='M36 178 L96 128' stroke='#E9B949' stroke-width='11' stroke-linecap='round'/>`
  s += `<path d='M96 128 l16 -6 l-8 15 Z' fill='#F2C49B'/><path d='M108 124 l4 -2 l-2 6 Z' fill='#22384A'/>`
  s += `<rect x='28' y='172' width='17' height='11' rx='4' fill='#E88AA0' transform='rotate(-40 36 178)'/>`
  s += tex(260, 190, 160, '#0F766E', 421)
  return uri(W, H, s)
}
/** 讲师名片：讲师站在白板前讲结构图，手持马克笔 */
export function courseTeacherArt(): string {
  const W = 340, H = 340; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#EAF2F8'/>`
  s += speck(W, H, 56, '#B8D0E4', 0.5, 337, 2.2)
  // 白板与结构图
  s += `<rect x='118' y='30' width='204' height='196' rx='12' fill='#FFFDF6'/><rect x='118' y='30' width='204' height='196' rx='12' fill='none' stroke='#8FA6B5' stroke-width='7'/>`
  s += `<rect x='196' y='52' width='66' height='34' rx='8' fill='none' stroke='#1D4ED8' stroke-width='5'/>`
  for (const bx of [140, 196, 252]) {
    s += `<rect x='${bx}' y='132' width='52' height='30' rx='8' fill='none' stroke='${bx === 196 ? '#E4572E' : '#2A9D8F'}' stroke-width='5'/>`
    s += `<path d='M229 86 Q${bx + 26} 108 ${bx + 26} 132' stroke='#8FA6B5' stroke-width='4' fill='none'/>`
    s += `<path d='M${bx + 12} 147 h28' stroke='#B8C4CC' stroke-width='5' stroke-linecap='round'/>`
  }
  s += `<path d='M212 69 h34' stroke='#1D4ED8' stroke-width='6' stroke-linecap='round'/>`
  for (let i = 0; i < 2; i++) s += `<path d='M140 ${186 + i * 18} h${118 - i * 34}' stroke='#B8C4CC' stroke-width='6' stroke-linecap='round'/>`
  s += `<rect x='252' y='226' width='52' height='10' rx='5' fill='#8FA6B5'/>`
  // 讲师
  s += person(104, 330, 292, '#F2C49B', '#2A2018', '#1D4ED8', '#2E3438', false)
  s += arm(148, 330 - 292 * 0.76, 196, 128, 226, 96, 26, '#1D4ED8', '#F2C49B')
  s += `<path d='M226 96 l20 -14' stroke='#E4572E' stroke-width='9' stroke-linecap='round'/>`
  s += arm(60, 330 - 292 * 0.76, 30, 196, 44, 252, 26, '#1D4ED8', '#F2C49B')
  // 讲台与水杯
  s += `<path d='M196 330 L208 262 L300 262 L312 330 Z' fill='#8A6B48'/>`
  s += `<rect x='198' y='250' width='112' height='16' rx='7' fill='#A87E58'/>`
  s += wood(206, 276, 96, 44, '#6E5538', 347, 3)
  s += `<path d='M272 222 h30 l-4 28 h-22 Z' fill='#DCEEF6'/><path d='M276 232 h22' stroke='#7FB8DC' stroke-width='5'/>`
  s += `<rect x='216' y='234' width='42' height='16' rx='4' fill='#E4572E'/><rect x='220' y='238' width='34' height='8' rx='3' fill='#FFF6EA'/>`
  s += tex(340, 340, 70, '#1D4ED8', 423)
  return uri(W, H, s)
}
/** 打卡日签：晨读桌——打开的书、台灯、闹钟、咖啡与窗光 */
export function courseCheckinArt(): string {
  const W = 260, H = 260; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#FDF0D2'/>`
  s += `<circle cx='216' cy='48' r='30' fill='#F6C93E'/><circle cx='216' cy='48' r='44' fill='#F6C93E' opacity='0.3'/>`
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += `<path d='M${r1(216 + Math.cos(a) * 52)} ${r1(48 + Math.sin(a) * 52)} l${r1(Math.cos(a) * 14)} ${r1(Math.sin(a) * 14)}' stroke='#E9A93B' stroke-width='5' stroke-linecap='round'/>` }
  s += `<ellipse cx='130' cy='234' rx='116' ry='18' fill='#EFD9AC'/>`
  s += `<path d='M16 216 h228 l-14 22 h-200 Z' fill='#A87E58'/>`
  s += wood(26, 220, 208, 14, '#7E5A3A', 349, 1)
  // 打开的书
  s += `<path d='M130 214 Q84 196 36 206 L36 128 Q84 118 130 136 Q176 118 224 128 L224 206 Q176 196 130 214 Z' fill='#FFFDF6'/>`
  s += `<path d='M130 214 Q84 196 36 206 L36 128 Q84 118 130 136 Z' fill='#F7EFE0'/>`
  s += `<path d='M130 136 v78' stroke='#D9C4A8' stroke-width='5'/>`
  for (let i = 0; i < 5; i++) {
    s += `<path d='M50 ${142 + i * 14} Q86 ${134 + i * 14} 118 ${144 + i * 14}' stroke='#B8A88E' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
    s += `<path d='M142 ${144 + i * 14} Q176 ${134 + i * 14} 210 ${142 + i * 14}' stroke='#B8A88E' stroke-width='4.4' fill='none' stroke-linecap='round'/>`
  }
  s += `<path d='M50 170 Q86 162 118 172' stroke='#E4572E' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<path d='M130 214 l14 22 l10 -20' fill='#E4572E'/>`
  // 台灯
  s += `<path d='M40 216 Q34 150 66 116' stroke='#3A4A42' stroke-width='10' fill='none' stroke-linecap='round'/>`
  s += `<path d='M44 96 h62 l-14 40 h-34 Z' fill='#2E6B4A'/>`
  s += `<ellipse cx='75' cy='140' rx='34' ry='24' fill='#F6D98A' opacity='0.4'/>`
  s += `<ellipse cx='42' cy='220' rx='26' ry='9' fill='#3A4A42'/>`
  // 咖啡与闹钟
  s += `<path d='M196 182 h46 q-3 32 -23 32 q-20 0 -23 -32' fill='#B45309'/>`
  s += `<ellipse cx='219' cy='182' rx='23' ry='7' fill='#6E3A14'/>`
  s += `<path d='M242 192 q18 4 10 18' stroke='#B45309' stroke-width='7' fill='none'/>`
  s += steam(219, 172, 38, '#B89A6B', 0.6, 353)
  s += `<circle cx='52' cy='196' r='21' fill='#FFF6EA'/><circle cx='52' cy='196' r='21' fill='none' stroke='#B45309' stroke-width='5'/>`
  s += `<path d='M52 196 v-13 M52 196 l9 6' stroke='#3A2A1C' stroke-width='4' stroke-linecap='round'/>`
  s += `<path d='M36 180 l-9 -11 M68 180 l9 -11' stroke='#B45309' stroke-width='6' stroke-linecap='round'/>`
  // 铅笔与生词卡
  s += `<rect x='158' y='222' width='62' height='30' rx='6' fill='#FFFDF6' transform='rotate(-6 189 237)'/>`
  s += `<path d='M168 234 h42 M168 244 h28' stroke='#8FA6B5' stroke-width='4.4' stroke-linecap='round' transform='rotate(-6 189 237)'/>`
  s += tex(260, 260, 190, '#B45309', 425)
  return uri(W, H, s)
}
/** 考试倒计时：书桌堆书、台历、沙漏与台灯 */
export function courseExamArt(): string {
  const W = 320, H = 400; let s = ''
  s += speck(W, H, 62, '#D9BE96', 0.45, 359, 2.2)
  s += `<ellipse cx='160' cy='372' rx='146' ry='21' fill='#E4CFA8'/>`
  s += `<path d='M18 348 h284 l-16 26 h-252 Z' fill='#A87E58'/>`
  s += wood(28, 352, 264, 18, '#7E5A3A', 367, 2)
  // 书堆（左）
  const books: Array<[number, number, number, string]> = [[34, 312, 132, '#B91C1C'], [44, 274, 118, '#1D4ED8'], [38, 236, 126, '#2E6B4A'], [52, 202, 104, '#B45309']]
  for (const [bx, by, bw, bc] of books) {
    s += `<rect x='${bx}' y='${by}' width='${bw}' height='36' rx='7' fill='${bc}'/>`
    s += `<rect x='${bx + bw - 26}' y='${by + 5}' width='20' height='26' rx='4' fill='#FFF6EA'/>`
    for (let i = 0; i < 3; i++) s += `<path d='M${bx + bw - 22} ${by + 11 + i * 8} h12' stroke='#D9C4A8' stroke-width='2.6'/>`
    s += `<rect x='${bx + 14}' y='${by + 10}' width='44' height='15' rx='4' fill='#FFF6EA' opacity='0.92'/>`
    s += `<path d='M${bx + 20} ${by + 17} h32' stroke='${bc}' stroke-width='4' stroke-linecap='round'/>`
  }
  s += `<path d='M96 202 q4 -34 30 -44' stroke='#3A4A42' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M104 138 h66 l-16 42 h-34 Z' fill='#B91C1C'/>`
  s += `<ellipse cx='137' cy='186' rx='40' ry='28' fill='#F6D98A' opacity='0.38'/>`
  // 台历（右）
  s += `<path d='M196 348 L206 216 L302 216 L312 348 Z' fill='#FFFDF6'/>`
  s += `<path d='M196 348 L206 216 L228 216 L222 348 Z' fill='#EFE6D2'/>`
  s += `<rect x='206' y='216' width='96' height='34' fill='#DC2626'/>`
  for (let i = 0; i < 5; i++) s += `<circle cx='${222 + i * 18}' cy='216' r='7' fill='none' stroke='#8FA6B5' stroke-width='4'/>`
  s += `<rect x='232' y='264' width='44' height='52' rx='8' fill='none' stroke='#22384A' stroke-width='6'/>`
  s += `<path d='M242 290 h24 M254 274 v34' stroke='#22384A' stroke-width='6' stroke-linecap='round'/>`
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) s += `<circle cx='${224 + c * 16}' cy='${332 + r * 0}' r='0' fill='none'/>`
  // 沙漏（中）
  s += `<rect x='150' y='238' width='62' height='13' rx='6' fill='#6E4A34'/><rect x='150' y='338' width='62' height='13' rx='6' fill='#6E4A34'/>`
  s += `<path d='M158 251 h46 v16 l-17 26 l17 26 v19 h-46 v-19 l17 -26 l-17 -26 Z' fill='#DCEEF6' opacity='0.8'/>`
  s += `<path d='M158 251 h46 v16 l-17 26 l17 26 v19 h-46 v-19 l17 -26 l-17 -26 Z' fill='none' stroke='#8FA6B5' stroke-width='4.4'/>`
  s += `<path d='M166 262 h30 l-10 18 h-10 Z' fill='#E9B949'/>`
  s += `<path d='M164 338 h34 l-9 -18 h-16 Z' fill='#E9B949'/>`
  s += `<path d='M181 292 v26' stroke='#E9B949' stroke-width='4.4'/>`
  s += `<path d='M154 244 v100 M208 244 v100' stroke='#6E4A34' stroke-width='7'/>`
  // 错题本与笔
  s += `<rect x='222' y='356' width='84' height='14' rx='5' fill='#FFFDF6' transform='rotate(-5 264 363)'/>`
  s += `<path d='M196 366 L262 336' stroke='#1D4ED8' stroke-width='10' stroke-linecap='round'/>`
  s += `<path d='M262 336 l17 -5 l-8 15 Z' fill='#F2C49B'/>`
  s += tex(320, 400, 50, '#B91C1C', 427)
  return uri(W, H, s)
}
/** 知识专栏：工具箱里装着书、放大镜、齿轮与灯泡 */
export function courseColumnArt(): string {
  const W = 260, H = 300; let s = ''
  s += speck(W, H, 52, '#E8DCC8', 0.5, 373, 2.2)
  s += `<ellipse cx='130' cy='272' rx='112' ry='18' fill='#000000' opacity='0.18'/>`
  // 箱内物件（先画，箱体遮下半）
  s += `<rect x='52' y='74' width='44' height='104' rx='7' fill='#B45309' transform='rotate(-9 74 126)'/>`
  s += `<rect x='62' y='86' width='24' height='76' rx='4' fill='#FFF6EA' transform='rotate(-9 74 126)'/>`
  s += `<rect x='164' y='66' width='44' height='112' rx='7' fill='#134E4A' transform='rotate(10 186 122)'/>`
  s += `<rect x='174' y='78' width='24' height='82' rx='4' fill='#F6E8C8' transform='rotate(10 186 122)'/>`
  // 灯泡
  s += `<circle cx='130' cy='92' r='40' fill='#F6D93E'/>`
  s += `<circle cx='130' cy='92' r='40' fill='none' stroke='#B8860B' stroke-width='5'/>`
  s += `<path d='M114 84 q6 -18 16 -18 q10 0 16 18 M122 108 v-24 M138 108 v-24' stroke='#B8860B' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<rect x='114' y='128' width='32' height='12' rx='5' fill='#8FA6B5'/><rect x='117' y='142' width='26' height='10' rx='5' fill='#6E7E8C'/>`
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; if (Math.sin(a) > 0.55) continue; s += `<path d='M${r1(130 + Math.cos(a) * 52)} ${r1(92 + Math.sin(a) * 52)} l${r1(Math.cos(a) * 15)} ${r1(Math.sin(a) * 15)}' stroke='#F6C93E' stroke-width='6' stroke-linecap='round'/>` }
  // 齿轮
  const gear = (cx: number, cy: number, r: number, c: string) => {
    let g = ''
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g += `<rect x='${r1(cx + Math.cos(a) * r - r * 0.2)}' y='${r1(cy + Math.sin(a) * r - r * 0.2)}' width='${r1(r * 0.42)}' height='${r1(r * 0.42)}' rx='${r1(r * 0.1)}' fill='${c}' transform='rotate(${r1(a * 57.3)} ${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)})'/>` }
    g += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${c}'/><circle cx='${cx}' cy='${cy}' r='${r1(r * 0.42)}' fill='#F5F5F4'/>`
    return g
  }
  s += gear(66, 150, 27, '#8FA6B5') + gear(198, 146, 23, '#C9A86A')
  // 工具箱
  s += `<path d='M30 168 h200 l-14 96 h-172 Z' fill='#B45309'/>`
  s += `<path d='M30 168 h200 l-4 30 h-192 Z' fill='#92400E'/>`
  s += `<path d='M30 168 h200' stroke='#6E2E08' stroke-width='7'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${58 + i * 36} 204 l-4 54' stroke='#92400E' stroke-width='5' opacity='0.8'/>`
  s += `<rect x='104' y='196' width='52' height='38' rx='8' fill='#E9B949'/><rect x='104' y='196' width='52' height='38' rx='8' fill='none' stroke='#B8860B' stroke-width='4'/>`
  s += `<circle cx='130' cy='211' r='8' fill='#6E2E08'/><rect x='126' y='215' width='8' height='13' rx='4' fill='#6E2E08'/>`
  s += `<path d='M84 168 Q130 128 176 168' stroke='#6E2E08' stroke-width='11' fill='none'/>`
  // 放大镜斜靠
  s += `<circle cx='216' cy='196' r='30' fill='#DCEEF6' opacity='0.75'/><circle cx='216' cy='196' r='30' fill='none' stroke='#22384A' stroke-width='8'/>`
  s += `<path d='M198 178 q10 -12 24 -12' stroke='#FFFFFF' stroke-width='7' fill='none' stroke-linecap='round'/>`
  s += `<path d='M236 220 L262 262' stroke='#22384A' stroke-width='15' stroke-linecap='round'/>`
  s += tex(260, 300, 80, '#B45309', 429)
  return uri(W, H, s)
}
