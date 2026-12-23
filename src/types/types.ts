// src/types/types.ts
// 枚举类契约的单一真源：运行时常量数组 + 由它派生的联合类型。
// 导入校验（templateIO）直接引用这些数组，类型与校验永不漂移；
// 新增分类/锚点/动画时只改这里（分类还需在 core/index.ts 的 CATEGORY_REGISTRY 注册中文名）。
export const TEMPLATE_CATEGORIES = [
  'minimal', 'simple', 'emotional', 'knowledge', 'business',
  'tech', 'magazine', 'chinese', 'cute', 'handdrawn',
  'cyberpunk', 'scifi', 'pixel', 'quotes', 'acg', 'academic', 'retro', 'art', 'nature',
  'food', 'sport', 'festival', 'course', 'video',
  'sale', 'film', 'event', 'health', 'parenting', 'pet', 'finance',
  'game', 'music', 'travel',
] as const
export type TemplateCategory = typeof TEMPLATE_CATEGORIES[number]

/** 当前 Design JSON schema 版本。导入时缺省视为旧版并迁移补齐；高于此版本明确报错，不静默吞。 */
export const CURRENT_SCHEMA_VERSION = 1

// ================= 1. Token & Style 系统 =================
export interface TokenRef { $t: string }
export interface RandomRef { $random: RandomDescriptor }
// 注意：不含裸 RandomDescriptor（{ type: 'range', ... }）。裸描述符与 editable 的
// range 控件同形，resolver 递归整元素时会误伤控件；随机值一律写 { $random: {...} }。
export type StyleValue<T> = T | RandomRef | TokenRef

// ================= 2. 控件与 Editable 策略 =================
export interface RangeControl { type: 'range'; min: number; max: number; step?: number }
export interface SelectControl { type: 'select'; options: string[] }
export interface PaletteControl { type: 'palette'; options: string[] }
export interface DragControl { type: 'drag'; bounds: 'canvas' | [number, number, number, number] }
export interface UploadControl { type: 'upload' }
export interface SliderControl { type: 'slider'; min: number; max: number; step?: number }
// 模板里大量写作 { type: 'scale' } 由默认区间兜底，故 min/max 可选
export interface ScaleControl { type: 'scale'; min?: number; max?: number; step?: number }
export type ControlDescriptor = RangeControl | SelectControl | PaletteControl | DragControl | UploadControl | SliderControl | ScaleControl
export type EditableValue = boolean | Record<string, ControlDescriptor | boolean>

// ================= 3. Token 定义 =================
export interface TokenDefinition<T = unknown> { label?: string; default: T; options: T[] }
export interface Tokens {
  colors?: Record<string, TokenDefinition<string>>
  fonts?: Record<string, TokenDefinition<string>>
}

// ================= 4. 用户 Overrides =================
// 扩展结构性操作字段，全部纳入现有 Overrides + Undo/Redo 管线
/**
 * 单个元素的属性覆盖：已知字段给具体类型，其余字段（border/shadow/animation 等整对象覆盖）
 * 走 unknown 索引签名——写入方仍可写任意字段，读取方用已知字段时有类型、读未知字段必须先收窄。
 * position/size/color 是 resolver/bake 识别的特殊键（平移/等比缩放/按类型落 fill 或 color）。
 */
export interface ElementOverride {
  x?: number; y?: number; width?: number; height?: number
  rotation?: number; opacity?: number; zIndex?: number
  content?: string; fontSize?: number; fontWeight?: string | number
  color?: string; fill?: string; background?: string
  src?: string; objectFit?: string; objectPosition?: string
  fontFamily?: string; textAlign?: string; fontStyle?: string; textTransform?: string
  lineHeight?: number; letterSpacing?: number; borderRadius?: number
  position?: { x?: number; y?: number }
  size?: { scale?: number }
  [key: string]: unknown
}

export interface UserOverrides {
  /** token 路径（'colors.xxx' / 'fonts.xxx'）对应的当前生效值，token 值恒为字符串 */
  tokens?: Record<string, string>
  /** 每个元素的属性覆盖（x/y/width/height/rotation/content/src/objectFit/...） */
  elements?: Record<string, ElementOverride>
  /** 被删除的模板元素 id */
  deleted?: string[]
  /** 通过复制/粘贴新增的元素（完整元素对象，已是解析后的字面量） */
  added?: ResolvedElement[]
  /** 图层顺序（元素 id 数组，索引即 zIndex） */
  order?: string[]
  /** 被锁定的元素 id */
  locked?: string[]
}

// ================= 5. 随机描述符 =================
export interface RandomRange { type: 'range'; min: number; max: number; step?: number }
export interface RandomChoice<T = unknown> { type: 'choice'; options: T[] }
export interface RandomColor { type: 'color'; palette: string[] }
export type RandomDescriptor = RandomRange | RandomChoice | RandomColor

// ================= 6. 动画系统 =================
export const ANIMATION_NAMES = [
  'fadeIn', 'fadeInUp', 'fadeInDown', 'slideInLeft', 'slideInRight', 'pulse', 'bounce', 'glow',
  'float', 'drift', 'inkReveal', 'shimmer', 'spinSlow', 'zoomIn', 'zoomOut', 'twinkle', 'sparkle',
  'swing', 'heartbeat', 'rise', 'wobble', 'gradientPan', 'ripple', 'blink', 'slideUpFade',
] as const
export type AnimationName = typeof ANIMATION_NAMES[number]

export interface TemplateAnimation {
  name: AnimationName
  duration: number; delay?: number; easing?: string; iterationCount?: number | 'infinite'
}

// ================= 7. 元素类型 =================
export const ELEMENT_TYPES = ['text', 'image', 'shape', 'overlay'] as const
export type ElementType = typeof ELEMENT_TYPES[number]
export const ANCHOR_POSITIONS = [
  'top-left', 'top-center', 'top-right', 'center-left', 'center-center',
  'center-right', 'bottom-left', 'bottom-center', 'bottom-right',
] as const
export type AnchorPosition = typeof ANCHOR_POSITIONS[number]

export interface BaseElement {
  id: string; type: ElementType; anchor?: AnchorPosition
  x: StyleValue<number>; y: StyleValue<number>
  width: StyleValue<number>; height: StyleValue<number>
  rotation?: StyleValue<number>; zIndex?: number; opacity?: StyleValue<number>
  animation?: TemplateAnimation; editable?: EditableValue
  /** 同组标记：条码、装订孔这类「一个视觉单元拆成 N 个元素」的装饰，点选/拖动/删除按整组走 */
  group?: string
}

export interface TextElement extends BaseElement {
  type: 'text'
  content: StyleValue<string>; fontSize?: StyleValue<number>; fontWeight?: StyleValue<string | number>
  /** 该文字是图片坑位的提示语，值为坑位形状元素 id（编辑器据此提供「换成图片」） */
  imageSlot?: string
  color?: StyleValue<string>; textAlign?: 'left' | 'center' | 'right'
  lineHeight?: number; letterSpacing?: number; fontFamily?: StyleValue<string>
  fontStyle?: 'normal' | 'italic' | 'oblique'
  textTransform?: string
  shadow?: { offsetX: number; offsetY: number; blur: number; color: StyleValue<string> }
}

export interface ImageElement extends BaseElement {
  type: 'image'
  src: StyleValue<string>; objectFit?: 'cover' | 'contain' | 'fill'; objectPosition?: string
  borderRadius?: number
  shadow?: { offsetX: number; offsetY: number; blur: number; color: StyleValue<string> }
}

export interface ShapeElement extends BaseElement {
  type: 'shape'
  shapeKind?: 'rect' | 'circle' | 'line'
  fill?: StyleValue<string>; borderRadius?: number
  border?: { width: number; style?: string; color: StyleValue<string> }
  shadow?: { offsetX: number; offsetY: number; blur: number; color: StyleValue<string> }
}

export interface OverlayElement extends BaseElement {
  type: 'overlay'
  background?: StyleValue<string>; mixBlendMode?: string; borderRadius?: number
}

export type CanvasElement = TextElement | ImageElement | ShapeElement | OverlayElement

// 编辑器叠加层：从标尺拉出的参考线。pos 用导出像素（viewWidth/viewHeight 口径），仅存内存、不进模板 schema、不参与导出
export interface CanvasGuide { id: string; axis: 'v' | 'h'; pos: number }

// ================= 8. 模板与画布 =================
export interface PalettePreset { name: string; colors: Record<string, string> }

export interface TemplateCanvas {
  virtualWidth: number; virtualHeight: number; defaultWidth: number; defaultHeight: number
  backgroundColor?: StyleValue<string>; backgroundImage?: string
  supportedAdaptations?: string[]
}

export interface Template {
  schemaVersion?: number; id: string; name: string; category: TemplateCategory
  version?: string; tags?: string[]
  thumbnail: string; canvas: TemplateCanvas; tokens?: Tokens
  presets?: PalettePreset[]
  elements: CanvasElement[]
}

// ================= 9. ResolvedTemplate (纯字面量) =================
/**
 * 解析后的元素（纯字面量）。索引签名保留宽松类型是有意为之：模板可带 schema 外的透传字段，
 * resolver 还会派生 textShadow/boxShadow，渲染层大量按字段名直读；改 unknown 会让所有消费方
 * 逐字段收窄、且不带来真实安全（字段是否存在仍靠运行时）。已知字段已在上方逐个收紧。
 */
export type ResolvedElement = Omit<CanvasElement, 'x' | 'y' | 'width' | 'height' | 'rotation' | 'opacity' | 'content' | 'fontSize' | 'color' | 'src' | 'fill' | 'background' | 'fontFamily' | 'editable'> & {
  x: number; y: number; width: number; height: number
  rotation?: number; opacity?: number
  content?: string; fontSize?: number; color?: string
  src?: string; fill?: string; background?: string; fontFamily?: string
  locked?: boolean
  /** resolver 由 shadow 派生的 CSS 字符串（text 派生 textShadow，shape 派生 boxShadow） */
  textShadow?: string; boxShadow?: string
  [key: string]: any
}

export interface ResolvedTemplate extends Omit<Template, 'elements' | 'canvas' | 'tokens'> {
  canvas: Omit<TemplateCanvas, 'backgroundColor'> & { backgroundColor: string }
  elements: ResolvedElement[]
}
