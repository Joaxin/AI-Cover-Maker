// tests/sizePresets.test.ts —— 尺寸预设（src/utils/sizePresets.ts）
// 钉住：场景名下拉、博客/OG 与 GitHub 平台尺寸、比例换算不破坏既有口径。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  PLATFORM_SIZES,
  RATIO_OPTIONS,
  platformSizeLabel,
  ratioFromSize,
  ratioLabel,
  sizeForRatioValue,
} from '../src/utils/sizePresets'

describe('RATIO_OPTIONS 场景名', () => {
  it('比例下拉带场景名，含公众号 21:9 / 小红书 3:4 / B站 16:9', () => {
    const labels = RATIO_OPTIONS.map(o => o.label)
    for (const expected of ['公众号封面 21:9', '小红书竖版 3:4', 'B站封面 16:9', '博客横幅 2:1']) {
      assert.ok(labels.includes(expected), `应含「${expected}」`)
    }
    assert.equal(RATIO_OPTIONS[RATIO_OPTIONS.length - 1].value, 'custom')
  })

  it('既有比例值全部保留（草稿/历史兼容）', () => {
    const values = RATIO_OPTIONS.map(o => o.value)
    for (const v of ['1:1', '4:3', '3:4', '4:5', '16:9', '9:16', 'custom']) {
      assert.ok(values.includes(v), `应保留 ${v}`)
    }
  })
})

describe('PLATFORM_SIZES', () => {
  it('补齐博客/OG 1200×630 与 GitHub 1280×640', () => {
    const og = PLATFORM_SIZES.find(p => p.w === 1200 && p.h === 630)
    const gh = PLATFORM_SIZES.find(p => p.w === 1280 && p.h === 640)
    assert.ok(og && og.name.includes('OG'))
    assert.ok(gh && gh.name.includes('GitHub'))
  })

  it('既有平台尺寸像素不变，下拉文案含场景名与像素', () => {
    const byName = new Map(PLATFORM_SIZES.map(p => [p.name, p]))
    assert.deepEqual([byName.get('小红书竖版')!.w, byName.get('小红书竖版')!.h], [1242, 1656])
    assert.deepEqual([byName.get('B站封面')!.w, byName.get('B站封面')!.h], [2560, 1440])
    assert.deepEqual([byName.get('公众号头图')!.w, byName.get('公众号头图')!.h], [900, 383])
    assert.equal(platformSizeLabel(byName.get('GitHub 社交预览')!), 'GitHub 社交预览 2:1 · 1280×640')
  })
})

describe('ratioFromSize / sizeForRatioValue', () => {
  it('模板原生尺寸反推与既有口径一致', () => {
    assert.equal(ratioFromSize(1080, 1350), '4:5')
    assert.equal(ratioFromSize(1080, 1080), '1:1')
    assert.equal(ratioFromSize(1920, 1080), '16:9')
    assert.equal(ratioFromSize(1080, 1920), '9:16')
    assert.equal(ratioFromSize(1080, 1440), '3:4')
    assert.equal(ratioFromSize(1280, 640), '2:1')
    // 公众号 2.35:1 与 21:9 差 0.017 > 容差，保持自定义、像素不被改写
    assert.equal(ratioFromSize(1800, 766), 'custom')
    assert.equal(ratioFromSize(1200, 630), 'custom')
  })

  it('比例切尺寸：宽锚定原生宽，新比例可算，自定义走自定义像素', () => {
    assert.deepEqual(sizeForRatioValue('21:9', 2100, { w: 0, h: 0 }), { w: 2100, h: 900 })
    assert.deepEqual(sizeForRatioValue('2:1', 1200, { w: 0, h: 0 }), { w: 1200, h: 600 })
    assert.deepEqual(sizeForRatioValue('3:4', 1080, { w: 0, h: 0 }), { w: 1080, h: 1440 })
    assert.deepEqual(sizeForRatioValue('16:9', 1920, { w: 0, h: 0 }), { w: 1920, h: 1080 })
    assert.deepEqual(sizeForRatioValue('custom', 1080, { w: 900, h: 383 }), { w: 900, h: 383 })
    assert.deepEqual(sizeForRatioValue('custom', 1080, { w: 0, h: 0 }), { w: 1000, h: 1000 })
  })

  it('ratioLabel 说人话，未知值原样返回', () => {
    assert.equal(ratioLabel('21:9'), '公众号封面 21:9')
    assert.equal(ratioLabel('custom'), '自定义尺寸')
    assert.equal(ratioLabel('5:4'), '5:4')
  })
})
