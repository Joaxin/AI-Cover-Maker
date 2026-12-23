// src/core/templates/_fx/artD.ts
// D 组模板重做（magazine / academic / quotes 共 10 张）的 SVG 主体：
// 每张一幅与刊名/文案互文的场景，走 image data URI 通道，# 统一编码为 %23。
// 颜色写死为各模板默认 preset 色板；preset 变体均在同一色族内微调。

function uri(w: number, h: number, body: string): string {
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`.replace(/#/g, '%23')
}
function seeded(seed: number) {
  let x = seed
  return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff }
}
const r1 = (n: number) => Math.round(n * 10) / 10

/** 纸面/沙面颗粒：细小散点，密度与透明度分层 */
function grain(x0: number, y0: number, w: number, h: number, color: string, seed: number, n = 90, maxR = 2.6): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    s += `<circle cx='${r1(x0 + rnd() * w)}' cy='${r1(y0 + rnd() * h)}' r='${r1(0.9 + rnd() * maxR)}' fill='${color}' opacity='${r1(0.12 + rnd() * 0.3)}'/>`
  }
  return s
}
/** 枝叶团：大小圆簇两种绿 */
function leafCluster(cx: number, cy: number, r: number, c1: string, c2: string, seed: number, n = 12): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r * 0.62
    s += `<circle cx='${r1(cx + Math.cos(a) * d)}' cy='${r1(cy + Math.sin(a) * d * 0.8)}' r='${r1(r * (0.3 + rnd() * 0.3))}' fill='${rnd() > 0.45 ? c1 : c2}' opacity='${r1(0.82 + rnd() * 0.18)}'/>`
  }
  return s
}
/** 窗格阵列：立面/机柜/大厅共用的细节生成器（参数各异，非套版） */
function windowGrid(x0: number, y0: number, cols: number, rows: number, cw: number, ch: number, gapX: number, gapY: number, lit: string, dark: string, seed: number, litRatio = 0.4): string {
  const rnd = seeded(seed)
  let s = ''
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = rnd() < litRatio
    s += `<rect x='${r1(x0 + c * (cw + gapX))}' y='${r1(y0 + r * (ch + gapY))}' width='${cw}' height='${ch}' fill='${on ? lit : dark}' opacity='${on ? r1(0.65 + rnd() * 0.35) : r1(0.5 + rnd() * 0.4)}'/>`
  }
  return s
}

// ── 1. cm-art-nouveau：新艺术人物 ────────────────────────────────
// 侧脸女子、鞭索式发浪、鸢尾花、马赛克拱与金色光环——穆夏式构图但原创路径。
export function nouveauArt(): string {
  const W = 840, H = 960
  const ink = '#3A2E22', gold = '#C9A227', bronze = '#8C6A4A', terra = '#B5654A', sage = '#7A8461', cream = '#F6EEDC'
  let s = `<rect width='${W}' height='${H}' fill='${cream}'/>`
  // 马赛克拱背景：同心拱带 + 小方砖
  for (let i = 0; i < 5; i++) {
    const inset = 26 + i * 34
    s += `<path d='M${inset} ${H - 30} L${inset} 330 A${W / 2 - inset} ${W / 2 - inset} 0 0 1 ${W - inset} 330 L${W - inset} ${H - 30}' fill='none' stroke='${[gold, bronze, sage, terra, gold][i]}' stroke-width='${i === 0 ? 10 : 5}' opacity='${r1(0.95 - i * 0.14)}'/>`
  }
  const rndT = seeded(17)
  for (let i = 0; i < 130; i++) {
    const a = Math.PI + rndT() * Math.PI, rad = 300 + rndT() * 96
    const x = 420 + Math.cos(a) * rad, y = 330 + Math.sin(a) * rad
    if (y > 24) s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(9 + rndT() * 8)}' height='${r1(9 + rndT() * 8)}' fill='${[gold, sage, terra, bronze][i % 4]}' opacity='${r1(0.35 + rndT() * 0.5)}' transform='rotate(${r1(rndT() * 50 - 25)} ${r1(x)} ${r1(y)})'/>`
  }
  // 光环圆盘 + 放射线
  s += `<circle cx='420' cy='330' r='252' fill='#EFE0BC'/>`
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    s += `<line x1='${r1(420 + Math.cos(a) * 196)}' y1='${r1(330 + Math.sin(a) * 196)}' x2='${r1(420 + Math.cos(a) * 244)}' y2='${r1(330 + Math.sin(a) * 244)}' stroke='${gold}' stroke-width='${i % 3 === 0 ? 5 : 2.5}' opacity='0.75'/>`
  }
  s += `<circle cx='420' cy='330' r='252' fill='none' stroke='${bronze}' stroke-width='4'/>`
  s += `<circle cx='420' cy='330' r='188' fill='none' stroke='${gold}' stroke-width='3' opacity='0.8'/>`
  // 鞭索藤蔓：两侧对称卷须 + 叶
  const vine = (dir: 1 | -1, seed: number) => {
    const rnd = seeded(seed)
    let g = ''
    for (let k = 0; k < 3; k++) {
      const bx = 420 + dir * (300 - k * 52)
      g += `<path d='M${bx} 930 C${bx + dir * 60} 760 ${bx - dir * 70} 640 ${bx + dir * 30} 500 C${bx + dir * 90} 420 ${bx - dir * 20} 330 ${bx + dir * 44} 250' stroke='${sage}' stroke-width='${7 - k}' fill='none' stroke-linecap='round' opacity='${r1(0.9 - k * 0.2)}'/>`
      for (let i = 0; i < 7; i++) {
        const y = 860 - i * 96 + rnd() * 30, x = bx + dir * (rnd() * 56 - 14)
        g += `<path d='M${r1(x)} ${r1(y)} q${dir * 44} ${-26} ${dir * 62} 6 q${-dir * 40} 22 ${-dir * 62} -6 Z' fill='${i % 2 ? sage : '#93A178'}' opacity='0.9'/>`
      }
    }
    return g
  }
  s += vine(-1, 31) + vine(1, 47)
  // 人物：长裙身形（下摆铺满底部）
  s += `<path d='M420 470 C360 560 330 660 268 800 C226 896 190 930 150 960 L700 960 C652 920 616 850 576 740 C540 640 506 552 470 478 C454 452 436 450 420 470 Z' fill='${terra}'/>`
  s += `<path d='M420 470 C384 570 360 690 320 820 C296 898 268 936 238 960 L470 960 C446 820 436 640 446 500 Z' fill='#A0522D' opacity='0.65'/>`
  // 裙面褶线与金边纹样
  for (let i = 0; i < 9; i++) {
    const x = 300 + i * 42
    s += `<path d='M${x + 60} 560 C${x + 30} 700 ${x} 840 ${x - 26} 952' stroke='${gold}' stroke-width='3.5' fill='none' opacity='0.55'/>`
  }
  for (let i = 0; i < 12; i++) {
    const x = 216 + i * 38
    s += `<circle cx='${x}' cy='922' r='11' fill='none' stroke='${gold}' stroke-width='3.5'/><circle cx='${x}' cy='922' r='3.5' fill='${gold}'/>`
  }
  // 手臂（捧花姿态）+ 手
  s += `<path d='M398 540 C330 600 292 668 300 736 C304 772 336 786 362 766 C340 700 366 630 424 574 Z' fill='#E8C39A'/>`
  s += `<path d='M478 548 C540 606 566 676 548 740 C538 774 504 784 484 760 C508 694 490 624 440 576 Z' fill='#E0B48A'/>`
  s += `<ellipse cx='356' cy='772' rx='30' ry='20' fill='#E8C39A' transform='rotate(-24 356 772)'/>`
  s += `<ellipse cx='492' cy='768' rx='30' ry='20' fill='#E0B48A' transform='rotate(24 492 768)'/>`
  // 脖颈与侧脸（朝左）
  s += `<path d='M404 420 L404 492 C404 516 452 516 452 490 L448 424 Z' fill='#E8C39A'/>`
  s += `<path d='M452 268 C402 252 356 282 348 332 C346 348 350 358 344 372 C338 386 344 394 352 398 C346 410 350 420 360 424 C358 440 368 454 388 458 C424 466 458 440 466 398 C474 352 482 282 452 268 Z' fill='#F0CCA4'/>`
  // 面部线条：闭目、眉、唇
  s += `<path d='M372 352 q16 8 32 2' stroke='${ink}' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<path d='M368 330 q20 -10 40 -4' stroke='${bronze}' stroke-width='5' fill='none' stroke-linecap='round'/>`
  s += `<path d='M356 414 q14 6 26 0' stroke='${terra}' stroke-width='6' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='392' cy='398' r='17' fill='${terra}' opacity='0.32'/>`
  // 发浪：大波浪发团 + 卷须垂落（新艺术标志）
  s += `<path d='M452 240 C520 226 584 272 596 344 C640 380 646 452 606 500 C646 552 632 632 576 664 C612 724 584 792 522 806 C560 752 540 700 500 676 C540 620 528 556 488 524 C528 470 516 404 478 372 C512 326 500 268 452 240 Z' fill='${bronze}'/>`
  s += `<path d='M420 238 C478 214 548 238 580 292 C530 262 470 258 428 282 C386 262 340 276 322 318 C352 268 386 248 420 238 Z' fill='#7A5C3E'/>`
  for (let i = 0; i < 7; i++) {
    const y = 300 + i * 74
    s += `<path d='M470 ${y} C540 ${y - 34} 596 ${y + 6} 580 ${y + 52} C568 ${y + 86} 522 ${y + 88} 508 ${y + 58}' stroke='#6F5638' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.8'/>`
    s += `<path d='M486 ${y + 16} C540 ${y - 8} 578 ${y + 24} 562 ${y + 58}' stroke='${gold}' stroke-width='3' fill='none' opacity='0.6'/>`
  }
  // 发间鸢尾与发饰圆片
  const iris = (x: number, y: number, k: number, petal: string) => {
    let g = `<path d='M${x} ${y + 44 * k} C${x - 6 * k} ${y + 90 * k} ${x + 4 * k} ${y + 130 * k} ${x} ${y + 170 * k}' stroke='${sage}' stroke-width='${6 * k}' fill='none'/>`
    for (const [dx, dy, rot] of [[-30, -18, -38], [0, -42, 0], [30, -18, 38], [-24, 16, -70], [24, 16, 70]] as const) {
      g += `<path d='M${x} ${y + 30 * k} Q${x + dx * k} ${y + dy * k} ${x + dx * 1.5 * k} ${y + (dy - 26) * k} Q${x + dx * 0.4 * k} ${y + 6 * k} ${x} ${y + 30 * k} Z' fill='${petal}' opacity='0.94' transform='rotate(${rot * 0.4} ${x} ${y})'/>`
    }
    g += `<circle cx='${x}' cy='${y + 22 * k}' r='${9 * k}' fill='${gold}'/>`
    return g
  }
  s += iris(516, 252, 0.85, '#6B5B95') + iris(586, 330, 0.7, '#8A7BA8') + iris(300, 700, 1.15, '#6B5B95') + iris(552, 700, 1.15, '#7A6AA0') + iris(424, 742, 1.3, '#5E4F86')
  for (let i = 0; i < 8; i++) {
    const a = -0.4 + i * 0.34
    s += `<circle cx='${r1(448 + Math.sin(a) * 96)}' cy='${r1(282 - Math.cos(a) * 44)}' r='${i % 2 ? 8 : 11}' fill='${gold}' stroke='${bronze}' stroke-width='2.5'/>`
  }
  // 底部草叶与落花
  const rndG = seeded(61)
  for (let i = 0; i < 46; i++) {
    const x = 60 + rndG() * 720, hh = 34 + rndG() * 58
    s += `<path d='M${r1(x)} 960 Q${r1(x + 8)} ${r1(960 - hh * 0.6)} ${r1(x + (rndG() * 36 - 18))} ${r1(960 - hh)}' stroke='${sage}' stroke-width='4' fill='none' stroke-linecap='round' opacity='${r1(0.5 + rndG() * 0.5)}'/>`
  }
  s += grain(30, 30, 780, 900, bronze, 71, 70, 2)
  return uri(W, H, s)
}

// ── 2. hy-02-editorial-serif：室内静物（窗光、扶手椅、茶壶、猫）──
// 与 hy-editorial-serif 的户外骑行街景差异化：这是「停顿」刊的室内一角。
export function pauseInteriorArt(): string {
  const W = 1080, H = 560
  const ink = '#1A1714', accent = '#B5432F', wood = '#8A6D4A', sage = '#7A8461', cream = '#EFE7D8'
  let s = `<rect width='${W}' height='${H}' fill='${cream}'/>`
  // 墙面挂画两幅（山形线稿）
  s += `<rect x='64' y='52' width='210' height='264' fill='#FBF7EE' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M84 268 L150 160 L196 220 L232 150 L258 268 Z' fill='${sage}' opacity='0.75'/><circle cx='222' cy='108' r='24' fill='${accent}' opacity='0.85'/>`
  s += `<rect x='300' y='84' width='150' height='190' fill='#FBF7EE' stroke='${ink}' stroke-width='5'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M318 ${140 + i * 26} q28 -18 56 0 t56 0' stroke='${ink}' stroke-width='3.5' fill='none' opacity='${r1(0.75 - i * 0.12)}'/>`
  // 大窗：四格窗棂 + 窗外远山与树冠 + 窗帘
  s += `<rect x='640' y='36' width='380' height='360' fill='#DCE5D8' stroke='${ink}' stroke-width='7'/>`
  s += `<path d='M640 300 L760 196 L852 268 L940 186 L1020 252 L1020 396 L640 396 Z' fill='${sage}' opacity='0.55'/>`
  s += `<circle cx='946' cy='112' r='40' fill='#E8B33D' opacity='0.9'/>`
  s += leafCluster(716, 330, 74, '#5C7350', '#7A9B6D', 101, 14) + leafCluster(968, 344, 66, '#5C7350', '#7A9B6D', 113, 12)
  s += `<line x1='830' y1='36' x2='830' y2='396' stroke='${ink}' stroke-width='6'/><line x1='640' y1='216' x2='1020' y2='216' stroke='${ink}' stroke-width='6'/>`
  for (const x of [640, 1020]) {
    const dir = x === 640 ? 1 : -1
    s += `<path d='M${x} 30 L${x + dir * 66} 30 C${x + dir * 44} 160 ${x + dir * 58} 300 ${x + dir * 30} 410 L${x} 410 Z' fill='${accent}' opacity='0.88'/>`
    for (let i = 0; i < 4; i++) s += `<path d='M${x + dir * (14 + i * 13)} 44 C${x + dir * (8 + i * 12)} 180 ${x + dir * (16 + i * 10)} 300 ${x + dir * (6 + i * 8)} 398' stroke='#8E3222' stroke-width='4' fill='none' opacity='0.7'/>`
  }
  // 地板木纹 + 地毯
  s += `<rect y='452' width='${W}' height='108' fill='#C9A87C'/>`
  for (let x = 0; x < W; x += 118) s += `<line x1='${x}' y1='452' x2='${x - 34}' y2='560' stroke='${wood}' stroke-width='3' opacity='0.55'/>`
  s += `<line x1='0' y1='452' x2='${W}' y2='452' stroke='${wood}' stroke-width='5'/>`
  s += `<ellipse cx='470' cy='512' rx='330' ry='42' fill='${accent}' opacity='0.82'/>`
  s += `<ellipse cx='470' cy='512' rx='282' ry='32' fill='none' stroke='#EFE7D8' stroke-width='4' opacity='0.7'/>`
  for (let i = 0; i < 14; i++) s += `<path d='M${216 + i * 40} 512 l16 -13 l16 13 l-16 13 Z' fill='none' stroke='#EFE7D8' stroke-width='3' opacity='0.55'/>`
  // 扶手椅（侧面）+ 靠垫 + 摊开的书
  s += `<path d='M196 452 L196 300 C196 262 226 240 262 246 L330 258 C366 264 384 292 384 330 L384 452 Z' fill='#5C4A36'/>`
  s += `<path d='M214 452 L214 312 C214 284 234 266 260 270 L322 280 C348 284 364 304 364 332 L364 452 Z' fill='#6E5840'/>`
  s += `<rect x='196' y='398' width='252' height='54' rx='16' fill='#7A6248'/>`
  s += `<path d='M398 452 L398 356 C398 332 420 318 442 326 L462 334 C482 342 490 362 488 386 L484 452 Z' fill='#5C4A36'/>`
  s += `<rect x='246' y='316' width='104' height='92' rx='14' fill='${accent}' transform='rotate(-7 298 362)'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='${258 + i * 24}' y1='324' x2='${250 + i * 24}' y2='400' stroke='#8E3222' stroke-width='4' opacity='0.65'/>`
  s += `<g transform='rotate(-5 356 396)'><path d='M356 362 C326 348 292 346 266 356 L266 412 C292 402 326 404 356 418 C386 404 420 402 446 412 L446 356 C420 346 386 348 356 362 Z' fill='#FFFDF4' stroke='${wood}' stroke-width='4'/><path d='M356 362 L356 418' stroke='#C9B48A' stroke-width='4'/>`
  for (let i = 0; i < 3; i++) {
    s += `<path d='M282 ${372 + i * 14} Q316 ${362 + i * 14} 342 ${374 + i * 14}' stroke='#9A8A6A' stroke-width='3.5' fill='none'/>`
    s += `<path d='M370 ${374 + i * 14} Q396 ${362 + i * 14} 430 ${372 + i * 14}' stroke='#9A8A6A' stroke-width='3.5' fill='none'/>`
  }
  s += '</g>'
  for (const x of [222, 430]) s += `<path d='M${x} 452 l-8 44 M${x + 26} 452 l6 44' stroke='${ink}' stroke-width='8' stroke-linecap='round'/>`
  // 边几 + 茶壶茶杯 + 热气
  s += `<rect x='540' y='388' width='150' height='14' fill='${wood}'/><path d='M556 402 l-10 92 M674 402 l10 92 M552 452 h126' stroke='${wood}' stroke-width='9' stroke-linecap='round'/>`
  s += `<path d='M578 388 C574 348 596 326 626 326 C656 326 676 350 672 388 Z' fill='${ink}'/>`
  s += `<path d='M578 362 C556 356 544 340 548 324 C566 330 578 342 584 354 Z' fill='${ink}'/>`
  s += `<path d='M668 350 q34 -6 36 18 q2 22 -30 24' fill='none' stroke='${ink}' stroke-width='9'/>`
  s += `<rect x='612' y='310' width='28' height='18' rx='6' fill='${accent}'/>`
  s += `<path d='M606 292 q-12 -24 2 -44 M640 292 q-12 -24 2 -44' stroke='#FFFFFF' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.9'/>`
  s += `<path d='M700 388 l6 -34 h44 l6 34 Z' fill='#FBF7EE' stroke='${ink}' stroke-width='4'/><path d='M752 362 q22 2 18 16 q-4 12 -20 10' fill='none' stroke='${ink}' stroke-width='5'/>`
  // 书架一角（书脊阵列）
  s += `<rect x='64' y='356' width='104' height='96' fill='#5C4A36'/>`
  const rndB = seeded(127)
  let bx = 72
  while (bx < 156) {
    const bw = 9 + rndB() * 9, bh = 62 + rndB() * 22
    s += `<rect x='${r1(bx)}' y='${r1(444 - bh)}' width='${r1(bw)}' height='${r1(bh)}' fill='${[accent, sage, '#C9A227', '#4A5D6B', '#EFE7D8'][Math.floor(rndB() * 5)]}'/>`
    bx += bw + 3
  }
  // 落地灯 + 光晕
  s += `<circle cx='880' cy='330' r='86' fill='#F2C230' opacity='0.2'/>`
  s += `<path d='M836 300 L924 300 L902 224 L858 224 Z' fill='#E8B33D'/><line x1='880' y1='300' x2='880' y2='486' stroke='${ink}' stroke-width='8'/><ellipse cx='880' cy='492' rx='44' ry='10' fill='${ink}'/>`
  // 盆栽
  s += `<path d='M946 452 l12 -64 h76 l12 64 Z' fill='${accent}'/><rect x='950' y='376' width='92' height='16' fill='#8E3222'/>`
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.3
    s += `<path d='M996 380 Q${r1(996 + Math.cos(a) * 56)} ${r1(380 + Math.sin(a) * 70)} ${r1(996 + Math.cos(a) * 96)} ${r1(380 + Math.sin(a) * 118)}' stroke='#4A5D43' stroke-width='7' fill='none' stroke-linecap='round'/>`
    s += `<ellipse cx='${r1(996 + Math.cos(a) * 96)}' cy='${r1(380 + Math.sin(a) * 118)}' rx='17' ry='9' fill='${i % 2 ? '#5C7350' : sage}' transform='rotate(${r1(a * 57)} ${r1(996 + Math.cos(a) * 96)} ${r1(380 + Math.sin(a) * 118)})'/>`
  }
  // 蜷睡的猫（地毯上）
  s += `<ellipse cx='640' cy='508' rx='86' ry='30' fill='${ink}'/>`
  s += `<circle cx='574' cy='494' r='27' fill='${ink}'/><path d='M556 476 l-4 -20 l18 12 Z M586 472 l8 -19 l12 16 Z' fill='${ink}'/>`
  s += `<path d='M716 500 q44 4 40 26 q-3 18 -34 14' stroke='${ink}' stroke-width='13' fill='none' stroke-linecap='round'/>`
  s += `<path d='M560 496 q8 5 16 0' stroke='#EFE7D8' stroke-width='3.5' fill='none' stroke-linecap='round'/>`
  s += grain(0, 0, W, 452, wood, 131, 80, 2)
  return uri(W, H, s)
}

// ── 3. hy-editorial-serif：清晨街景与骑行者 ─────────────────────
// 与 hy-02 的室内静物差异化：老街立面、遮阳棚、花摊、载花自行车。
export function slowStreetArt(): string {
  const W = 1080, H = 640
  const ink = '#1A1714', accent = '#B5432F', sage = '#7A8461'
  let s = `<defs><linearGradient id='dawn' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#F7E8C3'/><stop offset='1' stop-color='#F1E3C8'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#dawn)'/>`
  s += `<circle cx='902' cy='108' r='58' fill='#E8B33D' opacity='0.55'/><circle cx='902' cy='108' r='40' fill='#F2C230'/>`
  // 远景屋顶线
  s += `<path d='M0 252 L130 198 L270 240 L410 184 L570 234 L730 190 L890 238 L1080 202 L1080 470 L0 470 Z' fill='#D8C6A4' opacity='0.8'/>`
  // 三栋老街立面：窗格、阳台、屋檐
  const building = (x: number, w: number, top: number, fill: string, seed: number) => {
    let g = `<rect x='${x}' y='${top}' width='${w}' height='${470 - top}' fill='${fill}'/>`
    g += `<path d='M${x - 14} ${top} L${x + w / 2} ${top - 58} L${x + w + 14} ${top} Z' fill='#6E5840'/>`
    for (let i = 0; i < 7; i++) g += `<line x1='${r1(x - 6 + (w + 12) * i / 6)}' y1='${top - 4}' x2='${r1(x + w / 2 + (i - 3) * 16)}' y2='${top - 52}' stroke='#57452F' stroke-width='3' opacity='0.6'/>`
    g += windowGrid(x + 26, top + 34, Math.floor((w - 40) / 74), 3, 42, 62, 32, 34, '#F6CE54', '#4A4238', seed, 0.38)
    for (let r = 0; r < 3; r++) for (let c = 0; c < Math.floor((w - 40) / 74); c++) {
      const wx = x + 26 + c * 74, wy = top + 34 + r * 96
      g += `<rect x='${wx}' y='${wy}' width='42' height='62' fill='none' stroke='#57452F' stroke-width='4'/><line x1='${wx + 21}' y1='${wy}' x2='${wx + 21}' y2='${wy + 62}' stroke='#57452F' stroke-width='3'/>`
      if ((r + c) % 2 === 0) {
        g += `<rect x='${wx - 8}' y='${wy + 62}' width='58' height='12' fill='#8A5A3B'/>`
        g += leafCluster(wx + 21, wy + 58, 26, '#5C7350', '#7A9B6D', seed + r * 10 + c, 7)
        g += `<circle cx='${wx + 8}' cy='${wy + 52}' r='6' fill='${accent}'/><circle cx='${wx + 34}' cy='${wy + 50}' r='6' fill='#E8B33D'/>`
      }
    }
    return g
  }
  s += building(36, 300, 168, '#E4D3B2', 201)
  s += building(372, 330, 128, '#DCC39E', 211)
  s += building(738, 306, 176, '#E9DCC0', 223)
  // 店面遮阳棚（条纹）+ 门窗
  const awning = (x: number, w: number, c1: string) => {
    let g = `<rect x='${x + 18}' y='392' width='${w - 36}' height='78' fill='#3E362C'/>`
    g += windowGrid(x + 34, 404, 4, 1, 34, 52, 14, 0, '#F6CE54', '#5A4E3E', x, 0.6)
    for (let i = 0; i < 8; i++) {
      g += `<path d='M${x + i * w / 8} 392 L${x + (i + 1) * w / 8} 392 L${x + (i + 1) * w / 8 + 10} 348 L${x + i * w / 8 + 10} 348 Z' fill='${i % 2 ? '#F6EEDC' : c1}'/>`
    }
    for (let i = 0; i < 8; i++) g += `<path d='M${x + i * w / 8} 392 a${w / 16} 13 0 0 0 ${w / 8} 0 Z' fill='${i % 2 ? '#F6EEDC' : c1}'/>`
    return g
  }
  s += awning(52, 268, accent) + awning(396, 282, sage) + awning(762, 262, '#4A5D6B')
  // 街道：石板路透视线 + 斑马线
  s += `<rect y='470' width='${W}' height='170' fill='#B8A888'/>`
  for (let i = 0; i < 9; i++) s += `<line x1='${i * 140 - 60}' y1='640' x2='${i * 118 + 30}' y2='470' stroke='#9A8A6A' stroke-width='4' opacity='0.7'/>`
  for (const y of [502, 546, 596]) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='#9A8A6A' stroke-width='4' opacity='0.6'/>`
  s += grain(0, 474, W, 160, '#8A7A5C', 231, 110, 3)
  // 行道树两棵
  const streetTree = (x: number, seed: number) => {
    let g = `<path d='M${x - 13} 486 C${x - 8} 400 ${x - 16} 330 ${x - 4} 262 L${x + 14} 262 C${x + 10} 340 ${x + 14} 410 ${x + 16} 486 Z' fill='#57452F'/>`
    g += `<path d='M${x} 300 C${x - 60} 262 ${x - 96} 258 ${x - 128} 222 M${x + 4} 286 C${x + 62} 250 ${x + 98} 246 ${x + 128} 214' stroke='#57452F' stroke-width='13' fill='none' stroke-linecap='round'/>`
    g += leafCluster(x, 196, 108, '#4A5D43', '#6E8A5E', seed, 18)
    g += leafCluster(x - 104, 238, 66, '#4A5D43', '#7A9B6D', seed + 3, 12)
    g += leafCluster(x + 108, 232, 70, '#43563C', '#6E8A5E', seed + 5, 12)
    const rnd = seeded(seed + 9)
    for (let i = 0; i < 16; i++) g += `<circle cx='${r1(x - 120 + rnd() * 240)}' cy='${r1(130 + rnd() * 150)}' r='${r1(4 + rnd() * 4)}' fill='#E8B33D' opacity='0.85'/>`
    return g
  }
  s += streetTree(356, 241) + streetTree(724, 251)
  // 花摊：木箱 + 花束阵列
  s += `<rect x='856' y='486' width='196' height='74' fill='#8A6D4A'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='856' y1='${504 + i * 18}' x2='1052' y2='${504 + i * 18}' stroke='#6E5638' stroke-width='4'/>`
  const rndF = seeded(261)
  for (let i = 0; i < 26; i++) {
    const x = 868 + rndF() * 172, y = 420 + rndF() * 62
    s += `<line x1='${r1(x)}' y1='492' x2='${r1(x)}' y2='${r1(y + 10)}' stroke='#4A5D43' stroke-width='4'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(10 + rndF() * 7)}' fill='${[accent, '#E8B33D', '#E9A0A0', '#F6EEDC'][i % 4]}'/><circle cx='${r1(x)}' cy='${r1(y)}' r='4' fill='#8A5A2B'/>`
  }
  // 骑行者剪影：自行车（轮辐/车架/花篮）+ 人物
  const bike = (cx: number, cy: number) => {
    let g = `<ellipse cx='${cx}' cy='${cy + 104}' rx='210' ry='16' fill='#000000' opacity='0.18'/>`
    for (const wx of [cx - 138, cx + 138]) {
      g += `<circle cx='${wx}' cy='${cy + 58}' r='62' fill='none' stroke='${ink}' stroke-width='8'/>`
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2
        g += `<line x1='${wx}' y1='${cy + 58}' x2='${r1(wx + Math.cos(a) * 58)}' y2='${r1(cy + 58 + Math.sin(a) * 58)}' stroke='${ink}' stroke-width='2.5' opacity='0.65'/>`
      }
      g += `<circle cx='${wx}' cy='${cy + 58}' r='9' fill='${ink}'/>`
    }
    g += `<path d='M${cx - 138} ${cy + 58} L${cx - 30} ${cy - 44} L${cx + 92} ${cy - 34} L${cx + 138} ${cy + 58} M${cx - 30} ${cy - 44} L${cx + 6} ${cy + 58} L${cx + 92} ${cy - 34} M${cx - 138} ${cy + 58} L${cx + 6} ${cy + 58}' stroke='${accent}' stroke-width='10' fill='none' stroke-linejoin='round'/>`
    g += `<path d='M${cx - 58} ${cy - 58} h52' stroke='${ink}' stroke-width='11' stroke-linecap='round'/><path d='M${cx + 92} ${cy - 34} L${cx + 108} ${cy - 72} M${cx + 86} ${cy - 76} q30 -12 44 4' stroke='${ink}' stroke-width='8' fill='none' stroke-linecap='round'/>`
    g += `<circle cx='${cx + 6}' cy='${cy + 58}' r='17' fill='none' stroke='${ink}' stroke-width='6'/>`
    // 前篮 + 花与法棍
    g += `<path d='M${cx + 116} ${cy - 52} h84 l-14 58 h-56 Z' fill='#C9A87C'/>`
    for (let i = 0; i < 4; i++) g += `<line x1='${cx + 122 + i * 20}' y1='${cy - 50}' x2='${cx + 128 + i * 17}' y2='${cy + 4}' stroke='#9A7A4E' stroke-width='4'/>`
    g += `<path d='M${cx + 150} ${cy - 56} l34 -64 q16 -8 22 8 l-24 62 Z' fill='#D9A45B'/><path d='M${cx + 168} ${cy - 96} l18 6 M${cx + 178} ${cy - 116} l18 6' stroke='#B57E35' stroke-width='5' stroke-linecap='round'/>`
    for (let i = 0; i < 7; i++) g += `<circle cx='${cx + 126 + i * 12}' cy='${cy - 62 - (i % 3) * 12}' r='11' fill='${[accent, '#E8B33D', '#E9A0A0'][i % 3]}'/>`
    return g
  }
  s += bike(452, 512)
  // 人物：长裙、草帽、蹬车腿、手臂扶把
  s += `<path d='M428 470 C402 420 404 372 434 336 L478 348 C496 392 494 436 478 474 Z' fill='${sage}'/>`
  s += `<path d='M434 336 C420 300 430 268 458 258 C488 268 496 302 482 340 Z' fill='#E8C39A'/>`
  s += `<ellipse cx='458' cy='252' rx='72' ry='17' fill='#E8D9AE'/><path d='M420 252 a38 30 0 0 1 76 0 Z' fill='#DCC488'/><path d='M420 246 h76' stroke='${accent}' stroke-width='9'/>`
  s += `<path d='M472 356 C516 380 544 410 556 442' stroke='#E8C39A' stroke-width='19' fill='none' stroke-linecap='round'/>`
  s += `<path d='M452 468 C478 500 476 532 458 562 L492 574' stroke='#3E4A3A' stroke-width='21' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<path d='M428 470 C404 498 398 528 412 556 L442 548' stroke='#4A5D43' stroke-width='21' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`
  s += `<path d='M484 566 h34 M434 540 h32' stroke='${ink}' stroke-width='12' stroke-linecap='round'/>`
  s += `<path d='M404 356 C372 386 356 424 362 462 C386 448 402 410 404 356 Z' fill='#93A178'/>`
  // 鸟与落叶
  for (const [x, y, k] of [[196, 96, 1], [286, 130, 0.7], [620, 78, 0.85]] as const) {
    s += `<path d='M${x - 24 * k} ${y} Q${x - 7 * k} ${y - 14 * k} ${x} ${y} Q${x + 7 * k} ${y - 14 * k} ${x + 24 * k} ${y}' stroke='${ink}' stroke-width='${3.4 * k}' fill='none' stroke-linecap='round'/>`
  }
  const rndL = seeded(271)
  for (let i = 0; i < 30; i++) s += `<ellipse cx='${r1(rndL() * W)}' cy='${r1(486 + rndL() * 140)}' rx='${r1(7 + rndL() * 7)}' ry='${r1(3.5 + rndL() * 3)}' fill='${i % 3 ? sage : '#C9A227'}' opacity='0.65' transform='rotate(${r1(rndL() * 90)} ${r1(rndL() * W)} 540)'/>`
  return uri(W, H, s)
}

// ── 4. mag-japan-minimal：床之间静物 ────────────────────────────
// 壁龛挂轴、插花、茶碗、榻榻米与障子光——与「余白之美」互文，撤望远镜配图。
export function japanStillArt(): string {
  const W = 470, H = 590
  const ink = '#1F2430', accent = '#B0413E', wood = '#8A6D4A', tatami = '#D8CCA6'
  let s = `<rect width='${W}' height='${H}' fill='#EFE8D8'/>`
  // 障子窗光（左上格栅 + 斜光束）
  s += `<rect x='0' y='0' width='196' height='330' fill='#F8F3E4'/>`
  for (let x = 0; x <= 196; x += 49) s += `<line x1='${x}' y1='0' x2='${x}' y2='330' stroke='${wood}' stroke-width='5' opacity='0.75'/>`
  for (let y = 0; y <= 330; y += 55) s += `<line x1='0' y1='${y}' x2='196' y2='${y}' stroke='${wood}' stroke-width='5' opacity='0.75'/>`
  s += `<path d='M0 330 L196 250 L470 470 L470 590 L120 590 Z' fill='#FFF6DC' opacity='0.42'/>`
  s += `<path d='M0 200 L196 130 L420 330 L300 420 L0 330 Z' fill='#FFF6DC' opacity='0.3'/>`
  // 壁龛：木柱、挂轴（水墨远山与朱印）、龛台
  s += `<rect x='238' y='28' width='204' height='372' fill='#E3D8BE'/>`
  s += `<rect x='238' y='28' width='16' height='372' fill='${wood}'/><rect x='426' y='28' width='16' height='372' fill='${wood}'/>`
  s += `<rect x='282' y='52' width='116' height='286' fill='#FBF7EE' stroke='${ink}' stroke-width='3'/>`
  s += `<rect x='282' y='52' width='116' height='30' fill='#7A8461'/><rect x='282' y='300' width='116' height='38' fill='#7A8461'/>`
  s += `<path d='M292 272 L330 188 L362 238 L392 176 L392 272 Z' fill='#5C6B5E' opacity='0.8'/>`
  s += `<path d='M292 272 L322 214 L348 252 L372 208 L392 244 L392 272 Z' fill='#3E4A42' opacity='0.85'/>`
  s += `<circle cx='364' cy='128' r='17' fill='${accent}' opacity='0.88'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M300 ${286 + i * 0} q20 -8 40 0' stroke='none' fill='none'/>`
  s += `<rect x='368' y='258' width='15' height='15' fill='${accent}'/>`
  s += `<line x1='272' y1='346' x2='408' y2='346' stroke='${wood}' stroke-width='8' stroke-linecap='round'/>`
  s += `<rect x='226' y='400' width='228' height='18' fill='${wood}'/>`
  // 插花：陶瓶 + 弯枝 + 梅花/叶
  s += `<ellipse cx='150' cy='478' rx='118' ry='15' fill='#000000' opacity='0.14'/>`
  s += `<path d='M118 478 C104 430 112 396 132 374 L136 348 h30 l4 26 C190 398 196 434 184 478 Z' fill='#4A4238'/>`
  s += `<path d='M118 478 C110 438 116 406 130 384 L146 384 C136 414 134 448 140 478 Z' fill='#5E5346'/>`
  s += `<ellipse cx='151' cy='348' rx='17' ry='7' fill='#2E2820'/>`
  const branches: Array<[number, number, number, number]> = [[151, 348, 66, 196], [151, 348, 150, 150], [151, 348, 238, 212], [104, 262, 44, 300], [196, 268, 262, 300]]
  for (const [x1, y1, x2, y2] of branches) {
    s += `<path d='M${x1} ${y1} Q${r1((x1 + x2) / 2 + 18)} ${r1((y1 + y2) / 2)} ${x2} ${y2}' stroke='#4A3826' stroke-width='${x1 === 151 ? 8 : 5}' fill='none' stroke-linecap='round'/>`
  }
  const rndP = seeded(301)
  for (let i = 0; i < 42; i++) {
    const t = rndP(), br = branches[Math.floor(rndP() * 3)]
    const x = br[0] + (br[2] - br[0]) * t + (rndP() * 44 - 22)
    const y = br[1] + (br[3] - br[1]) * t + (rndP() * 36 - 18)
    if (i % 3 === 2) s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='13' ry='6' fill='#7A8461' transform='rotate(${r1(rndP() * 90 - 45)} ${r1(x)} ${r1(y)})'/>`
    else {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2
        s += `<circle cx='${r1(x + Math.cos(a) * 8)}' cy='${r1(y + Math.sin(a) * 8)}' r='7.5' fill='${i % 2 ? '#E9A0A0' : '#F2C4C4'}'/>`
      }
      s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='3.6' fill='#B45309'/>`
    }
  }
  // 茶席：小桌、茶碗（茶筅痕）、茶壶、菓子碟
  s += `<rect x='248' y='452' width='196' height='14' fill='#3E362C'/><path d='M264 466 l-8 52 M428 466 l8 52' stroke='#3E362C' stroke-width='10' stroke-linecap='round'/>`
  s += `<path d='M286 452 l8 -40 h72 l8 40 Z' fill='#2E3A42'/>`
  s += `<ellipse cx='330' cy='412' rx='38' ry='10' fill='#7A9B6D'/><ellipse cx='330' cy='410' rx='30' ry='7' fill='#93B183'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M${308 + i * 9} 410 q4 -6 9 0' stroke='#5C7350' stroke-width='2.5' fill='none'/>`
  s += `<path d='M318 384 q-8 -18 2 -32 M342 384 q-8 -18 2 -32' stroke='#FFFFFF' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.85'/>`
  s += `<path d='M392 452 C390 424 404 408 424 408 C444 408 456 426 454 452 Z' fill='${ink}'/>`
  s += `<path d='M392 434 C376 430 368 418 372 406 C386 412 394 422 398 430 Z' fill='${ink}'/>`
  s += `<path d='M452 426 q24 -2 24 14 q0 14 -22 14' fill='none' stroke='${ink}' stroke-width='7'/>`
  s += `<ellipse cx='272' cy='448' rx='30' ry='9' fill='#FBF7EE' stroke='${wood}' stroke-width='3'/>`
  s += `<circle cx='262' cy='440' r='11' fill='#E9A0A0'/><circle cx='282' cy='440' r='11' fill='#F6EEDC'/>`
  // 榻榻米地面：席面分块 + 镶边 + 编织纹
  s += `<rect y='478' width='${W}' height='112' fill='${tatami}'/>`
  for (const x of [0, 157, 314]) {
    s += `<rect x='${x}' y='478' width='157' height='112' fill='none' stroke='#5C6B5E' stroke-width='7'/>`
    for (let i = 1; i < 7; i++) s += `<line x1='${x + 8}' y1='${478 + i * 16}' x2='${x + 149}' y2='${478 + i * 16}' stroke='#B8A87E' stroke-width='2' opacity='0.65'/>`
  }
  // 散落花瓣与石灯笼小景（右下前景）
  const rndS = seeded(311)
  for (let i = 0; i < 26; i++) s += `<ellipse cx='${r1(30 + rndS() * 410)}' cy='${r1(486 + rndS() * 92)}' rx='${r1(6 + rndS() * 6)}' ry='${r1(3 + rndS() * 3)}' fill='#E9A0A0' opacity='0.75' transform='rotate(${r1(rndS() * 90)} 235 532)'/>`
  s += grain(0, 0, W, H, wood, 313, 70, 1.8)
  return uri(W, H, s)
}

// ── 5. mag-tech-monthly：机房与芯片 ─────────────────────────────
// 服务器机柜走廊透视 + 前景 GPU 芯片与电路走线，互文「模型成为基础设施」。
export function serverHallArt(): string {
  const W = 860, H = 860
  const bg = '#0D1526', rack = '#16233C', edge = '#2A3D5E', blue = '#3B82F6', cyan = '#7DD3FC', pale = '#E8EDF7'
  let s = `<rect width='${W}' height='${H}' fill='${bg}'/>`
  // 远端光门与走廊透视线
  s += `<rect x='352' y='210' width='156' height='330' fill='#1D3A66'/>`
  s += `<rect x='372' y='232' width='116' height='308' fill='#2A5AA8' opacity='0.75'/>`
  for (const [x1, y1, x2, y2] of [[0, 60, 352, 210], [860, 60, 508, 210], [0, 860, 352, 540], [860, 860, 508, 540], [430, 0, 430, 210]] as const) {
    s += `<line x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}' stroke='${edge}' stroke-width='4'/>`
  }
  // 天花灯带（透视收缩）
  for (let i = 0; i < 6; i++) {
    const t = i / 6, y = 44 + t * 150, half = 330 - t * 238
    s += `<rect x='${r1(430 - half)}' y='${r1(y)}' width='${r1(half * 2)}' height='${r1(15 - t * 8)}' fill='${cyan}' opacity='${r1(0.85 - t * 0.45)}'/>`
  }
  // 两侧机柜阵列：柜体、单元槽、状态灯、网线束
  const rackRow = (side: 1 | -1, seed: number) => {
    const rnd = seeded(seed)
    let g = ''
    for (let i = 0; i < 4; i++) {
      const t = i / 4
      const xEdge = side < 0 ? 24 + t * 300 : 836 - t * 300
      const wdt = 252 - t * 128
      const x = side < 0 ? xEdge : xEdge - wdt
      const top = 118 + t * 104, bot = 812 - t * 238
      g += `<rect x='${r1(x)}' y='${r1(top)}' width='${r1(wdt)}' height='${r1(bot - top)}' fill='${i % 2 ? rack : '#1A2A48'}' stroke='${edge}' stroke-width='4'/>`
      const units = 9 - i
      for (let u = 0; u < units; u++) {
        const uy = top + 18 + u * ((bot - top - 36) / units)
        const uh = (bot - top - 36) / units - 9
        g += `<rect x='${r1(x + 14)}' y='${r1(uy)}' width='${r1(wdt - 28)}' height='${r1(uh)}' fill='#0F1B30' stroke='${edge}' stroke-width='2'/>`
        for (let d = 0; d < 6; d++) {
          g += `<circle cx='${r1(x + 30 + d * (wdt - 60) / 5)}' cy='${r1(uy + uh / 2)}' r='${r1(4.6 - t * 1.6)}' fill='${rnd() > 0.24 ? (rnd() > 0.82 ? '#F2C230' : blue) : '#334155'}' opacity='${r1(0.65 + rnd() * 0.35)}'/>`
        }
        g += `<rect x='${r1(x + 22)}' y='${r1(uy + uh - 9)}' width='${r1((wdt - 44) * (0.3 + rnd() * 0.6))}' height='4' fill='${cyan}' opacity='0.5'/>`
      }
      // 柜顶线缆桥架
      g += `<path d='M${r1(x + wdt / 2)} ${r1(top)} C${r1(x + wdt / 2)} ${r1(top - 46)} 430 ${r1(96 + t * 90)} 430 ${r1(120 + t * 96)}' stroke='${blue}' stroke-width='${r1(6 - t * 2.4)}' fill='none' opacity='0.65'/>`
    }
    return g
  }
  s += rackRow(-1, 401) + rackRow(1, 409)
  // 地面反光与冷通道地贴线
  s += `<path d='M250 860 L382 540 L478 540 L610 860 Z' fill='#13223E'/>`
  for (let i = 0; i < 6; i++) {
    const t = i / 6, y = 566 + t * 272, half = 52 + t * 118
    s += `<line x1='${r1(430 - half)}' y1='${r1(y)}' x2='${r1(430 + half)}' y2='${r1(y)}' stroke='${blue}' stroke-width='${r1(3 + t * 4)}' opacity='${r1(0.35 + t * 0.45)}'/>`
  }
  s += `<path d='M382 540 L250 860 M478 540 L610 860' stroke='${cyan}' stroke-width='5' opacity='0.8'/>`
  // 前景芯片：基板、引脚、核心 die、走线与电容（压右下角）
  const cx = 612, cy = 636
  s += `<rect x='${cx - 196}' y='${cy - 168}' width='392' height='336' rx='18' fill='#0B2E2A' stroke='#1F6B5E' stroke-width='5'/>`
  const rndC = seeded(419)
  for (let i = 0; i < 34; i++) {
    const x = cx - 178 + rndC() * 356, y = cy - 150 + rndC() * 300
    if (Math.abs(x - cx) < 104 && Math.abs(y - cy) < 92) continue
    s += `<path d='M${r1(x)} ${r1(y)} h${r1((rndC() * 90 - 45))} v${r1((rndC() * 70 - 35))}' stroke='#2E8A76' stroke-width='4' fill='none' opacity='0.8'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='6' fill='#C9A227'/>`
  }
  for (let i = 0; i < 14; i++) {
    const px = cx - 156 + i * 24
    s += `<rect x='${px}' y='${cy - 196}' width='12' height='30' fill='#C9A227'/><rect x='${px}' y='${cy + 166}' width='12' height='30' fill='#C9A227'/>`
  }
  for (let i = 0; i < 11; i++) {
    const py = cy - 132 + i * 27
    s += `<rect x='${cx - 224}' y='${py}' width='30' height='12' fill='#C9A227'/><rect x='${cx + 194}' y='${py}' width='30' height='12' fill='#C9A227'/>`
  }
  s += `<rect x='${cx - 104}' y='${cy - 92}' width='208' height='184' rx='12' fill='#1E293B' stroke='${cyan}' stroke-width='4'/>`
  s += `<rect x='${cx - 74}' y='${cy - 62}' width='148' height='124' fill='#24344E'/>`
  s += windowGrid(cx - 62, cy - 50, 6, 5, 15, 15, 6, 6, cyan, '#16233C', 421, 0.55)
  s += `<text x='${cx}' y='${cy + 84}' font-family='monospace' font-size='27' font-weight='700' fill='${pale}' text-anchor='middle'>AI-CORE</text>`
  for (const [x, y] of [[cx - 164, cy - 132], [cx + 140, cy - 132], [cx - 164, cy + 116], [cx + 140, cy + 116]] as const) {
    s += `<rect x='${x}' y='${y}' width='26' height='40' rx='6' fill='#334155'/><rect x='${x}' y='${y}' width='26' height='10' fill='#94A3B8'/>`
  }
  // 巡检工程师剪影（左前景，推车与平板）
  s += `<ellipse cx='176' cy='830' rx='120' ry='15' fill='#000000' opacity='0.4'/>`
  s += `<circle cx='168' cy='596' r='31' fill='#0A0F1C' stroke='${cyan}' stroke-width='3'/>`
  s += `<path d='M168 628 C142 676 138 730 146 786 L164 786 L174 714 L190 786 L208 786 C214 724 206 668 188 628 Z' fill='#0A0F1C' stroke='${cyan}' stroke-width='3'/>`
  s += `<path d='M186 656 C222 672 246 696 258 726' stroke='#0A0F1C' stroke-width='21' fill='none' stroke-linecap='round'/>`
  s += `<rect x='246' y='712' width='58' height='42' rx='6' fill='${pale}' transform='rotate(14 275 733)'/>`
  s += `<path d='M254 724 l40 10 M252 738 l40 10' stroke='${blue}' stroke-width='5'/>`
  s += `<rect x='64' y='742' width='74' height='58' fill='#16233C' stroke='${edge}' stroke-width='4'/>`
  s += windowGrid(74, 752, 3, 2, 14, 10, 6, 8, blue, '#0F1B30', 431, 0.7)
  s += `<circle cx='82' cy='816' r='13' fill='#0A0F1C' stroke='${cyan}' stroke-width='3'/><circle cx='122' cy='816' r='13' fill='#0A0F1C' stroke='${cyan}' stroke-width='3'/>`
  return uri(W, H, s)
}

// ── 6. mag-finance-review：交易大厅 ─────────────────────────────
// 行情大屏（抽象 K 线无数字）、交易席位阵列、人物剪影、立柱与挂钟。
export function tradingHallArt(): string {
  const W = 620, H = 430
  const navy = '#0F172A', red = '#B91C1C', green = '#047857', pale = '#E8EDF7', gold = '#C9A227'
  let s = `<rect width='${W}' height='${H}' fill='#E9EDF3'/>`
  // 大厅拱顶与立柱
  s += `<path d='M0 86 Q310 6 620 86 L620 0 L0 0 Z' fill='${navy}'/>`
  for (let i = 0; i < 7; i++) s += `<path d='M${40 + i * 90} 78 Q310 ${-30 + i * 4} ${580 - i * 90} 78' stroke='${gold}' stroke-width='2.5' fill='none' opacity='0.4'/>`
  for (const x of [18, 578]) {
    s += `<rect x='${x}' y='70' width='26' height='300' fill='#CBD5E1'/><rect x='${x - 5}' y='62' width='36' height='16' fill='${navy}'/><rect x='${x - 5}' y='362' width='36' height='16' fill='${navy}'/>`
    for (let i = 0; i < 5; i++) s += `<line x1='${x + 5 + i * 5}' y1='82' x2='${x + 5 + i * 5}' y2='358' stroke='#94A3B8' stroke-width='2'/>`
  }
  // 行情大屏：K 线蜡烛（无编造数字）+ 均线 + 侧栏色块行
  s += `<rect x='66' y='62' width='488' height='196' fill='${navy}' stroke='${gold}' stroke-width='4'/>`
  const rndK = seeded(501)
  let price = 168
  const closes: Array<[number, number]> = []
  for (let i = 0; i < 26; i++) {
    const x = 92 + i * 14.6
    const open = price
    price += (rndK() - 0.44) * 34
    price = Math.max(92, Math.min(226, price))
    const up = price < open
    const top = Math.min(open, price), bot = Math.max(open, price)
    s += `<line x1='${r1(x + 5)}' y1='${r1(top - 8 - rndK() * 10)}' x2='${r1(x + 5)}' y2='${r1(bot + 8 + rndK() * 10)}' stroke='${up ? red : green}' stroke-width='3'/>`
    s += `<rect x='${r1(x)}' y='${r1(top)}' width='10' height='${r1(Math.max(7, bot - top))}' fill='${up ? red : green}'/>`
    closes.push([x + 5, price])
  }
  s += `<path d='M${closes.map(([x, y]) => `${r1(x)} ${r1(y - 14)}`).join(' L')}' stroke='${gold}' stroke-width='3.5' fill='none' opacity='0.9'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='84' y1='${92 + i * 38}' x2='484' y2='${92 + i * 38}' stroke='${pale}' stroke-width='1.6' opacity='0.16'/>`
  for (let r = 0; r < 7; r++) {
    s += `<rect x='496' y='${78 + r * 25}' width='24' height='11' fill='${pale}' opacity='${r1(0.35 + rndK() * 0.5)}'/>`
    s += `<rect x='526' y='${78 + r * 25}' width='16' height='11' fill='${r % 3 === 2 ? green : red}' opacity='0.9'/>`
  }
  // 挂钟（大屏上方）
  s += `<circle cx='310' cy='40' r='27' fill='#FBF7EE' stroke='${gold}' stroke-width='5'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<line x1='${r1(310 + Math.cos(a) * 20)}' y1='${r1(40 + Math.sin(a) * 20)}' x2='${r1(310 + Math.cos(a) * 24)}' y2='${r1(40 + Math.sin(a) * 24)}' stroke='${navy}' stroke-width='2.5'/>`
  }
  s += `<path d='M310 40 L310 24 M310 40 L323 47' stroke='${navy}' stroke-width='4' stroke-linecap='round'/>`
  // 交易席位：三排弧形长桌 + 显示器阵列 + 座椅
  const deskRow = (y: number, scale: number, seed: number) => {
    const rnd = seeded(seed)
    let g = `<path d='M${70 - scale * 26} ${y + 44 * scale} Q310 ${y - 8 * scale} ${550 + scale * 26} ${y + 44 * scale} L${550 + scale * 26} ${y + 66 * scale} Q310 ${y + 18 * scale} ${70 - scale * 26} ${y + 66 * scale} Z' fill='#334155'/>`
    const n = 6
    for (let i = 0; i < n; i++) {
      const x = 104 + i * 82 - scale * 10
      const my = y - 30 * scale + Math.abs(i - 2.5) * 5 * scale
      g += `<rect x='${r1(x)}' y='${r1(my)}' width='${r1(58 * scale)}' height='${r1(40 * scale)}' fill='${navy}' stroke='#64748B' stroke-width='2.5'/>`
      for (let r = 0; r < 3; r++) {
        g += `<rect x='${r1(x + 6 * scale)}' y='${r1(my + (6 + r * 11) * scale)}' width='${r1((20 + rnd() * 24) * scale)}' height='${r1(5 * scale)}' fill='${rnd() > 0.4 ? red : green}' opacity='0.9'/>`
      }
      g += `<line x1='${r1(x + 29 * scale)}' y1='${r1(my + 40 * scale)}' x2='${r1(x + 29 * scale)}' y2='${r1(my + 52 * scale)}' stroke='#64748B' stroke-width='4'/>`
      // 座椅背
      g += `<path d='M${r1(x + 8 * scale)} ${r1(y + 84 * scale)} q${r1(21 * scale)} ${r1(-16 * scale)} ${r1(42 * scale)} 0 l0 ${r1(18 * scale)} l${r1(-42 * scale)} 0 Z' fill='#1E293B'/>`
    }
    return g
  }
  // 地面
  s += `<rect y='352' width='${W}' height='78' fill='#CBD5E1'/>`
  for (let i = 0; i < 8; i++) s += `<line x1='${i * 92 - 30}' y1='430' x2='${i * 80 + 40}' y2='352' stroke='#94A3B8' stroke-width='3' opacity='0.7'/>`
  s += deskRow(268, 0.82, 511) + deskRow(322, 1, 521)
  // 交易员剪影：站立打电话、坐席、走动抱文件
  const person = (x: number, y: number, k: number, color: string, pose: number) => {
    let g = `<circle cx='${x}' cy='${y}' r='${15 * k}' fill='${color}'/>`
    g += `<path d='M${x} ${y + 14 * k} C${x - 17 * k} ${y + 44 * k} ${x - 15 * k} ${y + 76 * k} ${x - 12 * k} ${y + 104 * k} L${x + 1 * k} ${y + 104 * k} L${x + 5 * k} ${y + 66 * k} L${x + 13 * k} ${y + 104 * k} L${x + 26 * k} ${y + 104 * k} C${x + 24 * k} ${y + 68 * k} ${x + 20 * k} ${y + 38 * k} ${x + 8 * k} ${y + 16 * k} Z' fill='${color}'/>`
    if (pose === 0) g += `<path d='M${x + 8 * k} ${y + 34 * k} C${x + 30 * k} ${y + 26 * k} ${x + 34 * k} ${y + 10 * k} ${x + 22 * k} ${y - 2 * k}' stroke='${color}' stroke-width='${11 * k}' fill='none' stroke-linecap='round'/><rect x='${x + 14 * k}' y='${y - 12 * k}' width='${17 * k}' height='${9 * k}' rx='${3 * k}' fill='${navy}' transform='rotate(-24 ${x + 22 * k} ${y - 8 * k})'/>`
    if (pose === 1) g += `<path d='M${x - 8 * k} ${y + 36 * k} C${x - 30 * k} ${y + 52 * k} ${x - 36 * k} ${y + 70 * k} ${x - 30 * k} ${y + 88 * k}' stroke='${color}' stroke-width='${11 * k}' fill='none' stroke-linecap='round'/><rect x='${x - 48 * k}' y='${y + 62 * k}' width='${30 * k}' height='${40 * k}' fill='#FBF7EE' stroke='${gold}' stroke-width='2.5' transform='rotate(10 ${x - 33 * k} ${y + 82 * k})'/>`
    if (pose === 2) g += `<path d='M${x + 10 * k} ${y + 38 * k} C${x + 32 * k} ${y + 48 * k} ${x + 40 * k} ${y + 62 * k} ${x + 38 * k} ${y + 80 * k}' stroke='${color}' stroke-width='${11 * k}' fill='none' stroke-linecap='round'/>`
    return g
  }
  s += person(128, 292, 0.92, navy, 0) + person(486, 300, 0.95, '#334155', 1) + person(308, 316, 0.8, '#475569', 2)
  // 纸张飞散与地面反光
  const rndP = seeded(531)
  for (let i = 0; i < 14; i++) {
    const x = 90 + rndP() * 440, y = 262 + rndP() * 90
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='17' height='23' fill='#FFFFFF' opacity='0.85' transform='rotate(${r1(rndP() * 70 - 35)} ${r1(x)} ${r1(y)})'/>`
  }
  s += grain(0, 356, W, 70, '#64748B', 541, 60, 2.2)
  return uri(W, H, s)
}

// ── 7. magazine-vogue-editorial：建筑立面前的人物 ───────────────
// 拱窗立面、长外套宽檐帽人物剪影、购物袋与长影，互文「建筑与生活」。
export function facadeWalkerArt(): string {
  const W = 508, H = 480
  const ink = '#1C1917', cream = '#FAF8F5', stone = '#E3DCCB', red = '#9A3324', gold2 = '#C9A227'
  let s = `<rect width='${W}' height='${H}' fill='${stone}'/>`
  // 立面石材横缝与竖缝
  for (let y = 44; y < 400; y += 44) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='#C9BFA6' stroke-width='3'/>`
  for (let x = 62; x < W; x += 84) s += `<line x1='${x}' y1='0' x2='${x}' y2='400' stroke='#C9BFA6' stroke-width='2.5' opacity='0.7'/>`
  s += grain(0, 0, W, 400, '#A99B7E', 601, 90, 2)
  // 三联拱窗：拱顶、窗棂、室内吊灯与窗帘影
  const archWindow = (x: number, seed: number) => {
    const rnd = seeded(seed)
    let g = `<path d='M${x} 392 L${x} 150 A58 58 0 0 1 ${x + 116} 150 L${x + 116} 392 Z' fill='#2A2723'/>`
    g += `<path d='M${x + 12} 392 L${x + 12} 156 A46 46 0 0 1 ${x + 104} 156 L${x + 104} 392 Z' fill='#4A4238'/>`
    g += `<path d='M${x + 12} 392 L${x + 12} 156 A46 46 0 0 1 ${x + 60} 112 L${x + 60} 392 Z' fill='#5E5346' opacity='0.8'/>`
    for (const dx of [12, 41, 70, 104]) g += `<line x1='${x + dx}' y1='${dx === 12 || dx === 104 ? 170 : 118}' x2='${x + dx}' y2='392' stroke='${ink}' stroke-width='5'/>`
    for (const y of [196, 262, 328]) g += `<line x1='${x + 12}' y1='${y}' x2='${x + 104}' y2='${y}' stroke='${ink}' stroke-width='5'/>`
    // 吊灯光点
    g += `<line x1='${x + 58}' y1='118' x2='${x + 58}' y2='168' stroke='${gold2}' stroke-width='3'/><circle cx='${x + 58}' cy='182' r='15' fill='#F2C230' opacity='0.9'/><circle cx='${x + 58}' cy='182' r='26' fill='#F2C230' opacity='0.25'/>`
    for (let i = 0; i < 10; i++) g += `<rect x='${r1(x + 18 + rnd() * 80)}' y='${r1(210 + rnd() * 160)}' width='${r1(8 + rnd() * 16)}' height='5' fill='#F6CE54' opacity='${r1(0.3 + rnd() * 0.55)}'/>`
    // 窗台花箱
    g += `<rect x='${x - 6}' y='392' width='128' height='18' fill='${ink}'/>`
    g += leafCluster(x + 58, 388, 42, '#4A5D43', '#6E8A5E', seed + 2, 10)
    for (let i = 0; i < 6; i++) g += `<circle cx='${r1(x + 16 + rnd() * 86)}' cy='${r1(368 + rnd() * 22)}' r='6.5' fill='${i % 2 ? red : '#E8B33D'}'/>`
    return g
  }
  s += archWindow(34, 611) + archWindow(196, 619) + archWindow(358, 631)
  // 檐口与门牌
  s += `<rect y='0' width='${W}' height='26' fill='${ink}'/><rect y='26' width='${W}' height='8' fill='${red}'/>`
  s += `<rect x='446' y='52' width='42' height='56' fill='${ink}'/><text x='467' y='92' font-family='Georgia,serif' font-size='32' fill='${cream}' text-anchor='middle'>9</text>`
  // 人行道与长影
  s += `<rect y='410' width='${W}' height='70' fill='#B8AE97'/>`
  for (let x = 0; x < W; x += 72) s += `<line x1='${x}' y1='480' x2='${x + 26}' y2='410' stroke='#9A8F76' stroke-width='3.5'/>`
  s += `<path d='M252 448 L452 480 L508 480 L330 432 Z' fill='#000000' opacity='0.22'/>`
  // 人物：宽檐帽、长外套、围巾飘带、高跟步态、购物袋
  const px = 252
  s += `<path d='M${px - 8} 300 C${px - 44} 348 ${px - 58} 402 ${px - 66} 446 L${px + 62} 446 C${px + 52} 392 ${px + 38} 340 ${px + 14} 302 Z' fill='${ink}'/>`
  s += `<path d='M${px - 8} 300 C${px - 30} 352 ${px - 40} 402 ${px - 44} 446 L${px + 6} 446 C${px} 392 ${px + 2} 344 ${px + 4} 306 Z' fill='#33302B'/>`
  for (let i = 0; i < 4; i++) s += `<circle cx='${px + 20}' cy='${330 + i * 30}' r='5' fill='${gold2}'/>`
  s += `<path d='M${px - 14} 292 L${px + 22} 292 L${px + 30} 330 L${px - 22} 330 Z' fill='${red}'/>`
  s += `<path d='M${px + 22} 300 C${px + 74} 288 ${px + 108} 306 ${px + 128} 342 C${px + 92} 344 ${px + 56} 332 ${px + 30} 322 Z' fill='${red}'/>`
  s += `<path d='M${px + 96} 322 l22 16 M${px + 82} 312 l20 18' stroke='#7A271B' stroke-width='4' stroke-linecap='round'/>`
  // 头与帽
  s += `<circle cx='${px + 2}' cy='262' r='27' fill='#E8C39A'/>`
  s += `<path d='M${px + 24} 246 C${px + 44} 276 ${px + 42} 308 ${px + 28} 330 C${px + 16} 300 ${px + 14} 272 ${px + 24} 246 Z' fill='#2E2418'/>`
  s += `<ellipse cx='${px}' cy='240' rx='76' ry='16' fill='${ink}' transform='rotate(-7 ${px} 240)'/>`
  s += `<path d='M${px - 36} 240 a38 34 0 0 1 76 -6 l4 10 l-84 4 Z' fill='${ink}'/>`
  s += `<path d='M${px - 38} 234 q40 12 80 2' stroke='${red}' stroke-width='9' fill='none'/>`
  // 手臂与购物袋
  s += `<path d='M${px - 30} 318 C${px - 66} 348 ${px - 82} 384 ${px - 84} 418' stroke='${ink}' stroke-width='24' fill='none' stroke-linecap='round'/>`
  s += `<path d='M${px + 34} 322 C${px + 66} 352 ${px + 80} 384 ${px + 82} 414' stroke='${ink}' stroke-width='24' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='${px - 84}' cy='424' r='12' fill='#E8C39A'/><circle cx='${px + 82}' cy='420' r='12' fill='#E8C39A'/>`
  s += `<path d='M${px + 52} 428 h66 l8 52 h-82 Z' fill='${cream}' stroke='${ink}' stroke-width='4'/>`
  s += `<path d='M${px + 68} 428 q16 -26 34 0' fill='none' stroke='${ink}' stroke-width='5'/>`
  s += `<circle cx='${px + 85}' cy='454' r='13' fill='none' stroke='${red}' stroke-width='4'/>`
  s += `<path d='M${px - 118} 434 h54 l6 46 h-66 Z' fill='${red}'/>`
  s += `<path d='M${px - 104} 434 q13 -22 28 0' fill='none' stroke='${ink}' stroke-width='5'/>`
  // 腿与高跟鞋（步态）
  s += `<path d='M${px - 22} 444 L${px - 40} 478 M${px + 30} 444 L${px + 62} 470' stroke='#2E2418' stroke-width='17' stroke-linecap='round'/>`
  s += `<path d='M${px - 58} 480 h34 l-6 -12 h-22 Z M${px + 52} 462 l32 12 l-16 8 l-20 -10 Z' fill='${red}'/>`
  // 鸽子两只
  for (const [x, y, dir] of [[86, 452, 1], [416, 446, -1]] as const) {
    s += `<ellipse cx='${x}' cy='${y}' rx='24' ry='15' fill='#8A93A3'/><circle cx='${x + dir * 24}' cy='${y - 12}' r='10' fill='#6E7889'/><path d='M${x + dir * 33} ${y - 12} l${dir * 12} 4 l${-dir * 12} 5 Z' fill='#E8B33D'/><path d='M${x - dir * 22} ${y - 4} l${-dir * 22} -8 l4 16 Z' fill='#6E7889'/><path d='M${x - 6} ${y + 14} v10 M${x + 8} ${y + 14} v10' stroke='${red}' stroke-width='3.5'/>`
  }
  return uri(W, H, s)
}

// ── 8. quotes-giant-marks：苹果树下与学位帽 ─────────────────────
// 互文 Stay hungry, stay foolish：果园小径、背包青年、抛起的学位帽，填满下半幅。
export function orchardQuoteArt(): string {
  const W = 1000, H = 520
  const ink = '#1C1917', accent = '#D97706', green = '#4A5D43', green2 = '#6E8A5E'
  let s = `<defs><linearGradient id='morn' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FDF6E3'/><stop offset='1' stop-color='#F3E5C0'/></linearGradient></defs>`
  s += `<rect width='${W}' height='${H}' fill='url(#morn)'/>`
  s += `<circle cx='852' cy='86' r='72' fill='#F2C230' opacity='0.35'/><circle cx='852' cy='86' r='48' fill='#F2C230'/>`
  // 远山与果园行列（透视）
  s += `<path d='M0 238 L170 158 L330 222 L520 146 L700 218 L880 160 L1000 214 L1000 520 L0 520 Z' fill='#B9C4A4' opacity='0.75'/>`
  s += `<path d='M0 320 Q260 262 520 306 Q780 348 1000 300 L1000 520 L0 520 Z' fill='#8FA876'/>`
  s += `<path d='M0 404 Q300 356 600 392 Q830 418 1000 388 L1000 520 L0 520 Z' fill='#6E8A5E'/>`
  // 小径
  s += `<path d='M430 520 C470 452 492 410 506 362 C516 328 540 306 574 292 L612 306 C578 330 556 362 544 402 C530 448 542 486 574 520 Z' fill='#E8D9AE'/>`
  const rndS = seeded(701)
  for (let i = 0; i < 30; i++) s += `<ellipse cx='${r1(452 + rndS() * 110)}' cy='${r1(330 + rndS() * 180)}' rx='${r1(7 + rndS() * 12)}' ry='${r1(3.5 + rndS() * 5)}' fill='#C9B48A' opacity='0.8'/>`
  // 果树行：远小近大，苹果点缀
  const appleTree = (x: number, groundY: number, h: number, seed: number) => {
    const rnd = seeded(seed)
    let g = `<path d='M${x - h * 0.045} ${groundY} C${x - h * 0.03} ${groundY - h * 0.34} ${x - h * 0.05} ${groundY - h * 0.5} ${x} ${groundY - h * 0.62} C${x + h * 0.05} ${groundY - h * 0.5} ${x + h * 0.03} ${groundY - h * 0.34} ${x + h * 0.045} ${groundY} Z' fill='#57452F'/>`
    g += `<path d='M${x} ${groundY - h * 0.52} C${x - h * 0.2} ${groundY - h * 0.68} ${x - h * 0.3} ${groundY - h * 0.7} ${x - h * 0.38} ${groundY - h * 0.82} M${x} ${groundY - h * 0.55} C${x + h * 0.18} ${groundY - h * 0.7} ${x + h * 0.28} ${groundY - h * 0.72} ${x + h * 0.36} ${groundY - h * 0.84}' stroke='#57452F' stroke-width='${r1(h * 0.045)}' fill='none' stroke-linecap='round'/>`
    g += leafCluster(x, groundY - h * 0.8, h * 0.34, green, green2, seed + 1, 16)
    g += leafCluster(x - h * 0.3, groundY - h * 0.66, h * 0.22, green, '#7A9B6D', seed + 2, 11)
    g += leafCluster(x + h * 0.3, groundY - h * 0.68, h * 0.23, '#43563C', green2, seed + 3, 11)
    const n = Math.round(h / 13)
    for (let i = 0; i < n; i++) {
      const ax = x + (rnd() - 0.5) * h * 0.78, ay = groundY - h * (0.58 + rnd() * 0.42)
      g += `<circle cx='${r1(ax)}' cy='${r1(ay)}' r='${r1(h * 0.032)}' fill='${rnd() > 0.3 ? '#C0392B' : accent}'/><path d='M${r1(ax)} ${r1(ay - h * 0.032)} q${r1(h * 0.02)} ${r1(-h * 0.03)} ${r1(h * 0.045)} ${r1(-h * 0.028)}' stroke='#43563C' stroke-width='${r1(h * 0.014)}' fill='none'/>`
    }
    return g
  }
  s += appleTree(120, 392, 218, 711) + appleTree(872, 386, 226, 721) + appleTree(316, 348, 152, 731) + appleTree(712, 344, 148, 741)
  s += appleTree(196, 500, 330, 751)
  // 木梯靠大树 + 苹果筐
  s += `<path d='M268 502 L356 268 M312 502 L396 282' stroke='#8A6D4A' stroke-width='11' stroke-linecap='round'/>`
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    s += `<line x1='${r1(276 + t * 76)}' y1='${r1(468 - t * 192)}' x2='${r1(320 + t * 68)}' y2='${r1(468 - t * 192)}' stroke='#8A6D4A' stroke-width='8'/>`
  }
  s += `<path d='M330 520 l12 -58 h104 l12 58 Z' fill='#A67C52'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='${336 + i * 4}' y1='${478 + i * 12}' x2='${452 - i * 4}' y2='${478 + i * 12}' stroke='#7A5C3E' stroke-width='4'/>`
  const rndA = seeded(761)
  for (let i = 0; i < 11; i++) s += `<circle cx='${r1(352 + rndA() * 84)}' cy='${r1(448 + rndA() * 22)}' r='15' fill='${i % 3 ? '#C0392B' : accent}'/><path d='M${r1(352 + rndA() * 84)} 436 q6 -10 16 -10' stroke='#43563C' stroke-width='4' fill='none'/>`
  // 青年剪影：背包、仰头、伸手摘苹果
  const px = 640, py = 520
  s += `<ellipse cx='${px}' cy='${py - 4}' rx='86' ry='13' fill='#000000' opacity='0.2'/>`
  s += `<path d='M${px - 16} ${py} L${px - 8} ${py - 104} L${px + 12} ${py - 104} L${px + 22} ${py} L${px + 42} ${py} L${px + 30} ${py - 118} C${px + 34} ${py - 168} ${px + 26} ${py - 206} ${px + 6} ${py - 222} L${px - 26} ${py - 214} C${px - 40} ${py - 176} ${px - 38} ${py - 140} ${px - 30} ${py - 112} L${px - 38} ${py} Z' fill='${ink}'/>`
  s += `<circle cx='${px - 2}' cy='${py - 248}' r='27' fill='${ink}'/>`
  s += `<path d='M${px - 30} ${py - 256} a28 24 0 0 1 56 -4 l2 12 l-60 2 Z' fill='${accent}'/><path d='M${px + 24} ${py - 252} h34 q8 2 4 10 h-40 Z' fill='${accent}'/>`
  s += `<rect x='${px - 72}' y='${py - 216}' width='52' height='82' rx='16' fill='${accent}'/>`
  s += `<rect x='${px - 72}' y='${py - 216}' width='52' height='26' rx='12' fill='#B45309'/>`
  s += `<rect x='${px - 60}' y='${py - 172}' width='28' height='30' rx='7' fill='#92400E'/>`
  s += `<path d='M${px + 22} ${py - 196} C${px + 66} ${py - 232} ${px + 96} ${py - 272} ${px + 108} ${py - 316}' stroke='${ink}' stroke-width='21' fill='none' stroke-linecap='round'/>`
  s += `<circle cx='${px + 110}' cy='${py - 324}' r='14' fill='#C0392B'/><path d='M${px + 110} ${py - 338} q8 -12 20 -12' stroke='#43563C' stroke-width='5' fill='none'/>`
  s += `<path d='M${px - 28} ${py - 192} C${px - 58} ${py - 160} ${px - 66} ${py - 126} ${px - 60} ${py - 96}' stroke='${ink}' stroke-width='20' fill='none' stroke-linecap='round'/>`
  // 抛起的学位帽三顶 + 轨迹虚线
  const cap = (x: number, y: number, k: number, rot: number) =>
    `<g transform='rotate(${rot} ${x} ${y})'><polygon points='${x},${y - 16 * k} ${x + 52 * k},${y} ${x},${y + 16 * k} ${x - 52 * k},${y}' fill='${ink}'/><path d='M${x - 26 * k} ${y + 8 * k} v${20 * k} c0 ${12 * k} ${52 * k} ${12 * k} ${52 * k} 0 v${-20 * k}' fill='#33302B'/><path d='M${x + 46 * k} ${y + 2 * k} v${34 * k}' stroke='${accent}' stroke-width='${5 * k}'/><circle cx='${x + 46 * k}' cy='${y + 42 * k}' r='${7 * k}' fill='${accent}'/></g>`
  s += `<path d='M560 330 C600 240 700 190 800 210 M620 350 C680 280 780 260 864 300' stroke='${ink}' stroke-width='3.5' stroke-dasharray='9 11' fill='none' opacity='0.4'/>`
  s += cap(806, 196, 1, -14) + cap(884, 286, 0.78, 18) + cap(724, 128, 0.66, -26)
  // 草叶与野花前景
  const rndG = seeded(771)
  for (let i = 0; i < 64; i++) {
    const x = rndG() * W, hh = 26 + rndG() * 44
    s += `<path d='M${r1(x)} 520 Q${r1(x + 6)} ${r1(520 - hh * 0.6)} ${r1(x + (rndG() * 30 - 15))} ${r1(520 - hh)}' stroke='${i % 2 ? green : green2}' stroke-width='4' fill='none' stroke-linecap='round'/>`
    if (i % 4 === 0) s += `<circle cx='${r1(x)}' cy='${r1(512 - hh)}' r='6' fill='${i % 8 ? '#F6EEDC' : accent}'/>`
  }
  for (const [x, y, k] of [[392, 92, 1], [486, 128, 0.72]] as const) {
    s += `<path d='M${x - 25 * k} ${y} Q${x - 7 * k} ${y - 15 * k} ${x} ${y} Q${x + 7 * k} ${y - 15 * k} ${x + 25 * k} ${y}' stroke='${ink}' stroke-width='${3.6 * k}' fill='none' stroke-linecap='round'/>`
  }
  return uri(W, H, s)
}

// ── 9. quotes-gradient-card：退潮沙滩 ───────────────────────────
// 文案「潮汐把贝壳放回沙滩」：海面、退潮水线、湿沙、贝壳海星与脚印。
export function tideBeachArt(): string {
  const W = 1000, H = 1000
  const ink = '#22303A', sea = '#3E7C8C', seaDeep = '#2C5A6B', sand = '#EAD9B8', wet = '#D9BE92'
  let s = `<defs><linearGradient id='sky2' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#F6E8CE'/><stop offset='1' stop-color='#EFDDBE'/></linearGradient></defs>`
  s += `<rect width='${W}' height='430' fill='url(#sky2)'/>`
  // 朝阳与云带
  s += `<circle cx='788' cy='168' r='104' fill='#F2C230' opacity='0.3'/><circle cx='788' cy='168' r='70' fill='#F2C230' opacity='0.92'/>`
  for (const [x, y, w] of [[120, 120, 260], [420, 84, 200], [180, 210, 180], [600, 250, 240]] as const) {
    s += `<path d='M${x} ${y} q${w * 0.24} -30 ${w * 0.5} -8 q${w * 0.28} -22 ${w * 0.5} 8 q-${w * 0.5} 20 -${w} 0 Z' fill='#FFFFFF' opacity='0.72'/>`
  }
  for (const [x, y, k] of [[240, 300, 1], [350, 340, 0.74], [150, 356, 0.6]] as const) {
    s += `<path d='M${x - 28 * k} ${y} Q${x - 8 * k} ${y - 17 * k} ${x} ${y} Q${x + 8 * k} ${y - 17 * k} ${x + 28 * k} ${y}' stroke='${ink}' stroke-width='${4 * k}' fill='none' stroke-linecap='round'/>`
  }
  // 海面：层层波纹 + 阳光碎金
  s += `<rect y='430' width='${W}' height='230' fill='${sea}'/>`
  s += `<rect y='430' width='${W}' height='70' fill='${seaDeep}' opacity='0.65'/>`
  const rndW = seeded(801)
  for (let r = 0; r < 9; r++) {
    const y = 452 + r * 24
    let d = `M-20 ${y}`
    for (let x = -20; x < W; x += 86) d += ` q43 ${r % 2 ? 13 : -13} 86 0`
    s += `<path d='${d}' stroke='#FFFFFF' stroke-width='${r1(3 + r * 0.5)}' fill='none' opacity='${r1(0.28 + r * 0.06)}'/>`
  }
  for (let i = 0; i < 70; i++) {
    const x = 640 + rndW() * 300, y = 442 + rndW() * 200
    s += `<line x1='${r1(x)}' y1='${r1(y)}' x2='${r1(x + 16 + rndW() * 34)}' y2='${r1(y)}' stroke='#F6CE54' stroke-width='4' stroke-linecap='round' opacity='${r1(0.35 + rndW() * 0.55)}'/>`
  }
  // 远处帆船与礁石
  s += `<path d='M196 486 l64 0 l-12 18 h-42 Z' fill='${ink}'/><line x1='228' y1='486' x2='228' y2='420' stroke='${ink}' stroke-width='5'/>`
  s += `<path d='M228 424 L228 482 L268 482 Z' fill='#FBF7EE'/><path d='M222 434 L222 482 L192 482 Z' fill='#E9A0A0'/>`
  s += `<path d='M0 660 L70 606 L150 640 L214 660 L214 700 L0 700 Z' fill='#5E6B72'/>`
  s += `<path d='M30 648 L84 614 L128 642' stroke='#8A979E' stroke-width='5' fill='none'/>`
  // 退潮水线：泡沫边三层
  s += `<path d='M0 648 Q250 612 500 644 Q750 676 1000 640 L1000 1000 L0 1000 Z' fill='${wet}'/>`
  s += `<path d='M0 648 Q250 612 500 644 Q750 676 1000 640 L1000 700 Q750 736 500 704 Q250 672 0 706 Z' fill='#FFFFFF' opacity='0.88'/>`
  s += `<path d='M0 706 Q250 672 500 704 Q750 736 1000 700 L1000 744 Q750 778 500 748 Q250 718 0 750 Z' fill='#FFFFFF' opacity='0.5'/>`
  const rndFoam = seeded(811)
  for (let i = 0; i < 90; i++) {
    const x = rndFoam() * W, y = 640 + rndFoam() * 110 + Math.sin(x / 160) * 14
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(3 + rndFoam() * 9)}' fill='#FFFFFF' opacity='${r1(0.4 + rndFoam() * 0.55)}'/>`
  }
  // 干沙前景
  s += `<path d='M0 820 Q320 776 640 812 Q850 834 1000 812 L1000 1000 L0 1000 Z' fill='${sand}'/>`
  s += grain(0, 700, W, 300, '#B89B6A', 821, 150, 2.6)
  // 脚印串（走向海边，渐小）
  for (let i = 0; i < 7; i++) {
    const t = i / 6, x = 300 + t * 190 + (i % 2 ? 30 : -6), y = 966 - t * 226, k = 1 - t * 0.42
    s += `<g transform='rotate(${-18 + (i % 2) * 10} ${r1(x)} ${r1(y)})' opacity='${r1(0.5 + t * 0.3)}'><ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(15 * k)}' ry='${r1(27 * k)}' fill='#B89B6A'/><ellipse cx='${r1(x)}' cy='${r1(y - 32 * k)}' rx='${r1(13 * k)}' ry='${r1(10 * k)}' fill='#B89B6A'/></g>`
  }
  // 贝壳：扇贝（放射纹）、海螺（螺旋）、蛤壳
  const scallop = (x: number, y: number, r: number, fill: string, rot: number) => {
    let g = `<g transform='rotate(${rot} ${x} ${y})'>`
    g += `<path d='M${x} ${y + r * 0.55} L${x - r} ${y - r * 0.3} A${r} ${r} 0 0 1 ${x + r} ${y - r * 0.3} Z' fill='${fill}' stroke='#B89B6A' stroke-width='3'/>`
    for (let i = -4; i <= 4; i++) {
      const a = -Math.PI / 2 + i * 0.3
      g += `<line x1='${x}' y1='${r1(y + r * 0.55)}' x2='${r1(x + Math.cos(a) * r)}' y2='${r1(y - r * 0.3 + Math.sin(a) * r * 0.72)}' stroke='#B89B6A' stroke-width='3' opacity='0.75'/>`
    }
    for (let i = 1; i <= 3; i++) g += `<path d='M${r1(x - r * i / 3.4)} ${r1(y - r * 0.3 + i * r * 0.2)} A${r1(r * i / 3)} ${r1(r * i / 3.6)} 0 0 1 ${r1(x + r * i / 3.4)} ${r1(y - r * 0.3 + i * r * 0.2)}' stroke='#FFFFFF' stroke-width='3' fill='none' opacity='0.6'/>`
    return g + '</g>'
  }
  const conch = (x: number, y: number, k: number, rot: number) => {
    let g = `<g transform='rotate(${rot} ${x} ${y})'>`
    g += `<path d='M${x - 54 * k} ${y + 26 * k} C${x - 66 * k} ${y - 22 * k} ${x - 18 * k} ${y - 52 * k} ${x + 26 * k} ${y - 40 * k} C${x + 64 * k} ${y - 30 * k} ${x + 72 * k} ${y + 14 * k} ${x + 44 * k} ${y + 34 * k} C${x + 14 * k} ${y + 54 * k} ${x - 40 * k} ${y + 52 * k} ${x - 54 * k} ${y + 26 * k} Z' fill='#F2D8C4' stroke='#C49A76' stroke-width='3.5'/>`
    for (let i = 0; i < 4; i++) g += `<path d='M${r1(x - 44 * k + i * 8 * k)} ${r1(y + 34 * k)} C${r1(x - 30 * k)} ${r1(y - 6 * k)} ${r1(x + 6 * k)} ${r1(y - 30 * k + i * 6 * k)} ${r1(x + 40 * k)} ${r1(y - 22 * k + i * 10 * k)}' stroke='#C49A76' stroke-width='3.5' fill='none' opacity='0.8'/>`
    g += `<ellipse cx='${x + 38 * k}' cy='${y + 12 * k}' rx='${17 * k}' ry='${24 * k}' fill='#E9A0A0' transform='rotate(24 ${x + 38 * k} ${y + 12 * k})'/>`
    for (let i = 0; i < 6; i++) g += `<circle cx='${r1(x - 40 * k + i * 17 * k)}' cy='${r1(y - 34 * k + Math.sin(i) * 8 * k)}' r='${5.5 * k}' fill='#D9A87E'/>`
    return g + '</g>'
  }
  s += scallop(168, 886, 64, '#F2C4C4', -14) + scallop(806, 918, 52, '#F6E3CE', 18) + scallop(640, 798, 36, '#E9D8F2', -30)
  s += conch(392, 920, 1.15, -12) + conch(902, 796, 0.72, 24)
  // 海星
  const starfish = (x: number, y: number, r: number, rot: number) => {
    let pts = ''
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? r * 0.46 : r
      pts += `${r1(x + Math.cos(a) * rad)},${r1(y + Math.sin(a) * rad)} `
    }
    let g = `<polygon points='${pts}' fill='#E08A4A' stroke='#B96A30' stroke-width='3.5' stroke-linejoin='round' transform='rotate(${rot} ${x} ${y})'/>`
    const rnd = seeded(Math.round(x))
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * r * 0.62
      g += `<circle cx='${r1(x + Math.cos(a) * d)}' cy='${r1(y + Math.sin(a) * d)}' r='3.6' fill='#F6D8B8'/>`
    }
    return g
  }
  s += starfish(560, 896, 58, 16) + starfish(110, 770, 38, -22)
  // 小螃蟹
  const crab = (x: number, y: number, k: number) => {
    let g = `<ellipse cx='${x}' cy='${y}' rx='${40 * k}' ry='${27 * k}' fill='#C0532F'/>`
    for (const dir of [-1, 1] as const) {
      g += `<path d='M${x + dir * 34 * k} ${y - 8 * k} C${x + dir * 62 * k} ${y - 30 * k} ${x + dir * 74 * k} ${y - 52 * k} ${x + dir * 62 * k} ${y - 70 * k}' stroke='#C0532F' stroke-width='${11 * k}' fill='none' stroke-linecap='round'/>`
      g += `<circle cx='${x + dir * 62 * k}' cy='${y - 74 * k}' r='${17 * k}' fill='#C0532F'/><path d='M${x + dir * 62 * k} ${y - 90 * k} l${dir * 14 * k} ${-12 * k} l${-dir * 4 * k} ${18 * k} Z' fill='#A8431F'/>`
      for (let i = 0; i < 3; i++) g += `<path d='M${x + dir * 36 * k} ${y + (2 + i * 9) * k} l${dir * 34 * k} ${(12 + i * 7) * k}' stroke='#A8431F' stroke-width='${7 * k}' stroke-linecap='round'/>`
    }
    g += `<circle cx='${x - 13 * k}' cy='${y - 30 * k}' r='${6 * k}' fill='${ink}'/><circle cx='${x + 13 * k}' cy='${y - 30 * k}' r='${6 * k}' fill='${ink}'/>`
    g += `<path d='M${x - 13 * k} ${y - 14 * k} v${-12 * k} M${x + 13 * k} ${y - 14 * k} v${-12 * k}' stroke='#A8431F' stroke-width='${5 * k}'/>`
    return g
  }
  s += crab(726, 852, 0.9)
  // 散落小贝壳与海草
  const rndShell = seeded(831)
  for (let i = 0; i < 26; i++) {
    const x = 40 + rndShell() * 920, y = 742 + rndShell() * 236, r = 9 + rndShell() * 13
    s += `<path d='M${r1(x - r)} ${r1(y)} A${r1(r)} ${r1(r * 0.8)} 0 0 1 ${r1(x + r)} ${r1(y)} Z' fill='${['#F2C4C4', '#F6E3CE', '#FFFFFF', '#E9D8F2'][i % 4]}' stroke='#C49A76' stroke-width='2.5'/>`
  }
  for (let i = 0; i < 12; i++) {
    const x = 60 + rndShell() * 880, y = 760 + rndShell() * 200
    s += `<path d='M${r1(x)} ${r1(y)} q${r1(14 + rndShell() * 22)} ${r1(-16 - rndShell() * 18)} ${r1(38 + rndShell() * 30)} ${r1(-6 - rndShell() * 14)}' stroke='#4A7C59' stroke-width='6' fill='none' stroke-linecap='round' opacity='0.8'/>`
  }
  return uri(W, H, s)
}

// ── 10. acad-paper-firstpage：多头注意力结构图 ──────────────────
// 真实论文图：Q/K/V 投影、注意力权重热力矩阵、拼接与输出，标注均为概念名。
export function transformerFigArt(): string {
  const W = 900, H = 460
  const ink = '#1F2937', accent = '#7C2D12', blue = '#2C5A6B', paper = '#FFFDF6', gold = '#C9A227'
  let s = `<rect width='${W}' height='${H}' fill='${paper}'/>`
  s += grain(0, 0, W, H, '#C9BFA6', 901, 70, 1.8)
  const box = (x: number, y: number, w: number, h: number, fill: string, label: string, sub: string, tcol = ink) =>
    `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='10' fill='${fill}' stroke='${ink}' stroke-width='3'/><text x='${x + w / 2}' y='${y + h / 2 - 4}' font-family='Georgia,serif' font-size='30' font-weight='700' fill='${tcol}' text-anchor='middle'>${label}</text><text x='${x + w / 2}' y='${y + h / 2 + 28}' font-family='monospace' font-size='19' fill='${tcol}' opacity='0.75' text-anchor='middle'>${sub}</text>`
  const arrow = (x1: number, y1: number, x2: number, y2: number, color = ink) =>
    `<path d='M${x1} ${y1} L${x2} ${y2}' stroke='${color}' stroke-width='4'/><path d='M${x2} ${y2} l-14 -7 v14 Z' fill='${color}' transform='rotate(${r1(Math.atan2(y2 - y1, x2 - x1) * 57.3)} ${x2} ${y2})'/>`
  // 输入 token 序列（底部）
  const tokens = ['The', 'cat', 'sat', 'on', 'the', 'mat']
  tokens.forEach((t, i) => {
    const x = 66 + i * 76
    s += `<rect x='${x}' y='396' width='64' height='42' rx='8' fill='#EFE7D8' stroke='${ink}' stroke-width='2.5'/><text x='${x + 32}' y='425' font-family='monospace' font-size='21' fill='${ink}' text-anchor='middle'>${t}</text>`
    s += `<path d='M${x + 32} 396 L${x + 32} 372' stroke='${ink}' stroke-width='3'/><path d='M${x + 32} 372 l-7 12 h14 Z' fill='${ink}'/>`
  })
  s += `<text x='66' y='384' font-family='monospace' font-size='19' fill='${ink}' opacity='0.65'>input tokens</text>`
  // 词向量条（每 token 一列小格）
  const rndE = seeded(911)
  tokens.forEach((_, i) => {
    const x = 78 + i * 76
    for (let r = 0; r < 5; r++) {
      s += `<rect x='${x}' y='${316 + r * 11}' width='40' height='8' fill='${rndE() > 0.5 ? blue : gold}' opacity='${r1(0.4 + rndE() * 0.6)}'/>`
    }
  })
  s += `<rect x='56' y='306' width='470' height='66' fill='none' stroke='${ink}' stroke-width='2.5' stroke-dasharray='8 7'/><text x='66' y='300' font-family='monospace' font-size='19' fill='${ink}' opacity='0.65'>embedding + position</text>`
  // Q / K / V 三路投影
  s += box(86, 196, 104, 72, '#F2D8C4', 'Q', 'query')
  s += box(238, 196, 104, 72, '#D8E4EA', 'K', 'key')
  s += box(390, 196, 104, 72, '#DCE5D0', 'V', 'value')
  for (const x of [138, 290, 442]) s += arrow(x, 306, x, 274)
  s += `<text x='138' y='186' font-family='Georgia,serif' font-size='24' font-style='italic' fill='${accent}' text-anchor='middle'>Wq</text>`
  s += `<text x='290' y='186' font-family='Georgia,serif' font-size='24' font-style='italic' fill='${accent}' text-anchor='middle'>Wk</text>`
  s += `<text x='442' y='186' font-family='Georgia,serif' font-size='24' font-style='italic' fill='${accent}' text-anchor='middle'>Wv</text>`
  // 注意力权重热力矩阵（右上）：对角强、远处弱
  const mx = 592, my = 66, cell = 34, n = 6
  s += `<text x='${mx}' y='${my - 18}' font-family='monospace' font-size='20' fill='${ink}' opacity='0.75'>attention weights</text>`
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const d = Math.abs(r - c)
    const v = Math.max(0.06, 1 - d * 0.3 - ((r * 7 + c * 13) % 5) * 0.05)
    s += `<rect x='${mx + c * cell}' y='${my + r * cell}' width='${cell - 3}' height='${cell - 3}' rx='4' fill='${accent}' opacity='${r1(v)}'/>`
  }
  tokens.forEach((t, i) => {
    s += `<text x='${mx + i * cell + 15}' y='${my + n * cell + 26}' font-family='monospace' font-size='17' fill='${ink}' text-anchor='middle' opacity='0.75'>${t}</text>`
    s += `<text x='${mx - 12}' y='${my + i * cell + 22}' font-family='monospace' font-size='17' fill='${ink}' text-anchor='end' opacity='0.75'>${t}</text>`
  })
  s += `<rect x='${mx - 6}' y='${my - 6}' width='${n * cell + 9}' height='${n * cell + 9}' fill='none' stroke='${ink}' stroke-width='3'/>`
  // softmax 与缩放标注 + 连线汇入矩阵
  s += box(196, 84, 190, 66, '#FBF7EE', 'softmax', 'QK^T / sqrt(d)')
  s += arrow(150, 196, 230, 156)
  s += arrow(300, 196, 300, 156)
  s += arrow(392, 117, 580, 140, accent)
  s += arrow(470, 196, 640, 282, blue)
  s += `<text x='548' y='250' font-family='Georgia,serif' font-size='23' font-style='italic' fill='${blue}'>weighted sum of V</text>`
  // 多头并行小图（左上）：四个 head 方块
  s += `<text x='66' y='52' font-family='monospace' font-size='20' fill='${ink}' opacity='0.75'>multi-head x 8</text>`
  for (let i = 0; i < 4; i++) {
    const x = 66 + i * 52
    s += `<rect x='${x}' y='62' width='42' height='42' rx='7' fill='${[accent, blue, gold, '#5C7350'][i]}' opacity='0.88'/>`
    s += `<text x='${x + 21}' y='90' font-family='monospace' font-size='19' font-weight='700' fill='#FFFFFF' text-anchor='middle'>h${i + 1}</text>`
  }
  s += `<text x='282' y='90' font-family='Georgia,serif' font-size='26' fill='${ink}'>...</text>`
  // 输出层（矩阵下方）
  s += box(592, 330, 204, 62, '#1F2937', 'output', 'concat + Wo', '#FBF7EE')
  s += arrow(694, 306, 694, 324, accent)
  // 残差连接虚线（绕行）
  s += `<path d='M540 340 C560 200 560 120 584 96' stroke='${gold}' stroke-width='3.5' stroke-dasharray='9 8' fill='none'/>`
  s += `<text x='500' y='168' font-family='monospace' font-size='18' fill='#8A6D1F' transform='rotate(-84 512 168)'>residual</text>`
  // 公式行
  s += `<text x='66' y='160' font-family='Georgia,serif' font-size='25' font-style='italic' fill='${ink}'>Attention(Q, K, V)</text>`
  return uri(W, H, s)
}
