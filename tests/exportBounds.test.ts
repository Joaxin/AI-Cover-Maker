// tests/exportBounds.test.ts —— 导出尺寸硬边界（src/utils/exportBounds.ts）
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_SIDE,
  MAX_AREA,
  MAX_EXPORT_PIXELS,
  clampDesignSize,
  clampExportScale,
} from '../src/utils/exportBounds'

describe('clampDesignSize', () => {
  it('常规尺寸原样通过，不标记 clamped', () => {
    assert.deepEqual(clampDesignSize(1200, 630), { w: 1200, h: 630, clamped: false })
    assert.deepEqual(clampDesignSize(3840, 2160), { w: 3840, h: 2160, clamped: false })
  })

  it('单边超 MAX_SIDE 时等比压回，保住宽高比', () => {
    const r = clampDesignSize(16000, 9000)
    assert.equal(r.clamped, true)
    assert.ok(r.w <= MAX_SIDE && r.h <= MAX_SIDE)
    assert.ok(r.w * r.h <= MAX_AREA)
    assert.ok(Math.abs(r.w / r.h - 16000 / 9000) < 0.01)
  })

  it('单边未超但面积超 MAX_AREA 时压回面积上限内', () => {
    const r = clampDesignSize(MAX_SIDE, MAX_SIDE) // 64MP > 40MP
    assert.equal(r.clamped, true)
    assert.ok(r.w * r.h <= MAX_AREA)
    assert.equal(r.w, r.h) // 正方形压完仍是正方形
  })

  it('非法/零尺寸至少兜底为 1px，不产生 0 或 NaN', () => {
    for (const [w, h] of [[0, 0], [NaN, 100], [-5, -5]] as const) {
      const r = clampDesignSize(w, h)
      assert.ok(Number.isFinite(r.w) && r.w >= 1)
      assert.ok(Number.isFinite(r.h) && r.h >= 1)
    }
  })
})

describe('clampExportScale', () => {
  it('导出像素未超上限时倍率原样通过', () => {
    assert.deepEqual(clampExportScale(1200, 630, 2), { scale: 2, clamped: false })
    assert.deepEqual(clampExportScale(1200, 630, 1), { scale: 1, clamped: false })
  })

  it('大设计 × 高倍率超上限时压低倍率，导出像素不超 MAX_EXPORT_PIXELS', () => {
    const r = clampExportScale(8000, 5000, 3) // 40MP × 9 = 360MP
    assert.equal(r.clamped, true)
    assert.ok(r.scale < 3)
    assert.ok(8000 * r.scale * (5000 * r.scale) <= MAX_EXPORT_PIXELS)
  })

  it('非法倍率（0 / NaN）兜底为 1', () => {
    assert.equal(clampExportScale(1200, 630, 0).scale, 1)
    assert.equal(clampExportScale(1200, 630, NaN).scale, 1)
  })

  // 设计本身已超 MAX_EXPORT_PIXELS 时倍率须能压到 1 以下并标记 clamped，
  // 否则「兜底」后导出缓冲仍超上限。
  it('设计本身超导出上限时压到上限内并标记 clamped', () => {
    const r = clampExportScale(20000, 20000, 1)
    assert.ok(r.clamped)
    assert.ok(20000 * r.scale * (20000 * r.scale) <= MAX_EXPORT_PIXELS)
  })

  it('小于 1 的倍率原样保留', () => {
    const r = clampExportScale(1200, 630, 0.5)
    assert.equal(r.scale, 0.5)
    assert.equal(r.clamped, false)
  })
})
