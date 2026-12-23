// src/composables/useDeveloperGenerate.ts
// DeveloperModal「场景生成」tab 的表单与提示词拼装（自 DeveloperModal.vue 纯搬移，行为不变）；
// 规范全文经 deps 注入（useDeveloperPrompt 的 displayPrompt）。实例由父级持有，切 tab 表单不丢。
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import { contractHeadLines, rulePackLines } from '../utils/promptPacks'
import { flashToast } from '../utils/flashToast'
import { copyText, flashCopied } from '../utils/clipboard'

export interface DeveloperGenerateApi {
  genScene: Ref<string>
  genKeywords: Ref<string>
  genImages: Ref<string>
  genExtra: Ref<string>
  genSource: Ref<string>
  genCopied: Ref<boolean>
  genImagesCount: ComputedRef<number>
  genHasContent: ComputedRef<boolean>
  genChars: ComputedRef<number>
  copyGenerate: () => Promise<void>
}

export function useDeveloperGenerate(deps: {
  promptReady: () => boolean
  displayPrompt: () => string
}): DeveloperGenerateApi {
  // ===== 场景生成：多图 + 关键词 + 场景生成精确模板提示词（规范复用「反推」那份真值） =====
  const genScene = ref('')
  const genKeywords = ref('')
  const genImages = ref('')
  const genExtra = ref('')
  const genSource = ref('')
  const genCopied = ref(false)
  const genImageList = computed(() => genImages.value.split('\n').map(l => l.trim()).filter(Boolean))
  const genImagesCount = computed(() => genImageList.value.length)
  const genHasContent = computed(() => !!(genScene.value.trim() || genKeywords.value.trim() || genSource.value.trim()) && deps.promptReady())
  const genPrompt = computed(() => {
    const imgLines = genImageList.value.length
      ? genImageList.value.map((l, i) => `图${i + 1}：${l}`).join('\n')
      : '（用户没有逐张说明，请按其在对话中附上的图片内容自行归类使用）'
    const src = genSource.value.trim()
    const srcBlock = src ? [
      '素材文案（封面文案的唯一事实来源，截断于此的上文以我贴的完整内容为准）：',
      src.length > 20_000 ? src.slice(0, 20_000) + '\n…（过长截断于此）' : src,
      '文案提炼规则：标题/副标题/要点条目必须从上面素材中提炼（可改写得更短更抓人，但不得编造素材里没有的事实、数字、承诺）。',
      ''
    ] : []
    return [
      '请结合我在对话里附上的图片（如有）与下面的素材，为封面设计工具「cover-maker」生成一个可直接导入的模板 JSON。',
      '',
      '我的需求：',
      `- 目标场景：${genScene.value.trim() || '（未填写，按图片内容推断最合适的发布场景）'}`,
      `- 关键词：${genKeywords.value.trim() || '（未填写）'}`,
      genExtra.value.trim() ? `- 附加要求：${genExtra.value.trim()}` : '',
      '',
      `我附上的图片共 ${genImageList.value.length || '?'} 张，各自用途：`,
      imgLines,
      '',
      ...srcBlock,
      '图片使用规则：用户附上的图片本身不会进入 JSON。请按上面清单理解每张图的用途，为每一个真图位生成一个真正的 type:"image" 元素，src 放一张同比例的「虚线边框 + 中灰底 + 用途标注文字」占位 SVG（data URI，# 一律写 %23），并给元素起自解释的 id；我导入后选中该图片元素，用「替换图片（上传）」或素材库把真图灌进去。请根据图片内容提取配色（主色/辅色写进 tokens）、主题词（写进文案）与版式气质，而不是照抄图片像素。没有真图位的封面不许只靠排版撑场面：按下面的视觉主体规则亲手画一幅内联 SVG 插画作主体，成品导入即可用，不留占位框。',
      '',
      ...contractHeadLines('一个 JSON 对象'),
      '严格遵循下面的完整规范：字段结构、token 引用、presets 恰好 4 套、动画名白名单、排版红线（行宽/盒高计算）都以规范为准。',
      '模板 id 用英文短横线小写、不与常见模板撞名；文案用简体中文、贴合目标场景，禁止生成夸大疗效/收益/绝对化用语；若场景涉及数据展示，数字旁加「示例数据」小字免责标注。',
      '',
      ...rulePackLines(['layout', 'visual', 'color', 'copy', 'antiAi']),
      '',
      '完整规范：',
      deps.displayPrompt() || ''
    ].filter(l => l !== null).join('\n')
  })
  const genChars = computed(() => genPrompt.value.length)

  async function copyGenerate() {
    if (!genHasContent.value) return
    if (await copyText(genPrompt.value)) flashCopied(genCopied)
    else flashToast('复制失败：请手动选中内容再复制', 2600, 'alert-triangle')
  }

  return { genScene, genKeywords, genImages, genExtra, genSource, genCopied, genImagesCount, genHasContent, genChars, copyGenerate }
}
