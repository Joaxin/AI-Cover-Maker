// src/composables/useDeveloperExport.ts
// DeveloperModal「导出」tab 的源模板导出逻辑（自 DeveloperModal.vue 纯搬移，行为不变）；
// 烘焙版三按钮仍由子组件 emit 给 App。实例由 DeveloperModal 父级持有，切 tab 状态不丢。
import { ref, type Ref } from 'vue'
import type { Template } from '../types/types'
import { serializeTemplateToTs, downloadTextFile } from '../utils/templateIO'
import { flashToast } from '../utils/flashToast'
import { copyText, flashCopied } from '../utils/clipboard'

export interface DeveloperExportApi {
  copySuccess: Ref<boolean>
  downloadTs: () => void
  copyJson: () => Promise<void>
}

export function useDeveloperExport(deps: {
  currentTemplate: () => Template | null
}): DeveloperExportApi {
  const copySuccess = ref(false)

  function downloadTs() {
    const tpl = deps.currentTemplate()
    if (!tpl) return
    downloadTextFile(`${tpl.id}.ts`, serializeTemplateToTs(tpl))
  }

  async function copyJson() {
    const tpl = deps.currentTemplate()
    if (!tpl) return
    if (await copyText(JSON.stringify(tpl, null, 2))) flashCopied(copySuccess)
    else flashToast('复制失败：请手动选中内容再复制', 2600, 'alert-triangle')
  }

  return { copySuccess, downloadTs, copyJson }
}
