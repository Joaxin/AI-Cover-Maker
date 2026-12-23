// tests/promptPacks.test.ts —— 提示词规则包组装（src/utils/promptPacks.ts + 克隆提示词注入）
// 钉住三件事：契约头恒在、不同 chip 注入不同规则包、注入长度可控。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ref } from 'vue'
import { CONTRACT_HEADER, buildRepairPrompt } from '../src/utils/importContract'
import { RULE_PACKS, contractHeadLines, packsForIntent, rulePackLines } from '../src/utils/promptPacks'
import { CLONE_PRESETS, useClonePrompt } from '../src/composables/useClonePrompt'

describe('contractHeadLines', () => {
  it('契约头恒含版本行与只输出 JSON 的要求', () => {
    const head = contractHeadLines('一个 JSON 对象').join('\n')
    assert.ok(head.includes(CONTRACT_HEADER))
    assert.ok(head.includes('只输出一个 JSON 对象'))
    assert.ok(head.includes('不要 markdown 代码围栏'))
  })

  it('数组形态的输出描述原样带入', () => {
    const head = contractHeadLines('一个 JSON 数组，共 3 个完整模板对象').join('\n')
    assert.ok(head.includes(CONTRACT_HEADER))
    assert.ok(head.includes('只输出一个 JSON 数组，共 3 个完整模板对象'))
  })
})

describe('rulePackLines', () => {
  it('去重且按 canonical 顺序输出，与传入顺序无关', () => {
    const a = rulePackLines(['antiAi', 'layout', 'antiAi']).join('\n')
    const b = rulePackLines(['layout', 'antiAi']).join('\n')
    assert.equal(a, b)
    assert.ok(a.indexOf(`【${RULE_PACKS.layout.title}】`) < a.indexOf(`【${RULE_PACKS.antiAi.title}】`))
  })

  it('反 AI 味清单含核心禁令且零 emoji', () => {
    const text = rulePackLines(['antiAi']).join('\n')
    for (const kw of ['紫蓝', '玻璃拟态', 'emoji', '居中堆叠', '过度圆角']) {
      assert.ok(text.includes(kw), `反 AI 味清单应提到「${kw}」`)
    }
    assert.ok(!/\p{Extended_Pictographic}/u.test(text), '规则包文本不得含 emoji')
  })

  it('全部规则包拼起来长度可控（注入不淹没模板 JSON）', () => {
    const all = rulePackLines(['layout', 'visual', 'color', 'copy', 'antiAi', 'repair']).join('\n')
    assert.ok(all.length < 2300, `全包长度 ${all.length} 应 < 2300`)
    const single = rulePackLines(['antiAi']).join('\n')
    assert.ok(single.length < 600, `反 AI 味单包长度 ${single.length} 应 < 600`)
    const visual = rulePackLines(['visual']).join('\n')
    assert.ok(visual.length < 900, `视觉主体单包长度 ${visual.length} 应 < 900`)
  })

  it('视觉主体包讲清 SVG 通道与简陋红线', () => {
    const text = rulePackLines(['visual']).join('\n')
    for (const kw of ['可辨认的视觉主体', 'data URI', '%23', '三层', '10–60KB', '不做教学', '同一色族']) {
      assert.ok(text.includes(kw), `视觉主体包应提到「${kw}」`)
    }
    assert.ok(!/\p{Extended_Pictographic}/u.test(text), '视觉主体包不得含 emoji')
  })
})

describe('packsForIntent', () => {
  it('按关键词推断，否定分句不误判，反 AI 味恒带', () => {
    assert.deepEqual(packsForIntent('只换配色，版式不动'), ['color', 'antiAi'])
    assert.deepEqual(packsForIntent('重写标题文案'), ['copy', 'antiAi'])
    assert.deepEqual(packsForIntent('美化版式，拉开层级'), ['layout', 'antiAi'])
    assert.deepEqual(packsForIntent('换个主题'), ['antiAi'])
    assert.deepEqual(packsForIntent('画一个 SVG 视觉主体'), ['visual', 'antiAi'])
  })
})

describe('克隆提示词规则包注入', () => {
  const fakeTpl = {
    id: 'demo', name: '示例',
    canvas: { virtualWidth: 1080, virtualHeight: 1080 },
    elements: [{ id: 'title', type: 'text', content: '标题' }],
  }
  function buildWith(intent: string): string {
    const api = useClonePrompt({ displayTemplate: ref(fakeTpl as any) })
    api.cloneIntent.value = intent
    return api.buildClonePrompt()
  }

  it('每个 chip 都带契约头与反 AI 味清单', () => {
    for (const preset of CLONE_PRESETS) {
      const prompt = buildWith(preset.text)
      assert.ok(prompt.includes(CONTRACT_HEADER), `${preset.chip} 应含契约头`)
      assert.ok(prompt.includes(`【${RULE_PACKS.antiAi.title}】`), `${preset.chip} 应含反 AI 味清单`)
      assert.ok(prompt.includes(preset.text), `${preset.chip} 修改要求原样带入`)
    }
  })

  it('不同 chip 注入不同规则包', () => {
    const byChip = new Map(CLONE_PRESETS.map(p => [p.chip, buildWith(p.text)]))
    const beautify = byChip.get('美化版式')!
    const rewrite = byChip.get('重写文案')!
    const recolor = byChip.get('换配色')!
    assert.ok(beautify.includes(`【${RULE_PACKS.layout.title}】`))
    assert.ok(!rewrite.includes(`【${RULE_PACKS.layout.title}】`), '重写文案不带版式包')
    assert.ok(rewrite.includes(`【${RULE_PACKS.copy.title}】`))
    assert.ok(!recolor.includes(`【${RULE_PACKS.copy.title}】`), '换配色不带文案包')
    assert.ok(recolor.includes(`【${RULE_PACKS.color.title}】`))
    assert.ok(!rewrite.includes(`【${RULE_PACKS.color.title}】`), '重写文案不带配色包')
    const draw = byChip.get('画视觉主体')!
    assert.ok(draw.includes(`【${RULE_PACKS.visual.title}】`), '画视觉主体带视觉包')
    assert.ok(draw.includes('src 必须换成你新画的内联 SVG'), '画视觉主体放行一个 src 例外')
    assert.ok(!rewrite.includes('src 必须换成'), '其它 chip 不放行 src 改写')
  })

  it('自定义意图按关键词注入，默认意图也带契约头与反 AI 味', () => {
    const custom = buildWith('只换配色，版式不动')
    assert.ok(custom.includes(`【${RULE_PACKS.color.title}】`))
    assert.ok(!custom.includes(`【${RULE_PACKS.layout.title}】`))
    const dflt = buildWith('')
    assert.ok(dflt.includes(CONTRACT_HEADER))
    assert.ok(dflt.includes(`【${RULE_PACKS.antiAi.title}】`))
  })
})

describe('修复提示词组装', () => {
  it('契约头 + 修复规则包，不带风格类规则包', () => {
    const prompt = buildRepairPrompt(['原因一'], '{"bad":true}')
    assert.ok(prompt.includes(CONTRACT_HEADER))
    assert.ok(prompt.includes(`【${RULE_PACKS.repair.title}】`))
    assert.ok(!prompt.includes(`【${RULE_PACKS.antiAi.title}】`), '修复只修错，不注入风格清单')
    assert.ok(!prompt.includes(`【${RULE_PACKS.layout.title}】`))
  })
})
