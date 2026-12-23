// tests/exportWatermark.test.ts —— A2 WebP 格式口径 + A9 全局水印配置/布局
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  dataUrlMatchesFormat, estimateImageBytes, formatExt, formatMime, formatUsesQuality, isImageExportFormat
} from '../src/utils/exportFormat'
import {
  DEFAULT_WATERMARK, computeWatermarkLayout, fitWatermarkFontSize, sanitizeWatermark,
  watermarkActive, watermarkOverlayStyle, type WatermarkPrefs
} from '../src/utils/watermark'
import { DEFAULT_PREFS, loadPrefs } from '../src/utils/prefs'

describe('exportFormat（A2 WebP）', () => {
  it('扩展名与 MIME 映射正确，jpeg 落盘为 .jpg', () => {
    assert.equal(formatExt('png'), 'png')
    assert.equal(formatExt('jpeg'), 'jpg')
    assert.equal(formatExt('webp'), 'webp')
    assert.equal(formatMime('webp'), 'image/webp')
    assert.equal(formatMime('jpeg'), 'image/jpeg')
  })

  it('质量滑杆只对 jpeg/webp 适用', () => {
    assert.equal(formatUsesQuality('jpeg'), true)
    assert.equal(formatUsesQuality('webp'), true)
    assert.equal(formatUsesQuality('png'), false)
  })

  it('isImageExportFormat 只认三种位图格式（html 不进批量）', () => {
    assert.equal(isImageExportFormat('webp'), true)
    assert.equal(isImageExportFormat('html'), false)
    assert.equal(isImageExportFormat(undefined), false)
  })

  it('编码器静默回退 PNG 时能被识破，不把 PNG 字节装进 .webp', () => {
    assert.equal(dataUrlMatchesFormat('data:image/webp;base64,AAAA', 'webp'), true)
    assert.equal(dataUrlMatchesFormat('data:image/png;base64,AAAA', 'webp'), false)
    assert.equal(dataUrlMatchesFormat('data:image/jpeg;base64,AAAA', 'jpeg'), true)
  })

  it('体积估算：webp 小于同质量 jpeg，png 与质量无关', () => {
    const px = 1200 * 630
    assert.ok(estimateImageBytes('webp', px, 0.92) < estimateImageBytes('jpeg', px, 0.92))
    assert.equal(estimateImageBytes('png', px, 0.1), estimateImageBytes('png', px, 1))
    assert.ok(estimateImageBytes('jpeg', px, 0.5) < estimateImageBytes('jpeg', px, 0.92))
  })
})

describe('sanitizeWatermark（A9 配置）', () => {
  it('缺失/坏形状回默认（默认关）', () => {
    assert.deepEqual(sanitizeWatermark(undefined), DEFAULT_WATERMARK)
    assert.deepEqual(sanitizeWatermark('x'), DEFAULT_WATERMARK)
    assert.deepEqual(sanitizeWatermark([]), DEFAULT_WATERMARK)
    assert.equal(DEFAULT_WATERMARK.enabled, false)
  })

  it('逐字段钳制：透明度/字号越界压回，非法位置回右下，超长文字截断', () => {
    const wm = sanitizeWatermark({
      enabled: true, text: 'x'.repeat(200), position: 'middle-of-nowhere', opacity: 5, sizeRatio: 0.5
    })
    assert.equal(wm.enabled, true)
    assert.equal(wm.text.length, 60)
    assert.equal(wm.position, 'bottom-right')
    assert.equal(wm.opacity, 1)
    assert.equal(wm.sizeRatio, 0.08)
    const low = sanitizeWatermark({ opacity: 0, sizeRatio: 0.001 })
    assert.equal(low.opacity, 0.1)
    assert.equal(low.sizeRatio, 0.015)
  })

  it('合法配置原样保留', () => {
    const input: WatermarkPrefs = { enabled: true, text: '@wo', position: 'center', opacity: 0.4, sizeRatio: 0.05 }
    assert.deepEqual(sanitizeWatermark(input), input)
  })

  it('watermarkActive：关着或文字为空/全空白都不画', () => {
    assert.equal(watermarkActive(null), false)
    assert.equal(watermarkActive({ ...DEFAULT_WATERMARK, text: '@wo' }), false)
    assert.equal(watermarkActive({ ...DEFAULT_WATERMARK, enabled: true, text: '   ' }), false)
    assert.equal(watermarkActive({ ...DEFAULT_WATERMARK, enabled: true, text: '@wo' }), true)
  })

  it('prefs 默认带水印配置且 loadPrefs 容错返回它（node 无 localStorage）', () => {
    assert.deepEqual(DEFAULT_PREFS.watermark, DEFAULT_WATERMARK)
    assert.deepEqual(loadPrefs().watermark, DEFAULT_WATERMARK)
    assert.equal(loadPrefs().exportFormat, 'png')
  })
})

describe('computeWatermarkLayout（A9 布局）', () => {
  const wm = (position: WatermarkPrefs['position']): WatermarkPrefs =>
    ({ enabled: true, text: '@wo', position, opacity: 0.55, sizeRatio: 0.035 })

  it('四角锚点落在画布内侧边距处，居中在正中心', () => {
    const tl = computeWatermarkLayout(wm('top-left'), 1200, 630)
    assert.equal(tl.align, 'left'); assert.equal(tl.baseline, 'top')
    assert.equal(tl.x, tl.pad); assert.equal(tl.y, tl.pad)
    const br = computeWatermarkLayout(wm('bottom-right'), 1200, 630)
    assert.equal(br.align, 'right'); assert.equal(br.baseline, 'bottom')
    assert.equal(br.x, 1200 - br.pad); assert.equal(br.y, 630 - br.pad)
    const c = computeWatermarkLayout(wm('center'), 1200, 630)
    assert.equal(c.x, 600); assert.equal(c.y, 315)
    assert.equal(c.align, 'center'); assert.equal(c.baseline, 'middle')
  })

  it('字号按短边比例：横竖版同短边字号一致，倍率放大时等比放大', () => {
    const landscape = computeWatermarkLayout(wm('bottom-right'), 1920, 1080)
    const portrait = computeWatermarkLayout(wm('bottom-right'), 1080, 1920)
    assert.equal(landscape.fontSize, portrait.fontSize)
    const doubled = computeWatermarkLayout(wm('bottom-right'), 3840, 2160)
    assert.equal(doubled.fontSize, landscape.fontSize * 2)
  })

  it('小画布字号有下限，不缩成看不见', () => {
    assert.ok(computeWatermarkLayout(wm('center'), 200, 200).fontSize >= 10)
  })

  it('长文案塞不下时缩字号（下限 8），塞得下不动', () => {
    assert.equal(fitWatermarkFontSize(40, 300, 500), 40)
    assert.equal(fitWatermarkFontSize(40, 1000, 500), 20)
    assert.equal(fitWatermarkFontSize(40, 100000, 100), 8)
  })

  it('HTML 叠加层样式与 canvas 同口径：位置/透明度/字号对齐', () => {
    const style = watermarkOverlayStyle(wm('bottom-right'), 1200, 630)
    assert.equal(style.position, 'absolute')
    assert.ok(style.right?.endsWith('px'))
    assert.ok(style.bottom?.endsWith('px'))
    assert.equal(style.opacity, '0.55')
    assert.equal(style.fontSize, `${computeWatermarkLayout(wm('bottom-right'), 1200, 630).fontSize}px`)
    const center = watermarkOverlayStyle(wm('center'), 1200, 630)
    assert.equal(center.left, '50%')
    assert.equal(center.top, '50%')
    assert.match(center.transform, /translateX\(-50%\)/)
    assert.match(center.transform, /translateY\(-50%\)/)
  })
})
