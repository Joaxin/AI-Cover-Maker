// tests/prng.test.ts —— 确定性 PRNG（src/core/engine/prng.ts）
// 模板的随机排版靠 seed 复现，算法输出一旦漂移所有存量模板版式都会变，
// 故这里用黄金值钉住序列：改算法前请先意识到这层影响。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createPRNG, hashStringToSeed } from '../src/core/engine/prng'

describe('createPRNG', () => {
  it('同 seed 产生完全相同的序列（黄金值）', () => {
    const a = createPRNG(42)
    const b = createPRNG(42)
    const seqA = [a(), a(), a()]
    const seqB = [b(), b(), b()]
    assert.deepEqual(seqA, seqB)
    assert.deepEqual(seqA, [0.6011037519201636, 0.44829055899754167, 0.8524657934904099])
  })

  it('不同 seed 产生不同序列', () => {
    assert.notEqual(createPRNG(1)(), createPRNG(2)())
  })

  it('输出恒在 [0, 1) 且分布大致均匀', () => {
    const next = createPRNG(20261222)
    let sum = 0
    const n = 10000
    for (let i = 0; i < n; i++) {
      const v = next()
      assert.ok(v >= 0 && v < 1)
      sum += v
    }
    assert.ok(Math.abs(sum / n - 0.5) < 0.02)
  })
})

describe('hashStringToSeed', () => {
  it('同字符串同 seed（黄金值），结果为 32 位无符号整数', () => {
    assert.equal(hashStringToSeed('cover'), hashStringToSeed('cover'))
    assert.equal(hashStringToSeed('cover'), 2920814132)
    const s = hashStringToSeed('封面工厂')
    assert.ok(Number.isInteger(s) && s >= 0 && s <= 0xffffffff)
  })

  it('不同字符串（大概率）不同 seed', () => {
    assert.notEqual(hashStringToSeed('a'), hashStringToSeed('b'))
    assert.notEqual(hashStringToSeed(''), hashStringToSeed('a'))
  })
})
