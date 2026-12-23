// src/composables/useExport.ts
// 导出编排：单张（PNG/JPEG/HTML）与批量出图共用同一条捕获管线，含导出前体检、
// FS Access 保存句柄（手势窗口内先拿句柄）、超内存倍率钳制与忙碌锁。
// 弹窗/忙碌/进度状态归这里所有；画布状态 ref 与历史暂停由 App 注入，
// 返回名与原 App 内变量一致，模板绑定零改动。
import { ref, nextTick, type Ref } from 'vue'
import type { Template, ResolvedTemplate, UserOverrides } from '@/types/types'
import { exportCover, renderCoverDataUrl, UnsupportedExportFormatError, type ImageExportFormat } from '../utils/exporter'
import { formatExt } from '../utils/exportFormat'
import { loadPrefs, type ExportFormat } from '../utils/prefs'
import { copyImageBlob, isImageClipboardSupported } from '../utils/clipboard'
import { isFsAccessSupported, pickSaveHandle, writeToHandle, pickDirectoryViaFsAccess, writeFileToDir } from '../utils/fsAccess'
import { makeThumb } from '../utils/makeThumb'
import { exportHtml } from '../utils/htmlExporter'
import { clampExportScale } from '../utils/exportBounds'

export interface ExportApi {
  showExportModal: Ref<boolean>
  showBatchModal: Ref<boolean>
  batchBusy: Ref<boolean>
  exportBusy: Ref<boolean>
  batchProgress: Ref<string>
  runBatch: (rows: string[][], scale: number, format?: ImageExportFormat, quality?: number) => Promise<void>
  handleExport: (options: { format: ExportFormat; quality: number; scale: number }) => Promise<void>
  handleCopyImage: (options: { scale: number }) => Promise<void>
}

export function useExport(deps: {
  rendererRef: { value: { canvasRootRef: HTMLElement | null } | null }
  activeTemplate: Ref<Template | null>
  displayTemplate: Ref<ResolvedTemplate | null>
  copySlots: Ref<Array<{ id: string; role: string; content: string; imageSlot: string; edited: boolean }>>
  selectedIds: Ref<string[]>
  animationsStopped: Ref<boolean>
  overrides: Ref<UserOverrides>
  tokenOverrides: Ref<Record<string, any>>
  designSize: Ref<{ w: number; h: number }>
  canvasRatio: Ref<string>
  seed: Ref<string | number>
  suspendHistory: () => void
  resumeHistory: () => void
  notify: import('../utils/iconPaths').NotifyFn
}): ExportApi {
  const showExportModal = ref(false)
  const showBatchModal = ref(false)
  const batchBusy = ref(false)
  const exportBusy = ref(false)
  const batchProgress = ref('')

  // ===== 导出（不受 zoom 影响：捕获的是 canvasRoot，尺寸 = designSize） =====
  // ===== 批量出图：一行一条封面，按文案槽顺序填词，逐张出 PNG（复用单张导出管线） =====
  async function runBatch(rows: string[][], scale: number, format: ImageExportFormat = 'png', quality = 0.92) {
    const node = deps.rendererRef.value?.canvasRootRef as HTMLElement | null
    const template = deps.activeTemplate.value
    if (!node || !template || batchBusy.value) return
    // 入口即上锁：选文件夹期间弹窗关闭/输入/连点都不受控，连点可并发跑两批、
    // 关弹窗后批量仍在后台改编辑状态。finally 统一解锁，任何路径抛错不泄漏。
    batchBusy.value = true
    // 进入前快照：finally 按快照恢复，不用 prefs.animPaused 猜（用户可能中途改过偏好）
    const wasStopped = deps.animationsStopped.value
    const prevTokenOverrides = deps.tokenOverrides.value
    const prevDesignSize = deps.designSize.value
    const prevCanvasRatio = deps.canvasRatio.value
    const prevSeed = deps.seed.value
    const baseOverrides = JSON.parse(JSON.stringify(deps.overrides.value))
    const prevSel = deps.selectedIds.value
    let batchDir: any = null
    let started = false
    let done = 0
    let lastThumb: string | null = null
    const failed: number[] = []
    const overflowRows: number[] = []
    let unreplaced = 0
    let formatUnsupported = false
    try {
      // FS Access：支持且为安全上下文时先让用户选一个目标文件夹，整批直接写进去；
      // 用户取消或不支持（Firefox/Safari/file://）则降级为逐张 <a download>
      if (isFsAccessSupported()) {
        batchDir = await pickDirectoryViaFsAccess()
      }
      const slots = deps.copySlots.value.filter(r => !r.imageSlot)
      if (!slots.length) { deps.notify('当前画面没有可填的文案槽', { icon: 'alert-triangle' }); return }
      started = true
      deps.selectedIds.value = []
      deps.animationsStopped.value = true
      // 批量刷词不进撤销历史：暂停历史推栈挡快照，收尾清掉防抖定时器
      deps.suspendHistory()
      // 坑位未换图与每行文案无关，循环前查一次即可
      unreplaced = preexportScan().unreplaced
      const fname = String(template.name || template.id).replace(/[\\/:*?"<>|]/g, '_').trim() || 'cover'
      // 整批共用同一份水印配置（入口快照，中途改 prefs 不影响这一批）
      const watermark = loadPrefs().watermark
      // 批量落盘回调：有目录句柄就写进该目录；否则返回 false 让 exportCover 降级为 <a download>
      const batchWrite = async (name: string, blob: Blob) => {
        if (!batchDir) return false
        try { await writeFileToDir(batchDir, name, blob); return true } catch { return false }
      }
      for (let i = 0; i < rows.length; i++) {
        batchProgress.value = `第 ${i + 1} / ${rows.length} 张`
        const els = { ...(baseOverrides.elements || {}) }
        rows[i].forEach((cell, k) => {
          // 空段 = 该槽保留模板原文（含用户在文案槽里的手改）：既防 Excel 空列抹掉文案，也防错位
          if (k >= slots.length || !cell) return
          els[slots[k].id] = { ...(els[slots[k].id] || {}), content: cell }
        })
        deps.overrides.value = { ...baseOverrides, elements: els }
        await nextTick()
        if (preexportScan().overflow) overflowRows.push(i + 1)
        const tag = String(rows[i].find(c => c) || '').slice(0, 10).replace(/[\\/:*?"<>|]/g, '_').trim()
        // 导出缓冲 = 宽×高×scale²：大画布 ×3x 会直接把浏览器内存打爆，越界不报错，压到安全倍率并提示
        const es = clampExportScale(deps.designSize.value.w, deps.designSize.value.h, scale)
        if (es.clamped && i === 0) deps.notify(`画布较大，${scale}x 会超内存上限，已按 ${es.scale}x 导出这批`, { icon: 'alert-triangle' })
        try {
          const dataUrl = await exportCover(node, `${fname}-${String(i + 1).padStart(2, '0')}${tag ? '-' + tag : ''}`, {
            format, scale: es.scale, quality,
            width: deps.designSize.value.w, height: deps.designSize.value.h,
            backgroundColor: deps.displayTemplate.value?.canvas.backgroundColor || '#ffffff',
            watermark
          }, batchWrite)
          if (i === rows.length - 1) lastThumb = await makeThumb(dataUrl)
          done++
        } catch (err) {
          failed.push(i + 1)
          // 格式编码不出来是整批性问题：第一行就确认，别把剩下几十行逐行跑完才发现全军覆没
          if (err instanceof UnsupportedExportFormatError) { formatUnsupported = true; break }
        }
      }
    } finally {
      if (started) {
        deps.overrides.value = baseOverrides
        deps.selectedIds.value = prevSel
        deps.tokenOverrides.value = prevTokenOverrides
        deps.designSize.value = prevDesignSize
        deps.canvasRatio.value = prevCanvasRatio
        deps.seed.value = prevSeed
      }
      deps.animationsStopped.value = wasStopped
      deps.resumeHistory()
      batchBusy.value = false
      batchProgress.value = ''
      if (started) {
        const notes: string[] = []
        if (failed.length) notes.push(`第 ${failed.join('、')} 行失败（可单独重跑那几行）`)
        if (overflowRows.length) notes.push(`第 ${overflowRows.join('、')} 行文字超出自己的盒子`)
        if (unreplaced) notes.push(`${unreplaced} 处图片坑位还是占位图`)
        if (formatUnsupported) notes.push(`当前浏览器无法编码 ${format.toUpperCase()}，换 PNG/JPEG 再批量导出`)
        const loc = batchDir ? `，已存到「${batchDir.name}」` : ''
        deps.notify(`已导出 ${done}/${rows.length} 张${loc}${notes.length ? '，' + notes.join('；') : ''}`, { thumb: lastThumb || undefined, icon: 'layers' })
      }
    }
  }

  // 导出前体检（只提醒不拦截，导出结果不变）：占位图坑位 + 文字超出自己的盒子
  function preexportScan() {
    let unreplaced = 0
    let overflow = 0
    for (const el of (deps.displayTemplate.value?.elements || []) as any[]) {
      // 占位 SVG 的指纹 = slotPlaceholder/AI 复刻共用的虚线框；用户换成真图后 src 就不是它了
      if (el.type === 'image' && typeof el.src === 'string' && el.src.includes('stroke-dasharray="12 9"')) unreplaced++
      if (el.type === 'text') {
        const box = document.querySelector<HTMLElement>(`[data-el-id="${CSS.escape(el.id)}"]`)
        const inner = box?.querySelector<HTMLElement>('.element-text')
        if (box && inner && (inner.scrollHeight > box.clientHeight + 2 || inner.scrollWidth > box.clientWidth + 2)) overflow++
      }
    }
    return { unreplaced, overflow }
  }
  function warnExportScan() {
    const s = preexportScan()
    if (s.unreplaced) deps.notify(`体检：${s.unreplaced} 个图片坑位还是灰虚线占位图，成品里会带着「把图放这里」框`, { icon: 'alert-triangle' })
    if (s.overflow) deps.notify(`体检：${s.overflow} 处文字超出了自己的盒子，成品里可能压住别的元素或被裁边`, { icon: 'alert-triangle' })
  }

  async function handleExport(options: { format: ExportFormat; quality: number; scale: number }) {
    if (!deps.rendererRef.value?.canvasRootRef || !deps.activeTemplate.value || exportBusy.value) return
    // 入口即上锁：选保存位置期间连点确认会并发开两个保存框
    exportBusy.value = true
    const template = deps.activeTemplate.value
    const isHtml = options.format === 'html'
    const wasStopped = deps.animationsStopped.value
    // 选框/手柄/锁角标渲染在 canvas-root 内部，截图前必须取消选中，否则会被烧进成品
    const prevSel = deps.selectedIds.value
    deps.selectedIds.value = []
    deps.animationsStopped.value = !isHtml
    await nextTick()
    // 文件名跟着文案走：改过文案时取最靠上的那条改过的文字前 10 字（与批量同口径），没改过仍是模板名
    const editedTop = deps.copySlots.value.find(r => r.edited && !r.imageSlot)
    const titleTag = editedTop ? String(editedTop.content).replace(/\s+/g, ' ').slice(0, 10).replace(/[\\/:*?"<>|]/g, '_').trim() : ''
    const fname = titleTag || String(template.name || template.id).replace(/[\\/:*?"<>|]/g, '_').trim() || 'cover'
    // FS Access：必须先在「用户手势」窗口内把保存框弹出来拿句柄，再去做耗时渲染（生成图片）。
    // 否则渲染耗尽 transient activation，showSaveFilePicker 被浏览器静默拒绝时退化成普通下载（直接进默认目录）。
    // 用户取消则中止导出；不支持 / 出错则 saveHandle 为 null，渲染后 singleWrite 降级为 <a download>。
    let saveHandle: any = null
    let savedName: string | null = null
    if (isFsAccessSupported()) {
      const ext = isHtml ? 'html' : formatExt(options.format as ImageExportFormat)
      try {
        saveHandle = await pickSaveHandle(`${fname}.${ext}`)
      } catch {
        deps.notify('已取消保存')
        deps.selectedIds.value = prevSel
        deps.animationsStopped.value = wasStopped
        // 不关弹窗的话 ExportModal 的 exporting 停在「导出中」，只能关掉重开
        showExportModal.value = false
        exportBusy.value = false
        return
      }
    }
    try {
      // 句柄已在手势窗口内拿到；渲染完把图片写进去。无句柄（不支持 / 取消兜底）则 exportCover/exportHtml 内部降级下载。
      // 仅写入成功才记 savedName，避免写失败回退下载时 toast 误报"已存到"。
      const singleWrite = async (name: string, blob: Blob) => {
        if (!saveHandle) return false
        const ok = await writeToHandle(saveHandle, blob)
        if (ok) savedName = String(saveHandle.name ?? name)
        return ok
      }
      if (isHtml) {
        const stats = await exportHtml(deps.rendererRef.value.canvasRootRef, fname, {
          width: deps.designSize.value.w,
          height: deps.designSize.value.h,
          title: template.name,
          // 外部资源清单走下面的 toast 统一报，不用 htmlExporter 的 alert 兜底
          onExternalResources: () => {},
          watermark: loadPrefs().watermark
        }, singleWrite)
        warnExportScan()
        if (stats && (stats.skippedStylesheets > 0 || stats.failedImages > 0 || stats.externalResources.length > 0)) {
          const bits = []
          if (stats.skippedStylesheets > 0) bits.push(`${stats.skippedStylesheets} 个样式源未能内嵌`)
          if (stats.failedImages > 0) bits.push(`${stats.failedImages} 张本地图未能内联`)
          if (stats.externalResources.length > 0) bits.push(`${stats.externalResources.length} 个外部资源未能内嵌（${stats.externalResources.slice(0, 2).join('、')}…）`)
          deps.notify(`HTML 已导出，但${bits.join('、')}，离线打开可能缺样式/缺图/缺字体`, { icon: 'alert-triangle' })
        } else {
          deps.notify(`已导出 ${fname}.html${savedName ? `（已存到「${savedName}」·你选的位置）` : ''}`, { icon: 'check-circle' })
        }
      } else {
        // 导出缓冲 = 宽×高×scale²：大画布 ×3x 会超浏览器内存上限，越界不报错，压到安全倍率
        const es = clampExportScale(deps.designSize.value.w, deps.designSize.value.h, options.scale)
        if (es.clamped) deps.notify(`画布较大，${options.scale}x 会超内存上限，已按 ${es.scale}x 导出`, { icon: 'alert-triangle' })
        const dataUrl = await exportCover(deps.rendererRef.value.canvasRootRef, fname, {
          format: options.format as ImageExportFormat,
          quality: options.quality,
          scale: es.scale,
          width: deps.designSize.value.w,
          height: deps.designSize.value.h,
          backgroundColor: deps.displayTemplate.value?.canvas.backgroundColor || '#ffffff',
          watermark: loadPrefs().watermark
        }, singleWrite)
        warnExportScan()
        const ext = formatExt(options.format as ImageExportFormat)
        deps.notify(`已导出 ${fname}-${deps.designSize.value.w * es.scale}×${deps.designSize.value.h * es.scale}.${ext}${savedName ? `（已存到「${savedName}」·你选的位置）` : ''}`, { thumb: (await makeThumb(dataUrl)) || undefined, icon: 'check-circle' })
      }
    } catch (err) {
      if (err instanceof UnsupportedExportFormatError) {
        deps.notify(`当前浏览器无法编码 ${err.format.toUpperCase()}（如旧版 Safari），换 PNG 或 JPEG 再导出`, { icon: 'alert-triangle' })
      } else {
        deps.notify('导出失败：可能浏览器拦截了下载或某张图取不到；再点一次「确认导出」试试', { icon: 'x-circle' })
      }
    } finally {
      deps.selectedIds.value = prevSel
      deps.animationsStopped.value = wasStopped
      showExportModal.value = false
      exportBusy.value = false
    }
  }

  // ===== 复制图片到剪贴板（PNG，含水印）：可直接粘进聊天/文档 =====
  // 关键约束：ClipboardItem 必须在用户手势的同步调用栈里构造、值传 Promise<Blob>
  // （Safari 的要求），所以本函数在第一次 await 之前就把 write 发出去，
  // 渲染在 blobPromise 里异步跑。调用方（弹窗按钮）不得先 await 别的东西再调这里。
  async function handleCopyImage(options: { scale: number }) {
    const node = deps.rendererRef.value?.canvasRootRef as HTMLElement | null
    if (!node || !deps.activeTemplate.value || exportBusy.value) return
    if (!isImageClipboardSupported()) {
      deps.notify('当前浏览器不支持复制图片到剪贴板，改用「确认导出」下载吧', { icon: 'alert-triangle' })
      return
    }
    exportBusy.value = true
    const wasStopped = deps.animationsStopped.value
    const prevSel = deps.selectedIds.value
    deps.selectedIds.value = []
    deps.animationsStopped.value = true
    let thumb: string | null = null
    const blobPromise = (async (): Promise<Blob> => {
      await nextTick() // 等选中框从 DOM 上撤掉再捕获，别把编辑装饰烧进图里
      const es = clampExportScale(deps.designSize.value.w, deps.designSize.value.h, options.scale)
      if (es.clamped) deps.notify(`画布较大，${options.scale}x 会超内存上限，已按 ${es.scale}x 复制`, { icon: 'alert-triangle' })
      const dataUrl = await renderCoverDataUrl(node, {
        format: 'png', quality: 1, scale: es.scale,
        width: deps.designSize.value.w, height: deps.designSize.value.h,
        backgroundColor: deps.displayTemplate.value?.canvas.backgroundColor || '#ffffff',
        watermark: loadPrefs().watermark
      })
      thumb = await makeThumb(dataUrl)
      return (await fetch(dataUrl)).blob()
    })()
    try {
      const ok = await copyImageBlob(blobPromise)
      if (ok) {
        warnExportScan()
        deps.notify('图片已复制，去聊天或文档里粘贴吧', { thumb: thumb || undefined, icon: 'check-circle' })
      } else {
        deps.notify('复制图片失败：浏览器拒绝了剪贴板写入，改用「确认导出」下载吧', { icon: 'x-circle' })
      }
    } finally {
      deps.selectedIds.value = prevSel
      deps.animationsStopped.value = wasStopped
      exportBusy.value = false
    }
  }

  return { showExportModal, showBatchModal, batchBusy, exportBusy, batchProgress, runBatch, handleExport, handleCopyImage }
}
