// src/utils/fsAccess.ts
// File System Access API 封装（方案 D）：让"导出"能存到用户手选的位置，而不是只能进默认下载文件夹。
// 仅在支持且为安全上下文（https / localhost、Chrome / Edge）时可用；其余浏览器（Firefox / Safari / file://）
// 下这些函数返回 null / false，调用方据此降级为既有的 <a download> 行为——功能零损失。
// 句柄用 lib.dom 自带的 FileSystemFileHandle / FileSystemDirectoryHandle；只有两个 picker 入口
// lib.dom 未声明，在此用最小结构类型补齐（唯一的类型边界，见 fsWindow）。

interface FsAccessWindow {
  showSaveFilePicker?: (opts?: { suggestedName?: string }) => Promise<FileSystemFileHandle>
  showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>
}

/** lib.dom 缺 picker 入口声明，把 window 收窄到上面两个可选方法；其余一律不暴露。 */
function fsWindow(): FsAccessWindow {
  return window as unknown as FsAccessWindow
}

export function isFsAccessSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof fsWindow().showSaveFilePicker === 'function' &&
    typeof fsWindow().showDirectoryPicker === 'function'
  )
}

// 单文件：弹「保存位置」选框，写完后返回落盘文件名；用户取消 / 不支持 / 出错都返回 null（调用方降级下载）
export async function saveFileViaFsAccess(suggestedName: string, blob: Blob): Promise<string | null> {
  try {
    const picker = fsWindow().showSaveFilePicker
    if (!picker) return null
    const handle = await picker({ suggestedName })
    const writable = await handle.createWritable()
    await writable.write(blob)
    await writable.close()
    return String(handle.name ?? suggestedName)
  } catch {
    // AbortError（用户取消）或无权限 / 不支持：返回 null，由调用方回退 <a download>
    return null
  }
}

// 批量：开一次目录选框，返回可复用的目录句柄；取消 / 不支持返回 null（调用方逐张降级下载）
export async function pickDirectoryViaFsAccess(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const picker = fsWindow().showDirectoryPicker
    if (!picker) return null
    return await picker({ mode: 'readwrite' })
  } catch {
    return null
  }
}

// 把 blob 写进已选目录（同名覆盖，与现有 <a download> 行为一致）
export async function writeFileToDir(dirHandle: FileSystemDirectoryHandle, name: string, blob: Blob): Promise<void> {
  const fileHandle = await dirHandle.getFileHandle(name, { create: true })
  const writable = await fileHandle.createWritable()
  await writable.write(blob)
  await writable.close()
}

// 先弹「保存位置」选框，拿文件句柄（必须在用户手势窗口内调用，早于耗时渲染）。
// 用户取消抛 AbortError（交给调用方中止导出）；其他错误（不支持 / 无权限）返回 null（调用方降级下载）。
export async function pickSaveHandle(suggestedName: string): Promise<FileSystemFileHandle | null> {
  const picker = fsWindow().showSaveFilePicker
  if (!picker) return null
  try {
    return await picker({ suggestedName })
  } catch (err: unknown) {
    const name = err && typeof err === 'object' ? (err as { name?: unknown }).name : undefined
    if (name === 'AbortError') throw err
    return null
  }
}

// 把 blob 写进已拿到的句柄（渲染成功后调用）；失败返回 false（调用方降级下载）
export async function writeToHandle(handle: FileSystemFileHandle, blob: Blob): Promise<boolean> {
  try {
    const writable = await handle.createWritable()
    await writable.write(blob)
    await writable.close()
    return true
  } catch {
    return false
  }
}
