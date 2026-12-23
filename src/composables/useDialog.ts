// src/composables/useDialog.ts
// 应用内确认/命名对话框：替代 window.confirm/prompt（深色一致、不阻塞主线程、可拦全局快捷键）。
// 零依赖：模板绑定 dialog/dialogCard/closeDialog/onDialogKey，业务代码 await askConfirm/askPrompt。
import { ref, nextTick, type Ref } from 'vue'

export interface DialogState { kind: 'confirm' | 'prompt'; title: string; detail?: string; def?: string; okText: string; danger?: boolean }

export interface DialogApi {
  dialog: Ref<(DialogState & { value: string }) | null>
  dialogCard: Ref<HTMLElement | null>
  closeDialog: (ok: boolean) => void
  onDialogKey: (e: KeyboardEvent) => void
  askConfirm: (title: string, detail?: string, okText?: string, danger?: boolean) => Promise<boolean>
  askPrompt: (title: string, def: string, okText?: string) => Promise<string | null>
}

export function useDialog(): DialogApi {
  const dialog = ref<(DialogState & { value: string }) | null>(null)
  const dialogCard = ref<HTMLElement | null>(null)
  let dialogResolve: ((v: string | null) => void) | null = null
  function openDialog(s: DialogState): Promise<string | null> {
    dialog.value = { ...s, value: s.def ?? '' }
    nextTick(() => dialogCard.value?.focus())
    return new Promise(res => { dialogResolve = res })
  }
  function closeDialog(ok: boolean) {
    const d = dialog.value
    if (!d) return
    dialog.value = null
    dialogResolve?.(ok ? (d.kind === 'confirm' ? '' : d.value) : null)
    dialogResolve = null
  }
  function onDialogKey(e: KeyboardEvent) {
    const d = dialog.value
    if (!d) return
    e.stopPropagation()
    if (e.isComposing) return // 拼音候选中的 Enter/Esc 归输入法，不算提交/关闭
    if (e.key === 'Escape') closeDialog(false)
    else if (e.key === 'Enter' && (d.kind === 'confirm' || e.target !== dialogCard.value)) closeDialog(true)
  }
  async function askConfirm(title: string, detail?: string, okText = '确定', danger = false): Promise<boolean> {
    return (await openDialog({ kind: 'confirm', title, detail, okText, danger })) !== null
  }
  async function askPrompt(title: string, def: string, okText = '确定'): Promise<string | null> {
    return openDialog({ kind: 'prompt', title, def, okText })
  }

  return { dialog, dialogCard, closeDialog, onDialogKey, askConfirm, askPrompt }
}
