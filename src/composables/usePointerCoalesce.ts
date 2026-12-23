// src/composables/usePointerCoalesce.ts —— pointermove rAF 合并（自 TemplateRenderer.vue 纯搬移）
// Move / 参考线 / Resize / Rotate 四条拖拽线共用：合并到每帧只应用最新一点，
// pointerup 前 flush，保证落点与未合并时一致（细节见下方原注释）。
// ===== pointermove rAF 合并 =====
// 高回报率鼠标下 pointermove 可远超帧率，每次都 emit → App 全量 resolve + 整树 patch。
// 合并到每帧只应用最新一点；pointerup 前 flush，保证落点/didMove/参考线判定与未合并时一致。
export type PointerPt = { clientX: number; clientY: number; shiftKey: boolean }
export function coalescePointer(apply: (p: PointerPt) => void) {
  let raf = 0
  let last: PointerPt | null = null
  const run = () => { raf = 0; const p = last; last = null; if (p) apply(p) }
  return {
    schedule(e: PointerEvent) {
      last = { clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey }
      if (!raf) raf = requestAnimationFrame(run)
    },
    flush() { if (raf) cancelAnimationFrame(raf); run() },
    cancel() { if (raf) cancelAnimationFrame(raf); raf = 0; last = null },
  }
}
