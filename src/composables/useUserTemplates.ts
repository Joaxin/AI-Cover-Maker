// src/composables/useUserTemplates.ts
// 「我的模板」本地库：另存烘焙/批量变体入库/删除/重命名 + 文件备份（useUserTplBackup）
// + 烘焙 JSON 导出；列表、分区展开与草稿箱选择状态（autosavePrompt/autosavePick）归这里所有。
// 画布状态 ref、对话框与通知由 App 注入；currentView 与草稿/烘焙共用同一份画布状态口径，
// 供 App 的 useAutosave 注入。返回名与原 App 内变量一致，模板绑定零改动。
import { ref, nextTick, type Ref } from 'vue'
import type { Template, ResolvedTemplate, UserOverrides } from '@/types/types'
import { bakeTemplate, loadUserTemplates, saveUserTemplates, uniqueUserId, containsBlobUrl, inlineBlobUrls, USER_TPL_LIMIT } from '../utils/userTemplates'
import type { Autosave, AutosaveView } from '../utils/userTemplates'
import { downloadTextFile } from '../utils/templateIO'
import { copyText } from '../utils/clipboard'
import { useUserTplBackup } from './useUserTplBackup'

export interface UserTemplatesApi {
  userTemplates: Ref<Template[]>
  userSectionOpen: Ref<boolean>
  autosavePrompt: Ref<Autosave[]>
  autosavePick: Ref<number>
  currentView: () => AutosaveView
  saveAsMyTemplate: () => Promise<void>
  handleImportBatch: (tpls: Template[]) => void
  removeUserTemplate: (t: Template) => Promise<void>
  renameUserTemplate: (t: Template) => Promise<void>
  importUserTplFileInput: Ref<HTMLInputElement | null>
  exportUserTemplateJson: (t: Template) => void
  exportAllUserTemplates: () => void
  onImportUserTplFile: (e: Event) => void
  handleBakeDownload: () => Promise<void>
  handleBakeCopy: () => Promise<void>
}

export function useUserTemplates(deps: {
  activeTemplate: Ref<Template | null>
  displayTemplate: Ref<ResolvedTemplate | null>
  rendererRef: { value: { canvasRootRef: HTMLElement | null } | null }
  selectedIds: Ref<string[]>
  animationsStopped: Ref<boolean>
  designSize: Ref<{ w: number; h: number }>
  canvasRatio: Ref<string>
  ratioAlgorithm: Ref<'expand' | 'crop' | 'scale'>
  ratioAnchor: Ref<{ x: number; y: number }>
  seed: Ref<string | number>
  overrides: Ref<UserOverrides>
  currentTemplate: Ref<Template | null>
  draftTemplate: Ref<Template | null>
  showDevModal: Ref<boolean>
  askConfirm: (title: string, detail?: string, okText?: string, danger?: boolean) => Promise<boolean>
  askPrompt: (title: string, def: string, okText?: string) => Promise<string | null>
  notify: import('../utils/iconPaths').NotifyFn
}): UserTemplatesApi {
  // ===== 我的模板（本地库）+ 编辑自动暂存（草稿箱）=====
  const userTemplates = ref<Template[]>(loadUserTemplates())
  const userSectionOpen = ref(true)
  const autosavePrompt = ref<Autosave[]>([])
  const autosavePick = ref(0)

  // ===== 另存为我的模板：烘焙当前编辑（seed/overrides 固化）存入 localStorage 本地库 =====
  function userTplIds() { return new Set(userTemplates.value.map(t => t.id)) }

  async function captureThumbDataUrl(): Promise<string> {
    const node = deps.rendererRef.value?.canvasRootRef
    if (!node) return ''
    const prevSel = deps.selectedIds.value
    deps.selectedIds.value = []
    const wasStopped = deps.animationsStopped.value
    deps.animationsStopped.value = true
    await nextTick()
    try {
      const w = deps.designSize.value.w, h = deps.designSize.value.h
      return await (await import('modern-screenshot')).domToJpeg(node, {
        width: w, height: h, scale: Math.min(1, 320 / Math.max(w, 1)), quality: 0.7,
        backgroundColor: deps.displayTemplate.value?.canvas.backgroundColor || '#ffffff'
      })
    } catch { return '' } finally {
      deps.selectedIds.value = prevSel
      deps.animationsStopped.value = wasStopped
    }
  }

  // 当前画布状态：烘焙与草稿共用同一份口径（尺寸/比例/算法/锚点）
  function currentView() {
    return {
      designSize: { ...deps.designSize.value }, canvasRatio: deps.canvasRatio.value,
      ratioAlgorithm: deps.ratioAlgorithm.value, ratioAnchor: { ...deps.ratioAnchor.value }
    }
  }
  function currentBakeView() {
    const v = currentView()
    return { width: v.designSize.w, height: v.designSize.h, algorithm: v.ratioAlgorithm, anchor: v.ratioAnchor }
  }

  async function saveAsMyTemplate() {
    const t = deps.activeTemplate.value
    if (!t) return
    if (userTemplates.value.length >= USER_TPL_LIMIT) { deps.notify(`「我的模板」已满 ${USER_TPL_LIMIT} 个，先删几个再存`, { icon: 'alert-triangle' }); return }
    // 先把 blob: 临时图内联成 data URL 再烘焙；内联不了（过大/失效）明确阻止，不存刷新即坏的模板
    const inlined = await inlineBlobUrls({ tpl: t, overrides: deps.overrides.value })
    if (inlined.unresolved.length) { deps.notify('有图片是临时地址且过大/已失效，存进去刷新就会丢图，已阻止保存；请换一张较小的图重新上传', { icon: 'alert-triangle' }); return }
    const def = `${t.name} · 我的`
    const name = await deps.askPrompt('给你的模板起个名字（会出现在侧栏「我的模板」）', def)
    if (name === null) return
    const baked = bakeTemplate(inlined.value.tpl, deps.seed.value, inlined.value.overrides, currentBakeView())
    baked.name = name.trim() || def
    baked.id = uniqueUserId(`${t.id}-my`, userTplIds())
    baked.thumbnail = (await captureThumbDataUrl()) || baked.thumbnail
    // baked 已验证无 blob；库里存量旧坏图不该锁死这次另存
    const res = saveUserTemplates([...userTemplates.value, baked], { allowEphemeralUrls: containsBlobUrl(userTemplates.value) })
    if (!res.ok) { deps.notify(res.msg ?? '操作失败', { icon: 'alert-triangle' }); return }
    userTemplates.value.push(baked)
    userSectionOpen.value = true
    if (res.msg) { deps.notify(res.msg, { icon: 'info' }); return }
    deps.notify(`已存入「我的模板」：${baked.name}`, { icon: 'check-circle' })
  }

  // 批量变体导入：DeveloperModal 已逐份过 schema，这里只负责去重入库「我的模板」
  // id 尊重提示词契约（母版 id-v1…-vN，DeveloperModal 批量提示词第 1 条），只在撞名时加 -2/-3 后缀
  function handleImportBatch(tpls: Template[]) {
    const taken = userTplIds()
    const room = USER_TPL_LIMIT - userTemplates.value.length
    if (room <= 0) { deps.notify(`「我的模板」已满 ${USER_TPL_LIMIT} 个，先删几个再存`, { icon: 'alert-triangle' }); return }
    const accepted = tpls.slice(0, room)
    const baked = accepted.map(t => ({
      ...t,
      id: uniqueUserId(t.id, taken),
      tags: [...(t.tags || []), '我的模板']
    }))
    baked.forEach(t => taken.add(t.id))
    // 新导入的变体带 blob 才阻止；存量旧坏图不连坐
    const saved = saveUserTemplates([...userTemplates.value, ...baked], { allowEphemeralUrls: containsBlobUrl(userTemplates.value) && !containsBlobUrl(baked) })
    if (!saved.ok) { deps.notify(saved.msg ?? '保存失败', { icon: 'alert-triangle' }); return }
    userTemplates.value.push(...baked)
    userSectionOpen.value = true
    if (saved.msg) { deps.notify(saved.msg, { icon: 'info' }); deps.showDevModal.value = false; return }
    deps.showDevModal.value = false
    deps.notify(`已批量存入 ${baked.length} 个变体${tpls.length > accepted.length ? `（超出上限丢掉了后 ${tpls.length - accepted.length} 个）` : ''}`, { icon: 'check-circle' })
  }

  async function removeUserTemplate(t: Template) {
    if (!(await deps.askConfirm(`删除「${t.name}」？`, '此操作不可恢复（当前打开中的编辑不受影响，会转为草稿继续编辑）。', '删除', true))) return
    const next = userTemplates.value.filter(x => x.id !== t.id)
    // 删除是处理存量数据：库里若有旧 blob 坏图也不能把删除锁死
    const res = saveUserTemplates(next, { allowEphemeralUrls: true })
    if (!res.ok) { deps.notify(res.msg ?? '操作失败', { icon: 'alert-triangle' }); return }
    // 预警（res.msg）也是已保存：先更新 UI 再提示，否则列表与存储不一致、看起来像没删掉
    userTemplates.value = next
    // 删的正是当前打开的模板：清掉选择状态，画面转草稿保留编辑，不留指向已删模板的残留选中
    let detached = false
    if (!deps.draftTemplate.value && deps.currentTemplate.value?.id === t.id) {
      deps.draftTemplate.value = deps.currentTemplate.value
      deps.currentTemplate.value = null
      detached = true
    }
    deps.notify(res.msg || (detached ? '已删除，当前画面已转为草稿继续编辑' : '已删除'), { icon: res.msg ? 'info' : 'trash' })
  }

  async function renameUserTemplate(t: Template) {
    const name = await deps.askPrompt('重命名模板', t.name)
    if (name === null || !name.trim()) return
    const next = userTemplates.value.map(x => x.id === t.id ? { ...x, name: name.trim() } : x)
    const res = saveUserTemplates(next, { allowEphemeralUrls: true })
    if (!res.ok) { deps.notify(res.msg ?? '操作失败', { icon: 'alert-triangle' }); return }
    // 同删除：预警路径也已落盘，先同步列表/当前模板/草稿横幅的名字再提示
    userTemplates.value = next
    const renamed = next.find(x => x.id === t.id)
    if (renamed && deps.currentTemplate.value?.id === t.id) deps.currentTemplate.value = renamed
    if (renamed && deps.draftTemplate.value?.id === t.id) deps.draftTemplate.value = { ...deps.draftTemplate.value, name: renamed.name }
    autosavePrompt.value = autosavePrompt.value.map(d => d.tpl.id === t.id ? { ...d, tpl: { ...d.tpl, name: name.trim() } } : d)
    deps.notify(res.msg || '已重命名', { icon: res.msg ? 'info' : 'pencil' })
  }

  // ===== 「我的模板」备份：清浏览器数据不等于全丢，JSON 出得去也回得来 =====
  const { importUserTplFileInput, exportUserTemplateJson, exportAllUserTemplates, onImportUserTplFile } =
    useUserTplBackup({ userTemplates, userSectionOpen, userTplIds, notify: deps.notify })

  // 烘焙 JSON 导出（开发者面板「导出」触发）：blob 临时图先内联，内联不了就阻止导出坏 JSON
  async function currentBaked(): Promise<Template | null> {
    const t = deps.activeTemplate.value
    if (!t) return null
    const inlined = await inlineBlobUrls({ tpl: t, overrides: deps.overrides.value })
    if (inlined.unresolved.length) { deps.notify('有图片是临时地址且过大/已失效，导出的 JSON 换个页面就会丢图，已阻止；请换一张较小的图重新上传', { icon: 'alert-triangle' }); return null }
    return bakeTemplate(inlined.value.tpl, deps.seed.value, inlined.value.overrides, currentBakeView())
  }
  async function handleBakeDownload() {
    const b = await currentBaked()
    if (b) downloadTextFile(`${b.id}.json`, JSON.stringify(b, null, 2))
  }
  async function handleBakeCopy() {
    const b = await currentBaked()
    if (!b) return
    if (await copyText(JSON.stringify(b, null, 2))) deps.notify('烘焙 JSON 已复制（含你的全部改动）', { icon: 'check-circle' })
    else deps.notify('复制失败', { icon: 'alert-triangle' })
  }

  return {
    userTemplates, userSectionOpen, autosavePrompt, autosavePick, currentView,
    saveAsMyTemplate, handleImportBatch, removeUserTemplate, renameUserTemplate,
    importUserTplFileInput, exportUserTemplateJson, exportAllUserTemplates, onImportUserTplFile,
    handleBakeDownload, handleBakeCopy
  }
}
