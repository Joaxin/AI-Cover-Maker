// src/composables/usePalette.ts
// Tokens 与配色：颜色 token 覆写（高频取色 rAF 合并入口在 App）、预设配色与差异提示、
// 用户配色变体（存本机 prefs）、屏幕取色。自 App.vue 纯搬移，行为不变。
import { ref, computed, type Ref } from 'vue'
import { savePrefs, recordRecentColor } from '../utils/prefs'
import { copyText, flashCopied } from '../utils/clipboard'
import type { Prefs } from '../utils/prefs'
import type { Template, UserOverrides, PalettePreset } from '@/types/types'
import type { NotifyFn } from '../utils/iconPaths'

export function usePalette(deps: {
  prefs: Prefs
  overrides: Ref<UserOverrides>
  tokenOverrides: Ref<Record<string, any>>
  activeTemplate: Ref<Template | null>
  schedulePropUpdate: (key: string, apply: () => void) => void
  pendingPropUpdates: Map<string, () => void>
  toastMine: NotifyFn
  askConfirm: (title: string, detail?: string, okText?: string, danger?: boolean) => Promise<boolean>
}) {
  const { prefs, overrides, tokenOverrides, activeTemplate, schedulePropUpdate, pendingPropUpdates, toastMine, askConfirm } = deps
// ===== Tokens =====
function setToken(path: string, val: any) {
  // token 取色同样高频；字体下拉/色板单点延迟一帧无感，change/pointerup 即 flush
  schedulePropUpdate(`token:${path}`, () => { tokenOverrides.value[path] = val; commitTokenOverrides() })
}
// 单条还原：删掉这个 token 的覆盖即回落模板默认（与文案页签逐条还原同一交互口径）
function revertToken(path: string) {
  pendingPropUpdates.delete(`token:${path}`) // 待落地的旧色不能在撤销后复活
  const t = { ...tokenOverrides.value }
  delete t[path]
  tokenOverrides.value = t
  commitTokenOverrides()
}
function isTokenEdited(path: string) { return tokenOverrides.value[path] !== undefined }
function commitTokenOverrides() { overrides.value = { ...overrides.value, tokens: { ...tokenOverrides.value } } }
function applyPreset(p: PalettePreset) {
  for (const [k, v] of Object.entries(p.colors)) tokenOverrides.value[`colors.${k}`] = v
  commitTokenOverrides()
}
function isActivePreset(p: PalettePreset) {
  const d = presetDiff(p)
  return d.diff === 0 && d.outsideTouched === 0
}
function getTokenVal(path: string) {
  if (tokenOverrides.value[path] !== undefined) return tokenOverrides.value[path]
  const parts = path.split('.')
  if (parts.length === 2 && activeTemplate.value?.tokens) {
    const group = (activeTemplate.value.tokens as any)[parts[0]]
    if (group && group[parts[1]]) return group[parts[1]].default
  }
  return undefined
}
// ===== 配色编辑：自定义取色 + 用户变体（存本机 prefs 键，不进 overrides 也不进模板 schema） =====
const colorTokenKeys = computed(() => Object.keys(activeTemplate.value?.tokens?.colors || {}))
function isCustomColor(kKey: string, def: { options?: string[] }) {
  const v = getTokenVal(`colors.${kKey}`)
  return v !== undefined && !(def.options || []).includes(v)
}
function tokenDefault(kKey: string) {
  return activeTemplate.value?.tokens?.colors?.[kKey]?.default
}
function tokenLabel(kKey: string) {
  return activeTemplate.value?.tokens?.colors?.[kKey]?.label || kKey
}
/** 预设与当前配色的吻合度：用于把"全等才算选中"降级成差异提示 */
function presetDiff(p: PalettePreset) {
  const entries = Object.entries(p.colors)
  const diff = entries.filter(([k, v]) => getTokenVal(`colors.${k}`) !== v).length
  const covered = new Set(entries.map(([k]) => k))
  // 预设只列部分 token 时（模板库实测 328/720 条如此），未列出的那些若被改过，就不能算"完全吻合"
  const outside = colorTokenKeys.value.filter(k => !covered.has(k))
  const outsideTouched = outside.filter(k => getTokenVal(`colors.${k}`) !== tokenDefault(k)).length
  return { diff, total: entries.length, outside: outside.length, outsideTouched }
}
function paletteTitle(p: PalettePreset) {
  const d = presetDiff(p)
  const parts = Object.entries(p.colors).map(([k, v]) => `${tokenLabel(k)} ${v}`)
  let t = `${p.name}：${parts.join(' · ')}（共 ${d.total} 色 · 当前差 ${d.diff} 处`
  t += d.outside ? ` · 本方案未覆盖 ${d.outside} 色）` : '）'
  return t
}
const authorPresetCount = computed(() => activeTemplate.value?.presets?.length || 0)
const allPalettes = computed<PalettePreset[]>(() => [...(activeTemplate.value?.presets || []), ...currentUserPalettes.value])
// 没有任何预设完全吻合时，指出最接近的那套，避免"我选的预设去哪了"
const nearestPalette = computed(() => {
  const list = allPalettes.value
  if (!list.length) return null
  let best = list[0]; let bestDiff = Infinity
  for (const p of list) {
    const d = presetDiff(p).diff
    if (d < bestDiff) { bestDiff = d; best = p }
  }
  const d = presetDiff(best)
  return { name: best.name, diff: bestDiff, total: d.total, outside: d.outside, outsideTouched: d.outsideTouched }
})
// 只在"用户确实动过配色"且"没有任何一套完全吻合"时才提示，避免模板初始态误报
const colorsTouched = computed(() => Object.keys(tokenOverrides.value).some(k => k.startsWith('colors.')))
const paletteMatched = computed(() => allPalettes.value.some(p => { const d = presetDiff(p); return d.diff === 0 && d.outsideTouched === 0 }))
const showPaletteDiff = computed(() => colorsTouched.value && !!nearestPalette.value && !paletteMatched.value)

const userPalettes = ref<Record<string, PalettePreset[]>>({ ...prefs.palettes })
const currentUserPalettes = computed<PalettePreset[]>(() => userPalettes.value[activeTemplate.value?.id || ''] || [])
// 变体落本机 prefs 键：失败只可能是存储被禁用/超配额，出声而不是静默丢
function commitPalettes() {
  prefs.palettes = userPalettes.value
  if (!savePrefs({ palettes: userPalettes.value })) toastMine('变体未能存到本机（浏览器存储不可用或已满），本次关闭页面后会丢', { icon: 'alert-triangle' })
}

// 刚存下的那一套：带 templateId，切模板即自行消失（无需额外清零）
const savedPalette = ref<{ templateId: string; name: string; colors: Record<string, string> } | null>(null)
const savedPaletteView = computed(() => {
  const s = savedPalette.value
  if (!s || s.templateId !== activeTemplate.value?.id) return null
  return {
    name: s.name,
    rows: Object.entries(s.colors).map(([k, v]) => ({ label: tokenLabel(k), hex: v }))
  }
})
function paletteTsLine(name: string, colors: Record<string, string>) {
  const inner = Object.entries(colors).map(([k, v]) => `${k}: '${v}'`).join(', ')
  return `{ name: '${name}', colors: { ${inner} } }`
}
const paletteCopied = ref(false)
async function copySavedPalette() {
  const s = savedPalette.value
  if (!s || s.templateId !== activeTemplate.value?.id) return
  if (await copyText(paletteTsLine(s.name, s.colors))) flashCopied(paletteCopied)
  else toastMine('复制失败：请手动选中上面的内容再复制', { icon: 'alert-triangle' })
}

const USER_PALETTE_LIMIT = 20
function savePaletteAs() {
  const id = activeTemplate.value?.id
  if (!id || !colorTokenKeys.value.length) return
  const existing = userPalettes.value[id] || []
  if (existing.length >= USER_PALETTE_LIMIT) { toastMine(`每个模板最多存 ${USER_PALETTE_LIMIT} 套变体，先删几套再存`, { icon: 'alert-triangle' }); return }
  const colors: Record<string, string> = {}
  for (const k of colorTokenKeys.value) {
    const v = getTokenVal(`colors.${k}`)
    if (typeof v === 'string') colors[k] = v
  }
  const name = `我的 ${existing.length + 1}`
  userPalettes.value = { ...userPalettes.value, [id]: [...existing, { name, colors }] }
  commitPalettes()
  savedPalette.value = { templateId: id, name, colors: { ...colors } }
}
async function deletePalette(i: number) {
  const id = activeTemplate.value?.id
  if (!id || !userPalettes.value[id]) return
  const name = userPalettes.value[id][i]?.name
  if (!(await askConfirm(`删除配色变体「${name}」？`, '删除后不可恢复；想重存当前配色，点「+ 存为变体」即可', '删除', true))) return
  userPalettes.value = { ...userPalettes.value, [id]: userPalettes.value[id].filter((_, idx) => idx !== i) }
  commitPalettes()
  toastMine(`变体「${name}」已删除`, { icon: 'trash' })
}

const eyeDropperOk = typeof (window as any).EyeDropper === 'function'
async function pickFromScreen(path: string) {
  const ED = (window as any).EyeDropper
  if (!ED) return
  try {
    const r = await new ED().open()
    if (r?.sRGBHex) { setToken(path, r.sRGBHex); recordRecentColor(r.sRGBHex) }
  } catch { /* 用户按 Esc 取消 */ }
}
  return {
    setToken, revertToken, isTokenEdited, applyPreset, isActivePreset, getTokenVal,
    colorTokenKeys, isCustomColor, tokenLabel, paletteTitle,
    authorPresetCount, allPalettes, nearestPalette, showPaletteDiff,
    currentUserPalettes, savedPaletteView, paletteCopied, copySavedPalette,
    savePaletteAs, deletePalette, eyeDropperOk, pickFromScreen,
  }
}
