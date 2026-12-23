// src/composables/useEditorToasts.ts
// 反馈 toast 队列与相对时间格式：自 App.vue 纯搬移，行为不变。
// toastMine 同时是 prefs 写盘失败的统一出声口（App 里 setPrefsFailHook(toastMine)）。
import { ref } from 'vue'
import { parseToastPrefix, type IconName, type ToastOptions } from '../utils/iconPaths'

export function useEditorToasts() {
// 反馈 toast 队列：后来者不再顶掉前一条（最多同屏 3 条），每条可点关闭图标提前关掉
const mineToasts = ref<{ id: number; msg: string; thumb?: string; icon?: IconName; filled?: boolean }[]>([])
let mineToastSeq = 0
// icon 显式传 SVG 图标名、文案纯文本；历史带 emoji 前缀的字符串由 parseToastPrefix 兼容映射并剥掉
function toastMine(msg: string, opts?: ToastOptions) {
  const parsed = opts?.icon ? { msg, icon: opts.icon, filled: opts.filled } : parseToastPrefix(msg)
  const item = { id: ++mineToastSeq, msg: parsed.msg, thumb: opts?.thumb, icon: parsed.icon, filled: parsed.filled }
  mineToasts.value = [...mineToasts.value.slice(-2), item]
  setTimeout(() => { mineToasts.value = mineToasts.value.filter(t => t.id !== item.id) }, 4200)
}
function dismissMineToast(id: number) { mineToasts.value = mineToasts.value.filter(t => t.id !== id) }
function fmtAgo(at: number) {
  const m = Math.max(0, Math.round((Date.now() - at) / 60000))
  if (m < 1) return '刚刚'
  if (m < 60) return `${m} 分钟前`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} 小时前`
  return `${Math.round(h / 24)} 天前`
}
  return { mineToasts, toastMine, dismissMineToast, fmtAgo }
}
