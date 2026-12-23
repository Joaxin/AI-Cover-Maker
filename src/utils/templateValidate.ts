// src/utils/templateValidate.ts
// 导入结构校验（原 templateIO.ts 拆出，纯搬移）：与 types.ts / resolver 语义对齐，一次性列全错误。
import { TEMPLATE_CATEGORIES, ANCHOR_POSITIONS, ANIMATION_NAMES, ELEMENT_TYPES, CURRENT_SCHEMA_VERSION } from '@/types/types'

const SHAPE_KINDS = new Set(['rect', 'circle', 'line'])
const TEXT_ALIGNS = new Set(['left', 'center', 'right'])
const FONT_STYLES = new Set(['normal', 'italic', 'oblique'])
const OBJECT_FITS = new Set(['cover', 'contain', 'fill'])
const CONTROL_TYPES = new Set(['range', 'select', 'palette', 'drag', 'upload', 'slider', 'scale'])
const TOKEN_GROUPS = new Set(['colors', 'fonts'])
/** 元素数量上限：内置模板最多 213 个；上限只防病态输入把渲染拖死，正常设计远够不着。 */
const MAX_ELEMENTS = 5000
/** $random choice 嵌套深度上限，防递归爆栈（resolver 同口径兜底）。 */
const MAX_STYLE_DEPTH = 8

function isPos(n: unknown): n is number { return typeof n === 'number' && Number.isFinite(n) && n > 0 }
function isFiniteNum(n: unknown): n is number { return typeof n === 'number' && Number.isFinite(n) }
export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}
function preview(v: unknown): string {
  const s = JSON.stringify(v) ?? String(v)
  return s.length > 60 ? s.slice(0, 60) + '…' : s
}

type StyleKind = 'number' | 'string' | 'stringOrNumber'
const KIND_LABEL: Record<StyleKind, string> = { number: '数字', string: '字符串', stringOrNumber: '字符串或数字' }

/**
 * 校验一个 StyleValue<T> 字段，与 types.ts / resolver 语义严格对齐：
 * 字面量 | { $t: 'colors.xxx' | 'fonts.xxx' }（引用必须存在且 token 类型匹配）
 * | { $random: range/choice/color 描述符 }（描述符结构与字段类型匹配）。
 * 裸描述符 { type: 'range', ... } 不是合法 StyleValue（与 editable 控件同形），明确报错并给出正确写法。
 */
function checkStyleValue(v: unknown, kind: StyleKind, at: string, tokens: unknown, errs: string[], depth = 0): void {
  if (kind !== 'string' && isFiniteNum(v)) return
  if (kind !== 'number' && typeof v === 'string') return
  if (!isPlainObject(v)) {
    errs.push(`${at} 必须是${KIND_LABEL[kind]}或 { $t } / { $random } 引用，当前是 ${preview(v)}`)
    return
  }
  const keys = Object.keys(v)
  if ('$t' in v || '$random' in v) {
    if (keys.length !== 1) {
      errs.push(`${at} 的引用对象只能有 $t 或 $random 一个键，多余键 ${keys.filter(k => k !== '$t' && k !== '$random').join('/')} 会被解析器丢弃`)
      return
    }
  } else if (typeof v.type === 'string' && ['range', 'choice', 'color'].includes(v.type)) {
    errs.push(`${at} 的随机描述符要写成 { $random: { type: '${v.type}', ... } }，裸 { type: ... } 不会被解析`)
    return
  } else {
    errs.push(`${at} 必须是${KIND_LABEL[kind]}或 { $t } / { $random } 引用，当前是 ${preview(v)}`)
    return
  }
  if ('$t' in v) {
    const path = v.$t
    const m = typeof path === 'string' ? path.match(/^(colors|fonts)\.([^.]+)$/) : null
    if (!m) {
      errs.push(`${at} 的 $t 必须是 'colors.<键>' 或 'fonts.<键>'，当前是 ${preview(path)}`)
      return
    }
    const group = isPlainObject(tokens) ? tokens[m[1]] : undefined
    const def = isPlainObject(group) ? group[m[2]] : undefined
    if (!isPlainObject(def) || def.default === undefined) {
      errs.push(`${at} 引用的 token「${path}」在 tokens.${m[1]} 里不存在，渲染时会解析成空值`)
      return
    }
    // colors/fonts 的 token 值都是字符串，喂给数字字段只会得到 NaN/0，导入期就拦下
    if (kind === 'number' && typeof def.default !== 'number') {
      errs.push(`${at} 是数字字段，但 token「${path}」的值是字符串，解析后无法参与几何计算`)
    } else if (kind === 'string' && typeof def.default !== 'string') {
      errs.push(`${at} 是字符串字段，但 token「${path}」的值是 ${preview(def.default)}`)
    }
    return
  }
  // { $random: 描述符 }
  if (depth >= MAX_STYLE_DEPTH) {
    errs.push(`${at} 的 $random 嵌套超过 ${MAX_STYLE_DEPTH} 层，请拍平`)
    return
  }
  const desc = v.$random
  if (!isPlainObject(desc)) {
    errs.push(`${at}.$random 必须是描述符对象，当前是 ${preview(desc)}`)
    return
  }
  switch (desc.type) {
    case 'range': {
      if (kind === 'string') errs.push(`${at} 是字符串字段，不能用 $random range（产出数字）`)
      if (!isFiniteNum(desc.min) || !isFiniteNum(desc.max)) errs.push(`${at}.$random range 的 min/max 必须是数字`)
      else if (desc.min > desc.max) errs.push(`${at}.$random range 的 min（${desc.min}）大于 max（${desc.max}）`)
      if (desc.step !== undefined && !isPos(desc.step)) errs.push(`${at}.$random range 的 step 必须是正数`)
      break
    }
    case 'color': {
      if (kind === 'number') errs.push(`${at} 是数字字段，不能用 $random color（产出颜色字符串）`)
      if (!Array.isArray(desc.palette) || !desc.palette.length || desc.palette.some((p: unknown) => typeof p !== 'string')) {
        errs.push(`${at}.$random color 的 palette 必须是非空颜色字符串数组`)
      }
      break
    }
    case 'choice': {
      if (!Array.isArray(desc.options) || !desc.options.length) {
        errs.push(`${at}.$random choice 的 options 必须是非空数组`)
      } else {
        desc.options.forEach((opt: unknown, i: number) => checkStyleValue(opt, kind, `${at}.$random.options[${i}]`, tokens, errs, depth + 1))
      }
      break
    }
    default:
      errs.push(`${at}.$random.type「${desc.type}」不在支持范围：range/choice/color`)
  }
}

function checkPlainNumber(v: unknown, at: string, errs: string[], opts: { min?: number; exclusiveMin?: boolean } = {}): void {
  if (!isFiniteNum(v)) { errs.push(`${at} 必须是数字，当前是 ${preview(v)}`); return }
  if (opts.min !== undefined && (opts.exclusiveMin ? v <= opts.min : v < opts.min)) {
    errs.push(`${at} 必须${opts.exclusiveMin ? '大于' : '不小于'} ${opts.min}，当前是 ${v}`)
  }
}

function checkEnum(v: unknown, allowed: readonly string[] | Set<string>, at: string, errs: string[]): void {
  const set = allowed instanceof Set ? allowed : new Set(allowed)
  if (typeof v !== 'string' || !set.has(v)) errs.push(`${at}「${v}」不在支持范围：${[...set].join('/')}`)
}

function checkAnimation(v: unknown, at: string, errs: string[]): void {
  if (!isPlainObject(v)) { errs.push(`${at} 必须是动画对象 { name, duration, ... }，当前是 ${preview(v)}`); return }
  checkEnum(v.name, ANIMATION_NAMES, `${at}.name`, errs)
  if (!isPos(v.duration)) errs.push(`${at}.duration 必须是正数（毫秒），当前是 ${preview(v.duration)}`)
  if (v.delay !== undefined && !(isFiniteNum(v.delay) && v.delay >= 0)) errs.push(`${at}.delay 必须是不小于 0 的数字（毫秒）`)
  if (v.easing !== undefined && typeof v.easing !== 'string') errs.push(`${at}.easing 必须是字符串`)
  if (v.iterationCount !== undefined && v.iterationCount !== 'infinite' && !isPos(v.iterationCount)) {
    errs.push(`${at}.iterationCount 必须是正数或 'infinite'，当前是 ${preview(v.iterationCount)}`)
  }
}

function checkEditable(v: unknown, at: string, errs: string[]): void {
  if (typeof v === 'boolean') return
  if (!isPlainObject(v)) { errs.push(`${at} 必须是布尔或「字段对应控件描述符」的对象`); return }
  for (const [field, ctrl] of Object.entries(v)) {
    const cat = `${at}.${field}`
    if (typeof ctrl === 'boolean') continue
    if (!isPlainObject(ctrl)) { errs.push(`${cat} 必须是布尔或控件描述符对象`); continue }
    if (typeof ctrl.type !== 'string' || !CONTROL_TYPES.has(ctrl.type)) {
      errs.push(`${cat}.type「${ctrl.type}」不在支持范围：${[...CONTROL_TYPES].join('/')}`)
      continue
    }
    if (ctrl.type === 'range' || ctrl.type === 'slider' || ctrl.type === 'scale') {
      // scale 允许省略 min/max（默认区间兜底），range/slider 必须给全
      const required = ctrl.type !== 'scale'
      for (const k of ['min', 'max'] as const) {
        if (ctrl[k] === undefined) { if (required) errs.push(`${cat} 是 ${ctrl.type} 控件，缺少数字 ${k}`) }
        else if (!isFiniteNum(ctrl[k])) errs.push(`${cat}.${k} 必须是数字`)
      }
      if (isFiniteNum(ctrl.min) && isFiniteNum(ctrl.max) && ctrl.min > ctrl.max) errs.push(`${cat} 的 min 大于 max`)
      if (ctrl.step !== undefined && !isPos(ctrl.step)) errs.push(`${cat}.step 必须是正数`)
    } else if (ctrl.type === 'select' || ctrl.type === 'palette') {
      if (!Array.isArray(ctrl.options) || ctrl.options.some((o: unknown) => typeof o !== 'string')) {
        errs.push(`${cat} 是 ${ctrl.type} 控件，options 必须是字符串数组`)
      }
    } else if (ctrl.type === 'drag') {
      const b = ctrl.bounds
      if (b !== 'canvas' && !(Array.isArray(b) && b.length === 4 && b.every(isFiniteNum))) {
        errs.push(`${cat} 是 drag 控件，bounds 必须是 'canvas' 或 [x, y, 宽, 高] 四个数字`)
      }
    }
  }
}

function checkShadowBorder(e: Record<string, unknown>, at: string, tokens: unknown, errs: string[]): void {
  const shadow = e.shadow
  if (shadow !== undefined) {
    if (!isPlainObject(shadow)) errs.push(`${at}.shadow 必须是对象 { offsetX, offsetY, blur, color }`)
    else {
      checkPlainNumber(shadow.offsetX, `${at}.shadow.offsetX`, errs)
      checkPlainNumber(shadow.offsetY, `${at}.shadow.offsetY`, errs)
      checkPlainNumber(shadow.blur, `${at}.shadow.blur`, errs, { min: 0 })
      if (shadow.color === undefined) errs.push(`${at}.shadow 缺少 color`)
      else checkStyleValue(shadow.color, 'string', `${at}.shadow.color`, tokens, errs)
    }
  }
  const border = e.border
  if (border !== undefined) {
    if (!isPlainObject(border)) errs.push(`${at}.border 必须是对象 { width, style?, color }`)
    else {
      checkPlainNumber(border.width, `${at}.border.width`, errs, { min: 0 })
      if (border.style !== undefined && typeof border.style !== 'string') errs.push(`${at}.border.style 必须是字符串`)
      if (border.color === undefined) errs.push(`${at}.border 缺少 color`)
      else checkStyleValue(border.color, 'string', `${at}.border.color`, tokens, errs)
    }
  }
}

/** 结构校验：把会让渲染器崩掉、画不出来或静默变形的问题一次性列全（不短路，配合修复提示词一次修完）。 */
export function validateTemplateShape(obj: unknown): string[] {
  const errs: string[] = []
  if (!isPlainObject(obj)) return ['根节点必须是模板对象']
  // schemaVersion：缺省 = 旧版输入，迁移补齐（见 applyImportMigrations）；未来版本明确报错，不假装能读
  const schemaVersion = obj.schemaVersion
  if (schemaVersion !== undefined) {
    if (typeof schemaVersion !== 'number' || !Number.isInteger(schemaVersion) || schemaVersion < 1) {
      errs.push(`schemaVersion 必须是正整数，当前是 ${preview(schemaVersion)}`)
    } else if (schemaVersion > CURRENT_SCHEMA_VERSION) {
      errs.push(`schemaVersion 是 ${schemaVersion}，高于本工具支持的 ${CURRENT_SCHEMA_VERSION}，请升级工具或让 AI 按当前契约重新生成`)
    }
  }
  if (typeof obj.id !== 'string' || !obj.id.trim()) errs.push('缺少字符串字段 id')
  else if (!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(obj.id)) errs.push(`id「${obj.id}」只能由字母、数字、- _ . 组成`)
  if (typeof obj.name !== 'string' || !obj.name.trim()) errs.push('缺少字符串字段 name（模板列表与导出文件名会用到）')
  if (typeof obj.category !== 'string' || !obj.category.trim()) errs.push('缺少 category（决定归类到哪个大类）')
  else if (!(TEMPLATE_CATEGORIES as readonly string[]).includes(obj.category)) {
    errs.push(`category「${obj.category}」未注册（未注册的分类不会入库、模板会凭空消失），请从已注册分类中选一个：${TEMPLATE_CATEGORIES.join('/')}`)
  }
  if (obj.version !== undefined && typeof obj.version !== 'string') errs.push('version 必须是字符串')
  if (obj.tags !== undefined && (!Array.isArray(obj.tags) || obj.tags.some((t: unknown) => typeof t !== 'string'))) {
    errs.push('tags 必须是字符串数组')
  }
  if (obj.thumbnail !== undefined && typeof obj.thumbnail !== 'string') errs.push('thumbnail 必须是字符串')
  // tokens 先于 elements 校验：$t 引用存在性检查依赖它
  const tokensRaw = obj.tokens
  if (tokensRaw !== undefined) {
    if (!isPlainObject(tokensRaw)) errs.push('tokens 必须是对象')
    else for (const [g, defs] of Object.entries(tokensRaw)) {
      if (!TOKEN_GROUPS.has(g)) {
        errs.push(`tokens.${g} 不是支持的 token 组（只有 colors/fonts，解析器会忽略其余组，引用它们的 $t 会解析成空值）`)
        continue
      }
      if (!isPlainObject(defs)) { errs.push(`tokens.${g} 必须是「键对应 { label?, default, options }」的字典`); continue }
      for (const [k, d] of Object.entries(defs)) {
        if (!isPlainObject(d)) { errs.push(`tokens.${g}.${k} 必须是 { label?, default, options } 对象`); continue }
        if (typeof d.default !== 'string') errs.push(`tokens.${g}.${k}.default 必须是字符串，当前是 ${preview(d.default)}`)
        if (d.label !== undefined && typeof d.label !== 'string') errs.push(`tokens.${g}.${k}.label 必须是字符串`)
        if (!Array.isArray(d.options) || d.options.some((o: unknown) => typeof o !== 'string')) {
          errs.push(`tokens.${g}.${k}.options 必须是字符串数组（配色/字体选择器会遍历它）`)
        }
      }
    }
  }
  const tokens = isPlainObject(obj.tokens) ? obj.tokens : undefined
  const c = obj.canvas
  if (!isPlainObject(c)) errs.push('缺少 canvas：没有画布尺寸无法渲染')
  else {
    for (const k of ['virtualWidth', 'virtualHeight', 'defaultWidth', 'defaultHeight'] as const) {
      if (c[k] !== undefined && !isPos(c[k])) errs.push(`canvas.${k} 必须是正数，当前是 ${preview(c[k])}`)
    }
    // virtual/default 任给一对即可，缺的那对导入时迁移补齐；两对都缺则无尺寸可渲染
    if (c.defaultWidth === undefined && c.virtualWidth === undefined) errs.push('canvas 缺少宽度：defaultWidth 与 virtualWidth 至少给一个正数')
    if (c.defaultHeight === undefined && c.virtualHeight === undefined) errs.push('canvas 缺少高度：defaultHeight 与 virtualHeight 至少给一个正数')
    if (c.backgroundColor !== undefined) checkStyleValue(c.backgroundColor, 'string', 'canvas.backgroundColor', tokens, errs)
    if (c.backgroundImage !== undefined && typeof c.backgroundImage !== 'string') errs.push('canvas.backgroundImage 必须是字符串')
    if (c.supportedAdaptations !== undefined
      && (!Array.isArray(c.supportedAdaptations) || c.supportedAdaptations.some((s: unknown) => typeof s !== 'string'))) {
      errs.push('canvas.supportedAdaptations 必须是字符串数组')
    }
  }
  if (!Array.isArray(obj.elements)) errs.push('elements 必须是数组')
  else {
    if (!obj.elements.length) errs.push('elements 为空：模板至少需要一个元素')
    if (obj.elements.length > MAX_ELEMENTS) errs.push(`elements 有 ${obj.elements.length} 个，超过上限 ${MAX_ELEMENTS}，请精简`)
    const seen = new Set<string>()
    obj.elements.forEach((e: unknown, i: number) => {
      const at = `elements[${i}]`
      if (!isPlainObject(e)) { errs.push(`${at} 不是对象`); return }
      if (typeof e.id !== 'string' || !e.id.trim()) errs.push(`${at} 缺少字符串 id（无法选中/导出）`)
      else if (seen.has(e.id)) errs.push(`${at} 的 id「${e.id}」重复`)
      else seen.add(e.id)
      const typeOk = typeof e.type === 'string' && (ELEMENT_TYPES as readonly string[]).includes(e.type)
      if (!typeOk) errs.push(`${at} 的 type「${e.type}」不在支持范围：${ELEMENT_TYPES.join('/')}`)
      if (e.anchor !== undefined) checkEnum(e.anchor, ANCHOR_POSITIONS, `${at}.anchor`, errs)
      // 几何四字段必填（缺失会被渲染成 0 尺寸/左上角，静默变形）；StyleValue 形式合法
      for (const f of ['x', 'y', 'width', 'height'] as const) {
        const fv = e[f]
        if (fv === undefined) errs.push(`${at} 缺少 ${f}（几何字段必填）`)
        else {
          checkStyleValue(fv, 'number', `${at}.${f}`, tokens, errs)
          if ((f === 'width' || f === 'height') && isFiniteNum(fv) && fv < 0) {
            errs.push(`${at}.${f} 不能为负数，当前是 ${fv}`)
          }
        }
      }
      for (const f of ['rotation', 'fontSize'] as const) {
        if (e[f] !== undefined) checkStyleValue(e[f], 'number', `${at}.${f}`, tokens, errs)
      }
      const opacity = e.opacity
      if (opacity !== undefined) {
        checkStyleValue(opacity, 'number', `${at}.opacity`, tokens, errs)
        if (isFiniteNum(opacity) && (opacity < 0 || opacity > 1)) {
          errs.push(`${at}.opacity 必须在 0~1 之间，当前是 ${opacity}（百分数请除以 100）`)
        }
      }
      // 纯数字字段（类型里不是 StyleValue）：写引用进来渲染层拿到对象会算出 NaN
      if (e.zIndex !== undefined) checkPlainNumber(e.zIndex, `${at}.zIndex`, errs)
      if (e.lineHeight !== undefined) checkPlainNumber(e.lineHeight, `${at}.lineHeight`, errs, { min: 0, exclusiveMin: true })
      if (e.letterSpacing !== undefined) checkPlainNumber(e.letterSpacing, `${at}.letterSpacing`, errs)
      if (e.borderRadius !== undefined) checkPlainNumber(e.borderRadius, `${at}.borderRadius`, errs, { min: 0 })
      for (const f of ['group', 'imageSlot', 'mixBlendMode', 'textTransform', 'objectPosition'] as const) {
        if (e[f] !== undefined && typeof e[f] !== 'string') errs.push(`${at}.${f} 必须是字符串`)
      }
      if (e.animation !== undefined) checkAnimation(e.animation, `${at}.animation`, errs)
      if (e.editable !== undefined) checkEditable(e.editable, `${at}.editable`, errs)
      checkShadowBorder(e, at, tokens, errs)
      if (!typeOk) return
      if (e.type === 'text') {
        if (e.content === undefined) errs.push(`${at} 是 text 但缺 content`)
        else checkStyleValue(e.content, 'string', `${at}.content`, tokens, errs)
        if (e.color !== undefined) checkStyleValue(e.color, 'string', `${at}.color`, tokens, errs)
        if (e.fontFamily !== undefined) checkStyleValue(e.fontFamily, 'string', `${at}.fontFamily`, tokens, errs)
        if (e.fontWeight !== undefined) checkStyleValue(e.fontWeight, 'stringOrNumber', `${at}.fontWeight`, tokens, errs)
        if (e.textAlign !== undefined) checkEnum(e.textAlign, TEXT_ALIGNS, `${at}.textAlign`, errs)
        if (e.fontStyle !== undefined) checkEnum(e.fontStyle, FONT_STYLES, `${at}.fontStyle`, errs)
      } else if (e.type === 'image') {
        if (e.src === undefined) errs.push(`${at} 是 image 但缺 src`)
        else checkStyleValue(e.src, 'string', `${at}.src`, tokens, errs)
        if (e.objectFit !== undefined) checkEnum(e.objectFit, OBJECT_FITS, `${at}.objectFit`, errs)
      } else if (e.type === 'shape') {
        if (e.shapeKind !== undefined) checkEnum(e.shapeKind, SHAPE_KINDS, `${at}.shapeKind`, errs)
        if (e.fill !== undefined) checkStyleValue(e.fill, 'string', `${at}.fill`, tokens, errs)
      } else if (e.type === 'overlay') {
        if (e.background !== undefined) checkStyleValue(e.background, 'string', `${at}.background`, tokens, errs)
      }
    })
  }
  if (obj.presets !== undefined) {
    if (!Array.isArray(obj.presets)) errs.push('presets 必须是数组')
    else obj.presets.forEach((p: unknown, i: number) => {
      if (!isPlainObject(p) || typeof p.name !== 'string' || !p.name.trim()) { errs.push(`presets[${i}] 需要字符串 name`); return }
      const colors = p.colors
      if (!isPlainObject(colors)) { errs.push(`presets[${i}]（${p.name}）缺少 colors 对象`); return }
      for (const [k, v] of Object.entries(colors)) {
        if (typeof v !== 'string') errs.push(`presets[${i}]（${p.name}）.colors.${k} 必须是颜色字符串，当前是 ${preview(v)}`)
      }
    })
  }
  return errs
}
