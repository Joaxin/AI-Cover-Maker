// tests/exporterPerf.test.ts —— 导出性能三件套（round2 #4/#5/#14）
// 钉住：克隆节点 --* 剥离、字体 cssText 按族组装与缓存失效、
// 上下文复用的键/节点与字体集失效/忙碌一次性/出错逐出/LRU 上限。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  bundledFamiliesInStack,
  buildFontCssText,
  createExportContextCache,
  createFontCssTextCache,
  exportContextKey,
  selectBundledFaces,
  stripCustomProperties,
  type StrippableStyle
} from '../src/utils/exporter'

function fakeStyle(names: string[]): StrippableStyle & { names: string[] } {
  const list = [...names]
  return {
    names: list,
    get length() { return list.length },
    item: (i: number) => list[i] ?? '',
    removeProperty: (name: string) => {
      const i = list.indexOf(name)
      if (i >= 0) list.splice(i, 1)
      return ''
    }
  }
}

describe('#4 stripCustomProperties', () => {
  it('只摘 --*，普通属性与顺序原样保留', () => {
    const style = fakeStyle(['color', '--tw-shadow', 'box-shadow', '--bg', 'font-family', '--hitpad'])
    assert.equal(stripCustomProperties(style), 3)
    assert.deepEqual(style.names, ['color', 'box-shadow', 'font-family'])
  })

  it('连续自定义属性不漏删（边遍历边删的错位坑）', () => {
    const style = fakeStyle(['--a', '--b', '--c', '--d'])
    assert.equal(stripCustomProperties(style), 4)
    assert.deepEqual(style.names, [])
  })

  it('没有自定义属性时零改动；单横线前缀的厂商属性不误伤', () => {
    const style = fakeStyle(['-webkit-text-stroke', 'color'])
    assert.equal(stripCustomProperties(style), 0)
    assert.deepEqual(style.names, ['-webkit-text-stroke', 'color'])
  })
})

describe('#14 字体选择与 cssText 组装', () => {
  it('栈里只认内置族，大小写不敏感、去重、系统族忽略', () => {
    assert.deepEqual(
      bundledFamiliesInStack("'CoverSerifSC', 'CoverSansSC', 'Noto Serif SC', serif"),
      ['CoverSerifSC', 'CoverSansSC']
    )
    assert.deepEqual(bundledFamiliesInStack('coversanssc, CoverSansSC, sans-serif'), ['CoverSansSC'])
    assert.deepEqual(bundledFamiliesInStack('system-ui, sans-serif'), [])
    assert.deepEqual(bundledFamiliesInStack(''), [])
  })

  it('按族选脸：思源黑两档 core/rest 分片整族带上，顺序按声明表', () => {
    assert.deepEqual(
      selectBundledFaces(['CoverSansSC']).map(f => f.file),
      ['cover-sans-sc-700-core.v6.woff2', 'cover-sans-sc-700-rest.v6.woff2', 'cover-sans-sc-900-core.v6.woff2', 'cover-sans-sc-900-rest.v6.woff2']
    )
    assert.deepEqual(
      selectBundledFaces(['CoverBrush', 'CoverSansSC']).map(f => f.family),
      ['CoverSansSC', 'CoverSansSC', 'CoverSansSC', 'CoverSansSC', 'CoverBrush']
    )
    assert.deepEqual(selectBundledFaces([]), [])
    assert.deepEqual(selectBundledFaces(['NoSuchFamily']), [])
  })

  it('cssText 内联 dataURL 且保留字重描述符', () => {
    const faces = selectBundledFaces(['CoverSansSC', 'CoverSerifSC'])
    const css = buildFontCssText(faces, new Map(faces.map(f => [f.file, `data:font/woff2;base64,${f.file}`])))
    assert.equal(css.match(/@font-face/g)?.length, 6) // 黑两档+宋一档，各 core/rest 两片
    assert.ok(css.includes('unicode-range:')) // 分片描述符随 cssText 保留，否则两片互相覆盖
    assert.ok(css.includes("font-family: 'CoverSansSC'"))
    assert.ok(css.includes('url(data:font/woff2;base64,cover-sans-sc-700-core.v6.woff2)'))
    assert.ok(css.includes('font-weight: 700'))
    assert.ok(css.includes('font-weight: 100 900')) // 思源宋单字重全覆盖声明不丢
    assert.ok(!css.includes('fonts/cover-')) // 不再引用外部文件，导出 SVG 自包含
  })

  it('缓存：同族集只抓一次文件，组装结果复用同一份', async () => {
    let fetches = 0
    const cache = createFontCssTextCache(async (file) => { fetches++; return `data:x,${file}` })
    const faces = selectBundledFaces(['CoverSansSC'])
    const [a, b] = await Promise.all([cache.get(faces), cache.get(faces)])
    const c = await cache.get(faces)
    assert.equal(fetches, 4) // 两档四片各抓一次，并发也合并
    assert.equal(a, b)
    assert.equal(a, c)
    assert.equal(cache.cachedFileCount(), 4)
    // 扩到新族只补抓新文件
    await cache.get(selectBundledFaces(['CoverSansSC', 'CoverBrush']))
    assert.equal(fetches, 5)
  })

  it('缓存失效：抓取失败返回 null 且不固化，下次重试能成功', async () => {
    let fail = true
    const cache = createFontCssTextCache(async (file) => {
      if (fail) throw new Error('network')
      return `data:x,${file}`
    })
    const faces = selectBundledFaces(['CoverDisplay'])
    assert.equal(await cache.get(faces), null)
    assert.equal(cache.cachedFileCount(), 0)
    fail = false
    assert.ok((await cache.get(faces))?.includes('CoverDisplay'))
  })

  it('空族集返回 null（走库默认路径，不塞空 cssText）', async () => {
    const cache = createFontCssTextCache(async () => 'data:x,')
    assert.equal(await cache.get([]), null)
  })
})

describe('#5 上下文复用缓存', () => {
  const nodeA = {}
  const nodeB = {}

  it('键 = 尺寸×倍率×格式×背景，任一变化都不同键', () => {
    const base = { width: 1080, height: 1350, scale: 2, format: 'png' as const, backgroundColor: '#fff' }
    assert.equal(exportContextKey(base), exportContextKey({ ...base }))
    assert.notEqual(exportContextKey(base), exportContextKey({ ...base, scale: 1 }))
    assert.notEqual(exportContextKey(base), exportContextKey({ ...base, format: 'webp' }))
    assert.notEqual(exportContextKey(base), exportContextKey({ ...base, backgroundColor: '#000' }))
    assert.notEqual(exportContextKey(base), exportContextKey({ ...base, width: 900 }))
  })

  it('同键同节点同字体集复用同一上下文，只建一次', async () => {
    let created = 0
    const destroyed: object[] = []
    const cache = createExportContextCache<object>({
      maxEntries: 3, idleTtlMs: 60_000, destroy: c => destroyed.push(c)
    })
    const create = async () => { created++; return {} }
    const h1 = await cache.acquire('k', nodeA, 'f1', create)
    assert.equal(h1.reused, false)
    h1.release()
    const h2 = await cache.acquire('k', nodeA, 'f1', create)
    assert.equal(h2.reused, true)
    assert.equal(h2.context, h1.context)
    assert.equal(created, 1)
    h2.release()
    assert.equal(destroyed.length, 0)
    cache.disposeAll()
    assert.equal(destroyed.length, 1)
  })

  it('节点身份或字体集变化：旧上下文销毁重建', async () => {
    const destroyed: object[] = []
    const cache = createExportContextCache<object>({
      maxEntries: 3, idleTtlMs: 60_000, destroy: c => destroyed.push(c)
    })
    const create = async () => ({})
    const h1 = await cache.acquire('k', nodeA, 'f1', create); h1.release()
    const h2 = await cache.acquire('k', nodeB, 'f1', create)
    assert.notEqual(h2.context, h1.context)
    assert.deepEqual(destroyed, [h1.context])
    h2.release()
    const h3 = await cache.acquire('k', nodeB, 'f2', create)
    assert.notEqual(h3.context, h2.context)
    assert.deepEqual(destroyed, [h1.context, h2.context])
    h3.release()
    cache.disposeAll()
  })

  it('同键忙碌中并发：走一次性上下文，用完即毁、不踩缓存里的', async () => {
    const destroyed: object[] = []
    const cache = createExportContextCache<object>({
      maxEntries: 3, idleTtlMs: 60_000, destroy: c => destroyed.push(c)
    })
    const create = async () => ({})
    const h1 = await cache.acquire('k', nodeA, 'f1', create)
    const h2 = await cache.acquire('k', nodeA, 'f1', create)
    assert.equal(h2.reused, false)
    assert.notEqual(h2.context, h1.context)
    h2.release()
    assert.deepEqual(destroyed, [h2.context])
    h1.release()
    const h3 = await cache.acquire('k', nodeA, 'f1', create)
    assert.equal(h3.context, h1.context) // 缓存里的完好无损
    h3.release()
    cache.disposeAll()
  })

  it('渲染失败逐出销毁，下次新建；重复 release 幂等', async () => {
    const destroyed: object[] = []
    const cache = createExportContextCache<object>({
      maxEntries: 3, idleTtlMs: 60_000, destroy: c => destroyed.push(c)
    })
    const create = async () => ({})
    const h1 = await cache.acquire('k', nodeA, 'f1', create)
    h1.release(true)
    h1.release(true)
    assert.deepEqual(destroyed, [h1.context])
    assert.equal(cache.size(), 0)
    const h2 = await cache.acquire('k', nodeA, 'f1', create)
    assert.notEqual(h2.context, h1.context)
    h2.release()
    cache.disposeAll()
  })

  it('超出上限逐出最久未用；命中刷新顺序', async () => {
    const destroyed: object[] = []
    const cache = createExportContextCache<object>({
      maxEntries: 2, idleTtlMs: 60_000, destroy: c => destroyed.push(c)
    })
    const create = async () => ({})
    const a = await cache.acquire('a', nodeA, 'f', create); a.release()
    const b = await cache.acquire('b', nodeA, 'f', create); b.release()
    const a2 = await cache.acquire('a', nodeA, 'f', create); a2.release() // a 变最近使用
    const c = await cache.acquire('c', nodeA, 'f', create); c.release()
    assert.deepEqual(destroyed, [b.context]) // 逐出的是 b 不是 a
    assert.equal(cache.size(), 2)
    cache.disposeAll()
  })

  it('空闲超时销毁释放；窗内复用则续命', async () => {
    const destroyed: object[] = []
    const cache = createExportContextCache<object>({
      maxEntries: 3, idleTtlMs: 30, destroy: c => destroyed.push(c)
    })
    const create = async () => ({})
    const h1 = await cache.acquire('k', nodeA, 'f', create); h1.release()
    await new Promise(r => setTimeout(r, 10))
    const h2 = await cache.acquire('k', nodeA, 'f', create)
    assert.equal(h2.context, h1.context)
    h2.release()
    await new Promise(r => setTimeout(r, 60))
    assert.deepEqual(destroyed, [h1.context])
    assert.equal(cache.size(), 0)
  })
})
