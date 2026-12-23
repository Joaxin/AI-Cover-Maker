// src/composables/useDeveloperPrompt.ts
// DeveloperModal「反推提示词」规范的加载/展示/复制（自 DeveloperModal.vue 纯搬移，行为不变），
// 供「反推提示词」与「场景生成」两 tab 共用同一份真值。实例由 DeveloperModal 父级持有，切 tab 不重读。
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import { flashToast } from '../utils/flashToast'
import { copyText, flashCopied } from '../utils/clipboard'

export interface DeveloperPromptApi {
  isDev: boolean
  promptText: Ref<string | null>
  promptLoading: Ref<boolean>
  promptError: Ref<string>
  promptCopied: Ref<boolean>
  promptReady: ComputedRef<boolean>
  displayPrompt: ComputedRef<string>
  promptChars: ComputedRef<number>
  promptPreview: ComputedRef<string>
  loadPrompt: () => Promise<void>
  copyPrompt: () => Promise<void>
}

export function useDeveloperPrompt(): DeveloperPromptApi {
  // ===== 反推提示词：整份 image-to-JSON 规范（?raw 动态导入成独立 chunk，不常驻主包） =====
  // 环境探测：DEV = 本地 vite dev server（有仓库、可改 src/）；否则为已构建产物（线上/本地 preview，无 src/）。
  const isDev = import.meta.env.DEV
  const promptText = ref<string | null>(null)
  const promptLoading = ref(false)
  const promptError = ref('')
  const promptCopied = ref(false)
  const promptReady = computed(() => !!promptText.value)

  // 规范里有一句 dev-only 的落盘指引（「落到磁盘上时把文件放进 src/core/templates/...」）。
  // 已构建产物里没有 src/ 目录，普通用户粘这句给 AI 毫无意义，故生产环境下就地替换为导入/我的模板指引。
  const DEV_DISK_LINE = '落到磁盘上时把文件放进 `src/core/templates/<category>/<命名>.ts`，导出一个 `Template[]` 数组即可被 glob 自动收集。'
  const PROD_DISK_LINE = '普通用户（线上 / 已构建版）直接把 JSON 粘到「导入」页校验，或存为「我的模板」即可长期使用。'
  const displayPrompt = computed(() => {
    const t = promptText.value || ''
    if (isDev || !t.includes(DEV_DISK_LINE)) return t
    return t.replace(DEV_DISK_LINE, PROD_DISK_LINE)
  })
  const promptChars = computed(() => displayPrompt.value.length)
  const promptPreview = computed(() => {
    const t = displayPrompt.value
    return t.length > 1500 ? t.slice(0, 1500) + '\n\n…（此处省略，「复制全文」得到完整规范）' : t
  })

  async function loadPrompt() {
    if (promptText.value !== null || promptLoading.value) return
    promptLoading.value = true
    promptError.value = ''
    try {
      // 用 import.meta.glob 在 dev server 启动时即登记该模块，避免「规范文件晚于 dev server 启动、
      // 首请求命中失效缓存」导致的 Failed to fetch dynamically imported module。
      const mods = import.meta.glob('../../image-to-json/skills/image-to-JSON-skills.md', {
        query: '?raw',
        import: 'default',
        eager: false,
      })
      const loader = Object.values(mods)[0]
      if (!loader) throw new Error('未找到 image-to-JSON 规范文件（image-to-json/skills/image-to-JSON-skills.md）')
      promptText.value = await loader()
    } catch (err: any) {
      promptError.value = err?.message || String(err)
    } finally {
      promptLoading.value = false
    }
  }

  async function copyPrompt() {
    if (!displayPrompt.value) return
    if (await copyText(displayPrompt.value)) flashCopied(promptCopied)
    else flashToast('复制失败：请手动选中内容再复制', 2600, 'alert-triangle')
  }

  return { isDev, promptText, promptLoading, promptError, promptCopied, promptReady, displayPrompt, promptChars, promptPreview, loadPrompt, copyPrompt }
}
