// src/utils/templateExport.ts
// 模板导出序列化 + 文本文件下载（原 templateIO.ts 拆出，纯搬移）。
import type { Template } from '@/types/types'

const SAFE_KEY = /^[A-Za-z_$][A-Za-z0-9_$]*$/

function emitKey(k: string): string {
  return SAFE_KEY.test(k) ? k : JSON.stringify(k)
}

/** 递归输出 TS 对象字面量。字符串一律用 JSON.stringify，保证引号/反斜杠/换行都能原样还原。 */
function emitTs(v: unknown, ind: string): string {
  if (v === null || typeof v === 'number' || typeof v === 'boolean') return JSON.stringify(v)
  if (typeof v === 'string') return JSON.stringify(v)
  if (Array.isArray(v)) {
    if (!v.length) return '[]'
    return '[\n' + v.map(x => `${ind}  ${emitTs(x, ind + '  ')}`).join(',\n') + `\n${ind}]`
  }
  if (typeof v === 'object') {
    const entries = Object.entries(v).filter(([, val]) => val !== undefined)
    if (!entries.length) return '{}'
    return '{\n' + entries.map(([k, val]) => `${ind}  ${emitKey(k)}: ${emitTs(val, ind + '  ')}`).join(',\n') + `\n${ind}}`
  }
  return 'undefined'
}

export function serializeTemplateToTs(tpl: Template): string {
  const varName = `${tpl.category}Templates`
  const header = `// Auto-generated template: ${tpl.name} (${tpl.id})\nimport type { Template } from '@/types/types'\n\n`
  return `${header}export const ${varName}: Template[] = [\n${emitTs(tpl, '  ')}\n]\n\nexport default ${varName}\n`
}

export function downloadTextFile(
  filename: string,
  content: string,
  save?: (name: string, blob: Blob) => Promise<boolean>
) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const fallback = () => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
  // 不传 save（或不支持 FS Access）直接走 <a download>；传了就先试 FS Access，失败再降级
  if (!save) { fallback(); return }
  ;(async () => {
    try { if (await save(filename, blob)) return } catch { /* 降级为下载 */ }
    fallback()
  })()
}
