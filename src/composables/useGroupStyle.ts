// src/composables/useGroupStyle.ts
// 编组样式 AI 回路：生成「只改这一组装饰」的提示词、接收 AI 结果就地校验/预览差异/一键应用、
// 校验失败的修复提示词。自 App.vue 纯搬移，行为不变；
// restoreFoldedSrc 与 AI 复刻同款共用同一口径，由 App 注入。
import { ref, type Ref } from 'vue'
import { copyText, flashCopied } from '../utils/clipboard'
import { buildRepairPrompt } from '../utils/importContract'
import { contractHeadLines, packsForIntent, rulePackLines } from '../utils/promptPacks'
import { parseTemplateJson } from '../utils/templateIO'
import type { ResolvedTemplate, UserOverrides } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

export function useGroupStyle(deps: {
  selectedGroup: Ref<string | null>
  displayTemplate: Ref<ResolvedTemplate | null>
  groupIndex: Ref<Map<string, string>>
  overrides: Ref<UserOverrides>
  tokenOverrides: Ref<Record<string, any>>
  restoreFoldedSrc: (data: any) => string[]
  toastMine: NotifyFn
}) {
  const { selectedGroup, displayTemplate, groupIndex, overrides, tokenOverrides, restoreFoldedSrc, toastMine } = deps
// ===== 编组生成 AI 提示词：让外部 AI 只改这一组装饰的样式 =====
const groupIntent = ref('只改这组装饰的视觉样式：配色、大小、疏密、旋转、圆角、透明度都可以调，整组节奏要统一和谐；版式结构与其他元素一律不动')
const groupCopied = ref(false)
async function copyGroupPrompt() {
  const gid = selectedGroup.value
  const t = displayTemplate.value
  if (!gid || !t) return
  const members = (t.elements || []).filter((e: any) => groupIndex.value.get(e.id) === gid)
  if (!members.length) return
  // 长 src 折成占位符（与 AI 复刻同一口径），导入时由 restoreFoldedSrc 回灌
  const tpl = JSON.parse(JSON.stringify(t))
  let folded = 0
  for (const e of tpl.elements ?? []) {
    if (typeof e?.src === 'string' && e.src.length > 300) { e.src = `{{IMG:${e.id}}}`; folded++ }
  }
  const text = [
    '下面是我画布工具的一个 Design JSON 模板。请只修改其中编组 group = ' + JSON.stringify(gid) + ' 的 ' + members.length + ' 个元素的视觉样式。',
    '编组成员 id：' + members.map((e: any) => e.id).join('、'),
    '',
    `修改要求：${groupIntent.value.trim() || '美化这组装饰的样式'}`,
    '',
    ...contractHeadLines('一个 JSON 对象'),
    '',
    '硬性约束（违反任意一条都会导致导入失败）：',
    '1. 只允许改编组内元素的样式字段：fill / background / color / opacity / width / height / rotation / borderRadius / border / animation，以及 tokens 颜色值与 presets 配色（为配合新样式可整体调整）。',
    '2. 元素数量、每个元素的 id 与 type、以及所有 x / y 坐标一律不得改动；编组外的元素原样保留。',
    '3. 每个元素的 group 字段必须原样保留，不得改值、不得删除。',
    folded ? '4. 形如 "{{IMG:元素id}}" 的 src 是占位符，请原样回抄，不要改写、展开或编造 data URI。' : '4. 图片 src 不得改写或截断。',
    '5. 同一组内的新样式要互相协调（色系统一、大小有节奏），并与画面其余部分和谐。',
    '',
    ...rulePackLines(packsForIntent(groupIntent.value)),
    '',
    '模板 JSON：',
    JSON.stringify(tpl, null, 2),
  ].join('\n')
  if (await copyText(text)) flashCopied(groupCopied)
  else toastMine('复制失败：浏览器拒绝了剪贴板，请手动选中内容复制', { icon: 'alert-triangle' })
}

// ===== 编组接收 AI 结果：就地校验 + 预览差异 + 一键应用（不再绕高级功能） =====
const GROUP_STYLE_FIELDS = ['fill', 'background', 'color', 'opacity', 'width', 'height', 'rotation', 'borderRadius', 'border', 'shadow', 'animation'] as const
const groupPasteOpen = ref(false)
const groupPasteText = ref('')
const groupPaste = ref<null | { ok: boolean; errors?: string[]; lines?: string[]; more?: number; tokenLines?: string[]; data?: any }>(null)

function validateGroupPaste() {
  const gid = selectedGroup.value
  const cur = displayTemplate.value
  if (!gid || !cur) return
  const res = parseTemplateJson(groupPasteText.value)
  if (!res.success) { groupPaste.value = { ok: false, errors: res.errors }; return }
  const data: any = res.data
  // {{IMG:id}} 占位符回灌原图（与 AI 复刻同一口径）
  const missingImgs = restoreFoldedSrc(data)
  const curEls = new Map((cur.elements as any[]).map(e => [e.id, e] as const))
  const memberIds = [...curEls.keys()].filter(id => groupIndex.value.get(id) === gid)
  const incoming = new Map<string, any>((data.elements || []).map((e: any) => [e.id, e]))
  const missing = memberIds.filter(id => !incoming.has(id))
  if (missing.length) {
    groupPaste.value = { ok: false, errors: [`AI 结果里缺了编组成员：${missing.slice(0, 8).join('、')}${missing.length > 8 ? ' 等' : ''}。提示词要求整份输出，请把缺失元素补回来（可点下方「复制修复提示词」）。`] }
    return
  }
  // 差异预览：只列编组成员的样式字段变化
  const lines: string[] = []
  let more = 0
  for (const id of memberIds) {
    const a: any = curEls.get(id), b: any = incoming.get(id)
    const diffs: string[] = []
    for (const f of GROUP_STYLE_FIELDS) {
      const ov = JSON.stringify(a?.[f] ?? null), nv = JSON.stringify(b?.[f] ?? null)
      if (ov !== nv) diffs.push(f)
    }
    if (!diffs.length) continue
    const brief = diffs.length <= 4 ? diffs.join('/') : `${diffs.slice(0, 4).join('/')} 等 ${diffs.length} 项`
    const msg = `${id}：${brief}`
    if (lines.length < 12) lines.push(msg)
    else more++
  }
  // tokens 变化（AI 可能整体调了配色来配合）
  const tokenLines: string[] = []
  const curTokens = (cur as any).tokens?.colors || {}
  const newTokens = data.tokens?.colors || {}
  for (const [k, d] of Object.entries(newTokens as any)) {
    const nd = (d as any)?.default
    if (nd && curTokens[k]?.default !== nd) tokenLines.push(`colors.${k}: ${curTokens[k]?.default ?? '—'} 改为 ${nd}`)
  }
  if (missingImgs.length) lines.unshift(`${missingImgs.length} 个 {{IMG:}} 占位符没找到原图：${missingImgs.slice(0, 3).join('、')}，已换成灰框占位`)
  groupPaste.value = { ok: true, lines, more, tokenLines, data }
}

function applyGroupPaste() {
  const gid = selectedGroup.value
  const res = groupPaste.value
  if (!gid || !res?.ok || !res.data) return
  const cur = displayTemplate.value
  if (!cur) return
  const incoming = new Map<string, any>((res.data.elements || []).map((e: any) => [e.id, e]))
  const newOverrides: any = { ...overrides.value }
  const els: Record<string, any> = { ...(newOverrides.elements || {}) }
  let applied = 0
  for (const e of cur.elements as any[]) {
    if (groupIndex.value.get(e.id) !== gid) continue
    const inc = incoming.get(e.id)
    if (!inc) continue
    const p: Record<string, any> = {}
    for (const f of GROUP_STYLE_FIELDS) if (inc[f] !== undefined) p[f] = inc[f]
    if (Object.keys(p).length) { els[e.id] = { ...(els[e.id] || {}), ...p }; applied++ }
  }
  newOverrides.elements = els
  // AI 若整体调了 tokens 配色，一并落进去（走同一套 token 覆写，风格页可见/可还原）
  const newTokens = res.data.tokens?.colors || {}
  const curTokens = (cur as any).tokens?.colors || {}
  const tok: Record<string, any> = { ...tokenOverrides.value }
  let tokN = 0
  for (const [k, d] of Object.entries(newTokens)) {
    const nd = (d as any)?.default
    if (nd && curTokens[k]?.default !== nd) { tok[`colors.${k}`] = nd; tokN++ }
  }
  if (tokN) tokenOverrides.value = tok
  overrides.value = newOverrides
  groupPaste.value = null
  groupPasteText.value = ''
  groupPasteOpen.value = false
  toastMine(`已应用「${gid}」：${applied} 个元素${tokN ? ` + ${tokN} 个颜色 token` : ''}（Ctrl+Z 可整体退回）`, { icon: 'check-circle' })
}

// 校验失败时的修复回路：机器可读失败原因 + 原文，粘回同一个 AI 对话修一次
async function copyGroupRepair() {
  if (!groupPaste.value?.errors?.length) return
  if (await copyText(buildRepairPrompt(groupPaste.value.errors, groupPasteText.value))) toastMine('修复提示词已复制，粘回同一个 AI 对话让它改一次', { icon: 'wrench' })
  else toastMine('复制失败：浏览器拒绝了剪贴板', { icon: 'alert-triangle' })
}
  return {
    groupIntent, groupCopied, copyGroupPrompt,
    groupPasteOpen, groupPasteText, groupPaste,
    validateGroupPaste, applyGroupPaste, copyGroupRepair,
  }
}
