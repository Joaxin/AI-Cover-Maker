// src/composables/useImageAssets.ts
// 图片替换与本地素材库：dev 期落盘图库（分类/上传/外链存入）、上传图 blob URL 回收、
// 图片地址直贴与铺满画布。自 App.vue 纯搬移，行为不变；
// watcher/onMounted/onUnmounted（分类跟随、首载图库、历史变化回收 blob、卸载回收）
// 注册顺序与原 App 一致。说明弹窗开关（素材库/SVG 改大小/怎么选中/快捷键）原与素材状态
// 同段声明，一并在此持有，App 键盘与弹窗模板共用同一份 ref。
import { ref, computed, watch, onMounted, onUnmounted, type Ref } from 'vue'
import { CATEGORY_REGISTRY } from '../core'
import { registerBlobImage, forgetBlobImage, releaseBlobInlineCopy, inlineBlobUrls } from '../utils/userTemplates'
import type { Template, TemplateCategory, UserOverrides } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

export type AssetGroup = { category: string; files: { name: string; url: string; size: number }[] }

export function useImageAssets(deps: {
  categories: { id: TemplateCategory; name: string }[]
  currentTemplate: Ref<Template | null>
  draftTemplate: Ref<Template | null>
  overrides: Ref<UserOverrides>
  tokenOverrides: Ref<Record<string, any>>
  clipboard: Ref<any[]>
  history: Ref<any[]>
  selectedId: Ref<string | null>
  selectedEl: Ref<any>
  designSize: Ref<{ w: number; h: number }>
  imageUrlInput: Ref<string>
  setElProp: (key: string, val: any, coalesce?: boolean) => void
  setElProps: (id: string, patch: Record<string, any>) => void
  toastMine: NotifyFn
}) {
  const {
    categories, currentTemplate, draftTemplate, overrides, tokenOverrides, clipboard, history,
    selectedId, selectedEl, designSize, imageUrlInput, setElProp, setElProps, toastMine,
  } = deps
// ===== 图片替换（换 Asset 不换 Design） =====
const ASSET_API = '/__cover-assets'
const assetsOn = import.meta.env.DEV
const assetGroups = ref<AssetGroup[]>([])
const assetCategory = ref('')
const assetBusy = ref(false)
const assetNote = ref('')
const assetsOpen = ref(false)
const assetHelp = ref(false)
const svgSizeHelp = ref(false)
// 「怎么选中元素」与「快捷键总览」两个说明弹窗
const selectHelp = ref(false)
const hotkeysOpen = ref(false)
const assetCategories = computed(() => {
  const list: { id: string; name: string }[] = categories.map(c => ({ id: c.id, name: c.name }))
  for (const g of assetGroups.value)
    if (g.category && !(g.category in CATEGORY_REGISTRY)) list.push({ id: g.category, name: g.category })
  return list
})
const assetTotal = computed(() => assetGroups.value.reduce((n, g) => n + g.files.length, 0))
const assetCatName = (id: string) => id === '' ? '未分类' : (CATEGORY_REGISTRY[id as TemplateCategory]?.name || id)
// 当前选中模板所属分类的中文名（状态条分类徽标 + 悬浮 tooltip 复用）
const currentCatName = computed(() => assetCatName(currentTemplate.value?.category || ''))

async function loadAssets() {
  if (!assetsOn) return
  try {
    const r = await fetch(ASSET_API)
    const j = await r.json()
    if (j.ok) { assetGroups.value = j.groups; assetNote.value = '' }
    else assetNote.value = `图库读取失败：${j.error || '未知原因'}`
  } catch { assetNote.value = '落盘服务不可用（需 npm run dev 且 vite.config 已加载素材插件）' }
}

async function uploadAsset(file: File, category: string) {
  try {
    const q = new URLSearchParams({ category, name: file.name })
    const r = await fetch(`${ASSET_API}?${q}`, {
      method: 'POST', headers: { 'Content-Type': file.type || 'application/octet-stream' }, body: file
    })
    return await r.json() as { ok: boolean; url?: string; name?: string; error?: string }
  } catch { return { ok: false, error: '请求没发出（dev server 未运行？）' } }
}

function pickAsset(url: string) {
  if (!selectedId.value) return
  setElProp('src', url)
  assetNote.value = `已指向 ${url}`
  pruneOwnedBlobUrls()
}

watch(() => currentTemplate.value?.category, c => { if (c) assetCategory.value = c }, { immediate: true })
onMounted(loadAssets)

// ===== 上传图 blob URL 回收 =====
// 本会话 createObjectURL 出来的 URL 登记在册；替换/删除后若画布 overrides、历史
// （含重做栈）、剪贴板、当前模板都不再引用，才 revoke 并释放内联副本。历史里还
// 留着的绝不 revoke，否则 Ctrl+Z 回到那张图就是裂图。data URL / 落盘 URL / 外链
// 不在册，不受影响。手贴的外部 blob: 单独记一册（#15）：URL 不是我们创建的，
// 绝不 revoke（可能还被别处引用）；但登记时算好的内联副本（可达约 2.4M 字符）
// 归我们管，无人引用后只释放副本，否则每贴一张漏一份、长会话无界增长。
const ownedBlobUrls = new Set<string>()
const pastedBlobUrls = new Set<string>()
let blobPruneTimer: any = null
function collectBlobRefs(value: unknown, out: Set<string>): void {
  if (typeof value === 'string') {
    // blob URL 本身很短；超长字符串是 data URL 内联图，跳过免得全串扫描
    if (value.length <= 1024 && value.includes('blob:'))
      for (const m of value.matchAll(/blob:[^\s"')]+/g)) out.add(m[0])
  } else if (Array.isArray(value)) value.forEach((v) => collectBlobRefs(v, out))
  else if (value && typeof value === 'object')
    Object.values(value as Record<string, unknown>).forEach((v) => collectBlobRefs(v, out))
}
function revokeUnreferencedBlobUrls(): void {
  if (!ownedBlobUrls.size && !pastedBlobUrls.size) return
  const refs = new Set<string>()
  collectBlobRefs(overrides.value, refs)
  collectBlobRefs(history.value, refs)
  collectBlobRefs(clipboard.value, refs)
  collectBlobRefs(tokenOverrides.value, refs)
  collectBlobRefs(currentTemplate.value?.elements, refs)
  collectBlobRefs(draftTemplate.value?.elements, refs)
  for (const url of [...ownedBlobUrls]) {
    if (refs.has(url)) continue
    ownedBlobUrls.delete(url)
    pastedBlobUrls.delete(url) // 自己创建的又被手贴回来：以 owned 口径回收，两册都清
    URL.revokeObjectURL(url)
    forgetBlobImage(url) // 内联副本（可达约 2.4M 字符）一并释放
  }
  for (const url of [...pastedBlobUrls]) {
    if (refs.has(url)) continue
    pastedBlobUrls.delete(url)
    releaseBlobInlineCopy(url) // 只释放内联副本，不 revoke 别人的 URL（#15）
  }
}
function pruneOwnedBlobUrls(): void {
  if ((!ownedBlobUrls.size && !pastedBlobUrls.size) || blobPruneTimer) return
  // 延后 1s 复核引用再 revoke：给在途导出/自动暂存内联留宽限，
  // 期间 Ctrl+Z 把图撤销回来也会被复核保住
  blobPruneTimer = setTimeout(() => { blobPruneTimer = null; revokeUnreferencedBlobUrls() }, 1000)
}
// 历史淘汰/清栈（换模板、导入、退出草稿）后，旧图可能才真正无人引用
watch(() => history.value, () => pruneOwnedBlobUrls())
onUnmounted(() => {
  if (blobPruneTimer) clearTimeout(blobPruneTimer)
  for (const url of ownedBlobUrls) { URL.revokeObjectURL(url); forgetBlobImage(url) }
  ownedBlobUrls.clear()
  for (const url of pastedBlobUrls) releaseBlobInlineCopy(url)
  pastedBlobUrls.clear()
})

// blob: 只作当前会话预览；同时登记文件算好 data URL 副本，草稿/另存/烘焙落盘时自动内联，刷新不丢图。
// 副本过大无法内联时明确提示：这张图只能用在当前会话导出，草稿与另存会被阻止而不是静默存坏图。
function createBlobSrc(f: File, notePrefix?: string): string {
  const url = URL.createObjectURL(f)
  ownedBlobUrls.add(url)
  void registerBlobImage(url, f).then(status => {
    if (status === 'compressed') toastMine('图片较大：草稿/另存时会自动存压缩副本（当前画面仍是原图）', { icon: 'info' })
    else if (status === 'too-large' || status === 'failed') toastMine('这张图过大，无法存进草稿/我的模板（刷新会丢）；当前会话可正常导出，建议换一张较小的图', { icon: 'alert-triangle' })
    if (notePrefix) assetNote.value = status === 'too-large' || status === 'failed'
      ? `${notePrefix} —— 临时图片过大，刷新会丢，草稿/另存会被阻止`
      : `${notePrefix} —— 已改用临时图片，草稿/另存会自动内联保存`
  })
  return url
}
function useUploadedBlob(f: File, notePrefix?: string) {
  setElProp('src', createBlobSrc(f, notePrefix))
  pruneOwnedBlobUrls() // 被替换掉的旧图若历史也不再引用就回收
}

// 图片文件统一入口（上传按钮/画布拖放/粘贴截图共用同一条管线）：
// dev 期优先落盘进图库（按当前分类），失败或打包版走 blob 内联持久化；
// 返回可直接写进元素 src 的地址，写入位置由调用方决定（替换/填坑/新增）。
async function ingestImageFile(f: File): Promise<string> {
  // 剪贴板截图的 File 常无文件名，落盘接口靠 name 定文件名，先补一个
  const file = f.name ? f : new File([f], `paste-${Date.now()}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: f.type })
  if (!assetsOn) return createBlobSrc(file)
  assetBusy.value = true
  const res = await uploadAsset(file, assetCategory.value || 'misc')
  assetBusy.value = false
  if (res.ok && res.url) {
    assetNote.value = `已存入 ${res.url}`
    await loadAssets()
    return res.url
  }
  return createBlobSrc(file, res.error || '落盘失败')
}

async function onImageUpload(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f || !selectedId.value || !f.type.startsWith('image/')) return
  setElProp('src', await ingestImageFile(f))
  pruneOwnedBlobUrls()
}
function applyImageUrl() {
  const url = imageUrlInput.value.trim()
  if (url && selectedId.value) {
    setElProp('src', url); imageUrlInput.value = ''
    // 手贴 blob: 纳入回收册（#15）：无人引用后释放其内联副本（不 revoke，见上）
    if (url.startsWith('blob:')) pastedBlobUrls.add(url)
    pruneOwnedBlobUrls()
    // 手贴 blob: 同样走内联登记；贴的是别的页面/已失效的 blob 时明确提示，不等刷新丢图才发现
    if (url.startsWith('blob:')) {
      void inlineBlobUrls(url).then(r => {
        if (r.unresolved.length) toastMine('这个 blob: 临时地址取不到图片或过大，刷新会丢图，草稿/另存会被阻止；请改用上传图片', { icon: 'alert-triangle' })
      })
    }
  }
}
async function saveUrlToAssets() {
  const url = imageUrlInput.value.trim()
  if (!url || assetBusy.value) return
  if (!/^https?:\/\//i.test(url)) { assetNote.value = '只支持 http/https 图片地址'; return }
  assetBusy.value = true
  try {
    const q = new URLSearchParams({ category: assetCategory.value || 'misc', url })
    const r = await fetch(`${ASSET_API}?${q}`, { method: 'POST' })
    const res = await r.json() as { ok: boolean; url?: string; error?: string }
    if (res.ok && res.url) {
      if (selectedId.value) { setElProp('src', res.url); pruneOwnedBlobUrls() }
      assetNote.value = `已存入 ${res.url}`
      imageUrlInput.value = ''
      await loadAssets()
    } else assetNote.value = `存入失败：${res.error || '未知原因'}`
  } catch { assetNote.value = '存入失败：请求没发出（dev server 未运行？）' }
  finally { assetBusy.value = false }
}
function fitImageToCanvas() {
  if (!selectedEl.value) return
  if (selectedEl.value.locked) { toastMine('铺满画布：该元素已锁定，请先解锁', { icon: 'lock' }); return }
  setElProps(selectedId.value!, { x: 0, y: 0, width: designSize.value.w, height: designSize.value.h })
}
  return {
    assetsOn, assetGroups, assetCategory, assetBusy, assetNote, assetsOpen,
    assetHelp, svgSizeHelp, selectHelp, hotkeysOpen,
    assetCategories, assetTotal, assetCatName, currentCatName,
    loadAssets, pickAsset, onImageUpload, ingestImageFile, applyImageUrl, saveUrlToAssets,
    fitImageToCanvas, pruneOwnedBlobUrls,
  }
}
