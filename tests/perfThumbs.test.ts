// tests/perfThumbs.test.ts —— 性能 Round 2 缩略图管线/搜索/ idle 补齐的纯逻辑单测：
// 截图交互门控、防抖、thumbs/memory 上限淘汰与按 id 收敛、后台到达批量合并通知。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ref } from 'vue'
import { debounce } from '../src/utils/debounce'
import { peekThumb, putThumb, thumbMemorySize, THUMB_MEMORY_CAP } from '../src/utils/thumbCache'
import {
  useThumbnails, captureGateWaitMs,
  CAPTURE_QUIET_MS, CAPTURE_QUIET_BG_MS, THUMBS_CAP,
} from '../src/composables/useThumbnails'
import { createBackgroundLoader, isBackgroundTemplateLoading } from '../src/core/templateLoader'
import type { Template } from '../src/types/types'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function tpl(id: string, mark = 0): Template {
  return {
    id, name: id, category: 'minimal', thumbnail: `placeholder:${id}`,
    canvas: { defaultWidth: 1080, defaultHeight: 1350 },
    tokens: {}, elements: [{ type: 'text', content: `v${mark}` }],
  } as unknown as Template
}

describe('debounce（搜索过滤防抖）', () => {
  it('连续调用只执行最后一次，静默期满才执行', async () => {
    const calls: string[] = []
    const d = debounce((q: string) => calls.push(q), 30)
    d('a'); d('ab'); d('abc')
    assert.equal(d.pending(), true)
    assert.deepEqual(calls, [])
    await sleep(60)
    assert.deepEqual(calls, ['abc'])
    assert.equal(d.pending(), false)
  })

  it('cancel 丢弃待执行调用；flush 立即执行', async () => {
    const calls: string[] = []
    const d = debounce((q: string) => calls.push(q), 30)
    d('x'); d.cancel()
    await sleep(50)
    assert.deepEqual(calls, [])
    d('y'); d.flush()
    assert.deepEqual(calls, ['y'])
    d.flush() // 无待执行时无操作
    assert.deepEqual(calls, ['y'])
  })
})

describe('captureGateWaitMs（截图交互门控）', () => {
  it('没交互过不等待；交互后静默窗内等待剩余时间', () => {
    assert.equal(captureGateWaitMs(10_000, 0, false), 0)
    assert.equal(captureGateWaitMs(10_000, 10_000, false), CAPTURE_QUIET_MS)
    assert.equal(captureGateWaitMs(10_000 + CAPTURE_QUIET_MS - 1, 10_000, false), 1)
    assert.equal(captureGateWaitMs(10_000 + CAPTURE_QUIET_MS, 10_000, false), 0)
  })

  it('后台补齐期静默窗更长（降优先级）', () => {
    assert.ok(CAPTURE_QUIET_BG_MS > CAPTURE_QUIET_MS)
    assert.equal(captureGateWaitMs(10_000, 10_000, true), CAPTURE_QUIET_BG_MS)
    // 普通静默窗已过、补齐期静默窗未过时仍要等
    assert.ok(captureGateWaitMs(10_000 + CAPTURE_QUIET_MS, 10_000, true) > 0)
  })
})

describe('thumbCache memory 上限', () => {
  it('超过 120 张淘汰最旧，peek 命中刷新 LRU 顺序', async () => {
    for (let i = 0; i < THUMB_MEMORY_CAP + 10; i++) {
      await putThumb(`cap-test-${i}#k`, `data:,${i}`)
    }
    assert.ok(thumbMemorySize() <= THUMB_MEMORY_CAP)
    assert.equal(peekThumb('cap-test-0#k'), undefined)
    assert.equal(peekThumb(`cap-test-${THUMB_MEMORY_CAP + 9}#k`), `data:,${THUMB_MEMORY_CAP + 9}`)
    // 刷新一个较旧的，再写入新图，被淘汰的应是没被刷新的更旧者
    const survivor = `cap-test-20#k`
    assert.ok(peekThumb(survivor))
    for (let i = 0; i < 15; i++) await putThumb(`cap-test-b-${i}#k`, `data:,b${i}`)
    assert.equal(peekThumb(survivor), 'data:,20')
    assert.ok(thumbMemorySize() <= THUMB_MEMORY_CAP)
  })
})

describe('useThumbnails 增量更新与封顶', () => {
  // node 下无 window：给 waitIdleSlice 一个立即回调的 requestIdleCallback 桩
  ;(globalThis as any).window = {
    requestIdleCallback: (cb: () => void) => { cb(); return 1 },
    addEventListener() {}, removeEventListener() {},
  }

  it('图到达逐键增量写入 thumbs（同一对象身份），thumbFor 命中真实图', async () => {
    const forge = { capture: async (t: Template) => `shot:${t.id}` }
    const { thumbs, thumbFor, request } = useThumbnails(ref(forge))
    const a = tpl('inc-a')
    assert.equal(thumbFor(a), 'placeholder:inc-a')
    const before = thumbs
    request('inc-a')
    await sleep(30)
    assert.equal(thumbs, before) // 不是整表替换
    assert.equal(thumbFor(a), 'shot:inc-a')
  })

  it('thumbs 超过上限淘汰最旧键，淘汰图可重新生成恢复', async () => {
    let captured = 0
    const forge = { capture: async (t: Template) => { captured++; return `shot:${t.id}` } }
    const { thumbs, thumbFor, request } = useThumbnails(ref(forge))
    const total = THUMBS_CAP + 15
    const tpls = Array.from({ length: total }, (_, i) => tpl(`cap-tpl-${i}`))
    for (const t of tpls) { thumbFor(t); request(t.id) }
    for (let i = 0; i < 100 && captured < total; i++) await sleep(20)
    assert.equal(captured, total)
    assert.ok(Object.keys(thumbs).length <= THUMBS_CAP)
    // 最旧的已被双表淘汰：先回占位，IO 重新点名后经 hydrate 落空重新截图恢复
    assert.equal(thumbFor(tpls[0]), 'placeholder:cap-tpl-0')
    request(tpls[0].id)
    await sleep(50)
    assert.equal(thumbFor(tpls[0]), 'shot:cap-tpl-0')
    assert.equal(thumbFor(tpls[total - 1]), `shot:cap-tpl-${total - 1}`)
  })

  it('同 id 内容变化：旧键缩略图收敛删除，新内容重新生成', async () => {
    const forge = { capture: async (t: Template) => `shot:${(t.elements[0] as any).content}` }
    const { thumbFor, request } = useThumbnails(ref(forge))
    const v1 = tpl('conv-a', 1)
    thumbFor(v1); request('conv-a')
    await sleep(30)
    assert.equal(thumbFor(v1), 'shot:v1')
    const v2 = tpl('conv-a', 2)
    // 内容变了：旧图不冒充新设计，先回占位
    assert.equal(thumbFor(v2), 'placeholder:conv-a')
    request('conv-a')
    await sleep(30)
    assert.equal(thumbFor(v2), 'shot:v2')
  })
})

describe('createBackgroundLoader 批量合并通知（idle 补齐）', () => {
  it('后台到达攒批通知，活动标记在补齐期为真、done 后为假', async () => {
    const notified: string[] = []
    const loader = createBackgroundLoader<string>(
      async (key) => `v:${key}`,
      (key) => notified.push(key),
      { concurrency: 4, batchMs: 40, scheduleIdle: (cb) => cb() },
    )
    loader.enqueue(['a', 'b', 'c'])
    assert.equal(isBackgroundTemplateLoading(), true)
    await sleep(10)
    assert.deepEqual(notified, []) // 已到达但还在攒批窗口内，未逐个通知
    await loader.done
    assert.deepEqual([...notified].sort(), ['a', 'b', 'c'])
    assert.equal(isBackgroundTemplateLoading(), false)
  })

  it('插队到达立即通知并 flush 已攒的后台到达（保序）', async () => {
    const notified: string[] = []
    const loader = createBackgroundLoader<string>(
      async (key) => `v:${key}`,
      (key) => notified.push(key),
      { concurrency: 4, batchMs: 5000, scheduleIdle: (cb) => cb() },
    )
    loader.enqueue(['bg1', 'bg2'])
    await sleep(10)
    assert.deepEqual(notified, [])
    loader.prioritize('urgent-one')
    await sleep(10)
    // 已攒的先 flush，插队的随后立即通知，不等 5s 攒批窗口
    assert.deepEqual(notified, ['bg1', 'bg2', 'urgent-one'])
    await loader.done
    assert.equal(isBackgroundTemplateLoading(), false)
  })
})
