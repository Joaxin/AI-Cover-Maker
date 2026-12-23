// tests/templateIO.test.ts —— Design JSON 导入校验契约（src/utils/templateIO.ts）
// 钉住功能契约：合法 StyleValue 不误拒、非法字段明确报错且一次收集、
// schemaVersion 缺省迁移 / 未来版本拒绝。不钉具体错误文案。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { parseTemplateJson, validateTemplateShape } from '../src/utils/templateIO'

function makeDesign(): any {
  return {
    id: 'test-design',
    name: '测试设计',
    category: 'minimal',
    canvas: { defaultWidth: 1200, defaultHeight: 630, backgroundColor: { $t: 'colors.bg' } },
    tokens: {
      colors: { bg: { label: '背景', default: '#ffffff', options: ['#ffffff', '#000000'] } },
    },
    elements: [
      {
        id: 'title', type: 'text', content: '标题', anchor: 'center-center',
        x: 100, y: 80, width: 1000, height: 120, fontSize: 64,
      },
    ],
  }
}

const parse = (obj: any) => parseTemplateJson(JSON.stringify(obj))

describe('parseTemplateJson 导入契约', () => {
  it('合法设计通过，缺省 schemaVersion 迁移补齐版本与尺寸对', () => {
    const r = parse(makeDesign())
    assert.ok(r.success)
    if (r.success) {
      assert.equal(r.data.schemaVersion, 1)
      assert.equal(r.data.canvas.virtualWidth, 1200)
      assert.equal(r.data.thumbnail, '')
    }
  })

  it('几何/字号等数字字段接受 $random，颜色接受 $t，不误拒合法设计', () => {
    const d = makeDesign()
    d.elements[0].x = { $random: { type: 'range', min: 40, max: 160 } }
    d.elements[0].fontSize = { $random: { type: 'choice', options: [48, 64, 80] } }
    d.elements[0].color = { $t: 'colors.bg' }
    assert.ok(parse(d).success)
  })

  it('未注册 category 明确报错', () => {
    const d = makeDesign()
    d.category = 'no-such-category'
    const r = parse(d)
    assert.ok(!r.success && r.errors.some((e) => e.includes('category')))
  })

  it('非法 anchor 明确报错而不是导入后渲染崩溃', () => {
    const d = makeDesign()
    d.elements[0].anchor = 'middle'
    const r = parse(d)
    assert.ok(!r.success && r.errors.some((e) => e.includes('anchor')))
  })

  it('未来 schemaVersion 明确拒绝', () => {
    const d = makeDesign()
    d.schemaVersion = 999
    const r = parse(d)
    assert.ok(!r.success && r.errors.some((e) => e.includes('schemaVersion')))
  })

  it('$t 引用不存在的 token 报错', () => {
    const d = makeDesign()
    d.elements[0].color = { $t: 'colors.nope' }
    assert.ok(!parse(d).success)
  })

  it('opacity 百分数写法与缺失几何字段报错', () => {
    const d = makeDesign()
    d.elements[0].opacity = 80
    delete d.elements[0].width
    const r = parse(d)
    assert.ok(!r.success)
    if (!r.success) assert.ok(r.errors.length >= 2)
  })

  it('多处错误一次收集，不只报第一处', () => {
    const d = makeDesign()
    d.category = 'nope'
    d.elements[0].anchor = 'middle'
    d.elements[0].animation = { name: 'no-such-anim', duration: -1 }
    const errs = validateTemplateShape(d)
    assert.ok(errs.length >= 3)
  })

  it('裸 RandomDescriptor（无 $random 包裹）报错并提示正确写法', () => {
    const d = makeDesign()
    d.elements[0].x = { type: 'range', min: 0, max: 10 }
    assert.ok(!parse(d).success)
  })
})
