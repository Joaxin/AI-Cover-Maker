// src/composables/useUserTplBackup.ts
// 「我的模板」文件级备份：单张/整库导出 JSON、从文件导入恢复（清浏览器数据不等于全丢）。
// 列表 ref 由 App 持有并注入——这里只管文件进出，不碰画布状态。
import { ref, type Ref } from 'vue'
import type { Template } from '@/types/types'
import { downloadTextFile, parseTemplateBatch } from '../utils/templateIO'
import { isFsAccessSupported, saveFileViaFsAccess } from '../utils/fsAccess'
import { saveUserTemplates, uniqueUserId, containsBlobUrl, USER_TPL_LIMIT } from '../utils/userTemplates'

export interface UserTplBackupApi {
  importUserTplFileInput: Ref<HTMLInputElement | null>
  exportUserTemplateJson: (t: Template) => void
  exportAllUserTemplates: () => void
  onImportUserTplFile: (e: Event) => void
}

export function useUserTplBackup(deps: {
  userTemplates: Ref<Template[]>
  userSectionOpen: Ref<boolean>
  userTplIds: () => Set<string>
  notify: import('../utils/iconPaths').NotifyFn
}): UserTplBackupApi {
  const importUserTplFileInput = ref<HTMLInputElement | null>(null)
  function tplFilename(t: Template) { return String(t.id || t.name).replace(/[\\/:*?"<>|]/g, '_').trim() || 'template' }

  // FS Access：支持时让「我的模板」导出到你手选的文件；不支持（Firefox/Safari/file://）自动降级为下载
  function makeFsSave() {
    if (!isFsAccessSupported()) return undefined
    return async (name: string, blob: Blob) => (await saveFileViaFsAccess(name, blob)) !== null
  }

  function exportUserTemplateJson(t: Template) {
    downloadTextFile(`${tplFilename(t)}.json`, JSON.stringify(t, null, 2), makeFsSave())
    if (containsBlobUrl(t)) deps.notify('已导出 JSON，但里面有临时图片地址（blob:）多半已失效，导入后缺图处需重新上传', { icon: 'alert-triangle' })
    else deps.notify('已导出 JSON，收好这份文件就是备份', { icon: 'download' })
  }

  function exportAllUserTemplates() {
    if (!deps.userTemplates.value.length) return
    downloadTextFile(`我的模板-备份-${deps.userTemplates.value.length}个.json`, JSON.stringify(deps.userTemplates.value, null, 2), makeFsSave())
    if (containsBlobUrl(deps.userTemplates.value)) deps.notify('已导出全部备份，但其中有临时图片地址（blob:）多半已失效，导入后缺图处需重新上传', { icon: 'alert-triangle' })
    else deps.notify(`已导出全部 ${deps.userTemplates.value.length} 个模板的 JSON 备份`, { icon: 'download' })
  }

  function onImportUserTplFile(e: Event) {
    const input = e.target as HTMLInputElement
    const f = input.files?.[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = () => {
      input.value = ''
      const res = parseTemplateBatch(String(reader.result ?? ''))
      if (!res.success) { deps.notify(`导入失败：${res.errors[0]}`, { icon: 'alert-triangle' }); return }
      const taken = deps.userTplIds()
      const room = USER_TPL_LIMIT - deps.userTemplates.value.length
      if (room <= 0) { deps.notify(`「我的模板」已满 ${USER_TPL_LIMIT} 个，先删几个再导入`, { icon: 'alert-triangle' }); return }
      const accepted: Template[] = []
      for (const t of res.data.slice(0, room)) {
        const id = uniqueUserId(t.id, taken)
        taken.add(id)
        accepted.push({ ...t, id, tags: [...new Set([...(t.tags || []), '我的模板'])] })
      }
      // 导入文件里若带 blob: 坏图：整批不该被一张坏图挡下，但必须出声（见下方提示），不静默存
      const hasBlob = containsBlobUrl(accepted)
      const saved = saveUserTemplates([...deps.userTemplates.value, ...accepted], { allowEphemeralUrls: hasBlob })
      if (!saved.ok) { deps.notify(saved.msg ?? '保存失败', { icon: 'alert-triangle' }); return }
      deps.userTemplates.value.push(...accepted)
      deps.userSectionOpen.value = true
      if (saved.msg) { deps.notify(saved.msg, { icon: 'info' }); return }
      const dropped = res.data.length - accepted.length
      deps.notify(`已导入 ${accepted.length} 个${dropped > 0 ? `（${dropped} 个因超出上限没进，先删几个再导入）` : ''}${hasBlob ? '；注意：其中有临时图片地址（blob:）多半已失效，缺图处请重新上传' : ''}`, { icon: hasBlob ? 'alert-triangle' : 'check-circle' })
    }
    reader.onerror = () => { input.value = ''; deps.notify('文件读取失败', { icon: 'alert-triangle' }) }
    reader.readAsText(f)
  }

  return { importUserTplFileInput, exportUserTemplateJson, exportAllUserTemplates, onImportUserTplFile }
}
