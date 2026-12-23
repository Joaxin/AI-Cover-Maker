// src/composables/useDeveloperVariant.ts
// DeveloperModal「批量变体」tab 的表单与批量提示词拼装（自 DeveloperModal.vue 纯搬移，行为不变）。
// 实例由 DeveloperModal 父级持有，切 tab 主题清单不丢。
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { Template } from '../types/types'
import { contractHeadLines, rulePackLines } from '../utils/promptPacks'
import { USER_TPL_LIMIT } from '../utils/userTemplates'
import { flashToast } from '../utils/flashToast'
import { copyText, flashCopied } from '../utils/clipboard'

export interface DeveloperVariantApi {
  varThemes: Ref<string>
  varExtra: Ref<string>
  varCopied: Ref<boolean>
  varThemesCount: ComputedRef<number>
  userTplRoom: ComputedRef<number>
  varOverRoom: ComputedRef<boolean>
  varChars: ComputedRef<number>
  copyVariant: () => Promise<void>
}

export function useDeveloperVariant(deps: {
  currentTemplate: () => Template | null
  userTemplates: () => Template[]
}): DeveloperVariantApi {
  // ===== 批量变体：当前模板为母版，只换文案/配色，产出 N 份 JSON 数组 =====
  const varThemes = ref('')
  const varExtra = ref('')
  const varCopied = ref(false)
  const varThemeList = computed(() => varThemes.value.split('\n').map(l => l.trim()).filter(Boolean))
  const varThemesCount = computed(() => varThemeList.value.length)
  const userTplRoom = computed(() => Math.max(0, USER_TPL_LIMIT - deps.userTemplates().length))
  const varOverRoom = computed(() => varThemesCount.value > userTplRoom.value)
  const varPrompt = computed(() => {
    const t = deps.currentTemplate()
    if (!t) return ''
    return [
      `基于下面的「母版模板」，为封面设计工具「cover-maker」生成 ${varThemesCount.value} 个批量变体，同一版式、不同主题，用作系列封面。`,
      '',
      '主题清单（按顺序，一行对应一个变体）：',
      ...varThemeList.value.map((s, i) => `${i + 1}. ${s}`),
      varExtra.value.trim() ? `附加要求：${varExtra.value.trim()}` : '',
      '',
      '不可变条款（每个变体都必须逐字照抄母版）：',
      `- elements 的数量、每个元素的 id、type、全部坐标/宽高/字号/字体/行高/透明度/zIndex/圆角、动画配置、canvas 尺寸——一个数字都不许改，也不许增删元素。`,
      '- 所有 { $t: \'colors.x\' } / { $t: \'fonts.x\' } token 引用结构保持不变，不得替换成硬编码值。',
      '',
      '每个变体只允许改这几处：',
      '1. id = 母版 id 追加 -v1 …-v' + varThemesCount.value + '（保持全库唯一）；name 按各自主题重写（10 字内）。',
      '2. 各 text 元素的 content：按各自主题改写文案，简体中文；每行新文案的字数不得超过原文案×1.1（超出会把文字挤出盒子和画布）；数字/金额保持与原文案相同的位数规模；禁用「最、第一、国家级、绝对」等广告法绝对化用语；涉及数据时在旁边保留或加上「示例数据」小字。',
      '3. tokens.colors 各键的 default 与 options、presets 每套 colors 的色值：按主题调性整体换配色，但键名、套数（恰好 4）与结构一律不动。注意母版若含内联 SVG 插画，其颜色写死在 src 里、不随配色变：各变体配色保持与插画同一色族，不要配出打架的底色。',
      '',
      ...contractHeadLines(`一个 JSON 数组：[ 变体1, 变体2, … ]，共 ${varThemesCount.value} 个完整模板对象`),
      '数组里每个对象都是完整模板，禁止用省略号、注释或「其余同上」偷懒；不确定就逐字照抄母版再改允许改的三处。',
      '下面的视觉主体规则在变体场景只用于理解母版主体与配色协调：主体元素与 src 仍属不可变条款，不要重画、不要替换。',
      '',
      ...rulePackLines(['visual', 'copy', 'color', 'antiAi']),
      '',
      '母版模板 JSON：',
      JSON.stringify(t)
    ].filter(l => l !== '').join('\n')
  })
  const varChars = computed(() => varPrompt.value.length)

  async function copyVariant() {
    if (!varThemesCount.value || !deps.currentTemplate()) return
    if (await copyText(varPrompt.value)) flashCopied(varCopied)
    else flashToast('复制失败：请手动选中内容再复制', 2600, 'alert-triangle')
  }

  return { varThemes, varExtra, varCopied, varThemesCount, userTplRoom, varOverRoom, varChars, copyVariant }
}
