// src/composables/useHistory.ts
// 撤销/重做历史：快照栈（上限 120 步 + 总字符预算）+ 300ms 防抖推栈 + 恢复时回滚画布状态。
// 状态 ref（overrides/seed/比例/尺寸/锚点）由 App 持有并注入，这里只管快照进出与时序；
// history/historyIndex 原样返回，App 里「换模板清栈」等直接赋值不受影响。
import { ref, watch, nextTick, type Ref } from 'vue'
import type { UserOverrides } from '@/types/types'

export interface HistoryApi {
  history: Ref<any[]>
  historyIndex: Ref<number>
  pushHistory: () => void
  undo: () => void
  redo: () => void
  jumpToHistory: (i: number) => void
  /** 暂停推栈（批量导出逐行刷 overrides 时借用）：挡快照并清掉防抖定时器 */
  suspendHistory: () => void
  /** 恢复推栈并清掉防抖定时器（与 suspendHistory 成对） */
  resumeHistory: () => void
}

export function useHistory(deps: {
  overrides: Ref<UserOverrides>
  tokenOverrides: Ref<Record<string, any>>
  seed: Ref<string | number>
  canvasRatio: Ref<string>
  pendingRatio: Ref<string>
  ratioAlgorithm: Ref<'expand' | 'crop' | 'scale'>
  designSize: Ref<{ w: number; h: number }>
  ratioAnchor: Ref<{ x: number; y: number }>
  rescaleGuides: (oldW: number, oldH: number, newW: number, newH: number) => void
  fitScreen: () => void
}): HistoryApi {
  const history = ref<any[]>([])
  const HISTORY_LIMIT = 120
  // 字节（字符）上限：只限条数时，含内联大图（data URL 可达约 2.3M 字符/份）的
  // 120 步快照能涨到约 275M 字符。总字符超预算就从最旧淘汰；普通快照只有几 KB，
  // 120 步远够不到预算，行为无感。至少保留最近若干步，单份再大也能撤销。
  const HISTORY_CHAR_LIMIT = 32_000_000
  const HISTORY_MIN_KEEP = 10
  // 快照对象对应的 JSON 字符数（推栈时算好）；App 直接清栈（history.value = []）后
  // 旧快照被 GC，WeakMap 不留残账，也不用维护与 history 对齐的平行数组。
  const snapshotChars = new WeakMap<object, number>()
  function charsOf(snap: any): number {
    let n = snapshotChars.get(snap)
    if (n === undefined) {
      try { n = JSON.stringify(snap)?.length ?? 0 } catch { n = 0 }
      snapshotChars.set(snap, n)
    }
    return n
  }
  const historyIndex = ref(-1)
  let isRestoring = false
  function describeSnapshotDiff(prev: any, next: any): string {
    if (!prev) return '初始状态'
    const parts: string[] = []
    const po = prev.overrides || {}, no = next.overrides || {}
    const poKeys = Object.keys(po.tokens || {}).filter(k => po.tokens[k] !== no.tokens?.[k]).length
    if (poKeys) parts.push(`${poKeys} 项 Token 调整`)
    const allIds = new Set([...Object.keys(po.elements || {}), ...Object.keys(no.elements || {})])
    let moved = 0, patched = 0
    for (const id of allIds) {
      const a = po.elements?.[id], b = no.elements?.[id]
      if (JSON.stringify(a) === JSON.stringify(b)) continue
      if (!a || !b) continue
      const keys = Object.keys(a).filter(k => !['x', 'y'].includes(k) && JSON.stringify(a[k]) !== JSON.stringify(b?.[k]))
      if (keys.length) patched++
      else if (a.x !== b?.x || a.y !== b?.y) moved++
    }
    if (moved) parts.push(`移动 ${moved} 个元素`)
    if (patched) parts.push(`修改 ${patched} 个元素属性`)
    const wasDeleted = (po.deleted || []).filter((id: string) => !(no.deleted || []).includes(id))
    const nowDeleted = (no.deleted || []).filter((id: string) => !(po.deleted || []).includes(id))
    if (wasDeleted.length) parts.push(`恢复元素「${wasDeleted.join('、')}」`)
    if (nowDeleted.length) parts.push(`删除元素「${nowDeleted.join('、')}」`)
    const wasAdded = (po.added || []).map((a: any) => a.id).filter((id: string) => !(no.added || []).some((b: any) => b.id === id))
    const nowAdded = (no.added || []).map((a: any) => a.id).filter((id: string) => !(po.added || []).some((b: any) => b.id === id))
    if (wasAdded.length) parts.push(`移除新增「${wasAdded.join('、')}」`)
    if (nowAdded.length) parts.push(`新增元素「${nowAdded.join('、')}」`)
    if (JSON.stringify(po.order) !== JSON.stringify(no.order)) parts.push('图层换序')
    if (prev.seed !== next.seed) parts.push('重新随机')
    if (prev.ratio !== next.ratio || prev.algorithm !== next.algorithm || JSON.stringify(prev.size) !== JSON.stringify(next.size)) parts.push('画布尺寸/比例调整')
    return parts.join(' · ') || '状态更新'
  }
  // 快照去重口径：tokenOverrides 缺省时以 overrides.tokens 为准、空 tokens 与缺省等同，
  // 否则恢复旧格式快照后防抖会误判「有变化」再推一帧，把重做栈截断
  function snapshotKey(snap: any): string {
    const o = { ...(snap?.overrides || {}) }
    const tok = snap?.tokenOverrides ?? o.tokens ?? {}
    if (Object.keys(tok).length) o.tokens = tok; else delete o.tokens
    return JSON.stringify({ overrides: o, tokenOverrides: tok, seed: snap?.seed, ratio: snap?.ratio, algorithm: snap?.algorithm, size: snap?.size, anchor: snap?.anchor })
  }
  function pushHistory() {
    if (isRestoring) return
    const snapshot = JSON.parse(JSON.stringify({
      overrides: deps.overrides.value, tokenOverrides: deps.tokenOverrides.value, seed: deps.seed.value,
      ratio: deps.canvasRatio.value, algorithm: deps.ratioAlgorithm.value, size: deps.designSize.value,
      anchor: deps.ratioAnchor.value
    }))
    const prev = historyIndex.value >= 0 ? history.value[historyIndex.value] : null
    if (prev && snapshotKey(prev) === snapshotKey(snapshot)) return
    snapshot.at = Date.now()
    snapshot.desc = describeSnapshotDiff(prev, snapshot)
    snapshotChars.set(snapshot, JSON.stringify(snapshot).length)
    history.value = history.value.slice(0, historyIndex.value + 1)
    history.value.push(snapshot)
    // 深度 + 字节双上限：只丢最老的，内存与 JSON 序列化开销不随会话时长无限涨。
    // 当前快照在栈尾，淘汰最旧不影响 historyIndex 指向（下面统一重算）。
    let drop = Math.max(0, history.value.length - HISTORY_LIMIT)
    let total = 0
    for (let i = drop; i < history.value.length; i++) total += charsOf(history.value[i])
    while (total > HISTORY_CHAR_LIMIT && history.value.length - drop > HISTORY_MIN_KEEP) {
      total -= charsOf(history.value[drop])
      drop++
    }
    if (drop > 0) history.value = history.value.slice(drop)
    historyIndex.value = history.value.length - 1
  }
  // 撤销/重做/跳步前先落地防抖中的待推快照：否则改完 <300ms 就 Ctrl+Z，该编辑被去重静默丢失
  function flushHistory() {
    if (historyTimer) { clearTimeout(historyTimer); historyTimer = null; pushHistory() }
  }
  function undo() { flushHistory(); if (historyIndex.value > 0) { historyIndex.value--; restoreSnapshot(history.value[historyIndex.value]) } }
  function redo() { flushHistory(); if (historyIndex.value < history.value.length - 1) { historyIndex.value++; restoreSnapshot(history.value[historyIndex.value]) } }
  function jumpToHistory(i: number) {
    flushHistory()
    if (i < 0 || i >= history.value.length || i === historyIndex.value) return
    historyIndex.value = i
    restoreSnapshot(history.value[i])
  }
  function restoreSnapshot(snapshot: any) {
    isRestoring = true
    const oldW = deps.designSize.value.w, oldH = deps.designSize.value.h
    const viewChanged = snapshot.ratio !== deps.canvasRatio.value ||
      JSON.stringify(snapshot.size || null) !== JSON.stringify(deps.designSize.value)
    // tokenOverrides 必须随快照一起回滚并与 overrides.tokens 同步，否则撤销的颜色会在下次 token 编辑时被 commit 复活
    const tok = JSON.parse(JSON.stringify(snapshot.tokenOverrides ?? snapshot.overrides?.tokens ?? {}))
    deps.tokenOverrides.value = tok
    deps.overrides.value = { ...JSON.parse(JSON.stringify(snapshot.overrides || {})), tokens: { ...tok } }
    deps.seed.value = snapshot.seed
    deps.canvasRatio.value = snapshot.ratio
    deps.pendingRatio.value = snapshot.ratio
    deps.ratioAlgorithm.value = snapshot.algorithm
    if (snapshot.size) {
      deps.designSize.value = { ...snapshot.size }
      deps.rescaleGuides(oldW, oldH, snapshot.size.w, snapshot.size.h)
    }
    if (snapshot.anchor) deps.ratioAnchor.value = { ...snapshot.anchor }
    // 普通元素编辑的撤销不再重置缩放/平移；仅画布尺寸/比例真的变了才重新适配视口
    nextTick(() => { isRestoring = false; if (viewChanged) deps.fitScreen() })
  }
  let historyTimer: any = null
  watch([deps.overrides, deps.tokenOverrides, deps.seed, deps.canvasRatio, deps.designSize], () => {
    // 恢复/批量刷词期间不调度：finally 的 clearTimeout 赶在 watcher 异步回调之前，
    // 清不掉它之后排的定时器，批量行文案会进撤销历史
    if (isRestoring) return
    clearTimeout(historyTimer)
    historyTimer = setTimeout(pushHistory, 300)
  }, { deep: true })

  function suspendHistory() {
    isRestoring = true
    clearTimeout(historyTimer)
  }
  function resumeHistory() {
    isRestoring = false
    clearTimeout(historyTimer)
  }

  return { history, historyIndex, pushHistory, undo, redo, jumpToHistory, suspendHistory, resumeHistory }
}
