// tests/p0Bugs.test.ts —— P0 落地 bug 线 B1-B8 回归（B3 管理 tab 加载 catch 因
// useDeveloperManage 依赖 core/index 的 import.meta.glob 无法在 node 下 import，
// 该条靠代码审查 + typecheck，不在此伪造单测）
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ref, nextTick } from 'vue'
import { useDeveloperImport } from '../src/composables/useDeveloperImport'
import { useElementInteractions } from '../src/composables/useElementInteractions'
import { useCanvasGuides } from '../src/composables/useCanvasGuides'
import { getPosStyle, getTopLeft } from '../src/composables/useElementStyle'
import { loadUserTemplates, registerBlobImage } from '../src/utils/userTemplates'

// node 无 FileReader：readAsText 直接回文件对象上挂的 __text，readAsDataURL 走 base64
class FakeFileReader {
  result: string | null = null
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  readAsText(f: any) {
    queueMicrotask(() => { this.result = f.__text; this.onload?.() })
  }
  readAsDataURL(blob: Blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buf).toString('base64')}`
      this.onload?.()
    }, () => this.onerror?.())
  }
}
;(globalThis as any).FileReader = FakeFileReader
;(globalThis as any).window = { addEventListener() {}, removeEventListener() {} }

function makeDesign(id = 'd1'): any {
  return {
    id, name: '测试设计', category: 'minimal',
    canvas: { defaultWidth: 1200, defaultHeight: 630, backgroundColor: '#ffffff' },
    elements: [{ id: 'title', type: 'text', content: '标题', x: 100, y: 80, width: 1000, height: 120, fontSize: 64 }],
  }
}

describe('B1 导入确认框过期数据不可确认', () => {
  it('单份：校验后改文本，确认不导入旧数据；未改时确认正常', async () => {
    const imported: any[] = []
    const api = useDeveloperImport({
      unsavedNote: () => '有未保存修改',
      onImport: (d) => imported.push(d),
      onImportBatch: () => {},
    })
    api.importText.value = JSON.stringify(makeDesign())
    api.handleImport()
    assert.ok(api.pendingImport.value)
    api.importText.value = JSON.stringify(makeDesign('d2'))
    api.confirmImport() // watcher 未 flush 也不能放行过期确认
    assert.equal(imported.length, 0)
    assert.equal(api.pendingImport.value, null)
    await nextTick()
    // 重新校验当前文本后确认，导入的是新数据
    api.handleImport()
    api.confirmImport()
    assert.equal(imported.length, 1)
    assert.equal(imported[0].id, 'd2')
  })

  it('批量：校验后改文本，确认不存旧批；watcher 也会清掉待确认态', async () => {
    const batches: any[] = []
    const api = useDeveloperImport({
      unsavedNote: () => null,
      onImport: () => {},
      onImportBatch: (d) => batches.push(d),
    })
    api.importText.value = JSON.stringify([makeDesign('a'), makeDesign('b')])
    api.handleImport()
    assert.equal(api.pendingBatch.value.length, 2)
    api.importText.value = '[]'
    await nextTick()
    assert.equal(api.pendingBatch.value.length, 0)
    api.confirmBatch()
    assert.equal(batches.length, 0)
  })
})

describe('B2 文件长度上限放宽后复位', () => {
  it('文件原文可超 2M 校验；改过文本后回到 2M 上限', async () => {
    const api = useDeveloperImport({
      unsavedNote: () => '有未保存修改',
      onImport: () => {},
      onImportBatch: () => {},
    })
    const padded = ' '.repeat(2_100_000) + JSON.stringify(makeDesign())
    api.onImportFile({ target: { files: [{ __text: padded }], value: 'x' } } as any)
    await nextTick(); await nextTick()
    assert.deepEqual(api.errors.value, [])
    assert.ok(api.pendingImport.value, '文件放宽上限下应校验通过并待确认')
    // 手改文本（粘贴口径）后超 2M 必须被默认上限拦下，而不是继续享受 8M
    api.importText.value = 'x'.repeat(2_000_001)
    api.handleImport()
    assert.ok(api.errors.value.some((e: string) => e.includes('文本过长')))
  })
})

describe('B4 细元素热区除 zoom', () => {
  it('hitPadNative 按 props.scale × contentScale 反算，恒为 10 屏幕px', () => {
    const props: any = {
      template: { elements: [] }, selectedIds: [], panMode: false,
      scale: 0.25, viewWidth: 1000, viewHeight: 1000, guides: [], grid: false,
    }
    const contentScale = ref(1)
    const api = useElementInteractions({
      props, emit: (() => {}) as any, screenToNative: (x: number, y: number) => ({ x, y }),
      contentScale, contentOffset: ref({ x: 0, y: 0 }), groupIndex: ref(new Map()),
      gridPx: ref(0), dragDepth: ref(0),
    } as any)
    assert.equal(api.hitPadNative(), 40) // zoom 25%：10 / 0.25
    props.scale = 2
    assert.equal(api.hitPadNative(), 5)
    props.scale = 0.5; contentScale.value = 0.5
    assert.equal(api.hitPadNative(), 40) // 两层缩放一起除
  })
})

describe('B5 非法 anchor 回退默认不崩', () => {
  it('getTopLeft / getPosStyle 对枚举外 anchor 按 top-left 处理', () => {
    const el = { x: 10, y: 20, width: 100, height: 50, anchor: 'middle' }
    assert.deepEqual(getTopLeft(el), { x: 10, y: 20 })
    const style = getPosStyle(el)
    assert.equal(style.marginLeft, '0px')
    assert.equal(style.marginTop, '0px')
    // 合法 anchor 不受影响
    assert.deepEqual(getTopLeft({ ...el, anchor: 'center-center' }), { x: -40, y: -5 })
  })
})

describe('B6 标尺拖拽查 panMode', () => {
  it('panMode 下拖标尺/参考线不拉线、不进拖拽态；非 panMode 正常', () => {
    const dragDepth = ref(0)
    const props: any = {
      scale: 1, offsetX: 0, offsetY: 0, viewWidth: 1000, viewHeight: 1000,
      guides: [{ id: 'g0', axis: 'v', pos: 100 }], gridStep: 0, panMode: true,
    }
    const api = useCanvasGuides({
      props, emit: () => {}, screenToViewport: (x: number, y: number) => ({ x, y }), dragDepth,
    })
    api.startRulerDrag({ clientX: 100, clientY: 10 } as any, 'h')
    assert.equal(api.pending.value, null)
    assert.equal(dragDepth.value, 0)
    api.startGuideDrag({ clientX: 100, clientY: 100 } as any, props.guides[0])
    assert.equal(dragDepth.value, 0)
    props.panMode = false
    api.startRulerDrag({ clientX: 100, clientY: 10 } as any, 'h')
    assert.ok(api.pending.value)
    assert.equal(dragDepth.value, 1)
  })
})

describe('B7 loadUserTemplates 剔除 canvas: null', () => {
  it('脏条目逐条过滤，好条目保留', () => {
    const store = new Map<string, string>()
    ;(globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v) },
      removeItem: (k: string) => { store.delete(k) },
    }
    store.set('cover-maker.userTemplates', JSON.stringify([
      { id: 'good', name: '好', canvas: { defaultWidth: 100 }, elements: [] },
      { id: 'bad-null', name: '坏', canvas: null, elements: [] },
      { id: 'bad-no-canvas', name: '坏2', elements: [] },
    ]))
    assert.deepEqual(loadUserTemplates().map((t) => t.id), ['good'])
  })
})

describe('B8 blob 并发登记保留 compressed/too-large 区分', () => {
  it('并发 too-large：两个调用方都拿到 too-large（不是后到者 failed）', async () => {
    const big = new Blob([new Uint8Array(1_900_000)], { type: 'image/gif' })
    const url = 'blob:http://localhost/p0-too-large'
    const [a, b] = await Promise.all([registerBlobImage(url, big), registerBlobImage(url, big)])
    assert.equal(a, 'too-large')
    assert.equal(b, 'too-large')
  })

  it('并发 compressed：两个调用方都拿到 compressed（不是后到者 ok）', async () => {
    ;(globalThis as any).createImageBitmap = async () => ({ width: 4000, height: 1000, close() {} })
    ;(globalThis as any).document = {
      createElement: () => ({
        width: 0, height: 0,
        getContext: () => ({ drawImage() {} }),
        toDataURL: () => 'data:image/png;base64,AAAA',
      }),
    }
    const big = new Blob([new Uint8Array(1_900_000)], { type: 'image/png' })
    const url = 'blob:http://localhost/p0-compressed'
    const [a, b] = await Promise.all([registerBlobImage(url, big), registerBlobImage(url, big)])
    assert.equal(a, 'compressed')
    assert.equal(b, 'compressed')
  })
})
