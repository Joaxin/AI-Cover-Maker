// src/core/templates/_fx/artJ.ts
// J 组 C 级模板重做的 SVG 插画主体（cute / scifi / retro 共 12 张）。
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

/** 四角星芒（贴纸感，非光斑） */
function spark(cx: number, cy: number, r: number, fill: string, op = 1): string {
  const q = r * 0.16
  return `<path d='M${r1(cx)} ${r1(cy - r)} Q${r1(cx + q)} ${r1(cy - q)} ${r1(cx + r)} ${r1(cy)} Q${r1(cx + q)} ${r1(cy + q)} ${r1(cx)} ${r1(cy + r)} Q${r1(cx - q)} ${r1(cy + q)} ${r1(cx - r)} ${r1(cy)} Q${r1(cx - q)} ${r1(cy - q)} ${r1(cx)} ${r1(cy - r)} Z' fill='${fill}' opacity='${op}'/>`
}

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

/** 星点层 */
function stars(w: number, h: number, n: number, seed: number, maxY = 1): string {
  const rnd = seeded(seed)
  let s = ''
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h * maxY, r = 1 + rnd() * 2.2
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#FFFFFF' opacity='${r1(0.25 + rnd() * 0.65)}'/>`
  }
  return s
}

/** 扭结糖：椭圆糖身 + 两端糖纸扭结 + 糖纹 */
function wrappedCandy(cx: number, cy: number, s: number, rot: number, body: string, stripe: string): string {
  let g = `<g transform='rotate(${rot} ${cx} ${cy})'>`
  g += `<path d='M${cx - s * 0.52} ${cy} L${cx - s * 1.05} ${cy - s * 0.42} L${cx - s * 0.92} ${cy} L${cx - s * 1.05} ${cy + s * 0.42} Z' fill='${stripe}' opacity='0.85'/>`
  g += `<path d='M${cx + s * 0.52} ${cy} L${cx + s * 1.05} ${cy - s * 0.42} L${cx + s * 0.92} ${cy} L${cx + s * 1.05} ${cy + s * 0.42} Z' fill='${stripe}' opacity='0.85'/>`
  g += `<ellipse cx='${cx}' cy='${cy}' rx='${r1(s * 0.62)}' ry='${r1(s * 0.5)}' fill='${body}'/>`
  for (let i = -1; i <= 1; i++) {
    g += `<path d='M${r1(cx + i * s * 0.3 - s * 0.1)} ${r1(cy - s * 0.46)} Q${r1(cx + i * s * 0.3 + s * 0.12)} ${cy} ${r1(cx + i * s * 0.3 - s * 0.1)} ${r1(cy + s * 0.46)}' stroke='${stripe}' stroke-width='${r1(s * 0.13)}' fill='none' opacity='0.8'/>`
  }
  g += `<ellipse cx='${r1(cx - s * 0.24)}' cy='${r1(cy - s * 0.22)}' rx='${r1(s * 0.2)}' ry='${r1(s * 0.11)}' fill='#FFFFFF' opacity='0.75' transform='rotate(-24 ${r1(cx - s * 0.24)} ${r1(cy - s * 0.22)})'/>`
  return g + '</g>'
}

// ── 1. cute-bubble-pop：玻璃糖果罐 ─────────────────────────────
// 远景格纹桌布 / 中景糖果罐（罐内分层糖果、罐口棒棒糖）/ 前景散落扭结糖。
export function candyJarArt(pink: string, sky: string, ink: string): string {
  const W = 1000, H = 1000
  const rnd = seeded(417)
  let s = ''
  // 格纹桌布底纹
  for (let x = 0; x <= W; x += 72) s += `<line x1='${x}' y1='0' x2='${x}' y2='${H}' stroke='#FFFFFF' stroke-width='26' opacity='0.35'/>`
  for (let y = 0; y <= H; y += 72) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='#FFFFFF' stroke-width='26' opacity='0.35'/>`
  // 桌面椭圆垫
  s += `<ellipse cx='620' cy='880' rx='400' ry='86' fill='#FFFFFF' opacity='0.55'/>`
  s += `<ellipse cx='620' cy='880' rx='400' ry='86' fill='none' stroke='${pink}' stroke-width='5' stroke-dasharray='16 12' opacity='0.6'/>`
  // 罐身投影
  s += `<ellipse cx='648' cy='872' rx='238' ry='42' fill='${ink}' opacity='0.16'/>`
  // 罐内糖果（先画，后被玻璃罩住）：分层圆糖 + 扭结糖
  const candyCols = [pink, sky, '#FFB84D', '#7ED6A5', '#FF8FA3', '#FFD93D']
  let inner = ''
  for (let row = 0; row < 5; row++) {
    const y = 806 - row * 78
    const n = 5 - (row > 3 ? 1 : 0)
    for (let i = 0; i < n; i++) {
      const x = 468 + i * 82 + (row % 2) * 36 + (rnd() - 0.5) * 14
      const rr = 40 + rnd() * 9
      const c = candyCols[Math.floor(rnd() * candyCols.length)]
      inner += `<circle cx='${r1(x)}' cy='${r1(y + (rnd() - 0.5) * 10)}' r='${r1(rr)}' fill='${c}'/>`
      inner += `<path d='M${r1(x - rr * 0.55)} ${r1(y - rr * 0.3)} A${r1(rr * 0.72)} ${r1(rr * 0.72)} 0 0 1 ${r1(x + rr * 0.2)} ${r1(y - rr * 0.66)}' stroke='#FFFFFF' stroke-width='7' fill='none' stroke-linecap='round' opacity='0.65'/>`
      inner += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(rr * 0.34)}' fill='none' stroke='#FFFFFF' stroke-width='5' opacity='0.45'/>`
    }
  }
  inner += wrappedCandy(560, 520, 62, -18, pink, '#FFFFFF')
  inner += wrappedCandy(712, 486, 56, 24, sky, '#FFFFFF')
  // 罐口探出的棒棒糖（杆 + 螺旋糖面）
  const lolli = (x: number, y: number, r: number, rot: number, c1: string) => {
    let g = `<g transform='rotate(${rot} ${x} ${y})'>`
    g += `<rect x='${x - 8}' y='${y}' width='16' height='230' rx='8' fill='#FFFFFF' stroke='${ink}' stroke-width='4'/>`
    g += `<circle cx='${x}' cy='${y}' r='${r}' fill='#FFFFFF' stroke='${ink}' stroke-width='5'/>`
    let d = `M${x} ${y}`
    for (let t = 0; t <= Math.PI * 5.2; t += 0.32) {
      const rr = (r - 12) * (t / (Math.PI * 5.2))
      d += ` L${r1(x + Math.cos(t) * rr)} ${r1(y + Math.sin(t) * rr)}`
    }
    g += `<path d='${d}' stroke='${c1}' stroke-width='${r1(r * 0.3)}' fill='none' stroke-linecap='round'/>`
    g += `<ellipse cx='${r1(x - r * 0.36)}' cy='${r1(y - r * 0.42)}' rx='${r1(r * 0.3)}' ry='${r1(r * 0.16)}' fill='#FFFFFF' opacity='0.8' transform='rotate(-30 ${r1(x - r * 0.36)} ${r1(y - r * 0.42)})'/>`
    return g + '</g>'
  }
  s += lolli(578, 332, 94, -12, pink)
  s += lolli(768, 278, 82, 16, sky)
  s += lolli(672, 208, 66, 2, '#FFB84D')
  // 糖果罐玻璃身
  s += `<path d='M408 470 C408 430 452 412 500 408 L756 408 C804 412 848 430 848 470 L848 786 C848 842 800 866 742 866 L514 866 C456 866 408 842 408 786 Z' fill='#FFFFFF' opacity='0.34'/>`
  s += inner
  s += `<path d='M408 470 C408 430 452 412 500 408 L756 408 C804 412 848 430 848 470 L848 786 C848 842 800 866 742 866 L514 866 C456 866 408 842 408 786 Z' fill='none' stroke='${ink}' stroke-width='7'/>`
  // 玻璃高光竖带
  s += `<path d='M452 470 C448 580 448 720 458 820' stroke='#FFFFFF' stroke-width='26' fill='none' stroke-linecap='round' opacity='0.55'/>`
  s += `<path d='M792 486 C796 580 796 690 790 780' stroke='#FFFFFF' stroke-width='14' fill='none' stroke-linecap='round' opacity='0.4'/>`
  // 罐口螺纹 + 盖子斜靠罐边
  s += `<rect x='452' y='376' width='352' height='42' rx='14' fill='#FFFFFF' opacity='0.5' stroke='${ink}' stroke-width='6'/>`
  for (let x = 478; x < 790; x += 34) s += `<line x1='${x}' y1='380' x2='${x - 10}' y2='414' stroke='${ink}' stroke-width='4' opacity='0.35'/>`
  s += `<g transform='rotate(24 884 806)'><ellipse cx='884' cy='806' rx='104' ry='40' fill='${pink}' stroke='${ink}' stroke-width='6'/><ellipse cx='884' cy='792' rx='104' ry='40' fill='${pink}' stroke='${ink}' stroke-width='6'/><circle cx='884' cy='770' r='30' fill='${pink}' stroke='${ink}' stroke-width='6'/><ellipse cx='866' cy='760' rx='14' ry='8' fill='#FFFFFF' opacity='0.7'/></g>`
  // 前景散落：扭结糖、圆糖、糖纸屑
  s += wrappedCandy(216, 838, 74, -12, sky, '#FFFFFF')
  s += wrappedCandy(462, 930, 52, 20, '#FFB84D', '#FFFFFF')
  s += wrappedCandy(896, 930, 56, -26, pink, '#FFFFFF')
  const drop = (x: number, y: number, r: number, c: string) =>
    `<circle cx='${x}' cy='${y}' r='${r}' fill='${c}' stroke='${ink}' stroke-width='4'/><ellipse cx='${r1(x - r * 0.34)}' cy='${r1(y - r * 0.38)}' rx='${r1(r * 0.34)}' ry='${r1(r * 0.18)}' fill='#FFFFFF' opacity='0.8' transform='rotate(-28 ${r1(x - r * 0.34)} ${r1(y - r * 0.38)})'/>`
  s += drop(120, 720, 42, pink) + drop(196, 756, 30, '#FFD93D') + drop(348, 848, 28, '#7ED6A5')
  for (let i = 0; i < 26; i++) {
    const x = 60 + rnd() * 880, y = 640 + rnd() * 320
    s += `<rect x='${r1(x)}' y='${r1(y)}' width='${r1(10 + rnd() * 12)}' height='5' rx='2.5' fill='${candyCols[Math.floor(rnd() * candyCols.length)]}' transform='rotate(${r1(rnd() * 160)} ${r1(x)} ${r1(y)})' opacity='0.85'/>`
  }
  s += spark(150, 470, 34, '#FFFFFF', 0.95) + spark(902, 420, 28, pink, 0.9) + spark(866, 150, 24, '#FFB84D', 0.95)
  return uri(W, H, s)
}

// ── 2. hy-soft-clay：黏土小猫与花盆 ────────────────────────────
// 捏塑痕迹：指纹弧线、接缝压痕、塑形刀与擀面杖；猫身圆润不对称。
export function clayCatArt(clayA: string, clayB: string, clayC: string, ink: string): string {
  const W = 1080, H = 1080
  const rnd = seeded(902)
  let s = ''
  // 背景：手工纸斑点 + 墙面挂的黏土小画框
  for (let i = 0; i < 90; i++) {
    s += `<circle cx='${r1(rnd() * W)}' cy='${r1(rnd() * 640)}' r='${r1(2 + rnd() * 4)}' fill='${ink}' opacity='0.07'/>`
  }
  s += `<g transform='rotate(-4 852 238)'><rect x='742' y='128' width='220' height='220' rx='26' fill='#FFFFFF' stroke='${clayB}' stroke-width='16'/><circle cx='852' cy='216' r='44' fill='${clayC}'/><path d='M772 322 Q852 252 932 322 L932 348 L772 348 Z' fill='${clayB}'/><circle cx='836' cy='204' r='6' fill='${ink}'/><circle cx='868' cy='204' r='6' fill='${ink}'/><path d='M840 226 Q852 236 864 226' stroke='${ink}' stroke-width='5' fill='none' stroke-linecap='round'/></g>`
  // 桌面
  s += `<path d='M0 760 L1080 760 L1080 1080 L0 1080 Z' fill='#F3DFC8'/>`
  s += `<path d='M0 760 L1080 760' stroke='${ink}' stroke-width='5' opacity='0.18'/>`
  for (let i = 0; i < 7; i++) {
    const y = 806 + i * 40
    s += `<path d='M0 ${y} Q360 ${y - 8} 720 ${y + 4} T1080 ${y - 4}' stroke='#D9B98F' stroke-width='3' fill='none' opacity='0.5'/>`
  }
  // 垫布（编织圆垫）
  s += `<ellipse cx='470' cy='892' rx='380' ry='104' fill='${clayB}' opacity='0.5'/>`
  for (let i = 1; i <= 4; i++) s += `<ellipse cx='470' cy='892' rx='${380 - i * 74}' ry='${104 - i * 20}' fill='none' stroke='#FFFFFF' stroke-width='6' opacity='0.35'/>`
  // 猫影
  s += `<ellipse cx='486' cy='904' rx='252' ry='44' fill='${ink}' opacity='0.14'/>`
  // 猫身（坐姿，梨形）
  s += `<path d='M470 470 C596 470 668 606 668 744 C668 848 588 900 470 900 C352 900 272 848 272 744 C272 606 344 470 470 470 Z' fill='${clayA}'/>`
  // 肚皮
  s += `<ellipse cx='470' cy='756' rx='128' ry='118' fill='#FFF6EC'/>`
  // 捏痕：身侧指纹弧线组
  const prints = (cx: number, cy: number, rot: number, col: string) => {
    let g = `<g transform='rotate(${rot} ${cx} ${cy})' stroke='${col}' fill='none' stroke-linecap='round'>`
    for (let i = 0; i < 5; i++) g += `<path d='M${cx - 44 + i * 4} ${cy + i * 13} Q${cx} ${cy - 30 + i * 13} ${cx + 44 - i * 4} ${cy + i * 13}' stroke-width='4' opacity='${r1(0.34 - i * 0.05)}'/>`
    return g + '</g>'
  }
  s += prints(356, 640, -18, '#E58CA0') + prints(592, 606, 22, '#E58CA0') + prints(470, 742, 0, '#E8CDB2')
  // 前爪（压在肚皮上，带趾缝）
  const paw = (cx: number, cy: number, rot: number) => {
    let g = `<g transform='rotate(${rot} ${cx} ${cy})'><ellipse cx='${cx}' cy='${cy}' rx='52' ry='74' fill='${clayA}' stroke='#E58CA0' stroke-width='4'/>`
    for (let i = -1; i <= 1; i++) g += `<path d='M${cx + i * 26} ${cy + 34} L${cx + i * 26} ${cy + 60}' stroke='#E58CA0' stroke-width='5' stroke-linecap='round'/>`
    return g + '</g>'
  }
  s += paw(392, 742, 14) + paw(548, 742, -14)
  // 后脚掌探出
  s += `<ellipse cx='330' cy='884' rx='76' ry='36' fill='${clayA}'/><ellipse cx='610' cy='884' rx='76' ry='36' fill='${clayA}'/>`
  for (const fx of [330, 610]) for (let i = -1; i <= 1; i++)
    s += `<path d='M${fx + i * 34} 862 L${fx + i * 34} 884' stroke='#E58CA0' stroke-width='5' stroke-linecap='round'/>`
  // 尾巴环抱身侧，带条纹
  s += `<path d='M652 820 C760 800 796 706 752 622 C724 570 664 556 630 592' stroke='${clayA}' stroke-width='62' fill='none' stroke-linecap='round'/>`
  s += `<path d='M652 820 C760 800 796 706 752 622 C724 570 664 556 630 592' stroke='#E58CA0' stroke-width='62' fill='none' stroke-linecap='round' stroke-dasharray='0 54 26 400' opacity='0.55'/>`
  // 头（微歪）+ 耳朵
  s += `<g transform='rotate(-4 470 420)'>`
  s += `<path d='M338 356 L316 210 Q314 182 342 196 L440 262 Z' fill='${clayA}'/>`
  s += `<path d='M602 356 L624 210 Q626 182 598 196 L500 262 Z' fill='${clayA}'/>`
  s += `<path d='M352 330 L340 238 L414 282 Z' fill='#F7C8D4'/>`
  s += `<path d='M588 330 L600 238 L526 282 Z' fill='#F7C8D4'/>`
  s += `<ellipse cx='470' cy='420' rx='186' ry='162' fill='${clayA}'/>`
  s += prints(352, 452, -30, '#E58CA0')
  // 头顶小花（黏土捏的）
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    s += `<circle cx='${r1(586 + Math.cos(a) * 34)}' cy='${r1(282 + Math.sin(a) * 34)}' r='27' fill='${clayC}'/>`
  }
  s += `<circle cx='586' cy='282' r='22' fill='#FF9E5E'/>`
  // 脸：闭眼、鼻、嘴、胡须、腮红
  s += `<path d='M356 424 Q388 448 420 424' stroke='${ink}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M520 424 Q552 448 584 424' stroke='${ink}' stroke-width='9' fill='none' stroke-linecap='round'/>`
  s += `<path d='M452 462 Q470 452 488 462 Q484 482 470 484 Q456 482 452 462 Z' fill='#E56B8C'/>`
  s += `<path d='M470 484 Q470 504 446 506 M470 484 Q470 504 494 506' stroke='${ink}' stroke-width='7' fill='none' stroke-linecap='round'/>`
  for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
    const y = 458 + i * 26
    s += `<path d='M${470 + dir * 108} ${y} Q${470 + dir * 168} ${y - 8 + i * 8} ${470 + dir * 212} ${y - 16 + i * 16}' stroke='${ink}' stroke-width='5' fill='none' stroke-linecap='round' opacity='0.55'/>`
  }
  s += `<ellipse cx='356' cy='486' rx='40' ry='24' fill='#F49AB4' opacity='0.65'/><ellipse cx='584' cy='486' rx='40' ry='24' fill='#F49AB4' opacity='0.65'/>`
  s += '</g>'
  // 左侧黏土花盆：盆身压痕 + 多肉叶片层叠
  s += `<ellipse cx='168' cy='896' rx='118' ry='26' fill='${ink}' opacity='0.12'/>`
  s += `<path d='M76 742 L260 742 L238 886 Q236 902 216 902 L120 902 Q100 902 98 886 Z' fill='#E08A5F'/>`
  s += `<rect x='62' y='706' width='212' height='48' rx='16' fill='#C96F45'/>`
  for (let i = 0; i < 4; i++) s += `<path d='M${92 + i * 8} ${782 + i * 30} Q168 ${766 + i * 30} ${244 - i * 8} ${782 + i * 30}' stroke='#B55E36' stroke-width='5' fill='none' opacity='0.6'/>`
  const leaf = (cx: number, cy: number, len: number, rot: number, col: string) =>
    `<path d='M${cx} ${cy} Q${r1(cx + len * 0.34)} ${r1(cy - len * 0.3)} ${r1(cx + len)} ${cy} Q${r1(cx + len * 0.34)} ${r1(cy + len * 0.3)} ${cx} ${cy} Z' fill='${col}' transform='rotate(${rot} ${cx} ${cy})'/>`
  for (let i = 0; i < 9; i++) s += leaf(168, 706, 108, -160 + i * 20, i % 2 ? clayB : '#7FC9B8')
  for (let i = 0; i < 7; i++) s += leaf(168, 700, 76, -150 + i * 25, i % 2 ? '#A8DDD0' : clayB)
  s += `<circle cx='168' cy='694' r='26' fill='#BFE8DC'/>`
  // 右侧工具：擀面杖 + 塑形刀 + 黏土小球堆
  s += `<g transform='rotate(18 902 856)'><rect x='796' y='828' width='212' height='56' rx='28' fill='#EBC79A'/><rect x='748' y='842' width='56' height='28' rx='14' fill='#C96F45'/><rect x='1000' y='842' width='56' height='28' rx='14' fill='#C96F45'/><path d='M820 842 L984 842' stroke='#FFFFFF' stroke-width='8' stroke-linecap='round' opacity='0.55'/></g>`
  s += `<g transform='rotate(-32 838 962)'><rect x='762' y='948' width='120' height='26' rx='13' fill='#8A6A4E'/><path d='M882 948 L958 956 Q970 961 958 968 L882 974 Z' fill='#C9CFD6'/></g>`
  const ball = (x: number, y: number, r: number, c: string) =>
    `<circle cx='${x}' cy='${y}' r='${r}' fill='${c}'/><ellipse cx='${r1(x - r * 0.34)}' cy='${r1(y - r * 0.4)}' rx='${r1(r * 0.36)}' ry='${r1(r * 0.2)}' fill='#FFFFFF' opacity='0.6' transform='rotate(-26 ${r1(x - r * 0.34)} ${r1(y - r * 0.4)})'/>`
  s += ball(880, 726, 46, clayC) + ball(958, 748, 36, clayB) + ball(916, 676, 30, clayA)
  s += spark(150, 300, 26, clayC, 0.95) + spark(700, 180, 20, clayA, 0.9)
  return uri(W, H, s)
}

// ── 3. hy4-iridescent：贝壳与珍珠 ──────────────────────────────
// 打开的扇贝（放射肋纹）托着珍珠，海床沙地、海草、气泡与光柱。
export function shellPearlArt(iris1: string, iris2: string, ink: string): string {
  const W = 1080, H = 1920
  const rnd = seeded(733)
  let s = ''
  // 水体纵深：同色系明暗带
  s += `<rect width='${W}' height='${H}' fill='#F6DCE9'/>`
  s += `<rect width='${W}' height='760' fill='#FBE9F2'/>`
  s += `<rect y='1420' width='${W}' height='500' fill='#EFC9DC'/>`
  // 光柱（斜射，低透明）
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 260
    s += `<path d='M${x} 0 L${x + 130} 0 L${x - 130} 1500 L${x - 300} 1500 Z' fill='#FFFFFF' opacity='${r1(0.16 - i * 0.025)}'/>`
  }
  // 远景礁石与珊瑚剪影
  s += `<path d='M0 1500 Q140 1380 300 1460 Q420 1520 560 1470 L560 1920 L0 1920 Z' fill='#DFA9C4' opacity='0.55'/>`
  s += `<path d='M1080 1440 Q940 1350 800 1430 Q700 1480 620 1450 L620 1920 L1080 1920 Z' fill='#DFA9C4' opacity='0.45'/>`
  const coral = (x: number, y: number, h: number, col: string, op: number) => {
    let g = `<g stroke='${col}' stroke-width='17' fill='none' stroke-linecap='round' opacity='${op}'>`
    g += `<path d='M${x} ${y} C${x - 8} ${y - h * 0.4} ${x + 6} ${y - h * 0.7} ${x} ${y - h}'/>`
    g += `<path d='M${x} ${y - h * 0.42} Q${x - h * 0.3} ${y - h * 0.6} ${x - h * 0.34} ${y - h * 0.86}'/>`
    g += `<path d='M${x + 2} ${y - h * 0.58} Q${x + h * 0.3} ${y - h * 0.72} ${x + h * 0.36} ${y - h * 0.98}'/>`
    return g + '</g>'
  }
  s += coral(120, 1560, 300, '#E58CA0', 0.75) + coral(962, 1520, 260, '#E58CA0', 0.7) + coral(228, 1620, 190, iris1, 0.8)
  // 沙地 + 沙纹 + 贝壳碎片
  s += `<path d='M0 1620 Q300 1552 560 1606 Q840 1662 1080 1596 L1080 1920 L0 1920 Z' fill='#F9E3CF'/>`
  for (let i = 0; i < 9; i++) {
    const y = 1660 + i * 30
    s += `<path d='M${-40 + (i % 3) * 60} ${y} Q300 ${y - 26} 580 ${y} T1140 ${y - 14}' stroke='#E8C39A' stroke-width='5' fill='none' opacity='0.55'/>`
  }
  for (let i = 0; i < 34; i++) {
    const x = rnd() * W, y = 1640 + rnd() * 250
    s += `<ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(6 + rnd() * 12)}' ry='${r1(3 + rnd() * 5)}' fill='${rnd() > 0.5 ? '#FFFFFF' : iris1}' opacity='0.7'/>`
  }
  // 海草丛（左右前景）
  const weed = (x: number, y: number, h: number, col: string, seed: number) => {
    const r = seeded(seed)
    let g = ''
    for (let i = 0; i < 7; i++) {
      const dx = (i - 3) * 26 + (r() - 0.5) * 18
      const hh = h * (0.66 + r() * 0.5)
      g += `<path d='M${x} ${y} C${r1(x + dx * 0.4 - 30)} ${r1(y - hh * 0.4)} ${r1(x + dx + 34)} ${r1(y - hh * 0.72)} ${r1(x + dx)} ${r1(y - hh)}' stroke='${col}' stroke-width='${r1(13 + r() * 8)}' fill='none' stroke-linecap='round' opacity='${r1(0.6 + r() * 0.4)}'/>`
    }
    return g
  }
  s += weed(96, 1760, 520, '#6FBFA8', 51) + weed(988, 1780, 580, '#5FAE97', 52) + weed(196, 1820, 340, '#8FD0BC', 53)
  // 贝壳影
  s += `<ellipse cx='540' cy='1648' rx='360' ry='58' fill='${ink}' opacity='0.14'/>`
  // 上壳（张开，扇形放射肋）
  const cx = 540, cy = 1330
  let upper = `<path d='M${cx} ${cy} L${cx - 400} ${cy - 330} A520 520 0 0 1 ${cx + 400} ${cy - 330} Z' fill='#F4B8D0'/>`
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (Math.PI * i) / 14
    const x2 = cx + Math.cos(a) * 512, y2 = cy + Math.sin(a) * 512
    upper += `<path d='M${cx} ${cy} Q${r1(cx + Math.cos(a) * 300)} ${r1(cy + Math.sin(a) * 300)} ${r1(x2)} ${r1(y2)}' stroke='#E58CA0' stroke-width='${i % 2 ? 7 : 13}' fill='none' opacity='0.65'/>`
  }
  for (let i = 1; i <= 4; i++) {
    const rr = 130 + i * 96
    upper += `<path d='M${cx - rr} ${cy} A${rr} ${rr} 0 0 1 ${cx + rr} ${cy}' stroke='#FFFFFF' stroke-width='6' fill='none' opacity='0.4'/>`
  }
  // 壳缘波浪
  let rim = `M${cx - 400} ${cy - 330}`
  for (let i = 1; i <= 10; i++) {
    const a = Math.PI + (Math.PI * i) / 10
    const rr = 520 + (i % 2 ? 20 : -6)
    rim += ` L${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)}`
  }
  upper += `<path d='${rim}' stroke='#D96E93' stroke-width='10' fill='none' stroke-linejoin='round'/>`
  s += `<g transform='rotate(-7 ${cx} ${cy})'>${upper}</g>`
  // 下壳（托盘形，内壁珠光）
  s += `<path d='M${cx - 420} ${cy - 60} Q${cx} ${cy + 330} ${cx + 420} ${cy - 60} Q${cx} ${cy + 90} ${cx - 420} ${cy - 60} Z' fill='#FBDCE9'/>`
  s += `<path d='M${cx - 420} ${cy - 60} Q${cx} ${cy + 330} ${cx + 420} ${cy - 60}' fill='none' stroke='#D96E93' stroke-width='10'/>`
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    const x = cx - 400 + t * 800
    const y = cy - 44 + Math.sin(t * Math.PI) * 210
    s += `<path d='M${cx} ${cy + 6} Q${r1((cx + x) / 2)} ${r1(y - 60)} ${r1(x)} ${r1(y)}' stroke='#EFB3CB' stroke-width='7' fill='none' opacity='0.8'/>`
  }
  // 珍珠（主体）+ 珠光层 + 高光
  s += `<circle cx='${cx}' cy='${cy - 96}' r='148' fill='#FFF7FA'/>`
  s += `<circle cx='${cx}' cy='${cy - 96}' r='148' fill='none' stroke='#E8B7CC' stroke-width='4'/>`
  s += `<path d='M${cx - 148} ${cy - 60} A148 148 0 0 0 ${cx + 120} ${cy + 8} A170 170 0 0 1 ${cx - 148} ${cy - 60} Z' fill='${iris1}' opacity='0.28'/>`
  s += `<path d='M${cx + 30} ${cy - 238} A148 148 0 0 1 ${cx + 146} ${cy - 130} A160 160 0 0 0 ${cx + 30} ${cy - 238} Z' fill='${iris2}' opacity='0.3'/>`
  s += `<ellipse cx='${cx - 56}' cy='${cy - 168}' rx='52' ry='30' fill='#FFFFFF' transform='rotate(-32 ${cx - 56} ${cy - 168})'/>`
  s += `<circle cx='${cx + 62}' cy='${cy - 52}' r='15' fill='#FFFFFF' opacity='0.85'/>`
  // 小珍珠散落壳边与沙地
  const pearl = (x: number, y: number, r: number) =>
    `<circle cx='${x}' cy='${y}' r='${r}' fill='#FFF7FA' stroke='#E8B7CC' stroke-width='3'/><ellipse cx='${r1(x - r * 0.36)}' cy='${r1(y - r * 0.42)}' rx='${r1(r * 0.34)}' ry='${r1(r * 0.2)}' fill='#FFFFFF' transform='rotate(-30 ${r1(x - r * 0.36)} ${r1(y - r * 0.42)})'/>`
  s += pearl(300, 1406, 40) + pearl(782, 1392, 34) + pearl(846, 1462, 24) + pearl(238, 1488, 26) + pearl(660, 1706, 30) + pearl(410, 1740, 22)
  // 气泡上升串
  for (let i = 0; i < 30; i++) {
    const x = 90 + rnd() * 900, y = 240 + rnd() * 1180, r = 6 + rnd() * 26
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#FFFFFF' opacity='0.22' stroke='#FFFFFF' stroke-width='3'/>`
    s += `<circle cx='${r1(x - r * 0.34)}' cy='${r1(y - r * 0.38)}' r='${r1(r * 0.22)}' fill='#FFFFFF' opacity='0.85'/>`
  }
  // 小鱼剪影两条
  const fish = (x: number, y: number, sc: number, col: string, flip: number) =>
    `<g transform='translate(${x} ${y}) scale(${flip * sc} ${sc})'><path d='M0 0 Q44 -30 96 0 Q44 30 0 0 Z' fill='${col}'/><path d='M0 0 L-40 -28 L-32 0 L-40 28 Z' fill='${col}'/><circle cx='66' cy='-6' r='6' fill='#FFFFFF'/></g>`
  s += fish(180, 560, 1, '#E58CA0', 1) + fish(906, 700, 0.8, iris2, -1) + fish(820, 470, 0.6, '#E58CA0', -1)
  s += spark(540, 640, 40, '#FFFFFF', 0.95) + spark(300, 900, 26, '#FFFFFF', 0.8) + spark(792, 960, 30, '#FFFFFF', 0.85)
  return uri(W, H, s)
}

// ── 4. trend-bubbly-candy：泡泡糖机器 ──────────────────────────
// 玻璃球仓装满糖豆，金属机身、旋钮、出糖口与一颗滚出的糖。
export function gumballArt(candy: string, ink: string): string {
  const W = 1080, H = 1350
  const rnd = seeded(611)
  let s = ''
  // 背景：糖果店条纹墙（下半）+ 柜台
  for (let x = 0; x < W; x += 108) s += `<rect x='${x}' y='700' width='54' height='650' fill='${candy}' opacity='0.10'/>`
  s += `<rect y='1130' width='${W}' height='220' fill='#F7DCC4'/>`
  s += `<rect y='1130' width='${W}' height='16' fill='${ink}' opacity='0.14'/>`
  for (let i = 0; i < 5; i++) s += `<path d='M0 ${1180 + i * 38} Q360 ${1170 + i * 38} 720 ${1184 + i * 38} T1080 ${1176 + i * 38}' stroke='#E3B98C' stroke-width='4' fill='none' opacity='0.6'/>`
  // 机身影
  s += `<ellipse cx='540' cy='1146' rx='330' ry='40' fill='${ink}' opacity='0.15'/>`
  // 玻璃球仓内的糖豆（先画，玻璃罩后盖）
  const cols = [candy, '#FFB84D', '#4FB8C9', '#7ED6A5', '#FF8FA3', '#FFD93D', '#F6F0E6']
  let beans = ''
  const bcx = 540, bcy = 806, br = 296
  for (let row = 0; row < 9; row++) {
    const y = bcy + br - 44 - row * 62
    const half = Math.sqrt(Math.max(0, br * br - (y - bcy) * (y - bcy))) - 40
    const n = Math.max(2, Math.floor((half * 2) / 66))
    for (let i = 0; i < n; i++) {
      const x = bcx - half + 34 + i * 66 + (row % 2) * 30 + (rnd() - 0.5) * 12
      if (Math.hypot(x - bcx, y - bcy) > br - 42) continue
      const r = 31 + rnd() * 6
      const c = cols[Math.floor(rnd() * cols.length)]
      beans += `<circle cx='${r1(x)}' cy='${r1(y + (rnd() - 0.5) * 8)}' r='${r1(r)}' fill='${c}'/>`
      beans += `<ellipse cx='${r1(x - r * 0.34)}' cy='${r1(y - r * 0.4)}' rx='${r1(r * 0.36)}' ry='${r1(r * 0.2)}' fill='#FFFFFF' opacity='0.75' transform='rotate(-28 ${r1(x - r * 0.34)} ${r1(y - r * 0.4)})'/>`
    }
  }
  s += beans
  // 玻璃球罩 + 高光弧
  s += `<circle cx='${bcx}' cy='${bcy}' r='${br}' fill='#FFFFFF' opacity='0.16'/>`
  s += `<circle cx='${bcx}' cy='${bcy}' r='${br}' fill='none' stroke='${ink}' stroke-width='9'/>`
  s += `<path d='M${bcx - 196} ${bcy - 196} A${br - 34} ${br - 34} 0 0 1 ${bcx + 60} ${bcy - 252}' stroke='#FFFFFF' stroke-width='30' fill='none' stroke-linecap='round' opacity='0.65'/>`
  s += `<path d='M${bcx + 218} ${bcy + 90} A${br - 40} ${br - 40} 0 0 1 ${bcx + 150} ${bcy + 206}' stroke='#FFFFFF' stroke-width='16' fill='none' stroke-linecap='round' opacity='0.4'/>`
  // 仓盖（圆顶 + 把手 + 螺纹）
  s += `<path d='M${bcx - 168} ${bcy - 244} Q${bcx} ${bcy - 386} ${bcx + 168} ${bcy - 244} Z' fill='${candy}' stroke='${ink}' stroke-width='8' stroke-linejoin='round'/>`
  s += `<path d='M${bcx - 168} ${bcy - 244} Q${bcx} ${bcy - 300} ${bcx + 168} ${bcy - 244}' stroke='#FFFFFF' stroke-width='10' fill='none' opacity='0.5'/>`
  s += `<circle cx='${bcx}' cy='${bcy - 372}' r='34' fill='${candy}' stroke='${ink}' stroke-width='8'/>`
  s += `<ellipse cx='${bcx - 12}' cy='${bcy - 384}' rx='13' ry='8' fill='#FFFFFF' opacity='0.8'/>`
  // 机身：颈环 + 机体 + 投币口 + 旋钮
  s += `<rect x='392' y='1064' width='296' height='52' rx='16' fill='#C9CFD6' stroke='${ink}' stroke-width='7'/>`
  for (let x = 424; x < 668; x += 36) s += `<circle cx='${x}' cy='1090' r='7' fill='${ink}' opacity='0.5'/>`
  s += `<path d='M400 1116 L680 1116 L716 1300 Q720 1330 688 1330 L392 1330 Q360 1330 364 1300 Z' fill='${candy}' stroke='${ink}' stroke-width='8' stroke-linejoin='round'/>`
  s += `<path d='M416 1140 L452 1140 L428 1306 L398 1306 Z' fill='#FFFFFF' opacity='0.35'/>`
  // 投币牌
  s += `<rect x='618' y='1150' width='72' height='96' rx='12' fill='#F6F0E6' stroke='${ink}' stroke-width='6'/>`
  s += `<rect x='646' y='1166' width='16' height='44' rx='8' fill='${ink}'/>`
  s += `<circle cx='654' cy='1228' r='11' fill='#FFB84D' stroke='${ink}' stroke-width='4'/>`
  // 旋钮（星形把手）
  let knob = ''
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    knob += `<circle cx='${r1(500 + Math.cos(a) * 52)}' cy='${r1(1206 + Math.sin(a) * 52)}' r='24' fill='#F6F0E6' stroke='${ink}' stroke-width='6'/>`
  }
  s += knob + `<circle cx='500' cy='1206' r='52' fill='#F6F0E6' stroke='${ink}' stroke-width='7'/><circle cx='500' cy='1206' r='20' fill='${candy}' stroke='${ink}' stroke-width='5'/>`
  // 出糖口 + 滚出的糖与糖纸
  s += `<path d='M404 1252 L556 1252 L540 1318 L420 1318 Z' fill='${ink}' opacity='0.85'/>`
  s += `<circle cx='480' cy='1296' r='30' fill='#4FB8C9'/><ellipse cx='470' cy='1284' rx='11' ry='6' fill='#FFFFFF' opacity='0.8' transform='rotate(-28 470 1284)'/>`
  const drop = (x: number, y: number, r: number, c: string) =>
    `<circle cx='${x}' cy='${y}' r='${r}' fill='${c}' stroke='${ink}' stroke-width='4'/><ellipse cx='${r1(x - r * 0.34)}' cy='${r1(y - r * 0.4)}' rx='${r1(r * 0.36)}' ry='${r1(r * 0.2)}' fill='#FFFFFF' opacity='0.8' transform='rotate(-28 ${r1(x - r * 0.34)} ${r1(y - r * 0.4)})'/>`
  s += drop(238, 1218, 40, candy) + drop(322, 1268, 32, '#FFD93D') + drop(842, 1236, 38, '#7ED6A5') + drop(918, 1290, 28, '#FF8FA3')
  s += wrappedCandy(180, 1086, 58, -16, '#4FB8C9', '#FFFFFF')
  s += wrappedCandy(902, 1064, 54, 22, candy, '#FFFFFF')
  // 两侧挂牌小旗（糖果店招牌串）
  for (let i = 0; i < 7; i++) {
    const x = 70 + i * 156
    const y = 668 + Math.sin(i * 1.1) * 16
    s += `<path d='M${x} ${y} L${x + 92} ${y + 8} L${x + 46} ${y + 96} Z' fill='${cols[i % cols.length]}' opacity='0.9'/>`
  }
  s += `<path d='M40 660 Q540 740 1040 660' stroke='${ink}' stroke-width='5' fill='none' opacity='0.4'/>`
  s += spark(150, 880, 30, '#FFB84D', 0.95) + spark(936, 860, 26, candy, 0.9)
  return uri(W, H, s)
}

// ── 5. hy-aurora-flow：极光帘幕与雪原木屋 ──────────────────────
// 垂帘条纹极光、雪山、松林、冰湖倒影、木屋暖窗。
export function auroraArt(aurora: string, ink: string): string {
  const W = 1080, H = 1920
  const rnd = seeded(1207)
  let s = ''
  s += `<rect width='${W}' height='${H}' fill='#071224'/>`
  s += stars(W, H, 140, 88, 0.62)
  // 月亮 + 月晕环
  s += `<circle cx='884' cy='252' r='86' fill='#F4F7E8' opacity='0.14'/>`
  s += `<circle cx='884' cy='252' r='54' fill='#F4F7E8'/>`
  s += `<circle cx='862' cy='234' r='11' fill='#DCE3C8'/><circle cx='902' cy='272' r='8' fill='#DCE3C8'/><circle cx='884' cy='252' r='6' fill='#DCE3C8'/>`
  // 极光帘幕：主带垂帘条纹（竖向细线沿带形分布）
  const curtain = (baseY: number, amp: number, len: number, col: string, seed: number, op: number) => {
    const r = seeded(seed)
    let g = ''
    for (let x = -60; x <= W + 60; x += 21) {
      const t = x / W
      const top = baseY + Math.sin(t * 5.2 + seed) * amp + Math.sin(t * 11 + seed * 2) * amp * 0.3
      const l = len * (0.72 + 0.28 * Math.sin(t * 7 + seed)) * (0.86 + r() * 0.28)
      const sway = Math.sin(t * 4 + seed) * 46
      g += `<path d='M${x} ${r1(top)} Q${r1(x + sway * 0.4)} ${r1(top + l * 0.55)} ${r1(x + sway)} ${r1(top + l)}' stroke='${col}' stroke-width='${r1(7 + r() * 7)}' fill='none' stroke-linecap='round' opacity='${r1(op * (0.5 + r() * 0.6))}'/>`
    }
    // 帘幕上缘亮边
    let edge = `M-60 ${r1(baseY + Math.sin(-0.28 + seed) * amp)}`
    for (let x = -60; x <= W + 60; x += 60) {
      const t = x / W
      edge += ` L${x} ${r1(baseY + Math.sin(t * 5.2 + seed) * amp + Math.sin(t * 11 + seed * 2) * amp * 0.3)}`
    }
    g += `<path d='${edge}' stroke='#D8FFF2' stroke-width='6' fill='none' opacity='0.75'/>`
    return g
  }
  s += curtain(300, 92, 560, aurora, 3, 0.5)
  s += curtain(470, 70, 420, '#3EC6B8', 7, 0.34)
  s += curtain(196, 60, 340, '#7FE7C4', 11, 0.3)
  // 远山雪线
  s += `<path d='M0 1180 L180 990 L330 1106 L520 936 L700 1088 L860 968 L1080 1120 L1080 1400 L0 1400 Z' fill='#12263F'/>`
  const snowcap = (x: number, y: number, w: number) =>
    `<path d='M${x - w} ${y + w * 0.72} L${x} ${y} L${x + w} ${y + w * 0.72} L${x + w * 0.44} ${y + w * 0.5} L${x + w * 0.12} ${y + w * 0.78} L${x - w * 0.3} ${y + w * 0.46} Z' fill='#DCEAF4'/>`
  s += snowcap(180, 990, 92) + snowcap(520, 936, 108) + snowcap(860, 968, 88)
  s += `<path d='M0 1180 L180 990 L330 1106 L520 936 L700 1088 L860 968 L1080 1120' stroke='#9FD8C9' stroke-width='4' fill='none' opacity='0.5'/>`
  // 中景松林带
  for (let i = 0; i < 26; i++) {
    const x = 16 + i * 42 + (rnd() - 0.5) * 18
    const h = 150 + rnd() * 150
    s += pine(x, 1420, h, i % 3 ? '#0C2B33' : '#0E3540', 0.96)
  }
  // 雪原
  s += `<path d='M0 1406 Q300 1366 560 1400 Q840 1436 1080 1396 L1080 1920 L0 1920 Z' fill='#C9DCEA'/>`
  s += `<path d='M0 1406 Q300 1366 560 1400 Q840 1436 1080 1396' stroke='#FFFFFF' stroke-width='7' fill='none' opacity='0.8'/>`
  // 冰湖（倒影极光条纹 + 裂纹）
  s += `<ellipse cx='660' cy='1640' rx='400' ry='150' fill='#8FB8CC'/>`
  s += `<ellipse cx='660' cy='1640' rx='400' ry='150' fill='none' stroke='#FFFFFF' stroke-width='5' opacity='0.7'/>`
  for (let i = 0; i < 44; i++) {
    const x = 300 + rnd() * 720
    const y = 1530 + rnd() * 210
    if (((x - 660) / 390) ** 2 + ((y - 1640) / 140) ** 2 > 1) continue
    s += `<path d='M${r1(x)} ${r1(y)} L${r1(x + 8)} ${r1(y + 44 + rnd() * 60)}' stroke='${aurora}' stroke-width='${r1(5 + rnd() * 6)}' stroke-linecap='round' opacity='${r1(0.3 + rnd() * 0.4)}'/>`
  }
  for (let i = 0; i < 8; i++) {
    const x = 360 + rnd() * 600, y = 1560 + rnd() * 160
    s += `<path d='M${r1(x)} ${r1(y)} l${r1(40 + rnd() * 70)} ${r1((rnd() - 0.5) * 30)} l${r1(30 + rnd() * 50)} ${r1((rnd() - 0.5) * 36)}' stroke='#EAF4FA' stroke-width='3' fill='none' opacity='0.7'/>`
  }
  s += `<ellipse cx='884' cy='1560' rx='60' ry='13' fill='#F4F7E8' opacity='0.55'/>`
  // 木屋（左下）暖窗 + 烟囱烟 + 雪顶
  const hx = 120, hy = 1460
  s += `<ellipse cx='${hx + 150}' cy='${hy + 268}' rx='210' ry='30' fill='${ink}' opacity='0.18'/>`
  s += `<rect x='${hx}' y='${hy + 90}' width='300' height='178' fill='#4A3226'/>`
  for (let i = 0; i < 5; i++) s += `<line x1='${hx}' y1='${hy + 126 + i * 34}' x2='${hx + 300}' y2='${hy + 126 + i * 34}' stroke='#38251B' stroke-width='6'/>`
  s += `<path d='M${hx - 42} ${hy + 98} L${hx + 150} ${hy - 56} L${hx + 342} ${hy + 98} Z' fill='#2E1F16'/>`
  s += `<path d='M${hx - 42} ${hy + 98} L${hx + 150} ${hy - 56} L${hx + 342} ${hy + 98} L${hx + 300} ${hy + 98} L${hx + 150} ${hy - 18} L${hx} ${hy + 98} Z' fill='#EAF4FA'/>`
  s += `<rect x='${hx + 224}' y='${hy - 44}' width='42' height='86' fill='#5A4030'/>`
  s += `<rect x='${hx + 216}' y='${hy - 58}' width='58' height='20' rx='6' fill='#EAF4FA'/>`
  for (let i = 0; i < 5; i++) {
    s += `<circle cx='${hx + 252 + i * 26}' cy='${hy - 92 - i * 42}' r='${18 + i * 9}' fill='#FFFFFF' opacity='${r1(0.5 - i * 0.08)}'/>`
  }
  const win = (x: number, y: number) =>
    `<rect x='${x}' y='${y}' width='62' height='72' fill='#FFC46B' stroke='#2E1F16' stroke-width='7'/><line x1='${x + 31}' y1='${y}' x2='${x + 31}' y2='${y + 72}' stroke='#2E1F16' stroke-width='6'/><line x1='${x}' y1='${y + 36}' x2='${x + 62}' y2='${y + 36}' stroke='#2E1F16' stroke-width='6'/>`
  s += win(hx + 36, hy + 140) + win(hx + 196, hy + 140)
  s += `<rect x='${hx + 122}' y='${hy + 156}' width='56' height='112' fill='#38251B'/><circle cx='${hx + 166}' cy='${hy + 214}' r='6' fill='#FFC46B'/>`
  s += `<path d='M${hx + 150} ${hy + 268} Q${hx + 300} ${hy + 330} ${hx + 480} ${hy + 356}' stroke='#FFFFFF' stroke-width='26' fill='none' stroke-linecap='round' opacity='0.5'/>`
  // 前景松树与雪堆
  s += pine(72, 1860, 430, '#081E26') + pine(1010, 1880, 480, '#081E26') + pine(918, 1840, 300, '#0A2830')
  for (const [x, y, r] of [[220, 1830, 120], [520, 1870, 150], [800, 1846, 110]] as const)
    s += `<ellipse cx='${x}' cy='${y}' rx='${r}' ry='${r1(r * 0.3)}' fill='#EAF4FA'/>`
  // 脚印
  for (let i = 0; i < 7; i++) {
    const x = 330 + i * 56, y = 1796 + Math.sin(i * 1.4) * 22 + i * 8
    s += `<ellipse cx='${x}' cy='${r1(y)}' rx='17' ry='9' fill='#9FBCD2' transform='rotate(${i % 2 ? 18 : -14} ${x} ${r1(y)})'/>`
  }
  return uri(W, H, s)
}

// ── 6. scifi-hologram-launch：全息腕表发布 ─────────────────────
// 投影底座光锥托起线框腕表：表盘界面、表带、标注引线与参数牌。
export function holoWatchArt(accent: string, pale: string): string {
  const W = 1080, H = 1350
  const rnd = seeded(2049)
  let s = ''
  s += `<rect width='${W}' height='${H}' fill='#0A0F1E'/>`
  s += stars(W, H, 110, 31, 0.8)
  // 背景展台弧线（发布会舞台）
  for (let i = 0; i < 4; i++)
    s += `<ellipse cx='540' cy='1150' rx='${300 + i * 130}' ry='${64 + i * 30}' fill='none' stroke='${accent}' stroke-width='2' opacity='${r1(0.4 - i * 0.09)}'/>`
  // 光锥
  s += `<path d='M540 1086 L300 560 L780 560 Z' fill='${accent}' opacity='0.10'/>`
  s += `<path d='M540 1086 L392 600 L688 600 Z' fill='${accent}' opacity='0.10'/>`
  for (let i = 0; i < 26; i++) {
    const t = rnd()
    const y = 600 + t * 470
    const half = 240 * (1 - t) + 8
    const x = 540 + (rnd() - 0.5) * 2 * half
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(2 + rnd() * 3.4)}' fill='${accent}' opacity='${r1(0.35 + rnd() * 0.55)}'/>`
  }
  // 扫描环（绕表）
  s += `<ellipse cx='540' cy='712' rx='330' ry='96' fill='none' stroke='${accent}' stroke-width='3' stroke-dasharray='26 18' opacity='0.65'/>`
  s += `<ellipse cx='540' cy='712' rx='392' ry='118' fill='none' stroke='${accent}' stroke-width='2' opacity='0.3'/>`
  // 表带（上下线框，透视收窄，带孔）
  const strap = (dir: number) => {
    const y0 = 712 + dir * 196
    const y1 = 712 + dir * 420
    let g = `<path d='M452 ${y0} L628 ${y0} L${dir > 0 ? 596 : 596} ${y1} Q540 ${y1 + dir * 34} 484 ${y1} Z' fill='${accent}' opacity='0.13' stroke='${accent}' stroke-width='4' stroke-linejoin='round'/>`
    for (let i = 1; i <= 4; i++) {
      const y = y0 + dir * i * 52
      const wdt = 176 - i * 9
      g += `<line x1='${540 - wdt / 2}' y1='${y}' x2='${540 + wdt / 2}' y2='${y}' stroke='${accent}' stroke-width='3' opacity='0.55'/>`
    }
    if (dir > 0) for (let i = 0; i < 5; i++)
      g += `<circle cx='540' cy='${y0 + 66 + i * 44}' r='10' fill='none' stroke='${pale}' stroke-width='4' opacity='0.8'/>`
    return g
  }
  s += strap(-1) + strap(1)
  // 表壳（圆角矩形线框 + 侧边表冠/按键）
  s += `<rect x='392' y='512' width='296' height='400' rx='92' fill='${accent}' opacity='0.16'/>`
  s += `<rect x='392' y='512' width='296' height='400' rx='92' fill='none' stroke='${pale}' stroke-width='7'/>`
  s += `<rect x='416' y='536' width='248' height='352' rx='74' fill='#0D1830' opacity='0.88' stroke='${accent}' stroke-width='3'/>`
  s += `<rect x='688' y='606' width='30' height='66' rx='12' fill='none' stroke='${pale}' stroke-width='6'/>`
  for (let i = 0; i < 4; i++) s += `<line x1='${694 + i * 7}' y1='612' x2='${694 + i * 7}' y2='666' stroke='${accent}' stroke-width='3'/>`
  s += `<rect x='690' y='712' width='24' height='96' rx='12' fill='none' stroke='${accent}' stroke-width='5'/>`
  // 表盘界面：时间环、心率波形、刻度
  s += `<circle cx='540' cy='660' r='96' fill='none' stroke='${accent}' stroke-width='4' opacity='0.4'/>`
  let arc = ''
  for (let i = 0; i <= 40; i++) {
    const a = -Math.PI / 2 + (i / 40) * Math.PI * 1.5
    arc += `${i ? 'L' : 'M'}${r1(540 + Math.cos(a) * 96)} ${r1(660 + Math.sin(a) * 96)} `
  }
  s += `<path d='${arc}' stroke='${accent}' stroke-width='13' fill='none' stroke-linecap='round'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    s += `<line x1='${r1(540 + Math.cos(a) * 74)}' y1='${r1(660 + Math.sin(a) * 74)}' x2='${r1(540 + Math.cos(a) * 84)}' y2='${r1(660 + Math.sin(a) * 84)}' stroke='${pale}' stroke-width='4' opacity='0.8'/>`
  }
  s += `<line x1='540' y1='660' x2='540' y2='600' stroke='${pale}' stroke-width='9' stroke-linecap='round'/>`
  s += `<line x1='540' y1='660' x2='586' y2='688' stroke='${pale}' stroke-width='7' stroke-linecap='round'/>`
  s += `<circle cx='540' cy='660' r='11' fill='${accent}'/>`
  // 心率波形行
  let wave = 'M452 806'
  const pts: [number, number][] = [[486, 806], [502, 772], [520, 836], [538, 806], [566, 806], [582, 778], [598, 830], [614, 806], [628, 806]]
  for (const [x, y] of pts) wave += ` L${x} ${y}`
  s += `<path d='${wave}' stroke='#FF7A93' stroke-width='6' fill='none' stroke-linejoin='round' stroke-linecap='round'/>`
  for (let i = 0; i < 3; i++)
    s += `<rect x='${452 + i * 62}' y='848' width='46' height='12' rx='6' fill='${accent}' opacity='${r1(0.85 - i * 0.28)}'/>`
  // 全息扫描线（横贯表身）
  for (let y = 528; y < 900; y += 26)
    s += `<line x1='400' y1='${y}' x2='680' y2='${y}' stroke='${accent}' stroke-width='2' opacity='0.16'/>`
  // 标注引线 + 参数牌（左右）
  const callout = (x: number, y: number, tx: number, ty: number, lines: string[], anchor: string) => {
    let g = `<circle cx='${x}' cy='${y}' r='8' fill='${accent}'/><path d='M${x} ${y} L${tx} ${ty} L${tx + (anchor === 'start' ? 44 : -44)} ${ty}' stroke='${accent}' stroke-width='3' fill='none' opacity='0.8'/>`
    lines.forEach((ln, i) => {
      g += `<text x='${tx + (anchor === 'start' ? 56 : -56)}' y='${ty - 6 + i * 34}' font-family='monospace' font-size='27' font-weight='700' fill='${i ? pale : accent}' text-anchor='${anchor}' opacity='${i ? 0.85 : 1}'>${ln}</text>`
    })
    return g
  }
  s += callout(688, 640, 792, 560, ['TITANIUM', '49 MM'], 'start')
  s += callout(392, 780, 288, 856, ['ECG + SpO2', '全天候监测'], 'end')
  s += callout(640, 520, 760, 430, ['3000 NIT', '户外可读'], 'start')
  // 投影底座（圆盘 + 发光环 + 散热格栅）
  s += `<ellipse cx='540' cy='1118' rx='268' ry='52' fill='#101B33' stroke='${accent}' stroke-width='4'/>`
  s += `<ellipse cx='540' cy='1102' rx='268' ry='52' fill='#16263F' stroke='${accent}' stroke-width='3'/>`
  s += `<ellipse cx='540' cy='1102' rx='150' ry='30' fill='none' stroke='${accent}' stroke-width='5'/>`
  s += `<ellipse cx='540' cy='1102' rx='74' ry='15' fill='${accent}' opacity='0.75'/>`
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    if (Math.sin(a) < 0.15) continue
    s += `<line x1='${r1(540 + Math.cos(a) * 196)}' y1='${r1(1108 + Math.sin(a) * 38)}' x2='${r1(540 + Math.cos(a) * 240)}' y2='${r1(1112 + Math.sin(a) * 46)}' stroke='${accent}' stroke-width='5' opacity='0.6'/>`
  }
  // 观众席剪影（底部前景）
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 124 + (rnd() - 0.5) * 30
    const y = 1310 + (i % 2) * 22
    s += `<circle cx='${r1(x)}' cy='${y}' r='${r1(34 + rnd() * 8)}' fill='#05080F'/>`
    s += `<path d='M${r1(x - 58)} 1350 Q${r1(x)} ${y + 26} ${r1(x + 58)} 1350 Z' fill='#05080F'/>`
  }
  // 举起的手机小屏
  s += `<g transform='rotate(-8 902 1246)'><rect x='876' y='1196' width='52' height='96' rx='9' fill='#05080F' stroke='${accent}' stroke-width='3'/><rect x='884' y='1208' width='36' height='62' fill='${accent}' opacity='0.55'/></g>`
  s += spark(196, 420, 26, pale, 0.9) + spark(896, 330, 20, accent, 0.9)
  return uri(W, H, s)
}

// ── 7. scifi-cyber-city：赛博城市全景 ──────────────────────────
// 三层楼群、飞车光轨、雨丝、街道积水倒影与竖招牌。
export function cyberCityArt(neon: string, cyan: string): string {
  const W = 1080, H = 1920
  const rnd = seeded(2087)
  let s = ''
  s += `<rect width='${W}' height='${H}' fill='#0B0614'/>`
  s += `<rect width='${W}' height='900' fill='#140A24'/>`
  s += stars(W, H, 70, 47, 0.3)
  // 巨型广告屏月（远景圆屏）
  s += `<circle cx='806' cy='330' r='168' fill='#1D1033' stroke='${cyan}' stroke-width='4' opacity='0.95'/>`
  s += `<circle cx='806' cy='330' r='138' fill='none' stroke='${neon}' stroke-width='3' stroke-dasharray='18 14' opacity='0.8'/>`
  for (let i = 0; i < 5; i++)
    s += `<rect x='${716 + (i % 2) * 30}' y='${258 + i * 32}' width='${180 - (i % 2) * 60}' height='15' rx='7' fill='${i % 2 ? cyan : neon}' opacity='0.75'/>`
  // 楼群生成器：楼体 + 窗格 + 屋顶天线/水塔
  const building = (x: number, baseY: number, w: number, h: number, col: string, winCols: string[], density: number, seed: number) => {
    const r = seeded(seed)
    let g = `<rect x='${x}' y='${baseY - h}' width='${w}' height='${h}' fill='${col}'/>`
    g += `<rect x='${x}' y='${baseY - h}' width='${w}' height='7' fill='${cyan}' opacity='0.5'/>`
    const colsN = Math.max(2, Math.floor(w / 42))
    const rowsN = Math.floor(h / 58)
    for (let i = 0; i < colsN; i++) for (let j = 0; j < rowsN; j++) {
      if (r() > density) continue
      const wx = x + 12 + i * ((w - 24) / Math.max(1, colsN - 1 || 1)) - 7
      const wy = baseY - h + 26 + j * 58
      g += `<rect x='${r1(wx)}' y='${wy}' width='14' height='20' fill='${winCols[Math.floor(r() * winCols.length)]}' opacity='${r1(0.45 + r() * 0.55)}'/>`
    }
    if (r() > 0.45) {
      const ax = x + w * (0.25 + r() * 0.5)
      g += `<line x1='${r1(ax)}' y1='${baseY - h}' x2='${r1(ax)}' y2='${baseY - h - 66 - r() * 60}' stroke='${col}' stroke-width='7'/>`
      g += `<circle cx='${r1(ax)}' cy='${r1(baseY - h - 72 - r() * 60)}' r='7' fill='#FF5A5A'/>`
    }
    if (r() > 0.6) {
      const tx = x + w * 0.62
      g += `<path d='M${r1(tx - 30)} ${baseY - h} L${r1(tx - 24)} ${baseY - h - 58} L${r1(tx + 24)} ${baseY - h - 58} L${r1(tx + 30)} ${baseY - h} Z' fill='${col}'/>`
      g += `<path d='M${r1(tx - 30)} ${baseY - h - 58} L${r1(tx)} ${baseY - h - 92} L${r1(tx + 30)} ${baseY - h - 58} Z' fill='${col}'/>`
    }
    return g
  }
  // 远景层
  let x = -30
  let seed = 100
  while (x < W) {
    const w = 90 + rnd() * 90, h = 520 + rnd() * 560
    s += building(x, 1560, w, h, '#1A0F30', ['#8E7CC3', cyan], 0.26, seed++)
    x += w + 14
  }
  // 飞车光轨（中景横贯）
  const trail = (y: number, col: string, len: number, seed: number) => {
    const r = seeded(seed)
    const sx = r() * 300
    let g = `<path d='M${r1(sx)} ${y} L${r1(sx + len)} ${y - 26}' stroke='${col}' stroke-width='7' stroke-linecap='round' opacity='0.85'/>`
    g += `<path d='M${r1(sx + 30)} ${y + 16} L${r1(sx + len - 60)} ${y - 6}' stroke='${col}' stroke-width='4' stroke-linecap='round' opacity='0.5'/>`
    g += `<ellipse cx='${r1(sx + len + 34)}' cy='${y - 30}' rx='44' ry='15' fill='#0D0720' stroke='${col}' stroke-width='4'/>`
    g += `<path d='M${r1(sx + len + 6)} ${y - 40} Q${r1(sx + len + 36)} ${y - 58} ${r1(sx + len + 62)} ${y - 40}' fill='${cyan}' opacity='0.8'/>`
    return g
  }
  s += trail(760, neon, 560, 61) + trail(920, cyan, 640, 62) + trail(620, '#FFC46B', 420, 63)
  // 中景层
  x = -50; seed = 200
  while (x < W) {
    const w = 130 + rnd() * 110, h = 700 + rnd() * 640
    s += building(x, 1660, w, h, '#120826', ['#FFD93D', cyan, neon], 0.32, seed++)
    x += w + 26
  }
  // 近景两侧楼（框景）
  s += building(-70, 1920, 270, 1420, '#07030F', ['#FFD93D', cyan], 0.4, 301)
  s += building(892, 1920, 270, 1520, '#07030F', ['#FFD93D', neon], 0.4, 302)
  // 竖招牌（挂在近景楼上，字形块面）
  const sign = (x: number, y: number, col: string, n: number) => {
    let g = `<rect x='${x}' y='${y}' width='86' height='${n * 104 + 36}' rx='12' fill='#0D0720' stroke='${col}' stroke-width='5'/>`
    for (let i = 0; i < n; i++) {
      const cy = y + 70 + i * 104
      g += `<g stroke='${col}' stroke-width='9' stroke-linecap='round'><path d='M${x + 20} ${cy - 26} L${x + 66} ${cy - 26}'/><path d='M${x + 43} ${cy - 26} L${x + 43} ${cy + 30}'/><path d='M${x + 22} ${cy + 2} L${x + 64} ${cy + 2}'/><path d='M${x + 26} ${cy + 30} L${x + 60} ${cy + 30}'/></g>`
    }
    return g
  }
  s += sign(196, 700, neon, 4) + sign(806, 620, cyan, 3)
  // 天桥 + 行人剪影
  s += `<rect x='180' y='1330' width='720' height='26' fill='#07030F'/>`
  s += `<rect x='180' y='1296' width='720' height='8' fill='${cyan}' opacity='0.65'/>`
  for (let i = 0; i < 12; i++) s += `<line x1='${206 + i * 62}' y1='1304' x2='${206 + i * 62}' y2='1330' stroke='${cyan}' stroke-width='4' opacity='0.5'/>`
  for (const px of [330, 520, 688]) {
    s += `<circle cx='${px}' cy='1258' r='15' fill='#07030F'/><path d='M${px} 1272 L${px} 1310 M${px} 1310 L${px - 14} 1332 M${px} 1310 L${px + 16} 1332 M${px} 1284 L${px - 18} 1302 M${px} 1284 L${px + 18} 1296' stroke='#07030F' stroke-width='11' stroke-linecap='round'/>`
    s += `<path d='M${px - 34} 1246 Q${px} 1218 ${px + 34} 1246 Z' fill='${px === 520 ? neon : cyan}' opacity='0.9'/>`
  }
  // 街道 + 积水倒影条纹
  s += `<rect y='1660' width='${W}' height='260' fill='#0A0518'/>`
  s += `<path d='M300 1660 L780 1660 L940 1920 L140 1920 Z' fill='#120A26'/>`
  for (let i = 0; i < 38; i++) {
    const rx = 90 + rnd() * 900, ry = 1680 + rnd() * 220
    const col = [neon, cyan, '#FFD93D'][Math.floor(rnd() * 3)]
    s += `<rect x='${r1(rx)}' y='${r1(ry)}' width='${r1(26 + rnd() * 90)}' height='${r1(4 + rnd() * 6)}' rx='3' fill='${col}' opacity='${r1(0.25 + rnd() * 0.5)}'/>`
  }
  // 路灯两盏
  for (const lx of [252, 828]) {
    s += `<line x1='${lx}' y1='1740' x2='${lx}' y2='1520' stroke='#07030F' stroke-width='13'/>`
    s += `<circle cx='${lx}' cy='1506' r='24' fill='#FFD93D'/><circle cx='${lx}' cy='1506' r='44' fill='#FFD93D' opacity='0.18'/>`
    s += `<ellipse cx='${lx}' cy='1806' rx='54' ry='12' fill='#FFD93D' opacity='0.4'/>`
  }
  // 雨丝（前景斜线）
  for (let i = 0; i < 76; i++) {
    const rx = rnd() * (W + 200) - 100, ry = rnd() * H
    const l = 34 + rnd() * 46
    s += `<line x1='${r1(rx)}' y1='${r1(ry)}' x2='${r1(rx - l * 0.28)}' y2='${r1(ry + l)}' stroke='#BFE9FF' stroke-width='2.6' opacity='${r1(0.14 + rnd() * 0.3)}'/>`
  }
  return uri(W, H, s)
}

// ── 8. scifi-neural-grid：神经芯片 ─────────────────────────────
// 芯片封装俯瞰：基板走线、引脚、散热片，芯片表面突触纹路点亮。
export function neuralChipArt(accent: string, pale: string): string {
  const W = 1080, H = 1080
  const rnd = seeded(4096)
  let s = ''
  s += `<rect width='${W}' height='${H}' fill='#0B0618'/>`
  // 基板底纹：细网格 + 过孔
  for (let x = 60; x < W; x += 60) s += `<line x1='${x}' y1='0' x2='${x}' y2='${H}' stroke='${accent}' stroke-width='1.4' opacity='0.10'/>`
  for (let y = 60; y < H; y += 60) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='${accent}' stroke-width='1.4' opacity='0.10'/>`
  for (let i = 0; i < 36; i++)
    s += `<circle cx='${r1(rnd() * W)}' cy='${r1(rnd() * H)}' r='4' fill='none' stroke='${accent}' stroke-width='2' opacity='0.3'/>`
  // 基板走线：从芯片向四边直角走线 + 焊盘
  const trace = (x: number, y: number, dx: number, dy: number, seed: number) => {
    const r = seeded(seed)
    let px = x, py = y
    let d = `M${x} ${y}`
    const segs = 3 + Math.floor(r() * 3)
    for (let i = 0; i < segs; i++) {
      const len = 70 + r() * 150
      if (i % 2 === 0) px += dx * len; else py += dy * (len * 0.55) * (r() > 0.5 ? 1 : -1)
      px = Math.max(36, Math.min(W - 36, px)); py = Math.max(36, Math.min(H - 36, py))
      d += ` L${r1(px)} ${r1(py)}`
    }
    return `<path d='${d}' stroke='${accent}' stroke-width='5' fill='none' opacity='0.5'/><circle cx='${r1(px)}' cy='${r1(py)}' r='10' fill='none' stroke='${accent}' stroke-width='4' opacity='0.75'/><circle cx='${r1(px)}' cy='${r1(py)}' r='3.6' fill='${pale}' opacity='0.9'/>`
  }
  let tseed = 500
  for (let i = 0; i < 7; i++) {
    const t = 300 + i * 80
    s += trace(252, t, -1, 1, tseed++) + trace(828, t, 1, 1, tseed++)
    s += trace(t, 252, 1, -1, tseed++) + trace(t, 828, 1, 1, tseed++)
  }
  // 四角电容/电阻小件
  const cap = (x: number, y: number, rot: number) =>
    `<g transform='rotate(${rot} ${x} ${y})'><rect x='${x - 52}' y='${y - 24}' width='104' height='48' rx='10' fill='#1B1033' stroke='${accent}' stroke-width='3'/><rect x='${x - 52}' y='${y - 24}' width='24' height='48' fill='${accent}' opacity='0.65'/><rect x='${x + 28}' y='${y - 24}' width='24' height='48' fill='${accent}' opacity='0.65'/></g>`
  s += cap(150, 150, 24) + cap(930, 150, -18) + cap(150, 930, -26) + cap(930, 930, 20) + cap(540, 118, 0) + cap(118, 540, 90)
  // 芯片引脚（四边）
  for (let i = 0; i < 13; i++) {
    const t = 292 + i * 41.3
    s += `<rect x='206' y='${r1(t)}' width='52' height='20' rx='5' fill='#C9CFD6'/>`
    s += `<rect x='822' y='${r1(t)}' width='52' height='20' rx='5' fill='#C9CFD6'/>`
    s += `<rect x='${r1(t)}' y='206' width='20' height='52' rx='5' fill='#C9CFD6'/>`
    s += `<rect x='${r1(t)}' y='822' width='20' height='52' rx='5' fill='#C9CFD6'/>`
  }
  // 芯片封装体
  s += `<rect x='252' y='252' width='576' height='576' rx='34' fill='#170D2E' stroke='${accent}' stroke-width='5'/>`
  s += `<rect x='284' y='284' width='512' height='512' rx='24' fill='#1E1238' stroke='${accent}' stroke-width='2.4' opacity='0.95'/>`
  // 定位圆点 + 丝印字块
  s += `<circle cx='330' cy='330' r='17' fill='none' stroke='${pale}' stroke-width='4'/>`
  for (let i = 0; i < 3; i++)
    s += `<rect x='676' y='${716 + i * 26}' width='${96 - i * 22}' height='13' rx='6' fill='${pale}' opacity='0.5'/>`
  // 核心裸片
  s += `<rect x='392' y='392' width='296' height='296' rx='20' fill='#0E2A33' stroke='#3EC6B8' stroke-width='4'/>`
  // 突触纹路：节点 + 弯曲连线（具象神经网络长在硅片上）
  const nodes: [number, number, number][] = []
  const nr = seeded(777)
  for (let i = 0; i < 26; i++) {
    const x = 428 + nr() * 224, y = 428 + nr() * 224
    nodes.push([x, y, 7 + nr() * 11])
  }
  nodes.push([540, 540, 30])
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const [x1, y1] = nodes[i], [x2, y2] = nodes[j]
    const d = Math.hypot(x1 - x2, y1 - y2)
    if (d > 110) continue
    const mx = (x1 + x2) / 2 + (nr() - 0.5) * 44, my = (y1 + y2) / 2 + (nr() - 0.5) * 44
    s += `<path d='M${r1(x1)} ${r1(y1)} Q${r1(mx)} ${r1(my)} ${r1(x2)} ${r1(y2)}' stroke='#3EC6B8' stroke-width='${r1(2 + (110 - d) / 42)}' fill='none' opacity='${r1(0.3 + (110 - d) / 220)}'/>`
  }
  for (const [x, y, r] of nodes) {
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r + 7)}' fill='#3EC6B8' opacity='0.22'/>`
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='${r > 20 ? '#B8FFF2' : '#3EC6B8'}'/>`
    s += `<circle cx='${r1(x - r * 0.34)}' cy='${r1(y - r * 0.38)}' r='${r1(r * 0.3)}' fill='#FFFFFF' opacity='0.9'/>`
  }
  // 裸片到封装的金线键合
  for (let i = 0; i < 9; i++) {
    const t = 424 + i * 29
    s += `<path d='M${t} 392 Q${t - 14} 338 ${t - 34} 300' stroke='#E8C46B' stroke-width='3' fill='none' opacity='0.85'/>`
    s += `<path d='M${t} 688 Q${t + 14} 742 ${t + 34} 780' stroke='#E8C46B' stroke-width='3' fill='none' opacity='0.85'/>`
    s += `<path d='M392 ${t} Q338 ${t + 14} 300 ${t + 34}' stroke='#E8C46B' stroke-width='3' fill='none' opacity='0.85'/>`
    s += `<path d='M688 ${t} Q742 ${t - 14} 780 ${t - 34}' stroke='#E8C46B' stroke-width='3' fill='none' opacity='0.85'/>`
  }
  // 散热鳍片（右下角压住封装一角）
  s += `<g transform='rotate(-8 806 806)'>`
  for (let i = 0; i < 6; i++)
    s += `<rect x='${724 + i * 30}' y='742' width='17' height='150' rx='7' fill='#2A3A4A' stroke='#5A7A94' stroke-width='2.4'/>`
  s += `<rect x='714' y='884' width='196' height='24' rx='9' fill='#22303E' stroke='#5A7A94' stroke-width='2.4'/></g>`
  // 信号脉冲沿走线的小亮点
  for (let i = 0; i < 18; i++) {
    const a = rnd() * Math.PI * 2, d = 330 + rnd() * 190
    s += `<circle cx='${r1(540 + Math.cos(a) * d)}' cy='${r1(540 + Math.sin(a) * d)}' r='${r1(3.4 + rnd() * 3)}' fill='#B8FFF2' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  return uri(W, H, s)
}

// ── 9. hy-chrome-lustre：铬球静物 ──────────────────────────────
// 大小铬球落在棋盘地面上，球面映出窗格与地平线（经典铬球反射画法）。
export function chromeSpheresArt(): string {
  const W = 1080, H = 1080
  let s = ''
  s += `<rect width='${W}' height='${H}' fill='#DCE4F2'/>`
  s += `<rect width='${W}' height='640' fill='#E9EEF8'/>`
  // 背景窗格光（球面反射的来源）
  for (let i = 0; i < 3; i++) {
    s += `<rect x='${120 + i * 300}' y='90' width='210' height='420' fill='#FFFFFF' opacity='0.55'/>`
    s += `<rect x='${120 + i * 300}' y='90' width='210' height='420' fill='none' stroke='#B9C6DE' stroke-width='6'/>`
    s += `<line x1='${225 + i * 300}' y1='90' x2='${225 + i * 300}' y2='510' stroke='#B9C6DE' stroke-width='5'/>`
    s += `<line x1='${120 + i * 300}' y1='300' x2='${330 + i * 300}' y2='300' stroke='#B9C6DE' stroke-width='5'/>`
  }
  // 棋盘地面（透视）
  const horizon = 640
  for (let row = 0; row < 6; row++) {
    const y0 = horizon + Math.pow(row / 6, 1.7) * (H - horizon)
    const y1 = horizon + Math.pow((row + 1) / 6, 1.7) * (H - horizon)
    for (let col = -4; col < 12; col++) {
      if ((row + col) % 2) continue
      const xAt = (c: number, y: number) => 540 + (c * 150 - 540) * (0.34 + 0.66 * ((y - horizon) / (H - horizon)))
      s += `<path d='M${r1(xAt(col, y0))} ${r1(y0)} L${r1(xAt(col + 1, y0))} ${r1(y0)} L${r1(xAt(col + 1, y1))} ${r1(y1)} L${r1(xAt(col, y1))} ${r1(y1)} Z' fill='#8FA3C4' opacity='0.5'/>`
    }
  }
  s += `<rect y='${horizon}' width='${W}' height='5' fill='#8FA3C4' opacity='0.7'/>`
  // 铬球：分带反射（天空带/地平线暗带/地面带/窗格亮块/高光点）
  const sphere = (cx: number, cy: number, r: number) => {
    const id = `sp${Math.round(cx)}`
    let g = `<clipPath id='${id}'><circle cx='${cx}' cy='${cy}' r='${r}'/></clipPath>`
    g += `<g clip-path='url(#${id})'>`
    g += `<rect x='${cx - r}' y='${cy - r}' width='${r * 2}' height='${r * 2}' fill='#AFC2DE'/>`
    g += `<path d='M${cx - r} ${cy - r * 0.94} Q${cx} ${cy - r * 1.3} ${cx + r} ${cy - r * 0.94} L${cx + r} ${cy - r * 0.18} Q${cx} ${cy + r * 0.1} ${cx - r} ${cy - r * 0.18} Z' fill='#F4F8FF'/>`
    g += `<path d='M${cx - r} ${cy - r * 0.2} Q${cx} ${cy + r * 0.08} ${cx + r} ${cy - r * 0.2} L${cx + r} ${cy + r * 0.06} Q${cx} ${cy + r * 0.3} ${cx - r} ${cy + r * 0.06} Z' fill='#33405E'/>`
    g += `<path d='M${cx - r} ${cy + r * 0.06} Q${cx} ${cy + r * 0.3} ${cx + r} ${cy + r * 0.06} L${cx + r} ${cy + r} L${cx - r} ${cy + r} Z' fill='#7388B4'/>`
    // 棋盘倒影弧带
    for (let i = 0; i < 4; i++) {
      const y = cy + r * (0.3 + i * 0.19)
      g += `<path d='M${cx - r} ${r1(y)} Q${cx} ${r1(y + r * 0.24)} ${cx + r} ${r1(y)}' stroke='#E9EEF8' stroke-width='${r1(r * 0.07)}' fill='none' opacity='0.75'/>`
    }
    // 窗格亮块（弯曲）
    g += `<path d='M${r1(cx - r * 0.52)} ${r1(cy - r * 0.86)} Q${r1(cx - r * 0.1)} ${r1(cy - r * 0.98)} ${r1(cx + r * 0.3)} ${r1(cy - r * 0.84)} L${r1(cx + r * 0.22)} ${r1(cy - r * 0.34)} Q${r1(cx - r * 0.14)} ${r1(cy - r * 0.46)} ${r1(cx - r * 0.44)} ${r1(cy - r * 0.36)} Z' fill='#FFFFFF' opacity='0.92'/>`
    g += `<path d='M${r1(cx - r * 0.12)} ${r1(cy - r * 0.94)} L${r1(cx - r * 0.1)} ${r1(cy - r * 0.42)}' stroke='#B9C6DE' stroke-width='${r1(r * 0.045)}'/>`
    g += `<ellipse cx='${r1(cx - r * 0.42)}' cy='${r1(cy - r * 0.58)}' rx='${r1(r * 0.17)}' ry='${r1(r * 0.1)}' fill='#FFFFFF' transform='rotate(-34 ${r1(cx - r * 0.42)} ${r1(cy - r * 0.58)})'/>`
    g += `<path d='M${cx - r} ${cy + r * 0.62} Q${cx} ${cy + r * 1.06} ${cx + r} ${cy + r * 0.62} L${cx + r} ${cy + r} L${cx - r} ${cy + r} Z' fill='#1E2738' opacity='0.4'/>`
    g += '</g>'
    g += `<circle cx='${cx}' cy='${cy}' r='${r}' fill='none' stroke='#4E628C' stroke-width='${r1(Math.max(2.4, r * 0.022))}'/>`
    return g
  }
  // 球影 + 球群（大球居中偏右，小球散落，半球压前景）
  const shadow = (cx: number, cy: number, r: number) =>
    `<ellipse cx='${cx + r * 0.22}' cy='${cy + r * 0.94}' rx='${r * 1.04}' ry='${r * 0.2}' fill='#33405E' opacity='0.32'/>`
  s += shadow(640, 618, 252) + sphere(640, 618, 252)
  s += shadow(268, 742, 128) + sphere(268, 742, 128)
  s += shadow(928, 806, 92) + sphere(928, 806, 92)
  s += shadow(442, 894, 66) + sphere(442, 894, 66)
  s += shadow(806, 946, 48) + sphere(806, 946, 48)
  s += shadow(150, 952, 40) + sphere(150, 952, 40)
  // 悬浮小球 + 星芒
  s += sphere(196, 330, 54) + sphere(918, 268, 38)
  s += spark(352, 196, 34, '#FFFFFF', 0.95) + spark(852, 470, 26, '#FFFFFF', 0.9) + spark(120, 560, 22, '#FFFFFF', 0.85)
  return uri(W, H, s)
}

// ── 10. hy-chrome-y2k：铬字形雕塑 Y2K ──────────────────────────
// 立体字形块面路径 + 粉铬分带 + 底座，与 lustre 的球体静物差异化。
export function chromeY2KArt(): string {
  const W = 1080, H = 1080
  let s = ''
  s += `<rect width='${W}' height='${H}' fill='#F6E2EA'/>`
  // 背景：千禧年贴纸格（淡格线 + 小圆环贴纸）
  for (let x = 0; x <= W; x += 90) s += `<line x1='${x}' y1='0' x2='${x}' y2='${H}' stroke='#FFFFFF' stroke-width='3' opacity='0.6'/>`
  for (let y = 0; y <= H; y += 90) s += `<line x1='0' y1='${y}' x2='${W}' y2='${y}' stroke='#FFFFFF' stroke-width='3' opacity='0.6'/>`
  const ring = (x: number, y: number, r: number, col: string) =>
    `<circle cx='${x}' cy='${y}' r='${r}' fill='none' stroke='${col}' stroke-width='13'/>`
  s += ring(150, 210, 62, '#E190A6') + ring(936, 300, 48, '#C56E88') + ring(884, 830, 70, '#E190A6')
  // 地面椭圆台
  s += `<ellipse cx='540' cy='918' rx='470' ry='84' fill='#EFC3D2'/>`
  s += `<ellipse cx='540' cy='906' rx='470' ry='84' fill='#F9E7EE' stroke='#C56E88' stroke-width='5'/>`
  // 字形块面：Y / 2 / K 三个立体字（侧面挤出 + 正面粉铬分带）
  const glyph = (d: string, clipId: string, x0: number, y0: number, w: number, h: number) => {
    let g = ''
    // 挤出侧面（右下偏移多层）
    for (let i = 7; i >= 1; i--)
      g += `<path d='${d}' fill='${i > 4 ? '#7E3A50' : '#A24E68'}' transform='translate(${i * 5} ${i * 6})'/>`
    g += `<clipPath id='${clipId}'><path d='${d}'/></clipPath>`
    g += `<g clip-path='url(#${clipId})'>`
    const bands: [number, string][] = [[0, '#FFF0F4'], [0.24, '#FAD9E2'], [0.42, '#E190A6'], [0.52, '#5A2740'], [0.6, '#C56E88'], [0.8, '#F0B6C6'], [1, '#A24E68']]
    for (let i = 0; i < bands.length - 1; i++) {
      const yy = y0 + bands[i][0] * h
      const hh = (bands[i + 1][0] - bands[i][0]) * h + 2
      g += `<rect x='${x0 - 10}' y='${r1(yy)}' width='${w + 20}' height='${r1(hh)}' fill='${bands[i][1]}'/>`
    }
    // 斜掠高光带
    g += `<path d='M${x0 + w * 0.1} ${y0 + h} L${x0 + w * 0.52} ${y0} L${x0 + w * 0.72} ${y0} L${x0 + w * 0.3} ${y0 + h} Z' fill='#FFFFFF' opacity='0.55'/>`
    g += `<path d='M${x0 + w * 0.78} ${y0 + h} L${x0 + w * 1.02} ${y0 + h * 0.3} L${x0 + w * 1.1} ${y0 + h * 0.3} L${x0 + w * 0.9} ${y0 + h} Z' fill='#FFFFFF' opacity='0.35'/>`
    g += '</g>'
    g += `<path d='${d}' fill='none' stroke='#5A2740' stroke-width='6' stroke-linejoin='round'/>`
    return g
  }
  // Y
  s += glyph('M120 380 L238 380 L306 520 L374 380 L492 380 L368 640 L368 856 L244 856 L244 640 Z', 'gY', 120, 380, 372, 476)
  // 2
  s += glyph('M540 492 Q540 380 668 380 Q796 380 796 492 Q796 580 700 648 L580 736 L812 736 L812 856 L524 856 L524 736 L668 612 Q672 540 668 540 Q640 540 640 612 L524 612 Q524 540 540 492 Z', 'g2', 524, 380, 288, 476)
  // K（缩小压右下，与 2 交叠）
  s += glyph('M806 560 L906 560 L906 680 L994 560 L1096 560 L972 730 L1104 896 L990 896 L906 766 L906 896 L806 896 Z', 'gK', 806, 560, 298, 336)
  // 字脚影
  s += `<ellipse cx='306' cy='892' rx='190' ry='26' fill='#5A2740' opacity='0.18'/>`
  s += `<ellipse cx='668' cy='892' rx='170' ry='24' fill='#5A2740' opacity='0.16'/>`
  // 铬星贴纸 + 小球点缀（与 lustre 呼应但只作配角）
  const chromeStar = (cx: number, cy: number, r: number) => {
    let d = ''
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2
      const rr = i % 2 ? r * 0.46 : r
      d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * rr)} ${r1(cy + Math.sin(a) * rr)} `
    }
    return `<path d='${d}Z' fill='#F0B6C6' stroke='#5A2740' stroke-width='6' stroke-linejoin='round'/><path d='M${cx - r * 0.4} ${cy - r * 0.2} L${cx} ${cy - r * 0.78} L${cx + r * 0.16} ${cy - r * 0.24} Z' fill='#FFFFFF' opacity='0.8'/>`
  }
  s += chromeStar(178, 640, 72) + chromeStar(936, 470, 54)
  s += `<circle cx='420' cy='300' r='40' fill='#FAD9E2' stroke='#A24E68' stroke-width='5'/><ellipse cx='404' cy='284' rx='15' ry='9' fill='#FFFFFF' transform='rotate(-30 404 284)'/>`
  s += `<circle cx='716' cy='262' r='28' fill='#F0B6C6' stroke='#A24E68' stroke-width='5'/><ellipse cx='705' cy='250' rx='10' ry='6' fill='#FFFFFF' transform='rotate(-30 705 250)'/>`
  s += spark(540, 210, 36, '#FFFFFF', 0.95) + spark(150, 860, 26, '#C56E88', 0.9) + spark(980, 180, 24, '#FFFFFF', 0.9)
  return uri(W, H, s)
}

// ── 11. hy-pop-dots：波普汽水瓶 ────────────────────────────────
// 半调网点是画面本身：瓶身明暗由网点密度构成，爆炸框与对话泡。
export function popSodaArt(pop1: string, pop2: string, pop3: string, ink: string): string {
  const W = 1080, H = 1440
  const rnd = seeded(1962)
  let s = ''
  s += `<rect width='${W}' height='${H}' fill='#FDF6E3'/>`
  // 放射线背景（印刷感）
  const rcx = 540, rcy = 700
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    if (i % 2) continue
    s += `<path d='M${rcx} ${rcy} L${r1(rcx + Math.cos(a) * 1100)} ${r1(rcy + Math.sin(a) * 1100)} L${r1(rcx + Math.cos(a + 0.087) * 1100)} ${r1(rcy + Math.sin(a + 0.087) * 1100)} Z' fill='${pop3}' opacity='0.20'/>`
  }
  // 爆炸框（锯齿星形）衬底
  let burst = ''
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2
    const rr = i % 2 ? 408 : 478
    burst += `${i ? 'L' : 'M'}${r1(rcx + Math.cos(a) * rr)} ${r1(rcy + Math.sin(a) * rr * 1.12)} `
  }
  s += `<path d='${burst}Z' fill='${pop2}' stroke='${ink}' stroke-width='9' stroke-linejoin='round'/>`
  let burst2 = ''
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.11
    const rr = i % 2 ? 356 : 414
    burst2 += `${i ? 'L' : 'M'}${r1(rcx + Math.cos(a) * rr)} ${r1(rcy + Math.sin(a) * rr * 1.12)} `
  }
  s += `<path d='${burst2}Z' fill='#FFFFFF' stroke='${ink}' stroke-width='6' stroke-linejoin='round'/>`
  // 瓶身轮廓（汽水瓶：长颈、肩、直身、凹底）
  const bottle = 'M486 300 L594 300 L594 430 Q594 520 668 590 Q724 642 724 740 L724 1130 Q724 1186 668 1186 L412 1186 Q356 1186 356 1130 L356 740 Q356 642 412 590 Q486 520 486 430 Z'
  s += `<clipPath id='bottle'><path d='${bottle}'/></clipPath>`
  s += `<g clip-path='url(#bottle)'>`
  s += `<rect x='340' y='280' width='400' height='930' fill='${pop1}'/>`
  // 网点明暗：右侧与底部网点渐密（点径随位置变化），左上留高光空白
  for (let gy = 320; gy < 1200; gy += 34) {
    for (let gx = 360; gx < 730; gx += 34) {
      const tx = (gx - 356) / 368
      const ty = (gy - 300) / 900
      const density = Math.pow(tx, 1.6) * 0.85 + ty * 0.3
      const r = 2 + density * 11
      if (r < 3.4) continue
      const ox = (Math.round(gy / 34) % 2) * 17
      s += `<circle cx='${gx + ox}' cy='${gy}' r='${r1(r)}' fill='${ink}' opacity='0.88'/>`
    }
  }
  // 高光竖带（网点缺口）
  s += `<path d='M428 620 Q414 880 428 1140' stroke='#FFFFFF' stroke-width='44' fill='none' stroke-linecap='round' opacity='0.9'/>`
  s += `<path d='M486 360 L486 540' stroke='#FFFFFF' stroke-width='26' stroke-linecap='round' opacity='0.85'/>`
  // 气泡上升
  for (let i = 0; i < 26; i++) {
    const x = 400 + rnd() * 280, y = 640 + rnd() * 500, r = 7 + rnd() * 17
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r)}' fill='#FFFFFF' opacity='0.85'/>`
  }
  // 瓶标（白标 + 网点边 + 圆章）
  s += `<rect x='356' y='806' width='368' height='218' fill='#FFFFFF'/>`
  for (let gx = 378; gx < 720; gx += 30) {
    s += `<circle cx='${gx}' cy='832' r='7' fill='${pop1}'/><circle cx='${gx}' cy='998' r='7' fill='${pop1}'/>`
  }
  s += `<circle cx='540' cy='915' r='66' fill='${pop3}' stroke='${ink}' stroke-width='7'/>`
  s += `<path d='M540 868 L554 902 L590 904 L562 926 L572 960 L540 940 L508 960 L518 926 L490 904 L526 902 Z' fill='${ink}'/>`
  s += '</g>'
  s += `<path d='${bottle}' fill='none' stroke='${ink}' stroke-width='10' stroke-linejoin='round'/>`
  // 瓶颈环 + 瓶盖（皇冠盖锯齿）
  s += `<rect x='472' y='404' width='136' height='34' rx='12' fill='${pop3}' stroke='${ink}' stroke-width='7'/>`
  let capD = 'M470 300'
  for (let i = 0; i <= 10; i++) capD += ` L${470 + i * 14} ${i % 2 ? 262 : 300}`
  capD += ' L610 300 L610 330 L470 330 Z'
  s += `<path d='${capD}' fill='${pop3}' stroke='${ink}' stroke-width='7' stroke-linejoin='round'/>`
  // 吸管（斜插瓶口，条纹）
  s += `<g transform='rotate(24 640 300)'><rect x='614' y='60' width='52' height='300' fill='#FFFFFF' stroke='${ink}' stroke-width='7'/>`
  for (let i = 0; i < 6; i++) s += `<path d='M614 ${96 + i * 48} L666 ${72 + i * 48} L666 ${96 + i * 48} L614 ${120 + i * 48} Z' fill='${pop1}'/>`
  s += '</g>'
  // 飞溅液滴与星点
  for (let i = 0; i < 16; i++) {
    const a = rnd() * Math.PI * 2, d = 430 + rnd() * 130
    const x = rcx + Math.cos(a) * d, y = rcy + Math.sin(a) * d * 1.1
    if (x < 50 || x > 1030 || y < 60 || y > 1300) continue
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(8 + rnd() * 15)}' fill='${[pop1, pop2, pop3][i % 3]}' stroke='${ink}' stroke-width='5'/>`
  }
  // 对话泡（右上）
  s += `<path d='M742 300 Q742 214 846 214 L952 214 Q1030 214 1030 300 Q1030 386 952 386 L880 386 L806 462 L820 386 Q742 386 742 300 Z' fill='#FFFFFF' stroke='${ink}' stroke-width='8' stroke-linejoin='round'/>`
  for (let i = 0; i < 3; i++)
    s += `<rect x='786' y='${262 + i * 42}' width='${196 - i * 44}' height='24' rx='12' fill='${i === 1 ? pop1 : ink}'/>`
  // 底部网点渐变带（印刷条）
  for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 30; gx++) {
    const r = 3 + gy * 2.6
    s += `<circle cx='${36 + gx * 36 + (gy % 2) * 18}' cy='${1318 + gy * 30}' r='${r1(r)}' fill='${ink}' opacity='0.85'/>`
  }
  s += spark(150, 300, 40, pop3, 1) + spark(180, 1080, 32, pop1, 1)
  return uri(W, H, s)
}

// ── 12. st-airbrush：喷枪海豚海报 ──────────────────────────────
// 90 年代喷枪海报题材：海豚跃出海面、落日、棕榈，柔边多层半透明叠喷。
export function airbrushDolphinArt(pink: string, cyan: string, violet: string): string {
  const W = 1080, H = 1440
  const rnd = seeded(1992)
  let s = ''
  // 天空喷雾底：横向色带多层半透明（喷枪晕染但有明确地平线结构）
  const skyBands: [number, string, number][] = [
    [0, violet, 0.5], [150, pink, 0.42], [330, '#FF9E7A', 0.4], [520, '#FFC46B', 0.42], [700, cyan, 0.3]
  ]
  s += `<rect width='${W}' height='${H}' fill='#F7E8F3'/>`
  for (const [y, col, op] of skyBands)
    s += `<rect y='${y}' width='${W}' height='330' fill='${col}' opacity='${op}'/>`
  // 喷雾颗粒（天空）
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = rnd() * 820
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(1.4 + rnd() * 3)}' fill='#FFFFFF' opacity='${r1(0.2 + rnd() * 0.5)}'/>`
  }
  // 落日（圆盘 + 横切条纹，喷枪海报标志）
  const sx = 540, sy = 780, sr = 300
  s += `<clipPath id='sun'><circle cx='${sx}' cy='${sy}' r='${sr}'/></clipPath>`
  s += `<g clip-path='url(#sun)'>`
  s += `<rect x='${sx - sr}' y='${sy - sr}' width='${sr * 2}' height='${sr * 2}' fill='#FFC46B'/>`
  s += `<rect x='${sx - sr}' y='${sy - 120}' width='${sr * 2}' height='180' fill='#FF9E7A' opacity='0.85'/>`
  s += `<rect x='${sx - sr}' y='${sy + 60}' width='${sr * 2}' height='240' fill='${pink}' opacity='0.8'/>`
  for (let i = 0; i < 6; i++)
    s += `<rect x='${sx - sr}' y='${sy + 96 + i * 38}' width='${sr * 2}' height='${7 + i * 3.4}' fill='#F7E8F3' opacity='0.9'/>`
  s += '</g>'
  s += `<circle cx='${sx}' cy='${sy}' r='${sr + 26}' fill='none' stroke='#FFFFFF' stroke-width='5' opacity='0.65'/>`
  // 远山剪影（紫）
  s += `<path d='M0 900 L170 800 L330 876 L500 796 L680 884 L850 806 L1080 896 L1080 1000 L0 1000 Z' fill='${violet}' opacity='0.55'/>`
  // 海面
  s += `<rect y='940' width='${W}' height='500' fill='${cyan}' opacity='0.55'/>`
  s += `<rect y='940' width='${W}' height='500' fill='#2E7FA8' opacity='0.45'/>`
  // 日光水道（碎光横条）
  for (let i = 0; i < 46; i++) {
    const y = 962 + rnd() * 430
    const spread = 60 + (y - 940) * 0.55
    const x = sx + (rnd() - 0.5) * 2 * spread
    const wdt = 40 + rnd() * 130 * ((y - 940) / 500 + 0.3)
    s += `<rect x='${r1(x - wdt / 2)}' y='${r1(y)}' width='${r1(wdt)}' height='${r1(5 + rnd() * 6)}' rx='4' fill='${rnd() > 0.4 ? '#FFC46B' : pink}' opacity='${r1(0.4 + rnd() * 0.5)}'/>`
  }
  // 海浪层（前景波峰带泡沫边）
  const waveBand = (y: number, amp: number, col: string, op: number, seed: number) => {
    let d = `M-20 ${y}`
    for (let x = -20; x <= W + 20; x += 90)
      d += ` Q${x + 45} ${r1(y - amp - Math.sin(x * 0.02 + seed) * amp * 0.5)} ${x + 90} ${y}`
    d += ` L${W + 20} ${H} L-20 ${H} Z`
    let foam = `M-20 ${y}`
    for (let x = -20; x <= W + 20; x += 90)
      foam += ` Q${x + 45} ${r1(y - amp - Math.sin(x * 0.02 + seed) * amp * 0.5)} ${x + 90} ${y}`
    return `<path d='${d}' fill='${col}' opacity='${op}'/><path d='${foam}' stroke='#FFFFFF' stroke-width='7' fill='none' opacity='0.8'/>`
  }
  // 海豚（跃出水面，喷枪柔边：外层半透明描边叠喷）
  const dolphin = (cx: number, cy: number, sc: number, flip: number, body: string, belly: string) => {
    const d = 'M-300 60 Q-210 -120 -20 -168 Q170 -212 300 -96 Q356 -48 398 -58 Q372 -6 316 6 Q350 44 330 96 Q268 40 196 44 Q60 128 -120 118 Q-196 112 -252 150 L-330 208 L-306 104 Q-338 96 -356 60 Q-330 44 -300 60 Z'
    let g = `<g transform='translate(${cx} ${cy}) scale(${flip * sc} ${sc}) rotate(-14)'>`
    g += `<path d='${d}' fill='${body}' opacity='0.35' transform='scale(1.06)'/>`
    g += `<path d='${d}' fill='${body}'/>`
    g += `<path d='M-252 128 Q-60 168 150 74 Q260 26 316 6 Q268 40 196 44 Q60 128 -120 118 Q-196 112 -252 150 Z' fill='${belly}' opacity='0.92'/>`
    // 背鳍 + 胸鳍
    g += `<path d='M-30 -166 Q26 -238 96 -232 Q52 -186 44 -140 Z' fill='${body}'/>`
    g += `<path d='M120 84 Q170 168 246 178 Q196 104 176 62 Z' fill='${body}' opacity='0.92'/>`
    // 眼 + 嘴线 + 喷雾高光
    g += `<circle cx='300' cy='-52' r='13' fill='#12303E'/><circle cx='305' cy='-57' r='4.6' fill='#FFFFFF'/>`
    g += `<path d='M398 -58 Q360 -30 316 -24' stroke='#12303E' stroke-width='7' fill='none' stroke-linecap='round' opacity='0.7'/>`
    g += `<path d='M-240 -6 Q-60 -128 220 -118' stroke='#FFFFFF' stroke-width='26' fill='none' stroke-linecap='round' opacity='0.5'/>`
    g += `<path d='M-180 40 Q0 -52 190 -48' stroke='${pink}' stroke-width='17' fill='none' stroke-linecap='round' opacity='0.4'/>`
    return g + '</g>'
  }
  s += dolphin(520, 880, 1.06, 1, '#3E7FA8', '#DFF2F7')
  s += dolphin(838, 1050, 0.52, -1, '#5A94B8', '#E4F4F8')
  // 跃水水花（弧线水珠）
  for (let i = 0; i < 42; i++) {
    const a = Math.PI * (0.08 + rnd() * 0.84)
    const d = 240 + rnd() * 240
    const x = 430 + Math.cos(a) * d * 1.25
    const y = 1080 - Math.sin(a) * d * 0.72
    s += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(4 + rnd() * 10)}' fill='#FFFFFF' opacity='${r1(0.5 + rnd() * 0.5)}'/>`
  }
  s += waveBand(1150, 44, '#2E7FA8', 0.75, 3)
  s += waveBand(1286, 52, '#1E5F84', 0.88, 7)
  // 棕榈剪影（左右前景）
  const palm = (x: number, y: number, h: number, flip: number) => {
    let g = `<path d='M${x} ${y} Q${x + flip * 60} ${y - h * 0.55} ${x + flip * 130} ${y - h}' stroke='#2A1E3E' stroke-width='30' fill='none' stroke-linecap='round'/>`
    const tx = x + flip * 130, ty = y - h
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.06 + i * 0.13)
      const len = 210 + (i % 3) * 46
      const ex = tx + Math.cos(a) * len * flip
      const ey = ty - Math.sin(a) * len * 0.62 + 96
      g += `<path d='M${tx} ${ty} Q${r1(tx + Math.cos(a) * len * 0.55 * flip)} ${r1(ty - Math.sin(a) * len * 0.72)} ${r1(ex)} ${r1(ey)}' stroke='#2A1E3E' stroke-width='17' fill='none' stroke-linecap='round'/>`
      for (let j = 1; j <= 4; j++) {
        const t = j / 5
        const px = tx + Math.cos(a) * len * t * flip
        const py = ty - Math.sin(a) * len * 0.66 * t + 96 * t * t
        g += `<path d='M${r1(px)} ${r1(py)} l${r1(flip * 26)} 34' stroke='#2A1E3E' stroke-width='7' stroke-linecap='round'/>`
      }
    }
    g += `<circle cx='${tx - 16}' cy='${ty + 22}' r='19' fill='#2A1E3E'/><circle cx='${tx + 22}' cy='${ty + 28}' r='16' fill='#2A1E3E'/>`
    return g
  }
  s += palm(-30, 1440, 640, 1) + palm(1110, 1440, 720, -1)
  // 海鸥
  const gull = (x: number, y: number, sc: number) =>
    `<path d='M${x - 44 * sc} ${y} Q${x - 16 * sc} ${y - 26 * sc} ${x} ${y} Q${x + 16 * sc} ${y - 26 * sc} ${x + 44 * sc} ${y}' stroke='#3B2350' stroke-width='${r1(7 * sc)}' fill='none' stroke-linecap='round' opacity='0.75'/>`
  s += gull(240, 330, 1) + gull(356, 262, 0.72) + gull(820, 300, 0.86)
  s += spark(160, 560, 30, '#FFFFFF', 0.9) + spark(930, 520, 24, '#FFFFFF', 0.85)
  return uri(W, H, s)
}
