// src/core/engine/resolver.ts
import { createPRNG, hashStringToSeed } from './prng'
import type { Template, RandomDescriptor, ResolvedTemplate, ResolvedElement, TokenRef, UserOverrides, ElementOverride } from '@/types/types'

function isRandomRef(obj: unknown): obj is { $random: RandomDescriptor } {
  return typeof obj === 'object' && obj !== null && '$random' in obj
}
function isTokenRef(obj: unknown): obj is TokenRef {
  return typeof obj === 'object' && obj !== null && '$t' in obj
    && typeof (obj as Record<string, unknown>).$t === 'string'
}
/** tokens 表的运行时形态：组名到键再到生效字符串值（default 或 overrides.tokens 覆盖后） */
type TokenTable = { colors: Record<string, string>; fonts: Record<string, string> }
function getNestedValue(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>(
    (acc, key) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined),
    obj,
  )
}

/** 递归深度上限：正常模板嵌套远浅于此；超限（病态嵌套 choice 等）warn 后回退 undefined，不爆栈。 */
const MAX_RESOLVE_DEPTH = 32

/**
 * jsonClone 语义开关：旧实现先对整模板 JSON 深克隆再解析，克隆会丢弃 undefined/函数/符号
 * 键值、把 NaN/Infinity 与数组中的 undefined 转 null、-0 转 0、调用 toJSON。模板是 TS
 * 对象而非纯 JSON（helper 会产出 iterationCount: undefined 之类），故基础解析（canvas +
 * 模板元素）须逐项复刻该语义才与旧结果深比较一致；added 旧实现不克隆，保持原样解析。
 */
function resolveTokensAndRefs(val: unknown, tokens: TokenTable, prng: () => number, depth = 0, jsonClone = false): unknown {
  if (val === null || val === undefined) return val
  if (jsonClone && typeof val === 'number') return Number.isFinite(val) ? (Object.is(val, -0) ? 0 : val) : null
  if (jsonClone && typeof val === 'object' && typeof (val as { toJSON?: unknown }).toJSON === 'function') {
    return resolveTokensAndRefs((val as { toJSON: () => unknown }).toJSON(), tokens, prng, depth + 1, jsonClone)
  }
  if (depth > MAX_RESOLVE_DEPTH) {
    console.warn('[resolver] 引用嵌套过深，已截断为 undefined')
    return undefined
  }
  if (isTokenRef(val)) {
    const resolved = getNestedValue(tokens, val.$t)
    if (resolved === undefined) {
      console.warn(`[resolver] Token 路径 "${val.$t}" 缺失，回退 undefined`)
      return undefined
    }
    return resolved
  }
  if (isRandomRef(val)) {
    // 描述符按未知数据处理：类型上是 RandomDescriptor，但导入/持久化数据可能畸形，逐字段收窄
    const desc: unknown = val.$random
    // 非法描述符一律 warn + undefined（字段缺失，渲染层有兜底），绝不抛错、也不把描述符对象本身当值传下去算出 NaN
    if (!desc || typeof desc !== 'object') {
      console.warn('[resolver] $random 描述符不是对象，回退 undefined')
      return undefined
    }
    const d = desc as Record<string, unknown>
    switch (d.type) {
      case 'range': {
        const { min, max } = d
        if (typeof min !== 'number' || typeof max !== 'number' || !Number.isFinite(min) || !Number.isFinite(max) || min > max) {
          console.warn(`[resolver] $random range 的 min/max 非法（${min}~${max}），回退 undefined`)
          return undefined
        }
        const step = typeof d.step === 'number' && Number.isFinite(d.step) && d.step > 0 ? d.step : 1
        const raw = min + prng() * (max - min)
        const stepsCount = Math.round((raw - min) / step)
        return Number(Math.min(max, Math.max(min, min + stepsCount * step)).toFixed(4))
      }
      case 'choice': {
        const options: unknown[] = Array.isArray(d.options) ? d.options : []
        if (!options.length) {
          console.warn('[resolver] $random choice 的 options 为空，回退 undefined')
          return undefined
        }
        const idx = Math.floor(prng() * options.length)
        const picked = options[idx]
        if (jsonClone && (picked === undefined || typeof picked === 'function' || typeof picked === 'symbol')) return null
        return resolveTokensAndRefs(picked, tokens, prng, depth + 1, jsonClone)
      }
      case 'color': {
        const palette: unknown[] = Array.isArray(d.palette) ? d.palette : []
        if (!palette.length) {
          console.warn('[resolver] $random color 的 palette 为空，回退 undefined')
          return undefined
        }
        const idx = Math.floor(prng() * palette.length)
        const picked = palette[idx]
        if (jsonClone && (picked === undefined || typeof picked === 'function' || typeof picked === 'symbol')) return null
        return jsonClone && typeof picked === 'number' && !Number.isFinite(picked) ? null : picked
      }
      default:
        console.warn(`[resolver] $random.type「${d.type}」未知，回退 undefined`)
        return undefined
    }
  }
  if (Array.isArray(val)) {
    return val.map((item) => {
      if (jsonClone && (item === undefined || typeof item === 'function' || typeof item === 'symbol')) return null
      return resolveTokensAndRefs(item, tokens, prng, depth + 1, jsonClone)
    })
  }
  if (typeof val === 'object') {
    const res: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (jsonClone && (v === undefined || typeof v === 'function' || typeof v === 'symbol')) continue
      res[k] = resolveTokensAndRefs(v, tokens, prng, depth + 1, jsonClone)
    }
    return res
  }
  return val
}

/** 把元素级覆盖写进已浅拷贝的元素（调用方保证 res 是本次调用独占的副本，绝不写缓存/模板源） */
function applyOverridesInPlace(res: ResolvedElement, overrides: ElementOverride): void {
  for (const [k, v] of Object.entries(overrides)) {
    if (k === 'position' && typeof v === 'object' && v !== null) {
      const pos = v as Record<string, unknown>
      if (typeof pos.x === 'number' && Number.isFinite(pos.x)) res.x = pos.x
      if (typeof pos.y === 'number' && Number.isFinite(pos.y)) res.y = pos.y
    } else if (k === 'size' && typeof v === 'object' && v !== null) {
      const scale = (v as Record<string, unknown>).scale
      // 非法 scale（NaN/负数/0）直接忽略该覆盖，不把尺寸算成 NaN 或负数
      if (typeof scale === 'number' && Number.isFinite(scale) && scale > 0) {
        res.width = (res.width || 0) * scale
        res.height = (res.height || 0) * scale
      }
    } else if (k === 'color') {
      // ElementOverride.color 契约上是字符串；畸形持久化数据也原样落位，与旧行为一致
      if (res.type === 'shape') res.fill = v as string
      else if (res.type === 'text') res.color = v as string
    } else {
      res[k] = v
    }
  }
}

/** rotation 域唯一收口：模板存量 270/180 等一律归一到滑杆域 [-180,180)，CSS 旋转等价，渲染/导出/滑杆同口径 */
function normalizeRotation(el: ResolvedElement): void {
  if (typeof el.rotation === 'number' && Number.isFinite(el.rotation)) {
    el.rotation = ((el.rotation + 180) % 360 + 360) % 360 - 180
  }
}

// ===== 基础结果缓存（性能 Round2 #10）=====
// 旧实现每帧对整模板 JSON 深克隆、再由 resolveTokensAndRefs 全量递归重建，克隆占 resolve 的
// 60-74%。新实现把「与元素级覆盖无关」的那一半（tokens 表 + canvas + 模板元素 $t/$random
// 解析 + rotation 归一）按全部输入缓存：模板对象身份（WeakMap）+ id/version/schemaVersion +
// seed + overrides.tokens 内容 + overrides.deleted 内容（deleted 影响 $random 消耗顺序，
// 必须入键）。元素级 overrides / locked / order / added 每帧在浅拷贝上现算，不入键。
// 命中时每元素只做一次浅拷贝：顶层字段互不污染（改 override、改结果元素都不回写缓存与
// 模板源）；嵌套对象（shadow/border/animation 等）为缓存内解析副本、跨调用共享——它们不与
// 模板源共享（解析时已重建），但下游若原地改嵌套字段会污染后续结果（现代码无此路径，
// 渲染层只读、编辑一律走 overrides）。模板被原地替换 elements/canvas/tokens 数组时靠
// 结构引用校验失效；原地改单个元素对象内部不在检测范围（现代码模板一律整份替换）。
interface BaseEntry {
  elementsRef: unknown
  canvasRef: unknown
  tokensRef: unknown
  canvas: ResolvedTemplate['canvas']
  /** 模板元素解析结果（已剔 deleted、已归一 rotation，未应用元素覆盖/locked/order/阴影派生） */
  elements: ResolvedElement[]
  /** 构建时 PRNG 消耗次数：added 解析须接续同一序列，按次数快进重建 */
  prngDraws: number
  /** 生效 tokens 表（added 里的 $t 引用仍要靠它解析） */
  tokens: TokenTable
}
const baseCache = new WeakMap<Template, Map<string, BaseEntry>>()
/** 单模板缓存条目上限：取色拖动会逐帧产生新 token 签名，FIFO 淘汰防无界增长 */
const MAX_BASE_ENTRIES_PER_TEMPLATE = 16

function buildBase(
  template: Template,
  numericSeed: number,
  tokenOverrides: UserOverrides['tokens'],
  deleted: Set<string>,
): BaseEntry {
  // 1. Tokens 表 (default + overrides.tokens)，直读模板源（只读，不克隆）
  const tokens: TokenTable = { colors: {}, fonts: {} }
  if (template.tokens?.colors) {
    for (const [k, v] of Object.entries(template.tokens.colors)) tokens.colors[k] = v.default
  }
  if (template.tokens?.fonts) {
    for (const [k, v] of Object.entries(template.tokens.fonts)) tokens.fonts[k] = v.default
  }
  if (tokenOverrides) {
    for (const [path, val] of Object.entries(tokenOverrides)) {
      const [group, key, ...rest] = path.split('.')
      if (!rest.length && key !== undefined && (group === 'colors' || group === 'fonts')) tokens[group][key] = val
    }
  }

  // 2. canvas 先解析、模板元素随后（剔除 deleted 在解析前），$random 消耗顺序与旧实现逐字一致；
  //    resolveTokensAndRefs 只新建对象/数组、从不写输入，故无需预克隆模板源。
  let prngDraws = 0
  const rawPrng = createPRNG(numericSeed)
  const prng = () => { prngDraws++; return rawPrng() }
  const canvas = resolveTokensAndRefs(
    template.canvas && typeof template.canvas === 'object' ? template.canvas : {}, tokens, prng, 0, true,
  ) as ResolvedTemplate['canvas']
  const baseElements = Array.isArray(template.elements) ? template.elements : []
  const elements = baseElements
    .filter(e => e && typeof e === 'object' && !deleted.has(e.id))
    .map(el => {
      const resolvedEl = resolveTokensAndRefs(el, tokens, prng, 0, true) as ResolvedElement
      normalizeRotation(resolvedEl)
      return resolvedEl
    })

  return {
    elementsRef: template.elements,
    canvasRef: template.canvas,
    tokensRef: template.tokens,
    canvas,
    elements,
    prngDraws,
    tokens,
  }
}

function getBase(
  template: Template,
  numericSeed: number,
  tokenOverrides: UserOverrides['tokens'],
  deletedList: string[],
  deleted: Set<string>,
): BaseEntry {
  // 缓存键含全部基础输入：模板 id/版本（身份由 WeakMap 保证）+ seed + token 覆盖内容 + deleted 内容。
  // token/deleted 顺序不同只多一次未命中重建，结果等价，故不排序。
  const key = [
    `${template.id}@${template.version ?? ''}/${template.schemaVersion ?? ''}`,
    numericSeed,
    tokenOverrides ? JSON.stringify(Object.entries(tokenOverrides)) : '',
    deletedList.length ? JSON.stringify(deletedList) : '',
  ].join('|')
  let perTemplate = baseCache.get(template)
  if (!perTemplate) {
    perTemplate = new Map()
    baseCache.set(template, perTemplate)
  }
  const hit = perTemplate.get(key)
  if (hit && hit.elementsRef === template.elements && hit.canvasRef === template.canvas && hit.tokensRef === template.tokens) {
    return hit
  }
  const entry = buildBase(template, numericSeed, tokenOverrides, deleted)
  perTemplate.delete(key)
  perTemplate.set(key, entry)
  while (perTemplate.size > MAX_BASE_ENTRIES_PER_TEMPLATE) {
    const oldest = perTemplate.keys().next().value as string
    perTemplate.delete(oldest)
  }
  return entry
}

export function resolveTemplate(template: Template, seed: number | string, overrides?: UserOverrides): ResolvedTemplate {
  const numericSeed = typeof seed === 'string' ? hashStringToSeed(seed) : seed

  // 结构性 Overrides（非数组一律按空处理：字符串等误传不能被 Set 拆成字符集）
  const deletedList = Array.isArray(overrides?.deleted) ? overrides.deleted : []
  const deleted = new Set(deletedList)
  const lockedSet = new Set(Array.isArray(overrides?.locked) ? overrides.locked : [])
  const order = Array.isArray(overrides?.order) ? overrides.order : undefined
  // added 是复制出来的"已解析字面量"，不含 $random/$t，不会扰动 PRNG 序列（契约如此；
  // 即便混入引用，下方也按旧顺序接续 PRNG 解析，结果仍与旧实现一致）。
  const added = (Array.isArray(overrides?.added) ? overrides.added : [])
    .filter(a => a && typeof a === 'object') as ResolvedElement[]

  const base = getBase(template, numericSeed, overrides?.tokens, deletedList, deleted)

  // 每元素一次浅拷贝后现算覆盖/locked/order/阴影派生，顺序与旧实现一致：
  // 覆盖 → rotation 归一（覆盖写入的 270 也要归一）→ locked → order 定 zIndex → 阴影派生。
  const finalize = (src: ResolvedElement): ResolvedElement => {
    const el: ResolvedElement = { ...src }
    const ov = overrides?.elements?.[el.id]
    if (ov) applyOverridesInPlace(el, ov)
    normalizeRotation(el)
    if (lockedSet.has(el.id)) el.locked = true
    if (order && order.length) {
      const idx = order.indexOf(el.id)
      el.zIndex = idx >= 0 ? idx : (el.zIndex || 0)
    }
    if (el.type === 'text') {
      if (el.shadow) el.textShadow = `${el.shadow.offsetX}px ${el.shadow.offsetY}px ${el.shadow.blur}px ${el.shadow.color}`
    } else if (el.type === 'shape') {
      if (el.shadow) el.boxShadow = `${el.shadow.offsetX}px ${el.shadow.offsetY}px ${el.shadow.blur}px ${el.shadow.color}`
    }
    return el
  }

  const finalElements: ResolvedElement[] = base.elements.map(finalize)
  if (added.length) {
    // added 接在模板元素之后解析：PRNG 快进到基础构建结束处，消耗序列与旧实现逐字一致
    const prng = createPRNG(numericSeed)
    for (let i = 0; i < base.prngDraws; i++) prng()
    for (const a of added) {
      if (deleted.has(a.id)) continue
      finalElements.push(finalize(resolveTokensAndRefs(a, base.tokens, prng) as ResolvedElement))
    }
  }

  // 顶层元数据（tokens/presets/tags 等）保持旧实现的隔离语义：每调用 JSON 克隆对象值字段，
  // 下游改结果不回写模板源；体量远小于 elements，不再整模板克隆。canvas 浅拷贝（嵌套数组另拷）。
  const result: Record<string, unknown> = { ...(template as unknown as Record<string, unknown>) }
  for (const k of Object.keys(result)) {
    if (k === 'canvas' || k === 'elements') continue
    const v = result[k]
    if (v === undefined) delete result[k]
    else if (v !== null && typeof v === 'object') result[k] = JSON.parse(JSON.stringify(v))
  }
  const canvas: ResolvedTemplate['canvas'] = { ...base.canvas }
  if (Array.isArray(canvas.supportedAdaptations)) canvas.supportedAdaptations = [...canvas.supportedAdaptations]
  result.canvas = canvas
  result.elements = finalElements
  return result as unknown as ResolvedTemplate
}
