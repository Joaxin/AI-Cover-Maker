// src/core/templates/_fx/artB.ts
// B 组重做（acg / game 共 12 张）的 SVG 插画主体：每张一幅手写路径场景，
// 走 image 元素 data URI 通道（# 编码为 %23）。人物为风格化动漫立绘
// （发型/制服/表情/姿势各异），游戏类为像素场景、卡牌立绘、英雄与赛道。
// 颜色写死为各模板默认 preset 色板，preset 变体保持同一色族。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 四角星芒（SVG 路径，非符号字形） */
function spark(x: number, y: number, r: number, color: string, op = 0.9): string {
  return `<path d='M${r1(x)} ${r1(y - r)} Q${r1(x + r * 0.16)} ${r1(y - r * 0.16)} ${r1(x + r)} ${r1(y)} Q${r1(x + r * 0.16)} ${r1(y + r * 0.16)} ${r1(x)} ${r1(y + r)} Q${r1(x - r * 0.16)} ${r1(y + r * 0.16)} ${r1(x - r)} ${r1(y)} Q${r1(x - r * 0.16)} ${r1(y - r * 0.16)} ${r1(x)} ${r1(y - r)} Z' fill='${color}' opacity='${op}'/>`
}
/** 动漫扁平云：圆团 + 平底 + 底面阴影带 */
function cloud(x: number, y: number, s: number, color: string, shade: string, op = 1): string {
  return `<g opacity='${op}'><path d='M${x} ${y} a${r1(52 * s)} ${r1(40 * s)} 0 0 1 ${r1(48 * s)} ${r1(-38 * s)} a${r1(66 * s)} ${r1(52 * s)} 0 0 1 ${r1(96 * s)} ${r1(-14 * s)} a${r1(54 * s)} ${r1(42 * s)} 0 0 1 ${r1(66 * s)} ${r1(52 * s)} Z' fill='${color}'/><path d='M${x} ${y} h${r1(210 * s)} q${r1(-104 * s)} ${r1(20 * s)} ${r1(-210 * s)} 0 Z' fill='${shade}' opacity='0.55'/></g>`
}
/** 樱花瓣 */
function petal(x: number, y: number, s: number, rot: number, color: string, op = 0.95): string {
  return `<path d='M0 ${r1(-16 * s)} C${r1(13 * s)} ${r1(-8 * s)} ${r1(14 * s)} ${r1(10 * s)} 0 ${r1(18 * s)} C${r1(-14 * s)} ${r1(10 * s)} ${r1(-13 * s)} ${r1(-8 * s)} 0 ${r1(-16 * s)} L0 ${r1(-8 * s)} Z' fill='${color}' opacity='${op}' transform='translate(${r1(x)} ${r1(y)}) rotate(${rot})'/>`
}
/** 五瓣小花 */
function flower(x: number, y: number, r: number, petalC: string, coreC: string): string {
  let s = ''
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180
    s += `<circle cx='${r1(x + Math.cos(a) * r * 0.72)}' cy='${r1(y + Math.sin(a) * r * 0.72)}' r='${r1(r * 0.62)}' fill='${petalC}'/>`
  }
  return s + `<circle cx='${x}' cy='${y}' r='${r1(r * 0.42)}' fill='${coreC}'/>`
}
/** 草叶束 */
function grass(x: number, y: number, h: number, color: string, seed: number, n = 7): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * h * 0.2 + (rnd() - 0.5) * 8
    const hh = h * (0.65 + rnd() * 0.55)
    s += `<path d='M${r1(x)} ${r1(y)} Q${r1(x + dx * 0.25)} ${r1(y - hh * 0.62)} ${r1(x + dx)} ${r1(y - hh)}' stroke='${color}' stroke-width='${r1(h * 0.055)}' fill='none' stroke-linecap='round'/>`
  }
  return s
}
/** 星点场 */
function stars(w: number, yMax: number, n: number, seed: number, color = '#FFFFFF'): string {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * yMax, r = 1.6 + rnd() * 3.4
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='${color}' opacity='${r1(0.3 + rnd() * 0.7)}'/>`
    if (i % 11 === 0) s += spark(x, y, 13 + rnd() * 12, color, 0.85)
  }
  return s
}
/** 飞鸟（远景双弧） */
function bird(x: number, y: number, k: number, color: string, op = 0.8): string {
  return `<path d='M${r1(x - 30 * k)} ${r1(y)} Q${r1(x - 9 * k)} ${r1(y - 17 * k)} ${r1(x)} ${r1(y)} Q${r1(x + 9 * k)} ${r1(y - 17 * k)} ${r1(x + 30 * k)} ${r1(y)}' stroke='${color}' stroke-width='${r1(4 * k)}' fill='none' stroke-linecap='round' opacity='${op}'/>`
}

// ── 动漫少女立绘（本地坐标 500×1000，脚底 y=950）──────────────────
// 发型 / 服装 / 手势参数化；每张模板组合不同，场景亦不同。
export interface GirlOpts {
  hair: string; hairDark: string; eye: string
  top: string; topDark: string; skirt: string; accent: string
  style: 'long' | 'twin' | 'pony' | 'bob' | 'braid' | 'bun'
  outfit: 'sailor' | 'jacket' | 'dress' | 'hoodie'
  arm: 'down' | 'wave' | 'hold' | 'reach' | 'bag'
  mouth?: 'smile' | 'open' | 'small'
  skin?: string
}
export function girl(o: GirlOpts): string {
  const skin = o.skin || '#FFE3D0'
  const skinShade = '#F4C6A8'
  let back = '', front = '', extra = ''
  // 后发
  if (o.style === 'long' || o.style === 'bun') {
    back = `<path d='M250 36 C138 36 102 150 116 310 C126 440 100 575 128 705 L176 648 L206 712 L250 652 L294 712 L324 648 L372 705 C400 575 374 440 384 310 C398 150 362 36 250 36 Z' fill='${o.hair}'/>`
    back += `<path d='M150 180 C140 360 150 540 168 660 M350 180 C360 360 350 540 332 660' stroke='${o.hairDark}' stroke-width='9' fill='none' opacity='0.55' stroke-linecap='round'/>`
  } else if (o.style === 'twin') {
    back = `<path d='M250 36 C150 36 116 130 124 280 L150 430 L196 356 L250 420 L304 356 L350 430 L376 280 C384 130 350 36 250 36 Z' fill='${o.hair}'/>`
    back += `<path d='M168 110 C70 160 44 400 84 668 L132 596 L158 682 C196 470 196 260 206 150 Z' fill='${o.hair}'/><path d='M332 110 C430 160 456 400 416 668 L368 596 L342 682 C304 470 304 260 294 150 Z' fill='${o.hair}'/>`
    back += `<path d='M112 240 C92 400 96 540 116 630 M388 240 C408 400 404 540 384 630' stroke='${o.hairDark}' stroke-width='9' fill='none' opacity='0.5' stroke-linecap='round'/>`
  } else if (o.style === 'pony') {
    back = `<path d='M250 36 C150 36 116 130 124 300 L152 452 L200 372 L250 436 L300 372 L348 452 L376 300 C384 130 350 36 250 36 Z' fill='${o.hair}'/>`
    back += `<path d='M330 84 C452 130 486 340 448 612 L398 528 L372 630 C352 420 330 240 296 128 Z' fill='${o.hair}'/><path d='M404 220 C428 360 428 490 412 574' stroke='${o.hairDark}' stroke-width='10' fill='none' opacity='0.5' stroke-linecap='round'/>`
  } else if (o.style === 'bob') {
    back = `<path d='M250 36 C140 36 104 140 116 300 C122 388 140 448 176 478 L206 414 L250 470 L294 414 L324 478 C360 448 378 388 384 300 C396 140 360 36 250 36 Z' fill='${o.hair}'/>`
    back += `<path d='M148 170 C140 300 150 396 172 448 M352 170 C360 300 350 396 328 448' stroke='${o.hairDark}' stroke-width='9' fill='none' opacity='0.5' stroke-linecap='round'/>`
  } else { // braid
    back = `<path d='M250 36 C150 36 116 130 124 300 L152 440 L200 366 L250 430 L300 366 L348 440 L376 300 C384 130 350 36 250 36 Z' fill='${o.hair}'/>`
  }
  // 腿 + 袜 + 鞋
  let legs = `<path d='M200 612 L238 612 L234 902 L198 902 Z' fill='${skin}'/><path d='M262 612 L300 612 L302 902 L266 902 Z' fill='${skin}'/>`
  legs += `<path d='M228 640 L234 902 L218 902 L216 640 Z' fill='${skinShade}' opacity='0.7'/><path d='M292 640 L302 902 L286 902 L282 640 Z' fill='${skinShade}' opacity='0.7'/>`
  legs += `<path d='M198 812 L235 812 L234 902 L198 902 Z' fill='#FFFFFF'/><path d='M265 812 L302 812 L302 902 L266 902 Z' fill='#FFFFFF'/>`
  legs += `<rect x='198' y='826' width='37' height='11' fill='${o.accent}'/><rect x='265' y='826' width='37' height='11' fill='${o.accent}'/>`
  legs += `<path d='M190 902 h52 v22 q26 4 26 20 q0 14 -20 14 h-58 q-12 0 -12 -16 v-26 q0 -14 12 -14 Z' fill='#5B3A2A'/><path d='M258 902 h52 v22 q26 4 26 20 q0 14 -20 14 h-58 q-12 0 -12 -16 v-26 q0 -14 12 -14 Z' fill='#5B3A2A'/>`
  legs += `<rect x='192' y='916' width='48' height='9' fill='${o.accent}'/><rect x='260' y='916' width='48' height='9' fill='${o.accent}'/>`
  // 手臂（躯干后层）
  const sleeveL = `<path d='M182 356 C128 420 106 536 116 646 L154 654 C158 552 174 466 206 402 Z' fill='${o.top}'/><path d='M116 612 L154 620 L154 654 L116 646 Z' fill='${o.topDark}'/><ellipse cx='134' cy='672' rx='19' ry='26' fill='${skin}'/>`
  const sleeveRdown = `<path d='M318 356 C372 420 394 536 384 646 L346 654 C342 552 326 466 294 402 Z' fill='${o.top}'/><path d='M384 612 L346 620 L346 654 L384 646 Z' fill='${o.topDark}'/><ellipse cx='366' cy='672' rx='19' ry='26' fill='${skin}'/>`
  let arms = ''
  if (o.arm === 'wave') {
    arms = sleeveL + `<path d='M318 372 C388 330 430 244 440 142 L480 152 C468 276 420 382 352 434 Z' fill='${o.top}'/><path d='M440 142 L480 152 L474 196 L436 186 Z' fill='${o.topDark}'/><ellipse cx='462' cy='122' rx='21' ry='30' fill='${skin}' transform='rotate(14 462 122)'/><path d='M448 96 v-26 M466 94 v-30 M482 102 v-24' stroke='${skin}' stroke-width='11' stroke-linecap='round'/>`
  } else if (o.arm === 'reach') {
    arms = sleeveL + `<path d='M318 380 C392 356 452 306 492 236 L526 262 C484 346 414 410 340 442 Z' fill='${o.top}'/><ellipse cx='518' cy='240' rx='20' ry='27' fill='${skin}' transform='rotate(38 518 240)'/>`
  } else if (o.arm === 'bag') {
    arms = sleeveL + sleeveRdown
    extra += `<path d='M128 640 L96 760' stroke='#8A5A34' stroke-width='13' stroke-linecap='round'/><rect x='38' y='752' width='128' height='150' rx='16' fill='#C98B4E'/><rect x='38' y='752' width='128' height='46' rx='16' fill='#A96F38'/><circle cx='102' cy='826' r='15' fill='${o.accent}'/><rect x='66' y='852' width='72' height='10' rx='5' fill='#8A5A34'/>`
  } else {
    arms = sleeveL + sleeveRdown
  }
  // 躯干
  let torso = `<path d='M178 342 C210 318 290 318 322 342 L346 548 L154 548 Z' fill='${o.top}'/>`
  torso += `<path d='M322 342 L346 548 L306 548 C314 470 318 402 322 342 Z' fill='${o.topDark}' opacity='0.55'/>`
  if (o.outfit === 'sailor') {
    torso += `<path d='M182 330 L250 436 L318 330 L352 366 L250 500 L148 366 Z' fill='${o.topDark}'/>`
    torso += `<path d='M176 352 L250 448 L324 352' stroke='#FFFFFF' stroke-width='7' fill='none'/><path d='M166 374 L250 474 L334 374' stroke='#FFFFFF' stroke-width='5' fill='none' opacity='0.85'/>`
    torso += `<path d='M250 452 L196 424 q-14 34 0 62 Z M250 452 L304 424 q14 34 0 62 Z' fill='${o.accent}'/><circle cx='250' cy='455' r='17' fill='${o.accent}'/><path d='M238 468 l-12 58 l24 -14 l24 14 l-12 -58 Z' fill='${o.accent}'/>`
  } else if (o.outfit === 'jacket') {
    torso += `<path d='M214 330 L250 420 L286 330 L322 342 L346 548 L154 548 L178 342 Z' fill='${o.top}'/><path d='M214 330 L250 420 L286 330 C268 320 232 320 214 330 Z' fill='#FFF7EA'/>`
    torso += `<path d='M250 420 L250 548' stroke='${o.topDark}' stroke-width='8'/><path d='M214 330 L250 420 L228 438 L192 352 Z M286 330 L250 420 L272 438 L308 352 Z' fill='${o.topDark}'/>`
    torso += `<rect x='176' y='486' width='52' height='40' rx='7' fill='none' stroke='${o.topDark}' stroke-width='6'/><rect x='272' y='486' width='52' height='40' rx='7' fill='none' stroke='${o.topDark}' stroke-width='6'/>`
    torso += `<circle cx='304' cy='402' r='17' fill='${o.accent}'/><path d='M304 390 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 Z' fill='#FFFFFF'/>`
  } else if (o.outfit === 'dress') {
    torso += `<path d='M196 336 C224 356 276 356 304 336 L322 380 C288 402 212 402 178 380 Z' fill='#FFFFFF'/>`
    torso += `<circle cx='250' cy='430' r='8' fill='${o.accent}'/><circle cx='250' cy='472' r='8' fill='${o.accent}'/><circle cx='250' cy='514' r='8' fill='${o.accent}'/>`
    torso += `<rect x='154' y='522' width='192' height='30' fill='${o.accent}'/><path d='M330 536 L384 508 q16 30 2 60 Z M330 536 L380 566 q-24 22 -52 10 Z' fill='${o.accent}'/><circle cx='330' cy='537' r='14' fill='${o.accent}'/>`
  } else { // hoodie
    torso += `<path d='M196 322 C214 288 286 288 304 322 L322 372 C284 344 216 344 178 372 Z' fill='${o.topDark}'/>`
    torso += `<path d='M228 372 v64 M272 372 v64' stroke='#FFFFFF' stroke-width='9' stroke-linecap='round'/><circle cx='228' cy='444' r='9' fill='${o.accent}'/><circle cx='272' cy='444' r='9' fill='${o.accent}'/>`
    torso += `<path d='M196 470 h108 l16 78 h-140 Z' fill='${o.topDark}' opacity='0.75'/><path d='M196 470 l26 34 M304 470 l-26 34' stroke='${o.top}' stroke-width='8'/>`
    torso += `<circle cx='250' cy='420' r='24' fill='none' stroke='${o.accent}' stroke-width='8'/>`
  }
  // 裙
  let skirt = `<path d='M154 540 L346 540 L398 682 C322 708 178 708 102 682 Z' fill='${o.skirt}'/>`
  for (let i = 0; i < 7; i++) {
    const xTop = 178 + i * 24, xBot = 132 + i * 40
    skirt += `<path d='M${xTop} 548 L${xBot} 684' stroke='rgba(0,0,0,0.22)' stroke-width='7'/>`
  }
  skirt += `<path d='M102 682 C178 708 322 708 398 682 L390 652 C318 676 182 676 110 652 Z' fill='rgba(255,255,255,0.28)'/>`
  // hold 双手前抱（躯干前层）
  let holdArms = ''
  if (o.arm === 'hold') {
    holdArms = `<path d='M182 380 C150 470 168 540 224 566 L244 528 C206 508 196 452 208 402 Z' fill='${o.top}'/><path d='M318 380 C350 470 332 540 276 566 L256 528 C294 508 304 452 292 402 Z' fill='${o.top}'/><ellipse cx='238' cy='556' rx='20' ry='16' fill='${skin}'/><ellipse cx='264' cy='556' rx='20' ry='16' fill='${skin}'/>`
  }
  // 头
  let head = `<rect x='231' y='282' width='38' height='66' rx='14' fill='${skinShade}'/>`
  head += `<circle cx='156' cy='228' r='21' fill='${skin}'/><circle cx='344' cy='228' r='21' fill='${skin}'/>`
  head += `<path d='M250 92 C186 92 154 148 157 216 C160 278 201 334 250 336 C299 334 340 278 343 216 C346 148 314 92 250 92 Z' fill='${skin}'/>`
  const eye = (cx: number) => `<ellipse cx='${cx}' cy='226' rx='23' ry='30' fill='#FFFFFF'/><circle cx='${cx}' cy='230' r='16' fill='${o.eye}'/><circle cx='${cx}' cy='232' r='8' fill='#2A1B22'/><circle cx='${cx - 6}' cy='220' r='5.5' fill='#FFFFFF'/><circle cx='${cx + 7}' cy='240' r='3.4' fill='#FFFFFF' opacity='0.9'/><path d='M${cx - 26} 218 Q${cx} 188 ${cx + 26} 218' stroke='#33202A' stroke-width='9' fill='none' stroke-linecap='round'/><path d='M${cx - 26} 218 l-11 -8 M${cx + 26} 218 l11 -8' stroke='#33202A' stroke-width='7' stroke-linecap='round'/><path d='M${cx - 17} 252 Q${cx} 262 ${cx + 17} 252' stroke='#33202A' stroke-width='4' fill='none' opacity='0.55' stroke-linecap='round'/>`
  head += eye(203) + eye(297)
  head += `<path d='M178 182 Q203 170 228 180 M272 180 Q297 170 322 182' stroke='${o.hairDark}' stroke-width='7' fill='none' stroke-linecap='round'/>`
  head += `<path d='M250 252 q6 10 -2 16' stroke='#D89B78' stroke-width='5' fill='none' stroke-linecap='round'/>`
  if (o.mouth === 'open') head += `<path d='M228 286 Q250 316 272 286 Q250 298 228 286 Z' fill='#A63D4E'/><path d='M238 300 Q250 310 262 300 Q250 306 238 300 Z' fill='#E87A8A'/>`
  else if (o.mouth === 'small') head += `<ellipse cx='250' cy='292' rx='10' ry='13' fill='#A63D4E'/>`
  else head += `<path d='M230 286 Q250 304 270 286' stroke='#A63D4E' stroke-width='7' fill='none' stroke-linecap='round'/>`
  head += `<ellipse cx='182' cy='268' rx='27' ry='14' fill='#F6A5B8' opacity='0.65'/><ellipse cx='318' cy='268' rx='27' ry='14' fill='#F6A5B8' opacity='0.65'/>`
  // 前发刘海 + 两侧垂发
  front = `<path d='M150 216 C142 104 194 44 250 44 C306 44 358 104 350 216 C334 168 318 148 301 182 C289 146 269 136 250 170 C231 136 211 146 199 182 C182 148 166 168 150 216 Z' fill='${o.hair}'/>`
  front += `<path d='M176 108 C202 76 240 64 276 72' stroke='#FFFFFF' stroke-width='13' fill='none' opacity='0.28' stroke-linecap='round'/>`
  front += `<path d='M156 180 C140 300 146 420 128 520 L168 486 L182 540 C196 420 192 290 186 196 Z' fill='${o.hair}'/><path d='M344 180 C360 300 354 420 372 520 L332 486 L318 540 C304 420 308 290 314 196 Z' fill='${o.hair}'/>`
  if (o.style === 'braid') {
    for (let i = 0; i < 6; i++) {
      const y = 330 + i * 52
      front += `<ellipse cx='${168 + (i % 2) * 16}' cy='${y}' rx='34' ry='30' fill='${o.hair}' transform='rotate(${i % 2 ? 24 : -24} ${168 + (i % 2) * 16} ${y})'/>`
      front += `<ellipse cx='${332 - (i % 2) * 16}' cy='${y}' rx='34' ry='30' fill='${o.hair}' transform='rotate(${i % 2 ? -24 : 24} ${332 - (i % 2) * 16} ${y})'/>`
    }
    front += `<circle cx='176' cy='656' r='14' fill='${o.accent}'/><circle cx='324' cy='656' r='14' fill='${o.accent}'/>`
  }
  if (o.style === 'twin') {
    front += `<path d='M168 96 L112 66 q-16 34 2 64 Z M168 96 L196 52 q30 22 24 58 Z' fill='${o.accent}'/><circle cx='168' cy='98' r='16' fill='${o.accent}'/>`
    front += `<path d='M332 96 L388 66 q16 34 -2 64 Z M332 96 L304 52 q-30 22 -24 58 Z' fill='${o.accent}'/><circle cx='332' cy='98' r='16' fill='${o.accent}'/>`
  }
  if (o.style === 'pony') front += `<circle cx='330' cy='88' r='22' fill='${o.accent}'/><path d='M330 88 l44 -30 q12 30 -8 50 Z M330 88 l-8 -48 q32 6 40 36 Z' fill='${o.accent}'/>`
  if (o.style === 'bun') front += `<circle cx='338' cy='66' r='52' fill='${o.hair}'/><path d='M306 44 C326 28 354 30 368 50' stroke='#FFFFFF' stroke-width='10' fill='none' opacity='0.3' stroke-linecap='round'/>` + flower(382, 104, 26, o.accent, '#FFF3C9')
  if (o.style === 'bob') front += `<path d='M158 150 C196 96 304 96 342 150' stroke='${o.accent}' stroke-width='17' fill='none' stroke-linecap='round'/>` + flower(340, 138, 24, o.accent, '#FFF3C9')
  if (o.style === 'long') front += spark(338, 150, 24, o.accent) + `<circle cx='338' cy='150' r='7' fill='#FFFFFF'/>`
  return back + legs + arms + torso + skirt + holdArms + head + front + extra
}
/** 把立绘放到画布：cx 中心、groundY 脚底、h 高度 */
function placeGirl(o: GirlOpts, cx: number, groundY: number, h: number, flip = false): string {
  const k = h / 1000
  const x = flip ? cx + 250 * k : cx - 250 * k
  return `<g transform='translate(${r1(x)} ${r1(groundY - h)}) scale(${(flip?-k:k).toFixed(3)} ${k.toFixed(3)})'>${girl(o)}</g>`
}

// ── 1. acg-anime-title-card（1920×1080）：海边车站黄昏，制服少女与风铃 ──
// 远景落日海面/灯塔，中景站台与电车线，前景少女（右）+ 风铃特写（右上）。
export function titleCardArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2E3A67'/><stop offset='0.45' stop-color='#8A5A7A'/><stop offset='0.78' stop-color='#E8875B'/><stop offset='1' stop-color='#F6B26B'/></linearGradient><linearGradient id='sea' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#E8956B'/><stop offset='1' stop-color='#3E5A78'/></linearGradient></defs>`
  s += `<rect width='${W}' height='760' fill='url(#sky)'/>`
  s += stars(W, 330, 70, 7)
  // 落日 + 海面
  s += `<circle cx='1330' cy='712' r='150' fill='#FFD98A'/><circle cx='1330' cy='712' r='118' fill='#FFE9B0'/>`
  s += `<rect y='742' width='${W}' height='190' fill='url(#sea)'/>`
  const rnd = seeded(21)
  for (let i = 0; i < 46; i++) {
    const y = 756 + rnd() * 160, x = 1080 + rnd() * 560, w = 26 + rnd() * 90
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(w)}' height='5' rx='2.5' fill='#FFD98A' opacity='${r1(0.35 + rnd() * 0.55)}'/>`
  }
  for (let i = 0; i < 30; i++) {
    const y = 760 + rnd() * 150, x = rnd() * 1000
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(30 + rnd() * 70)}' height='4' rx='2' fill='#BFD4E6' opacity='${r1(0.2 + rnd() * 0.4)}'/>`
  }
  // 远山与灯塔（左远景，标题下方不抢字）
  s += `<path d='M0 742 L240 640 L430 712 L620 648 L820 742 Z' fill='#4A4468' opacity='0.85'/>`
  s += `<path d='M1680 742 L1810 668 L1920 716 L1920 742 Z' fill='#4A4468'/>`
  s += `<g><path d='M1752 668 L1778 668 L1772 560 L1758 560 Z' fill='#F3E9D8'/><path d='M1756 628 L1775 628 L1773 600 L1758 600 Z M1759 576 L1772 576 L1771 560 L1760 560 Z' fill='#C64B4B'/><rect x='1752' y='538' width='26' height='24' fill='#2E3A67'/><circle cx='1765' cy='550' r='8' fill='#FFE9B0'/><path d='M1765 550 L1560 500 L1560 590 Z' fill='#FFE9B0' opacity='0.2'/></g>`
  s += cloud(90, 300, 1.15, '#F2C4A8', '#C97E6B', 0.9) + cloud(560, 196, 0.85, '#E8B4C4', '#B87A96', 0.8) + cloud(1480, 250, 1.0, '#F2C4A8', '#C97E6B', 0.85)
  s += bird(420, 240, 1, '#2E2A4A') + bird(520, 292, 0.75, '#2E2A4A') + bird(1090, 190, 0.9, '#2E2A4A') + bird(1180, 244, 0.65, '#2E2A4A')
  // 电线杆 + 电线（横贯上部，动画场景标志）
  s += `<rect x='1046' y='300' width='16' height='470' fill='#33293F'/><rect x='962' y='336' width='184' height='13' fill='#33293F'/><rect x='986' y='404' width='136' height='11' fill='#33293F'/>`
  for (const [y1, sag] of [[342, 66], [410, 54]] as const) {
    s += `<path d='M-20 ${y1 - 90} Q520 ${y1 + sag} 962 ${y1} M1146 ${y1} Q1560 ${y1 + sag} 1940 ${y1 - 70}' stroke='#33293F' stroke-width='5' fill='none' opacity='0.85'/>`
  }
  // 站台地面 + 铁轨 + 站牌
  s += `<path d='M0 1080 L0 932 L1920 932 L1920 1080 Z' fill='#3B3348'/>`
  s += `<path d='M0 932 L1920 932 L1920 962 L0 962 Z' fill='#574A63'/>`
  for (let x = 30; x < W; x += 92) s += `<rect x='${x}' y='1006' width='58' height='13' fill='#2A2338'/>`
  s += `<rect y='996' width='${W}' height='9' fill='#8E93A8'/><rect y='1032' width='${W}' height='9' fill='#8E93A8'/>`
  for (let x = 60; x < W; x += 120) s += `<rect x='${x}' y='940' width='54' height='12' fill='#F2C230' opacity='0.85'/>`
  s += `<g><rect x='112' y='700' width='14' height='240' fill='#33293F'/><rect x='52' y='636' width='150' height='76' rx='10' fill='#FFF6E8'/><rect x='52' y='636' width='150' height='22' rx='10' fill='#C64B4B'/><circle cx='96' cy='686' r='13' fill='#2E3A67'/><rect x='120' y='676' width='58' height='9' rx='4' fill='#2E3A67'/><rect x='120' y='692' width='42' height='8' rx='4' fill='#9AA3B8'/></g>`
  // 长椅 + 行李箱（中景左下，标题区下方）
  s += `<g><rect x='300' y='856' width='330' height='20' rx='8' fill='#7A4E2C'/><rect x='300' y='806' width='330' height='16' rx='8' fill='#8A5A34'/><rect x='318' y='822' width='14' height='34' fill='#5D3A20'/><rect x='598' y='822' width='14' height='34' fill='#5D3A20'/><rect x='326' y='876' width='16' height='58' fill='#33293F'/><rect x='588' y='876' width='16' height='58' fill='#33293F'/></g>`
  s += `<g><rect x='668' y='838' width='104' height='98' rx='14' fill='#B8503F'/><rect x='668' y='878' width='104' height='12' fill='#8F3B2E'/><path d='M696 838 v-22 h48 v22' stroke='#5D3A20' stroke-width='10' fill='none'/><rect x='690' y='900' width='34' height='24' rx='4' fill='#F2C230' transform='rotate(-8 707 912)'/></g>`
  // 少女（右，提包望海，裙摆与长发被海风吹起靠姿势与发丝线）
  s += `<ellipse cx='1470' cy='1002' rx='230' ry='30' fill='#241E33' opacity='0.55'/>`
  s += placeGirl({ hair: '#4A2E3F', hairDark: '#33202C', eye: '#7A3B4E', top: '#FFF6E8', topDark: '#2E3A67', skirt: '#2E3A67', accent: '#C64B4B', style: 'long', outfit: 'sailor', arm: 'bag' }, 1470, 1010, 800)
  // 风铃特写（右上前景，呼应集数名）
  s += `<g><path d='M1710 0 L1710 118' stroke='#33293F' stroke-width='6'/><circle cx='1710' cy='132' r='15' fill='none' stroke='#C64B4B' stroke-width='7'/>`
  s += `<path d='M1646 196 a64 56 0 0 1 128 0 l6 34 h-140 Z' fill='#BFE3EA' opacity='0.92'/><path d='M1646 196 a64 56 0 0 1 128 0' fill='none' stroke='#7FB6C4' stroke-width='6'/>`
  s += flower(1682, 196, 17, '#F28BA8', '#FFF3C9') + flower(1736, 182, 13, '#F6B8C8', '#FFF3C9')
  s += `<path d='M1710 230 v44' stroke='#C64B4B' stroke-width='6'/><rect x='1682' y='274' width='56' height='118' rx='8' fill='#FFF6E8' transform='rotate(5 1710 333)'/><path d='M1696 300 q14 12 28 0 M1696 332 q14 12 28 0 M1696 364 q14 12 28 0' stroke='#C64B4B' stroke-width='5' fill='none' transform='rotate(5 1710 333)'/></g>`
  // 飘散花瓣/光尘
  for (let i = 0; i < 26; i++) s += petal(200 + rnd() * 1600, 420 + rnd() * 480, 0.55 + rnd() * 0.7, rnd() * 360, '#F6C8D4', 0.75)
  return uri(W, H, s)
}

// ── 2. acg-key-visual（1080×1920）：天台天文台，少女举星杖对满月 ──
export function keyVisualArt(): string {
  const W = 1080, H = 1920
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0B1B3A'/><stop offset='0.55' stop-color='#16305E'/><stop offset='1' stop-color='#2A4A7A'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  s += stars(W, 1250, 140, 31)
  // 银河带
  const rnd = seeded(43)
  for (let i = 0; i < 90; i++) {
    const t = rnd(), x = 120 + t * 860 + (rnd() - 0.5) * 190, y = 90 + t * 760 + (rnd() - 0.5) * 150
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rnd() * 3)}' fill='#DCE9FF' opacity='${r1(0.25 + rnd() * 0.6)}'/>`
  }
  s += `<path d='M60 60 L1020 920 L880 1010 L-40 210 Z' fill='#BFD4FF' opacity='0.07'/>`
  // 满月 + 月海斑 + 流星
  s += `<circle cx='770' cy='330' r='196' fill='#FBBF24' opacity='0.16'/><circle cx='770' cy='330' r='152' fill='#FDE9B8'/>`
  for (const [x, y, r] of [[716, 282, 30], [812, 356, 38], [748, 404, 22], [842, 272, 18], [694, 356, 16]] as const)
    s += `<circle cx='${x}' cy='${y}' r='${r}' fill='#EFD096' opacity='0.8'/>`
  s += `<path d='M150 520 L420 380' stroke='#FFFFFF' stroke-width='6' stroke-linecap='round'/><path d='M150 520 L330 428' stroke='#FBBF24' stroke-width='12' stroke-linecap='round' opacity='0.55'/><circle cx='146' cy='522' r='10' fill='#FFFFFF'/>`
  s += `<path d='M880 760 L1060 660' stroke='#FFFFFF' stroke-width='5' stroke-linecap='round' opacity='0.8'/>`
  // 远山 + 山下小镇灯火
  s += `<path d='M0 1330 L210 1180 L400 1280 L610 1150 L830 1270 L1080 1170 L1080 1920 L0 1920 Z' fill='#10264A'/>`
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = 1290 + rnd() * 210
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(7 + rnd() * 9)}' height='${r1(9 + rnd() * 10)}' fill='#FFD98A' opacity='${r1(0.4 + rnd() * 0.6)}'/>`
  }
  // 天台：地面、栏杆、水塔、望远镜、晾衣绳
  s += `<path d='M0 1920 L0 1560 L1080 1500 L1080 1920 Z' fill='#0A1730'/>`
  s += `<path d='M0 1560 L1080 1500 L1080 1544 L0 1604 Z' fill='#1B3462'/>`
  for (let x = 26; x < W; x += 62) s += `<rect x='${x}' y='${r1(1472 - x * 0.055)}' width='9' height='96' fill='#2A4A7A'/>`
  s += `<path d='M0 1486 L1080 1426' stroke='#3E6396' stroke-width='12'/><path d='M0 1530 L1080 1470' stroke='#2A4A7A' stroke-width='8'/>`
  s += `<g><path d='M96 1500 L116 1300 L236 1300 L256 1500 Z' fill='#16305E'/><path d='M104 1300 L176 1226 L248 1300 Z' fill='#0E2144'/><rect x='150' y='1360' width='52' height='66' rx='6' fill='#FFD98A'/><path d='M150 1393 h52 M176 1360 v66' stroke='#16305E' stroke-width='6'/></g>`
  // 望远镜（左中）
  s += `<g transform='rotate(-24 330 1420)'><rect x='196' y='1392' width='300' height='56' rx='26' fill='#E8EEF6'/><rect x='196' y='1392' width='64' height='56' fill='#FBBF24'/><rect x='452' y='1384' width='52' height='72' rx='14' fill='#2A4A7A'/><circle cx='492' cy='1420' r='20' fill='#9FD8EF'/></g>`
  s += `<path d='M330 1450 L268 1620 M330 1450 L392 1620 M330 1450 L330 1630' stroke='#0E2144' stroke-width='17' stroke-linecap='round'/><circle cx='330' cy='1450' r='22' fill='#FBBF24'/>`
  // 晾衣绳 + 星星旗
  s += `<path d='M40 1080 Q540 1180 1040 1040' stroke='#DCE9FF' stroke-width='4' fill='none' opacity='0.6'/>`
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 70 + t * 940, y = 1086 + Math.sin(t * Math.PI) * 62 - t * 34
    s += `<path d='M${r1(x)} ${r1(y)} h58 l-29 52 Z' fill='${i % 2 ? '#FBBF24' : '#F28BA8'}' opacity='0.92'/>`
  }
  // 少女（中右，举手触月/星杖在手边）+ 猫
  s += `<ellipse cx='660' cy='1746' rx='250' ry='34' fill='#060F22' opacity='0.7'/>`
  s += placeGirl({ hair: '#2E3A67', hairDark: '#1C2748', eye: '#3E6396', top: '#FFF6E8', topDark: '#2E3A67', skirt: '#7A3B5E', accent: '#FBBF24', style: 'bun', outfit: 'jacket', arm: 'reach', mouth: 'open' }, 640, 1760, 940)
  // 星杖斜靠栏杆
  s += `<path d='M918 1760 L806 1280' stroke='#C98B4E' stroke-width='15' stroke-linecap='round'/>` + spark(800, 1246, 62, '#FBBF24') + `<circle cx='800' cy='1246' r='17' fill='#FFF3C9'/>`
  // 猫剪影坐栏杆边
  s += `<g fill='#0A1730'><ellipse cx='964' cy='1688' rx='52' ry='62'/><circle cx='964' cy='1608' r='38'/><path d='M934 1584 l-8 -38 l34 22 Z M994 1584 l8 -38 l-34 22 Z'/><path d='M1010 1728 q64 6 58 -52' stroke='#0A1730' stroke-width='17' fill='none' stroke-linecap='round'/></g><circle cx='950' cy='1604' r='5' fill='#FFD98A'/><circle cx='978' cy='1604' r='5' fill='#FFD98A'/>`
  for (let i = 0; i < 20; i++) s += spark(rnd() * W, 900 + rnd() * 700, 9 + rnd() * 13, '#FBBF24', 0.8)
  return uri(W, H, s)
}

// ── 3. acg-buster-sheet（1080×1350）：角色设定纸面，全身立绘 + 表情小图 ──
// 纸面底纹与色卡画在 SVG 内；右侧档案文字由模板 text 槽位承担。
export function busterSheetArt(): string {
  const W = 1080, H = 1350
  let s = `<rect width='${W}' height='${H}' fill='#F6F4EE'/>`
  const rnd = seeded(53)
  for (let x = 70; x < W; x += 54) s += `<line x1='${x}' y1='0' x2='${x}' y2='${H}' stroke='#26262B' stroke-width='1' opacity='0.05'/>`
  for (let y = 70; y < H; y += 54) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='#26262B' stroke-width='1' opacity='0.05'/>`
  s += `<rect x='56' y='56' width='968' height='1238' fill='#FFFFFF' stroke='#EC4899' stroke-width='3' stroke-dasharray='14 10'/>`
  s += `<rect x='56' y='56' width='968' height='14' fill='#EC4899'/>`
  // 左：立绘展示区（淡粉圆 + 地面线 + 身高刻度尺）
  s += `<circle cx='318' cy='560' r='252' fill='#FDE7F1'/><circle cx='318' cy='560' r='252' fill='none' stroke='#EC4899' stroke-width='3' stroke-dasharray='10 9' opacity='0.65'/>`
  s += `<line x1='96' y1='1016' x2='560' y2='1016' stroke='#26262B' stroke-width='4'/>`
  for (let i = 0; i <= 8; i++) {
    const y = 1016 - i * 102
    s += `<line x1='88' y1='${y}' x2='${i % 2 ? 112 : 128}' y2='${y}' stroke='#26262B' stroke-width='3'/><text x='66' y='${y + 7}' font-family='monospace' font-size='21' fill='#26262B' opacity='0.55' text-anchor='end'>${i * 20}</text>`
  }
  s += `<ellipse cx='330' cy='1024' rx='190' ry='24' fill='#26262B' opacity='0.12'/>`
  s += placeGirl({ hair: '#7A4A2E', hairDark: '#5B3620', eye: '#B8503F', top: '#F2C230', topDark: '#2E3A67', skirt: '#2E3A67', accent: '#EC4899', style: 'pony', outfit: 'jacket', arm: 'wave', mouth: 'open' }, 330, 1030, 860)
  // 胶片相机挂胸前（喜好道具）
  s += `<path d='M286 566 L330 640 L374 566' stroke='#5B3620' stroke-width='8' fill='none'/><g><rect x='282' y='636' width='96' height='66' rx='12' fill='#26262B'/><rect x='282' y='636' width='96' height='18' fill='#8E93A8'/><circle cx='330' cy='676' r='22' fill='#3E6396'/><circle cx='330' cy='676' r='12' fill='#0B1B3A'/><circle cx='322' cy='668' r='5' fill='#FFFFFF'/><circle cx='362' cy='646' r='6' fill='#EC4899'/></g>`
  // 右上：三张表情小图（同一角色头，表情各异——用小圆框+简化脸）
  const face = (cx: number, cy: number, kind: number) => {
    let g = `<circle cx='${cx}' cy='${cy}' r='74' fill='#FFF6E8' stroke='#26262B' stroke-width='3.5'/>`
    g += `<path d='M${cx - 74} ${cy + 6} C${cx - 78} ${cy - 66} ${cx - 30} ${cy - 84} ${cx} ${cy - 84} C${cx + 30} ${cy - 84} ${cx + 78} ${cy - 66} ${cx + 74} ${cy + 6} C${cx + 56} ${cy - 34} ${cx + 40} ${cy - 30} ${cx + 28} ${cy - 8} C${cx + 16} ${cy - 34} ${cx - 16} ${cy - 34} ${cx - 28} ${cy - 8} C${cx - 40} ${cy - 30} ${cx - 56} ${cy - 34} ${cx - 74} ${cy + 6} Z' fill='#7A4A2E'/>`
    if (kind === 0) g += `<path d='M${cx - 44} ${cy + 16} Q${cx - 28} ${cy + 2} ${cx - 12} ${cy + 16} M${cx + 12} ${cy + 16} Q${cx + 28} ${cy + 2} ${cx + 44} ${cy + 16}' stroke='#33202A' stroke-width='7' fill='none' stroke-linecap='round'/><path d='M${cx - 16} ${cy + 42} Q${cx} ${cy + 60} ${cx + 16} ${cy + 42} Q${cx} ${cy + 50} ${cx - 16} ${cy + 42} Z' fill='#A63D4E'/>`
    else if (kind === 1) g += `<circle cx='${cx - 28}' cy='${cy + 14}' r='9' fill='#33202A'/><circle cx='${cx + 28}' cy='${cy + 14}' r='9' fill='#33202A'/><ellipse cx='${cx}' cy='${cy + 46}' rx='11' ry='14' fill='#A63D4E'/>`
    else g += `<path d='M${cx - 44} ${cy + 12} h32 M${cx + 12} ${cy + 12} h32' stroke='#33202A' stroke-width='7' stroke-linecap='round'/><path d='M${cx - 14} ${cy + 48} Q${cx} ${cy + 40} ${cx + 14} ${cy + 48}' stroke='#A63D4E' stroke-width='6' fill='none' stroke-linecap='round'/><path d='M${cx + 46} ${cy - 44} q10 16 0 28 q-10 -12 0 -28' fill='#9FD8EF'/>`
    g += `<ellipse cx='${cx - 46}' cy='${cy + 36}' rx='15' ry='8' fill='#F6A5B8' opacity='0.7'/><ellipse cx='${cx + 46}' cy='${cy + 36}' rx='15' ry='8' fill='#F6A5B8' opacity='0.7'/>`
    return g
  }
  s += face(660, 560, 0) + face(830, 560, 1) + face(660, 724, 2)
  s += `<text x='574' y='470' font-family='monospace' font-size='22' letter-spacing='4' fill='#EC4899'>EXPRESSIONS</text>`
  // 色卡条（右下）
  const swatches = ['#7A4A2E', '#F2C230', '#2E3A67', '#EC4899', '#FFE3D0']
  swatches.forEach((c, i) => {
    s += `<rect x='${812 + (i % 3) * 66}' y='${664 + Math.floor(i / 3) * 66}' width='54' height='54' rx='9' fill='${c}' stroke='#26262B' stroke-width='2.5'/>`
  })
  s += `<text x='812' y='646' font-family='monospace' font-size='22' letter-spacing='4' fill='#EC4899'>COLOR</text>`
  // 底部道具小图：波子汽水 + 星图卷轴
  s += `<g><path d='M880 1080 h44 l10 40 v120 q0 22 -22 22 h-20 q-22 0 -22 -22 v-120 Z' fill='#BFE3EA'/><rect x='884' y='1058' width='36' height='26' rx='6' fill='#EC4899'/><circle cx='902' cy='1146' r='17' fill='#FFFFFF' opacity='0.9'/><path d='M882 1206 q20 -14 40 0' stroke='#7FB6C4' stroke-width='6' fill='none'/></g>`
  s += `<g transform='rotate(-7 730 1160)'><rect x='646' y='1096' width='168' height='118' rx='10' fill='#16305E'/><circle cx='730' cy='1155' r='34' fill='none' stroke='#FBBF24' stroke-width='4'/><path d='M730 1121 v68 M696 1155 h68' stroke='#FBBF24' stroke-width='3' opacity='0.7'/>${spark(730, 1155, 20, '#FBBF24')}${stars(160, 110, 14, 61).replace(/cx='([\d.]+)' cy='([\d.]+)'/g, (_m, a, b) => `cx='${r1(654 + parseFloat(a))}' cy='${r1(1104 + parseFloat(b))}'`)}</g>`
  for (let i = 0; i < 16; i++) s += spark(120 + rnd() * 840, 140 + rnd() * 1080, 8 + rnd() * 10, '#EC4899', 0.5)
  return uri(W, H, s)
}

// ── 4. acg-shoujo-tone（1080×1920）：少女漫画页，双麻花少女抱情书 ──
export function shoujoToneArt(): string {
  const W = 1080, H = 1920
  let s = `<rect width='${W}' height='${H}' fill='#FDF2F8'/>`
  // 网点纸：pattern 平铺两层（大网点斜带 + 细网点顶带）
  const rnd = seeded(67)
  s += `<defs><pattern id='tone1' width='34' height='34' patternUnits='userSpaceOnUse'><circle cx='8' cy='8' r='4.6' fill='#F472B6' opacity='0.32'/><circle cx='25' cy='25' r='4.6' fill='#F472B6' opacity='0.32'/></pattern><pattern id='tone2' width='26' height='26' patternUnits='userSpaceOnUse'><circle cx='7' cy='7' r='2.8' fill='#F9A8D4' opacity='0.45'/><circle cx='20' cy='20' r='2.8' fill='#F9A8D4' opacity='0.45'/></pattern></defs>`
  s += `<rect x='-60' y='540' width='1200' height='660' fill='url(#tone1)' transform='rotate(-7 540 870)'/>`
  s += `<rect x='0' y='60' width='1080' height='360' fill='url(#tone2)'/>`
  // 集中线（少女漫画放射线，中心在少女脸部）
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2 + rnd() * 0.06
    const r0 = 430 + rnd() * 90, r1v = 980
    s += `<line x1='${r1(500 + Math.cos(a) * r0)}' y1='${r1(760 + Math.sin(a) * r0)}' x2='${r1(500 + Math.cos(a) * r1v)}' y2='${r1(760 + Math.sin(a) * r1v)}' stroke='#E87A9E' stroke-width='${r1(2 + rnd() * 3)}' opacity='0.4'/>`
  }
  // 大圆框景
  s += `<circle cx='500' cy='800' r='428' fill='#FFF9FB' stroke='#500724' stroke-width='4'/>`
  s += `<circle cx='500' cy='800' r='398' fill='none' stroke='#F472B6' stroke-width='2.5' stroke-dasharray='9 9'/>`
  // 玫瑰花丛（圆框四周）
  const rose = (x: number, y: number, r: number, c: string) => {
    let g = `<path d='M${x} ${y + r} q-34 8 -44 36 q30 6 44 -14 Z M${x} ${y + r} q34 8 44 36 q-30 6 -44 -14 Z' fill='#7FA36B'/>`
    for (let i = 0; i < 6; i++) {
      const a = i * 60 * Math.PI / 180
      g += `<circle cx='${r1(x + Math.cos(a) * r * 0.55)}' cy='${r1(y + Math.sin(a) * r * 0.55)}' r='${r1(r * 0.52)}' fill='${c}'/>`
    }
    g += `<circle cx='${x}' cy='${y}' r='${r1(r * 0.5)}' fill='${c}'/><path d='M${r1(x - r * 0.3)} ${y} a${r1(r * 0.3)} ${r1(r * 0.3)} 0 1 1 ${r1(r * 0.6)} 0 a${r1(r * 0.17)} ${r1(r * 0.17)} 0 1 0 ${r1(-r * 0.34)} 0' stroke='#A63D5E' stroke-width='${r1(r * 0.11)}' fill='none'/>`
    return g
  }
  s += rose(128, 470, 62, '#F28BA8') + rose(210, 372, 44, '#F6B8C8') + rose(896, 1050, 66, '#F28BA8') + rose(806, 1160, 46, '#F6B8C8') + rose(118, 1120, 50, '#F6B8C8')
  for (let i = 0; i < 22; i++) s += flower(60 + rnd() * 960, 300 + rnd() * 1050, 13 + rnd() * 15, i % 2 ? '#FBCFE8' : '#F9A8D4', '#FFF3C9')
  // 少女半身（放大裁切，抱情书）
  s += `<clipPath id='circ'><circle cx='500' cy='800' r='424'/></clipPath><g clip-path='url(#circ)'>`
  s += `<rect x='72' y='372' width='856' height='856' fill='#FFF0F5'/>`
  s += placeGirl({ hair: '#5B3620', hairDark: '#3E2415', eye: '#8A4A2E', top: '#FFFFFF', topDark: '#7A3B5E', skirt: '#7A3B5E', accent: '#E87A9E', style: 'braid', outfit: 'sailor', arm: 'hold', mouth: 'small' }, 500, 1660, 1420)
  s += `</g>`
  // 情书信封（胸前前景）
  s += `<g transform='rotate(-6 500 1130)'><rect x='372' y='1046' width='256' height='168' rx='12' fill='#FFFFFF' stroke='#500724' stroke-width='4'/><path d='M372 1058 L500 1150 L628 1058' fill='none' stroke='#F472B6' stroke-width='5'/><path d='M500 1188 c-26 -30 -64 -8 -52 18 c8 18 34 30 52 42 c18 -12 44 -24 52 -42 c12 -26 -26 -48 -52 -18 Z' fill='#E84A6E'/></g>`
  // 对话气泡（文字槽位叠在上面）
  s += `<g><circle cx='838' cy='356' r='138' fill='#FFFFFF' stroke='#500724' stroke-width='4'/><circle cx='724' cy='472' r='30' fill='#FFFFFF' stroke='#500724' stroke-width='4'/><circle cx='676' cy='528' r='16' fill='#FFFFFF' stroke='#500724' stroke-width='3.5'/></g>`
  for (let i = 0; i < 18; i++) s += spark(70 + rnd() * 940, 240 + rnd() * 1250, 10 + rnd() * 14, '#F472B6', 0.75)
  return uri(W, H, s)
}

// ── 5. acg-kawaii-pastel（1080×1920）：贴纸风 Q 版少女抱草莓芭菲 ──
export function kawaiiPastelArt(): string {
  const W = 1080, H = 1920
  let s = `<rect width='${W}' height='${H}' fill='#FCE7F3'/>`
  const rnd = seeded(71)
  for (let row = 0; row < 19; row++) for (let col = 0; col < 11; col++)
    s += `<circle cx='${50 + col * 104 + (row % 2) * 52}' cy='${50 + row * 104}' r='9' fill='#FFFFFF' opacity='0.55'/>`
  // 甜品店遮阳棚（顶部条纹）
  for (let i = 0; i < 9; i++) {
    const x = i * 120
    s += `<path d='M${x} 0 h120 v150 q-30 44 -60 0 q-30 44 -60 0 Z' fill='${i % 2 ? '#FFFFFF' : '#F9A8D4'}'/>`
  }
  s += `<rect y='0' width='${W}' height='26' fill='#DB2777'/>`
  s += cloud(40, 420, 0.9, '#FFFFFF', '#FBCFE8', 0.95) + cloud(790, 330, 0.75, '#FFFFFF', '#FBCFE8', 0.9) + cloud(120, 1240, 0.7, '#FFFFFF', '#FBCFE8', 0.8)
  // 大贴纸圆（白描边 + 虚线缝边）
  s += `<circle cx='540' cy='900' r='404' fill='#FFFFFF'/><circle cx='540' cy='900' r='368' fill='#FFF5F9'/><circle cx='540' cy='900' r='368' fill='none' stroke='#F9A8D4' stroke-width='6' stroke-dasharray='16 13'/>`
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, rr = 250 + rnd() * 100
    s += flower(540 + Math.cos(a) * rr, 900 + Math.sin(a) * rr, 14 + rnd() * 12, '#FBCFE8', '#FDE68A')
  }
  // Q 版少女：大头短身（放大立绘裁切至圆内，草莓帽另画）
  s += `<clipPath id='kc'><circle cx='540' cy='900' r='364'/></clipPath><g clip-path='url(#kc)'>`
  s += placeGirl({ hair: '#8A4A5E', hairDark: '#65344A', eye: '#B83A5E', top: '#FFFFFF', topDark: '#DB2777', skirt: '#F9A8D4', accent: '#DB2777', style: 'twin', outfit: 'dress', arm: 'hold', mouth: 'open' }, 540, 1560, 1180)
  s += `</g>`
  // 草莓帽（压在头顶）
  s += `<g transform='rotate(-8 540 470)'><path d='M428 486 C428 396 486 348 540 348 C594 348 652 396 652 486 C596 458 484 458 428 486 Z' fill='#E84A6E'/>`
  for (const [x, y] of [[486, 420], [540, 402], [594, 420], [512, 452], [568, 452]] as const)
    s += `<ellipse cx='${x}' cy='${y}' rx='8' ry='13' fill='#FDE68A'/>`
  s += `<path d='M540 352 q-8 -44 26 -62 q10 34 -12 58 q36 -22 62 -6 q-20 30 -52 26 q-14 8 -24 -16 Z' fill='#5C9A5E'/></g>`
  // 巨型草莓芭菲（前景抱在胸前）
  s += `<g><path d='M424 1058 h232 l-34 216 q-4 30 -34 30 h-96 q-30 0 -34 -30 Z' fill='#DFF3F8' opacity='0.92'/><path d='M436 1120 h208 l-24 154 h-160 Z' fill='#F9A8D4'/><path d='M446 1196 h188 l-14 78 h-160 Z' fill='#F472B6'/>`
  s += `<path d='M424 1058 q10 -66 62 -58 q6 -48 54 -48 q48 0 54 48 q52 -8 62 58 q-116 30 -232 0 Z' fill='#FFFFFF'/>`
  s += `<path d='M540 838 c-34 0 -54 26 -48 58 c5 28 30 52 48 66 c18 -14 43 -38 48 -66 c6 -32 -14 -58 -48 -58 Z' fill='#E84A6E'/>`
  for (const [x, y] of [[518, 884], [548, 876], [532, 916], [562, 908]] as const) s += `<ellipse cx='${x}' cy='${y}' rx='6' ry='10' fill='#FDE68A'/>`
  s += `<path d='M540 842 q0 -30 24 -44 M540 842 q-26 -18 -46 -8 q14 24 40 22' stroke='#5C9A5E' stroke-width='11' fill='none' stroke-linecap='round'/>`
  s += `<path d='M612 1020 L700 842' stroke='#DB2777' stroke-width='17' stroke-linecap='round'/><path d='M636 966 l26 12 M662 908 l26 12' stroke='#FFFFFF' stroke-width='10' stroke-linecap='round'/>`
  s += `<rect x='512' y='1304' width='56' height='44' fill='#BFE3EA'/><ellipse cx='540' cy='1362' rx='96' ry='17' fill='#BFE3EA'/></g>`
  // 贴纸小物：爱心、星、糖果、樱桃（SVG 路径）
  const heart = (x: number, y: number, k: number, c: string) =>
    `<path d='M${x} ${y + 34 * k} C${x - 52 * k} ${y - 6 * k} ${x - 30 * k} ${y - 46 * k} ${x} ${y - 20 * k} C${x + 30 * k} ${y - 46 * k} ${x + 52 * k} ${y - 6 * k} ${x} ${y + 34 * k} Z' fill='${c}' stroke='#FFFFFF' stroke-width='${7 * k}'/>`
  s += heart(150, 720, 1.1, '#F472B6') + heart(932, 820, 0.85, '#E84A6E') + heart(884, 1246, 0.7, '#F9A8D4')
  s += spark(196, 1020, 44, '#F2C230') + spark(918, 560, 36, '#F2C230') + spark(150, 1400, 30, '#F472B6')
  s += `<g><circle cx='176' cy='1560' r='46' fill='#E84A6E'/><circle cx='252' cy='1596' r='40' fill='#DB2777'/><path d='M176 1520 q30 -66 92 -84 M252 1560 q8 -70 16 -124' stroke='#5C9A5E' stroke-width='10' fill='none' stroke-linecap='round'/><path d='M268 436 q44 -30 84 -12 q-24 40 -70 36 Z' fill='#5C9A5E' transform='translate(0 1000)'/><ellipse cx='158' cy='1544' rx='15' ry='10' fill='#FFFFFF' opacity='0.75' transform='rotate(-24 158 1544)'/></g>`
  for (let i = 0; i < 30; i++) s += petal(60 + rnd() * 960, 260 + rnd() * 1450, 0.5 + rnd() * 0.6, rnd() * 360, '#FBCFE8', 0.8)
  return uri(W, H, s)
}

// ── 6. acg-sakura-poster（1080×1920）：樱花树下少女伸手接花瓣，河堤与校门 ──
export function sakuraPosterArt(): string {
  const W = 1080, H = 1920
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#9FD3EE'/><stop offset='0.6' stop-color='#D8EEF8'/><stop offset='1' stop-color='#FDE7F1'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  s += `<circle cx='880' cy='250' r='86' fill='#FFF3C9'/><circle cx='880' cy='250' r='64' fill='#FDE68A'/>`
  s += cloud(30, 330, 1.0, '#FFFFFF', '#D8EEF8', 0.95) + cloud(620, 470, 0.8, '#FFFFFF', '#FBCFE8', 0.85)
  s += bird(240, 240, 0.9, '#4A6B8A') + bird(340, 300, 0.65, '#4A6B8A')
  // 远景：教学楼与钟楼（左）、河面（中下）
  s += `<g><rect x='40' y='900' width='330' height='250' fill='#F3E9D8'/><path d='M24 900 L205 820 L386 900 Z' fill='#8A5A6B'/>`
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++)
    s += `<rect x='${70 + c * 60}' y='${936 + r * 68}' width='38' height='46' fill='#9FD3EE'/>`
  s += `<rect x='168' y='700' width='74' height='140' fill='#F3E9D8'/><path d='M156 700 L205 636 L254 700 Z' fill='#8A5A6B'/><circle cx='205' cy='744' r='26' fill='#FFFFFF' stroke='#8A5A6B' stroke-width='5'/><path d='M205 744 v-17 M205 744 l13 8' stroke='#500724' stroke-width='5' stroke-linecap='round'/></g>`
  s += `<path d='M0 1330 Q360 1270 720 1320 T1080 1300 L1080 1560 L0 1560 Z' fill='#A8D8EA'/>`
  const rnd = seeded(83)
  for (let i = 0; i < 42; i++) s += `<rect x='${r1(rnd() * 1020)}' y='${r1(1346 + rnd() * 180)}' width='${r1(34 + rnd() * 80)}' height='6' rx='3' fill='#FFFFFF' opacity='${r1(0.35 + rnd() * 0.5)}'/>`
  for (let i = 0; i < 22; i++) s += petal(rnd() * W, 1350 + rnd() * 180, 0.55 + rnd() * 0.6, rnd() * 360, '#F9A8D4', 0.85)
  // 河堤草地 + 小路
  s += `<path d='M0 1560 Q540 1490 1080 1560 L1080 1920 L0 1920 Z' fill='#8FBF7A'/>`
  s += `<path d='M0 1700 Q540 1630 1080 1700 L1080 1920 L0 1920 Z' fill='#6FA35E'/>`
  s += `<path d='M430 1920 L540 1580 L640 1580 L820 1920 Z' fill='#EAD9BC'/>`
  for (let i = 0; i < 12; i++) s += grass(60 + rnd() * 960, 1660 + rnd() * 230, 54 + rnd() * 40, i % 2 ? '#5C8A4E' : '#7FA36B', 900 + i * 13)
  // 樱花大树（右，树干斜伸，树冠占上半右）
  s += `<path d='M884 1620 C860 1380 900 1180 840 980 C800 850 820 740 900 660 L956 700 C896 790 886 890 916 1010 C956 1170 946 1400 972 1620 Z' fill='#5B4034'/>`
  s += `<path d='M884 1020 C760 930 640 900 500 920 M900 860 C790 760 660 720 520 740 M930 760 C1020 690 1060 620 1070 540' stroke='#5B4034' stroke-width='34' fill='none' stroke-linecap='round'/>`
  const canopy: Array<[number, number, number]> = [[760, 560, 250], [520, 640, 205], [950, 430, 215], [330, 730, 150], [640, 420, 185], [880, 680, 190], [450, 520, 150]]
  for (const [cx, cy, r] of canopy) {
    for (let i = 0; i < 8; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * r * 0.66
      s += `<circle cx='${r1(cx + Math.cos(a) * d)}' cy='${r1(cy + Math.sin(a) * d * 0.8)}' r='${r1(r * (0.3 + rnd() * 0.28))}' fill='${rnd() > 0.42 ? '#F9C6DA' : '#F6A8C4'}' opacity='${r1(0.85 + rnd() * 0.15)}'/>`
    }
  }
  for (let i = 0; i < 30; i++) {
    const c = canopy[i % canopy.length]
    s += flower(c[0] + (rnd() - 0.5) * c[2] * 1.5, c[1] + (rnd() - 0.5) * c[2] * 1.15, 15 + rnd() * 13, '#FDE7F1', '#F2C230')
  }
  // 少女（中左偏下，伸手接瓣，书包）
  s += `<ellipse cx='470' cy='1796' rx='215' ry='30' fill='#4E7A42' opacity='0.55'/>`
  s += placeGirl({ hair: '#3E2A3A', hairDark: '#2A1C28', eye: '#7A3B4E', top: '#FFFFFF', topDark: '#3E5A8A', skirt: '#3E5A8A', accent: '#E84A6E', style: 'bob', outfit: 'sailor', arm: 'reach', mouth: 'open' }, 470, 1806, 880)
  // 书包（背侧露出）
  s += `<g><rect x='286' y='1266' width='104' height='150' rx='26' fill='#B8503F'/><rect x='286' y='1266' width='104' height='52' rx='26' fill='#8F3B2E'/><rect x='318' y='1340' width='40' height='34' rx='8' fill='#F2C230'/></g>`
  // 飘落花瓣雨
  for (let i = 0; i < 62; i++) s += petal(rnd() * W, 380 + rnd() * 1420, 0.55 + rnd() * 0.95, rnd() * 360, i % 3 ? '#F9C6DA' : '#F28BA8', 0.92)
  return uri(W, H, s)
}

// ── 7. hy-anime-sky（1080×1440）：少女乘纸飞机穿云，围巾飞扬 ──
export function animeSkyArt(): string {
  const W = 1080, H = 1440
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#12305E'/><stop offset='0.5' stop-color='#3E6396'/><stop offset='0.82' stop-color='#E8875B'/><stop offset='1' stop-color='#F6B26B'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  s += stars(W, 520, 90, 97)
  s += `<circle cx='838' cy='1010' r='210' fill='#FFB86B' opacity='0.35'/><circle cx='838' cy='1010' r='132' fill='#FFD98A'/>`
  const rnd = seeded(101)
  // 云海三层
  s += cloud(-60, 560, 1.5, '#F2C4A8', '#C97E6B', 0.75) + cloud(640, 430, 1.2, '#E8B4C4', '#B87A96', 0.7)
  s += cloud(80, 1180, 1.7, '#FFE9D6', '#E8A87E', 0.95) + cloud(560, 1260, 1.9, '#FFF3E6', '#E8A87E', 0.98) + cloud(-120, 1340, 1.6, '#FFE9D6', '#D98E66', 1)
  for (let i = 0; i < 14; i++) s += cloud(rnd() * 900, 1080 + rnd() * 300, 0.55 + rnd() * 0.7, '#FFF3E6', '#E8A87E', 0.85)
  s += bird(180, 300, 1, '#12305E') + bird(300, 372, 0.75, '#12305E') + bird(920, 240, 0.85, '#12305E')
  // 速度线
  for (let i = 0; i < 16; i++) {
    const y = 620 + rnd() * 520, x = rnd() * 300, len = 120 + rnd() * 220
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + len)}' y2='${r1(y - len * 0.18)}' stroke='#FFFFFF' stroke-width='${r1(3 + rnd() * 4)}' stroke-linecap='round' opacity='${r1(0.25 + rnd() * 0.4)}'/>`
  }
  // 纸飞机（大，斜向右上）：机翼两面 + 折痕 + 阴影面
  s += `<g><path d='M150 1010 L930 640 L560 1090 Z' fill='#FFFFFF'/><path d='M150 1010 L930 640 L470 920 Z' fill='#EAF2FA'/><path d='M470 920 L930 640 L560 1090 L520 1010 Z' fill='#C9DCEC'/><path d='M150 1010 L470 920 L520 1010 L360 1120 Z' fill='#DCE9F4'/><path d='M150 1010 L930 640' stroke='#9FB8CC' stroke-width='6'/><path d='M470 920 L930 640' stroke='#9FB8CC' stroke-width='5'/></g>`
  // 少女坐在机身上（半身露出，围巾向后飘）
  s += `<path d='M470 700 C350 660 240 690 130 780 C240 776 330 806 430 790 C380 830 300 850 210 846 C330 896 470 860 540 780 Z' fill='#E84A6E'/>`
  s += `<path d='M470 700 C350 660 240 690 130 780' stroke='#B83A5E' stroke-width='8' fill='none'/>`
  s += placeGirl({ hair: '#6B3A2E', hairDark: '#4A261C', eye: '#8A4A2E', top: '#F2C230', topDark: '#C98B1E', skirt: '#3E5A8A', accent: '#E84A6E', style: 'pony', outfit: 'hoodie', arm: 'wave', mouth: 'open' }, 540, 1210, 760)
  // 机翼前缘压住下半身（坐姿感）
  s += `<path d='M330 1010 L930 640 L560 1090 L430 1096 Z' fill='#FFFFFF'/><path d='M330 1010 L930 640' stroke='#9FB8CC' stroke-width='6'/><path d='M470 920 L930 640 L560 1090 Z' fill='#EAF2FA' opacity='0.65'/>`
  // 小纸飞机群
  const miniPlane = (x: number, y: number, k: number, op: number) =>
    `<g opacity='${op}' transform='translate(${x} ${y}) scale(${k})'><path d='M0 30 L110 0 L52 52 Z' fill='#FFFFFF'/><path d='M0 30 L110 0 L40 34 Z' fill='#C9DCEC'/></g>`
  s += miniPlane(120, 520, 0.9, 0.9) + miniPlane(830, 470, 0.7, 0.8) + miniPlane(700, 300, 0.5, 0.65) + miniPlane(220, 1180, 0.8, 0.85)
  for (let i = 0; i < 18; i++) s += spark(rnd() * W, 200 + rnd() * 900, 8 + rnd() * 11, '#FFD98A', 0.8)
  return uri(W, H, s)
}

// ── 像素精灵：字符图 + 调色板，合并同色横向连段 ─────────────────────
function pixelSprite(rows: string[], palette: Record<string, string>, x: number, y: number, px: number): string {
  let s = ''
  rows.forEach((row, ry) => {
    let run = '', start = 0
    for (let cx = 0; cx <= row.length; cx++) {
      const ch = cx < row.length ? row[cx] : '.'
      if (ch !== run) {
        if (run && run !== '.' && palette[run])
          s += `<rect x='${r1(x + start * px)}' y='${r1(y + ry * px)}' width='${r1((cx - start) * px)}' height='${r1(px)}' fill='${palette[run]}'/>`
        run = ch; start = cx
      }
    }
  })
  return s
}
const FARMER = [
  '....hhhhhh......', '..hhhhhhhhhh....', '.hhhhhhhhhhhh...', '.hhssssssssh....',
  '..ssessess......', '..ssssssss......', '...ssssss.......', '..tttttttt......',
  '.sttttttttts....', '.sttwwwwttts....', '..tttttttt......', '..pppppppp......',
  '..ppp..ppp......', '..ppp..ppp......', '..bbb..bbb......', '.bbbb..bbbb.....',
]
const RUNNER = [
  '.....hhhh.......', '...hhhhhhhh.....', '..hhssssss......', '..ssesss........',
  '...sssss........', '..rrrrrr...a....', '.srrrrrrss......', '...rrrr.........',
  '..nnnnnn........', '.nnn..nnn.......', 'nn......nnn.....', 'b........bbb....',
]
const SLIME = [
  '....gggggg......', '..gggggggggg....', '.ggwwggggwwg....', '.gweeggggeeg....',
  'gggggggggggggg..', 'gggggggggggggg..', '.gggggggggggg...',
]

// ── 8. hy-game-indie（1920×1080）：像素农场游戏画面（小屋/作物/角色/HUD） ──
export function gameIndieArt(): string {
  const W = 1920, H = 1080
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2A3A6B'/><stop offset='0.55' stop-color='#7A5A8A'/><stop offset='1' stop-color='#F2A65A'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  s += stars(1200, 380, 60, 107)
  s += `<circle cx='1640' cy='300' r='104' fill='#FFD98A'/><circle cx='1640' cy='300' r='82' fill='#FFE9B0'/>`
  s += cloud(1080, 260, 1.1, '#F2C4A8', '#C97E6B', 0.85) + cloud(300, 180, 0.9, '#E8B4C4', '#B87A96', 0.7)
  // 像素山三层（方块锯齿）
  const pixelHill = (baseY: number, amp: number, color: string, seed: number, op = 1) => {
    const rnd = seeded(seed); let d = `M0 ${H} L0 ${baseY}`
    for (let x = 0; x < W; x += 64) {
      const y = baseY - Math.abs(Math.sin(x / 340 + seed)) * amp - rnd() * 40
      d += ` L${x} ${r1(y)} L${x + 64} ${r1(y)}`
    }
    return `<path d='${d} L${W} ${H} Z' fill='${color}' opacity='${op}'/>`
  }
  s += pixelHill(620, 190, '#4A4468', 3, 0.85)
  s += pixelHill(720, 150, '#3E5A4E', 7)
  // 地面像素砖
  s += `<rect y='800' width='${W}' height='280' fill='#4E7A42'/>`
  const rnd = seeded(113)
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(rnd() * 60) * 32, y = 800 + Math.floor(rnd() * 9) * 32
    s += `<rect x='${x}' y='${y}' width='32' height='32' fill='${rnd() > 0.5 ? '#5C8A4E' : '#426B38'}' opacity='0.8'/>`
  }
  s += `<rect y='800' width='${W}' height='18' fill='#7FA36B'/>`
  // 小屋（右，像素风：屋顶/墙/门窗/烟囱炊烟/灯笼）
  s += `<g><rect x='1330' y='560' width='420' height='270' fill='#EAD9BC'/>`
  for (let i = 0; i < 7; i++) s += `<rect x='${1330 + i * 60}' y='560' width='8' height='270' fill='#D8C4A0'/>`
  s += `<path d='M1286 576 L1540 408 L1794 576 L1720 576 L1540 462 L1360 576 Z' fill='#B8503F'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${1330 + i * 72} ${552 - Math.abs(i - 2.5) * 26} l44 -30' stroke='#8F3B2E' stroke-width='10'/>`
  s += `<rect x='1660' y='430' width='54' height='110' fill='#8A7A63'/><rect x='1650' y='418' width='74' height='22' fill='#6E5F4B'/>`
  for (let i = 0; i < 5; i++) s += `<circle cx='${1687 + i * 16}' cy='${386 - i * 42}' r='${20 + i * 9}' fill='#FFFFFF' opacity='${r1(0.75 - i * 0.13)}'/>`
  s += `<rect x='1496' y='660' width='92' height='170' rx='40' fill='#7A4E2C'/><circle cx='1566' cy='748' r='9' fill='#F2C230'/>`
  s += `<rect x='1376' y='630' width='84' height='84' fill='#FFD98A'/><path d='M1376 672 h84 M1418 630 v84' stroke='#7A4E2C' stroke-width='9'/><rect x='1624' y='630' width='84' height='84' fill='#FFD98A'/><path d='M1624 672 h84 M1666 630 v84' stroke='#7A4E2C' stroke-width='9'/>`
  s += `<rect x='1366' y='714' width='104' height='22' fill='#B8503F'/><rect x='1614' y='714' width='104' height='22' fill='#B8503F'/>`
  for (let i = 0; i < 6; i++) s += flower(1386 + i * 17, 708, 11, '#F28BA8', '#FFF3C9') + flower(1634 + i * 17, 708, 11, '#F2C230', '#FFF3C9')
  s += `<path d='M1330 830 h420 l30 44 h-480 Z' fill='#C9B48A'/></g>`
  // 栅栏 + 作物田（右下，星穗麦浪）
  for (let x = 1050; x < 1330; x += 56) s += `<rect x='${x}' y='856' width='16' height='86' fill='#A96F38'/><path d='M${x} 856 l8 -18 l8 18 Z' fill='#A96F38'/>`
  s += `<rect x='1042' y='884' width='300' height='13' fill='#8A5A34'/><rect x='1042' y='918' width='300' height='13' fill='#8A5A34'/>`
  for (let r = 0; r < 3; r++) {
    s += `<path d='M${1080 + r * 26} ${1010 - r * 6} L${1860 - r * 40} ${1010 - r * 6} L${1900 - r * 40} ${1052 - r * 6} L${1040 + r * 26} ${1052 - r * 6} Z' fill='#5D3A20' opacity='${r1(0.55 + r * 0.18)}'/>`
    for (let i = 0; i < 15; i++) {
      const x = 1110 + i * 50 + r * 18, y = 1006 - r * 8
      s += `<path d='M${x} ${y} v-52 M${x} ${y - 34} q-18 -14 -20 -34 M${x} ${y - 34} q18 -14 20 -34' stroke='#E8B33D' stroke-width='7' fill='none' stroke-linecap='round'/>${spark(x, y - 62, 13, '#FFD98A')}`
    }
  }
  // 像素松树群（中景）
  const pixelPine = (x: number, groundY: number, k: number, c1: string, c2: string) => {
    let g = `<rect x='${x - 11 * k}' y='${groundY - 60 * k}' width='${22 * k}' height='${60 * k}' fill='#5D3A20'/>`
    for (let i = 0; i < 4; i++) {
      const w = (150 - i * 30) * k, y = groundY - (60 + i * 52) * k
      g += `<path d='M${r1(x - w / 2)} ${r1(y)} h${r1(w)} l${r1(-w * 0.16)} ${r1(-44 * k)} h${r1(-w * 0.68)} Z' fill='${i % 2 ? c2 : c1}'/>`
    }
    return g
  }
  s += pixelPine(1020, 840, 1.15, '#2E5A42', '#3E7355') + pixelPine(1150, 860, 0.85, '#2E5A42', '#3E7355') + pixelPine(1830, 850, 1.0, '#2E5A42', '#3E7355')
  // 主角像素小人 + 史莱姆伙伴 + 猫（前景中右）
  s += `<ellipse cx='1180' cy='1006' rx='130' ry='20' fill='#2E4A28' opacity='0.6'/>`
  s += pixelSprite(FARMER, { h: '#F2C230', s: '#FFE3D0', e: '#33202A', t: '#3E8A6B', w: '#FFF6E8', p: '#5B4A7A', b: '#5B3A2A' }, 1090, 762, 15)
  s += pixelSprite(SLIME, { g: '#7FD8A8', w: '#FFFFFF', e: '#1E3A2E' }, 1296, 918, 11)
  // HUD：红心 / 金币 / 体力条（左上，游戏画面感）
  const heartPx = (x: number, y: number, c: string) => pixelSprite(['.xx...xx.', 'xxxx.xxxx', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '...xxx...', '....x....'], { x: c }, x, y, 7)
  s += heartPx(70, 56, '#E84A6E') + heartPx(150, 56, '#E84A6E') + heartPx(230, 56, '#5A4A63')
  s += `<circle cx='352' cy='82' r='27' fill='#F2C230'/><circle cx='352' cy='82' r='19' fill='none' stroke='#C98B1E' stroke-width='6'/><text x='392' y='98' font-family='monospace' font-size='42' font-weight='700' fill='#FFF6E8'>x 128</text>`
  s += `<rect x='70' y='126' width='300' height='26' rx='13' fill='#241E33' opacity='0.75'/><rect x='76' y='132' width='228' height='14' rx='7' fill='#7FD8A8'/>`
  // 萤火光点
  for (let i = 0; i < 34; i++) s += `<circle cx='${r1(700 + rnd() * 1180)}' cy='${r1(560 + rnd() * 420)}' r='${r1(3 + rnd() * 5)}' fill='#FFE9A8' opacity='${r1(0.4 + rnd() * 0.6)}'/>`
  return uri(W, H, s)
}

// ── 9. hy-game-gacha（1080×1350）：五连卡面各有立绘剪影，金光爆卡 ──
export function gameGachaArt(): string {
  const W = 1080, H = 1350
  let s = `<rect width='${W}' height='${H}' fill='#1B1030'/>`
  s += stars(W, 1350, 110, 127, '#F5C542')
  // 金光放射（中心爆卡光束）
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    s += `<path d='M540 880 L${r1(540 + Math.cos(a) * 900)} ${r1(880 + Math.sin(a) * 900)} L${r1(540 + Math.cos(a + 0.09) * 900)} ${r1(880 + Math.sin(a + 0.09) * 900)} Z' fill='#F5C542' opacity='${i % 2 ? 0.1 : 0.05}'/>`
  }
  s += `<circle cx='540' cy='880' r='330' fill='#F5C542' opacity='0.14'/>`
  // 卡面立绘剪影（五种职业：法师/骑士/弓手/女仆/龙娘， bust 剪影+标志物）
  const bust = (cx: number, cy: number, k: number, body: string, hairC: string, kind: number) => {
    let g = `<g transform='translate(${cx} ${cy}) scale(${k})'>`
    g += `<path d='M-58 118 C-52 58 -30 34 0 34 C30 34 52 58 58 118 Z' fill='${body}'/>`
    g += `<circle cx='0' cy='-6' r='42' fill='#FFE3D0'/>`
    g += `<path d='M-44 8 C-48 -44 -22 -66 0 -66 C22 -66 48 -44 44 8 C32 -20 18 -26 10 -6 C4 -28 -4 -28 -10 -6 C-18 -26 -32 -20 -44 8 Z' fill='${hairC}'/>`
    g += `<path d='M-46 -2 C-54 44 -50 84 -38 118 L-20 118 C-28 76 -28 34 -24 2 Z M46 -2 C54 44 50 84 38 118 L20 118 C28 76 28 34 24 2 Z' fill='${hairC}'/>`
    g += `<circle cx='-16' cy='2' r='5.5' fill='#33202A'/><circle cx='16' cy='2' r='5.5' fill='#33202A'/><path d='M-9 22 Q0 30 9 22' stroke='#A63D4E' stroke-width='4.5' fill='none' stroke-linecap='round'/><ellipse cx='-28' cy='16' rx='10' ry='6' fill='#F6A5B8' opacity='0.8'/><ellipse cx='28' cy='16' rx='10' ry='6' fill='#F6A5B8' opacity='0.8'/>`
    if (kind === 0) { // 法师帽 + 法杖
      g += `<path d='M-58 -34 L6 -128 L30 -30 C8 -18 -34 -18 -58 -34 Z' fill='#4A3A7A'/><ellipse cx='-12' cy='-28' rx='62' ry='15' fill='#372A5E'/>${spark(2, -92, 17, '#F5C542')}`
      g += `<path d='M64 118 L84 -58' stroke='#8A5A34' stroke-width='9' stroke-linecap='round'/><circle cx='86' cy='-72' r='19' fill='#9FD8EF'/><circle cx='80' cy='-78' r='6' fill='#FFFFFF'/>`
    } else if (kind === 1) { // 骑士头盔羽 + 剑
      g += `<path d='M-46 -22 a46 46 0 0 1 92 0 l-14 4 a34 34 0 0 0 -64 0 Z' fill='#C9D2DE'/><path d='M0 -68 C26 -96 58 -98 78 -84 C52 -74 30 -58 12 -40 Z' fill='#E84A6E'/>`
      g += `<path d='M-30 52 h60 l-8 66 h-44 Z' fill='#9FB0C4'/><circle cx='0' cy='76' r='13' fill='#F5C542'/>`
      g += `<path d='M66 118 L92 -34 l14 6 L84 118 Z' fill='#E8EEF6'/><rect x='58' y='96' width='44' height='11' fill='#F5C542' transform='rotate(-14 80 100)'/>`
    } else if (kind === 2) { // 弓手兜帽 + 弓
      g += `<path d='M-52 26 C-60 -52 -28 -82 0 -82 C28 -82 60 -52 52 26 L34 26 C40 -34 24 -58 0 -58 C-24 -58 -40 -34 -34 26 Z' fill='#3E7355'/>`
      g += `<path d='M72 -72 C104 -18 104 52 72 108' stroke='#8A5A34' stroke-width='10' fill='none'/><path d='M72 -72 L72 108' stroke='#FFF6E8' stroke-width='3.5'/><path d='M40 18 h56 M96 18 l-16 -9 M96 18 l-16 9' stroke='#E8EEF6' stroke-width='6'/>`
    } else if (kind === 3) { // 女仆头饰 + 托盘
      g += `<path d='M-44 -38 q10 -26 30 -14 q4 -22 28 -12 q18 -10 30 8 q-44 18 -88 18 Z' fill='#FFFFFF'/>`
      g += `<path d='M-26 40 L0 78 L26 40 L40 52 L0 108 L-40 52 Z' fill='#FFFFFF'/><path d='M0 66 L-26 50 q-8 20 2 36 Z M0 66 L26 50 q8 20 -2 36 Z' fill='#E84A6E'/>`
      g += `<ellipse cx='76' cy='66' rx='42' ry='11' fill='#C9D2DE'/><path d='M48 62 a28 24 0 0 1 56 0 Z' fill='#E8EEF6'/><circle cx='76' cy='36' r='7' fill='#F5C542'/>`
    } else { // 龙娘角 + 翼
      g += `<path d='M-38 -44 C-62 -72 -60 -104 -40 -124 C-30 -96 -24 -74 -18 -52 Z M38 -44 C62 -72 60 -104 40 -124 C30 -96 24 -74 18 -52 Z' fill='#F2E3C9'/>`
      g += `<path d='M-52 60 C-104 30 -116 -30 -96 -78 C-76 -44 -56 -34 -40 -40 C-58 -8 -56 28 -38 52 Z' fill='#7A3B5E' opacity='0.92'/><path d='M52 60 C104 30 116 -30 96 -78 C76 -44 56 -34 40 -40 C58 -8 56 28 38 52 Z' fill='#7A3B5E' opacity='0.92'/>`
      g += `<circle cx='0' cy='74' r='16' fill='#E84A6E'/><circle cx='-5' cy='68' r='5' fill='#FFFFFF'/>`
    }
    return g + '</g>'
  }
  // 五张卡（中间最高，两侧递降微旋）
  const cards: Array<[number, number, number, string, string, string, number, boolean]> = [
    // cx, cy, rot, 卡面底, 服装, 发色, 职业, 是否金卡
    [150, 912, -7, '#2A3A5E', '#3E6396', '#2E3A67', 2, false],
    [348, 872, -3.5, '#4A2A3E', '#7A3B5E', '#5B2A44', 3, false],
    [540, 848, 0, '#5E4514', '#8A2E3E', '#F2E3C9', 4, true],
    [732, 872, 3.5, '#2E4A42', '#3E7355', '#2E5A42', 0, false],
    [930, 912, 7, '#3A3A5E', '#5A6B8A', '#E8D8B0', 1, false],
  ]
  for (const [cx, cy, rot, bg, body, hairC, kind, gold] of cards) {
    const w = gold ? 216 : 196, h = gold ? 330 : 300
    s += `<g transform='rotate(${rot} ${cx} ${cy})'>`
    s += `<rect x='${cx - w / 2}' y='${cy - h / 2}' width='${w}' height='${h}' rx='20' fill='${bg}' stroke='${gold ? '#F5C542' : '#8E84AC'}' stroke-width='${gold ? 7 : 4}'/>`
    s += `<rect x='${cx - w / 2 + 14}' y='${cy - h / 2 + 14}' width='${w - 28}' height='${h - 28}' rx='14' fill='none' stroke='${gold ? '#F5C542' : '#FFFFFF'}' stroke-width='2.5' opacity='0.55'/>`
    s += `<clipPath id='gc${kind}'><rect x='${cx - w / 2 + 8}' y='${cy - h / 2 + 8}' width='${w - 16}' height='${h - 70}' rx='16'/></clipPath>`
    s += `<g clip-path='url(#gc${kind})'>${stars(w, h, 16, 200 + kind).replace(/cx='([\d.]+)' cy='([\d.]+)'/g, (_m, a, b) => `cx='${r1(cx - w / 2 + parseFloat(a))}' cy='${r1(cy - h / 2 + parseFloat(b))}'`)}`
    s += bust(cx, cy - 26, gold ? 1.18 : 1.05, body, hairC, kind)
    s += `</g>`
    // 稀有度星（SVG 星形路径排）
    const nStar = gold ? 5 : 4
    for (let i = 0; i < nStar; i++) {
      const sx = cx - (nStar - 1) * 19 + i * 38, sy = cy + h / 2 - 34
      s += `<path d='M${sx} ${sy - 15} l4.5 9.5 l10.5 1.2 l-7.8 7 l2.2 10.3 l-9.4 -5.4 l-9.4 5.4 l2.2 -10.3 l-7.8 -7 l10.5 -1.2 Z' fill='${gold ? '#F5C542' : '#C9D2DE'}'/>`
    }
    s += `</g>`
  }
  // 宝石与金币雨
  const rnd = seeded(131)
  for (let i = 0; i < 26; i++) {
    const x = 40 + rnd() * 1000, y = 560 + rnd() * 700, k = 0.6 + rnd() * 0.9
    if (i % 2) s += `<path d='M${r1(x)} ${r1(y - 22 * k)} L${r1(x + 17 * k)} ${r1(y)} L${r1(x)} ${r1(y + 28 * k)} L${r1(x - 17 * k)} ${r1(y)} Z' fill='${i % 4 === 1 ? '#7FD8EF' : '#F28BA8'}' opacity='0.95'/><path d='M${r1(x - 17 * k)} ${r1(y)} h${r1(34 * k)}' stroke='#FFFFFF' stroke-width='3' opacity='0.7'/>`
    else s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(15 * k)}' fill='#F5C542'/><circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(10 * k)}' fill='none' stroke='#C98B1E' stroke-width='4'/>`
  }
  for (let i = 0; i < 22; i++) s += spark(rnd() * W, 520 + rnd() * 760, 10 + rnd() * 16, '#F5C542', 0.9)
  return uri(W, H, s)
}

// ── 10. hy-game-patch（1080×1920）：新英雄重甲立绘 + 赛季地图背景 ──
export function gamePatchArt(): string {
  const W = 1080, H = 1920
  let s = `<rect width='${W}' height='${H}' fill='#0F1B2D'/>`
  // 赛季地图底纹：等高线 + 河流 + 据点
  const rnd = seeded(139)
  for (let i = 0; i < 9; i++) {
    s += `<ellipse cx='820' cy='620' rx='${180 + i * 105}' ry='${130 + i * 78}' fill='none' stroke='#35D0FF' stroke-width='2.5' opacity='${r1(0.22 - i * 0.02)}'/>`
    s += `<ellipse cx='180' cy='1560' rx='${160 + i * 95}' ry='${115 + i * 70}' fill='none' stroke='#35D0FF' stroke-width='2.5' opacity='${r1(0.18 - i * 0.016)}'/>`
  }
  s += `<path d='M-40 1080 C260 980 380 1180 620 1090 C840 1008 920 1160 1120 1080' stroke='#35D0FF' stroke-width='26' fill='none' opacity='0.16'/>`
  s += `<path d='M-40 1080 C260 980 380 1180 620 1090 C840 1008 920 1160 1120 1080' stroke='#35D0FF' stroke-width='5' fill='none' stroke-dasharray='18 14' opacity='0.5'/>`
  for (const [x, y] of [[180, 860], [900, 420], [820, 1330], [240, 1500]] as const) {
    s += `<circle cx='${x}' cy='${y}' r='30' fill='none' stroke='#FFB03A' stroke-width='5'/><circle cx='${x}' cy='${y}' r='9' fill='#FFB03A'/>`
  }
  s += stars(W, 900, 70, 149, '#BFE9FF')
  // 背后大圆徽 + 斜切色带
  s += `<circle cx='620' cy='1050' r='430' fill='#35D0FF' opacity='0.1'/><circle cx='620' cy='1050' r='430' fill='none' stroke='#35D0FF' stroke-width='4' stroke-dasharray='26 18' opacity='0.55'/>`
  s += `<path d='M0 1620 L1080 1420 L1080 1920 L0 1920 Z' fill='#0A1424'/>`
  s += `<path d='M0 1620 L1080 1420 L1080 1470 L0 1670 Z' fill='#FFB03A'/>`
  // 英雄立绘（本地 640×1080，置于中右）
  let hero = ''
  // 披风
  hero += `<path d='M320 300 C180 380 110 700 150 1080 L300 980 L360 1080 L470 960 L540 1080 C560 700 500 400 380 300 Z' fill='#8A2E3E'/>`
  hero += `<path d='M320 300 C220 420 180 700 200 1000' stroke='#6E2432' stroke-width='16' fill='none' opacity='0.8'/>`
  // 腿甲 + 战靴
  hero += `<path d='M262 700 h64 l-6 280 h-58 Z M354 700 h64 l14 280 h-58 Z' fill='#3A4A63'/>`
  hero += `<path d='M262 780 h62 M356 780 h64 M260 872 h60 M362 872 h66' stroke='#35D0FF' stroke-width='7' opacity='0.8'/>`
  hero += `<path d='M248 976 h84 v52 q44 6 44 30 q0 22 -30 22 h-98 Z M362 976 h84 l22 52 q40 10 36 32 q-4 20 -34 20 h-108 Z' fill='#232F45'/>`
  hero += `<rect x='248' y='1006' width='84' height='14' fill='#FFB03A'/><rect x='362' y='1006' width='86' height='14' fill='#FFB03A'/>`
  // 裙甲（tassets）
  for (let i = 0; i < 5; i++) {
    const x = 238 + i * 46
    hero += `<path d='M${x} 640 h44 l10 110 q-32 18 -64 0 Z' fill='${i % 2 ? '#4A5E7E' : '#3A4A63'}' stroke='#232F45' stroke-width='4'/>`
  }
  // 躯干铠甲：胸甲分片 + 核心宝石 + 腰带
  hero += `<path d='M238 360 C278 330 402 330 442 360 L462 650 L218 650 Z' fill='#4A5E7E'/>`
  hero += `<path d='M238 360 C278 330 402 330 442 360 L448 470 C390 506 290 506 232 470 Z' fill='#5E7699'/>`
  hero += `<path d='M340 352 L340 650 M232 470 C290 506 390 506 448 470 M226 560 h228' stroke='#232F45' stroke-width='7' fill='none'/>`
  hero += `<path d='M340 420 L378 472 L340 540 L302 472 Z' fill='#35D0FF'/><path d='M340 420 L378 472 L340 472 Z' fill='#BFE9FF'/>`
  hero += `<rect x='218' y='614' width='244' height='40' fill='#232F45'/><rect x='306' y='620' width='68' height='28' rx='8' fill='#FFB03A'/>`
  // 肩甲（层叠）+ 手臂
  hero += `<path d='M238 372 C168 372 128 430 136 500 L252 516 C262 452 262 404 238 372 Z' fill='#5E7699'/><path d='M142 452 L256 468 M150 500 L252 514' stroke='#232F45' stroke-width='7'/>`
  hero += `<path d='M442 372 C512 372 552 430 544 500 L428 516 C418 452 418 404 442 372 Z' fill='#5E7699'/><path d='M538 452 L424 468 M530 500 L428 514' stroke='#232F45' stroke-width='7'/>`
  hero += `<circle cx='196' cy='420' r='26' fill='#FFB03A'/><circle cx='484' cy='420' r='26' fill='#FFB03A'/>`
  hero += `<path d='M176 500 C150 590 152 680 178 756 L232 744 C218 664 220 584 238 520 Z' fill='#3A4A63'/><ellipse cx='204' cy='776' rx='27' ry='34' fill='#2E3D57'/>`
  hero += `<path d='M504 500 C540 580 548 660 532 740 L478 730 C488 650 478 578 452 520 Z' fill='#3A4A63'/>`
  // 巨剑（右手斜持，剑尖朝下右）
  hero += `<g transform='rotate(24 512 748)'><path d='M492 748 h40 l8 330 l-28 64 l-28 -64 Z' fill='#DCE9F4'/><path d='M512 748 v394' stroke='#9FB8CC' stroke-width='7'/><path d='M492 748 h40 l4 120 h-48 Z' fill='#35D0FF' opacity='0.35'/><rect x='452' y='724' width='120' height='26' rx='12' fill='#FFB03A'/><rect x='498' y='652' width='28' height='76' rx='12' fill='#5B3A2A'/><circle cx='512' cy='640' r='20' fill='#FFB03A'/></g>`
  hero += `<ellipse cx='512' cy='748' rx='28' ry='34' fill='#2E3D57'/>`
  // 头：银发 + 脸 + 头冠
  hero += `<path d='M340 120 C258 120 224 196 232 300 C236 380 220 460 196 540 L252 492 L282 556 L318 496 L362 556 L392 492 L428 556 L458 492 L484 540 C460 460 444 380 448 300 C456 196 422 120 340 120 Z' fill='#D8DEE8'/>`
  hero += `<rect x='320' y='300' width='40' height='58' rx='14' fill='#F4C6A8'/>`
  hero += `<path d='M340 150 C284 150 258 198 260 256 C262 310 296 356 340 358 C384 356 418 310 420 256 C422 198 396 150 340 150 Z' fill='#FFE3D0'/>`
  hero += `<ellipse cx='302' cy='262' rx='17' ry='23' fill='#FFFFFF'/><circle cx='302' cy='266' r='12' fill='#1E7A9E'/><circle cx='302' cy='268' r='6' fill='#14202E'/><circle cx='297' cy='258' r='4.5' fill='#FFFFFF'/>`
  hero += `<ellipse cx='378' cy='262' rx='17' ry='23' fill='#FFFFFF'/><circle cx='378' cy='266' r='12' fill='#1E7A9E'/><circle cx='378' cy='268' r='6' fill='#14202E'/><circle cx='373' cy='258' r='4.5' fill='#FFFFFF'/>`
  hero += `<path d='M282 254 Q302 232 322 254 M358 254 Q378 232 398 254' stroke='#33202A' stroke-width='8' fill='none' stroke-linecap='round'/>`
  hero += `<path d='M280 224 Q302 214 324 222 M356 222 Q378 214 400 224' stroke='#8A93A8' stroke-width='7' fill='none' stroke-linecap='round'/>`
  hero += `<path d='M322 316 Q340 330 358 316' stroke='#A63D4E' stroke-width='7' fill='none' stroke-linecap='round'/><ellipse cx='284' cy='300' rx='20' ry='11' fill='#F6A5B8' opacity='0.6'/><ellipse cx='396' cy='300' rx='20' ry='11' fill='#F6A5B8' opacity='0.6'/>`
  hero += `<path d='M256 240 C250 150 292 104 340 104 C388 104 430 150 424 240 C410 196 394 180 380 210 C368 178 352 170 340 198 C328 170 312 178 300 210 C286 180 270 196 256 240 Z' fill='#E8EEF6'/>`
  hero += `<path d='M286 128 L312 76 L340 118 L368 76 L394 128 L386 152 L294 152 Z' fill='#FFB03A'/><circle cx='340' cy='136' r='11' fill='#35D0FF'/>`
  s += `<ellipse cx='620' cy='1740' rx='300' ry='38' fill='#050B16' opacity='0.75'/>`
  s += `<g transform='translate(300 660) scale(1.0)'>${hero}</g>`
  // 技能图标排（底部左，四个菱形技能格）
  const skill = (x: number, y: number, kind: number, c: string) => {
    let g = `<path d='M${x} ${y - 52} L${x + 52} ${y} L${x} ${y + 52} L${x - 52} ${y} Z' fill='#13263F' stroke='${c}' stroke-width='5'/>`
    if (kind === 0) g += `<path d='M${x} ${y - 30} L${x + 12} ${y + 4} L${x - 4} ${y + 4} L${x + 8} ${y + 32} L${x - 16} ${y - 2} L${x} ${y - 2} Z' fill='${c}'/>`
    else if (kind === 1) g += `<path d='M${x} ${y - 32} q26 30 0 62 q-26 -32 0 -62 Z' fill='${c}'/><path d='M${x} ${y - 12} q13 18 0 38 q-13 -20 0 -38' fill='#FFF3C9'/>`
    else if (kind === 2) g += `<path d='M${x} ${y - 34} L${x + 28} ${y - 20} V${y + 8} Q${x + 28} ${y + 30} ${x} ${y + 38} Q${x - 28} ${y + 30} ${x - 28} ${y + 8} V${y - 20} Z' fill='${c}'/>`
    else g += spark(x, y, 32, c)
    return g
  }
  s += skill(140, 1760, 0, '#35D0FF') + skill(290, 1760, 1, '#FFB03A') + skill(440, 1760, 2, '#7FD8A8') + skill(590, 1760, 3, '#F28BA8')
  for (let i = 0; i < 24; i++) s += spark(rnd() * W, 700 + rnd() * 1050, 9 + rnd() * 13, '#35D0FF', 0.8)
  return uri(W, H, s)
}

// ── 11. hy-game-release（1080×1080）：游戏商店货架，四盒新作各有封面画 ──
export function gameReleaseArt(): string {
  const W = 1080, H = 1080
  let s = `<rect width='${W}' height='${H}' fill='#141C2A'/>`
  const rnd = seeded(151)
  for (let x = 64; x < W; x += 64) for (let y = 64; y < H; y += 64)
    s += `<circle cx='${x}' cy='${y}' r='2.6' fill='#FFFFFF' opacity='0.06'/>`
  // 货架区（右下）：两层木架
  const shelf = (y: number) => `<rect x='430' y='${y}' width='620' height='26' fill='#7A4E2C'/><rect x='430' y='${y}' width='620' height='9' fill='#96683C'/><path d='M470 ${y + 26} l26 44 M990 ${y + 26} l-26 44' stroke='#5D3A20' stroke-width='13'/>`
  // 游戏盒（封面画四种：太空/海洋/古城/雾港）
  const box = (x: number, y: number, w: number, h: number, kind: number, spine: string) => {
    let g = `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='10' fill='#0E1622'/>`
    g += `<clipPath id='bx${kind}'><rect x='${x + 8}' y='${y + 8}' width='${w - 16}' height='${h - 16}' rx='8'/></clipPath><g clip-path='url(#bx${kind})'>`
    if (kind === 0) { // 星轨彼端：行星与飞船
      g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#16264A'/>`
      g += stars(w, h, 34, 160).replace(/cx='([\d.]+)' cy='([\d.]+)'/g, (_m, a, b) => `cx='${r1(x + parseFloat(a))}' cy='${r1(y + parseFloat(b))}'`)
      g += `<circle cx='${x + w * 0.62}' cy='${y + h * 0.62}' r='${w * 0.34}' fill='#E8875B'/><path d='M${x + w * 0.3} ${y + h * 0.55} q${w * 0.32} ${h * 0.1} ${w * 0.64} 0' stroke='#C96F4A' stroke-width='9' fill='none'/>`
      g += `<ellipse cx='${x + w * 0.62}' cy='${y + h * 0.62}' rx='${w * 0.52}' ry='${h * 0.13}' fill='none' stroke='#FFD98A' stroke-width='8' transform='rotate(-16 ${x + w * 0.62} ${y + h * 0.62})'/>`
      g += `<g transform='translate(${x + w * 0.24} ${y + h * 0.2}) rotate(24)'><path d='M0 0 L64 18 L14 34 L22 18 Z' fill='#E8EEF6'/><circle cx='30' cy='16' r='7' fill='#35D0FF'/><path d='M-6 20 L-40 30 L-4 30 Z' fill='#FFB03A'/></g>`
    } else if (kind === 1) { // 锈与潮：海浪与灯塔
      g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#BFE3EA'/>`
      g += `<circle cx='${x + w * 0.76}' cy='${y + h * 0.2}' r='${w * 0.15}' fill='#FDE68A'/>`
      g += `<path d='M${x + w * 0.6} ${y + h} L${x + w * 0.68} ${y + h * 0.34} h${w * 0.16} L${x + w * 0.92} ${y + h} Z' fill='#F3E9D8'/><path d='M${x + w * 0.65} ${y + h * 0.58} h${w * 0.21} M${x + w * 0.63} ${y + h * 0.78} h${w * 0.25}' stroke='#B8503F' stroke-width='${h * 0.07}'/>`
      g += `<rect x='${x + w * 0.67}' y='${y + h * 0.24}' width='${w * 0.18}' height='${h * 0.11}' fill='#2E3A67'/><circle cx='${x + w * 0.76}' cy='${y + h * 0.295}' r='${w * 0.045}' fill='#FFE9B0'/>`
      for (let i = 0; i < 4; i++) {
        const wy = y + h * (0.62 + i * 0.1)
        g += `<path d='M${x} ${wy} q${w * 0.16} ${-h * 0.07} ${w * 0.32} 0 t${w * 0.32} 0 t${w * 0.36} 0 V${y + h} H${x} Z' fill='${i % 2 ? '#3E8AA8' : '#2E6B8A'}' opacity='${r1(0.75 + i * 0.08)}'/>`
      }
      g += `<path d='M${x + w * 0.14} ${y + h * 0.56} q${w * 0.1} ${-h * 0.16} ${w * 0.24} ${-h * 0.1} q${-w * 0.04} ${h * 0.12} ${-w * 0.1} ${h * 0.14} Z' fill='#FFFFFF'/>`
    } else if (kind === 2) { // 长安夜行：城楼与月
      g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#1E2A4A'/>`
      g += `<circle cx='${x + w * 0.78}' cy='${y + h * 0.2}' r='${w * 0.16}' fill='#FDE9B8'/>`
      g += stars(w, h * 0.5, 22, 170).replace(/cx='([\d.]+)' cy='([\d.]+)'/g, (_m, a, b) => `cx='${r1(x + parseFloat(a))}' cy='${r1(y + parseFloat(b))}'`)
      g += `<path d='M${x + w * 0.08} ${y + h * 0.44} L${x + w * 0.5} ${y + h * 0.26} L${x + w * 0.92} ${y + h * 0.44} L${x + w * 0.8} ${y + h * 0.44} L${x + w * 0.5} ${y + h * 0.34} L${x + w * 0.2} ${y + h * 0.44} Z' fill='#8A3B2E'/>`
      g += `<rect x='${x + w * 0.2}' y='${y + h * 0.44}' width='${w * 0.6}' height='${h * 0.56}' fill='#6E4A34'/>`
      for (let i = 0; i < 4; i++) g += `<rect x='${x + w * (0.27 + i * 0.14)}' y='${y + h * 0.52}' width='${w * 0.09}' height='${h * 0.13}' fill='#FFD98A'/>`
      g += `<path d='M${x + w * 0.4} ${y + h} v${-h * 0.24} a${w * 0.1} ${h * 0.1} 0 0 1 ${w * 0.2} 0 V${y + h} Z' fill='#2A1C14'/>`
      g += `<circle cx='${x + w * 0.16}' cy='${y + h * 0.62}' r='${w * 0.07}' fill='#E84A3E'/><circle cx='${x + w * 0.84}' cy='${y + h * 0.62}' r='${w * 0.07}' fill='#E84A3E'/>`
    } else { // 雾港谜案：雾中船与探照灯
      g += `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='#5A6B7A'/>`
      g += `<path d='M${x + w * 0.8} ${y + h * 0.1} L${x + w * 0.2} ${y + h * 0.62} L${x + w * 0.44} ${y + h * 0.72} Z' fill='#FFE9B0' opacity='0.4'/>`
      g += `<path d='M${x + w * 0.16} ${y + h * 0.72} h${w * 0.62} l${-w * 0.1} ${h * 0.16} h${-w * 0.42} Z' fill='#232F45'/><rect x='${x + w * 0.44}' y='${y + h * 0.34}' width='${w * 0.05}' height='${h * 0.38}' fill='#232F45'/><path d='M${x + w * 0.49} ${y + h * 0.36} L${x + w * 0.72} ${y + h * 0.68} H${x + w * 0.49} Z' fill='#E8EEF6' opacity='0.9'/>`
      for (let i = 0; i < 5; i++) g += `<ellipse cx='${x + w * (0.2 + i * 0.16)}' cy='${y + h * (0.82 + (i % 2) * 0.08)}' rx='${w * 0.24}' ry='${h * 0.07}' fill='#DCE6EC' opacity='0.75'/>`
      g += `<circle cx='${x + w * 0.82}' cy='${y + h * 0.14}' r='${w * 0.09}' fill='#FFE9B0'/>`
    }
    g += `</g><rect x='${x}' y='${y}' width='16' height='${h}' fill='${spine}'/><rect x='${x}' y='${y}' width='${w}' height='${h}' rx='10' fill='none' stroke='#000000' stroke-opacity='0.35' stroke-width='3'/>`
    return g
  }
  // 上层三盒 + 下层大盒与手柄/卡带小物
  s += box(470, 300, 168, 236, 0, '#5BD0A0') + box(664, 286, 178, 250, 2, '#E8875B') + box(868, 300, 168, 236, 1, '#35D0FF')
  s += shelf(536)
  s += box(500, 640, 230, 322, 3, '#F2C230')
  // 手柄
  s += `<g transform='rotate(-8 880 800)'><path d='M782 742 q98 -34 196 0 q40 66 22 118 q-14 40 -56 22 l-34 -26 h-60 l-34 26 q-42 18 -56 -22 q-18 -52 22 -118 Z' fill='#232F45' stroke='#5BD0A0' stroke-width='5'/><path d='M826 792 h44 M848 770 v44' stroke='#EAF1FB' stroke-width='13' stroke-linecap='round'/><circle cx='924' cy='782' r='13' fill='#E84A6E'/><circle cx='954' cy='812' r='13' fill='#F2C230'/><circle cx='894' cy='812' r='13' fill='#35D0FF'/><circle cx='924' cy='842' r='13' fill='#7FD8A8'/></g>`
  // 卡带
  s += `<g transform='rotate(6 872 700)'><rect x='800' y='640' width='144' height='118' rx='14' fill='#3A4A63'/><rect x='820' y='660' width='104' height='52' rx='8' fill='#5BD0A0'/><rect x='836' y='724' width='72' height='12' rx='6' fill='#141C2A'/></g>`
  s += shelf(962)
  // 吊灯
  s += `<path d='M740 0 v120' stroke='#8493AC' stroke-width='6'/><path d='M668 196 L740 112 L812 196 Z' fill='#232F45'/><circle cx='740' cy='204' r='26' fill='#FFD98A'/><path d='M668 196 L812 196 L960 560 L520 560 Z' fill='#FFD98A' opacity='0.07'/>`
  for (let i = 0; i < 16; i++) s += spark(440 + rnd() * 600, 240 + rnd() * 720, 8 + rnd() * 10, '#5BD0A0', 0.7)
  return uri(W, H, s)
}

// ── 12. hy-game-speedrun（1080×1920）：平台跳跃赛道，角色冲刺过终点门 ──
export function gameSpeedrunArt(): string {
  const W = 1080, H = 1920
  let s = `<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0E2A3A'/><stop offset='0.6' stop-color='#14504E'/><stop offset='1' stop-color='#1E6B5E'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#sky)'/>`
  s += stars(W, 700, 80, 157, '#BFEFE0')
  // 远景像素山与城堡
  const hill = (baseY: number, amp: number, color: string, seed: number) => {
    let d = `M0 ${H} L0 ${baseY}`
    for (let x = 0; x < W; x += 72) {
      const y = baseY - Math.abs(Math.sin(x / 300 + seed)) * amp
      d += ` L${x} ${r1(y)} L${x + 72} ${r1(y)}`
    }
    return `<path d='${d} L${W} ${H} Z' fill='${color}'/>`
  }
  s += hill(1180, 260, '#0E3A42', 2) + hill(1330, 190, '#124A44', 5)
  s += `<g fill='#0A2E38'><rect x='828' y='760' width='150' height='300'/><rect x='806' y='700' width='56' height='360'/><rect x='944' y='700' width='56' height='360'/><path d='M806 700 l28 -64 l28 64 Z M944 700 l28 -64 l28 64 Z'/></g>`
  s += `<rect x='884' y='830' width='38' height='56' fill='#FFD98A'/><rect x='820' y='790' width='26' height='38' fill='#FFD98A'/><rect x='960' y='790' width='26' height='38' fill='#FFD98A'/>`
  // 平台赛道（砖块平台阶梯向右上，终点门在右上）
  const platform = (x: number, y: number, w: number) => {
    let g = `<rect x='${x}' y='${y}' width='${w}' height='44' fill='#8A5A34'/><rect x='${x}' y='${y}' width='${w}' height='16' fill='#7FD8A8'/>`
    for (let bx = x + 8; bx < x + w - 20; bx += 52) g += `<rect x='${bx}' y='${y + 22}' width='42' height='16' fill='#6E4526'/>`
    g += `<path d='M${x + 10} ${y + 44} l16 40 l16 -40 M${x + w - 42} ${y + 44} l16 40 l16 -40' fill='#5D3A20'/>`
    return g
  }
  s += platform(-30, 1560, 420) + platform(470, 1400, 330) + platform(180, 1210, 300) + platform(600, 1060, 480)
  // 尖刺坑（左下）与岩浆
  s += `<rect y='1760' width='${W}' height='160' fill='#3A1E14'/>`
  for (let x = 0; x < W; x += 56) s += `<path d='M${x} 1760 l28 -64 l28 64 Z' fill='#C9D2DE'/>`
  const rnd = seeded(163)
  for (let i = 0; i < 30; i++) s += `<circle cx='${r1(rnd() * W)}' cy='${r1(1800 + rnd() * 100)}' r='${r1(6 + rnd() * 14)}' fill='#E8875B' opacity='${r1(0.4 + rnd() * 0.5)}'/>`
  // 金币弧线（跳跃轨迹）
  const coin = (x: number, y: number) => `<circle cx='${r1(x)}' cy='${r1(y)}' r='21' fill='#F2C230'/><circle cx='${r1(x)}' cy='${r1(y)}' r='13' fill='none' stroke='#C98B1E' stroke-width='5'/>`
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    s += coin(400 + t * 260, 1500 - Math.sin(t * Math.PI) * 190 - t * 60)
    s += coin(500 + t * 240, 1300 - Math.sin(t * Math.PI) * 170 - t * 120)
  }
  s += coin(240, 1120) + coin(330, 1090) + coin(880, 950)
  // 检查点旗
  const flag = (x: number, y: number, c: string) =>
    `<rect x='${x}' y='${y - 150}' width='9' height='150' fill='#E8EEF6'/><path d='M${x + 9} ${y - 150} h76 l-22 30 l22 30 h-76 Z' fill='${c}'/><circle cx='${x + 4}' cy='${y - 158}' r='11' fill='#F2C230'/>`
  s += flag(96, 1560, '#3FD9A4') + flag(516, 1400, '#FFB03A') + flag(226, 1210, '#35D0FF')
  // 终点门（右上平台，黑白格旗横幅 + 双柱）
  s += `<rect x='648' y='760' width='26' height='300' fill='#E8EEF6'/><rect x='1006' y='760' width='26' height='300' fill='#E8EEF6'/>`
  for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++)
    s += `<rect x='${640 + c * 34}' y='${700 + r * 30}' width='34' height='30' fill='${(r + c) % 2 ? '#14202E' : '#FFFFFF'}'/>`
  s += `<rect x='632' y='692' width='416' height='106' fill='none' stroke='#FFB03A' stroke-width='7'/>`
  // 主角像素跑者（中段平台上冲刺）+ 残影 + 速度线
  for (let i = 3; i >= 1; i--)
    s += `<g opacity='${r1(0.16 + (3 - i) * 0.1)}'>${pixelSprite(RUNNER, { h: '#3FD9A4', s: '#3FD9A4', e: '#3FD9A4', r: '#3FD9A4', a: '#3FD9A4', n: '#3FD9A4', b: '#3FD9A4' }, 560 - i * 74, 1168 + i * 8, 17)}</g>`
  s += pixelSprite(RUNNER, { h: '#E84A3E', s: '#FFE3D0', e: '#33202A', r: '#2E6B8A', a: '#FFE3D0', n: '#3A2E5E', b: '#F2C230' }, 560, 1168, 17)
  for (let i = 0; i < 18; i++) {
    const y = 1080 + rnd() * 420, x = rnd() * 420, len = 90 + rnd() * 200
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + len)}' y2='${r1(y)}' stroke='#BFEFE0' stroke-width='${r1(4 + rnd() * 5)}' stroke-linecap='round' opacity='${r1(0.3 + rnd() * 0.45)}'/>`
  }
  // 弹簧与问号砖（游戏元素）
  s += `<g><rect x='852' y='1330' width='96' height='96' fill='#E8A33D'/><rect x='852' y='1330' width='96' height='96' fill='none' stroke='#8A5A1E' stroke-width='7'/><circle cx='868' cy='1346' r='7' fill='#8A5A1E'/><circle cx='932' cy='1346' r='7' fill='#8A5A1E'/><circle cx='868' cy='1410' r='7' fill='#8A5A1E'/><circle cx='932' cy='1410' r='7' fill='#8A5A1E'/><text x='900' y='1404' font-family='monospace' font-size='64' font-weight='700' fill='#FFF3C9' text-anchor='middle'>?</text></g>`
  s += `<g><path d='M300 1560 l64 -26 l-64 -26 l64 -26' stroke='#C9D2DE' stroke-width='13' fill='none'/><rect x='282' y='1446' width='100' height='24' rx='10' fill='#E84A3E'/><rect x='282' y='1552' width='100' height='18' fill='#8A93A8'/></g>`
  // 史莱姆敌人
  s += pixelSprite(SLIME, { g: '#E87A9E', w: '#FFFFFF', e: '#4A1E30' }, 906, 972, 10)
  for (let i = 0; i < 20; i++) s += spark(rnd() * W, 760 + rnd() * 900, 8 + rnd() * 11, '#3FD9A4', 0.8)
  return uri(W, H, s)
}
