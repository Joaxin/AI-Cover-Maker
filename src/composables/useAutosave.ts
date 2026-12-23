// src/composables/useAutosave.ts
// 编辑自动暂存（草稿箱）核心：改动 800ms 防抖静默写入 localStorage，关页前抢写，
// 需要时立即落盘并挂到顶部横幅列表。横幅的恢复/忽略与切模板保护仍在 App（牵涉选模板流程）。
// 状态 ref 由 App 持有并注入；currentView 与烘焙共用同一份画布状态口径，也由 App 提供。
import { watch, type Ref } from 'vue'
import type { Template, UserOverrides } from '@/types/types'
import { hasAutosaveEdits, writeAutosave, clearAutosave, inlineBlobUrls, AUTOSAVE_LIMIT } from '../utils/userTemplates'
import type { Autosave, AutosaveView } from '../utils/userTemplates'

export interface AutosaveApi {
  flushDraftNow: () => Promise<void>
  flushDraftOnUnload: () => void
}

export function useAutosave(deps: {
  activeTemplate: Ref<Template | null>
  seed: Ref<string | number>
  overrides: Ref<UserOverrides>
  canvasRatio: Ref<string>
  designSize: Ref<{ w: number; h: number }>
  ratioAlgorithm: Ref<'expand' | 'crop' | 'scale'>
  ratioAnchor: Ref<{ x: number; y: number }>
  batchBusy: Ref<boolean>
  autosavePrompt: Ref<Autosave[]>
  currentView: () => AutosaveView
  notify: import('../utils/iconPaths').NotifyFn
}): AutosaveApi {
  // 草稿必须带画布状态（view）：overrides 坐标相对当前尺寸/算法/锚点，只存 patch 恢复时会套错坐标系；
  // 只改比例（无元素 patch）也算改动，同样进草稿。
  let autosaveTimer: any = null
  let autosaveQuotaWarned = false
  let autosaveSeq = 0
  function makeAutosave(): Autosave | null {
    const t = deps.activeTemplate.value
    if (!t) return null
    return {
      tpl: JSON.parse(JSON.stringify(t)), seed: deps.seed.value,
      overrides: JSON.parse(JSON.stringify(deps.overrides.value)), at: Date.now(),
      view: deps.currentView()
    }
  }
  watch([deps.overrides, deps.seed, deps.canvasRatio, deps.designSize, deps.ratioAlgorithm, deps.ratioAnchor], () => {
    // 批量导出逐行刷 overrides：不守卫会把批量行文案写进草稿箱，污染用户草稿
    if (deps.batchBusy.value) return
    clearTimeout(autosaveTimer)
    const seq = ++autosaveSeq
    autosaveTimer = setTimeout(async () => {
      if (deps.batchBusy.value) return
      const a = makeAutosave()
      if (!a) return
      if (!hasAutosaveEdits(a)) {
        // 待恢复横幅里还挂着这份草稿时不清，避免刷新丢回程
        if (!deps.autosavePrompt.value.some(d => d.tpl.id === a.tpl.id)) clearAutosave(a.tpl.id)
        return
      }
      // blob: 临时图先内联成 data URL 再落盘；内联不了 writeAutosave 会拒绝且不覆盖旧草稿
      const inlined = await inlineBlobUrls(a)
      if (seq !== autosaveSeq) return // 期间又有新改动，交给下一次防抖写最新版
      const err = writeAutosave(inlined.value)
      // 只出声一次，避免每次防抖都弹；写通过一次就复位，下次真失败还会响（否则长期静默失效）
      if (err) { if (!autosaveQuotaWarned) { autosaveQuotaWarned = true; deps.notify(err, { icon: 'alert-triangle' }) } }
      else autosaveQuotaWarned = false
    }, 800)
  }, { deep: true })

  // 关标签页/刷新前把改动抢进草稿箱。草稿箱是 800ms 防抖写的，改完直接关页面会蒸发最后一段。
  // 这里只写不出声：横幅在页面卸载时已经看不见了，弹 toast 也没人看得到。
  // 同步路径只能用已缓存的 blob 内联结果（上传时已登记）；还没缓存好的图 writeAutosave 会拒绝写入、保留旧草稿。
  function flushDraftOnUnload() {
    if (deps.batchBusy.value) return // 批量中关标签页：保留批量前的草稿，不写批量行文案
    const a = makeAutosave()
    if (!a || !hasAutosaveEdits(a)) return
    clearTimeout(autosaveTimer)
    writeAutosave(a)
  }

  // 把当前改动立即写进草稿箱（不等 800ms 防抖），并挂到顶部横幅列表里——不刷新也能点名恢复
  async function flushDraftNow() {
    if (deps.batchBusy.value) return
    const a = makeAutosave()
    if (!a || !hasAutosaveEdits(a)) return
    clearTimeout(autosaveTimer)
    autosaveSeq++ // 作废在途的防抖写，避免它后到覆盖这份
    const inlined = await inlineBlobUrls(a)
    const err = writeAutosave(inlined.value)
    if (err) { deps.notify(err, { icon: 'alert-triangle' }); return }
    // 同 id 旧横幅条目换成这份最新草稿（恢复同模板草稿时，当前改动也靠它留一条回程）。
    // 内存列表与落盘同上限截断：逐模板编辑不再无界累积整份草稿，横幅渲染量也随之封顶。
    // 列表顺序不一（载入时新到旧、追加在队尾），故按 at 淘汰最旧，与 writeAutosave 落盘淘汰口径一致。
    const list = [...deps.autosavePrompt.value.filter(d => d.tpl.id !== a.tpl.id), inlined.value]
    while (list.length > AUTOSAVE_LIMIT) {
      let oldest = 0
      list.forEach((d, i) => { if ((d.at || 0) < (list[oldest].at || 0)) oldest = i })
      list.splice(oldest, 1)
    }
    deps.autosavePrompt.value = list
  }

  return { flushDraftNow, flushDraftOnUnload }
}
