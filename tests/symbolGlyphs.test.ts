// tests/symbolGlyphs.test.ts —— 文案符号分段解析（src/utils/symbolGlyphs.ts）
// 画布展示态靠它把 ★→✓♡ 换成内联 SVG；Design JSON/文案编辑不经此路，保持原文。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { segmentSymbols, hasSymbols, isSymbolChar } from '../src/utils/symbolGlyphs'

const kinds = (text: string) => segmentSymbols(text).map((s) => (s.type === 'text' ? `t:${s.text}` : `${s.type}:${s.char}`))

describe('segmentSymbols', () => {
  it('无符号文案返回单段原文（渲染层走纯文本节点，与改造前一致）', () => {
    assert.deepEqual(segmentSymbols('今日份元气 · VOL.12 …'), [{ type: 'text', text: '今日份元气 · VOL.12 …' }])
    assert.deepEqual(segmentSymbols(''), [])
    assert.equal(hasSymbols('普通文案 · 间隔点不算'), false)
  })

  it('符号与文字交错切分，空格/换行原样保留在文本段', () => {
    assert.deepEqual(kinds('难度 ★★☆\n✓ 完成 →'), [
      't:难度 ', 'glyph:★', 'glyph:★', 'glyph:☆', 't:\n', 'glyph:✓', 't: 完成 ', 'glyph:→',
    ])
  })

  it('整段只有符号时逐个成段（评分星、装饰心）', () => {
    assert.deepEqual(kinds('♥♥♡'), ['glyph:♥', 'glyph:♥', 'glyph:♡'])
  })

  it('①–⑩ 走带圈数字段，digit 为对应阿拉伯数字', () => {
    const segs = segmentSymbols('① 数学 ⑩ 英语')
    assert.deepEqual(segs[0], { type: 'circled', char: '①', digit: '1' })
    assert.deepEqual(segs[2], { type: 'circled', char: '⑩', digit: '10' })
  })

  it('❤️/⭐️ 的变体选择符 U+FE0F 被吃掉，不留孤儿字符', () => {
    assert.deepEqual(kinds('爱❤️你⭐️'), ['t:爱', 'glyph:❤', 't:你', 'glyph:⭐'])
  })

  it('刻意保留的字符不转换：中点/省略号/数学/方块纹理/颜文字', () => {
    for (const ch of ['·', '…', '−', '≤', '∫', '∞', '█', '▓', '░', '▮', '◕', '⌒', '⊃']) {
      assert.equal(isSymbolChar(ch), false, ch)
    }
    assert.deepEqual(kinds('(⌒▽⌒)⊃♡'), ['t:(⌒', 'glyph:▽', 't:⌒)⊃', 'glyph:♡'])
  })

  it('任务清单符号全覆盖', () => {
    for (const ch of '★☆✓✔✗✕✦♡♥♪♫▲▼●○◆■✱✳→←↑↓↔⇒') {
      assert.equal(isSymbolChar(ch), true, ch)
    }
  })
})
