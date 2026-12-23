// src/core/templates/_fx/artP7.ts
// 第7组打磨（sport/sale/food/finance/event + business-banner 文案）：
// sale-drop-teaser 弱卡场景加深 + 25 张 B 级小修主体。
// 每幅一个可辨认主体、三层细节（远景/主体/前景），颜色与各模板默认
// preset 同族，其余 preset 只换明暗冷暖不与插画打架。# 统一编码 %23。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 纸面/墙面碎点纹理层 */
function tex(w: number, h: number, n: number, color: string, seed: number, op = 0.16): string {
  const rnd = seeded(seed); let s = `<g fill='${color}' opacity='${op}'>`
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(rnd() * w)}' cy='${r1(rnd() * h)}' r='${r1(0.8 + rnd() * 1.9)}'/>`
  return s + '</g>'
}
function speck(w: number, h: number, n: number, color: string, op: number, seed: number, rMax = 2.6): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) s += `<circle cx='${r1(rnd() * w)}' cy='${r1(rnd() * h)}' r='${r1(0.7 + rnd() * rMax)}' fill='${color}' opacity='${r1(op * (0.35 + rnd() * 0.65))}'/>`
  return s
}
/** 蒸汽/热气卷 */
function steam(x: number, y: number, h: number, color: string, op: number, seed: number): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * h * 0.24 + (rnd() - 0.5) * 8, hh = h * (0.75 + rnd() * 0.4)
    s += `<path d='M${r1(x + dx)} ${r1(y)} C${r1(x + dx - h * 0.16)} ${r1(y - hh * 0.35)} ${r1(x + dx + h * 0.18)} ${r1(y - hh * 0.62)} ${r1(x + dx - h * 0.05)} ${r1(y - hh)}' stroke='${color}' stroke-width='${r1(4 + rnd() * 3)}' fill='none' stroke-linecap='round' opacity='${r1(op * (0.6 + rnd() * 0.4))}'/>`
  }
  return s
}
/** 木地板横纹 */
function planks(w: number, y0: number, h: number, base: string, line: string, seed: number): string {
  const rnd = seeded(seed); let s = `<rect y='${y0}' width='${w}' height='${h}' fill='${base}'/>`
  const rows = Math.max(3, Math.round(h / 46))
  for (let i = 0; i <= rows; i++) {
    const y = y0 + (i * h) / rows
    s += `<path d='M0 ${r1(y)} H${w}' stroke='${line}' stroke-width='3' opacity='0.55'/>`
    for (let j = 0; j < 4; j++) {
      const gx = rnd() * w
      s += `<path d='M${r1(gx)} ${r1(y + 8 + rnd() * 20)} q${r1(40 + rnd() * 90)} ${r1((rnd() - 0.5) * 7)} ${r1(90 + rnd() * 130)} 0' stroke='${line}' stroke-width='2' fill='none' opacity='0.35'/>`
    }
  }
  for (let x = 60; x < w; x += 210) s += `<path d='M${x} ${y0} L${x - 70} ${y0 + h}' stroke='${line}' stroke-width='3' opacity='0.4'/>`
  return s
}
/** 砖墙 */
function bricks(w: number, h: number, base: string, mortar: string, seed: number, op = 0.5): string {
  const rnd = seeded(seed); let s = `<rect width='${w}' height='${h}' fill='${base}'/>`
  const bh = 44, bw = 132
  for (let row = 0, y = 0; y < h; row++, y += bh) {
    s += `<path d='M0 ${y} H${w}' stroke='${mortar}' stroke-width='3' opacity='${op}'/>`
    for (let x = (row % 2) * -bw / 2; x < w; x += bw) {
      s += `<path d='M${r1(x)} ${y} V${y + bh}' stroke='${mortar}' stroke-width='3' opacity='${op}'/>`
      if (rnd() > 0.55) s += `<rect x='${r1(x + 8)}' y='${y + 7}' width='${r1(30 + rnd() * 70)}' height='${bh - 14}' fill='${mortar}' opacity='0.13'/>`
    }
  }
  return s
}
/** 盆栽：盆 + 枝叶 */
function plant(x: number, groundY: number, h: number, leaf: string, leaf2: string, pot: string, seed: number): string {
  const rnd = seeded(seed); let s = ''
  const pw = h * 0.42
  s += `<path d='M${r1(x - pw / 2)} ${r1(groundY - h * 0.3)} L${r1(x + pw / 2)} ${r1(groundY - h * 0.3)} L${r1(x + pw * 0.36)} ${r1(groundY)} L${r1(x - pw * 0.36)} ${r1(groundY)} Z' fill='${pot}'/>`
  s += `<rect x='${r1(x - pw * 0.56)}' y='${r1(groundY - h * 0.36)}' width='${r1(pw * 1.12)}' height='${r1(h * 0.09)}' rx='${r1(h * 0.03)}' fill='${pot}'/>`
  s += `<path d='M${r1(x - pw * 0.3)} ${r1(groundY - h * 0.18)} H${r1(x + pw * 0.3)}' stroke='#000000' stroke-width='3' opacity='0.18'/>`
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 1.9, len = h * (0.42 + rnd() * 0.34)
    const ex = x + Math.cos(a) * len, ey = groundY - h * 0.34 + Math.sin(a) * len
    const mx = x + Math.cos(a) * len * 0.5 + (rnd() - 0.5) * 18, my = groundY - h * 0.34 + Math.sin(a) * len * 0.55
    s += `<path d='M${r1(x)} ${r1(groundY - h * 0.34)} Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}' stroke='${leaf}' stroke-width='${r1(2.4 + rnd() * 2)}' fill='none' stroke-linecap='round' opacity='0.85'/>`
    s += `<ellipse cx='${r1(ex)}' cy='${r1(ey)}' rx='${r1(h * (0.05 + rnd() * 0.05))}' ry='${r1(h * (0.028 + rnd() * 0.03))}' fill='${i % 3 ? leaf : leaf2}' transform='rotate(${r1(a * 57.3)} ${r1(ex)} ${r1(ey)})' opacity='${r1(0.65 + rnd() * 0.35)}'/>`
  }
  return s
}
/** 人物：h 为站高，pose 决定四肢。groundY 为脚底 */
function figure(cx: number, groundY: number, h: number, skin: string, hair: string, top: string, pants: string, pose: 'warrior' | 'stand' | 'wave' | 'sit'): string {
  const u = h / 100; let s = ''
  const hipY = pose === 'sit' ? groundY - 26 * u : groundY - 48 * u
  const shY = hipY - 30 * u
  const headR = 10.5 * u, headY = shY - headR - 4 * u
  const limb = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, color: string, w: number) =>
    `<path d='M${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)} L${r1(x3)} ${r1(y3)}' stroke='${color}' stroke-width='${r1(w)}' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  if (pose === 'warrior') {
    s += limb(cx, hipY, cx - 26 * u, groundY - 24 * u, cx - 38 * u, groundY, pants, 11 * u)
    s += limb(cx, hipY, cx + 24 * u, groundY - 26 * u, cx + 40 * u, groundY, pants, 11 * u)
  } else if (pose === 'sit') {
    s += `<path d='M${r1(cx - 34 * u)} ${r1(groundY)} Q${r1(cx)} ${r1(groundY - 30 * u)} ${r1(cx + 34 * u)} ${r1(groundY)} Q${r1(cx)} ${r1(groundY + 4 * u)} ${r1(cx - 34 * u)} ${r1(groundY)} Z' fill='${pants}'/>`
    s += limb(cx - 12 * u, shY + 6 * u, cx - 30 * u, hipY + 8 * u, cx - 16 * u, groundY - 4 * u, skin, 8 * u)
    s += limb(cx + 12 * u, shY + 6 * u, cx + 30 * u, hipY + 8 * u, cx + 16 * u, groundY - 4 * u, skin, 8 * u)
  } else {
    s += limb(cx - 5 * u, hipY, cx - 8 * u, groundY - 24 * u, cx - 9 * u, groundY, pants, 11 * u)
    s += limb(cx + 5 * u, hipY, cx + 9 * u, groundY - 24 * u, cx + 11 * u, groundY, pants, 11 * u)
  }
  // 鞋
  if (pose !== 'sit') for (const dx of pose === 'warrior' ? [-38, 40] : [-9, 11])
    s += `<ellipse cx='${r1(cx + dx * u)}' cy='${r1(groundY)}' rx='${r1(8 * u)}' ry='${r1(3.4 * u)}' fill='#3A3230'/>`
  // 躯干（上衣带下摆与领口）
  s += `<path d='M${r1(cx - 14 * u)} ${r1(hipY + 4 * u)} Q${r1(cx - 15 * u)} ${r1(shY)} ${r1(cx - 8 * u)} ${r1(shY - 3 * u)} L${r1(cx + 8 * u)} ${r1(shY - 3 * u)} Q${r1(cx + 15 * u)} ${r1(shY)} ${r1(cx + 14 * u)} ${r1(hipY + 4 * u)} Q${r1(cx)} ${r1(hipY + 9 * u)} ${r1(cx - 14 * u)} ${r1(hipY + 4 * u)} Z' fill='${top}'/>`
  s += `<path d='M${r1(cx - 6 * u)} ${r1(shY - 3 * u)} Q${r1(cx)} ${r1(shY + 5 * u)} ${r1(cx + 6 * u)} ${r1(shY - 3 * u)}' stroke='#000000' stroke-width='${r1(2.2 * u)}' fill='none' opacity='0.22'/>`
  s += `<path d='M${r1(cx - 13 * u)} ${r1(hipY)} Q${r1(cx)} ${r1(hipY + 5 * u)} ${r1(cx + 13 * u)} ${r1(hipY)}' stroke='#000000' stroke-width='${r1(2.4 * u)}' fill='none' opacity='0.18'/>`
  if (pose === 'warrior') {
    s += limb(cx - 11 * u, shY + 3 * u, cx - 34 * u, shY - 2 * u, cx - 52 * u, shY - 4 * u, skin, 8 * u)
    s += limb(cx + 11 * u, shY + 3 * u, cx + 34 * u, shY - 2 * u, cx + 52 * u, shY - 4 * u, skin, 8 * u)
    s += `<path d='M${r1(cx - 14 * u)} ${r1(shY - 2 * u)} L${r1(cx - 26 * u)} ${r1(shY - 1 * u)} L${r1(cx - 25 * u)} ${r1(shY + 10 * u)} L${r1(cx - 13 * u)} ${r1(shY + 9 * u)} Z' fill='${top}'/>`
    s += `<path d='M${r1(cx + 14 * u)} ${r1(shY - 2 * u)} L${r1(cx + 26 * u)} ${r1(shY - 1 * u)} L${r1(cx + 25 * u)} ${r1(shY + 10 * u)} L${r1(cx + 13 * u)} ${r1(shY + 9 * u)} Z' fill='${top}'/>`
  } else if (pose === 'wave') {
    s += limb(cx - 11 * u, shY + 3 * u, cx - 24 * u, hipY - 4 * u, cx - 27 * u, hipY + 12 * u, skin, 8 * u)
    s += limb(cx + 11 * u, shY + 3 * u, cx + 30 * u, shY - 16 * u, cx + 38 * u, shY - 34 * u, skin, 8 * u)
    s += `<circle cx='${r1(cx + 39 * u)}' cy='${r1(shY - 37 * u)}' r='${r1(5 * u)}' fill='${skin}'/>`
  } else if (pose === 'stand') {
    s += limb(cx - 11 * u, shY + 3 * u, cx - 23 * u, hipY - 6 * u, cx - 20 * u, hipY + 10 * u, skin, 8 * u)
    s += limb(cx + 11 * u, shY + 3 * u, cx + 24 * u, hipY - 8 * u, cx + 30 * u, hipY + 4 * u, skin, 8 * u)
  }
  // 头 + 头发 + 五官
  s += `<circle cx='${r1(cx)}' cy='${r1(headY)}' r='${r1(headR)}' fill='${skin}'/>`
  s += `<path d='M${r1(cx - headR)} ${r1(headY + 1 * u)} a${r1(headR)} ${r1(headR)} 0 0 1 ${r1(headR * 2)} 0 l0 ${r1(-3 * u)} q${r1(-headR)} ${r1(-8 * u)} ${r1(-headR * 2)} 0 Z' fill='${hair}'/>`
  s += `<circle cx='${r1(cx + headR * 0.82)}' cy='${r1(headY - headR * 0.72)}' r='${r1(4.6 * u)}' fill='${hair}'/>`
  for (const sd of [-1, 1]) {
    s += `<circle cx='${r1(cx + sd * 3.8 * u)}' cy='${r1(headY + 1.4 * u)}' r='${r1(1.15 * u)}' fill='#33261E'/>`
    s += `<ellipse cx='${r1(cx + sd * 6.4 * u)}' cy='${r1(headY + 4.6 * u)}' rx='${r1(2.4 * u)}' ry='${r1(1.5 * u)}' fill='#E89A8A' opacity='0.65'/>`
  }
  s += `<path d='M${r1(cx - 2.8 * u)} ${r1(headY + 5.4 * u)} Q${r1(cx)} ${r1(headY + 7.6 * u)} ${r1(cx + 2.8 * u)} ${r1(headY + 5.4 * u)}' stroke='#8A5A44' stroke-width='${r1(1.7 * u)}' fill='none' stroke-linecap='round'/>`
  return s
}
/** 蜷睡的猫（侧面团） */
function catCurl(cx: number, cy: number, r: number, fur: string, stripe: string): string {
  let s = `<ellipse cx='${r1(cx)}' cy='${r1(cy + r * 0.62)}' rx='${r1(r * 1.25)}' ry='${r1(r * 0.3)}' fill='#000000' opacity='0.22'/>`
  s += `<ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(r * 1.18)}' ry='${r1(r * 0.78)}' fill='${fur}'/>`
  s += `<path d='M${r1(cx - r * 1.05)} ${r1(cy + r * 0.3)} Q${r1(cx)} ${r1(cy + r * 0.95)} ${r1(cx + r * 1.02)} ${r1(cy + r * 0.28)}' stroke='${stripe}' stroke-width='${r1(r * 0.2)}' fill='none' stroke-linecap='round' opacity='0.8'/>`
  for (let i = 0; i < 5; i++) {
    const x = cx - r * 0.55 + i * r * 0.3
    s += `<path d='M${r1(x)} ${r1(cy - r * 0.66)} q${r1(r * 0.08)} ${r1(r * 0.3)} ${r1(r * 0.02)} ${r1(r * 0.5)}' stroke='${stripe}' stroke-width='${r1(r * 0.09)}' fill='none' stroke-linecap='round' opacity='0.65'/>`
  }
  const hx = cx - r * 0.72, hy = cy - r * 0.18
  s += `<path d='M${r1(hx - r * 0.34)} ${r1(hy - r * 0.2)} L${r1(hx - r * 0.42)} ${r1(hy - r * 0.62)} L${r1(hx - r * 0.02)} ${r1(hy - r * 0.4)} Z' fill='${fur}'/>`
  s += `<path d='M${r1(hx + r * 0.3)} ${r1(hy - r * 0.26)} L${r1(hx + r * 0.44)} ${r1(hy - r * 0.64)} L${r1(hx + r * 0.52)} ${r1(hy - r * 0.16)} Z' fill='${fur}'/>`
  s += `<circle cx='${r1(hx)}' cy='${r1(hy)}' r='${r1(r * 0.46)}' fill='${fur}'/>`
  s += `<ellipse cx='${r1(hx - r * 0.08)}' cy='${r1(hy + r * 0.2)}' rx='${r1(r * 0.26)}' ry='${r1(r * 0.2)}' fill='#FFF6EA' opacity='0.9'/>`
  s += `<path d='M${r1(hx - r * 0.3)} ${r1(hy - r * 0.02)} q${r1(r * 0.12)} ${r1(r * 0.1)} ${r1(r * 0.26)} 0' stroke='#33241C' stroke-width='${r1(r * 0.045)}' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${r1(hx + r * 0.12)} ${r1(hy - r * 0.02)} q${r1(r * 0.12)} ${r1(r * 0.1)} ${r1(r * 0.26)} 0' stroke='#33241C' stroke-width='${r1(r * 0.045)}' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${r1(hx - r * 0.06)} ${r1(hy + r * 0.16)} L${r1(hx + r * 0.08)} ${r1(hy + r * 0.16)} L${r1(hx + r * 0.01)} ${r1(hy + r * 0.26)} Z' fill='#D96A6A'/>`
  for (let i = 0; i < 3; i++)
    s += `<path d='M${r1(hx - r * 0.24)} ${r1(hy + r * (0.14 + i * 0.11))} L${r1(hx - r * 0.78)} ${r1(hy + r * (0.02 + i * 0.14))}' stroke='#E8DCC8' stroke-width='${r1(Math.max(1.6, r * 0.022))}' stroke-linecap='round' opacity='0.85'/>`
  s += `<ellipse cx='${r1(cx - r * 0.28)}' cy='${r1(cy + r * 0.52)}' rx='${r1(r * 0.3)}' ry='${r1(r * 0.14)}' fill='#FFF6EA'/>`
  for (let i = -1; i <= 1; i++) s += `<path d='M${r1(cx - r * 0.28 + i * r * 0.13)} ${r1(cy + r * 0.44)} v${r1(r * 0.11)}' stroke='${stripe}' stroke-width='${r1(r * 0.03)}' stroke-linecap='round' opacity='0.7'/>`
  return s
}
/** 拉面碗：汤面/叉烧/味玉/葱花/海苔/筷子挑面 */
function ramenBowl(cx: number, cy: number, r: number, bowl: string, seed: number): string {
  const rnd = seeded(seed); let s = ''
  s += `<ellipse cx='${r1(cx)}' cy='${r1(cy + r * 0.92)}' rx='${r1(r * 1.12)}' ry='${r1(r * 0.2)}' fill='#000000' opacity='0.28'/>`
  s += `<path d='M${r1(cx - r)} ${r1(cy)} Q${r1(cx - r * 0.92)} ${r1(cy + r * 0.82)} ${r1(cx - r * 0.34)} ${r1(cy + r * 0.88)} L${r1(cx + r * 0.34)} ${r1(cy + r * 0.88)} Q${r1(cx + r * 0.92)} ${r1(cy + r * 0.82)} ${r1(cx + r)} ${r1(cy)} Z' fill='${bowl}'/>`
  s += `<path d='M${r1(cx - r * 0.86)} ${r1(cy + r * 0.3)} Q${r1(cx)} ${r1(cy + r * 0.52)} ${r1(cx + r * 0.86)} ${r1(cy + r * 0.3)}' stroke='#F3EEE3' stroke-width='${r1(r * 0.045)}' fill='none' opacity='0.75'/>`
  for (let i = 0; i < 7; i++) {
    const x = cx - r * 0.66 + i * r * 0.22
    s += `<path d='M${r1(x)} ${r1(cy + r * 0.58)} q${r1(r * 0.07)} ${r1(-r * 0.12)} ${r1(r * 0.14)} 0 q${r1(r * 0.07)} ${r1(r * 0.12)} ${r1(r * 0.14)} 0' stroke='#F3EEE3' stroke-width='${r1(r * 0.03)}' fill='none' opacity='0.6'/>`
  }
  s += `<rect x='${r1(cx - r * 0.36)}' y='${r1(cy + r * 0.86)}' width='${r1(r * 0.72)}' height='${r1(r * 0.13)}' rx='${r1(r * 0.04)}' fill='${bowl}'/>`
  s += `<ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(r)}' ry='${r1(r * 0.3)}' fill='#8A4A26'/>`
  s += `<ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(r * 0.92)}' ry='${r1(r * 0.26)}' fill='#C97E3D'/>`
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.82
    const x = cx + Math.cos(a) * rr * r, y = cy + Math.sin(a) * rr * r * 0.26
    s += `<path d='M${r1(x - r * 0.09)} ${r1(y)} q${r1(r * 0.05)} ${r1(-r * 0.05)} ${r1(r * 0.1)} 0 q${r1(r * 0.05)} ${r1(r * 0.05)} ${r1(r * 0.09)} 0' stroke='#F2D492' stroke-width='${r1(r * 0.028)}' fill='none' stroke-linecap='round' opacity='0.9'/>`
  }
  // 叉烧三片
  for (let i = 0; i < 3; i++) {
    const x = cx - r * 0.52 + i * r * 0.3, y = cy - r * 0.1 + (i % 2) * r * 0.07
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(r * 0.21)}' ry='${r1(r * 0.13)}' fill='#A85B3A'/>`
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(r * 0.15)}' ry='${r1(r * 0.09)}' fill='#C97B54'/>`
    s += `<path d='M${r1(x - r * 0.12)} ${r1(y)} q${r1(r * 0.12)} ${r1(-r * 0.07)} ${r1(r * 0.24)} 0' stroke='#E8C39A' stroke-width='${r1(r * 0.03)}' fill='none'/>`
  }
  // 味玉半颗
  s += `<ellipse cx='${r1(cx + r * 0.52)}' cy='${r1(cy + r * 0.02)}' rx='${r1(r * 0.2)}' ry='${r1(r * 0.15)}' fill='#FFF6EA'/>`
  s += `<ellipse cx='${r1(cx + r * 0.52)}' cy='${r1(cy + r * 0.02)}' rx='${r1(r * 0.1)}' ry='${r1(r * 0.085)}' fill='#F59E0B'/>`
  s += `<ellipse cx='${r1(cx + r * 0.49)}' cy='${r1(cy - r * 0.01)}' rx='${r1(r * 0.045)}' ry='${r1(r * 0.035)}' fill='#FBBF24'/>`
  // 海苔 + 葱花 + 红姜
  s += `<path d='M${r1(cx + r * 0.18)} ${r1(cy - r * 0.08)} L${r1(cx + r * 0.34)} ${r1(cy - r * 0.52)} L${r1(cx + r * 0.62)} ${r1(cy - r * 0.44)} L${r1(cx + r * 0.48)} ${r1(cy - r * 0.02)} Z' fill='#1E2B22'/>`
  s += `<path d='M${r1(cx + r * 0.3)} ${r1(cy - r * 0.14)} L${r1(cx + r * 0.42)} ${r1(cy - r * 0.46)}' stroke='#33473A' stroke-width='${r1(r * 0.025)}'/>`
  for (let i = 0; i < 30; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.78
    s += `<circle cx='${r1(cx + Math.cos(a) * rr * r)}' cy='${r1(cy + Math.sin(a) * rr * r * 0.24)}' r='${r1(r * (0.02 + rnd() * 0.016))}' fill='${i % 4 ? '#5F9E4D' : '#8FC97A'}'/>`
  }
  for (let i = 0; i < 8; i++) s += `<path d='M${r1(cx - r * 0.2 + rnd() * r * 0.2)} ${r1(cy + r * 0.08 + rnd() * r * 0.08)} l${r1(r * 0.09)} ${r1(-r * 0.03)}' stroke='#D94F5C' stroke-width='${r1(r * 0.03)}' stroke-linecap='round'/>`
  // 筷子挑起一束面
  s += `<path d='M${r1(cx + r * 0.34)} ${r1(cy - r * 0.12)} L${r1(cx + r * 1.06)} ${r1(cy - r * 1.05)}' stroke='#7A4A26' stroke-width='${r1(r * 0.045)}' stroke-linecap='round'/>`
  s += `<path d='M${r1(cx + r * 0.46)} ${r1(cy - r * 0.06)} L${r1(cx + r * 1.2)} ${r1(cy - r * 0.92)}' stroke='#96602F' stroke-width='${r1(r * 0.045)}' stroke-linecap='round'/>`
  for (let i = 0; i < 7; i++) {
    const x = cx + r * (0.3 + i * 0.035)
    s += `<path d='M${r1(x)} ${r1(cy - r * 0.1)} Q${r1(x + r * 0.16)} ${r1(cy - r * 0.62)} ${r1(cx + r * 0.42 + i * r * 0.012)} ${r1(cy - r * 0.92 + i * r * 0.02)}' stroke='#F2D492' stroke-width='${r1(r * 0.03)}' fill='none' stroke-linecap='round'/>`
  }
  return s
}
/** 纸箱（带胶带/标签/易碎标） */
function crate(x: number, y: number, w: number, h: number, tone: string, dark: string): string {
  let s = `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(w)}' height='${r1(h)}' fill='${tone}'/>`
  s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(w)}' height='${r1(h * 0.16)}' fill='${dark}' opacity='0.55'/>`
  s += `<rect x='${r1(x + w * 0.44)}' y='${r1(y)}' width='${r1(w * 0.12)}' height='${r1(h)}' fill='${dark}' opacity='0.4'/>`
  s += `<rect x='${r1(x + w * 0.08)}' y='${r1(y + h * 0.3)}' width='${r1(w * 0.3)}' height='${r1(h * 0.34)}' fill='#F3EEE3' opacity='0.92'/>`
  for (let i = 0; i < 3; i++) s += `<rect x='${r1(x + w * 0.12)}' y='${r1(y + h * (0.37 + i * 0.09))}' width='${r1(w * (0.22 - i * 0.04))}' height='${r1(Math.max(2.4, h * 0.035))}' fill='${dark}' opacity='0.7'/>`
  s += `<path d='M${r1(x + w * 0.74)} ${r1(y + h * 0.34)} l${r1(w * 0.07)} ${r1(-h * 0.1)} l${r1(w * 0.07)} ${r1(h * 0.1)} M${r1(x + w * 0.81)} ${r1(y + h * 0.24)} v${r1(h * 0.2)}' stroke='${dark}' stroke-width='${r1(Math.max(2.4, w * 0.016))}' fill='none' stroke-linecap='round'/>`
  s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(w)}' height='${r1(h)}' fill='none' stroke='${dark}' stroke-width='3' opacity='0.5'/>`
  return s
}
/** 金币一枚 */
function coin(cx: number, cy: number, r: number): string {
  let s = `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r)}' fill='#E8B04B'/>`
  s += `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r * 0.8)}' fill='none' stroke='#B45309' stroke-width='${r1(Math.max(2, r * 0.09))}' opacity='0.8'/>`
  s += `<rect x='${r1(cx - r * 0.3)}' y='${r1(cy - r * 0.3)}' width='${r1(r * 0.6)}' height='${r1(r * 0.6)}' fill='none' stroke='#B45309' stroke-width='${r1(Math.max(2, r * 0.09))}' opacity='0.8'/>`
  s += `<path d='M${r1(cx - r * 0.62)} ${r1(cy - r * 0.5)} a${r1(r * 0.82)} ${r1(r * 0.82)} 0 0 1 ${r1(r * 0.7)} ${r1(-r * 0.34)}' stroke='#FDE9C8' stroke-width='${r1(Math.max(2, r * 0.11))}' fill='none' stroke-linecap='round'/>`
  return s
}

/* ================= A 弱卡：sale-drop-teaser 卧室夜场景 ================= */
/** 台灯新品：床+蜷睡的猫+边桌书杯眼镜+窗月+地毯拖鞋，标题区左上留暗 */
export function lampSceneArt(): string {
  const W = 1080, H = 1080; let s = ''
  s += `<rect width='${W}' height='${H}' fill='#17120D'/>`
  s += tex(W, 830, 260, '#3A2C1C', 701, 0.2)
  // 墙面挂画两幅（右上，避开标题）
  for (const [fx, fy, fw, fh] of [[806, 84, 196, 248], [842, 372, 150, 188]] as const) {
    s += `<rect x='${fx}' y='${fy}' width='${fw}' height='${fh}' fill='#241A12' stroke='#5A4030' stroke-width='10'/>`
    s += `<rect x='${fx + 18}' y='${fy + 18}' width='${fw - 36}' height='${fh - 36}' fill='#2E2118'/>`
  }
  s += `<path d='M846 292 q40 -86 78 -30 q30 44 58 -6 v58 h-136 Z' fill='#7A5A3A' opacity='0.85'/>`
  s += `<circle cx='930' cy='150' r='30' fill='#E8C98A' opacity='0.9'/>`
  s += `<path d='M868 520 q34 -58 62 -18 q24 34 44 -4 v44 h-106 Z' fill='#5A6E52' opacity='0.85'/>`
  // 窗（左中）+ 月 + 星 + 远山 + 窗帘褶
  s += `<rect x='58' y='540' width='286' height='300' fill='#101C2E' stroke='#3A2C1C' stroke-width='14'/>`
  s += `<line x1='201' y1='540' x2='201' y2='840' stroke='#3A2C1C' stroke-width='9'/><line x1='58' y1='690' x2='344' y2='690' stroke='#3A2C1C' stroke-width='9'/>`
  s += `<path d='M278 596 a44 44 0 1 0 30 76 a55 55 0 1 1 -30 -76 Z' fill='#F2E3B8'/>`
  s += speck(330, 300, 90, '#DCE9F7', 0.85, 703, 2.2).replace(/cx='([\d.]+)' cy='([\d.]+)'/g, (_m, a, b) => `cx='${r1(58 + Number(a) * 0.86)}' cy='${r1(540 + Number(b))}'`)
  s += `<path d='M58 772 q72 -48 143 0 q72 -44 143 0 v68 H58 Z' fill='#0A1420'/>`
  s += `<path d='M344 526 q-52 170 -30 328 l58 0 q-14 -164 4 -328 Z' fill='#5A2E2E'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${334 + i * 12} 540 q-30 160 -16 314' stroke='#3E1E1E' stroke-width='6' fill='none' opacity='0.8'/>`
  s += `<rect x='40' y='838' width='330' height='16' rx='6' fill='#3A2C1C'/>`
  s += plant(118, 838, 128, '#4D7A52', '#6B9A5E', '#8A4A34', 705)
  // 地板 + 地毯（流苏/纹样）
  s += planks(W, 846, 234, '#2A1D12', '#171008', 707)
  s += `<ellipse cx='620' cy='1006' rx='420' ry='62' fill='#4A2E2E'/>`
  s += `<ellipse cx='620' cy='1002' rx='386' ry='52' fill='#5A3636'/>`
  for (let i = 0; i < 9; i++) s += `<path d='M${300 + i * 80} 1002 q20 -16 40 0 q20 16 40 0' stroke='#C9A86A' stroke-width='3.4' fill='none' opacity='0.55'/>`
  for (let i = 0; i < 22; i++) s += `<path d='M${232 + i * 8} ${990 + (i % 3) * 12} l-26 8 M${1008 - i * 8} ${990 + (i % 3) * 12} l26 8' stroke='#C9A86A' stroke-width='3' opacity='0.6'/>`
  // 光锥（灯体之前）
  s += `<path d='M668 402 L952 906 L398 906 Z' fill='#F6CE54' opacity='0.12'/>`
  s += `<path d='M668 402 L856 906 L492 906 Z' fill='#F6CE54' opacity='0.12'/>`
  s += `<ellipse cx='676' cy='912' rx='268' ry='44' fill='#F6CE54' opacity='0.18'/>`
  // 床（右下）：床头板/枕头/被子褶/床单垂边
  s += `<rect x='806' y='618' width='248' height='300' rx='26' fill='#3E2A1A'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='${830 + i * 56}' y='642' width='34' height='252' rx='16' fill='#4A3420'/>`
  s += `<path d='M430 906 L1054 906 L1054 1010 Q740 1042 430 1010 Z' fill='#6E4A3A'/>`
  s += `<path d='M430 884 Q620 838 820 862 Q980 880 1054 866 L1054 940 Q740 976 430 940 Z' fill='#8A5A44'/>`
  s += `<path d='M430 884 Q620 838 820 862 Q980 880 1054 866 L1054 900 Q740 934 430 906 Z' fill='#A06A50'/>`
  const rnd = seeded(709)
  for (let i = 0; i < 12; i++) {
    const x = 470 + rnd() * 540
    s += `<path d='M${r1(x)} ${r1(878 + rnd() * 22)} q${r1(24 + rnd() * 40)} ${r1(16 + rnd() * 20)} ${r1(6 + rnd() * 30)} ${r1(44 + rnd() * 26)}' stroke='#6E4230' stroke-width='4' fill='none' opacity='0.55'/>`
  }
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(452 + rnd() * 580)}' cy='${r1(884 + rnd() * 52)}' r='${r1(2 + rnd() * 2.4)}' fill='#C9A86A' opacity='0.5'/>`
  s += `<rect x='852' y='788' width='182' height='92' rx='34' fill='#EFE3D0' transform='rotate(-4 943 834)'/>`
  s += `<rect x='872' y='804' width='142' height='60' rx='26' fill='none' stroke='#CBB894' stroke-width='4' transform='rotate(-4 943 834)'/>`
  // 猫蜷在被子上（呼应「灯一亮，猫先睡了」）
  s += catCurl(700, 856, 74, '#D98A4E', '#B86434')
  s += `<path d='M612 806 q10 -14 22 -4 M640 792 q12 -12 22 -2' stroke='#E8DCC8' stroke-width='4' fill='none' stroke-linecap='round' opacity='0.8'/>`
  // 边桌 + 书堆 + 杯 + 眼镜
  s += `<ellipse cx='520' cy='1002' rx='176' ry='24' fill='#000000' opacity='0.42'/>`
  s += `<rect x='386' y='884' width='272' height='24' rx='10' fill='#5A3A26'/>`
  s += `<path d='M426 908 l-20 92 M618 908 l20 92' stroke='#3E2716' stroke-width='16' stroke-linecap='round'/>`
  s += `<rect x='424' y='840' width='142' height='44' rx='7' fill='#274435'/><rect x='438' y='800' width='120' height='42' rx='7' fill='#C8402A'/>`
  s += `<rect x='424' y='852' width='142' height='7' fill='#EFE3D0' opacity='0.85'/><rect x='438' y='812' width='120' height='7' fill='#EFE3D0' opacity='0.85'/>`
  s += `<rect x='452' y='768' width='96' height='34' rx='6' fill='#31506E'/><rect x='452' y='778' width='96' height='6' fill='#EFE3D0' opacity='0.8'/>`
  s += `<path d='M584 828 h52 l-6 54 h-40 Z' fill='#31506E'/><path d='M636 840 q30 4 24 26 q-5 20 -28 16' stroke='#31506E' stroke-width='9' fill='none'/>`
  s += `<ellipse cx='610' cy='828' rx='26' ry='7' fill='#4A2E1E'/>`
  s += steam(610, 816, 52, '#E8DCC8', 0.55, 711)
  s += `<circle cx='472' cy='872' r='17' fill='none' stroke='#C9B48A' stroke-width='4'/><circle cx='516' cy='872' r='17' fill='none' stroke='#C9B48A' stroke-width='4'/><path d='M489 872 h10 M455 868 l-22 -8 M533 868 l22 -8' stroke='#C9B48A' stroke-width='4'/>`
  // 弧形灯杆 + 穹顶灯罩 + 拉绳（主体，右中）
  s += `<ellipse cx='892' cy='986' rx='122' ry='28' fill='#000000' opacity='0.45'/>`
  s += `<path d='M892 976 C892 648 838 456 680 400' stroke='#C9A227' stroke-width='21' fill='none' stroke-linecap='round'/>`
  s += `<path d='M892 976 C892 648 838 456 680 400' stroke='#E8D9AE' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.7'/>`
  for (let i = 0; i < 5; i++) s += `<circle cx='${892 - i * 4}' cy='${880 - i * 92}' r='5' fill='#8A6D2A' opacity='0.8'/>`
  s += `<ellipse cx='892' cy='980' rx='100' ry='26' fill='#2A2118'/><ellipse cx='892' cy='970' rx='100' ry='26' fill='#3A2C1C'/>`
  s += `<path d='M556 424 a120 120 0 0 1 240 0 Z' fill='#C9A227'/>`
  s += `<path d='M556 424 a120 120 0 0 1 240 0 Z' fill='none' stroke='#8A6D2A' stroke-width='5'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${596 + i * 32} ${356 + Math.abs(i - 2.5) * 14} q4 34 0 62' stroke='#A8821E' stroke-width='4' fill='none' opacity='0.65'/>`
  s += `<path d='M600 360 a94 94 0 0 1 76 -54' stroke='#F2E3B8' stroke-width='11' fill='none' stroke-linecap='round' opacity='0.85'/>`
  s += `<rect x='548' y='418' width='256' height='17' rx='8' fill='#8A6D2A'/>`
  s += `<circle cx='676' cy='456' r='34' fill='#FFE9A8'/><circle cx='676' cy='456' r='58' fill='#FFE9A8' opacity='0.35'/><circle cx='676' cy='456' r='92' fill='#FFE9A8' opacity='0.16'/>`
  s += `<path d='M776 432 q6 74 -8 128' stroke='#C9B48A' stroke-width='4.5' stroke-dasharray='2 10' stroke-linecap='round'/>`
  s += `<circle cx='767' cy='572' r='13' fill='#C9A227'/><circle cx='767' cy='572' r='6' fill='#8A6D2A'/>`
  // 拖鞋一双（前景）
  for (const [sx, rot] of [[330, -8], [428, 6]] as const) {
    s += `<g transform='rotate(${rot} ${sx} 1018)'><ellipse cx='${sx}' cy='1022' rx='52' ry='20' fill='#7A4A3A'/><path d='M${sx - 44} 1018 q44 -34 88 0 l0 10 q-44 -20 -88 0 Z' fill='#96604A'/><path d='M${sx - 30} 1006 q30 -18 60 0' stroke='#C9A86A' stroke-width='4' fill='none'/></g>`
  }
  s += speck(W, H, 120, '#E8D9AE', 0.14, 713, 1.8)
  return uri(W, H, s)
}

/* ================= sport ================= */
/** 健身房底带：器械剪影排（跑步机/单车/壶铃/杠铃架）+ 地胶线 */
export function gymStripArt(): string {
  const W = 1080, H = 180; let s = `<rect width='${W}' height='${H}' fill='#0D1420'/>`
  s += tex(W, H, 250, '#2A3A4E', 721, 0.35)
  s += `<rect y='150' width='${W}' height='30' fill='#16202E'/>`
  for (let x = 0; x < W; x += 90) s += `<path d='M${x} 150 L${x - 26} 180' stroke='#0D1420' stroke-width='4'/>`
  s += `<rect y='146' width='${W}' height='5' fill='#A3E635' opacity='0.75'/>`
  const ink = '#E8EEF4', dim = '#7E93A8'
  // 跑步机
  s += `<g stroke='${ink}' stroke-width='9' fill='none' stroke-linecap='round'><path d='M70 148 L300 148'/><path d='M96 148 L120 62 L196 62'/><path d='M120 62 L104 148'/></g>`
  s += `<rect x='188' y='40' width='74' height='40' rx='8' fill='${dim}'/><rect x='198' y='49' width='54' height='22' rx='4' fill='#A3E635' opacity='0.85'/>`
  s += `<circle cx='96' cy='148' r='11' fill='${dim}'/><circle cx='282' cy='148' r='11' fill='${dim}'/>`
  // 动感单车
  s += `<g stroke='${ink}' stroke-width='9' fill='none' stroke-linecap='round'><circle cx='420' cy='116' r='34'/><path d='M420 116 L478 66 L512 116 M478 66 L462 44 M512 116 L540 148 M420 116 L398 148'/></g>`
  s += `<path d='M438 42 h52' stroke='${ink}' stroke-width='11' stroke-linecap='round'/><circle cx='420' cy='116' r='9' fill='#A3E635'/>`
  // 壶铃一排（大小递增）
  for (let i = 0; i < 4; i++) {
    const x = 620 + i * 72, r = 20 + i * 5
    s += `<path d='M${x - r * 0.62} ${150 - r * 1.5} a${r * 0.62} ${r * 0.62} 0 0 1 ${r * 1.24} 0' stroke='${dim}' stroke-width='9' fill='none'/>`
    s += `<circle cx='${x}' cy='${150 - r}' r='${r}' fill='${i === 2 ? '#A3E635' : ink}'/>`
    s += `<circle cx='${x - r * 0.34}' cy='${150 - r * 1.34}' r='${r * 0.2}' fill='#FFFFFF' opacity='0.55'/>`
  }
  return uri(W, H, s)
}
/** 哑铃特写（片/滚花/重量标） */
export function dumbbellArt(): string {
  const W = 420, H = 210; let s = `<rect width='${W}' height='${H}' rx='26' fill='#16202E'/>`
  s += tex(W, H, 270, '#2A3A4E', 723, 0.4)
  s += `<ellipse cx='210' cy='178' rx='168' ry='17' fill='#000000' opacity='0.4'/>`
  s += `<rect x='86' y='94' width='248' height='24' rx='12' fill='#94A3B8'/>`
  for (let i = 0; i < 12; i++) s += `<path d='M${168 + i * 8} 96 l6 20' stroke='#5E7285' stroke-width='3.4'/>`
  for (const sd of [-1, 1]) {
    const cx = 210 + sd * 138
    s += `<rect x='${cx - 20}' y='34' width='40' height='144' rx='13' fill='#E8EEF4'/>`
    s += `<rect x='${cx + (sd > 0 ? 24 : -58)}' y='52' width='34' height='108' rx='11' fill='#B9C9D6'/>`
    s += `<rect x='${cx - 20}' y='34' width='13' height='144' rx='6' fill='#FFFFFF' opacity='0.65'/>`
    s += `<circle cx='${cx}' cy='106' r='21' fill='#A3E635'/><circle cx='${cx}' cy='106' r='21' fill='none' stroke='#65A30D' stroke-width='4'/>`
  }
  s += `<path d='M120 52 q90 -30 180 0' stroke='#A3E635' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.8'/>`
  return uri(W, H, s)
}
/** 配速曲线面板：网格/面积/每公里点/最快标注/河岸路线小图 */
export function paceChartArt(): string {
  const W = 1720, H = 360; let s = `<rect width='${W}' height='${H}' rx='24' fill='#0E1A2A'/>`
  s += tex(W, H, 240, '#22364C', 727, 0.35)
  const x0 = 90, x1 = 1420, yTop = 56, yBot = 300
  for (let i = 0; i <= 4; i++) {
    const y = yTop + ((yBot - yTop) * i) / 4
    s += `<path d='M${x0} ${r1(y)} H${x1}' stroke='#2A4258' stroke-width='2' ${i ? "stroke-dasharray='7 9'" : ''}/>`
  }
  for (let i = 0; i <= 10; i++) {
    const x = x0 + ((x1 - x0) * i) / 10
    s += `<path d='M${r1(x)} ${yBot} v14' stroke='#5E7A92' stroke-width='3'/>`
    s += `<circle cx='${r1(x)}' cy='${yBot + 34}' r='4.5' fill='#5E7A92'/>`
  }
  const pace = [0.78, 0.66, 0.58, 0.52, 0.55, 0.44, 0.34, 0.26, 0.38, 0.42, 0.36]
  const pts = pace.map((p, i) => [x0 + ((x1 - x0) * i) / 10, yTop + p * (yBot - yTop)] as const)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}`).join(' ')
  s += `<path d='${line} L${x1} ${yBot} L${x0} ${yBot} Z' fill='#22D3EE' opacity='0.16'/>`
  s += `<path d='${line}' fill='none' stroke='#22D3EE' stroke-width='8' stroke-linejoin='round' stroke-linecap='round'/>`
  pts.forEach((p, i) => {
    s += `<circle cx='${r1(p[0])}' cy='${r1(p[1])}' r='${i === 7 ? 15 : 9}' fill='${i === 7 ? '#FACC15' : '#0E1A2A'}' stroke='${i === 7 ? '#FACC15' : '#22D3EE'}' stroke-width='5'/>`
  })
  const fast = pts[7]
  s += `<path d='M${r1(fast[0])} ${r1(fast[1] - 22)} V64 H${r1(fast[0] + 150)}' stroke='#FACC15' stroke-width='3.4' fill='none' stroke-dasharray='2 8' stroke-linecap='round'/>`
  s += `<rect x='${r1(fast[0] + 150)}' y='42' width='128' height='44' rx='22' fill='#FACC15'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='${r1(fast[0] + 172 + i * 24)}' y='58' width='15' height='12' rx='5' fill='#713F12'/>`
  // 右侧河岸路线小图
  s += `<rect x='1462' y='44' width='214' height='272' rx='18' fill='#12263A' stroke='#2A4258' stroke-width='3'/>`
  s += `<path d='M1462 236 Q1540 190 1588 226 T1676 196 L1676 316 L1462 316 Z' fill='#164E63'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M${1482 + i * 26} ${262 + (i % 3) * 16} q12 -7 24 0' stroke='#22D3EE' stroke-width='3' fill='none' opacity='0.65'/>`
  s += `<path d='M1496 282 Q1520 196 1568 176 Q1628 152 1644 96' stroke='#FACC15' stroke-width='6' fill='none' stroke-linecap='round' stroke-dasharray='1 13'/>`
  s += `<circle cx='1496' cy='282' r='11' fill='#22D3EE'/><circle cx='1644' cy='96' r='13' fill='none' stroke='#FACC15' stroke-width='6'/>`
  for (const [bx, bh] of [[1486, 66], [1518, 96], [1554, 54], [1618, 82]] as const) {
    s += `<rect x='${bx}' y='${196 - bh}' width='24' height='${bh}' fill='#1E3A52'/>`
    for (let wy = 196 - bh + 10; wy < 186; wy += 17) s += `<rect x='${bx + 6}' y='${wy}' width='11' height='8' fill='#FDE68A' opacity='0.85'/>`
  }
  return uri(W, H, s)
}
/** 跑鞋特写：网面/鞋带孔/中底纹/外底齿 */
export function shoeArt(): string {
  const W = 520, H = 292; let s = `<rect width='${W}' height='${H}' rx='26' fill='#12263A'/>`
  s += tex(W, H, 200, '#22364C', 729, 0.4)
  s += `<ellipse cx='260' cy='248' rx='216' ry='20' fill='#000000' opacity='0.42'/>`
  s += `<path d='M42 196 C42 150 66 122 104 104 C132 91 150 96 172 122 L206 160 L356 146 C420 140 468 160 484 192 C492 208 484 222 462 224 L76 224 C54 224 42 214 42 196 Z' fill='#E8EEF4'/>`
  s += `<path d='M42 196 C42 150 66 122 104 104 C132 91 150 96 172 122 L206 160 L356 146 C420 140 468 160 484 192 L330 206 Q180 216 42 208 Z' fill='#22D3EE' opacity='0.32'/>`
  const rnd = seeded(731)
  for (let i = 0; i < 90; i++) {
    const x = 66 + rnd() * 390, y = 122 + rnd() * 78
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='2.6' fill='#7E93A8' opacity='0.5'/>`
  }
  s += `<path d='M104 104 C132 91 150 96 172 122 L196 150 L150 166 Q112 140 104 104 Z' fill='#0E1A2A'/>`
  for (let i = 0; i < 5; i++) {
    const x = 196 + i * 34, y = 150 - i * 3
    s += `<path d='M${x} ${y} l30 26 M${x + 30} ${y} l-30 26' stroke='#F8FAFC' stroke-width='8' stroke-linecap='round'/>`
    s += `<circle cx='${x}' cy='${y}' r='5.5' fill='#334155'/><circle cx='${x + 30}' cy='${y}' r='5.5' fill='#334155'/>`
  }
  s += `<path d='M60 186 Q240 158 470 186' stroke='#DC2626' stroke-width='13' fill='none' stroke-linecap='round'/>`
  s += `<path d='M36 224 H488 Q500 224 498 238 Q496 252 478 252 H58 Q38 252 36 238 Z' fill='#F8FAFC'/>`
  s += `<path d='M36 238 H498' stroke='#DC2626' stroke-width='7'/>`
  for (let x = 62; x < 490; x += 34) s += `<path d='M${x} 252 l10 14 h22 l-8 -14' fill='#334155'/>`
  return uri(W, H, s)
}
/** 运动手表：表盘数据环/表带孔/侧键 */
export function watchArt(): string {
  const W = 300, H = 324; let s = `<rect width='${W}' height='${H}' rx='26' fill='#12263A'/>`
  s += tex(W, H, 270, '#22364C', 733, 0.4)
  s += `<path d='M104 8 h92 l10 104 h-112 Z' fill='#1E3A52'/><path d='M94 212 h112 l-10 104 h-92 Z' fill='#1E3A52'/>`
  for (let i = 0; i < 5; i++) {
    s += `<circle cx='150' cy='${34 + i * 18}' r='6' fill='#0E1A2A'/>`
    s += `<circle cx='150' cy='${292 - i * 18}' r='6' fill='#0E1A2A'/>`
  }
  s += `<rect x='62' y='96' width='176' height='132' rx='42' fill='#0B1120' stroke='#5E7A92' stroke-width='7'/>`
  s += `<rect x='238' y='138' width='16' height='34' rx='7' fill='#5E7A92'/><rect x='238' y='184' width='13' height='24' rx='6' fill='#5E7A92'/>`
  s += `<circle cx='150' cy='162' r='46' fill='none' stroke='#22364C' stroke-width='13'/>`
  s += `<path d='M150 116 a46 46 0 1 1 -40 66' fill='none' stroke='#22D3EE' stroke-width='13' stroke-linecap='round'/>`
  s += `<path d='M118 162 h20 l7 -17 l11 32 l8 -15 h18' stroke='#FACC15' stroke-width='6' fill='none' stroke-linejoin='round' stroke-linecap='round'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<circle cx='${r1(150 + Math.cos(a) * 58)}' cy='${r1(162 + Math.sin(a) * 58)}' r='3.2' fill='#5E7A92'/>`
  }
  return uri(W, H, s)
}
/** 客厅晨间瑜伽：窗光/沙发/地毯垫/战士二式/猫/绿植（对位文案） */
export function yogaRoomArt(): string {
  const W = 1080, H = 860; let s = `<rect width='${W}' height='${H}' fill='#F7ECD8'/>`
  s += tex(W, 640, 260, '#E4D2B2', 737, 0.3)
  // 窗 + 晨光 + 远山 + 窗帘
  s += `<rect x='660' y='56' width='356' height='452' fill='#FDE9C8' stroke='#B08A5E' stroke-width='14'/>`
  s += `<line x1='838' y1='56' x2='838' y2='508' stroke='#B08A5E' stroke-width='9'/><line x1='660' y1='282' x2='1016' y2='282' stroke='#B08A5E' stroke-width='9'/>`
  s += `<circle cx='922' cy='160' r='52' fill='#F59E0B'/><circle cx='922' cy='160' r='76' fill='#F59E0B' opacity='0.28'/>`
  s += `<path d='M660 424 q90 -76 178 -18 q88 -64 178 -8 v110 H660 Z' fill='#A3B18A'/>`
  s += `<path d='M660 462 q90 -54 178 -10 q88 -48 178 -4 v60 H660 Z' fill='#7C9885'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${700 + i * 66} ${196 + (i % 2) * 30} q16 -13 32 0 q16 -13 32 0' stroke='#8A6D4A' stroke-width='4.4' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += `<path d='M660 44 q44 240 22 478 l62 0 q-18 -238 -6 -478 Z' fill='#D9A05B'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${676 + i * 14} 60 q26 220 12 446' stroke='#B57F3E' stroke-width='6' fill='none' opacity='0.75'/>`
  s += `<path d='M540 508 L1016 508 L1080 860 L300 860 Z' fill='#F6CE54' opacity='0.16'/>`
  // 挂画 + 吊灯（左上）
  s += `<rect x='76' y='84' width='220' height='280' fill='#FFFDF7' stroke='#B08A5E' stroke-width='10'/>`
  s += `<path d='M104 318 q52 -120 96 -52 q38 58 68 6 v64 h-164 Z' fill='#A3B18A'/>`
  s += `<circle cx='238' cy='152' r='30' fill='#F2C14E'/>`
  s += `<path d='M430 0 v92' stroke='#8A6D4A' stroke-width='6'/><path d='M382 150 a48 48 0 0 1 96 0 Z' fill='#C97B54'/><circle cx='430' cy='162' r='15' fill='#FFE9A8'/>`
  // 地板 + 地毯 + 瑜伽垫
  s += planks(W, 640, 220, '#C9A06A', '#A87F4E', 739)
  s += `<ellipse cx='470' cy='792' rx='400' ry='58' fill='#D9C7A8'/>`
  s += `<ellipse cx='470' cy='788' rx='366' ry='48' fill='#E8DCC2'/>`
  for (let i = 0; i < 8; i++) s += `<path d='M${176 + i * 84} 788 q21 -15 42 0 q21 15 42 0' stroke='#B08A5E' stroke-width='3.4' fill='none' opacity='0.6'/>`
  s += `<path d='M238 800 L742 800 L786 838 L196 838 Z' fill='#7C9885'/>`
  s += `<path d='M238 800 L742 800 L756 814 L226 814 Z' fill='#94B29C'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${300 + i * 76} 802 L${292 + i * 78} 836' stroke='#5F7F68' stroke-width='3.4' opacity='0.6'/>`
  // 沙发（左）+ 抱枕 + 毯子
  s += `<rect x='36' y='470' width='330' height='196' rx='34' fill='#B56B4C'/>`
  s += `<rect x='36' y='430' width='330' height='104' rx='34' fill='#C97B54'/>`
  s += `<rect x='20' y='512' width='72' height='154' rx='30' fill='#A85B3E'/><rect x='310' y='512' width='72' height='154' rx='30' fill='#A85B3E'/>`
  s += `<path d='M110 540 h190 M110 596 h190' stroke='#96604A' stroke-width='5' opacity='0.7'/>`
  s += `<rect x='112' y='478' width='96' height='96' rx='20' fill='#E8C98A' transform='rotate(-6 160 526)'/>`
  s += `<rect x='218' y='486' width='88' height='88' rx='20' fill='#7C9885' transform='rotate(5 262 530)'/>`
  s += `<path d='M322 548 q44 60 30 142 l-64 0 q10 -84 34 -142 Z' fill='#D9A05B'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${300 + i * 14} 566 q16 56 8 116' stroke='#B57F3E' stroke-width='4' fill='none' opacity='0.7'/>`
  s += `<path d='M76 666 v44 M326 666 v44' stroke='#6E4230' stroke-width='14' stroke-linecap='round'/>`
  // 战士二式人物（主体中）
  s += `<ellipse cx='500' cy='824' rx='190' ry='20' fill='#000000' opacity='0.16'/>`
  s += figure(500, 820, 470, '#E8B08A', '#3A2A20', '#C2553A', '#3F5A4A', 'warrior')
  // 猫在垫边 + 水杯 + 瑜伽砖
  s += catCurl(812, 806, 46, '#8A7A68', '#6E5F4E')
  s += `<rect x='150' y='756' width='86' height='52' rx='10' fill='#5F8C7B'/><rect x='150' y='756' width='86' height='15' rx='7' fill='#7CAB98'/>`
  s += `<path d='M884 742 h40 l-5 66 h-30 Z' fill='#7FB8DC'/><rect x='880' y='730' width='48' height='15' rx='7' fill='#31506E'/>`
  s += plant(990, 742, 240, '#4D7A52', '#7CAB6E', '#B56B4C', 741)
  s += speck(W, H, 110, '#B08A5E', 0.12, 743, 1.8)
  return uri(W, H, s)
}
/** 卷起的瑜伽垫 + 砖 + 绑带 */
export function yogaMatArt(): string {
  const W = 560, H = 486; let s = `<rect width='${W}' height='${H}' rx='30' fill='#F1E8D2'/>`
  s += tex(W, H, 210, '#D9C7A8', 745, 0.4)
  s += `<ellipse cx='280' cy='428' rx='216' ry='26' fill='#000000' opacity='0.16'/>`
  s += `<path d='M150 428 L176 128 Q180 92 224 90 L330 90 Q374 92 378 128 L404 428 Z' fill='#7C9885'/>`
  s += `<path d='M150 428 L176 128 Q180 92 224 90 L262 90 L244 428 Z' fill='#94B29C'/>`
  s += `<ellipse cx='277' cy='94' rx='100' ry='27' fill='#A9C4B0'/>`
  s += `<ellipse cx='277' cy='94' rx='72' ry='18' fill='none' stroke='#5F7F68' stroke-width='7'/>`
  s += `<ellipse cx='277' cy='94' rx='42' ry='10' fill='none' stroke='#5F7F68' stroke-width='6'/>`
  s += `<ellipse cx='277' cy='94' rx='16' ry='4.5' fill='#41584A'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M${196 + i * 26} 140 q-8 140 -14 280' stroke='#5F7F68' stroke-width='3.6' fill='none' opacity='0.55'/>`
  s += `<rect x='158' y='238' width='238' height='34' rx='15' fill='#C2553A' transform='rotate(-3 277 255)'/>`
  s += `<rect x='352' y='228' width='46' height='52' rx='10' fill='none' stroke='#8A3A26' stroke-width='9' transform='rotate(-3 375 254)'/>`
  s += `<rect x='404' y='356' width='118' height='72' rx='13' fill='#5F8C7B'/><rect x='404' y='356' width='118' height='21' rx='10' fill='#7CAB98'/>`
  s += `<path d='M404 404 h118' stroke='#41584A' stroke-width='4' opacity='0.6'/>`
  s += plant(92, 428, 190, '#4D7A52', '#7CAB6E', '#B56B4C', 747)
  return uri(W, H, s)
}
/** 球场夜景（透明底叠红蓝对切）：看台人群/篮筐/球场线 */
export function courtArt(): string {
  const W = 1080, H = 1350; let s = ''
  s += tex(W, H, 220, '#FFFFFF', 749, 0.07)
  // 看台人群剪影带（顶部，标题之下隐约）
  const rnd = seeded(751)
  for (let row = 0; row < 4; row++) {
    const y = 24 + row * 44
    for (let x = 18; x < W - 10; x += 44) {
      const jx = x + (rnd() - 0.5) * 14
      s += `<circle cx='${r1(jx)}' cy='${r1(y + rnd() * 8)}' r='13' fill='#0B1120' opacity='${r1(0.32 + rnd() * 0.3)}'/>`
      s += `<path d='M${r1(jx - 17)} ${r1(y + 34)} q17 -20 34 0 v10 h-34 Z' fill='#0B1120' opacity='${r1(0.32 + rnd() * 0.3)}'/>`
    }
  }
  // 篮筐（中上，VS 圆后方偏上）
  s += `<rect x='452' y='196' width='176' height='118' rx='10' fill='#F8FAFC' opacity='0.92'/>`
  s += `<rect x='500' y='238' width='80' height='58' fill='none' stroke='#DC2626' stroke-width='7'/>`
  s += `<ellipse cx='540' cy='322' rx='44' ry='12' fill='none' stroke='#EA580C' stroke-width='9'/>`
  for (let i = 0; i < 6; i++) {
    const x = 502 + i * 15
    s += `<path d='M${x} 328 L${x + (i < 3 ? 10 : -10)} 388 M${x} 388 L${x + (i < 3 ? -6 : 6)} 328' stroke='#F8FAFC' stroke-width='3.4' opacity='0.9'/>`
  }
  s += `<path d='M540 196 V120 M540 120 H660' stroke='#0B1120' stroke-width='13' opacity='0.55'/>`
  // 球场地板线（下半，透视）
  s += `<path d='M0 1350 L360 760 H720 L1080 1350 Z' fill='#B57F3E' opacity='0.34'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M${r1(360 - i * 60)} 1350 L${r1(400 + i * 46)} 760' stroke='#7A4A26' stroke-width='4' opacity='0.4'/>`
  s += `<ellipse cx='540' cy='1010' rx='300' ry='96' fill='none' stroke='#F8FAFC' stroke-width='7' opacity='0.55'/>`
  s += `<path d='M90 1350 Q540 1080 990 1350' stroke='#F8FAFC' stroke-width='7' fill='none' opacity='0.5'/>`
  s += `<path d='M360 760 H720 M300 880 H780 M210 1040 H870' stroke='#F8FAFC' stroke-width='5' opacity='0.4'/>`
  return uri(W, H, s)
}
/** 篮球特写（纹路/高光/影） */
export function ballArt(): string {
  const W = 320, H = 320; let s = ''
  s += tex(W, H, 180, '#FFFFFF', 753, 0.1)
  s += `<ellipse cx='160' cy='292' rx='118' ry='17' fill='#000000' opacity='0.35'/>`
  s += `<circle cx='160' cy='156' r='132' fill='#EA580C'/>`
  s += `<circle cx='160' cy='156' r='132' fill='none' stroke='#7C2D12' stroke-width='6'/>`
  const rnd = seeded(755)
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 122
    s += `<circle cx='${r1(160 + Math.cos(a) * rr)}' cy='${r1(156 + Math.sin(a) * rr)}' r='2.6' fill='#9A3412' opacity='0.55'/>`
  }
  s += `<g stroke='#431407' stroke-width='8' fill='none'><path d='M28 156 H292 M160 24 V288'/><path d='M62 58 C118 118 118 194 62 254 M258 58 C202 118 202 194 258 254'/></g>`
  s += `<ellipse cx='104' cy='86' rx='52' ry='30' fill='#FFFFFF' opacity='0.34' transform='rotate(-32 104 86)'/>`
  return uri(W, H, s)
}

/* ================= sale ================= */
/** 金桂香氛礼盒：香水瓶/桂花枝/丝带盒（透明底叠深绿金框） */
export function perfumeArt(): string {
  const W = 560, H = 600; let s = ''
  s += tex(W, H, 200, '#E8C98A', 757, 0.12)
  s += `<ellipse cx='280' cy='548' rx='216' ry='30' fill='#000000' opacity='0.42'/>`
  // 礼盒（后）
  s += `<rect x='118' y='330' width='324' height='208' rx='16' fill='#1E3A2E'/>`
  s += `<rect x='104' y='300' width='352' height='52' rx='14' fill='#2A4A3A'/>`
  s += `<rect x='262' y='300' width='36' height='238' fill='#C9A227'/>`
  s += `<path d='M280 300 q-72 -58 -104 -22 q-26 30 30 44 q48 12 74 -22 M280 300 q72 -58 104 -22 q26 30 -30 44 q-48 12 -74 -22' fill='#E8C98A'/>`
  s += `<circle cx='280' cy='302' r='17' fill='#C9A227'/>`
  for (let i = 0; i < 8; i++) s += `<path d='M${140 + i * 40} 380 v130' stroke='#C9A227' stroke-width='2.6' opacity='0.35'/>`
  // 香水瓶（前左）
  s += `<rect x='168' y='196' width='150' height='196' rx='26' fill='#E8C98A' opacity='0.92'/>`
  s += `<rect x='186' y='214' width='114' height='160' rx='18' fill='#F6D98A'/>`
  s += `<rect x='202' y='230' width='34' height='128' rx='15' fill='#FFF6EA' opacity='0.75'/>`
  const rnd = seeded(759)
  for (let i = 0; i < 26; i++) s += `<circle cx='${r1(196 + rnd() * 96)}' cy='${r1(226 + rnd() * 140)}' r='${r1(2 + rnd() * 4.4)}' fill='#FFFFFF' opacity='0.65'/>`
  s += `<rect x='216' y='158' width='54' height='42' fill='#8A6D2A'/>`
  s += `<rect x='202' y='96' width='82' height='66' rx='12' fill='#C9A227'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${216 + i * 15} 102 v54' stroke='#8A6D2A' stroke-width='4' opacity='0.8'/>`
  s += `<rect x='206' y='272' width='74' height='74' rx='8' fill='#16211B'/>`
  s += `<circle cx='243' cy='300' r='15' fill='none' stroke='#E8C98A' stroke-width='4'/>`
  s += `<path d='M222 330 h42 M230 340 h26' stroke='#E8C98A' stroke-width='4' stroke-linecap='round'/>`
  // 桂花枝（右上斜伸 + 小黄花簇 + 叶）
  s += `<path d='M540 60 Q430 150 356 286' stroke='#5A4030' stroke-width='11' fill='none' stroke-linecap='round'/>`
  s += `<path d='M468 116 Q420 96 384 108 M424 176 Q376 162 344 180' stroke='#5A4030' stroke-width='7' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 14; i++) {
    const t = i / 13, x = 540 - t * 184 + (rnd() - 0.5) * 56, y = 60 + t * 226 + (rnd() - 0.5) * 44
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(24 + rnd() * 20)}' ry='${r1(11 + rnd() * 8)}' fill='${i % 3 ? '#3F6B4A' : '#5F8C5E'}' transform='rotate(${r1(-40 + rnd() * 80)} ${r1(x)} ${r1(y)})' opacity='0.95'/>`
  }
  for (let i = 0; i < 46; i++) {
    const t = rnd(), x = 540 - t * 200 + (rnd() - 0.5) * 92, y = 52 + t * 248 + (rnd() - 0.5) * 72
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2 + rnd()
      s += `<circle cx='${r1(x + Math.cos(a) * 7)}' cy='${r1(y + Math.sin(a) * 7)}' r='6.4' fill='#F2C14E'/>`
    }
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='3.6' fill='#D97706'/>`
  }
  for (let i = 0; i < 18; i++) s += `<circle cx='${r1(90 + rnd() * 390)}' cy='${r1(420 + rnd() * 110)}' r='${r1(3 + rnd() * 3.4)}' fill='#F2C14E' opacity='0.85'/>`
  return uri(W, H, s)
}
/** 大促仓储货架背景：货架/纸箱/价签牌，左侧压暗给标题 */
export function promoShelfArt(): string {
  const W = 1920, H = 1080; let s = `<rect width='${W}' height='${H}' fill='#8C1226'/>`
  s += tex(W, H, 260, '#5E0A1B', 761, 0.3)
  // 右侧货架三层
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 150 + shelf * 300
    s += `<rect x='1060' y='${y + 218}' width='800' height='22' fill='#4E0A1B'/>`
    s += `<rect x='1060' y='${y}' width='20' height='240' fill='#5E0A1B'/><rect x='1840' y='${y}' width='20' height='240' fill='#5E0A1B'/>`
    const rnd = seeded(763 + shelf)
    let x = 1100
    while (x < 1780) {
      const bw = 120 + rnd() * 110, bh = 130 + rnd() * 78
      s += crate(x, y + 218 - bh, bw, bh, ['#C97B54', '#B56B4C', '#D9A05B', '#A85B3E'][Math.floor(rnd() * 4)], '#6E3420')
      x += bw + 18
    }
    // 价签牌挂在架沿
    for (let i = 0; i < 4; i++) {
      const tx = 1160 + i * 190 + rnd() * 40
      s += `<path d='M${r1(tx)} ${y + 240} v26' stroke='#FFD23F' stroke-width='4'/>`
      s += `<rect x='${r1(tx - 42)}' y='${y + 266}' width='84' height='46' rx='8' fill='#FFD23F' transform='rotate(${r1((rnd() - 0.5) * 10)} ${r1(tx)} ${y + 289})'/>`
      s += `<circle cx='${r1(tx - 28)}' cy='${y + 282}' r='6' fill='#8C1226'/>`
      s += `<rect x='${r1(tx - 12)}' y='${y + 278}' width='42' height='9' rx='4' fill='#8C1226' opacity='0.8'/>`
      s += `<rect x='${r1(tx - 12)}' y='${y + 293}' width='28' height='8' rx='4' fill='#8C1226' opacity='0.55'/>`
    }
  }
  // 左侧地面纸箱摞（低，衬标题区下沿）
  s += crate(90, 900, 240, 150, '#B56B4C', '#6E3420')
  s += crate(350, 936, 190, 114, '#C97B54', '#6E3420')
  s += crate(150, 786, 180, 114, '#D9A05B', '#6E3420')
  s += `<rect width='1080' height='${H}' fill='#7A0A20' opacity='0.62'/>`
  s += `<path d='M1080 0 L900 1080 L1080 1080 Z' fill='#7A0A20' opacity='0.35'/>`
  return uri(W, H, s)
}
/** 直播间背景：货架商品/补光灯/桌面，暗暖底衬文字 */
export function liveStudioArt(): string {
  const W = 1080, H = 1350; let s = `<rect width='${W}' height='${H}' fill='#1B1220'/>`
  s += tex(W, H, 280, '#33243E', 767, 0.35)
  // 后墙货架（上部，标题后方压暗）
  for (let shelf = 0; shelf < 2; shelf++) {
    const y = 120 + shelf * 240
    s += `<rect x='560' y='${y + 168}' width='470' height='16' fill='#3A2A44'/>`
    const rnd = seeded(769 + shelf)
    let x = 584
    while (x < 960) {
      const bw = 52 + rnd() * 44, bh = 84 + rnd() * 72
      const tone = ['#8A5A7A', '#5E7A8A', '#A87F4E', '#6E8A5E', '#9A5A4A'][Math.floor(rnd() * 5)]
      s += `<rect x='${r1(x)}' y='${r1(y + 168 - bh)}' width='${r1(bw)}' height='${r1(bh)}' rx='9' fill='${tone}' opacity='0.9'/>`
      s += `<rect x='${r1(x + bw * 0.2)}' y='${r1(y + 168 - bh - 18)}' width='${r1(bw * 0.6)}' height='20' rx='6' fill='${tone}'/>`
      s += `<rect x='${r1(x + 8)}' y='${r1(y + 196 - bh)}' width='${r1(bw - 16)}' height='${r1(bh * 0.34)}' fill='#F3EEE3' opacity='0.85'/>`
      x += bw + 16
    }
  }
  // 桌面（底部）+ 商品陈列 + 价签
  s += `<rect y='1130' width='${W}' height='220' fill='#241830'/>`
  s += `<rect y='1114' width='${W}' height='20' fill='#3A2A44'/>`
  const rnd = seeded(771)
  for (let i = 0; i < 7; i++) {
    const x = 70 + i * 142, bh = 92 + rnd() * 66, bw = 78 + rnd() * 30
    const tone = ['#C2557E', '#4CC9F0', '#FFC24B', '#A3E635', '#E76F51', '#8A7AC2', '#5FA8A0'][i]
    s += `<rect x='${r1(x)}' y='${r1(1114 - bh)}' width='${r1(bw)}' height='${r1(bh)}' rx='12' fill='${tone}'/>`
    s += `<rect x='${r1(x + bw * 0.22)}' y='${r1(1114 - bh - 24)}' width='${r1(bw * 0.56)}' height='26' rx='8' fill='${tone}'/>`
    s += `<rect x='${r1(x + 11)}' y='${r1(1114 - bh + 26)}' width='${r1(bw - 22)}' height='${r1(bh * 0.36)}' fill='#FFF6EA' opacity='0.92'/>`
    s += `<rect x='${r1(x + 19)}' y='${r1(1114 - bh + 38)}' width='${r1(bw - 38)}' height='9' rx='4' fill='#3A2A44' opacity='0.75'/>`
    s += `<rect x='${r1(x + 19)}' y='${r1(1114 - bh + 55)}' width='${r1(bw - 52)}' height='8' rx='4' fill='#3A2A44' opacity='0.45'/>`
    s += `<ellipse cx='${r1(x + bw / 2)}' cy='1122' rx='${r1(bw * 0.62)}' ry='9' fill='#000000' opacity='0.35'/>`
  }
  s += `<rect width='${W}' height='1080' fill='#17101F' opacity='0.52'/>`
  return uri(W, H, s)
}
/** 主播头像插画：挥手 + 耳机麦 + 商品小架背景 */
export function hostArt(): string {
  const W = 616, H = 616; let s = `<rect width='${W}' height='${H}' fill='#3A2438'/>`
  s += tex(W, H, 220, '#553650', 773, 0.4)
  for (let shelf = 0; shelf < 2; shelf++) {
    const y = 96 + shelf * 150
    s += `<rect x='36' y='${y + 92}' width='544' height='13' fill='#553650'/>`
    const rnd = seeded(775 + shelf)
    let x = 56
    while (x < 520) {
      const bw = 40 + rnd() * 34, bh = 58 + rnd() * 32
      const tone = ['#C2557E', '#FFC24B', '#4CC9F0', '#A3E635', '#E76F51'][Math.floor(rnd() * 5)]
      s += `<rect x='${r1(x)}' y='${r1(y + 92 - bh)}' width='${r1(bw)}' height='${r1(bh)}' rx='8' fill='${tone}' opacity='0.92'/>`
      s += `<rect x='${r1(x + 7)}' y='${r1(y + 108 - bh)}' width='${r1(bw - 14)}' height='${r1(bh * 0.32)}' fill='#FFF6EA' opacity='0.9'/>`
      x += bw + 15
    }
  }
  s += `<ellipse cx='308' cy='592' rx='220' ry='24' fill='#000000' opacity='0.4'/>`
  s += figure(288, 636, 520, '#E8B08A', '#2A1E18', '#FF3D68', '#2A2438', 'wave')
  // 耳机 + 麦克风
  const hy = 636 - 520 * 0.92
  s += `<path d='M${288 - 52} ${r1(hy + 26)} a56 56 0 0 1 104 0' stroke='#17101F' stroke-width='15' fill='none'/>`
  s += `<rect x='${288 - 68}' y='${r1(hy + 14)}' width='30' height='52' rx='13' fill='#17101F'/><rect x='${288 + 38}' y='${r1(hy + 14)}' width='30' height='52' rx='13' fill='#17101F'/>`
  s += `<path d='M${288 + 54} ${r1(hy + 62)} Q${288 + 44} ${r1(hy + 104)} ${288 + 12} ${r1(hy + 108)}' stroke='#17101F' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='${288 + 6}' cy='${r1(hy + 108)}' r='13' fill='#17101F'/>`
  // 手持商品盒
  s += `<rect x='128' y='430' width='104' height='128' rx='13' fill='#FFC24B' transform='rotate(-7 180 494)'/>`
  s += `<rect x='146' y='466' width='68' height='52' fill='#FFF6EA' transform='rotate(-7 180 494)'/>`
  s += `<path d='M180 430 v128' stroke='#D97706' stroke-width='9' transform='rotate(-7 180 494)'/>`
  return uri(W, H, s)
}
/** 战报仓储夜景背景：传送带/纸箱山/吊灯，压暗衬金字 */
export function gmvWarehouseArt(): string {
  const W = 1080, H = 1440; let s = `<rect width='${W}' height='${H}' fill='#14120E'/>`
  s += tex(W, H, 280, '#2E2A20', 777, 0.35)
  // 吊灯三盏 + 光锥
  for (const lx of [210, 540, 870]) {
    s += `<path d='M${lx} 0 V120' stroke='#4A4436' stroke-width='7'/>`
    s += `<path d='M${lx - 62} 186 a62 62 0 0 1 124 0 Z' fill='#3A362A'/>`
    s += `<circle cx='${lx}' cy='196' r='21' fill='#FFE9A8'/>`
    s += `<path d='M${lx} 196 L${lx + 190} 760 L${lx - 190} 760 Z' fill='#F6CE54' opacity='0.07'/>`
  }
  // 后排货架剪影
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 330 + shelf * 250
    s += `<rect x='40' y='${y + 196}' width='1000' height='18' fill='#2E2A20'/>`
    const rnd = seeded(779 + shelf)
    let x = 64
    while (x < 940) {
      const bw = 110 + rnd() * 100, bh = 110 + rnd() * 80
      s += crate(x, y + 196 - bh, bw, bh, ['#5E4A32', '#4E3E2A', '#6B5638'][Math.floor(rnd() * 3)], '#2E2416')
      x += bw + 20
    }
  }
  // 传送带（底部）+ 箱子 + 滚筒
  s += `<rect y='1230' width='${W}' height='210' fill='#1C1A14'/>`
  s += `<rect y='1214' width='${W}' height='24' fill='#3A362A'/>`
  for (let x = 44; x < W; x += 76) s += `<circle cx='${x}' cy='1258' r='17' fill='#2E2A20' stroke='#4A4436' stroke-width='5'/>`
  s += crate(90, 1050, 230, 164, '#8A6A44', '#4E3A22')
  s += crate(390, 1086, 190, 128, '#7A5E3A', '#4E3A22')
  s += crate(700, 1036, 250, 178, '#8A6A44', '#4E3A22')
  s += crate(190, 916, 170, 134, '#6B5638', '#3A2C18')
  s += `<rect width='${W}' height='${H}' fill='#10100E' opacity='0.58'/>`
  return uri(W, H, s)
}
/** 战报走势图：网格/面积/里程碑点/轴刻度 */
export function gmvCurveArt(): string {
  const W = 936, H = 300; let s = `<rect width='${W}' height='${H}' rx='20' fill='#1C1A14'/>`
  s += tex(W, H, 270, '#332E22', 781, 0.4)
  const x0 = 56, x1 = 880, yTop = 42, yBot = 246
  for (let i = 0; i <= 3; i++) {
    const y = yTop + ((yBot - yTop) * i) / 3
    s += `<path d='M${x0} ${r1(y)} H${x1}' stroke='#3A362A' stroke-width='2' ${i ? "stroke-dasharray='6 8'" : ''}/>`
  }
  for (let i = 0; i <= 6; i++) {
    const x = x0 + ((x1 - x0) * i) / 6
    s += `<path d='M${r1(x)} ${yBot} v12' stroke='#8B857A' stroke-width='3'/>`
    s += `<circle cx='${r1(x)}' cy='${yBot + 30}' r='4' fill='#8B857A'/>`
  }
  const vals = [0.94, 0.88, 0.9, 0.8, 0.74, 0.76, 0.64, 0.58, 0.6, 0.48, 0.4, 0.42, 0.3, 0.2, 0.1]
  const pts = vals.map((v, i) => [x0 + ((x1 - x0) * i) / (vals.length - 1), yTop + v * (yBot - yTop)] as const)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}`).join(' ')
  s += `<path d='${line} L${x1} ${yBot} L${x0} ${yBot} Z' fill='#E6B325' opacity='0.18'/>`
  s += `<path d='${line}' fill='none' stroke='#E6B325' stroke-width='7' stroke-linejoin='round' stroke-linecap='round'/>`
  pts.forEach((p, i) => {
    if (i % 3 && i !== pts.length - 1) return
    s += `<circle cx='${r1(p[0])}' cy='${r1(p[1])}' r='10' fill='#1C1A14' stroke='#3DDC97' stroke-width='5'/>`
  })
  const last = pts[pts.length - 1]
  s += `<circle cx='${r1(last[0])}' cy='${r1(last[1])}' r='15' fill='#3DDC97'/>`
  s += `<path d='M${r1(last[0] - 26)} ${r1(last[1] - 8)} l-34 -30 M${r1(last[0] - 4)} ${r1(last[1] - 26)} l-8 -42' stroke='#3DDC97' stroke-width='5' stroke-linecap='round'/>`
  return uri(W, H, s)
}

/* ================= food ================= */
/** 深夜拉面特写：碗/蒸汽/小菜碟/清酒杯/桌面 */
export function ramenArt(): string {
  const W = 800, H = 650; let s = ''
  s += tex(W, H, 200, '#E8B04B', 783, 0.1)
  s += `<ellipse cx='400' cy='556' rx='330' ry='44' fill='#000000' opacity='0.4'/>`
  s += `<rect x='70' y='520' width='660' height='26' rx='12' fill='#3A2A1E'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${110 + i * 110} 533 h64' stroke='#241A12' stroke-width='5' stroke-linecap='round'/>`
  s += steam(400, 238, 190, '#F3EEE3', 0.6, 785)
  s += ramenBowl(400, 330, 238, '#B23A2E', 787)
  // 小菜碟 + 清酒杯（前景两侧）
  s += `<ellipse cx='128' cy='512' rx='86' ry='26' fill='#F3EEE3'/><ellipse cx='128' cy='504' rx='70' ry='20' fill='#E4D8C2'/>`
  const rnd = seeded(789)
  for (let i = 0; i < 16; i++) s += `<circle cx='${r1(84 + rnd() * 88)}' cy='${r1(494 + rnd() * 18)}' r='${r1(6 + rnd() * 6)}' fill='${i % 3 ? '#5F9E4D' : '#D94F5C'}'/>`
  s += `<path d='M632 470 h84 l-10 62 h-64 Z' fill='#31506E'/><ellipse cx='674' cy='470' rx='42' ry='11' fill='#EAF2F8'/>`
  s += `<path d='M644 492 h60 M648 512 h52' stroke='#EAF2F8' stroke-width='4' opacity='0.7'/>`
  s += `<path d='M700 420 q34 -44 20 -92 l26 -6 q22 58 -8 104 Z' fill='#274435'/>`
  s += `<rect x='716' y='356' width='34' height='30' rx='7' fill='#1E3328'/>`
  s += `<rect x='688' y='452' width='52' height='58' fill='#F3EEE3' opacity='0.92'/>`
  s += `<circle cx='714' cy='476' r='13' fill='none' stroke='#B23A2E' stroke-width='4'/>`
  return uri(W, H, s)
}
/** 暖帘 + 提灯：布帘褶/圆纹/灯骨穗子（字由模板文本叠） */
export function norenArt(): string {
  const W = 1400, H = 700; let s = ''
  s += tex(W, H, 240, '#E8B04B', 791, 0.1)
  s += `<rect x='60' y='66' width='1280' height='26' rx='13' fill='#5A4030'/>`
  for (let x = 120; x < 1320; x += 120) s += `<circle cx='${x}' cy='79' r='9' fill='#8A6D4A'/>`
  const panels = ['#B23A2E', '#A93428', '#B23A2E', '#A93428', '#B23A2E']
  panels.forEach((tone, i) => {
    const x = 110 + i * 238
    s += `<path d='M${x} 92 L${x + 218} 92 L${x + 206} 520 Q${x + 109} 548 ${x + 12} 520 Z' fill='${tone}'/>`
    for (let j = 0; j < 4; j++) s += `<path d='M${x + 38 + j * 48} 104 q-8 210 -14 404' stroke='#7E241C' stroke-width='7' fill='none' opacity='0.65'/>`
    s += `<circle cx='${x + 109}' cy='268' r='72' fill='none' stroke='#F3EEE3' stroke-width='9' opacity='0.92'/>`
    s += `<circle cx='${x + 109}' cy='268' r='50' fill='none' stroke='#F3EEE3' stroke-width='4' opacity='0.6'/>`
    s += `<path d='M${x + 14} 492 Q${x + 109} 520 ${x + 204} 492' stroke='#F3EEE3' stroke-width='5' fill='none' opacity='0.55'/>`
  })
  // 两侧提灯（灯骨/穗）
  for (const lx of [96, 1304]) {
    s += `<path d='M${lx} 92 v44' stroke='#8A6D4A' stroke-width='7'/>`
    s += `<rect x='${lx - 34}' y='136' width='68' height='24' rx='8' fill='#3A2A1E'/>`
    s += `<ellipse cx='${lx}' cy='282' rx='86' ry='122' fill='#E8B04B'/>`
    s += `<ellipse cx='${lx}' cy='282' rx='86' ry='122' fill='#F6CE54' opacity='0.45'/>`
    for (let i = -3; i <= 3; i++) s += `<path d='M${lx + i * 24} 168 Q${lx + i * 34} 282 ${lx + i * 24} 396' stroke='#B57F3E' stroke-width='5' fill='none' opacity='0.8'/>`
    for (let i = 0; i < 5; i++) s += `<path d='M${lx - 78 + i * 8} ${206 + i * 40} Q${lx} ${222 + i * 40} ${lx + 78 - i * 8} ${206 + i * 40}' stroke='#B57F3E' stroke-width='4' fill='none' opacity='0.6'/>`
    s += `<rect x='${lx - 34}' y='404' width='68' height='24' rx='8' fill='#3A2A1E'/>`
    for (let i = -3; i <= 3; i++) s += `<path d='M${lx + i * 11} 428 q${i * 4} 52 ${i * 7} 96' stroke='#C8402A' stroke-width='6' fill='none' stroke-linecap='round'/>`
    s += `<circle cx='${lx}' cy='282' r='128' fill='#F6CE54' opacity='0.14'/>`
  }
  return uri(W, H, s)
}
/** 外卖餐食（透明底）：面碗/蒸笼饺子/酸梅汤杯/餐具 */
export function deliveryFoodArt(): string {
  const W = 760, H = 760; let s = ''
  s += tex(W, H, 190, '#FFFFFF', 793, 0.1)
  s += `<ellipse cx='380' cy='676' rx='310' ry='42' fill='#000000' opacity='0.3'/>`
  s += steam(330, 300, 170, '#FFF7ED', 0.65, 795)
  s += ramenBowl(330, 396, 216, '#7F1D1D', 797)
  // 蒸笼饺子（右下）
  s += `<ellipse cx='586' cy='620' rx='140' ry='34' fill='#8A5A34'/>`
  s += `<path d='M452 560 h268 l-16 66 q-118 30 -236 0 Z' fill='#C9A06A'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M${476 + i * 36} 566 l-6 56' stroke='#A87F4E' stroke-width='6'/>`
  s += `<ellipse cx='586' cy='560' rx='134' ry='36' fill='#E4C28A'/>`
  const rnd = seeded(799)
  for (let i = 0; i < 8; i++) {
    const x = 500 + (i % 4) * 56 + rnd() * 12, y = 538 + Math.floor(i / 4) * 34
    s += `<path d='M${r1(x - 26)} ${r1(y + 12)} Q${r1(x)} ${r1(y - 24)} ${r1(x + 26)} ${r1(y + 12)} Q${r1(x)} ${r1(y + 24)} ${r1(x - 26)} ${r1(y + 12)} Z' fill='#FFF3E0'/>`
    for (let j = -2; j <= 2; j++) s += `<path d='M${r1(x + j * 10)} ${r1(y - 12 + Math.abs(j) * 4)} q3 10 0 18' stroke='#D9B98A' stroke-width='3.4' fill='none'/>`
  }
  // 酸梅汤杯（左下）+ 吸管
  s += `<path d='M96 486 h128 l-14 178 h-100 Z' fill='#5E2430'/>`
  s += `<path d='M96 486 h128 l-4 52 h-120 Z' fill='#7A3242'/>`
  s += `<rect x='88' y='468' width='144' height='24' rx='11' fill='#FFF7ED'/>`
  s += `<path d='M196 468 L248 348' stroke='#FDE047' stroke-width='17' stroke-linecap='round'/>`
  s += `<circle cx='160' cy='580' r='34' fill='#FFF7ED' opacity='0.92'/><circle cx='160' cy='580' r='21' fill='none' stroke='#B23A2E' stroke-width='5'/>`
  for (let i = 0; i < 12; i++) s += `<circle cx='${r1(112 + rnd() * 96)}' cy='${r1(510 + rnd() * 130)}' r='${r1(3 + rnd() * 4)}' fill='#F3C6CE' opacity='0.7'/>`
  // 外卖袋提手（后）
  s += `<path d='M470 300 q60 -84 128 -30 q44 36 18 96' stroke='#FFF7ED' stroke-width='15' fill='none' stroke-linecap='round' opacity='0.9'/>`
  return uri(W, H, s)
}
/** 茶具：盖碗/茶壶/茶杯/茶叶罐/茶则 */
export function teaSetArt(): string {
  const W = 560, H = 500; let s = `<rect width='${W}' height='${H}' rx='28' fill='#EFE6D2'/>`
  s += tex(W, H, 210, '#D9C7A8', 801, 0.4)
  s += `<ellipse cx='280' cy='432' rx='232' ry='28' fill='#000000' opacity='0.16'/>`
  s += `<rect x='56' y='392' width='448' height='30' rx='14' fill='#8A5A34'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${92 + i * 92} 407 h58' stroke='#6E4230' stroke-width='5' stroke-linecap='round'/>`
  // 茶壶
  s += steam(252, 176, 104, '#8A9A7A', 0.55, 803)
  s += `<path d='M150 392 Q132 268 252 258 Q372 268 354 392 Z' fill='#3F6212'/>`
  s += `<path d='M150 392 Q132 268 252 258 L252 392 Z' fill='#4D7A1E'/>`
  s += `<ellipse cx='252' cy='262' rx='72' ry='19' fill='#2F4A0E'/>`
  s += `<circle cx='252' cy='240' r='19' fill='#8A5A34'/>`
  s += `<path d='M350 300 Q430 282 448 224 L478 238 Q452 330 362 344 Z' fill='#3F6212'/>`
  s += `<path d='M154 302 Q84 322 92 392' stroke='#2F4A0E' stroke-width='21' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${182 + i * 28} 300 q-6 44 -10 84' stroke='#2F4A0E' stroke-width='4' fill='none' opacity='0.6'/>`
  s += `<circle cx='252' cy='336' r='34' fill='none' stroke='#E8C98A' stroke-width='5'/>`
  s += `<path d='M232 336 q20 -18 40 0 q-20 16 -40 0' stroke='#E8C98A' stroke-width='4.4' fill='none'/>`
  // 茶杯两只 + 茶汤
  for (const [cx, tone] of [[108, '#F3EEE3'], [428, '#EAF3F5']] as const) {
    s += `<path d='M${cx - 52} 330 h104 l-12 62 h-80 Z' fill='${tone}' stroke='#CBB894' stroke-width='4'/>`
    s += `<ellipse cx='${cx}' cy='330' rx='52' ry='13' fill='#C97E3D'/>`
    s += `<ellipse cx='${cx - 14}' cy='327' rx='20' ry='5' fill='#E8B04B' opacity='0.8'/>`
    s += `<path d='M${cx - 40} 362 h80' stroke='#3F6212' stroke-width='5' opacity='0.7'/>`
    s += steam(cx, 318, 56, '#8A9A7A', 0.5, cx)
  }
  // 茶叶罐 + 散叶
  s += `<rect x='452' y='196' width='76' height='118' rx='13' fill='#31506E'/>`
  s += `<rect x='444' y='178' width='92' height='26' rx='11' fill='#22384E'/>`
  s += `<rect x='466' y='232' width='48' height='52' fill='#F3EEE3'/>`
  s += `<path d='M490 244 q14 14 0 28 q-14 -14 0 -28' fill='#3F6212'/>`
  const rnd = seeded(805)
  for (let i = 0; i < 22; i++) {
    const x = 70 + rnd() * 420, y = 402 + rnd() * 22
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(9 + rnd() * 8)}' ry='${r1(4 + rnd() * 3)}' fill='${i % 3 ? '#5F8C3E' : '#7CAB5E'}' transform='rotate(${r1(rnd() * 160 - 80)} ${r1(x)} ${r1(y)})'/>`
  }
  return uri(W, H, s)
}
/** 对勾徽章（替符号字形） */
export function tickArt(): string {
  const W = 160, H = 160; let s = ''
  s += tex(W, H, 330, '#3F6212', 807, 0.14)
  s += `<circle cx='80' cy='80' r='62' fill='#3F6212'/>`
  s += `<circle cx='80' cy='80' r='62' fill='none' stroke='#2F4A0E' stroke-width='6'/>`
  s += `<circle cx='80' cy='80' r='48' fill='none' stroke='#E8C98A' stroke-width='3.4' stroke-dasharray='4 8'/>`
  s += `<path d='M48 84 L72 108 L116 54' stroke='#F7F3E8' stroke-width='17' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  return uri(W, H, s)
}
/** 俯拍炖菜（透明底叠盘）：肉块/胡萝卜/土豆/香草/芝麻/酱汁光泽 + 餐具 */
export function stewArt(): string {
  const W = 1080, H = 900; let s = ''
  s += tex(W, H, 200, '#B56B4C', 809, 0.1)
  const cx = 440, cy = 450, R = 330
  s += `<circle cx='${cx}' cy='${cy}' r='${R}' fill='#A85B3A'/>`
  s += `<circle cx='${cx}' cy='${cy}' r='${R - 26}' fill='#C97B54'/>`
  const rnd = seeded(811)
  for (let i = 0; i < 60; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 60)
    s += `<ellipse cx='${r1(cx + Math.cos(a) * rr)}' cy='${r1(cy + Math.sin(a) * rr)}' rx='${r1(18 + rnd() * 42)}' ry='${r1(10 + rnd() * 22)}' fill='${i % 3 ? '#B86444' : '#8A4A2E'}' opacity='0.55' transform='rotate(${r1(rnd() * 180)} ${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)})'/>`
  }
  // 肉块（带脂肪纹）
  for (let i = 0; i < 13; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 110)
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, w = 74 + rnd() * 54
    s += `<g transform='rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(y)})'><rect x='${r1(x - w / 2)}' y='${r1(y - w * 0.36)}' width='${r1(w)}' height='${r1(w * 0.72)}' rx='${r1(w * 0.24)}' fill='#7A3E28'/><rect x='${r1(x - w / 2 + 9)}' y='${r1(y - w * 0.36 + 8)}' width='${r1(w - 18)}' height='${r1(w * 0.72 - 16)}' rx='${r1(w * 0.18)}' fill='#96604A'/><path d='M${r1(x - w * 0.3)} ${r1(y)} q${r1(w * 0.3)} ${r1(-w * 0.18)} ${r1(w * 0.6)} 0' stroke='#E8C39A' stroke-width='6' fill='none' opacity='0.85'/></g>`
  }
  // 胡萝卜块 + 土豆块
  for (let i = 0; i < 15; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 92)
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr
    if (i % 2) {
      s += `<g transform='rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(y)})'><rect x='${r1(x - 30)}' y='${r1(y - 21)}' width='60' height='42' rx='15' fill='#E07A3E'/><path d='M${r1(x - 18)} ${r1(y - 6)} h36 M${r1(x - 14)} ${r1(y + 8)} h28' stroke='#B85A28' stroke-width='5' stroke-linecap='round'/></g>`
    } else {
      s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(34 + rnd() * 14)}' ry='${r1(26 + rnd() * 10)}' fill='#E8C98A' transform='rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(y)})'/>`
      s += `<ellipse cx='${r1(x - 8)}' cy='${r1(y - 6)}' rx='15' ry='9' fill='#F6DFA8'/>`
    }
  }
  // 青豆/香草/芝麻/酱汁高光
  for (let i = 0; i < 42; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 70)
    s += `<circle cx='${r1(cx + Math.cos(a) * rr)}' cy='${r1(cy + Math.sin(a) * rr)}' r='${r1(8 + rnd() * 6)}' fill='${i % 3 ? '#5F9E4D' : '#7CAB5E'}'/>`
  }
  for (let i = 0; i < 36; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 80)
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(13 + rnd() * 12)}' ry='${r1(5 + rnd() * 4)}' fill='#3F6B3A' transform='rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(y)})' opacity='0.92'/>`
  }
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 64)
    s += `<ellipse cx='${r1(cx + Math.cos(a) * rr)}' cy='${r1(cy + Math.sin(a) * rr)}' rx='5.4' ry='3' fill='#FFF3E0' transform='rotate(${r1(rnd() * 180)} ${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)})'/>`
  }
  for (let i = 0; i < 10; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - 130)
    s += `<ellipse cx='${r1(cx + Math.cos(a) * rr)}' cy='${r1(cy + Math.sin(a) * rr)}' rx='${r1(26 + rnd() * 34)}' ry='${r1(8 + rnd() * 9)}' fill='#FFFFFF' opacity='0.2' transform='rotate(${r1(rnd() * 180)} ${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)})'/>`
  }
  // 餐具（右）：叉 + 刀，金属光泽与齿
  s += `<g transform='rotate(6 880 450)'><rect x='862' y='470' width='34' height='330' rx='16' fill='#8A8F96'/><rect x='870' y='470' width='10' height='330' fill='#C9CDD2'/>`
  for (let i = 0; i < 4; i++) s += `<rect x='${838 + i * 24}' y='268' width='13' height='150' rx='6' fill='#A8ADB4'/>`
  s += `<path d='M838 400 h109 v52 q-54 30 -109 0 Z' fill='#A8ADB4'/></g>`
  s += `<g transform='rotate(6 1000 450)'><path d='M982 800 V430 Q982 268 1036 240 Q1052 420 1018 470 L1018 800 Z' fill='#C9CDD2'/><path d='M996 780 V450' stroke='#8A8F96' stroke-width='7'/><rect x='978' y='640' width='44' height='176' rx='20' fill='#5A4030'/></g>`
  // 小碟蘸料（右下）
  s += `<circle cx='896' cy='812' r='72' fill='#F3EEE3'/><circle cx='896' cy='812' r='54' fill='#7A3E28'/>`
  for (let i = 0; i < 14; i++) s += `<circle cx='${r1(864 + rnd() * 64)}' cy='${r1(782 + rnd() * 58)}' r='${r1(3 + rnd() * 3.4)}' fill='${i % 3 ? '#D94F5C' : '#5F9E4D'}'/>`
  return uri(W, H, s)
}

/* ================= finance ================= */
/** 示例印章：双圈/锯齿边/印泥纹（字由模板文本叠） */
export function sealArt(): string {
  const W = 336, H = 336; let s = ''
  s += tex(W, H, 200, '#C8392B', 813, 0.12)
  let d = ''
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2, rr = i % 2 ? 148 : 158
    d += `${i ? 'L' : 'M'}${r1(168 + Math.cos(a) * rr)} ${r1(168 + Math.sin(a) * rr)} `
  }
  s += `<path d='${d}Z' fill='none' stroke='#C8392B' stroke-width='7' opacity='0.92'/>`
  s += `<circle cx='168' cy='168' r='128' fill='none' stroke='#C8392B' stroke-width='5' opacity='0.85'/>`
  s += `<circle cx='168' cy='168' r='104' fill='none' stroke='#C8392B' stroke-width='3' stroke-dasharray='5 9' opacity='0.7'/>`
  const rnd = seeded(815)
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2, rr = 104 + rnd() * 52
    s += `<circle cx='${r1(168 + Math.cos(a) * rr)}' cy='${r1(168 + Math.sin(a) * rr)}' r='${r1(1.6 + rnd() * 3.4)}' fill='#C8392B' opacity='${r1(0.25 + rnd() * 0.55)}'/>`
  }
  for (const [x, y] of [[168, 52], [168, 284], [52, 168], [284, 168]] as const)
    s += `<circle cx='${x}' cy='${y}' r='9' fill='#C8392B'/>`
  return uri(W, H, s)
}
/** 涨跌三角（替符号字形） */
export function triArt(up: boolean): string {
  const W = 200, H = 160; let s = ''
  s += tex(W, H, 330, up ? '#C8392B' : '#2C7A5B', 817, 0.12)
  const tone = up ? '#C8392B' : '#2C7A5B'
  s += up
    ? `<path d='M100 22 L178 138 H22 Z' fill='${tone}'/><path d='M100 52 L146 122 H54 Z' fill='#FFFFFF' opacity='0.24'/>`
    : `<path d='M100 138 L178 22 H22 Z' fill='${tone}'/><path d='M100 108 L146 38 H54 Z' fill='#FFFFFF' opacity='0.24'/>`
  return uri(W, H, s)
}
/** 存钱罐 + 金币 + 小苗（四笔钱/存钱挑战共用不同构图靠裁切尺寸） */
export function coinJarArt(): string {
  const W = 480, H = 430; let s = `<rect width='${W}' height='${H}' rx='30' fill='#EFE6D2'/>`
  s += tex(W, H, 210, '#D9C7A8', 819, 0.4)
  s += `<ellipse cx='240' cy='386' rx='188' ry='24' fill='#000000' opacity='0.16'/>`
  // 小苗从罐口长出
  s += `<path d='M240 150 Q236 92 206 58 M240 150 Q248 84 292 52 M240 150 Q240 96 240 44' stroke='#3F6B3A' stroke-width='8' fill='none' stroke-linecap='round'/>`
  for (const [x, y, rot] of [[196, 52, -38], [302, 46, 34], [240, 34, 0], [216, 92, -52], [272, 88, 48]] as const)
    s += `<ellipse cx='${x}' cy='${y}' rx='34' ry='16' fill='#5F9E4D' transform='rotate(${rot} ${x} ${y})'/><path d='M${x - 26} ${y} h52' stroke='#3F6B3A' stroke-width='4' transform='rotate(${rot} ${x} ${y})'/>`
  // 玻璃罐 + 金币层
  s += `<path d='M128 196 Q118 380 240 386 Q362 380 352 196 Z' fill='#DCE9E4' opacity='0.85'/>`
  const rnd = seeded(821)
  for (let row = 0; row < 4; row++) {
    const y = 348 - row * 40
    for (let i = 0; i < 5 - (row === 3 ? 1 : 0); i++) {
      const x = 168 + i * 38 + (row % 2) * 18 + (rnd() - 0.5) * 8
      s += coin(x, y, 21 + rnd() * 5)
    }
  }
  s += `<path d='M128 196 Q118 380 240 386 Q362 380 352 196' fill='none' stroke='#8AA89A' stroke-width='8'/>`
  s += `<path d='M152 226 Q146 320 176 362' stroke='#FFFFFF' stroke-width='15' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += `<rect x='116' y='164' width='248' height='38' rx='17' fill='#B45309'/>`
  s += `<rect x='196' y='176' width='88' height='13' rx='6' fill='#713F12'/>`
  s += coin(392, 118, 34); s += coin(88, 150, 26); s += coin(414, 330, 28); s += coin(66, 344, 23)
  s += `<path d='M392 152 q4 34 -18 52 M88 180 q-2 30 16 46' stroke='#B45309' stroke-width='4.4' fill='none' stroke-dasharray='2 9' stroke-linecap='round'/>`
  return uri(W, H, s)
}
/** 两棵树对比：早种的大树 vs 晚种的小苗 + 年轮 */
export function sproutArt(): string {
  const W = 400, H = 400; let s = `<rect width='${W}' height='${H}' rx='28' fill='#EFE6D2'/>`
  s += tex(W, H, 200, '#D9C7A8', 823, 0.4)
  s += `<circle cx='322' cy='74' r='36' fill='#F2C14E'/><circle cx='322' cy='74' r='52' fill='#F2C14E' opacity='0.3'/>`
  s += `<path d='M0 344 Q110 320 210 340 T400 334 L400 400 L0 400 Z' fill='#A9C48A'/>`
  const rnd = seeded(825)
  for (let i = 0; i < 44; i++) {
    const x = 12 + rnd() * 376, y = 348 + rnd() * 40
    s += `<path d='M${r1(x)} ${r1(y)} q3 -16 9 -24' stroke='#5F8C4A' stroke-width='3.4' fill='none' stroke-linecap='round'/>`
  }
  // 大树
  s += `<path d='M118 348 Q126 252 122 196 L146 196 Q144 262 152 348 Z' fill='#6E4A2E'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M${124 + i * 6} 340 q-2 -70 2 -132' stroke='#4E3420' stroke-width='3.4' fill='none' opacity='0.7'/>`
  s += `<path d='M134 226 Q88 196 62 150 M136 210 Q184 182 208 138 M134 196 Q132 148 112 116' stroke='#6E4A2E' stroke-width='13' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 30; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd())
    const x = 134 + Math.cos(a) * rr * 104, y = 132 + Math.sin(a) * rr * 78
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(24 + rnd() * 26)}' ry='${r1(16 + rnd() * 16)}' fill='${i % 3 ? '#4D7A3E' : '#6B9A52'}' opacity='${r1(0.7 + rnd() * 0.3)}'/>`
  }
  for (let i = 0; i < 12; i++) s += coin(72 + rnd() * 128, 84 + rnd() * 108, 11 + rnd() * 5)
  // 小苗
  s += `<path d='M308 348 Q306 306 308 276' stroke='#3F6B3A' stroke-width='8' fill='none' stroke-linecap='round'/>`
  for (const [x, y, rot] of [[282, 262, -36], [336, 256, 32], [308, 238, 0]] as const)
    s += `<ellipse cx='${x}' cy='${y}' rx='30' ry='14' fill='#7CAB5E' transform='rotate(${rot} ${x} ${y})'/>`
  s += coin(308, 306, 14)
  s += `<ellipse cx='308' cy='352' rx='52' ry='11' fill='#8A6A44'/>`
  return uri(W, H, s)
}
/** 账本桌面：摊开账本/笔/计算器/茶杯 */
export function diaryArt(): string {
  const W = 560, H = 420; let s = `<rect width='${W}' height='${H}' rx='28' fill='#232830'/>`
  s += tex(W, H, 210, '#39424E', 827, 0.4)
  s += `<ellipse cx='280' cy='372' rx='238' ry='24' fill='#000000' opacity='0.42'/>`
  s += `<path d='M84 96 Q182 66 280 96 L280 348 Q182 320 84 348 Z' fill='#F3EEE3'/>`
  s += `<path d='M476 96 Q378 66 280 96 L280 348 Q378 320 476 348 Z' fill='#EFE6D2'/>`
  s += `<path d='M280 96 V348' stroke='#CBB894' stroke-width='6'/>`
  const rnd = seeded(829)
  for (let i = 0; i < 8; i++) {
    const y = 138 + i * 25
    s += `<path d='M112 ${y} Q196 ${y - 12} 254 ${y}' stroke='#B8A88E' stroke-width='3.4' fill='none'/>`
    s += `<path d='M306 ${y} Q364 ${y - 12} 448 ${y}' stroke='#B8A88E' stroke-width='3.4' fill='none'/>`
    s += `<rect x='118' y='${y - 15}' width='${r1(52 + rnd() * 66)}' height='9' rx='4' fill='${i % 3 ? '#5E6B78' : '#C8392B'}' opacity='0.8'/>`
    s += `<rect x='392' y='${y - 15}' width='${r1(34 + rnd() * 34)}' height='9' rx='4' fill='${i % 2 ? '#2C7A5B' : '#C8392B'}' opacity='0.85'/>`
  }
  // 走势小折线贴在右页
  s += `<path d='M318 300 L356 282 L388 292 L420 262 L448 272' stroke='#C8392B' stroke-width='5' fill='none' stroke-linejoin='round' stroke-linecap='round'/>`
  // 笔斜放
  s += `<g transform='rotate(38 150 330)'><rect x='138' y='216' width='24' height='150' rx='11' fill='#B23A2E'/><path d='M138 366 h24 l-12 34 Z' fill='#E8C98A'/><path d='M146 388 h8 l-4 12 Z' fill='#33261E'/><rect x='138' y='216' width='24' height='26' rx='11' fill='#8A2A20'/></g>`
  // 计算器 + 茶杯
  s += `<rect x='430' y='252' width='104' height='132' rx='15' fill='#171C22'/>`
  s += `<rect x='444' y='266' width='76' height='34' rx='7' fill='#A9C48A'/>`
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
    s += `<rect x='${446 + c * 27}' y='${312 + r * 23}' width='20' height='16' rx='5' fill='${r === 2 && c === 2 ? '#E14434' : '#39424E'}'/>`
  s += `<path d='M36 286 h76 l-9 72 h-58 Z' fill='#31506E'/><ellipse cx='74' cy='286' rx='38' ry='10' fill='#C97E3D'/>`
  s += steam(74, 274, 64, '#C9D4DE', 0.55, 831)
  return uri(W, H, s)
}
/** 回本天平：股价砝码 vs 收益金币 + 闹钟 */
export function scaleArt(): string {
  const W = 600, H = 520; let s = ''
  s += tex(W, H, 210, '#C6A15B', 833, 0.12)
  s += `<ellipse cx='300' cy='472' rx='238' ry='26' fill='#000000' opacity='0.36'/>`
  s += `<path d='M300 118 V420' stroke='#C6A15B' stroke-width='17' stroke-linecap='round'/>`
  s += `<path d='M196 452 h208 l-24 -44 h-160 Z' fill='#8A6D2A'/>`
  s += `<circle cx='300' cy='104' r='25' fill='#C6A15B'/><circle cx='300' cy='104' r='12' fill='#8A6D2A'/>`
  s += `<path d='M84 150 Q300 108 516 150' stroke='#C6A15B' stroke-width='14' fill='none' stroke-linecap='round'/>`
  for (const [px, drop] of [[104, 54], [496, 96]] as const) {
    s += `<path d='M${px} ${px < 300 ? 146 : 146} L${px - 74} ${252 + drop} M${px} 146 L${px + 74} ${252 + drop} M${px} 146 V${252 + drop}' stroke='#E8C98A' stroke-width='5'/>`
    s += `<path d='M${px - 92} ${252 + drop} Q${px} ${316 + drop} ${px + 92} ${252 + drop} Q${px} ${282 + drop} ${px - 92} ${252 + drop} Z' fill='#8A6D2A'/>`
    s += `<ellipse cx='${px}' cy='${252 + drop}' rx='92' ry='17' fill='#C6A15B'/>`
  }
  // 左盘：价签砝码摞
  s += `<rect x='42' y='196' width='124' height='92' rx='15' fill='#B23A2E' transform='rotate(-6 104 242)'/>`
  s += `<circle cx='72' cy='220' r='12' fill='#F2EEE6'/><path d='M96 236 h52 M96 258 h38' stroke='#F2EEE6' stroke-width='9' stroke-linecap='round'/>`
  s += `<rect x='62' y='150' width='88' height='56' rx='12' fill='#8A2A20' transform='rotate(5 106 178)'/>`
  // 右盘：金币堆
  const rnd = seeded(835)
  for (let i = 0; i < 11; i++) s += coin(442 + rnd() * 108, 318 + rnd() * 30, 19 + rnd() * 8)
  s += coin(496, 292, 27)
  // 闹钟（前景左下）
  s += `<circle cx='128' cy='424' r='52' fill='#F2EEE6'/><circle cx='128' cy='424' r='52' fill='none' stroke='#B23A2E' stroke-width='10'/>`
  s += `<path d='M128 424 V390 M128 424 L152 438' stroke='#33261E' stroke-width='8' stroke-linecap='round'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<circle cx='${r1(128 + Math.cos(a) * 40)}' cy='${r1(424 + Math.sin(a) * 40)}' r='3.6' fill='#8A7A63'/>`
  }
  s += `<path d='M92 384 q-24 -30 -8 -52 M164 384 q24 -30 8 -52' stroke='#B23A2E' stroke-width='10' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='80' cy='326' r='15' fill='#C6A15B'/><circle cx='176' cy='326' r='15' fill='#C6A15B'/>`
  return uri(W, H, s)
}
/** 待办勾选框（空框 + 铅笔痕） */
export function checkBoxArt(): string {
  const W = 120, H = 120; let s = ''
  s += tex(W, H, 330, '#8A93A3', 837, 0.14)
  s += `<rect x='18' y='18' width='84' height='84' rx='16' fill='none' stroke='#8A93A3' stroke-width='9'/>`
  s += `<path d='M30 30 h60 M30 90 h60' stroke='#8A93A3' stroke-width='3' opacity='0.4'/>`
  return uri(W, H, s)
}

/* ================= event ================= */
/** 讲者插画：人物 + 话筒 + 白板选题墙 */
export function speakerArt(): string {
  const W = 840, H = 840; let s = `<rect width='${W}' height='${H}' fill='#F3E4D2'/>`
  s += tex(W, H, 260, '#DEC7A8', 839, 0.35)
  // 白板：选题卡片墙
  s += `<rect x='66' y='66' width='708' height='470' rx='20' fill='#FFFDF7' stroke='#B08A5E' stroke-width='12'/>`
  const tones = ['#F2542D', '#F2C14E', '#5F9E4D', '#4CC9F0', '#C2557E', '#8A7AC2']
  const rnd = seeded(841)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 104 + c * 168, y = 104 + r * 142
    s += `<g transform='rotate(${r1((rnd() - 0.5) * 7)} ${x + 68} ${y + 54})'><rect x='${x}' y='${y}' width='136' height='108' rx='10' fill='${tones[(r * 4 + c) % 6]}' opacity='0.88'/><rect x='${x + 16}' y='${y + 22}' width='${r1(58 + rnd() * 44)}' height='13' rx='6' fill='#FFFDF7'/><rect x='${x + 16}' y='${y + 48}' width='${r1(40 + rnd() * 52)}' height='10' rx='5' fill='#FFFDF7' opacity='0.75'/><rect x='${x + 16}' y='${y + 70}' width='${r1(30 + rnd() * 40)}' height='10' rx='5' fill='#FFFDF7' opacity='0.55'/><circle cx='${x + 68}' cy='${y + 8}' r='8' fill='#B23A2E'/></g>`
  }
  s += `<path d='M120 500 Q300 452 470 492 T730 478' stroke='#F2542D' stroke-width='7' fill='none' stroke-linecap='round' stroke-dasharray='1 16'/>`
  s += `<rect x='330' y='536' width='180' height='18' rx='9' fill='#B08A5E'/>`
  // 讲者 + 话筒架
  s += `<ellipse cx='420' cy='806' rx='230' ry='24' fill='#000000' opacity='0.16'/>`
  s += figure(392, 856, 560, '#E8B08A', '#2A1E18', '#2A4A6E', '#3A3230', 'stand')
  s += `<path d='M560 812 V520 M560 812 L492 812 M560 812 L628 812' stroke='#3A3230' stroke-width='13' stroke-linecap='round'/>`
  s += `<path d='M560 520 L492 452' stroke='#3A3230' stroke-width='11' stroke-linecap='round'/>`
  s += `<circle cx='478' cy='438' r='34' fill='#241A12'/><circle cx='478' cy='438' r='34' fill='none' stroke='#8A7A63' stroke-width='5'/>`
  for (let i = -2; i <= 2; i++) s += `<path d='M${478 + i * 13} 410 q4 28 0 56' stroke='#8A7A63' stroke-width='3.6' fill='none'/>`
  s += plant(748, 812, 230, '#4D7A52', '#7CAB6E', '#B56B4C', 843)
  s += plant(92, 812, 180, '#5F8C5E', '#87B364', '#8A5A34', 845)
  return uri(W, H, s)
}
/** 办公室浅景背景：窗/工位/绿植/白板，低对比衬招聘文字 */
export function officeArt(): string {
  const W = 1080, H = 1440; let s = `<rect width='${W}' height='${H}' fill='#EFF5FB'/>`
  s += tex(W, H, 260, '#C9DCEC', 847, 0.3)
  // 窗带（顶部）
  for (let i = 0; i < 4; i++) {
    const x = 56 + i * 256
    s += `<rect x='${x}' y='48' width='224' height='300' rx='14' fill='#DCECF8' stroke='#A9C4DC' stroke-width='8'/>`
    s += `<path d='M${x} 286 q56 -64 112 -20 q56 -52 112 -12 v94 H${x} Z' fill='#B9D2E6'/>`
    s += `<circle cx='${x + 168}' cy='118' r='30' fill='#F6D98A'/>`
  }
  // 工位排（中下，文字后方淡化）
  for (let row = 0; row < 3; row++) {
    const y = 560 + row * 270
    s += `<rect x='56' y='${y + 150}' width='968' height='20' rx='9' fill='#C9B294'/>`
    for (let i = 0; i < 3; i++) {
      const x = 110 + i * 330
      s += `<rect x='${x}' y='${y + 34}' width='168' height='108' rx='12' fill='#33506E'/>`
      s += `<rect x='${x + 13}' y='${y + 47}' width='142' height='82' rx='8' fill='#EAF2F8'/>`
      s += `<rect x='${x + 27}' y='${y + 62}' width='${70 + ((row + i) % 3) * 22}' height='12' rx='6' fill='#1D7AE5' opacity='0.75'/>`
      s += `<rect x='${x + 27}' y='${y + 88}' width='96' height='10' rx='5' fill='#8AA8C2'/>`
      s += `<rect x='${x + 27}' y='${y + 108}' width='64' height='10' rx='5' fill='#8AA8C2' opacity='0.7'/>`
      s += `<path d='M${x + 84} ${y + 142} v12 M${x + 52} ${y + 154} h64' stroke='#33506E' stroke-width='10' stroke-linecap='round'/>`
      // 椅子靠背
      s += `<rect x='${x + 196}' y='${y + 66}' width='86' height='104' rx='26' fill='${['#F2751D', '#1D7AE5', '#0FA65D'][(row + i) % 3]}' opacity='0.85'/>`
      s += `<path d='M${x + 239} ${y + 170} v34 M${x + 206} ${y + 208} h66' stroke='#5E7285' stroke-width='9' stroke-linecap='round'/>`
    }
  }
  s += plant(990, 520, 210, '#4D7A52', '#7CAB6E', '#B56B4C', 849)
  s += plant(84, 1410, 240, '#5F8C5E', '#87B364', '#8A5A34', 851)
  s += `<rect width='${W}' height='${H}' fill='#FFFFFF' opacity='0.64'/>`
  return uri(W, H, s)
}
/** 开放日会场：舞台/幕布/座椅排/签到桌 */
export function hallArt(): string {
  const W = 600, H = 480; let s = `<rect width='${W}' height='${H}' fill='#F6EFE2'/>`
  s += tex(W, H, 210, '#DEC7A8', 853, 0.4)
  s += `<rect x='56' y='52' width='488' height='238' rx='16' fill='#2A2118'/>`
  s += `<rect x='76' y='72' width='448' height='198' rx='12' fill='#FFFDF7'/>`
  s += `<rect x='116' y='112' width='220' height='30' rx='14' fill='#C2410C'/>`
  s += `<rect x='116' y='162' width='330' height='17' rx='8' fill='#8C7C66'/>`
  s += `<rect x='116' y='194' width='268' height='17' rx='8' fill='#B8A88E'/>`
  s += `<circle cx='452' cy='196' r='42' fill='none' stroke='#C2410C' stroke-width='11'/>`
  s += `<path d='M452 196 L452 168 M452 196 L474 208' stroke='#C2410C' stroke-width='9' stroke-linecap='round'/>`
  for (const sx of [56, 500]) {
    s += `<path d='M${sx} 52 q${sx < 300 ? 44 : -44} 120 0 238 l${sx < 300 ? 52 : -52} 0 q${sx < 300 ? -30 : 30} -118 0 -238 Z' fill='#B23A2E'/>`
    for (let i = 0; i < 3; i++) s += `<path d='M${sx + (sx < 300 ? 16 + i * 14 : -16 - i * 14)} 66 q${sx < 300 ? 22 : -22} 108 4 210' stroke='#8A2A20' stroke-width='6' fill='none' opacity='0.8'/>`
  }
  // 座椅三排（透视放大）
  for (let row = 0; row < 3; row++) {
    const y = 330 + row * 52, w = 74 + row * 18, gap = 18 + row * 6
    const total = w * 5 + gap * 4, x0 = (W - total) / 2
    for (let i = 0; i < 5; i++) {
      const x = x0 + i * (w + gap)
      s += `<rect x='${r1(x)}' y='${y}' width='${w}' height='${34 + row * 8}' rx='${12 + row * 3}' fill='${row === 1 && i === 2 ? '#C2410C' : '#5E6B78'}'/>`
      s += `<rect x='${r1(x + 8)}' y='${y + 7}' width='${w - 16}' height='9' rx='4' fill='#FFFFFF' opacity='0.35'/>`
    }
  }
  return uri(W, H, s)
}
/** 沙龙咖啡馆夜景背景：书架/吊灯/圆桌椅，压暗衬字 */
export function salonArt(): string {
  const W = 1080, H = 1920; let s = `<rect width='${W}' height='${H}' fill='#12202F'/>`
  s += tex(W, H, 300, '#24384C', 855, 0.35)
  s += bricks(W, 760, '#16283A', '#0E1B29', 857, 0.55)
  // 书架（上部）
  for (let shelf = 0; shelf < 2; shelf++) {
    const y = 130 + shelf * 250
    s += `<rect x='620' y='${y + 186}' width='400' height='17' fill='#3A2C1E'/>`
    const rnd = seeded(859 + shelf)
    let x = 640
    while (x < 972) {
      const bw = 30 + rnd() * 26, bh = 118 + rnd() * 62
      const tone = ['#8A4A3A', '#31506E', '#5F7A4A', '#A87F4E', '#6E4A6E', '#4A6E6A'][Math.floor(rnd() * 6)]
      s += `<rect x='${r1(x)}' y='${r1(y + 186 - bh)}' width='${r1(bw)}' height='${r1(bh)}' rx='5' fill='${tone}'/>`
      s += `<rect x='${r1(x + 5)}' y='${r1(y + 206 - bh)}' width='${r1(bw - 10)}' height='9' fill='#E8DCC8' opacity='0.8'/>`
      s += `<rect x='${r1(x + 5)}' y='${r1(y + 160)}' width='${r1(bw - 10)}' height='8' fill='#E8DCC8' opacity='0.55'/>`
      x += bw + 9
    }
  }
  // 吊灯
  for (const lx of [190, 540, 890]) {
    s += `<path d='M${lx} 0 V150' stroke='#3A4A5A' stroke-width='7'/>`
    s += `<path d='M${lx - 70} 224 a70 70 0 0 1 140 0 Z' fill='#22384C'/>`
    s += `<circle cx='${lx}' cy='236' r='24' fill='#FFE9A8'/>`
    s += `<path d='M${lx} 236 L${lx + 210} 920 L${lx - 210} 920 Z' fill='#F6CE54' opacity='0.06'/>`
  }
  // 圆桌 + 椅子 + 杯子（下部）
  s += planks(W, 1560, 360, '#1E2C3A', '#12202F', 861)
  for (const [tx, ty, sc] of [[270, 1620, 1], [810, 1660, 1.12]] as const) {
    s += `<ellipse cx='${tx}' cy='${r1(ty + 210 * sc)}' rx='${r1(210 * sc)}' ry='${r1(30 * sc)}' fill='#000000' opacity='0.4'/>`
    s += `<path d='M${tx} ${ty} V${r1(ty + 196 * sc)} M${r1(tx - 86 * sc)} ${r1(ty + 210 * sc)} H${r1(tx + 86 * sc)}' stroke='#3A2C1E' stroke-width='${r1(17 * sc)}' stroke-linecap='round'/>`
    s += `<ellipse cx='${tx}' cy='${ty}' rx='${r1(196 * sc)}' ry='${r1(42 * sc)}' fill='#5A4030'/>`
    s += `<ellipse cx='${tx}' cy='${r1(ty - 9 * sc)}' rx='${r1(196 * sc)}' ry='${r1(42 * sc)}' fill='#7A5638'/>`
    for (const dx of [-104, 62]) {
      s += `<path d='M${r1(tx + dx * sc)} ${r1(ty - 40 * sc)} h${r1(58 * sc)} l${r1(-7 * sc)} ${r1(44 * sc)} h${r1(-44 * sc)} Z' fill='#EAF2F8'/>`
      s += `<ellipse cx='${r1(tx + (dx + 29) * sc)}' cy='${r1(ty - 40 * sc)}' rx='${r1(29 * sc)}' ry='${r1(8 * sc)}' fill='#4A2E1E'/>`
      s += steam(tx + (dx + 29) * sc, ty - 48 * sc, 66 * sc, '#C9D4DE', 0.5, tx + dx)
    }
    for (const sd of [-1, 1]) {
      const chx = tx + sd * 252 * sc
      s += `<rect x='${r1(chx - 52 * sc)}' y='${r1(ty - 96 * sc)}' width='${r1(104 * sc)}' height='${r1(150 * sc)}' rx='${r1(30 * sc)}' fill='#31506E'/>`
      s += `<rect x='${r1(chx - 62 * sc)}' y='${r1(ty + 44 * sc)}' width='${r1(124 * sc)}' height='${r1(30 * sc)}' rx='${r1(14 * sc)}' fill='#3E6484'/>`
      s += `<path d='M${r1(chx - 44 * sc)} ${r1(ty + 74 * sc)} V${r1(ty + 196 * sc)} M${r1(chx + 44 * sc)} ${r1(ty + 74 * sc)} V${r1(ty + 196 * sc)}' stroke='#22384C' stroke-width='${r1(13 * sc)}' stroke-linecap='round'/>`
    }
  }
  s += plant(90, 1560, 300, '#3F6B4A', '#5F8C5E', '#6E4230', 863)
  s += `<rect width='${W}' height='${H}' fill='#0F1B2D' opacity='0.5'/>`
  return uri(W, H, s)
}
/** 报名二维码（定位角 + 模块 + 中心标） */
export function qrArt(): string {
  const W = 800, H = 800; let s = `<rect width='${W}' height='${H}' rx='36' fill='#F4F8FC'/>`
  s += tex(W, H, 190, '#C9DCEC', 865, 0.25)
  const n = 25, cell = 26, x0 = 75, y0 = 75
  const rnd = seeded(867)
  const inFinder = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c > n - 9) || (r > n - 9 && c < 8)
  const inCenter = (r: number, c: number) => r > 9 && r < 15 && c > 9 && c < 15
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (inFinder(r, c) || inCenter(r, c)) continue
    if (rnd() > 0.52) s += `<rect x='${x0 + c * cell}' y='${y0 + r * cell}' width='${cell - 3}' height='${cell - 3}' rx='5' fill='#12202F'/>`
  }
  const finder = (fx: number, fy: number) =>
    `<rect x='${fx}' y='${fy}' width='${cell * 7}' height='${cell * 7}' rx='16' fill='#12202F'/><rect x='${fx + cell}' y='${fy + cell}' width='${cell * 5}' height='${cell * 5}' rx='11' fill='#F4F8FC'/><rect x='${fx + cell * 2}' y='${fy + cell * 2}' width='${cell * 3}' height='${cell * 3}' rx='9' fill='#4CC9F0'/>`
  s += finder(x0, y0) + finder(x0 + (n - 7) * cell, y0) + finder(x0, y0 + (n - 7) * cell)
  s += `<rect x='${x0 + 10 * cell - 8}' y='${y0 + 10 * cell - 8}' width='${cell * 5 + 16}' height='${cell * 5 + 16}' rx='24' fill='#F4F8FC'/>`
  s += `<circle cx='400' cy='400' r='52' fill='#12202F'/>`
  s += `<path d='M368 402 L392 426 L436 374' stroke='#4CC9F0' stroke-width='17' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  return uri(W, H, s)
}
/** 街角店面浅景背景：遮阳篷/招牌/橱窗/门/绿植/气球，右侧成景 */
export function storefrontArt(): string {
  const W = 1080, H = 1080; let s = `<rect width='${W}' height='${H}' fill='#FFF6E2'/>`
  s += tex(W, H, 250, '#F0DCB4', 869, 0.3)
  s += `<circle cx='962' cy='110' r='54' fill='#F6D98A'/><circle cx='962' cy='110' r='78' fill='#F6D98A' opacity='0.32'/>`
  // 邻楼剪影（左淡）
  s += `<rect x='0' y='240' width='190' height='640' fill='#F0DCB4'/>`
  for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++)
    s += `<rect x='${30 + c * 82}' y='${282 + r * 116}' width='54' height='72' rx='8' fill='#FFF6E2'/>`
  // 店面主体（右）
  s += `<rect x='470' y='300' width='570' height='580' fill='#FBEED2'/>`
  for (let y = 344; y < 880; y += 44) s += `<path d='M470 ${y} H1040' stroke='#E8D2A8' stroke-width='3' opacity='0.55'/>`
  for (let row = 0; row < 13; row++) for (let x = 536 + (row % 2) * 66; x < 1040; x += 132)
    s += `<path d='M${x} ${300 + row * 44} V${344 + row * 44}' stroke='#E8D2A8' stroke-width='3' opacity='0.55'/>`
  s += `<rect x='446' y='252' width='618' height='66' rx='16' fill='#D62828'/>`
  for (let i = 0; i < 7; i++) s += `<circle cx='${516 + i * 80}' cy='285' r='17' fill='#FFF4D9' opacity='0.92'/>`
  // 遮阳篷条纹
  for (let i = 0; i < 8; i++) {
    const x = 486 + i * 68
    s += `<path d='M${x} 398 L${x + 68} 398 L${x + 82} 486 Q${x + 34} 506 ${x - 14} 486 Z' fill='${i % 2 ? '#FFF4D9' : '#D62828'}'/>`
  }
  s += `<rect x='472' y='384' width='566' height='20' fill='#8A2A20'/>`
  // 橱窗：货架杯子/蛋糕柜
  s += `<rect x='516' y='520' width='300' height='300' rx='14' fill='#DCECF8' stroke='#8A6D4A' stroke-width='11'/>`
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 620 + shelf * 86
    s += `<rect x='532' y='${y}' width='268' height='11' fill='#8A6D4A'/>`
    const rnd = seeded(873 + shelf)
    for (let i = 0; i < 5; i++) {
      const x = 552 + i * 52, bh = 40 + rnd() * 26
      s += `<rect x='${x}' y='${r1(y - bh)}' width='36' height='${r1(bh)}' rx='7' fill='${['#C2557E', '#5F9E4D', '#F2C14E', '#4CC9F0', '#E76F51'][(shelf + i) % 5]}'/>`
      s += `<rect x='${x + 6}' y='${r1(y - bh + 12)}' width='24' height='15' fill='#FFFDF7' opacity='0.9'/>`
    }
  }
  s += `<path d='M540 800 L700 540 L756 540 L596 800 Z' fill='#FFFFFF' opacity='0.34'/>`
  // 门 + 门把 + 营业牌
  s += `<rect x='852' y='520' width='158' height='360' rx='14' fill='#31506E'/>`
  s += `<rect x='874' y='546' width='114' height='196' rx='10' fill='#DCECF8'/>`
  s += `<path d='M886 742 L950 546 L982 546 L918 742 Z' fill='#FFFFFF' opacity='0.4'/>`
  s += `<circle cx='872' cy='716' r='11' fill='#E8C98A'/>`
  s += `<rect x='888' y='766' width='86' height='52' rx='9' fill='#FFF4D9'/>`
  s += `<path d='M902 786 h58 M910 802 h42' stroke='#D62828' stroke-width='7' stroke-linecap='round'/>`
  // 地面 + 绿植 + 气球串
  s += `<rect y='880' width='${W}' height='200' fill='#E8D2A8'/>`
  for (let x = 30; x < W; x += 130) s += `<path d='M${x} 880 L${x - 44} 1080' stroke='#D9BE8E' stroke-width='6'/>`
  s += plant(500, 920, 210, '#4D7A52', '#7CAB6E', '#B56B4C', 875)
  s += plant(1024, 920, 180, '#5F8C5E', '#87B364', '#8A5A34', 877)
  for (const [bx, by, tone] of [[452, 168, '#D62828'], [540, 116, '#F2C14E'], [632, 164, '#5F9E4D']] as const) {
    s += `<ellipse cx='${bx}' cy='${by}' rx='46' ry='56' fill='${tone}'/>`
    s += `<ellipse cx='${bx - 16}' cy='${by - 20}' rx='15' ry='22' fill='#FFFFFF' opacity='0.45'/>`
    s += `<path d='M${bx} ${by + 56} q-14 60 6 116' stroke='#8A7A63' stroke-width='4' fill='none'/>`
  }
  s += `<rect width='780' height='${H}' fill='#FFF4D9' opacity='0.6'/>`
  return uri(W, H, s)
}
/** 周年桂冠 + 纸屑（透明底叠巨型数字） */
export function laurelArt(): string {
  const W = 1280, H = 1280; let s = ''
  s += tex(W, H, 220, '#FFFFFF', 879, 0.09)
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 13; i++) {
      const t = i / 12, a = Math.PI * (0.78 - t * 0.62) * sd + (sd > 0 ? 0 : Math.PI)
      const x = 640 + Math.sin(t * Math.PI * 0.92) * 520 * sd
      const y = 1130 - t * 900
      const rot = sd * (-52 + t * 78)
      s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(96 - t * 26)}' ry='${r1(34 - t * 8)}' fill='${i % 3 ? '#C9A227' : '#E8C98A'}' transform='rotate(${r1(rot)} ${r1(x)} ${r1(y)})' opacity='0.95'/>`
      s += `<path d='M${r1(x - 70 * sd)} ${r1(y)} H${r1(x + 70 * sd)}' stroke='#8A6D2A' stroke-width='5' transform='rotate(${r1(rot)} ${r1(x)} ${r1(y)})'/>`
      void a
    }
    s += `<path d='M640 1160 Q${640 + sd * 560} 900 ${640 + sd * 470} 250' stroke='#8A6D2A' stroke-width='10' fill='none' opacity='0.85'/>`
  }
  // 底部丝带结
  s += `<path d='M640 1146 L470 1236 L512 1128 Z M640 1146 L810 1236 L768 1128 Z' fill='#B23A2E'/>`
  s += `<circle cx='640' cy='1146' r='34' fill='#8A2A20'/>`
  // 纸屑
  const rnd = seeded(881)
  const tones = ['#F2C14E', '#E76F51', '#4CC9F0', '#A3E635', '#F2A7C3']
  for (let i = 0; i < 90; i++) {
    const x = 60 + rnd() * 1160, y = 40 + rnd() * 1100
    if (Math.abs(x - 640) < 300 && y > 300 && y < 900) continue
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(16 + rnd() * 22)}' height='${r1(7 + rnd() * 8)}' rx='3' fill='${tones[i % 5]}' transform='rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(y)})' opacity='0.9'/>`
  }
  return uri(W, H, s)
}
