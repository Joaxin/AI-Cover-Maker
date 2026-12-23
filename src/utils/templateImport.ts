// src/utils/templateImport.ts
// 导入解析 + 迁移（原 templateIO.ts 拆出，纯搬移）：剥契约头/围栏、JSON 解析、校验后补缺迁移。
import type { Template } from '@/types/types'
import { CURRENT_SCHEMA_VERSION } from '@/types/types'
import { stripContractHeader } from './importContract'
import { validateTemplateShape, isPlainObject } from './templateValidate'

/**
 * 导入迁移（校验通过后执行，只补缺、不改义）：
 * - 无 schemaVersion 的旧输入补当前版本戳；
 * - canvas 的 virtual/default 尺寸互补缺失的那对，使结果满足 Template 类型；
 * - 缺 thumbnail 补空串（列表层按无图处理，保存时会烘焙真实缩略图）。
 */
function applyImportMigrations(obj: Record<string, unknown>): Template {
  if (obj.schemaVersion === undefined) obj.schemaVersion = CURRENT_SCHEMA_VERSION
  // 调用前已通过 validateTemplateShape：canvas 必为对象且尺寸至少一对齐全，此处只补缺
  const c = obj.canvas as Record<string, unknown>
  if (c.virtualWidth === undefined) c.virtualWidth = c.defaultWidth
  if (c.defaultWidth === undefined) c.defaultWidth = c.virtualWidth
  if (c.virtualHeight === undefined) c.virtualHeight = c.defaultHeight
  if (c.defaultHeight === undefined) c.defaultHeight = c.virtualHeight
  if (obj.thumbnail === undefined) obj.thumbnail = ''
  // 校验已逐字段证明其满足 Template 契约，这是导入边界上唯一的类型断言
  return obj as unknown as Template
}

function normalizeImportBody(text: string): { json?: string; error?: string } {
  const { body, error } = stripContractHeader(text)
  if (error) return { error }
  // AI 常见不合规：包一层 ```json 围栏，属于确定性噪音，本地剥掉再解析
  const trimmed = body.trim()
  return { json: trimmed.startsWith('```') ? trimmed.replace(/^```[a-zA-Z]*\s*\n?/, '').replace(/\n?```\s*$/, '') : trimmed }
}

export function parseTemplateJson(text: string): { success: true; data: Template } | { success: false; errors: string[] } {
  const { json, error } = normalizeImportBody(text)
  if (error) return { success: false, errors: [error] }
  let obj: unknown
  try {
    obj = JSON.parse(json!)
  } catch (e: unknown) {
    return { success: false, errors: [e instanceof Error && e.message ? e.message : 'JSON 解析失败'] }
  }
  const errors = validateTemplateShape(obj)
  if (errors.length || !isPlainObject(obj)) return { success: false, errors: errors.length ? errors : ['根节点必须是模板对象'] }
  return { success: true, data: applyImportMigrations(obj) }
}

/** 批量导入：接受单个模板对象或模板数组（批量变体的产出形态），逐份校验、错误带序号定位。 */
export function parseTemplateBatch(text: string): { success: true; data: Template[] } | { success: false; errors: string[] } {
  const { json, error } = normalizeImportBody(text)
  if (error) return { success: false, errors: [error] }
  let obj: unknown
  try {
    obj = JSON.parse(json!)
  } catch (e: unknown) {
    return { success: false, errors: [e instanceof Error && e.message ? e.message : 'JSON 解析失败'] }
  }
  const list = Array.isArray(obj) ? obj : [obj]
  if (!list.length) return { success: false, errors: ['数组为空：至少需要一个模板'] }
  const all: Template[] = []
  const errors: string[] = []
  list.forEach((item, i) => {
    const errs = validateTemplateShape(item).map(e => list.length > 1 ? `第 ${i + 1} 份：${e}` : e)
    if (errs.length) errors.push(...errs)
    else if (isPlainObject(item)) all.push(applyImportMigrations(item))
  })
  const seen = new Set<string>()
  for (const t of all) {
    if (seen.has(t.id)) errors.push(`模板 id「${t.id}」在批次内重复，请让每份 id 唯一`)
    seen.add(t.id)
  }
  if (errors.length) return { success: false, errors }
  return { success: true, data: all }
}
