// src/composables/useDeveloperChanges.ts
// DeveloperModal「改动摘要」tab 的状态与逻辑（自 DeveloperModal.vue 纯搬移，行为不变）。
// 实例由 DeveloperModal 父级持有：切 tab 时子组件卸载、状态不丢，与拆分前一致。
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { Template, UserOverrides } from '../types/types'
import { buildChangeSummary, summaryToText, type ChangeItem } from '../utils/changeSummary'
import { getTemplateSourcePath } from '../core'
import { flashToast } from '../utils/flashToast'
import { copyText, flashCopied } from '../utils/clipboard'

export interface DeveloperChangesApi {
  changeItems: ComputedRef<ChangeItem[]>
  sourceFile: ComputedRef<string | null>
  summaryCopied: Ref<boolean>
  copySummary: () => Promise<void>
}

export function useDeveloperChanges(deps: {
  currentTemplate: () => Template | null
  overrides: () => UserOverrides
}): DeveloperChangesApi {
  const changeItems = computed(() => buildChangeSummary(deps.currentTemplate(), deps.overrides() || {}))
  const sourceFile = computed(() => { const t = deps.currentTemplate(); return t ? getTemplateSourcePath(t.id) : null })
  const summaryCopied = ref(false)

  async function copySummary() {
    const tpl = deps.currentTemplate()
    if (!tpl || !changeItems.value.length) return
    if (await copyText(summaryToText(tpl, sourceFile.value, changeItems.value))) flashCopied(summaryCopied)
    else flashToast('复制失败：请手动选中内容再复制', 2600, 'alert-triangle')
  }

  return { changeItems, sourceFile, summaryCopied, copySummary }
}
