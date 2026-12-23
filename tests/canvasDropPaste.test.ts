// tests/canvasDropPaste.test.ts —— A10 拖放/粘贴纯逻辑（src/composables/useCanvasDropPaste.ts）
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  isImageFileLike, partitionImageFiles, isEditablePasteTarget,
  hitImageTarget, fitNewImageSize, extractClipboardImageFiles,
  hasFileDrag, dragMayContainImage,
} from '../src/composables/useCanvasDropPaste'

describe('isImageFileLike / partitionImageFiles', () => {
  it('MIME 为准：image/* 收，非图片拒', () => {
    assert.equal(isImageFileLike({ type: 'image/png', name: 'a.png' }), true)
    assert.equal(isImageFileLike({ type: 'image/svg+xml', name: 'a.svg' }), true)
    assert.equal(isImageFileLike({ type: 'application/pdf', name: 'a.pdf' }), false)
    assert.equal(isImageFileLike({ type: 'text/plain', name: 'a.png' }), false)
  })
  it('MIME 缺失/通用二进制时退回扩展名', () => {
    assert.equal(isImageFileLike({ type: '', name: 'photo.HEIC' }), true)
    assert.equal(isImageFileLike({ type: 'application/octet-stream', name: 'x.webp' }), true)
    assert.equal(isImageFileLike({ type: '', name: 'notes.txt' }), false)
    assert.equal(isImageFileLike({}), false)
  })
  it('partition 分开图片与拒绝项且保序', () => {
    const files = [
      { type: 'image/png', name: '1.png' }, { type: 'application/zip', name: '2.zip' },
      { type: 'image/jpeg', name: '3.jpg' },
    ]
    const { images, rejected } = partitionImageFiles(files)
    assert.deepEqual(images.map(f => f.name), ['1.png', '3.jpg'])
    assert.deepEqual(rejected.map(f => f.name), ['2.zip'])
  })
})

describe('isEditablePasteTarget（文本粘贴不劫持）', () => {
  it('文本框/文本域/下拉/富文本不拦截', () => {
    assert.equal(isEditablePasteTarget({ tagName: 'TEXTAREA' }), true)
    assert.equal(isEditablePasteTarget({ tagName: 'SELECT' }), true)
    assert.equal(isEditablePasteTarget({ tagName: 'INPUT', type: 'text' }), true)
    assert.equal(isEditablePasteTarget({ tagName: 'INPUT' }), true)
    assert.equal(isEditablePasteTarget({ tagName: 'DIV', isContentEditable: true }), true)
  })
  it('非文本控件与画布本体可接管粘贴截图', () => {
    assert.equal(isEditablePasteTarget({ tagName: 'INPUT', type: 'range' }), false)
    assert.equal(isEditablePasteTarget({ tagName: 'INPUT', type: 'color' }), false)
    assert.equal(isEditablePasteTarget({ tagName: 'BODY' }), false)
    assert.equal(isEditablePasteTarget({ tagName: 'BUTTON' }), false)
    assert.equal(isEditablePasteTarget(null), false)
  })
})

const VIEW = { x: 0, y: 0, w: 1000, h: 1000 }
describe('hitImageTarget（拖放落点命中）', () => {
  const img = { id: 'img1', type: 'image', x: 100, y: 100, width: 300, height: 200, zIndex: 2 }
  const text = { id: 't1', type: 'text', content: '标题', x: 100, y: 100, width: 300, height: 200, zIndex: 5 }

  it('压中图片元素（即使文字在上层）判替换，空白判无命中', () => {
    const hit = hitImageTarget([img, text], { x: 200, y: 200 }, VIEW)
    assert.equal(hit?.kind, 'image')
    assert.equal(hit?.el.id, 'img1')
    assert.equal(hitImageTarget([img, text], { x: 800, y: 800 }, VIEW), null)
  })
  it('多图重叠取最上层', () => {
    const top = { ...img, id: 'img2', zIndex: 9 }
    assert.equal(hitImageTarget([img, top], { x: 200, y: 200 }, VIEW)?.el.id, 'img2')
    assert.equal(hitImageTarget([top, img], { x: 200, y: 200 }, VIEW)?.el.id, 'img2')
  })
  it('图片坑位：提示文字与坑位形状任一压中都判填坑', () => {
    const shape = { id: 'slot1', type: 'shape', x: 500, y: 100, width: 300, height: 300, zIndex: 1 }
    const hint = { id: 'hint', type: 'text', content: '放主子的脸', imageSlot: 'slot1', x: 550, y: 220, width: 200, height: 40, zIndex: 3 }
    const onShape = hitImageTarget([shape, hint], { x: 520, y: 120 }, VIEW)
    assert.equal(onShape?.kind, 'slot')
    assert.equal(onShape?.slotText.id, 'hint')
    const onHint = hitImageTarget([shape, hint], { x: 600, y: 240 }, VIEW)
    assert.equal(onHint?.kind, 'slot')
    assert.equal(onHint?.slotText.id, 'hint')
  })
  it('铺满画布的背景图不作拖放目标（落在上面算空白新增）', () => {
    const bg = { id: 'bg', type: 'image', x: 0, y: 0, width: 1000, height: 1000, zIndex: 0 }
    assert.equal(hitImageTarget([bg], { x: 500, y: 500 }, VIEW), null)
    // 背景之上的小图仍可命中替换
    assert.equal(hitImageTarget([bg, img], { x: 200, y: 200 }, VIEW)?.el.id, 'img1')
  })
  it('锚点与旋转走 rotAABB 口径', () => {
    const centered = { id: 'c', type: 'image', anchor: 'center-center', x: 500, y: 500, width: 200, height: 100, zIndex: 1 }
    assert.equal(hitImageTarget([centered], { x: 420, y: 480 }, VIEW)?.el.id, 'c')
    assert.equal(hitImageTarget([centered], { x: 380, y: 500 }, VIEW), null)
  })
})

describe('fitNewImageSize（新增尺寸不超画布）', () => {
  it('大图等比缩小到可视区 70% 内', () => {
    assert.deepEqual(fitNewImageSize(2000, 1000, 1000, 1000), { width: 700, height: 350 })
    assert.deepEqual(fitNewImageSize(1000, 3000, 1000, 1000), { width: 233, height: 700 })
  })
  it('小图放大到约 240 宽，极小画布不突破上限', () => {
    assert.deepEqual(fitNewImageSize(100, 50, 1000, 1000), { width: 240, height: 120 })
    const s = fitNewImageSize(10, 10, 200, 200)
    assert.ok(s.width <= 140 && s.height <= 140)
  })
  it('自然尺寸缺失时给 4:3 兜底且不超画布', () => {
    const s = fitNewImageSize(0, 0, 1000, 800)
    assert.ok(s.width <= 700 && s.height <= 560)
    assert.ok(Math.abs(s.width / s.height - 4 / 3) < 0.02)
  })
})

describe('剪贴板/拖拽物提取', () => {
  it('extractClipboardImageFiles 只取图片 file 项', () => {
    const png = { type: 'image/png', name: 'image.png' }
    const dt = {
      items: [
        { kind: 'string', type: 'text/html', getAsFile: () => null },
        { kind: 'file', type: 'image/png', getAsFile: () => png },
        { kind: 'file', type: 'application/pdf', getAsFile: () => ({ type: 'application/pdf' }) },
      ],
      files: [],
    }
    assert.deepEqual(extractClipboardImageFiles(dt as any), [png])
    assert.deepEqual(extractClipboardImageFiles(null), [])
    assert.deepEqual(extractClipboardImageFiles({ items: [], files: [] } as any), [])
  })
  it('hasFileDrag / dragMayContainImage 看 types 与 items', () => {
    assert.equal(hasFileDrag({ types: ['Files'] } as any), true)
    assert.equal(hasFileDrag({ types: ['text/plain'] } as any), false)
    assert.equal(dragMayContainImage({ items: [{ kind: 'file', type: 'image/png' }] } as any), true)
    assert.equal(dragMayContainImage({ items: [{ kind: 'file', type: 'application/pdf' }] } as any), false)
    assert.equal(dragMayContainImage({ items: [{ kind: 'file', type: '' }] } as any), true)
  })
})
