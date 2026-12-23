// src/utils/batchDraft.ts
// 批量出图文案草稿的持久层（#1）：整串写 localStorage 必须有字节上限。
// 无上限时粘贴一张大表就能把约 5MB 的存储池挤爆，连带草稿箱/我的模板一起写不进去，
// 且旧实现 catch 后静默吞掉，用户毫无察觉。现口径：
// - 持久化副本上限 200KB（UTF-8 字节）；超限只截断落盘副本（优先按整行截，
//   不把最后一行截成半截文案），内存里的原文不动，当前会话仍可全量导出；
// - 截断/写失败都以状态返回，调用方必须给用户可见提示，不静默。
export const BATCH_DRAFT_KEY = 'cover-maker.batchDraft'
/** 批量草稿落盘上限（UTF-8 字节）。200KB 约可存数千行封面文案，远超正常批量规模 */
export const BATCH_DRAFT_MAX_BYTES = 200 * 1024

const encoder = new TextEncoder()

/** 把文本截到字节上限内：优先退到最后一个换行处（整行保留）；整段无换行才硬截，
 *  硬截不劈开代理对。返回截断结果与是否发生了截断。 */
export function truncateBatchDraft(text: string, maxBytes = BATCH_DRAFT_MAX_BYTES): { text: string; truncated: boolean } {
  // 快路径：UTF-8 字节数恒在 [码元数, 3 倍码元数] 内（BMP 3 字节/码元，代理对
  // 4 字节/2 码元），上界已在限内就不必真的编码——watch 每敲一字都会走到这里
  if (text.length * 3 <= maxBytes) return { text, truncated: false }
  const encoded = encoder.encode(text)
  if (encoded.length <= maxBytes) return { text, truncated: false }
  // 在字节流上截：回退到 UTF-8 字符边界（下一字节不是续字节 0x80-0xBF），
  // 解码出的前缀完整无替换符，也天然不劈代理对。单次编码，粘贴大表不卡输入。
  let end = maxBytes
  while (end > 0 && (encoded[end] & 0xc0) === 0x80) end--
  let cut = new TextDecoder().decode(encoded.subarray(0, end))
  const nl = cut.lastIndexOf('\n')
  if (nl > 0) cut = cut.slice(0, nl)
  return { text: cut, truncated: true }
}

export type BatchDraftSaveResult =
  | { ok: true; truncated: boolean }
  | { ok: false; truncated: boolean }

/** 落盘批量草稿：超限截断后写；写失败（存储池已被别的数据占满等）如实回报，不吞。 */
export function saveBatchDraft(text: string): BatchDraftSaveResult {
  const { text: toStore, truncated } = truncateBatchDraft(text)
  try {
    localStorage.setItem(BATCH_DRAFT_KEY, toStore)
    return { ok: true, truncated }
  } catch {
    return { ok: false, truncated }
  }
}

/** 读批量草稿原文（旧版本可能存了超限大串：原样读回给内存使用，落盘时再截断，
 *  不在读取时悄悄丢用户文案）。存储不可用返回空串。 */
export function loadBatchDraft(): string {
  try { return localStorage.getItem(BATCH_DRAFT_KEY) || '' } catch { return '' }
}
