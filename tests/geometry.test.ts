// tests/geometry.test.ts —— 锚点表与旋转视觉包围盒（src/utils/geometry.ts）
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ANCHOR_MAP, rotAABB } from '../src/utils/geometry'

const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) <= eps

describe('ANCHOR_MAP', () => {
  it('九宫格锚点齐全，中心锚点为 [-0.5, -0.5]', () => {
    assert.equal(Object.keys(ANCHOR_MAP).length, 9)
    assert.deepEqual(ANCHOR_MAP['top-left'], [0, 0])
    assert.deepEqual(ANCHOR_MAP['center-center'], [-0.5, -0.5])
    assert.deepEqual(ANCHOR_MAP['bottom-right'], [-1, -1])
  })
})

describe('rotAABB', () => {
  it('未旋转 + 默认 top-left 锚点：包围盒即布局盒', () => {
    assert.deepEqual(
      rotAABB({ x: 100, y: 50, width: 200, height: 100 }),
      { left: 100, right: 300, top: 50, bottom: 150, cx: 200, cy: 100 },
    )
  })

  it('center-center 锚点：x/y 是盒心', () => {
    const b = rotAABB({ x: 100, y: 50, width: 200, height: 100, anchor: 'center-center' })
    assert.deepEqual(b, { left: 0, right: 200, top: 0, bottom: 100, cx: 100, cy: 50 })
  })

  it('bottom-right 锚点：x/y 是右下角', () => {
    const b = rotAABB({ x: 100, y: 100, width: 40, height: 20, anchor: 'bottom-right' })
    assert.deepEqual(b, { left: 60, right: 100, top: 80, bottom: 100, cx: 80, cy: 90 })
  })

  it('旋转 90°：宽高互换，盒心不变', () => {
    const b = rotAABB({ x: 0, y: 0, width: 200, height: 100, rotation: 90 })
    assert.ok(near(b.right - b.left, 100, 1e-9))
    assert.ok(near(b.bottom - b.top, 200, 1e-9))
    assert.ok(near(b.cx, 100) && near(b.cy, 50))
  })

  it('旋转 45° 的正方形：包围盒边长为原边长 × √2', () => {
    const b = rotAABB({ x: 0, y: 0, width: 100, height: 100, rotation: 45 })
    assert.ok(near(b.right - b.left, 100 * Math.SQRT2, 1e-9))
    assert.ok(near(b.bottom - b.top, 100 * Math.SQRT2, 1e-9))
    assert.ok(near(b.cx, 50) && near(b.cy, 50))
  })

  it('旋转 180° 与未旋转包围盒一致', () => {
    const el = { x: 10, y: 20, width: 200, height: 100 }
    const a = rotAABB(el)
    const b = rotAABB({ ...el, rotation: 180 })
    for (const k of ['left', 'right', 'top', 'bottom', 'cx', 'cy'] as const) {
      assert.ok(near(a[k], b[k], 1e-9), k)
    }
  })

  it('字段缺失时按 0 兜底，不产生 NaN', () => {
    const b = rotAABB({})
    for (const v of Object.values(b)) assert.ok(Number.isFinite(v))
  })
})
