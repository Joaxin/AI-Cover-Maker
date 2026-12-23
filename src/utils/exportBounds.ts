// src/utils/exportBounds.ts
// 导出尺寸的硬边界：一处定义、两路共用（自定义尺寸入口 + 导入入口），并给导出像素缓冲兜底。
//
// 为什么需要它：
//   浏览器 <canvas> 实际容量约 16384×16384、面积 ~268MP，但 RGBA 每像素 4 字节，
//   512MB 上下就开始爆（OOM / RangeError / 静默失败）。两个老漏洞都指向它：
//   1. 自定义尺寸入口虽拦了设计尺寸上限，但导出缓冲 = 宽×高×scale²，
//      40MP 设计 ×3x = 360MP ≈ 1.4GB，照崩 —— 必须把 scale 一起算进来；
//   2. 「导入」路径直接拿模板自带的 canvas 尺寸设 designSize，完全绕过上限守卫。

/** 设计尺寸单边硬上限（px）——超过就按等比压回 */
export const MAX_SIDE = 8000
/** 设计尺寸面积硬上限（px²）= 40MP——覆盖常见 4K 封面留足余量 */
export const MAX_AREA = 40_000_000
/** 导出像素缓冲硬上限（px²）= 120MP ≈ 480MB RGBA，压在浏览器实际崩点之下 */
export const MAX_EXPORT_PIXELS = 120_000_000

/** 把任意设计尺寸压回 MAX_SIDE / MAX_AREA 内（等比缩放，尽量保住比例）；返回是否被压过 */
export function clampDesignSize(w: number, h: number): { w: number; h: number; clamped: boolean } {
  const rw = Math.round(Number(w))
  const rh = Math.round(Number(h))
  // 非法输入（NaN / ≤0）也算被修正过：调用方靠 clamped 出声，不能静默吞掉
  if (!Number.isFinite(rw) || !Number.isFinite(rh) || rw < 1 || rh < 1) {
    return { w: Math.max(1, Number.isFinite(rw) ? rw : 1), h: Math.max(1, Number.isFinite(rh) ? rh : 1), clamped: true }
  }
  // 单步取两个上限里更严的那个缩放因子：先压单边再压面积会 floor 两次，
  // 比例误差叠加；一步到位结果同时满足单边与面积上限，且只取整一次。
  const k = Math.min(1, MAX_SIDE / Math.max(rw, rh), Math.sqrt(MAX_AREA / (rw * rh)))
  if (k >= 1) return { w: rw, h: rh, clamped: false }
  // floor 只会让结果更小，不会再越界；极端长宽比下短边不足 1px 只能取 1（整数像素的下限）
  return { w: Math.max(1, Math.floor(rw * k)), h: Math.max(1, Math.floor(rh * k)), clamped: true }
}

/** 导出倍率兜底：保证 宽×scale × 高×scale ≤ MAX_EXPORT_PIXELS；越界不报错，压到不超界并标记 */
export function clampExportScale(w: number, h: number, scale: number): { scale: number; clamped: boolean } {
  const s = Number.isFinite(scale) && (scale as number) > 0 ? (scale as number) : 1
  const base = Math.max(1, Math.round(Number(w) || 0)) * Math.max(1, Math.round(Number(h) || 0))
  const maxS = Math.sqrt(MAX_EXPORT_PIXELS / base)
  if (s <= maxS) return { scale: s, clamped: false }
  // 设计尺寸本身就超过像素上限时 maxS < 1，倍率必须能压到 1 以下，
  // 否则「兜底」后缓冲仍然超限。向下取整到 4 位小数保证不越界；
  // maxS 极小时取整会归零，此时直接用 maxS 本身（仍不越界）。
  const floored = Math.floor(maxS * 10000) / 10000
  return { scale: floored > 0 ? floored : maxS, clamped: true }
}
