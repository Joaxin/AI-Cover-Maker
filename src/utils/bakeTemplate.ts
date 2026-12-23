// src/utils/bakeTemplate.ts
// 模板烘焙（原 userTemplates.ts 拆出，纯搬移）：把 seed/overrides 固化成静态 Template。
import type { CanvasElement, ElementOverride, ResolvedElement, ResolvedTemplate, Template, UserOverrides } from '@/types/types'
import { resolveTemplate } from '../core/engine/resolver'

// ===== 烘焙：把用户的编辑写回一份静态 Template =====
// tokens/presets 原样保留（「我的模板」仍可一键换色换字体）；只有被改过的部分烙成字面量：
// token 改动写进对应 default；元素级改动覆盖到原元素上（$t 引用被顶掉）；$random 烙成当前种子结果（所见即所得）
// view = 烘焙时的当前画布（设计尺寸 + 比例算法 + 锚点）。给了 view 就把 canvas 尺寸写成当前设计尺寸，
// 并把元素坐标从原生坐标系变换到新画布坐标系（与 TemplateRenderer 的 contentOffset/contentScale 同一公式），
// 否则切过比例再另存，重新打开会回到原生尺寸/错位。不给 view = 旧行为（原生尺寸原样）。
export interface BakeView {
  width: number
  height: number
  algorithm?: 'expand' | 'crop' | 'scale'
  anchor?: { x: number; y: number }
}

/**
 * 烘焙中的可变元素视图：源头是 CanvasElement / ResolvedElement 的 JSON 克隆，
 * 烘焙过程要按字段名动态合并/删除/变换，故用 unknown 索引签名 + 已知字段收窄，
 * 出口处再断言回 CanvasElement[]（形状由克隆源头与合并逻辑保证）。
 */
interface BakeElement {
  id: string
  type?: string
  x?: unknown; y?: unknown; width?: unknown; height?: unknown
  zIndex?: number
  shadow?: unknown; border?: unknown
  [key: string]: unknown
}

export function bakeTemplate(tpl: Template, seed: number | string, overrides?: UserOverrides, view?: BakeView): Template {
  const cloned: Template = JSON.parse(JSON.stringify(tpl))
  const r: ResolvedTemplate = resolveTemplate(tpl, seed, overrides)
  const ov = overrides || {}

  // 1. Token：当前生效值成为新 default，label/options 不动
  // 按字典视图访问：持久化数据里若有契约外的 token 组也照旧写回，不静默丢
  const tokenGroups = cloned.tokens as Record<string, Record<string, { default: unknown }> | undefined> | undefined
  for (const [path, val] of Object.entries(ov.tokens || {})) {
    const [grp, key] = path.split('.')
    if (grp && key && tokenGroups?.[grp]?.[key]) tokenGroups[grp][key].default = val
  }

  const resolvedById: Record<string, ResolvedElement> = {}
  for (const e of r.elements || []) resolvedById[e.id] = e

  const merge = (el: BakeElement, o: ElementOverride) => {
    for (const [k, v] of Object.entries(o)) {
      if (k === 'textShadow' || k === 'boxShadow' || k === 'locked') continue
      if (k === 'position' && v && typeof v === 'object') {
        const pos = v as Record<string, unknown>
        if (pos.x !== undefined) el.x = pos.x
        if (pos.y !== undefined) el.y = pos.y
      } else if (k === 'size' && v && typeof v === 'object' && (v as Record<string, unknown>).scale) {
        // scale 契约上是数字；Number() 转换与旧乘法对畸形持久化值的强制转换口径一致
        const scale = Number((v as Record<string, unknown>).scale)
        if (typeof el.width === 'number' && typeof el.height === 'number') { el.width *= scale; el.height *= scale }
        else { const fin = resolvedById[el.id]; if (fin) { el.width = fin.width; el.height = fin.height } }
      } else if (k === 'color') {
        if (el.type === 'shape') el.fill = v; else el.color = v
      } else if (v === null) {
        // override 写 null = 移除该字段（如属性面板关掉阴影写 shadow:null，能熬过 JSON 暂存；
        // undefined 会被 JSON 丢键、刷新后模板原值复活）。烘焙成模板时删键，不留 shadow:null 这种非法 schema。
        delete el[k]
      } else el[k] = v
    }
  }
  // $random 描述符烙成当前解析值；$t 引用保持不动（继续吃 tokens，配色面板可用）
  const bakeRandom = (elObj: object, fin: unknown) => {
    if (!fin) return
    const el = elObj as Record<string, unknown>
    // fin 是解析结果的对应节点；按字段名索引（含畸形形状下对原始值的索引，与旧行为一致）
    const finGet = (k: string): unknown => (fin as Record<string, unknown>)[k]
    for (const k of Object.keys(el)) {
      const v = el[k]
      if (Array.isArray(v)) {
        const finArr = finGet(k) as Record<number, unknown> | undefined
        v.forEach((item: unknown, i: number) => { if (item && typeof item === 'object' && '$random' in item) v[i] = finArr?.[i] })
      } else if (v && typeof v === 'object') {
        if ('$random' in v) el[k] = finGet(k)
        else if (!('$t' in v)) bakeRandom(v, finGet(k))
      }
    }
  }
  const roundGeo = (el: BakeElement): BakeElement => {
    for (const k of ['x', 'y', 'width', 'height', 'rotation', 'opacity', 'fontSize', 'letterSpacing', 'borderRadius', 'zIndex']) {
      const val = el[k]
      if (typeof val === 'number') el[k] = Math.round(val * 100) / 100
    }
    return el
  }

  // 2. 画布变换：原生坐标系转当前设计尺寸坐标系。crop/expand 只平移，scale 还要等比缩放尺寸类字段。
  const nativeW = cloned.canvas?.defaultWidth || cloned.canvas?.virtualWidth || 1000
  const nativeH = cloned.canvas?.defaultHeight || cloned.canvas?.virtualHeight || 1000
  const viewW = view && view.width > 0 ? view.width : nativeW
  const viewH = view && view.height > 0 ? view.height : nativeH
  const scale = view?.algorithm === 'scale' ? Math.min(viewW / nativeW, viewH / nativeH) : 1
  const anchor = view?.anchor || { x: 0.5, y: 0.5 }
  const offX = (viewW - nativeW * scale) * anchor.x
  const offY = (viewH - nativeH * scale) * anchor.y
  const transformed = !!view && (scale !== 1 || offX !== 0 || offY !== 0)
  const SIZE_FIELDS = ['width', 'height', 'fontSize', 'letterSpacing', 'borderRadius']
  const applyViewTransform = (el: BakeElement): BakeElement => {
    if (!transformed) return el
    const fin = resolvedById[el.id] as Record<string, unknown> | undefined
    // 几何字段若还是 $t/$random 描述符，平移/缩放无从下手：用当前解析值烙成字面量（仅几何，颜色/字体引用不受影响）
    const num = (k: string): number | undefined => {
      const own = el[k]
      if (typeof own === 'number') return own
      const resolved = fin?.[k]
      return typeof resolved === 'number' ? resolved : undefined
    }
    const x = num('x'), y = num('y')
    if (x !== undefined) el.x = x * scale + offX
    if (y !== undefined) el.y = y * scale + offY
    if (scale !== 1) {
      for (const k of SIZE_FIELDS) { const v = num(k); if (v !== undefined) el[k] = v * scale }
      if (el.shadow && typeof el.shadow === 'object') {
        const shadow = el.shadow as Record<string, unknown>
        for (const k of ['offsetX', 'offsetY', 'blur']) {
          const sv = shadow[k]
          if (typeof sv === 'number') shadow[k] = sv * scale
        }
      }
      if (el.border && typeof el.border === 'object') {
        const border = el.border as Record<string, unknown>
        if (typeof border.width === 'number') border.width = border.width * scale
      }
      // lineHeight 是无单位倍率，不缩放
    }
    return el
  }
  // 新增元素是 displayTemplate 的解析副本，自带派生字段 textShadow/boxShadow：烙进去会与 shadow 双口径，剥掉
  const stripDerived = (el: BakeElement): BakeElement => { delete el.locked; delete el.textShadow; delete el.boxShadow; return el }

  const deleted = new Set(ov.deleted || [])
  const clonedElements = (cloned.elements || []) as unknown as BakeElement[]
  const baked: BakeElement[] = clonedElements.filter(e => !deleted.has(e.id)).map(el => {
    merge(el, ov.elements?.[el.id] || {})
    const fin = resolvedById[el.id]
    bakeRandom(el, fin)
    if (fin && fin.zIndex !== undefined) el.zIndex = fin.zIndex
    return roundGeo(applyViewTransform(stripDerived(el)))
  })
  // 新增元素同样要合并后续 patch（移动/改字/换图都记在 elements 里）与图层顺序（order 记在 resolved zIndex 里），
  // 只烙 added 原件会让保存后编辑回退到刚复制/新增那一刻
  for (const a of (ov.added || [])) {
    if (deleted.has(a.id)) continue
    const el: BakeElement = JSON.parse(JSON.stringify(a))
    merge(el, ov.elements?.[el.id] || {})
    bakeRandom(el, resolvedById[el.id])
    const fin = resolvedById[el.id]
    if (fin && fin.zIndex !== undefined) el.zIndex = fin.zIndex
    baked.push(roundGeo(applyViewTransform(stripDerived(el))))
  }
  // 数组顺序与预览图层顺序对齐（zIndex 相同保持原相对序）
  const ordered = baked
    .map((el, i) => ({ el, i }))
    .sort((a, b) => ((a.el.zIndex || 0) - (b.el.zIndex || 0)) || (a.i - b.i))
    .map(x => x.el)
  bakeRandom(cloned.canvas, r.canvas)
  if (view) {
    cloned.canvas = { ...cloned.canvas, virtualWidth: viewW, virtualHeight: viewH, defaultWidth: viewW, defaultHeight: viewH }
  }

  return {
    schemaVersion: 1,
    id: cloned.id,
    name: cloned.name,
    category: cloned.category,
    version: '1.0.0',
    tags: ['我的模板'],
    thumbnail: cloned.thumbnail,
    canvas: cloned.canvas,
    ...(cloned.tokens ? { tokens: cloned.tokens } : {}),
    ...(cloned.presets ? { presets: cloned.presets } : {}),
    // 烘焙元素源头是 CanvasElement / ResolvedElement 克隆，合并与变换不改变其形状
    elements: ordered as unknown as CanvasElement[]
  }
}
