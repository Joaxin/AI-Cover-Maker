// tests/resolver.test.ts —— 模板解析基本行为（src/core/engine/resolver.ts）
// 只钉基本解析语义（token / $random / overrides / 旋转归一），不钉内部实现细节。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { resolveTemplate } from '../src/core/engine/resolver'
import type { Template } from '../src/types/types'

function makeTemplate(): Template {
  return {
    id: 'test-tpl',
    name: '测试模板',
    category: 'minimal',
    thumbnail: '',
    canvas: {
      virtualWidth: 1200,
      virtualHeight: 630,
      defaultWidth: 1200,
      defaultHeight: 630,
      backgroundColor: { $t: 'colors.bg' },
    },
    tokens: {
      colors: { bg: { label: '背景', default: '#ffffff', options: ['#ffffff', '#000000'] } },
      fonts: {},
    },
    elements: [
      {
        id: 'title', type: 'text', x: 10, y: 20, width: 300, height: 60,
        content: '标题', color: { $t: 'colors.bg' },
        fontSize: { $random: { type: 'range', min: 20, max: 40, step: 2 } },
        rotation: 270,
      },
      {
        id: 'box', type: 'shape', x: 0, y: 0, width: 100, height: 100,
        fill: { $random: { type: 'color', palette: ['#111111', '#222222', '#333333'] } },
        shadow: { offsetX: 1, offsetY: 2, blur: 3, color: '#000000' },
      },
      { id: 'gone', type: 'shape', x: 0, y: 0, width: 10, height: 10, fill: '#ff0000' },
    ],
  }
}

describe('resolveTemplate', () => {
  it('$t token 解析为 tokens 表里的默认值（画布与元素都生效）', () => {
    const r = resolveTemplate(makeTemplate(), 42)
    assert.equal(r.canvas.backgroundColor, '#ffffff')
    assert.equal(r.elements[0].color, '#ffffff')
  })

  it('overrides.tokens 覆盖 token 默认值', () => {
    const r = resolveTemplate(makeTemplate(), 42, { tokens: { 'colors.bg': '#000000' } })
    assert.equal(r.canvas.backgroundColor, '#000000')
    assert.equal(r.elements[0].color, '#000000')
  })

  it('同 seed 解析结果完全一致（数字与字符串 seed 都是）', () => {
    assert.deepEqual(resolveTemplate(makeTemplate(), 42), resolveTemplate(makeTemplate(), 42))
    assert.deepEqual(
      resolveTemplate(makeTemplate(), 'seed-a'),
      resolveTemplate(makeTemplate(), 'seed-a'),
    )
  })

  it('$random range 落在 [min, max] 内且按 step 对齐；color 取自调色板', () => {
    for (const seed of [1, 2, 3, 42, 999]) {
      const r = resolveTemplate(makeTemplate(), seed)
      const fs = r.elements[0].fontSize as number
      assert.ok(fs >= 20 && fs <= 40, `fontSize=${fs}`)
      assert.equal((fs - 20) % 2, 0)
      assert.ok(['#111111', '#222222', '#333333'].includes(r.elements[1].fill as string))
    }
  })

  it('$random choice 取自 options', () => {
    const tpl = makeTemplate()
    tpl.elements = [{
      id: 'pick', type: 'text', x: 0, y: 0, width: 100, height: 40,
      content: { $random: { type: 'choice', options: ['甲', '乙', '丙'] } },
    }]
    for (const seed of [1, 2, 3, 4, 5]) {
      assert.ok(['甲', '乙', '丙'].includes(resolveTemplate(tpl, seed).elements[0].content as string))
    }
  })

  it('rotation 归一到 [-180, 180)', () => {
    assert.equal(resolveTemplate(makeTemplate(), 42).elements[0].rotation, -90) // 270 → -90
    const tpl = makeTemplate()
    tpl.elements = [{ id: 'e', type: 'shape', x: 0, y: 0, width: 10, height: 10, rotation: 180 }]
    assert.equal(resolveTemplate(tpl, 1).elements[0].rotation, -180)
  })

  it('结构性 overrides：deleted 剔除、locked 标记、order 定 zIndex', () => {
    const r = resolveTemplate(makeTemplate(), 42, {
      deleted: ['gone'],
      locked: ['title'],
      order: ['box', 'title'],
    })
    assert.deepEqual(r.elements.map(e => e.id), ['title', 'box'])
    assert.equal(r.elements[0].locked, true)
    assert.equal(r.elements[0].zIndex, 1)
    assert.equal(r.elements[1].zIndex, 0)
  })

  it('元素级 overrides：position / color 按元素类型落位', () => {
    const r = resolveTemplate(makeTemplate(), 42, {
      elements: {
        title: { position: { x: 99 }, color: '#abcdef' },
        box: { color: '#123456' },
      },
    })
    assert.equal(r.elements[0].x, 99)
    assert.equal(r.elements[0].y, 20) // 未覆盖的轴保持原值
    assert.equal(r.elements[0].color, '#abcdef') // text → color
    assert.equal(r.elements[1].fill, '#123456') // shape → fill
  })

  it('added 元素追加进结果', () => {
    const r = resolveTemplate(makeTemplate(), 42, {
      added: [{ id: 'extra', type: 'shape', x: 5, y: 5, width: 10, height: 10, fill: '#00ff00' }],
    })
    assert.ok(r.elements.some(e => e.id === 'extra'))
  })

  it('不修改传入的原模板', () => {
    const tpl = makeTemplate()
    const before = JSON.stringify(tpl)
    resolveTemplate(tpl, 42, { deleted: ['gone'], tokens: { 'colors.bg': '#000000' } })
    assert.equal(JSON.stringify(tpl), before)
  })

  it('缺失的 token 路径解析为 undefined（并告警），不抛错', () => {
    const tpl = makeTemplate()
    tpl.elements = [{
      id: 'x', type: 'text', x: 0, y: 0, width: 10, height: 10,
      content: 'c', color: { $t: 'colors.nope' },
    }]
    const origWarn = console.warn
    console.warn = () => {}
    try {
      assert.equal(resolveTemplate(tpl, 1).elements[0].color, undefined)
    } finally {
      console.warn = origWarn
    }
  })
})

describe('resolveTemplate 基础结果缓存（性能 Round2 #10）', () => {
  it('同输入连调结果深等价，且元素/画布不是同一对象（浅拷贝隔离）', () => {
    const tpl = makeTemplate()
    const a = resolveTemplate(tpl, 42, { elements: { title: { x: 1 } } })
    const b = resolveTemplate(tpl, 42, { elements: { title: { x: 1 } } })
    assert.deepEqual(a, b)
    assert.notEqual(a.elements[0], b.elements[0])
    assert.notEqual(a.canvas, b.canvas)
    assert.notEqual(a.elements, b.elements)
  })

  it('改 override 不污染：先带覆盖解析、再无覆盖解析回到原值，模板源不变', () => {
    const tpl = makeTemplate()
    const before = JSON.stringify(tpl)
    const moved = resolveTemplate(tpl, 42, {
      elements: { title: { x: 999, rotation: 270, color: '#abcdef' } },
      locked: ['title'],
      order: ['box', 'gone', 'title'],
    })
    assert.equal(moved.elements[0].x, 999)
    assert.equal(moved.elements[0].rotation, -90) // 覆盖写入的 270 同样归一
    const plain = resolveTemplate(tpl, 42)
    assert.equal(plain.elements[0].x, 10)
    assert.equal(plain.elements[0].rotation, -90) // 模板 270 归一
    assert.equal(plain.elements[0].color, '#ffffff')
    assert.equal(plain.elements[0].locked, undefined)
    assert.equal(plain.elements[0].zIndex, undefined)
    assert.equal(JSON.stringify(tpl), before)
  })

  it('改解析结果不污染缓存与模板源（元素顶层字段、画布、元数据）', () => {
    const tpl = makeTemplate()
    const r1 = resolveTemplate(tpl, 42)
    r1.elements[0].x = -777
    r1.canvas.backgroundColor = '#polluted'
    ;(r1 as any).tokens.colors.bg.default = '#polluted'
    const r2 = resolveTemplate(tpl, 42)
    assert.equal(r2.elements[0].x, 10)
    assert.equal(r2.canvas.backgroundColor, '#ffffff')
    assert.equal((r2 as any).tokens.colors.bg.default, '#ffffff')
    assert.equal(tpl.tokens?.colors?.bg.default, '#ffffff')
  })

  it('token 覆盖变化失效：改色后解析跟随，撤回后回到默认', () => {
    const tpl = makeTemplate()
    assert.equal(resolveTemplate(tpl, 42).canvas.backgroundColor, '#ffffff')
    assert.equal(
      resolveTemplate(tpl, 42, { tokens: { 'colors.bg': '#000000' } }).canvas.backgroundColor,
      '#000000',
    )
    assert.equal(resolveTemplate(tpl, 42).canvas.backgroundColor, '#ffffff')
  })

  it('seed 变化失效：不同 seed 的 $random 结果各自稳定、互不串扰', () => {
    const tpl = makeTemplate()
    const a1 = resolveTemplate(tpl, 1).elements[0].fontSize
    const b1 = resolveTemplate(tpl, 2).elements[0].fontSize
    assert.equal(resolveTemplate(tpl, 1).elements[0].fontSize, a1)
    assert.equal(resolveTemplate(tpl, 2).elements[0].fontSize, b1)
    // 字符串 seed 与其哈希数值 seed 等价（缓存键按数值 seed）
    assert.deepEqual(resolveTemplate(tpl, 'seed-a'), resolveTemplate(tpl, 'seed-a'))
  })

  it('deleted 变化失效且 $random 消耗顺序与无缓存一致（删首元素后后续随机值前移）', () => {
    const tpl = makeTemplate()
    const full = resolveTemplate(tpl, 42)
    const cut = resolveTemplate(tpl, 42, { deleted: ['title'] })
    assert.deepEqual(cut.elements.map(e => e.id), ['box', 'gone'])
    // box 的 fill 是 title 的 fontSize 之后第二个随机消耗；删掉 title 后它吃到第一个随机数，
    // 必须与「全新模板只含 box」同 seed 的结果一致，证明缓存没有把全量序列错套过来
    const onlyBox = makeTemplate()
    onlyBox.elements = onlyBox.elements.filter(e => e.id !== 'title')
    assert.equal(cut.elements[0].fill, resolveTemplate(onlyBox, 42).elements[0].fill)
    // 再回到无删除，结果仍是最初的全量序列
    assert.deepEqual(resolveTemplate(tpl, 42), full)
  })

  it('added 含 $random/$t 时接续基础 PRNG 序列且可重复', () => {
    const tpl = makeTemplate()
    const ov = {
      tokens: { 'colors.bg': '#000000' },
      added: [
        { id: 'extra', type: 'shape' as const, x: 5, y: 5, width: 10, height: 10, fill: { $random: { type: 'color' as const, palette: ['#111111', '#222222', '#333333'] } } as any },
        { id: 'extra2', type: 'text' as const, x: 0, y: 0, width: 10, height: 10, content: 'x', color: { $t: 'colors.bg' } as any },
      ],
    }
    const a = resolveTemplate(tpl, 42, ov as any)
    const b = resolveTemplate(tpl, 42, ov as any)
    assert.deepEqual(a, b)
    assert.ok(['#111111', '#222222', '#333333'].includes(a.elements[3].fill as string))
    assert.equal(a.elements[4].color, '#000000')
  })

  it('模板元素 undefined 键按旧 JSON 克隆语义丢弃（helper 产出的 animation.iterationCount 等）', () => {
    const tpl = makeTemplate()
    ;(tpl.elements[0] as any).animation = { name: 'fadeIn', duration: 100, delay: 0, iterationCount: undefined }
    ;(tpl.elements[0] as any).opacity = undefined
    const r = resolveTemplate(tpl, 42)
    assert.equal('iterationCount' in (r.elements[0] as any).animation, false)
    assert.equal('opacity' in r.elements[0], false)
  })

  it('模板结构被替换（elements 数组换新）时缓存失效', () => {
    const tpl = makeTemplate()
    assert.equal(resolveTemplate(tpl, 42).elements[0].x, 10)
    tpl.elements = tpl.elements.map(e => (e.id === 'title' ? { ...e, x: 555 } : e))
    assert.equal(resolveTemplate(tpl, 42).elements[0].x, 555)
  })
})
