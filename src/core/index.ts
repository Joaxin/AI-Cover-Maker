// src/core/index.ts
import type { Template, TemplateCategory } from '@/types/types'
import { createTemplateLoader } from './templateLoader'

export const CATEGORY_REGISTRY: Record<TemplateCategory, { name: string }> = {
  minimal:   { name: '极简黑白' }, simple:    { name: '简约风' },
  emotional: { name: '情感文案风' }, knowledge: { name: '知识科普' },
  business:  { name: '商务风' }, tech:      { name: '科技风' },
  magazine:  { name: '杂志风' }, chinese:   { name: '中国风' },
  cute:      { name: '可爱风' }, handdrawn: { name: '手绘风' },
  cyberpunk: { name: '赛博朋克' }, scifi:     { name: '科幻风' },
  pixel:     { name: '像素风' }, quotes:    { name: '金句语录' },
  acg:       { name: '二次元' }, academic:  { name: '学术' },
  retro:     { name: '复古风' }, art:       { name: '艺术风' },
  nature:    { name: '自然风' },
  food:      { name: '美食·餐饮' }, sport:   { name: '运动·健身' },
  festival:  { name: '节日·节气' }, course:  { name: '教育·课程' },
  video:     { name: '视频封面' },
  sale:      { name: '促销·电商' }, film:  { name: '影视·剧集' }, event: { name: '活动·公告' },
  health:    { name: '健康·养生' }, parenting: { name: '母婴·亲子' }, pet: { name: '宠物·萌宠' },
  finance:   { name: '财经·理财' },
  game:      { name: '游戏·电竞' }, music: { name: '音乐·MV' }, travel: { name: '旅行·旅拍' },
}

export function getCategories() {
  return (Object.keys(CATEGORY_REGISTRY) as TemplateCategory[]).map((id) => ({
    id, name: CATEGORY_REGISTRY[id].name,
  }))
}

// 展示层的大分类分组（模板数据不变，只在侧栏两级折叠）
export const CATEGORY_GROUPS: Array<{ id: string; name: string; categories: TemplateCategory[] }> = [
  { id: 'letters',   name: '文字与情感', categories: ['minimal', 'simple', 'emotional', 'quotes', 'handdrawn', 'cute', 'music'] },
  { id: 'knowledge', name: '知识与商务', categories: ['knowledge', 'course', 'academic', 'business', 'magazine', 'video', 'sale', 'event', 'finance'] },
  { id: 'lifestyle', name: '生活方式', categories: ['food', 'sport', 'festival', 'film', 'health', 'parenting', 'pet', 'travel'] },
  { id: 'tech',      name: '科技与幻想', categories: ['tech', 'cyberpunk', 'scifi', 'pixel', 'acg', 'game'] },
  { id: 'humanities', name: '人文与自然', categories: ['chinese', 'retro', 'art', 'nature'] },
]

export function getCategoryGroups() {
  const used = new Set<TemplateCategory>(CATEGORY_GROUPS.flatMap(g => g.categories))
  const groups = CATEGORY_GROUPS
    .map(g => ({
      id: g.id, name: g.name,
      categories: g.categories.filter(c => c in CATEGORY_REGISTRY).map(c => ({ id: c, name: CATEGORY_REGISTRY[c].name })),
    }))
    .filter(g => g.categories.length)
  const rest = getCategories().filter(c => !used.has(c.id))
  if (rest.length) groups.push({ id: 'other', name: '其他', categories: rest })
  return groups
}

// 模板按需加载：lazy glob 只把「路径对应动态 import」映射打进首屏（177 个模板文件
// 约 3.7MB 不再进主包），loadTemplatesByCategory 只拉该分类目录下的文件，结果缓存、
// 并发去重；校验/顺序/warn 语义见 templateLoader.ts。
const modules = import.meta.glob<Record<string, unknown>>('./templates/*/*.ts')

const loader = createTemplateLoader({
  files: modules,
  categories: Object.keys(CATEGORY_REGISTRY),
})

/** 模板 id 对应源文件路径（供开发者面板提示去改哪个文件）；模板未加载时返回 null */
export function getTemplateSourcePath(id: string): string | null {
  return loader.getSourcePath(id)
}

export function loadTemplatesByCategory(cat: TemplateCategory): Promise<Template[]> {
  return loader.loadByCategory(cat)
}

export function loadAllTemplates(): Promise<Template[]> {
  return loader.loadAll()
}