// src/composables/useDeveloperImport.ts
// DeveloperModal「导入」tab 的状态与逻辑（自 DeveloperModal.vue 纯搬移，行为不变）：
// Design JSON 单份/批量校验、校验错误收集、修复提示词、批量存入「我的模板」、
// 未保存确认、文件选择/拖放读入。实例由 DeveloperModal 父级持有，切 tab 状态不丢。
import { ref, watch, type Ref } from 'vue'
import type { Template } from '../types/types'
import { parseTemplateBatch } from '../utils/templateIO'
import { buildRepairPrompt } from '../utils/importContract'
import { flashToast } from '../utils/flashToast'
import { copyText, flashCopied } from '../utils/clipboard'

export interface DeveloperImportApi {
  importText: Ref<string>
  errors: Ref<string[]>
  pendingImport: Ref<any | null>
  pendingBatch: Ref<Template[]>
  batchSaved: Ref<boolean>
  repairCopied: Ref<boolean>
  handleImport: () => void
  confirmImport: () => void
  cancelImport: () => void
  confirmBatch: () => void
  copyRepair: () => Promise<void>
  onImportFile: (e: Event) => void
  onImportDrop: (e: DragEvent) => void
}

export function useDeveloperImport(deps: {
  unsavedNote: () => string | null
  onImport: (data: any) => void
  onImportBatch: (data: Template[]) => void
}): DeveloperImportApi {
  const importText = ref('')
  const errors = ref<string[]>([])

  function handleImport() {
    errors.value = []
    pendingBatch.value = []
    pendingImport.value = null
    // B2：文件放宽的上限只对文件原文有效，文本被改过（哪怕 watcher 还没跑）立即复位默认上限
    if (importText.value !== fileLoadedText) loadedFromFile.value = false
    if (importText.value.length > (loadedFromFile.value ? 8_000_000 : 2_000_000)) {
      errors.value.push(`文本过长（${importText.value.length.toLocaleString()} 字符），请精简 data URI 后再导入`)
      return
    }
    const res = parseTemplateBatch(importText.value)
    if (!res.success) {
      errors.value = res.errors
      return
    }
    if (res.data.length > 1) { pendingBatch.value = res.data; pendingSourceText = importText.value; return }
    if (deps.unsavedNote()) { pendingImport.value = res.data[0]; pendingSourceText = importText.value; return }
    deps.onImport(res.data[0])
  }

  // 批量产出（如「批量变体」的 JSON 数组）：逐份校验通过后整批存入「我的模板」，不进画布
  const pendingBatch = ref<Template[]>([])
  const batchSaved = ref(false)
  function confirmBatch() {
    if (!pendingBatch.value.length) return
    // B1：确认时文本已不是校验那份（过期数据）→ 失效，不存旧批
    if (importText.value !== pendingSourceText) { pendingBatch.value = []; return }
    deps.onImportBatch(pendingBatch.value)
    batchSaved.value = true
    pendingBatch.value = []
    setTimeout(() => batchSaved.value = false, 2500)
  }

  // 有未保存修改/草稿时先在校验结果下方确认，再真正导入
  const pendingImport = ref<any | null>(null)
  const loadedFromFile = ref(false)
  // B1/B2：待确认数据与文件放宽上限都只绑定生成它们的那份原文，文本一变即失效
  let pendingSourceText: string | null = null
  let fileLoadedText: string | null = null
  watch(importText, (text) => {
    if (text !== pendingSourceText) { pendingImport.value = null; pendingBatch.value = [] }
    if (text !== fileLoadedText) loadedFromFile.value = false
  })

  // 校验失败时把「失败原因 + 上次产出原文」打包成修复提示词，粘回同一个 AI 重修
  const repairCopied = ref(false)
  async function copyRepair() {
    if (await copyText(buildRepairPrompt(errors.value, importText.value))) flashCopied(repairCopied)
    else flashToast('复制失败：请手动选中内容再复制', 2600, 'alert-triangle')
  }

  function confirmImport() {
    if (!pendingImport.value) return
    // B1：同 confirmBatch，过期确认不导入旧数据
    if (importText.value !== pendingSourceText) { pendingImport.value = null; return }
    deps.onImport(pendingImport.value)
    pendingImport.value = null
  }

  function loadImportFile(f: File | null | undefined) {
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      loadedFromFile.value = true
      fileLoadedText = String(r.result || '')
      importText.value = fileLoadedText
      handleImport()
    }
    r.onerror = () => { errors.value = ['文件读取失败'] }
    r.readAsText(f)
  }
  function onImportFile(e: Event) {
    const inp = e.target as HTMLInputElement
    loadImportFile(inp.files?.[0])
    inp.value = ''
  }
  function onImportDrop(e: DragEvent) {
    loadImportFile(e.dataTransfer?.files?.[0])
  }

  // 原模板里「取消」按钮直接 pendingImport = null，拆分后经此入口（行为一致）
  function cancelImport() { pendingImport.value = null }

  return { importText, errors, pendingImport, pendingBatch, batchSaved, repairCopied, handleImport, confirmImport, cancelImport, confirmBatch, copyRepair, onImportFile, onImportDrop }
}
