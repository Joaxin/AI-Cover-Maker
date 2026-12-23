// tests/perfStorageHygiene.test.ts —— 性能 Round2 #1 / #15 存储与内存卫生
import { describe, it, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  BATCH_DRAFT_KEY, BATCH_DRAFT_MAX_BYTES, truncateBatchDraft, saveBatchDraft, loadBatchDraft,
} from '../src/utils/batchDraft'
import {
  writeAutosave, loadAutosaves, registerBlobImage, inlineBlobUrlsSync,
  forgetBlobImage, releaseBlobInlineCopy, FORGOTTEN_BLOB_URL_LIMIT,
  type Autosave,
} from '../src/utils/userTemplates'

// node 无 FileReader，补最小实现走 registerBlobImage 的小图路径（同 blobForget.test.ts）
class FakeFileReader {
  result: string | null = null
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  readAsDataURL(blob: Blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buf).toString('base64')}`
      this.onload?.()
    }, () => this.onerror?.())
  }
}
;(globalThis as any).FileReader = FakeFileReader

/** 带总容量上限的 localStorage mock：超限 setItem 抛错且不改旧值（与浏览器语义一致） */
function mockStorage(capacity = Infinity) {
  const store = new Map<string, string>()
  ;(globalThis as any).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      const total = [...store.entries()].reduce((n, [ek, ev]) => n + (ek === k ? 0 : ek.length + ev.length), 0)
        + k.length + v.length
      if (total > capacity) throw new Error('QuotaExceededError')
      store.set(k, v)
    },
    removeItem: (k: string) => { store.delete(k) },
  }
  return store
}
afterEach(() => { delete (globalThis as any).localStorage })

const bytes = (s: string) => new TextEncoder().encode(s).length

describe('#1 batchDraft 截断上限', () => {
  it('未超限原文落盘，truncated=false', () => {
    const store = mockStorage()
    const r = saveBatchDraft('春天露营计划\t装备清单\n城市夜跑指南')
    assert.deepEqual(r, { ok: true, truncated: false })
    assert.equal(loadBatchDraft(), '春天露营计划\t装备清单\n城市夜跑指南')
    assert.equal(store.get(BATCH_DRAFT_KEY), '春天露营计划\t装备清单\n城市夜跑指南')
  })

  it('超限按整行截断落盘且字节数不超 200KB，truncated=true 供 UI 提示', () => {
    mockStorage()
    const line = '封'.repeat(100) // 300 字节/行
    const text = Array.from({ length: 2000 }, () => line).join('\n') // 约 600KB
    const r = saveBatchDraft(text)
    assert.deepEqual(r, { ok: true, truncated: true })
    const stored = loadBatchDraft()
    assert.ok(bytes(stored) <= BATCH_DRAFT_MAX_BYTES, `落盘 ${bytes(stored)} 字节超上限`)
    // 整行截断：每一行都是完整原文行，不出现半截文案
    assert.ok(stored.split('\n').every(l => l === line))
    assert.ok(stored.length > 0)
  })

  it('单行超长无换行时硬截且不劈开代理对', () => {
    const text = 'a'.repeat(BATCH_DRAFT_MAX_BYTES - 1) + '\u{1F600}'.repeat(100)
    const { text: cut, truncated } = truncateBatchDraft(text)
    assert.equal(truncated, true)
    assert.ok(bytes(cut) <= BATCH_DRAFT_MAX_BYTES)
    const last = cut.charCodeAt(cut.length - 1)
    assert.ok(!(last >= 0xd800 && last <= 0xdbff), '结尾是孤高代理')
  })

  it('恰在上限内不截断（CJK 按字节计而非字符数）', () => {
    const exact = '封'.repeat(Math.floor(BATCH_DRAFT_MAX_BYTES / 3))
    assert.equal(truncateBatchDraft(exact).truncated, false)
    assert.equal(truncateBatchDraft(exact + '封封').truncated, true)
  })

  it('存储池已被占满时 ok=false 如实回报，不静默吞错', () => {
    const store = mockStorage(1024)
    store.set('cover-maker.userTemplates', 'x'.repeat(1000))
    const r = saveBatchDraft('y'.repeat(2000))
    assert.equal(r.ok, false)
    assert.equal(loadBatchDraft(), '')
  })
})

function makeDraft(id: string, at: number, padChars: number): Autosave {
  return {
    tpl: {
      id, name: id, category: 'simple', thumbnail: '',
      canvas: { defaultWidth: 100, defaultHeight: 100 },
      tokens: {}, elements: [{ id: 'e1', type: 'text', text: 'x'.repeat(padChars) }],
    } as any,
    seed: 1,
    overrides: { elements: { e1: { text: '改过' } } } as any,
    at,
  }
}

describe('#15 草稿按字节淘汰重试', () => {
  it('写满时淘汰最旧草稿重试，当前编辑保住、新草稿优先保留', () => {
    // 每份草稿约 2KB；容量只够约 2.5 份
    const store = mockStorage(6000)
    assert.equal(writeAutosave(makeDraft('old-1', 1000, 2000)), null)
    assert.equal(writeAutosave(makeDraft('old-2', 2000, 2000)), null)
    // 第三份写入必然超限：应淘汰最旧的 old-1 后成功，而不是整份放弃当前编辑
    assert.equal(writeAutosave(makeDraft('current', 3000, 2000)), null)
    const ids = loadAutosaves().map(a => a.tpl.id)
    assert.ok(ids.includes('current'), `当前草稿丢了: ${ids}`)
    assert.ok(ids.includes('old-2'), `较新草稿被误淘汰: ${ids}`)
    assert.ok(!ids.includes('old-1'), `最旧草稿未被淘汰: ${ids}`)
    assert.ok(store.get('cover-maker.autosave'))
  })

  it('淘汰到只剩当前一份仍写不下时报错，且旧草稿原样保留不被顶掉', () => {
    mockStorage(6000)
    assert.equal(writeAutosave(makeDraft('keep-me', 1000, 2000)), null)
    const err = writeAutosave(makeDraft('huge', 2000, 20000))
    assert.ok(err && err.includes('未能自动暂存'))
    assert.deepEqual(loadAutosaves().map(a => a.tpl.id), ['keep-me'])
  })

  it('未写满时行为不变：多份草稿共存、同 id 覆盖', () => {
    mockStorage()
    assert.equal(writeAutosave(makeDraft('a', 1000, 10)), null)
    assert.equal(writeAutosave(makeDraft('b', 2000, 10)), null)
    assert.equal(writeAutosave(makeDraft('a', 3000, 20)), null)
    assert.deepEqual(loadAutosaves().map(x => x.tpl.id), ['a', 'b'])
  })
})

describe('#15 forgottenBlobUrls 封顶 + 手贴 blob 副本释放', () => {
  it('forgotten 册 FIFO 封顶：最旧登记被淘汰后可重新登记，最近的仍被拦', async () => {
    const first = 'blob:http://localhost/perf15-first'
    forgetBlobImage(first)
    for (let i = 0; i < FORGOTTEN_BLOB_URL_LIMIT; i++) forgetBlobImage(`blob:http://localhost/perf15-${i}`)
    // first 已被挤出册子：重新登记不再被判 failed
    assert.equal(await registerBlobImage(first, new Blob(['a'], { type: 'image/png' })), 'ok')
    // 最近登记的仍在册：登记被拦、副本不复活
    const recent = `blob:http://localhost/perf15-${FORGOTTEN_BLOB_URL_LIMIT - 1}`
    assert.equal(await registerBlobImage(recent, new Blob(['a'], { type: 'image/png' })), 'failed')
    assert.equal(inlineBlobUrlsSync(recent).replaced, 0)
  })

  it('releaseBlobInlineCopy 只释放副本不进 forgotten 册：同 URL 可重新登记', async () => {
    const url = 'blob:http://localhost/perf15-pasted'
    assert.equal(await registerBlobImage(url, new Blob(['img'], { type: 'image/png' })), 'ok')
    assert.equal(inlineBlobUrlsSync(url).replaced, 1)
    releaseBlobInlineCopy(url)
    assert.equal(inlineBlobUrlsSync(url).replaced, 0)
    // 手贴 URL 没被 revoke，重新贴回必须能再登记（与 forgetBlobImage 的语义区别）
    assert.equal(await registerBlobImage(url, new Blob(['img'], { type: 'image/png' })), 'ok')
    assert.equal(inlineBlobUrlsSync(url).replaced, 1)
  })
})
